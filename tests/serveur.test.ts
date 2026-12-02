// Tests de la boucle des tours et du chargement des données (src/serveur/, issue #11).
//
// La boucle reçoit ses quatre briques en paramètre (Briques dans le contrat).
// Ici on lui passe de fausses briques écrites dans le test : elles notent
// chaque appel dans un journal, rendent des réponses fixées à l'avance et font
// avancer une fausse horloge d'une durée connue. On vérifie ainsi, sans aucune
// vraie brique :
// - l'ordre des appels, la préparation faite une fois avant le tour 0 ;
// - le chronométrage, brique par brique, préparation exclue ;
// - la somme de contrôle par brique et par tour ;
// - les erreurs (nombre de tours mal formé, brique qui plante) ;
// - le chargement des huit fichiers JSON d'un dossier, et ses erreurs.
//
// Les petites données (DONNEES ci-dessous), rejouées sur 3 tours (0, 1, 2)
// ---------------------------------------------------------------------
// Comptes : 0 « Brumelame », 1 « Corbeau_7 », 2 « Vasefine ».
// Recherches : tour 0 « brumelam » puis « Corbo » ; tour 2 « Vasefine » ;
//   tour 5 « zzz » (hors des 3 tours : ignorée).
// Minuteries de départ, dans l'ordre du fichier : 10 (échéance 1),
//   11 (échéance 0), 12 (échéance 2).
// Événements : tour 0 armer 13 pour le tour 0, puis reporter 12 au tour 1 ;
//   tour 1 annuler 10 ; tour 4 armer 14 (hors des 3 tours : ignoré).
// Carte 3 x 3 :   P F P      cases : 0 1 2
//                 P E P              3 4 5
//                 P M P              6 7 8
// Demandes de chemin : tour 0 monstre 0 de 0 à 8 ; tour 1 monstre 1 de 0 à 4
//   (l'eau : inatteignable), puis monstre 2 de 2 à 2 ; tour 3 (ignorée).
// Coffres : id 7 à Port-Sel, id 3 à Hautval (les identifiants ne sont pas les
//   indices dans le fichier : la boucle doit chercher le coffre par son id).
// Demandes de transfert : tour 1 coffre 7 vers Hautval, sac (500 hg) ;
//   tour 2 coffre 3 vers Port-Sel, cheval (2 000 hg) ; tour 6 (ignorée).
//
// Ce que la boucle doit appeler, dans cet ordre (JOURNAL_ATTENDU)
// ----------------------------------------------------------------
// Préparation, une fois, avant le tour 0, hors chronomètre :
//   créer le chercheur de pseudo avec les comptes 0, 1, 2 ;
//   créer les minuteries, puis armer 10 (1), 11 (0), 12 (2), ordre du fichier ;
//   créer le chercheur de chemin avec la carte 3 x 3.
// Tour 0 : chercher « brumelam », chercher « Corbo » | armer 13 (0),
//   reporter 12 (1), déclencher 0 | chemin 0 -> 8 | aucun transfert.
// Tour 1 : aucune recherche | annuler 10, déclencher 1 | chemin 0 -> 4,
//   chemin 2 -> 2 | choisir dans le coffre 7 pour Hautval, 500 hg.
// Tour 2 : chercher « Vasefine » | déclencher 2 (sans événement) | aucun
//   chemin | choisir dans le coffre 3 pour Port-Sel, 2 000 hg.
//
// Le chronométrage (DUREE ci-dessous)
// -----------------------------------
// Chaque fausse brique avance la fausse horloge d'une durée propre à chaque
// sorte d'appel ; l'horloge n'avance jamais quand la boucle la lit. La boucle
// peut donc la lire autant de fois qu'elle veut : la durée qu'elle attribue à
// une brique est exactement ce que la brique a « consommé ».
//   recherches : 2 ms par recherche      -> tour 0 : 2 x 2 = 4, tour 1 : 0, tour 2 : 2
//   minuteries : 10 ms par événement, 20 ms par déclenchement
//                -> tour 0 : 10 + 10 + 20 = 40, tour 1 : 10 + 20 = 30, tour 2 : 20
//   chemins    : 300 ms par recherche    -> tour 0 : 300, tour 1 : 600, tour 2 : 0
//   transferts : 5 000 ms par choix      -> tour 0 : 0, tour 1 : 5 000, tour 2 : 5 000
// La préparation coûte 1 000 ms par fabrique et 10 ms par armement de départ,
// comme un événement (3 x 1 000 + 3 x 10 = 3 030 ms en tout) : elle ne doit apparaître dans aucun tour.

import assert from "node:assert/strict";
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  type BilanTour,
  type Briques,
  type Chemin,
  type ChoixTransfert,
  type DonneesJeu,
  FICHIERS,
  NOMBRE_TOURS,
  type OptionsRejeu,
  type Proposition,
} from "../src/contrat.ts";
import { chargerDonnees, rejouerTours } from "../src/serveur/index.ts";

/** Nombre de tours rejoués avec les petites données. */
const TOURS = 3;

