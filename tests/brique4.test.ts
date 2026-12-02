// Tests de la brique 4 : préparer un transfert entre deux villes (issue #6).
//
// Le problème : un joueur part de Brumeval vers Port-Salant. Dans son coffre
// de banque, il choisit les objets à emporter sans dépasser ce que porte sa
// monture (la capacité, en hectogrammes), pour que leur revente à Port-Salant
// rapporte le plus de pièces d'or. C'est le problème du sac à dos 0/1.
//
// Ce fichier contient, dans l'ordre :
// 1. l'instance de référence de la fiche de cadrage (§4, brique 4), avec les
//    résultats calculés à la main en commentaire ;
// 2. le meilleur choix vérifié par force brute (les 64 combinaisons) ;
// 3. les cas limites et les erreurs annoncées par le contrat (src/contrat.ts) ;
// 4. un test de propriété à graine fixe sur de petits coffres tirés au hasard.
//
// L'approche branchée est le glouton par ratio (approche A) : pour l'instance
// de référence, on attend donc le choix du glouton, pas le meilleur choix.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { choisirObjets } from "../src/brique4-transfert/index.ts";
import {
  CAPACITE_MAX,
  CAPACITE_MONTURE,
  type ChoixTransfert,
  type Coffre,
  type Objet,
  POIDS_MAX_OBJET,
  VALEUR_MAX_OBJET,
} from "../src/contrat.ts";

// =============================================================================
// L'instance de référence
// =============================================================================
//
// Un coffre de 6 objets à la banque de Brumeval. Chaque objet a une valeur de
// revente dans deux villes ; seule compte celle de la ville d'arrivée,
// Port-Salant. Les deux transferts vont à Port-Salant.
//
// Les objets, avec leur valeur à Port-Salant (poids en hg, valeur en or) :
//
//   indice  objet                  poids  valeur  ratio valeur / poids
//   ------  ---------------------  -----  ------  --------------------
//     0     Épée du Kraken            60     300  300 / 60  = 5
//     1     Amulette de corail        10      70   70 / 10  = 7
//     2     Anneau d'argent           20     120  120 / 20  = 6
//     3     Grimoire des marées       30     180  180 / 30  = 6
//     4     Bouclier de la tour      120     480  480 / 120 = 4
//     5     Potion de brume            5      40   40 / 5   = 8
//                                    ---    ----
//                         total      245    1190
//
// Ce que l'instance contient, comme le demande la fiche :
// - l'épée légendaire lourde (60 hg) qui piège le glouton ;
// - deux objets au même ratio : l'anneau (2) et le grimoire (3), ratio 6 ;
// - un objet plus lourd que l'inventaire de 10 kg : le bouclier, 120 hg > 100 hg ;
// - aucune valeur égale au poids, ni à Port-Salant ni à Brumeval.
//
// L'ordre du glouton : du plus grand ratio au plus petit. À ratio égal, le
// contrat dit « plus grande valeur d'abord, puis plus petit indice » : le
// grimoire (180 or) passe avant l'anneau (120 or), bien que son indice soit
// plus grand.
//
//   potion (8) > amulette (7) > grimoire (6, 180 or) > anneau (6, 120 or)
//              > épée (5) > bouclier (4)
//   soit les indices 5, 1, 3, 2, 0, 4.

/** La ville du coffre (ville de départ A). */
const DEPART = "Brumeval";

/** La ville d'arrivée B des deux transferts de référence. */
const ARRIVEE = "Port-Salant";

/** Le coffre de référence : 6 objets, valeurs dans deux villes. */
const COFFRE_REFERENCE: Coffre = {
  id: 0,
  joueur: 7,
  ville: DEPART,
  objets: [
    {
      nom: "Épée du Kraken",
      poids: 60,
      rarete: "legendaire",
      valeurs: { [DEPART]: 250, [ARRIVEE]: 300 },
    },
    {
      nom: "Amulette de corail",
      poids: 10,
      rarete: "rare",
      valeurs: { [DEPART]: 90, [ARRIVEE]: 70 },
    },
    {
      nom: "Anneau d'argent",
      poids: 20,
      rarete: "commun",
      valeurs: { [DEPART]: 100, [ARRIVEE]: 120 },
    },
    {
      nom: "Grimoire des marées",
      poids: 30,
      rarete: "epique",
      valeurs: { [DEPART]: 150, [ARRIVEE]: 180 },
    },
    {
      nom: "Bouclier de la tour",
      poids: 120,
      rarete: "rare",
      valeurs: { [DEPART]: 500, [ARRIVEE]: 480 },
    },
    {
      nom: "Potion de brume",
      poids: 5,
      rarete: "commun",
      valeurs: { [DEPART]: 35, [ARRIVEE]: 40 },
    },
  ],
};

