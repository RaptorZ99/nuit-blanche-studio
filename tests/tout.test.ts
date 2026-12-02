// Tests de la commande unique (bench/tout.ts, issues #2 et #11).
//
// La commande enchaîne cinq étapes : génération, tests, mesures, CSV, bilan.
// Ici on ne lance jamais les vraies étapes (lancer npm test depuis npm test ne
// finirait pas) : on donne à la commande de faux outils qui notent chaque
// appel dans un journal. On vérifie l'ordre, le nombre de rejeux, le contenu
// des deux CSV, le tableau affiché, l'arrêt à la première étape qui échoue,
// le refus sans --expose-gc et les refus d'échelle.
//
// Les faux rejeux : 400 tours identiques, chacun avec 1 ms de recherches,
// 1 ms de minuteries, 2 ms de chemins et 1 ms de transferts (total 5 ms).
// Donc, pour chaque brique : médiane = 95e centile = maximum = sa durée, aucun
// tour au-dessus du budget (5, 5, 20, 5 ; 35 pour les quatre), toutes tiennent.

import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  APPROCHES,
  ECHAUFFEMENT_REJEUX,
  type Etape,
  enchainer,
  fabriquerEtapes,
  lancerCommande,
  type Outils,
  principal,
  REPETITIONS_REJEUX,
} from "../bench/tout.ts";
import {
  type BilanTour,
  type Briques,
  type CelluleCsv,
  type DonneesJeu,
  GRAINE,
  NOMBRE_TOURS,
} from "../src/contrat.ts";

/** Une sortie qui retient ce qu'on lui écrit, à la place de la console. */
function sortie() {
  const lignes: string[] = [];
  return { lignes, ecrire: (ligne: string) => lignes.push(ligne) };
}

/** Une étape qui note son passage dans le journal. */
function etapeQuiNote(nom: string, journal: string[]): Etape {
  return { nom, lancer: () => journal.push(nom) };
}

const RACINE_FICTIVE = join(tmpdir(), "nbs-racine-fictive");

/** Des données vides : les faux outils ne les lisent pas. */
const DONNEES_VIDES: DonneesJeu = {
  comptes: [],
  recherches: [],
  minuteriesDepart: [],
  evenementsMinuterie: [],
  carte: { largeur: 1, hauteur: 1, lignes: ["P"] },
  demandesChemin: [],
  coffres: [],
  demandesTransfert: [],
};

/** Une fausse brique : le faux rejeu ne l'appelle jamais, un appel se verrait. */
function jamaisAppelee(): never {
  throw new Error("une fausse brique a été appelée");
}

const FAUSSES_BRIQUES: Briques = {
  creerChercheurDePseudo: jamaisAppelee,
  creerMinuteries: jamaisAppelee,
  creerChercheurDeChemin: jamaisAppelee,
  choisirObjets: jamaisAppelee,
};

/** Un faux rejeu de `tours` tours identiques (voir le commentaire du haut). */
function fauxRejeu(tours: number, controleChemins = 3): BilanTour[] {
  const bilans: BilanTour[] = [];
  for (let tour = 0; tour < tours; tour++) {
    bilans.push({
      tour,
      dureesMs: { recherches: 1, minuteries: 1, chemins: 2, transferts: 1 },
      controles: { recherches: 1, minuteries: 2, chemins: controleChemins, transferts: 4 },
    });
  }
  return bilans;
}

/** Un CSV écrit par les faux outils : son nom, son en-tête et ses lignes. */
interface CsvEcrit {
  nomFichier: string;
  entete: string[];
  lignes: CelluleCsv[][];
}

/**
 * De faux outils qui notent chaque appel dans le journal. `remplacer` change
 * un outil, pour simuler une panne. Le faux `mesurer` appelle la fonction
 * comme le vrai : échauffement puis répétitions.
 */
function fauxOutils(
  journal: string[],
  remplacer: Partial<Outils> = {},
  csv: CsvEcrit[] = [],
): Outils {
  return {
    generer: (graine, echelle, dossier) => {
      journal.push(`generer ${graine} ${echelle} ${dossier}`);
      return [];
    },
    lancerCommande: (commande, args, dossier) => {
      journal.push(`commande ${commande} ${args.join(" ")} ${dossier}`);
      return 0;
    },
    chargerDonnees: (dossier) => {
      journal.push(`charger ${dossier}`);
      return DONNEES_VIDES;
    },
    rejouerTours: (donnees, briques, options) => {
      assert.equal(donnees, DONNEES_VIDES);
      assert.equal(briques, FAUSSES_BRIQUES);
      journal.push(`rejouer ${options.tours}`);
      return fauxRejeu(options.tours);
    },
    mesurer: (nom, fonction, options) => {
      journal.push(`mesurer ${nom} ${options.echauffement} ${options.repetitions}`);
      let controle = 0;
      for (let i = 0; i < options.echauffement + options.repetitions; i++) controle = fonction();
      return { nom, dureesMs: [1, 2, 3], medianeMs: 2, centile95Ms: 3, controle };
    },
    ecrireCsv: (dossier, nomFichier, entete, lignes) => {
      journal.push(`csv ${dossier} ${nomFichier} ${entete[0]} ${lignes.length}`);
      csv.push({ nomFichier, entete, lignes });
      return join(dossier, nomFichier);
    },
    briques: FAUSSES_BRIQUES,
    gcExpose: true,
    racine: RACINE_FICTIVE,
    horodatage: "2026-12-02T20-00-00",
    ...remplacer,
  };
}