/** Les petites données écrites à la main (voir le commentaire du haut). */
const DONNEES: DonneesJeu = {
  comptes: [
    { id: 0, pseudo: "Brumelame" },
    { id: 1, pseudo: "Corbeau_7" },
    { id: 2, pseudo: "Vasefine" },
  ],
  recherches: [
    { tour: 0, saisie: "brumelam", nature: "faute", compteVise: 0 },
    { tour: 0, saisie: "Corbo", nature: "faute", compteVise: 1 },
    { tour: 2, saisie: "Vasefine", nature: "exacte", compteVise: 2 },
    { tour: 5, saisie: "zzz", nature: "introuvable", compteVise: null },
  ],
  minuteriesDepart: [
    { id: 10, joueur: 0, sorte: "recharge", echeance: 1 },
    { id: 11, joueur: 1, sorte: "effet", echeance: 0 },
    { id: 12, joueur: 2, sorte: "recolte", echeance: 2 },
  ],
  evenementsMinuterie: [
    { tour: 0, action: "armer", id: 13, joueur: 0, echeance: 0 },
    { tour: 0, action: "reporter", id: 12, joueur: 2, echeance: 1 },
    { tour: 1, action: "annuler", id: 10, joueur: 0, echeance: null },
    { tour: 4, action: "armer", id: 14, joueur: 1, echeance: 4 },
  ],
  carte: { largeur: 3, hauteur: 3, lignes: ["PFP", "PEP", "PMP"] },
  demandesChemin: [
    { tour: 0, monstre: 0, caseMonstre: 0, caseJoueur: 8 },
    { tour: 1, monstre: 1, caseMonstre: 0, caseJoueur: 4 },
    { tour: 1, monstre: 2, caseMonstre: 2, caseJoueur: 2 },
    { tour: 3, monstre: 3, caseMonstre: 6, caseJoueur: 2 },
  ],
  coffres: [
    {
      id: 7,
      joueur: 0,
      ville: "Port-Sel",
      objets: [
        { nom: "Épée du Kraken", poids: 120, rarete: "rare", valeurs: { Hautval: 90 } },
        { nom: "Filet", poids: 40, rarete: "commun", valeurs: { Hautval: 30 } },
      ],
    },
    {
      id: 3,
      joueur: 1,
      ville: "Hautval",
      objets: [{ nom: "Lanterne", poids: 15, rarete: "commun", valeurs: { "Port-Sel": 12 } }],
    },
  ],
  demandesTransfert: [
    { tour: 1, joueur: 0, coffre: 7, villeArrivee: "Hautval", monture: "sac", capacite: 500 },
    { tour: 2, joueur: 1, coffre: 3, villeArrivee: "Port-Sel", monture: "cheval", capacite: 2000 },
    { tour: 6, joueur: 2, coffre: 7, villeArrivee: "Hautval", monture: "mule", capacite: 4500 },
  ],
};

/** Ce que chaque appel d'une fausse brique fait avancer la fausse horloge, en ms. */
const DUREE = {
  fabrique: 1000,
  chercherPseudo: 2,
  evenement: 10,
  declencher: 20,
  chercherChemin: 300,
  choisir: 5000,
};

/**
 * Les réponses des fausses briques, fixées à l'avance.
 * Une clé absente fait planter la fausse brique : un appel imprévu se voit.
 */
interface Reponses {
  /** Les propositions rendues pour chaque saisie. */
  propositions: Record<string, Proposition[]>;
  /** Les identifiants rendus par declencherTour, pour chaque tour. */
  declenchees: Record<number, number[]>;
  /** Le chemin rendu pour chaque demande « départ>arrivée ». */
  chemins: Record<string, Chemin | null>;
  /** Le choix rendu pour chaque identifiant de coffre. */
  choix: Record<number, ChoixTransfert>;
}

/** Les réponses de référence, cohérentes avec les petites données. */
function reponsesDeReference(): Reponses {
  return {
    propositions: {
      brumelam: [
        { id: 0, pseudo: "Brumelame", distance: 1 },
        { id: 2, pseudo: "Vasefine", distance: 7 },
      ],
      Corbo: [
        { id: 1, pseudo: "Corbeau_7", distance: 4 },
        { id: 0, pseudo: "Brumelame", distance: 8 },
      ],
      Vasefine: [{ id: 2, pseudo: "Vasefine", distance: 0 }],
    },
    // Tour 0 : 11 (échéance 0, armée avant 13) puis 13 (armée au tour 0 pour le 0).
    // Tour 1 : 12 (reportée au tour 1) ; 10 a été annulée.
    // Tour 2 : rien.
    declenchees: { 0: [11, 13], 1: [12], 2: [] },
    chemins: {
      // 0 -> 3 -> 6 -> 7 -> 8 : 1 + 1 + 8 + 1 = 11.
      "0>8": { cout: 11, cases: [0, 3, 6, 7, 8] },
      // La case 4 est de l'eau : inatteignable.
      "0>4": null,
      // Déjà sur place : coût 0.
      "2>2": { cout: 0, cases: [2] },
    },
    choix: {
      7: { indices: [0, 1], poidsTotal: 160, valeurTotale: 120 },
      3: { indices: [0], poidsTotal: 15, valeurTotale: 12 },
    },
  };
}

/** Une fausse horloge : elle n'avance que quand une fausse brique la pousse. */
interface FausseHorloge {
  maintenant: number;
}

/** Copie profonde d'une valeur JSON, pour modifier une réponse sans toucher l'originale. */
function copie<T>(valeur: T): T {
  return structuredClone(valeur);
}

/**
 * Fabrique les quatre fausses briques. Chacune note son appel dans le journal,
 * fait avancer l'horloge de sa durée et rend la réponse fixée à l'avance.
 *
 * @param journal où noter les appels
 * @param horloge la fausse horloge à faire avancer
 * @param reponses les réponses à rendre
 */