/** Premier transfert : un inventaire de 10 kg, soit 100 hg. */
const CAPACITE_10_KG = 100;

// -----------------------------------------------------------------------------
// Premier transfert : inventaire de 100 hg
// -----------------------------------------------------------------------------
//
// Le glouton, pas à pas (place restante au départ : 100 hg) :
//
//   objet pris ou non         poids  place restante  valeur cumulée
//   ------------------------  -----  --------------  --------------
//   potion (5)       prise        5   100 - 5  = 95              40
//   amulette (1)     prise       10    95 - 10 = 85     40 + 70 = 110
//   grimoire (3)     pris        30    85 - 30 = 55    110 + 180 = 290
//   anneau (2)       pris        20    55 - 20 = 35    290 + 120 = 410
//   épée (0)         laissée     60    60 > 35 : ne rentre plus     410
//   bouclier (4)     laissé     120   120 > 35 : ne rentre pas      410
//
//   Choix du glouton : indices [1, 2, 3, 5], poids 65 hg, valeur 410 or.
//   Le piège : les petits objets au meilleur ratio ont pris la place, il ne
//   reste que 35 hg, et l'épée (60 hg) ne rentre plus.
//
// Le meilleur choix :
//
//   Sans l'épée : le bouclier ne rentre jamais (120 > 100), il reste les quatre
//   petits objets, qui rentrent tous (5 + 10 + 20 + 30 = 65 hg) pour
//   40 + 70 + 120 + 180 = 410 or. C'est le mieux qu'on puisse faire sans l'épée.
//
//   Avec l'épée (60 hg, 300 or) : il reste 40 hg pour les petits objets.
//   Les combinaisons de petits objets qui tiennent dans 40 hg et valent le plus :
//     grimoire + amulette           = 30 + 10      = 40 hg, 180 + 70       = 250 or
//     anneau + amulette + potion    = 20 + 10 + 5  = 35 hg, 120 + 70 + 40  = 230 or
//     grimoire + potion             = 30 + 5       = 35 hg, 180 + 40       = 220 or
//   (le grimoire et l'anneau ensemble font 50 hg : trop lourds.)
//   Le mieux : grimoire + amulette, 250 or, et l'inventaire est plein.
//
//   Meilleur choix : épée + amulette + grimoire, indices [0, 1, 3],
//   poids 60 + 10 + 30 = 100 hg, valeur 300 + 70 + 180 = 550 or.
//   Il est unique : 550 > 410 (sans l'épée), et avec l'épée seule la paire
//   grimoire + amulette atteint 250 or.
//
// Rapport glouton / meilleur : 410 / 550 = 0,745..., soit 74,5 %, sous les
// 95 % du critère du client. C'est le piège que prédit la fiche de cadrage.

/** Le choix du glouton pour le premier transfert, calculé à la main ci-dessus. */
const GLOUTON_10_KG: ChoixTransfert = { indices: [1, 2, 3, 5], poidsTotal: 65, valeurTotale: 410 };

/** Le meilleur choix pour le premier transfert, calculé à la main ci-dessus. */
const MEILLEUR_10_KG: ChoixTransfert = { indices: [0, 1, 3], poidsTotal: 100, valeurTotale: 550 };

// -----------------------------------------------------------------------------
// Second transfert : une mule, 4 500 hg
// -----------------------------------------------------------------------------
//
// Le coffre entier pèse 60 + 10 + 20 + 30 + 120 + 5 = 245 hg, moins que 4 500.
// Le glouton prend chaque objet dans son ordre, la place restante passe de
// 4 500 à 4 495, 4 485, 4 455, 4 435, 4 375, puis 4 255 hg : rien n'est laissé.
//
//   Choix du glouton = meilleur choix : tout le coffre, indices [0, 1, 2, 3, 4, 5],
//   poids 245 hg, valeur 300 + 70 + 120 + 180 + 480 + 40 = 1 190 or.
//   Rien ne fait mieux : toutes les valeurs sont positives, prendre tout est
//   le maximum. Rapport glouton / meilleur : 100 %.