/** Lance la commande avec de faux outils et rend tout ce qu'elle a produit. */
function lancer(remplacer: Partial<Outils> = {}, args: string[] = ["petite"]) {
  const journal: string[] = [];
  const csv: CsvEcrit[] = [];
  const afficher = sortie();
  const signaler = sortie();
  const code = principal(args, {
    outils: fauxOutils(journal, remplacer, csv),
    afficher: afficher.ecrire,
    signaler: signaler.ecrire,
  });
  return { code, journal, csv, affiche: afficher.lignes, signale: signaler.lignes.join("\n") };
}

describe("enchainer", () => {
  test("lance les étapes dans l'ordre et rend 0 si toutes passent", () => {
    const journal: string[] = [];
    const afficher = sortie();
    const etapes = ["a", "b", "c"].map((nom) => etapeQuiNote(nom, journal));
    assert.equal(
      enchainer(etapes, afficher.ecrire, () => {}),
      0,
    );
    assert.deepEqual(journal, ["a", "b", "c"]);
    assert.match(afficher.lignes.join("\n"), /\[1\/3\] a[\s\S]*\[3\/3\] c/);
  });

  test("s'arrête à la première étape qui échoue et dit laquelle, sans trace de pile", () => {
    const journal: string[] = [];
    const signaler = sortie();
    const etapes: Etape[] = [
      etapeQuiNote("a", journal),
      {
        nom: "b",
        lancer: () => {
          throw new Error("panne de b");
        },
      },
      etapeQuiNote("c", journal),
    ];
    assert.equal(
      enchainer(etapes, () => {}, signaler.ecrire),
      1,
    );
    assert.deepEqual(journal, ["a"]);
    const texte = signaler.lignes.join("\n");
    assert.match(texte, /« b ».*panne de b/);
    assert.doesNotMatch(texte, /\n\s+at /);
  });

  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
    const signaler = sortie();
    const etapes: Etape[] = [
      {
        nom: "x",
        lancer: () => {
          throw "panne sans Error";
        },
      },
    ];
    assert.equal(
      enchainer(etapes, () => {}, signaler.ecrire),
      1,
    );
    assert.match(signaler.lignes.join("\n"), /panne sans Error/);
  });
});

describe("fabriquerEtapes", () => {
  test("cinq étapes : génération, tests, mesures, CSV, bilan", () => {
    const etapes = fabriquerEtapes("petite", fauxOutils([]), () => {});
    assert.deepEqual(
      etapes.map((e) => e.nom),
      ["génération", "tests", "mesures", "CSV", "bilan"],
    );
  });

  test("les étapes des CSV et du bilan refusent de tourner sans mesure", () => {
    const journal: string[] = [];
    const etapes = fabriquerEtapes("petite", fauxOutils(journal), () => {});
    assert.throws(() => etapes[3]?.lancer(), /aucune mesure/);
    assert.throws(() => etapes[4]?.lancer(), /aucune mesure/);
    assert.deepEqual(journal, []);
  });
});