function faussesBriques(journal: string[], horloge: FausseHorloge, reponses: Reponses): Briques {
  /** Rend la réponse rangée sous `cle`, ou plante si l'appel n'était pas prévu. */
  function reponse<T>(table: Record<string, T>, cle: string | number): T {
    if (!Object.hasOwn(table, cle)) throw new Error(`appel imprévu : ${cle}`);
    return table[cle] as T;
  }
  return {
    creerChercheurDePseudo: (comptes) => {
      horloge.maintenant += DUREE.fabrique;
      journal.push(`pseudo:creer ${comptes.map((c) => c.id).join(",")}`);
      return {
        chercher: (saisie) => {
          horloge.maintenant += DUREE.chercherPseudo;
          journal.push(`pseudo:chercher ${saisie}`);
          return copie(reponse(reponses.propositions, saisie));
        },
      };
    },
    creerMinuteries: () => {
      horloge.maintenant += DUREE.fabrique;
      journal.push("minuteries:creer");
      return {
        armer: (id, echeance) => {
          horloge.maintenant += DUREE.evenement;
          journal.push(`minuteries:armer ${id} ${echeance}`);
        },
        reporter: (id, echeance) => {
          horloge.maintenant += DUREE.evenement;
          journal.push(`minuteries:reporter ${id} ${echeance}`);
          return true;
        },
        annuler: (id) => {
          horloge.maintenant += DUREE.evenement;
          journal.push(`minuteries:annuler ${id}`);
          return true;
        },
        declencherTour: (tour) => {
          horloge.maintenant += DUREE.declencher;
          journal.push(`minuteries:declencher ${tour}`);
          return copie(reponse(reponses.declenchees, tour));
        },
      };
    },
    creerChercheurDeChemin: (carte) => {
      horloge.maintenant += DUREE.fabrique;
      journal.push(`chemin:creer ${carte.largeur}x${carte.hauteur}`);
      return {
        chercher: (depart, arrivee) => {
          horloge.maintenant += DUREE.chercherChemin;
          journal.push(`chemin:chercher ${depart} ${arrivee}`);
          return copie(reponse(reponses.chemins, `${depart}>${arrivee}`));
        },
      };
    },
    choisirObjets: (coffre, villeArrivee, capacite) => {
      horloge.maintenant += DUREE.choisir;
      journal.push(`transfert:choisir ${coffre.id} ${villeArrivee} ${capacite}`);
      return copie(reponse(reponses.choix, coffre.id));
    },
  };
}

/** Ce que rend un rejeu de test : les bilans et le journal des appels. */
interface Rejeu {
  bilans: BilanTour[];
  journal: string[];
}

/**
 * Rejoue les petites données (ou d'autres) avec de fausses briques.
 *
 * @param reponses les réponses des fausses briques
 * @param donnees les données à rejouer
 * @param tours le nombre de tours
 */
function rejouer(
  reponses: Reponses = reponsesDeReference(),
  donnees: DonneesJeu = DONNEES,
  tours: number = TOURS,
): Rejeu {
  const journal: string[] = [];
  const horloge: FausseHorloge = { maintenant: 1_000_000 };
  const options: OptionsRejeu = { tours, horloge: () => horloge.maintenant };
  const bilans = rejouerTours(donnees, faussesBriques(journal, horloge, reponses), options);
  return { bilans, journal };
}

/** La préparation attendue, avant le tour 0. */
const PREPARATION_ATTENDUE = [
  "pseudo:creer 0,1,2",
  "minuteries:creer",
  "minuteries:armer 10 1",
  "minuteries:armer 11 0",
  "minuteries:armer 12 2",
  "chemin:creer 3x3",
];

/** Les appels attendus pendant les tours 0, 1 et 2, dans l'ordre. */
const TOURS_ATTENDUS = [
  // Tour 0
  "pseudo:chercher brumelam",
  "pseudo:chercher Corbo",
  "minuteries:armer 13 0",
  "minuteries:reporter 12 1",
  "minuteries:declencher 0",
  "chemin:chercher 0 8",
  // Tour 1
  "minuteries:annuler 10",
  "minuteries:declencher 1",
  "chemin:chercher 0 4",
  "chemin:chercher 2 2",
  "transfert:choisir 7 Hautval 500",
  // Tour 2
  "pseudo:chercher Vasefine",
  "minuteries:declencher 2",
  "transfert:choisir 3 Port-Sel 2000",
];

/** Les quatre briques, pour parcourir un ParBrique. */
const BRIQUES = ["recherches", "minuteries", "chemins", "transferts"] as const;