/** Le choix pour le second transfert : tout le coffre. */
const TOUT_LE_COFFRE: ChoixTransfert = {
  indices: [0, 1, 2, 3, 4, 5],
  poidsTotal: 245,
  valeurTotale: 1190,
};

// =============================================================================
// Les outils du test
// =============================================================================

/**
 * Le meilleur choix par force brute : essaie toutes les combinaisons d'objets.
 *
 * Pourquoi elle existe : c'est une méthode naïve, si simple qu'on peut lui
 * faire confiance, qui sert de juge. Chaque combinaison est un nombre de 0 à
 * 2^n - 1 dont le bit i dit si l'objet i est pris (6 objets : 64 combinaisons).
 * On garde la combinaison qui tient dans la capacité et vaut le plus ; à valeur
 * égale, la première trouvée.
 *
 * @param coffre le coffre, dont chaque objet a une valeur dans la ville
 * @param ville la ville d'arrivée, dont on lit les valeurs
 * @param capacite la capacité de l'inventaire, en hectogrammes
 * @returns le meilleur choix, indices en ordre croissant
 * Complexité : O(2^n × n) ; à réserver aux petits coffres (12 objets au plus ici).
 */
function meilleurChoixParForceBrute(
  coffre: Coffre,
  ville: string,
  capacite: number,
): ChoixTransfert {
  const n = coffre.objets.length;
  let meilleur: ChoixTransfert = { indices: [], poidsTotal: 0, valeurTotale: 0 };
  for (let combinaison = 0; combinaison < 2 ** n; combinaison++) {
    const indices: number[] = [];
    let poidsTotal = 0;
    let valeurTotale = 0;
    for (let i = 0; i < n; i++) {
      if ((combinaison >> i) & 1) {
        const objet = coffre.objets[i] as Objet;
        indices.push(i);
        poidsTotal += objet.poids;
        valeurTotale += objet.valeurs[ville] as number;
      }
    }
    if (poidsTotal <= capacite && valeurTotale > meilleur.valeurTotale) {
      meilleur = { indices, poidsTotal, valeurTotale };
    }
  }
  return meilleur;
}

/**
 * Vérifie qu'un choix respecte le contrat, quel que soit l'algorithme.
 *
 * Indices entiers, valides, en ordre strictement croissant (donc sans doublon) ;
 * poids total et valeur totale égaux à la somme des objets rendus ; poids total
 * jamais au-dessus de la capacité.
 *
 * @param coffre le coffre passé à la brique
 * @param ville la ville d'arrivée passée à la brique
 * @param capacite la capacité passée à la brique
 * @param choix ce que la brique a rendu
 */
function verifierChoix(
  coffre: Coffre,
  ville: string,
  capacite: number,
  choix: ChoixTransfert,
): void {
  let poids = 0;
  let valeur = 0;
  for (let k = 0; k < choix.indices.length; k++) {
    const i = choix.indices[k] as number;
    assert.ok(Number.isSafeInteger(i), `indice ${i} non entier`);
    assert.ok(i >= 0 && i < coffre.objets.length, `indice ${i} hors du coffre`);
    if (k > 0)
      assert.ok(i > (choix.indices[k - 1] as number), "indices pas strictement croissants");
    const objet = coffre.objets[i] as Objet;
    poids += objet.poids;
    valeur += objet.valeurs[ville] as number;
  }
  assert.equal(choix.poidsTotal, poids, "le poids total n'est pas la somme des objets rendus");
  assert.equal(choix.valeurTotale, valeur, "la valeur totale n'est pas la somme des objets rendus");
  assert.ok(choix.poidsTotal <= capacite, `poids ${choix.poidsTotal} > capacité ${capacite}`);
}

/**
 * Appelle la brique sans le contrôle des types de TypeScript.
 *
 * Pourquoi : un testeur, ou un JSON mal formé, peut passer n'importe quoi. Pour
 * vérifier les erreurs du contrat, il faut pouvoir appeler la brique avec un
 * mauvais type sans que TypeScript refuse de compiler le test.
 */
function appelerSansTypes(coffre: unknown, ville: unknown, capacite: unknown): ChoixTransfert {
  return choisirObjets(coffre as Coffre, ville as string, capacite as number);
}