describe("principal, la commande npm run tout", () => {
  test("un rejeu d'échauffement, puis cinq rejeux mesurés", () => {
    assert.equal(ECHAUFFEMENT_REJEUX, 1);
    assert.equal(REPETITIONS_REJEUX, 5);
  });

  test("enchaîne génération, tests, mesures (6 rejeux de 400 tours) et deux CSV", () => {
    const { code, journal, signale } = lancer();
    assert.equal(code, 0, signale);
    const donnees = join(RACINE_FICTIVE, "data", "petite");
    const resultats = join(RACINE_FICTIVE, "bench", "resultats");
    const rejeux = Array(ECHAUFFEMENT_REJEUX + REPETITIONS_REJEUX).fill(`rejouer ${NOMBRE_TOURS}`);
    assert.deepEqual(journal, [
      `generer ${GRAINE} petite ${donnees}`,
      `commande npm test ${RACINE_FICTIVE}`,
      `charger ${donnees}`,
      `mesurer rejeu petite ${ECHAUFFEMENT_REJEUX} ${REPETITIONS_REJEUX}`,
      ...rejeux,
      `csv ${resultats} 2026-12-02T20-00-00-petite-tours.csv tour ${NOMBRE_TOURS}`,
      `csv ${resultats} 2026-12-02T20-00-00-petite-briques.csv brique 5`,
    ]);
  });

  test("le CSV par tour : la durée de chaque brique et le total", () => {
    const { csv } = lancer();
    const tours = csv[0];
    assert.ok(tours);
    assert.deepEqual(tours.entete, [
      "tour",
      "recherches_ms",
      "minuteries_ms",
      "chemins_ms",
      "transferts_ms",
      "total_ms",
    ]);
    assert.equal(tours.lignes.length, NOMBRE_TOURS);
    assert.deepEqual(tours.lignes[0], [0, 1, 1, 2, 1, 5]);
    assert.deepEqual(tours.lignes[NOMBRE_TOURS - 1], [NOMBRE_TOURS - 1, 1, 1, 2, 1, 5]);
  });

  test("le CSV par brique : approche, budget, médiane, 95e centile, maximum, au-dessus, verdict", () => {
    const { csv } = lancer();
    const briques = csv[1];
    assert.ok(briques);
    assert.deepEqual(briques.entete, [
      "brique",
      "approche",
      "budget_ms",
      "mediane_ms",
      "centile95_ms",
      "max_ms",
      "tours_au_dessus",
      "verdict",
    ]);
    assert.deepEqual(briques.lignes, [
      ["recherches", "Levenshtein en force brute", 5, 1, 1, 1, 0, "tient"],
      ["minuteries", "tas binaire", 5, 1, 1, 1, 0, "tient"],
      ["chemins", "Dijkstra avec tas", 20, 2, 2, 2, 0, "tient"],
      ["transferts", "glouton par ratio", 5, 1, 1, 1, 0, "tient"],
      // La ligne des quatre ensemble ne dit pas « tient » : ce n'est qu'une somme.
      ["tour", "les quatre ensemble", 35, 5, 5, 5, 0, "somme sous 35 ms"],
    ]);
  });

  test("une brique au-dessus de son budget est jugée « ne tient pas »", () => {
    const lent: Partial<Outils> = {
      rejouerTours: (_donnees, _briques, options) =>
        fauxRejeu(options.tours).map((bilan) => ({
          ...bilan,
          dureesMs: { ...bilan.dureesMs, chemins: 21 },
        })),
    };
    const { code, csv, affiche } = lancer(lent);
    assert.equal(code, 0);
    assert.deepEqual(csv[1]?.lignes[2], [
      "chemins",
      "Dijkstra avec tas",
      20,
      21,
      21,
      21,
      NOMBRE_TOURS,
      "ne tient pas",
    ]);
    assert.ok(affiche.some((ligne) => /chemins.*ne tient pas/.test(ligne)));
    // Tour complet : 1 + 1 + 21 + 1 = 24 ms, sous 35 ms. La somme ne compense pas les chemins.
    assert.deepEqual(csv[1]?.lignes[4]?.[7], "somme sous 35 ms");
    const texte = affiche.join("\n");
    assert.match(texte, /3 briques sur 4 tiennent leur budget/);
    // Au plus 5 % des 400 tours au-dessus du budget : 20 tours.
    assert.match(
      texte,
      /chemins : 400 tours sur 400 au-dessus de 20 ms, alors que 20 au plus sont permis/,
    );
  });

  test("quatre briques qui tiennent : la conclusion le dit, sans ligne d'échec", () => {
    const texte = lancer().affiche.join("\n");
    assert.match(texte, /4 briques sur 4 tiennent leur budget/);
    assert.doesNotMatch(texte, /au plus sont permis/);
  });

  test("une somme au-dessus de 35 ms : la ligne des quatre ensemble le dit, sans verdict", () => {
    // Chemins à 40 ms : total 1 + 1 + 40 + 1 = 43 ms à chaque tour.
    const lent: Partial<Outils> = {
      rejouerTours: (_donnees, _briques, options) =>
        fauxRejeu(options.tours).map((bilan) => ({
          ...bilan,
          dureesMs: { ...bilan.dureesMs, chemins: 40 },
        })),
    };
    const { csv, affiche } = lancer(lent);
    assert.equal(csv[1]?.lignes[4]?.[7], "somme au-dessus de 35 ms");
    const ligneTour = affiche.find((ligne) => ligne.includes("quatre ensemble"));
    assert.ok(ligneTour);
    assert.match(ligneTour, /somme au-dessus de 35 ms/);
    assert.doesNotMatch(ligneTour, /tient/);
  });

  test("le tableau final : une ligne par brique, les quatre ensemble, puis deux phrases", () => {
    const { affiche } = lancer();
    const texte = affiche.join("\n");
    for (const [brique, approche] of Object.entries(APPROCHES)) {
      assert.ok(
        affiche.some((ligne) => ligne.includes(brique) && ligne.includes(approche)),
        `pas de ligne pour ${brique}`,
      );
    }
    assert.ok(affiche.some((ligne) => /quatre ensemble.*35/.test(ligne)));
    assert.match(texte, /15 ms/);
    assert.match(texte, /petite échelle/);
    assert.match(texte, /5 000 joueurs connectés/);
    assert.match(texte, /approche A/);
    assert.match(texte, /pas encore la réponse/);
    assert.match(texte, /sur secteur/);
    // La ligne des quatre ensemble ne porte pas de verdict « tient ».
    const ligneTour = affiche.find((ligne) => ligne.includes("quatre ensemble"));
    assert.ok(ligneTour);
    assert.match(ligneTour, /somme sous 35 ms/);
    assert.doesNotMatch(ligneTour, /tient/);
  });

  test("la médiane à 0 ms des recherches est expliquée : 320 tours sur 400 sans recherche", () => {
    // Petite échelle : une recherche tous les 5 tours, donc 400 / 5 = 80 tours avec
    // recherche et 400 - 80 = 320 sans.
    const texte = lancer().affiche.join("\n");
    assert.match(texte, /une recherche tous les 5 tours/);
    assert.match(texte, /320 tours sur 400 sans recherche/);
    assert.match(texte, /c'est le 95e centile qui juge/);
  });

  test("des sommes de contrôle qui changent d'un rejeu à l'autre arrêtent la commande", () => {
    let appels = 0;
    const instable: Partial<Outils> = {
      rejouerTours: (_donnees, _briques, options) => {
        appels++;
        return fauxRejeu(options.tours, appels === 4 ? 99 : 3);
      },
    };
    const { code, journal, signale } = lancer(instable);
    assert.equal(code, 1);
    assert.match(signale, /« mesures ».*reproductible/);
    assert.ok(!journal.some((ligne) => ligne.startsWith("csv")));
  });

  test("lancée sans --expose-gc : elle le dit et s'arrête avant toute étape", () => {
    const { code, journal, signale } = lancer({ gcExpose: false });
    assert.equal(code, 1);
    assert.deepEqual(journal, []);
    assert.match(signale, /--expose-gc/);
    assert.match(signale, /npm run tout -- petite/);
  });

  test("un fichier de données mal formé : l'erreur claire du chargement, sans trace de pile", () => {
    const { code, journal, signale } = lancer({
      chargerDonnees: () => {
        throw new TypeError("Données : comptes.json doit contenir un tableau");
      },
    });
    assert.equal(code, 1);
    assert.match(signale, /« mesures ».*Données : comptes\.json doit contenir un tableau/);
    assert.doesNotMatch(signale, /\n\s+at /);
    assert.ok(!journal.some((ligne) => ligne.startsWith("mesurer")));
  });

  test("des tests rouges arrêtent la commande avant les mesures", () => {
    const { code, journal, signale } = lancer({ lancerCommande: () => 1 });
    assert.equal(code, 1);
    assert.equal(
      journal.some((ligne) => ligne.startsWith("charger")),
      false,
    );
    assert.match(signale, /« tests ».*npm test.*code 1/);
  });

  test("refuse moyenne et grande, prévues au sprint 2, avec le code 2", () => {
    for (const echelle of ["moyenne", "grande"]) {
      const { code, journal, signale } = lancer({}, [echelle]);
      assert.equal(code, 2);
      assert.deepEqual(journal, []);
      assert.match(signale, /prévue au sprint 2/);
    }
  });

  test("refuse tout le reste avec l'usage et le code 2", () => {
    for (const args of [[], ["geante"], ["petite", "en-trop"], ["2026", "petite"]]) {
      const { code, journal, signale } = lancer({}, args);
      assert.equal(code, 2, JSON.stringify(args));
      assert.deepEqual(journal, []);
      assert.match(signale, /usage : npm run tout -- <échelle>/);
    }
  });
});

describe("lancerCommande", () => {
  test("rend le code de sortie du processus fils", () => {
    assert.equal(lancerCommande(process.execPath, ["-e", "process.exit(3)"], tmpdir()), 3);
    assert.equal(lancerCommande(process.execPath, ["-e", ""], tmpdir()), 0);
  });

  test("une commande introuvable lève une erreur", () => {
    assert.throws(() => lancerCommande("commande-introuvable-nbs", [], tmpdir()));
  });
});