describe("rejouerTours : l'ordre des appels", () => {
  test("la préparation se fait une fois, avant le tour 0", () => {
    const { journal } = rejouer();
    const preparation = journal.slice(0, PREPARATION_ATTENDUE.length);
    // Les six appels de la préparation, ni plus ni moins, avant tout appel d'un tour.
    assert.deepEqual([...preparation].sort(), [...PREPARATION_ATTENDUE].sort());
    // Les minuteries de départ s'arment après la création, dans l'ordre du fichier.
    const armements = preparation.filter((ligne) => ligne.startsWith("minuteries:armer"));
    assert.deepEqual(armements, [
      "minuteries:armer 10 1",
      "minuteries:armer 11 0",
      "minuteries:armer 12 2",
    ]);
    assert.ok(preparation.indexOf("minuteries:creer") < preparation.indexOf(armements[0] ?? ""));
    // Aucune fabrique n'est rappelée pendant les tours.
    const fabriques = journal.filter(
      (ligne) => ligne.endsWith(":creer") || ligne.includes(":creer "),
    );
    assert.equal(fabriques.length, 3);
  });

  test("dans un tour : recherches, minuteries (événements puis déclenchement), chemins, transferts", () => {
    const { journal } = rejouer();
    assert.deepEqual(journal.slice(PREPARATION_ATTENDUE.length), TOURS_ATTENDUS);
  });

  test("le déclenchement des minuteries est appelé à chaque tour, même sans événement", () => {
    const { journal } = rejouer();
    const declenchements = journal.filter((ligne) => ligne.startsWith("minuteries:declencher"));
    assert.deepEqual(declenchements, [
      "minuteries:declencher 0",
      "minuteries:declencher 1",
      "minuteries:declencher 2",
    ]);
  });

  test("les données des tours au-delà de l'intervalle rejoué sont ignorées", () => {
    const { journal } = rejouer();
    // Tour 5 « zzz », tour 4 armer 14, tour 3 chemin 6 -> 2, tour 6 transfert : jamais appelés.
    assert.ok(!journal.includes("pseudo:chercher zzz"));
    assert.ok(!journal.includes("minuteries:armer 14 4"));
    assert.ok(!journal.includes("chemin:chercher 6 2"));
    assert.ok(!journal.some((ligne) => ligne.includes("4500")));
    assert.ok(!journal.includes("minuteries:declencher 3"));
  });

  test("un seul tour : seulement les appels du tour 0", () => {
    const { journal, bilans } = rejouer(reponsesDeReference(), DONNEES, 1);
    assert.equal(bilans.length, 1);
    assert.deepEqual(journal.slice(PREPARATION_ATTENDUE.length), TOURS_ATTENDUS.slice(0, 6));
  });

  test("la boucle ne modifie pas les données qu'on lui passe", () => {
    const avant = copie(DONNEES);
    rejouer();
    assert.deepEqual(DONNEES, avant);
  });
});

describe("rejouerTours : le bilan et le chronométrage", () => {
  test("un bilan par tour, du tour 0 au dernier, même un tour sans rien pour une brique", () => {
    const { bilans } = rejouer();
    assert.equal(bilans.length, TOURS);
    assert.deepEqual(
      bilans.map((bilan) => bilan.tour),
      [0, 1, 2],
    );
  });

  test("chaque brique reçoit exactement le temps qu'elle a consommé, préparation exclue", () => {
    const { bilans } = rejouer();
    // Voir le calcul dans le commentaire du haut (« Le chronométrage »).
    assert.deepEqual(bilans[0]?.dureesMs, {
      recherches: 4,
      minuteries: 40,
      chemins: 300,
      transferts: 0,
    });
    assert.deepEqual(bilans[1]?.dureesMs, {
      recherches: 0,
      minuteries: 30,
      chemins: 600,
      transferts: 5000,
    });
    assert.deepEqual(bilans[2]?.dureesMs, {
      recherches: 2,
      minuteries: 20,
      chemins: 0,
      transferts: 5000,
    });
  });

  test("le temps total des bilans est celui des tours, sans les 3 030 ms de la préparation", () => {
    const { bilans } = rejouer();
    let total = 0;
    for (const bilan of bilans) {
      for (const brique of BRIQUES) total += bilan.dureesMs[brique];
    }
    // (4 + 0 + 2) + (40 + 30 + 20) + (300 + 600 + 0) + (0 + 5 000 + 5 000) = 10 996.
    assert.equal(total, 10_996);
  });

  test("NOMBRE_TOURS tours sur des données vides : 400 bilans, durées des briques vides nulles", () => {
    const vides: DonneesJeu = {
      comptes: [],
      recherches: [],
      minuteriesDepart: [],
      evenementsMinuterie: [],
      carte: { largeur: 1, hauteur: 1, lignes: ["P"] },
      demandesChemin: [],
      coffres: [],
      demandesTransfert: [],
    };
    const reponses = reponsesDeReference();
    reponses.declenchees = {};
    for (let tour = 0; tour < NOMBRE_TOURS; tour++) reponses.declenchees[tour] = [];
    const { bilans, journal } = rejouer(reponses, vides, NOMBRE_TOURS);
    assert.equal(bilans.length, NOMBRE_TOURS);
    assert.equal(bilans[NOMBRE_TOURS - 1]?.tour, NOMBRE_TOURS - 1);
    for (const bilan of bilans) {
      // Seul le déclenchement des minuteries consomme du temps : 20 ms à chaque tour.
      assert.deepEqual(bilan.dureesMs, {
        recherches: 0,
        minuteries: 20,
        chemins: 0,
        transferts: 0,
      });
    }
    assert.equal(journal.filter((ligne) => ligne.startsWith("minuteries:declencher")).length, 400);
  });
});

// La somme de contrôle
// --------------------
// Une somme par brique et par tour. On part de 0 et, pour chaque valeur
// entière x lue dans l'ordre : somme = (Math.imul(somme + 1, 31) + x) >>> 0.
// Valeurs lues : brique 1, l'identifiant de chaque proposition dans l'ordre
// rendu ; brique 2, chaque identifiant déclenché dans l'ordre rendu ; brique 3,
// le coût de chaque chemin, ou -1 si le joueur est inatteignable ; brique 4, la
// valeur totale de chaque choix. Un tour sans travail garde 0.
// Le « + 1 » sert à voir un 0 en tête : sans lui, [0, 5] et [5] donneraient 5.
//
// Les premiers tests vérifient les propriétés (en changeant une seule réponse
// d'une seule fausse brique) ; « les valeurs exactes » plus bas refont le calcul
// à la main pour chaque brique et chaque tour des petites données.

/**
 * Vérifie que seule la somme de `brique` au tour `tour` a changé entre deux
 * rejeux : toutes les autres sommes (autres briques, autres tours) sont égales.
 */