/** Fabrique un objet minimal dont seule compte la valeur à Port-Salant. */
function objet(poids: number, valeur: number): Objet {
  return { nom: "objet de test", poids, rarete: "commun", valeurs: { [ARRIVEE]: valeur } };
}

/** Fabrique un coffre de Brumeval avec les objets donnés. */
function coffreDe(objets: Objet[]): Coffre {
  return { id: 1, joueur: 1, ville: DEPART, objets };
}

/** Le choix vide : aucun objet, poids 0, valeur 0. */
const CHOIX_VIDE: ChoixTransfert = { indices: [], poidsTotal: 0, valeurTotale: 0 };

// =============================================================================
// Les tests
// =============================================================================

describe("l'instance de référence", () => {
  test("elle a la forme demandée par la fiche de cadrage", () => {
    const objets = COFFRE_REFERENCE.objets;
    assert.equal(objets.length, 6);
    for (const o of objets) {
      assert.ok(Number.isSafeInteger(o.poids) && o.poids >= 1, "poids en hg entiers");
      for (const valeur of Object.values(o.valeurs)) assert.notEqual(valeur, o.poids);
    }
    // L'anneau (2) et le grimoire (3) ont le même ratio : 120 × 30 = 180 × 20.
    const anneau = objets[2] as Objet;
    const grimoire = objets[3] as Objet;
    assert.equal(
      (anneau.valeurs[ARRIVEE] as number) * grimoire.poids,
      (grimoire.valeurs[ARRIVEE] as number) * anneau.poids,
    );
    // Le bouclier est plus lourd que l'inventaire de 10 kg.
    assert.ok((objets[4] as Objet).poids > CAPACITE_10_KG);
    // La mule est bien la monture du second transfert.
    assert.equal(CAPACITE_MONTURE.mule, 4500);
  });

  test("la force brute trouve le meilleur choix calculé à la main (64 combinaisons)", () => {
    assert.deepEqual(
      meilleurChoixParForceBrute(COFFRE_REFERENCE, ARRIVEE, CAPACITE_10_KG),
      MEILLEUR_10_KG,
    );
    assert.deepEqual(
      meilleurChoixParForceBrute(COFFRE_REFERENCE, ARRIVEE, CAPACITE_MONTURE.mule),
      TOUT_LE_COFFRE,
    );
  });

  test("le glouton à 100 hg n'atteint que 74,5 % du meilleur choix : l'épée le piège", () => {
    // 410 / 550 = 0,745... < 0,95 : le glouton passe sous le critère du client.
    assert.ok(GLOUTON_10_KG.valeurTotale / MEILLEUR_10_KG.valeurTotale < 0.95);
    assert.ok(!GLOUTON_10_KG.indices.includes(0), "le glouton laisse l'épée");
    assert.ok(MEILLEUR_10_KG.indices.includes(0), "le meilleur choix contient l'épée");
  });

  test("premier transfert (10 kg) : la brique rend le choix du glouton", () => {
    const choix = choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_10_KG);
    assert.deepEqual(choix, GLOUTON_10_KG);
    assert.ok(choix.valeurTotale < MEILLEUR_10_KG.valeurTotale);
  });

  test("second transfert (mule, 4 500 hg) : la brique emporte tout le coffre", () => {
    assert.deepEqual(
      choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_MONTURE.mule),
      TOUT_LE_COFFRE,
    );
  });

  test("la brique ne modifie pas le coffre qu'on lui passe", () => {
    const copie = structuredClone(COFFRE_REFERENCE);
    choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_10_KG);
    assert.deepEqual(COFFRE_REFERENCE, copie);
  });
});

describe("les cas limites", () => {
  test("un coffre vide rend un choix vide", () => {
    assert.deepEqual(choisirObjets(coffreDe([]), ARRIVEE, CAPACITE_10_KG), CHOIX_VIDE);
  });

  test("un coffre vide rend un choix vide même vers une ville inconnue", () => {
    // Le contrat : un coffre vide n'a pas d'objet pour dire que la ville est inconnue.
    assert.deepEqual(choisirObjets(coffreDe([]), "Atlantide", CAPACITE_10_KG), CHOIX_VIDE);
  });

  test("une capacité nulle rend un choix vide", () => {
    assert.deepEqual(choisirObjets(COFFRE_REFERENCE, ARRIVEE, 0), CHOIX_VIDE);
  });

  test("un objet plus lourd que l'inventaire n'est jamais pris", () => {
    // Le bouclier seul (120 hg) face à l'inventaire de 100 hg.
    const bouclier = COFFRE_REFERENCE.objets[4] as Objet;
    assert.deepEqual(choisirObjets(coffreDe([bouclier]), ARRIVEE, CAPACITE_10_KG), CHOIX_VIDE);
  });

  test("un objet qui pèse exactement la capacité est pris", () => {
    assert.deepEqual(choisirObjets(coffreDe([objet(100, 7)]), ARRIVEE, 100), {
      indices: [0],
      poidsTotal: 100,
      valeurTotale: 7,
    });
  });

  test("un inventaire qui emporte tout, jusqu'au plafond du contrat (15 500 hg)", () => {
    assert.deepEqual(choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_MAX), TOUT_LE_COFFRE);
  });

  test("même ratio : la plus grande valeur passe d'abord, même d'indice plus grand", () => {
    // Anneau (20 hg, 120 or) puis grimoire (30 hg, 180 or), ratio 6 tous deux,
    // capacité 30 hg. Le grimoire passe d'abord (180 > 120) et remplit tout :
    // indices [1], 30 hg, 180 or. Avec l'ordre des indices, on aurait pris
    // l'anneau seul (le grimoire ne rentre plus dans les 10 hg restants) : 120 or.
    const anneau = COFFRE_REFERENCE.objets[2] as Objet;
    const grimoire = COFFRE_REFERENCE.objets[3] as Objet;
    assert.deepEqual(choisirObjets(coffreDe([anneau, grimoire]), ARRIVEE, 30), {
      indices: [1],
      poidsTotal: 30,
      valeurTotale: 180,
    });
  });

  test("même ratio et même valeur : le plus petit indice passe d'abord", () => {
    // Trois objets : le 0 a un ratio plus faible ; le 1 et le 2 sont identiques
    // (20 hg, 50 or). Capacité 20 hg : un seul des deux rentre, c'est le 1.
    const choix = choisirObjets(
      coffreDe([objet(20, 30), objet(20, 50), objet(20, 50)]),
      ARRIVEE,
      20,
    );
    assert.deepEqual(choix, { indices: [1], poidsTotal: 20, valeurTotale: 50 });
  });

  test("un objet de valeur nulle ne fausse pas les totaux", () => {
    const coffre = coffreDe([objet(3, 0), objet(4, 9)]);
    const choix = choisirObjets(coffre, ARRIVEE, 10);
    verifierChoix(coffre, ARRIVEE, 10, choix);
    assert.equal(choix.valeurTotale, 9);
  });
});