function seuleChange(
  reference: BilanTour[],
  autre: BilanTour[],
  brique: (typeof BRIQUES)[number],
  tour: number,
): void {
  for (let t = 0; t < reference.length; t++) {
    for (const b of BRIQUES) {
      const avant = reference[t]?.controles[b];
      const apres = autre[t]?.controles[b];
      if (b === brique && t === tour) {
        assert.notEqual(apres, avant, `la somme ${b} du tour ${t} devait changer`);
      } else {
        assert.equal(apres, avant, `la somme ${b} du tour ${t} ne devait pas changer`);
      }
    }
  }
}

/** Vérifie que deux rejeux ont exactement les mêmes sommes de contrôle. */
function memesSommes(reference: BilanTour[], autre: BilanTour[]): void {
  assert.deepEqual(
    autre.map((bilan) => bilan.controles),
    reference.map((bilan) => bilan.controles),
  );
}

describe("rejouerTours : la somme de contrôle", () => {
  test("chaque somme est un entier", () => {
    const { bilans } = rejouer();
    for (const bilan of bilans) {
      for (const brique of BRIQUES) {
        assert.ok(
          Number.isSafeInteger(bilan.controles[brique]),
          `somme ${brique} du tour ${bilan.tour} : ${bilan.controles[brique]}`,
        );
      }
    }
  });

  test("deux rejeux des mêmes données donnent les mêmes sommes", () => {
    memesSommes(rejouer().bilans, rejouer().bilans);
  });

  test("recherches : changer un identifiant proposé change la somme de ce tour seulement", () => {
    const reponses = reponsesDeReference();
    reponses.propositions.brumelam = [
      { id: 0, pseudo: "Brumelame", distance: 1 },
      { id: 1, pseudo: "Corbeau_7", distance: 7 },
    ];
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "recherches", 0);
  });

  test("recherches : l'ordre des identifiants compte", () => {
    const reponses = reponsesDeReference();
    reponses.propositions.brumelam = [
      { id: 2, pseudo: "Vasefine", distance: 7 },
      { id: 0, pseudo: "Brumelame", distance: 1 },
    ];
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "recherches", 0);
  });

  test("recherches : la distance et le pseudo ne comptent pas", () => {
    const reponses = reponsesDeReference();
    reponses.propositions.brumelam = [
      { id: 0, pseudo: "Autre", distance: 3 },
      { id: 2, pseudo: "Encore", distance: 9 },
    ];
    memesSommes(rejouer().bilans, rejouer(reponses).bilans);
  });

  test("minuteries : un identifiant de moins change la somme de ce tour seulement", () => {
    const reponses = reponsesDeReference();
    reponses.declenchees[0] = [11];
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "minuteries", 0);
  });

  test("minuteries : l'ordre des identifiants déclenchés compte", () => {
    const reponses = reponsesDeReference();
    reponses.declenchees[0] = [13, 11];
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "minuteries", 0);
  });

  test("chemins : un autre coût change la somme de ce tour seulement", () => {
    const reponses = reponsesDeReference();
    reponses.chemins["0>8"] = { cout: 12, cases: [0, 3, 6, 7, 8] };
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "chemins", 0);
  });

  test("chemins : un joueur inatteignable ne compte pas comme un coût de 0", () => {
    const reponses = reponsesDeReference();
    reponses.chemins["0>4"] = { cout: 0, cases: [0] };
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "chemins", 1);
  });

  test("chemins : d'autres cases pour le même coût ne changent rien", () => {
    const reponses = reponsesDeReference();
    // 0 -> 1 -> 2 -> 5 -> 8 : 3 + 1 + 1 + 1 = 6 en vrai, mais seul le coût rendu compte.
    reponses.chemins["0>8"] = { cout: 11, cases: [0, 1, 2, 5, 8] };
    memesSommes(rejouer().bilans, rejouer(reponses).bilans);
  });

  test("transferts : une autre valeur totale change la somme de ce tour seulement", () => {
    const reponses = reponsesDeReference();
    reponses.choix[7] = { indices: [0, 1], poidsTotal: 160, valeurTotale: 121 };
    seuleChange(rejouer().bilans, rejouer(reponses).bilans, "transferts", 1);
  });

  test("transferts : d'autres indices ou un autre poids pour la même valeur ne changent rien", () => {
    const reponses = reponsesDeReference();
    reponses.choix[7] = { indices: [1], poidsTotal: 40, valeurTotale: 120 };
    memesSommes(rejouer().bilans, rejouer(reponses).bilans);
  });
});