describe("les erreurs du contrat", () => {
  const coffreMalForme = { name: "TypeError", message: "Brique 4 : le coffre est mal formé" };
  const villePasChaine = {
    name: "TypeError",
    message: "Brique 4 : la ville d'arrivée doit être une chaîne",
  };
  const capacitePasNombre = {
    name: "TypeError",
    message: "Brique 4 : la capacité doit être un nombre",
  };
  const capaciteHorsBornes = {
    name: "RangeError",
    message: "Brique 4 : la capacité doit être un entier de 0 à 15500 hg",
  };

  test("un coffre mal formé : TypeError", () => {
    for (const coffre of [
      null,
      undefined,
      42,
      "coffre",
      {},
      { objets: "rien" },
      { objets: null },
    ]) {
      assert.throws(() => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG), coffreMalForme);
    }
  });

  test("une ville d'arrivée qui n'est pas une chaîne : TypeError", () => {
    for (const ville of [null, undefined, 42, ["Port-Salant"]]) {
      assert.throws(
        () => appelerSansTypes(COFFRE_REFERENCE, ville, CAPACITE_10_KG),
        villePasChaine,
      );
    }
  });

  test("une capacité qui n'est pas un nombre : TypeError", () => {
    for (const capacite of ["100", null, undefined, 100n]) {
      assert.throws(() => appelerSansTypes(COFFRE_REFERENCE, ARRIVEE, capacite), capacitePasNombre);
    }
  });

  test("une capacité négative, non entière ou au-delà du plafond : RangeError", () => {
    for (const capacite of [-1, 1.5, CAPACITE_MAX + 1, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => choisirObjets(COFFRE_REFERENCE, ARRIVEE, capacite), capaciteHorsBornes);
    }
  });

  test("une ville inconnue : RangeError au message exact", () => {
    assert.throws(() => choisirObjets(COFFRE_REFERENCE, "Atlantide", CAPACITE_10_KG), {
      name: "RangeError",
      message: "Brique 4 : ville inconnue « Atlantide »",
    });
  });

  test("une ville héritée d'Object (« toString ») est inconnue : la valeur doit être propre", () => {
    assert.throws(() => choisirObjets(COFFRE_REFERENCE, "toString", CAPACITE_10_KG), {
      name: "RangeError",
      message: "Brique 4 : ville inconnue « toString »",
    });
  });

  test("un objet mal formé : l'erreur nomme son indice", () => {
    const objetsFautifs: unknown[] = [
      objet(0, 10), // poids nul
      objet(1.5, 10), // poids non entier
      objet(-3, 10), // poids négatif
      objet(4, -1), // valeur négative
      objet(4, 2.5), // valeur non entière
      { nom: "x", poids: "4", rarete: "commun", valeurs: { [ARRIVEE]: 10 } }, // poids pas un nombre
      { nom: "x", poids: 4, rarete: "commun", valeurs: { [ARRIVEE]: "10" } }, // valeur pas un nombre
    ];
    for (const fautif of objetsFautifs) {
      const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [objet(5, 9), fautif] };
      assert.throws(
        () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
        (erreur: unknown) =>
          (erreur instanceof TypeError || erreur instanceof RangeError) &&
          erreur.message.startsWith("Brique 4 : l'objet d'indice 1"),
      );
    }
  });

  test("les arguments se vérifient dans l'ordre : la première faute donne l'erreur", () => {
    // Coffre et ville fautifs : c'est le coffre qui parle.
    assert.throws(() => appelerSansTypes(null, 42, -1), coffreMalForme);
    // Ville et capacité fautives : c'est la ville.
    assert.throws(() => appelerSansTypes(COFFRE_REFERENCE, 42, -1), villePasChaine);
    // Capacité hors bornes et ville inconnue : c'est la capacité.
    assert.throws(() => choisirObjets(COFFRE_REFERENCE, "Atlantide", -1), capaciteHorsBornes);
  });
});

describe("la propriété, sur de petits coffres tirés à graine fixe", () => {
  test("la brique ne dépasse jamais la capacité ni la valeur de la force brute", () => {
    // Graine 2026 et un flux à part : le test tire les mêmes coffres à chaque
    // lancement, il ne peut pas « clignoter ».
    const alea = creerAlea(2026, "test-brique4");
    for (let essai = 0; essai < 300; essai++) {
      const objets: Objet[] = [];
      const nombre = alea.entier(0, 12);
      for (let i = 0; i < nombre; i++) {
        const poids = alea.entier(1, 60);
        let valeur = alea.entier(0, 200);
        if (valeur === poids) valeur += 1; // la valeur n'est jamais égale au poids
        objets.push(objet(poids, valeur));
      }
      const coffre = coffreDe(objets);
      const capacite = alea.entier(0, 200);

      const choix = choisirObjets(coffre, ARRIVEE, capacite);
      const meilleur = meilleurChoixParForceBrute(coffre, ARRIVEE, capacite);

      verifierChoix(coffre, ARRIVEE, capacite, choix);
      assert.ok(
        choix.valeurTotale <= meilleur.valeurTotale,
        `essai ${essai} : ${choix.valeurTotale} or > meilleur ${meilleur.valeurTotale} or`,
      );
    }
  });
});

// =============================================================================
// Les plafonds du contrat, la forme des objets et l'ordre des vérifications
// =============================================================================

/**
 * Vérifie qu'une erreur est celle du contrat pour un objet fautif : du bon type
 * (TypeError ou RangeError) et dont le message commence par
 * « Brique 4 : l'objet d'indice <i> ».
 *
 * @param type le type d'erreur attendu
 * @param indice l'indice de l'objet fautif
 * @returns une fonction de validation pour assert.throws
 */
function erreurObjet(
  type: typeof TypeError | typeof RangeError,
  indice: number,
): (erreur: unknown) => boolean {
  return (erreur) =>
    erreur instanceof type &&
    erreur.constructor === type &&
    erreur.message.startsWith(`Brique 4 : l'objet d'indice ${indice}`);
}

describe("les plafonds de poids et de valeur", () => {
  // Pourquoi ces plafonds existent : un nombre JavaScript ne représente
  // exactement les entiers que jusqu'à 2^53 - 1 (Number.MAX_SAFE_INTEGER,
  // environ 9 × 10^15). Le glouton compare deux ratios par un produit en croix
  // (valeur de a × poids de b) : avec des valeurs proches de 2^53, ce produit
  // dépasse 2^53, il est arrondi, et deux ratios différents peuvent sembler
  // égaux (ou s'inverser) sans aucune erreur. Avec un poids d'au plus
  // POIDS_MAX_OBJET (10^6) et une valeur d'au plus VALEUR_MAX_OBJET (10^6),
  // tout produit en croix vaut au plus 10^12 : il reste exact.

  test("un objet au plafond exact est accepté", () => {
    // L'objet 0 pèse POIDS_MAX_OBJET (10^6 hg) : il ne rentre pas dans 15 500 hg.
    // L'objet 1 vaut VALEUR_MAX_OBJET (10^6 or) pour 3 hg : il est pris.
    const coffre = coffreDe([objet(POIDS_MAX_OBJET, 7), objet(3, VALEUR_MAX_OBJET)]);
    assert.deepEqual(choisirObjets(coffre, ARRIVEE, CAPACITE_MAX), {
      indices: [1],
      poidsTotal: 3,
      valeurTotale: VALEUR_MAX_OBJET,
    });
  });

  test("un poids d'une unité au-dessus du plafond : RangeError", () => {
    const coffre = coffreDe([objet(5, 9), objet(POIDS_MAX_OBJET + 1, 7)]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, CAPACITE_10_KG), erreurObjet(RangeError, 1));
  });

  test("une valeur d'une unité au-dessus du plafond : RangeError", () => {
    const coffre = coffreDe([objet(5, 9), objet(3, VALEUR_MAX_OBJET + 1)]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, CAPACITE_10_KG), erreurObjet(RangeError, 1));
  });

  test("une valeur au-dessus du plafond est refusée même avec une capacité nulle", () => {
    // Tout est vérifié avant le calcul : une capacité nulle ne dispense pas du point 7.
    assert.throws(
      () => choisirObjets(coffreDe([objet(5, VALEUR_MAX_OBJET + 1)]), ARRIVEE, 0),
      erreurObjet(RangeError, 0),
    );
  });

  test("seule la valeur de la ville d'arrivée est bornée : les autres villes ne sont pas lues", () => {
    const precieux: Objet = {
      nom: "objet de test",
      poids: 4,
      rarete: "commun",
      valeurs: { [DEPART]: VALEUR_MAX_OBJET + 1, [ARRIVEE]: 9 },
    };
    assert.deepEqual(choisirObjets(coffreDe([precieux]), ARRIVEE, CAPACITE_10_KG), {
      indices: [0],
      poidsTotal: 4,
      valeurTotale: 9,
    });
  });

  test("le cas du relecteur : des valeurs proches de 2^53 sont refusées, pas arrondies", () => {
    // Deux objets, capacité 7 hg :
    //   objet 0 : 7 hg, 9 007 199 254 740 988 or (à 3 près de 2^53 - 1)
    //   objet 1 : 5 hg, 6 433 713 753 386 421 or
    // Produits en croix : 9 007 199 254 740 988 × 5 et 6 433 713 753 386 421 × 7
    // dépassent tous deux 2^53 : ils sont arrondis, et le glouton peut ranger
    // les objets dans le mauvais ordre et rendre en silence un choix faussé.
    // Avec les plafonds, l'entrée est refusée : la valeur de l'objet 0 dépasse
    // VALEUR_MAX_OBJET, c'est la première faute trouvée (point 7 du contrat).
    const coffre = coffreDe([objet(7, 9007199254740988), objet(5, 6433713753386421)]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, 7), erreurObjet(RangeError, 0));
  });

  test("près des plafonds, les produits en croix restent exacts et l'ordre est juste", () => {
    // Deux objets aux ratios presque égaux, capacité 15 500 hg (un seul rentre) :
    //
    //   indice  poids (hg)  valeur (or)  ratio
    //     0       15 499     1 000 000   1 000 000 / 15 499 = 64,52029163171...
    //     1       11 384       734 499     734 499 / 11 384 = 64,52029163738...
    //
    // Produits en croix (exacts, sous 10^12 donc sous 2^53) :
    //   valeur 0 × poids 1 = 1 000 000 × 11 384 = 11 384 000 000
    //   valeur 1 × poids 0 =   734 499 × 15 499 = 734 499 × 15 000 + 734 499 × 499
    //                                           = 11 017 485 000 + 366 515 001
    //                                           = 11 384 000 001
    // L'objet 1 a le meilleur ratio, d'une seule unité sur le produit en croix.
    // Ordre du glouton : 1 puis 0. Il prend l'objet 1 (11 384 hg, il reste
    // 4 116 hg), puis l'objet 0 (15 499 hg) ne rentre plus.
    // Un ordre faux (plus grande valeur d'abord, ou plus petit indice) prendrait
    // l'objet 0 : indices [0], 15 499 hg, 1 000 000 or.
    const coffre = coffreDe([objet(15_499, 1_000_000), objet(11_384, 734_499)]);
    assert.deepEqual(choisirObjets(coffre, ARRIVEE, CAPACITE_MAX), {
      indices: [1],
      poidsTotal: 11_384,
      valeurTotale: 734_499,
    });
  });
});