describe("rejouerTours : les valeurs exactes de la somme de contrôle", () => {
  // Une étape de la formule, f(s, x) = ((s + 1) x 31 + x), ramenée sur 32 bits.
  // Exemples : [] -> 0 ; [0] -> 1 x 31 + 0 = 31 ; [5] -> 31 + 5 = 36 ;
  // [0, 5] -> 31 puis 32 x 31 + 5 = 997 ; [-1] -> 31 - 1 = 30.

  test("les petites données, brique par brique et tour par tour", () => {
    const { bilans } = rejouer();
    // Recherches, tour 0 : « brumelam » rend [0, 2], « Corbo » rend [1, 0] ;
    // on lit 0, 2, 1, 0 (un 0 en tête) :
    //   0 -> 1 x 31 + 0 = 31
    //   2 -> 32 x 31 + 2 = 994
    //   1 -> 995 x 31 + 1 = 30 846
    //   0 -> 30 847 x 31 + 0 = 956 257
    // Tour 1 : aucune recherche -> 0. Tour 2 : « Vasefine » rend [2] -> 31 + 2 = 33.
    // Minuteries, tour 0 : [11, 13] -> 31 + 11 = 42, puis 43 x 31 + 13 = 1 346 ;
    //   tour 1 : [12] -> 43 ; tour 2 : déclenchement vide -> 0.
    // Chemins, tour 0 : coût 11 -> 42 ; tour 1 : inatteignable puis coût 0 ->
    //   31 - 1 = 30, puis 31 x 31 + 0 = 961 ; tour 2 : aucun chemin -> 0.
    // Transferts, tour 0 : aucun -> 0 ; tour 1 : valeur 120 -> 151 ;
    //   tour 2 : valeur 12 -> 43.
    assert.deepEqual(
      bilans.map((bilan) => bilan.controles),
      [
        { recherches: 956_257, minuteries: 1346, chemins: 42, transferts: 0 },
        { recherches: 0, minuteries: 43, chemins: 961, transferts: 151 },
        { recherches: 33, minuteries: 0, chemins: 0, transferts: 43 },
      ],
    );
  });

  test("minuteries : un seul identifiant 0 ne vaut pas un tour sans travail", () => {
    const reponses = reponsesDeReference();
    reponses.declenchees[2] = [0];
    // [0] -> 31, alors que le déclenchement vide du tour 2 donnait 0.
    assert.equal(rejouer(reponses).bilans[2]?.controles.minuteries, 31);
  });

  test("minuteries : un 0 en tête compte, [0, 5] ne vaut pas [5]", () => {
    const avecZero = reponsesDeReference();
    avecZero.declenchees[0] = [0, 5];
    const sansZero = reponsesDeReference();
    sansZero.declenchees[0] = [5];
    // [0, 5] -> 31 puis 32 x 31 + 5 = 997 ; [5] -> 31 + 5 = 36.
    assert.equal(rejouer(avecZero).bilans[0]?.controles.minuteries, 997);
    assert.equal(rejouer(sansZero).bilans[0]?.controles.minuteries, 36);
  });

  test("chemins : un coût 0 en tête (monstre déjà sur la case du joueur)", () => {
    // Au tour 1, la demande 2 -> 2 passe avant la demande 0 -> 4.
    const donnees = copie(DONNEES);
    donnees.demandesChemin = [
      { tour: 0, monstre: 0, caseMonstre: 0, caseJoueur: 8 },
      { tour: 1, monstre: 2, caseMonstre: 2, caseJoueur: 2 },
      { tour: 1, monstre: 1, caseMonstre: 0, caseJoueur: 4 },
    ];
    // On lit 0 puis -1 : 1 x 31 + 0 = 31, puis 32 x 31 - 1 = 991.
    assert.equal(rejouer(reponsesDeReference(), donnees).bilans[1]?.controles.chemins, 991);
  });

  test("chemins : un seul chemin de coût 0 ne vaut pas un tour sans travail", () => {
    const donnees = copie(DONNEES);
    donnees.demandesChemin = [{ tour: 2, monstre: 2, caseMonstre: 2, caseJoueur: 2 }];
    const { bilans } = rejouer(reponsesDeReference(), donnees);
    // Tour 2 : [0] -> 31 ; tours 0 et 1 : aucun chemin -> 0.
    assert.equal(bilans[2]?.controles.chemins, 31);
    assert.equal(bilans[0]?.controles.chemins, 0);
  });

  test("transferts : une valeur totale nulle ne vaut pas un tour sans travail", () => {
    const reponses = reponsesDeReference();
    reponses.choix[3] = { indices: [], poidsTotal: 0, valeurTotale: 0 };
    // Tour 2 : [0] -> 31.
    assert.equal(rejouer(reponses).bilans[2]?.controles.transferts, 31);
  });
});

describe("rejouerTours : l'horloge par défaut et la préparation", () => {
  test("sans horloge, la boucle tourne avec performance.now et rend des durées finies", () => {
    const journal: string[] = [];
    const briques = faussesBriques(journal, { maintenant: 0 }, reponsesDeReference());
    // Le contrat rend l'horloge facultative : on la laisse de côté exprès.
    const options = { tours: TOURS } as OptionsRejeu;
    const bilans = rejouerTours(DONNEES, briques, options);
    assert.equal(bilans.length, TOURS);
    for (const bilan of bilans) {
      for (const brique of BRIQUES) {
        const duree = bilan.dureesMs[brique];
        assert.ok(
          Number.isFinite(duree) && duree >= 0,
          `${brique} au tour ${bilan.tour} : ${duree}`,
        );
      }
    }
  });

  test("un coffre inconnu sur un tour rejoué : RangeError avant tout appel aux briques", () => {
    const donnees = copie(DONNEES);
    donnees.demandesTransfert = [
      { tour: 1, joueur: 0, coffre: 99, villeArrivee: "Hautval", monture: "sac", capacite: 500 },
    ];
    const journal: string[] = [];
    const briques = faussesBriques(journal, { maintenant: 0 }, reponsesDeReference());
    assert.throws(
      () => rejouerTours(donnees, briques, { tours: TOURS, horloge: () => 0 }),
      (erreur: unknown) => {
        assert.ok(erreur instanceof RangeError);
        assert.match(erreur.message, /^Boucle des tours : /);
        assert.match(erreur.message, /99/);
        return true;
      },
    );
    assert.deepEqual(journal, []);
  });

  test("un coffre inconnu sur un tour au-delà du dernier rejoué : ignoré", () => {
    const donnees = copie(DONNEES);
    donnees.demandesTransfert = [
      { tour: 5, joueur: 0, coffre: 99, villeArrivee: "Hautval", monture: "sac", capacite: 500 },
    ];
    const { bilans, journal } = rejouer(reponsesDeReference(), donnees);
    assert.equal(bilans.length, TOURS);
    assert.ok(!journal.some((ligne) => ligne.startsWith("transfert:")));
  });

  test("une fabrique qui lève pendant la préparation : erreur enveloppée, origine en cause", () => {
    const journal: string[] = [];
    const briques = faussesBriques(journal, { maintenant: 0 }, reponsesDeReference());
    const origine = new RangeError("Brique 3 : la carte est trop petite");
    briques.creerChercheurDeChemin = () => {
      throw origine;
    };
    assert.throws(
      () => rejouerTours(DONNEES, briques, { tours: TOURS, horloge: () => 0 }),
      (erreur: unknown) => {
        assert.ok(erreur instanceof Error);
        assert.match(erreur.message, /^Boucle des tours : /);
        assert.equal(erreur.cause, origine);
        return true;
      },
    );
    // Aucun tour n'a commencé.
    assert.ok(!journal.some((ligne) => ligne.startsWith("minuteries:declencher")));
  });
});