describe("les objets mal formés", () => {
  test("un objet null ou qui est un nombre : TypeError qui nomme son indice", () => {
    for (const fautif of [null, 42, "épée", undefined]) {
      const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [objet(5, 9), fautif] };
      assert.throws(
        () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
        erreurObjet(TypeError, 1),
      );
    }
  });

  test("un tableau d'objets à trou : la case vide est un objet mal formé", () => {
    const objets: Objet[] = [objet(5, 9), objet(6, 11), objet(7, 13)];
    delete objets[1]; // un trou à l'indice 1 : objets[1] vaut undefined
    assert.throws(
      () => choisirObjets(coffreDe(objets), ARRIVEE, CAPACITE_10_KG),
      erreurObjet(TypeError, 1),
    );
  });

  test("des valeurs absentes, null ou qui ne sont pas un objet : TypeError", () => {
    const fautifs: unknown[] = [
      { nom: "x", poids: 4, rarete: "commun" }, // pas de champ valeurs
      { nom: "x", poids: 4, rarete: "commun", valeurs: null },
      { nom: "x", poids: 4, rarete: "commun", valeurs: 12 },
      { nom: "x", poids: 4, rarete: "commun", valeurs: "Port-Salant" },
    ];
    for (const fautif of fautifs) {
      const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [objet(5, 9), fautif] };
      assert.throws(
        () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
        erreurObjet(TypeError, 1),
      );
    }
  });
});

describe("l'ordre des sept vérifications du contrat", () => {
  /** Un objet sans valeur à Port-Salant : la ville d'arrivée lui est inconnue. */
  const sansArrivee: Objet = {
    nom: "objet de test",
    poids: 4,
    rarete: "commun",
    valeurs: { [DEPART]: 9 },
  };
  const villeInconnue = {
    name: "RangeError",
    message: `Brique 4 : ville inconnue « ${ARRIVEE} »`,
  };

  test("la forme d'un objet (point 5) passe avant la ville inconnue (point 6)", () => {
    // L'objet 0 ne connaît pas Port-Salant, l'objet 1 est null : la forme d'abord.
    const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [sansArrivee, null] };
    assert.throws(
      () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
      erreurObjet(TypeError, 1),
    );
  });

  test("la ville inconnue, même sur le dernier objet, passe avant un poids faux sur le premier", () => {
    // L'objet 0 a un poids nul (point 7), le dernier ne connaît pas Port-Salant (point 6).
    const coffre = coffreDe([objet(0, 10), objet(5, 9), sansArrivee]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, CAPACITE_10_KG), villeInconnue);
  });

  test("tout est vérifié avant le calcul, même avec une capacité nulle", () => {
    // Une capacité nulle rend d'habitude un choix vide, mais les fautes du coffre
    // se signalent d'abord.
    assert.throws(() => choisirObjets(coffreDe([sansArrivee]), ARRIVEE, 0), villeInconnue);
    assert.throws(
      () => choisirObjets(coffreDe([objet(5, 9), objet(0, 10)]), ARRIVEE, 0),
      erreurObjet(RangeError, 1),
    );
    assert.throws(
      () => appelerSansTypes(coffreDe([objet(5, 9), null as unknown as Objet]), ARRIVEE, 0),
      erreurObjet(TypeError, 1),
    );
  });
});