describe("rejouerTours : les erreurs", () => {
  /** Rejoue avec des options données, et rend le journal pour vérifier que rien n'a été appelé. */
  function rejouerAvec(options: unknown): { lancer: () => BilanTour[]; journal: string[] } {
    const journal: string[] = [];
    const horloge: FausseHorloge = { maintenant: 0 };
    const briques = faussesBriques(journal, horloge, reponsesDeReference());
    return {
      lancer: () => rejouerTours(DONNEES, briques, options as OptionsRejeu),
      journal,
    };
  }

  for (const tours of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    test(`un nombre de tours de ${tours} : RangeError, avant toute préparation`, () => {
      const { lancer, journal } = rejouerAvec({ tours, horloge: () => 0 });
      assert.throws(lancer, RangeError);
      assert.deepEqual(journal, []);
    });
  }

  for (const tours of ["3", undefined, null]) {
    test(`un nombre de tours ${JSON.stringify(tours)} : TypeError, avant toute préparation`, () => {
      const { lancer, journal } = rejouerAvec({ tours, horloge: () => 0 });
      assert.throws(lancer, TypeError);
      assert.deepEqual(journal, []);
    });
  }

  test("une horloge qui n'est pas une fonction : TypeError, avant toute préparation", () => {
    const { lancer, journal } = rejouerAvec({ tours: 3, horloge: 0 });
    assert.throws(lancer, TypeError);
    assert.deepEqual(journal, []);
  });

  test("une brique qui lève une erreur : l'erreur remonte et le tour s'arrête là", () => {
    const journal: string[] = [];
    const horloge: FausseHorloge = { maintenant: 0 };
    const briques = faussesBriques(journal, horloge, reponsesDeReference());
    const vraiChercheur = briques.creerChercheurDeChemin;
    // Le chercheur de chemin plante sur la demande 2 -> 2 du tour 1.
    briques.creerChercheurDeChemin = (carte) => {
      const chercheur = vraiChercheur(carte);
      return {
        chercher: (depart, arrivee) => {
          if (depart === 2) throw new Error("panne du chercheur de chemin");
          return chercheur.chercher(depart, arrivee);
        },
      };
    };
    assert.throws(
      () => rejouerTours(DONNEES, briques, { tours: TOURS, horloge: () => horloge.maintenant }),
      (erreur: unknown) => {
        // L'erreur d'origine remonte telle quelle, ou enveloppée (dans son message ou sa cause).
        assert.ok(erreur instanceof Error);
        const cause = erreur.cause instanceof Error ? erreur.cause.message : "";
        assert.match(`${erreur.message} ${cause}`, /panne du chercheur de chemin/);
        return true;
      },
    );
    // Rien après la panne : ni le transfert du tour 1, ni le tour 2.
    assert.equal(journal.at(-1), "chemin:chercher 0 4");
    assert.ok(!journal.some((ligne) => ligne.startsWith("transfert:")));
    assert.ok(!journal.includes("minuteries:declencher 2"));
  });
});

// Le chargement des données
// -------------------------
// Chaque test écrit les huit fichiers de FICHIERS dans un dossier temporaire du
// système (jamais dans le dépôt), en abîme un s'il le faut, et efface le
// dossier à la fin, même si le test échoue.

/**
 * Écrit les huit fichiers des petites données dans un nouveau dossier temporaire.
 *
 * @param remplacer un contenu brut à écrire à la place de certains fichiers
 * @returns le chemin du dossier
 */
function ecrireDossier(remplacer: Partial<Record<keyof DonneesJeu, string>> = {}): string {
  const dossier = mkdtempSync(join(tmpdir(), "nbs-serveur-"));
  for (const cle of Object.keys(FICHIERS) as (keyof DonneesJeu)[]) {
    const contenu = remplacer[cle] ?? JSON.stringify(DONNEES[cle]);
    writeFileSync(join(dossier, FICHIERS[cle]), contenu, "utf8");
  }
  return dossier;
}

/** Lance `essai` avec un dossier temporaire, puis l'efface quoi qu'il arrive. */
function avecDossier(
  remplacer: Partial<Record<keyof DonneesJeu, string>>,
  essai: (dossier: string) => void,
): void {
  const dossier = ecrireDossier(remplacer);
  try {
    essai(dossier);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

/**
 * Vérifie que `lancer` lève une erreur de la classe donnée, dont le message
 * commence par « Données : » et contient chacun des textes attendus.
 */
function leveDonnees(lancer: () => unknown, classe: typeof Error, ...textes: string[]): void {
  assert.throws(lancer, (erreur: unknown) => {
    assert.ok(erreur instanceof classe, `attendu ${classe.name}, reçu ${String(erreur)}`);
    assert.match(erreur.message, /^Données : /);
    for (const texte of textes) assert.ok(erreur.message.includes(texte), erreur.message);
    return true;
  });
}

describe("chargerDonnees", () => {
  test("les données relues sont celles écrites", () => {
    avecDossier({}, (dossier) => {
      assert.deepEqual(chargerDonnees(dossier), DONNEES);
    });
  });

  test("un fichier absent : Error qui nomme le fichier", () => {
    avecDossier({}, (dossier) => {
      unlinkSync(join(dossier, FICHIERS.coffres));
      leveDonnees(() => chargerDonnees(dossier), Error, FICHIERS.coffres);
    });
  });

  test("un JSON mal formé : Error qui nomme le fichier", () => {
    avecDossier({ demandesChemin: "[{ tour: 0," }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), Error, FICHIERS.demandesChemin);
    });
  });

  test("un objet à la place d'un tableau : TypeError qui nomme le fichier", () => {
    avecDossier({ comptes: JSON.stringify({ id: 0, pseudo: "Brumelame" }) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), TypeError, FICHIERS.comptes);
    });
  });

  test("un tableau à la place de la carte : TypeError qui nomme le fichier", () => {
    avecDossier({ carte: JSON.stringify(["PFP", "PEP", "PMP"]) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), TypeError, FICHIERS.carte);
    });
  });

  test("un champ manquant : TypeError qui nomme le fichier et l'élément fautif", () => {
    const recherches = [
      { tour: 0, saisie: "brumelam", nature: "faute", compteVise: 0 },
      { tour: 0, nature: "faute", compteVise: 1 },
    ];
    avecDossier({ recherches: JSON.stringify(recherches) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), TypeError, FICHIERS.recherches, "1");
    });
  });

  test("un tour négatif : RangeError qui nomme le fichier", () => {
    const demandes = [{ ...DONNEES.demandesTransfert[0], tour: -1 }];
    avecDossier({ demandesTransfert: JSON.stringify(demandes) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), RangeError, FICHIERS.demandesTransfert);
    });
  });

  test("un dossier absent : Error qui commence par « Données : »", () => {
    const dossier = mkdtempSync(join(tmpdir(), "nbs-serveur-"));
    rmSync(dossier, { recursive: true, force: true });
    leveDonnees(() => chargerDonnees(dossier), Error);
  });

  test("une action de minuterie inconnue : RangeError qui nomme le fichier", () => {
    const evenements = [{ tour: 0, action: "lancer", id: 13, joueur: 0, echeance: 0 }];
    avecDossier({ evenementsMinuterie: JSON.stringify(evenements) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), RangeError, FICHIERS.evenementsMinuterie);
    });
  });

  test("« armer » sans échéance : RangeError qui nomme le fichier", () => {
    const evenements = [{ tour: 0, action: "armer", id: 13, joueur: 0, echeance: null }];
    avecDossier({ evenementsMinuterie: JSON.stringify(evenements) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), RangeError, FICHIERS.evenementsMinuterie);
    });
  });

  test("une rareté inconnue : RangeError qui nomme le fichier", () => {
    const coffres = copie(DONNEES.coffres);
    const objet = coffres[0]?.objets[0];
    assert.ok(objet);
    (objet as { rarete: string }).rarete = "mythique";
    avecDossier({ coffres: JSON.stringify(coffres) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), RangeError, FICHIERS.coffres);
    });
  });

  test("des tours qui ne sont pas en ordre croissant : RangeError qui nomme le fichier", () => {
    const recherches = [
      { tour: 2, saisie: "Vasefine", nature: "exacte", compteVise: 2 },
      { tour: 0, saisie: "brumelam", nature: "faute", compteVise: 0 },
    ];
    avecDossier({ recherches: JSON.stringify(recherches) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), RangeError, FICHIERS.recherches);
    });
  });

  test("une ligne de carte qui n'est pas une chaîne : TypeError qui nomme le fichier", () => {
    const carte = { largeur: 3, hauteur: 3, lignes: ["PFP", 5, "PMP"] };
    avecDossier({ carte: JSON.stringify(carte) }, (dossier) => {
      leveDonnees(() => chargerDonnees(dossier), TypeError, FICHIERS.carte);
    });
  });

  // Un identifiant en double : sans contrôle, le second coffre remplacerait le
  // premier dans la table de la boucle, et la demande recevrait le mauvais coffre.
  test("un identifiant de coffre en double : RangeError qui nomme les deux éléments", () => {
    // Les coffres 7 (élément 0) et 3 (élément 1), puis une copie du coffre 3 renumérotée 7.
    const coffres = [...DONNEES.coffres, { ...DONNEES.coffres[1], id: 7 }];
    avecDossier({ coffres: JSON.stringify(coffres) }, (dossier) => {
      leveDonnees(
        () => chargerDonnees(dossier),
        RangeError,
        `${FICHIERS.coffres}, élément 2 : l'identifiant 7 est déjà pris par l'élément 0`,
      );
    });
  });

  test("un identifiant de compte en double : RangeError qui nomme les deux éléments", () => {
    // Les comptes 0, 1, 2, puis un quatrième compte qui reprend l'identifiant 1.
    const comptes = [...DONNEES.comptes, { id: 1, pseudo: "Doublon" }];
    avecDossier({ comptes: JSON.stringify(comptes) }, (dossier) => {
      leveDonnees(
        () => chargerDonnees(dossier),
        RangeError,
        `${FICHIERS.comptes}, élément 3 : l'identifiant 1 est déjà pris par l'élément 1`,
      );
    });
  });
});
