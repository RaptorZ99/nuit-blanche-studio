// Tests de la brique 3 : faire poursuivre les joueurs par les monstres (issue #5).
//
// Ce qu'on protège : la brique rend, pour chaque demande, le chemin le moins
// coûteux du monstre jusqu'à son joueur, ou null si le joueur est inatteignable
// (contrat : CreerChercheurDeChemin et ChercheurDeChemin dans src/contrat.ts).
//
// Trois familles de tests :
// 1. l'instance de référence de la fiche de cadrage (§4, brique 3), dont les
//    coûts sont calculés à la main ci-dessous ;
// 2. les cas limites de l'issue et du contrat (réseau orienté, case hors de la
//    carte, arrivée infranchissable, recherches de suite, carte d'une case,
//    carte mal formée) ;
// 3. un test de propriété à graine fixe : sur de petites cartes tirées au
//    hasard, le coût de la brique est comparé à celui d'une méthode naïve.
//
// Le chemin rendu est vérifié, pas imposé : quand plusieurs chemins ont le même
// coût, n'importe lequel convient (contrat). L'aide verifierChemin contrôle que
// c'est un vrai chemin de la carte et que ses coûts d'entrée font le total.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
import {
  type Carte,
  type Chemin,
  COUT_ENTREE,
  LETTRE_TERRAIN,
  type LettreTerrain,
} from "../src/contrat.ts";

// =============================================================================
// Les aides du test
// =============================================================================

/**
 * Le coût d'entrée de la case d'indice `indice`, ou null si elle est
 * infranchissable (eau, montagne). Lit la lettre dans `carte.lignes`.
 */
function coutCase(carte: Carte, indice: number): number | null {
  const x = indice % carte.largeur;
  const y = Math.floor(indice / carte.largeur);
  const lettre = carte.lignes[y]?.[x] ?? "";
  assert.ok(Object.hasOwn(COUT_ENTREE, lettre), `la case ${indice} n'a pas de terrain connu`);
  return COUT_ENTREE[lettre as LettreTerrain];
}

/**
 * Vrai si les cases a et b se touchent par un côté. La carte ne boucle pas :
 * les indices 5 et 6 d'une carte de largeur 6 se suivent, mais l'un est au bout
 * d'une ligne et l'autre au début de la suivante, ils ne sont pas voisins.
 */
function sontVoisines(carte: Carte, a: number, b: number): boolean {
  const xa = a % carte.largeur;
  const ya = Math.floor(a / carte.largeur);
  const xb = b % carte.largeur;
  const yb = Math.floor(b / carte.largeur);
  return Math.abs(xa - xb) + Math.abs(ya - yb) === 1;
}

/**
 * Vérifie que `chemin` est un vrai chemin de `depart` à `arrivee` sur la carte :
 * la première case est le départ, la dernière l'arrivée, chaque case est un
 * indice de la carte, voisine de la précédente et franchissable (le départ
 * excepté : on en sort toujours), et la somme des coûts d'entrée des cases,
 * départ exclu, vaut le coût annoncé.
 *
 * Elle ne regarde pas si le chemin est le moins coûteux : chaque test compare
 * `chemin.cout` à la valeur attendue à part.
 */
function verifierChemin(carte: Carte, depart: number, arrivee: number, chemin: Chemin): void {
  const nombreDeCases = carte.largeur * carte.hauteur;
  assert.ok(Array.isArray(chemin.cases), "les cases du chemin doivent être un tableau");
  assert.ok(chemin.cases.length >= 1, "un chemin a au moins une case, le départ");
  assert.equal(chemin.cases[0], depart, "la première case doit être le départ");
  assert.equal(
    chemin.cases[chemin.cases.length - 1],
    arrivee,
    "la dernière case doit être l'arrivée",
  );
  let somme = 0;
  let precedente: number | null = null;
  for (const indice of chemin.cases) {
    assert.ok(
      Number.isInteger(indice) && indice >= 0 && indice < nombreDeCases,
      `la case ${indice} du chemin n'est pas sur la carte`,
    );
    // Le départ (première case) ne coûte rien et peut être infranchissable.
    if (precedente !== null) {
      assert.ok(
        sontVoisines(carte, precedente, indice),
        `les cases ${precedente} et ${indice} du chemin ne sont pas voisines`,
      );
      const cout = coutCase(carte, indice);
      assert.notEqual(cout, null, `la case ${indice} du chemin est infranchissable`);
      somme += cout ?? 0;
    }
    precedente = indice;
  }
  assert.equal(chemin.cout, somme, "le coût annoncé doit être la somme des coûts d'entrée");
}

/**
 * Cherche un chemin et vérifie qu'il existe, qu'il est valide et qu'il coûte
 * `coutAttendu`. Rend le chemin pour les tests qui veulent le regarder de plus près.
 */
function attendreChemin(
  carte: Carte,
  chercheur: { chercher(depart: number, arrivee: number): Chemin | null },
  depart: number,
  arrivee: number,
  coutAttendu: number,
): Chemin {
  const chemin = chercheur.chercher(depart, arrivee);
  assert.notEqual(chemin, null, `un chemin de ${depart} à ${arrivee} était attendu`);
  if (chemin === null) throw new Error("inaccessible : assert.notEqual a déjà levé");
  verifierChemin(carte, depart, arrivee, chemin);
  assert.equal(chemin.cout, coutAttendu, `coût du chemin de ${depart} à ${arrivee}`);
  return chemin;
}

/**
 * Gèle la carte et son tableau de lignes : si la brique essayait de modifier ce
 * qu'on lui passe (interdit par le contrat), l'écriture lèverait une TypeError.
 */
function geler(carte: Carte): Carte {
  Object.freeze(carte.lignes);
  return Object.freeze(carte);
}

/**
 * Appelle la fabrique avec une valeur de n'importe quel type, pour tester les
 * cartes mal formées sans que TypeScript refuse la compilation.
 */
function fabriquer(valeur: unknown): void {
  creerChercheurDeChemin(valeur as Carte);
}

// =============================================================================
// L'instance de référence (FICHE_DE_CADRAGE.md §4, brique 3)
// =============================================================================
//
// La carte, 6 x 6 cases. Lettres du contrat : P plaine (1), F forêt (3),
// C colline (5), M marais (8), E eau (infranchissable), R montagne
// (infranchissable). Le nombre entre parenthèses est le coût d'un pas qui
// ENTRE dans la case ; la case de départ ne coûte rien.
//
//            x = 0   1   2   3   4   5
//   y = 0       P   P   P   P   P   P      indices  0 à  5
//   y = 1       P   M   M   M   M   P      indices  6 à 11
//   y = 2       P   P   P   P   P   P      indices 12 à 17
//   y = 3       F   C   P   P   E   P      indices 18 à 23
//   y = 4       P   P   P   R   P   E      indices 24 à 29
//   y = 5       M   F   P   P   E   E      indices 30 à 35
//
// Indice d'une case : y * 6 + x. Exemple : (5, 1) a l'indice 1 * 6 + 5 = 11.
//
// Demande 1 : le monstre est en (0, 1), indice 6 ; le joueur en (5, 1), indice 11.
//   - La ligne droite : 6 -> 7 -> 8 -> 9 -> 10 -> 11. On entre dans quatre
//     marais (7, 8, 9, 10) puis dans une plaine (11) : 8 + 8 + 8 + 8 + 1 = 33.
//     C'est le plus court en nombre de cases (5 pas), mais pas le moins coûteux.
//   - Le détour par le haut : 6 -> 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 11. Sept pas,
//     tous dans la plaine : 7 x 1 = 7. Le détour par le bas
//     (6 -> 12 -> 13 -> 14 -> 15 -> 16 -> 17 -> 11) coûte aussi 7 : deux chemins
//     de même coût, le test accepte l'un comme l'autre.
//   - Pourquoi rien ne fait mieux que 7. Chaque pas change x + y de 1 : on part
//     de x + y = 1 et on arrive à x + y = 6, donc tout chemin fait un nombre
//     impair de pas, et au moins 5 (la distance |5 - 0| + |1 - 1| = 5). Un chemin
//     de 5 pas ne peut faire que des pas vers la droite sur la ligne y = 1 :
//     c'est la ligne droite, 33. Tout autre chemin fait donc au moins 7 pas, et
//     chaque pas coûte au moins 1 (la plaine) : au moins 7. Le détour atteint 7.
//   Coût attendu : 7.
//
// Demande 2 : le monstre est en (0, 0), indice 0 ; le joueur en (4, 4), indice 28.
//   La case 28 est une île : ses quatre voisines sont infranchissables,
//   en haut (4, 3) = 22 eau, à gauche (3, 4) = 27 montagne, à droite (5, 4) = 29
//   eau, en bas (4, 5) = 34 eau. On ne peut jamais y entrer.
//   Résultat attendu : null (inatteignable).
//
// Demande 3 : le monstre et le joueur sont tous les deux en (2, 3), indice 20.
//   Le monstre est déjà sur la case du joueur : aucun pas.
//   Résultat attendu : { cout: 0, cases: [20] } (contrat).

/** Fabrique une copie neuve et gelée de la carte de référence. */
function carteDeReference(): Carte {
  return geler({
    largeur: 6,
    hauteur: 6,
    lignes: ["PPPPPP", "PMMMMP", "PPPPPP", "FCPPEP", "PPPRPE", "MFPPEE"],
  });
}

describe("l'instance de référence (fiche de cadrage, brique 3)", () => {
  test("les lettres de la carte sont celles du contrat", () => {
    // Garde-fou du test lui-même : si le contrat changeait ses lettres ou ses
    // coûts, les calculs à la main ci-dessus seraient faux.
    assert.equal(LETTRE_TERRAIN.plaine, "P");
    assert.equal(LETTRE_TERRAIN.marais, "M");
    assert.equal(LETTRE_TERRAIN.eau, "E");
    assert.equal(LETTRE_TERRAIN.montagne, "R");
    assert.equal(COUT_ENTREE.P, 1);
    assert.equal(COUT_ENTREE.M, 8);
    assert.equal(COUT_ENTREE.E, null);
    assert.equal(COUT_ENTREE.R, null);
  });

  test("demande 1 : le détour par la plaine (7) bat la ligne droite par le marais (33)", () => {
    const carte = carteDeReference();
    const chemin = attendreChemin(carte, creerChercheurDeChemin(carte), 6, 11, 7);
    // Le chemin rendu n'entre dans aucun marais (sinon il coûterait au moins 8).
    for (const indice of chemin.cases) {
      assert.ok(![7, 8, 9, 10].includes(indice), `le chemin passe par le marais ${indice}`);
    }
  });

  test("demande 2 : le joueur sur une île est inatteignable", () => {
    const carte = carteDeReference();
    assert.equal(creerChercheurDeChemin(carte).chercher(0, 28), null);
  });

  test("demande 3 : le monstre déjà sur la case du joueur rend [départ] et coûte 0", () => {
    const carte = carteDeReference();
    assert.deepEqual(creerChercheurDeChemin(carte).chercher(20, 20), { cout: 0, cases: [20] });
  });

  test("les trois demandes de suite sur le même chercheur", () => {
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    attendreChemin(carte, chercheur, 6, 11, 7);
    assert.equal(chercheur.chercher(0, 28), null);
    assert.deepEqual(chercheur.chercher(20, 20), { cout: 0, cases: [20] });
  });
});

// =============================================================================
// Les cas limites
// =============================================================================

describe("le réseau orienté : le coût d'un pas est celui de la case d'arrivée", () => {
  test("sur une carte de deux cases P M : aller coûte 8, revenir coûte 1", () => {
    const carte = geler({ largeur: 2, hauteur: 1, lignes: ["PM"] });
    const chercheur = creerChercheurDeChemin(carte);
    assert.deepEqual(chercheur.chercher(0, 1), { cout: 8, cases: [0, 1] });
    assert.deepEqual(chercheur.chercher(1, 0), { cout: 1, cases: [1, 0] });
  });

  test("sur la carte de référence : de la plaine 24 au marais 30 coûte 8, retour 1", () => {
    // 24 = (0, 4) plaine, 30 = (0, 5) marais. Tout chemin vers 30 finit par
    // entrer dans 30, qui coûte 8 : au moins 8, et le pas direct fait 8.
    // Au retour, tout chemin vers 24 finit par entrer dans 24, qui coûte 1 :
    // au moins 1, et le pas direct fait 1.
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    attendreChemin(carte, chercheur, 24, 30, 8);
    attendreChemin(carte, chercheur, 30, 24, 1);
  });

  test("la carte ne boucle pas : les indices 5 et 6 ne sont pas voisins", () => {
    // 5 = (5, 0) au bout de la première ligne, 6 = (0, 1) au début de la
    // deuxième. Distance |5 - 0| + |0 - 1| = 6 pas d'au moins 1 chacun : au
    // moins 6 ; la première ligne puis un pas vers le bas
    // (5 -> 4 -> 3 -> 2 -> 1 -> 0 -> 6) fait 6 pas de plaine : 6. Une brique qui
    // prendrait l'indice + 1 pour la voisine de droite trouverait 1.
    const carte = carteDeReference();
    attendreChemin(carte, creerChercheurDeChemin(carte), 5, 6, 6);
  });
});

describe("les arrivées et départs infranchissables", () => {
  test("une arrivée dans l'eau ou la montagne est inatteignable", () => {
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    assert.equal(chercheur.chercher(21, 22), null, "22 est de l'eau, voisine de 21");
    assert.equal(chercheur.chercher(26, 27), null, "27 est une montagne, voisine de 26");
  });

  test("un départ dans l'eau : le monstre en sort quand même (contrat)", () => {
    // 22 = (4, 3) eau ; sa voisine de droite 23 = (5, 3) est une plaine : 1.
    const carte = carteDeReference();
    attendreChemin(carte, creerChercheurDeChemin(carte), 22, 23, 1);
  });
});

describe("une case hors de la carte (erreurs du contrat)", () => {
  /** Un chercheur neuf sur la carte de référence (36 cases, de 0 à 35). */
  const chercheurDeReference = () => creerChercheurDeChemin(carteDeReference());

  /** L'erreur exacte du contrat pour une case c hors de la carte. */
  function horsDeLaCarte(c: number): RangeError {
    return new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }

  for (const c of [-1, 36, 1000, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    test(`la case ${c} au départ ou à l'arrivée lève une RangeError`, () => {
      const chercheur = chercheurDeReference();
      assert.throws(() => chercheur.chercher(c, 0), horsDeLaCarte(c));
      assert.throws(() => chercheur.chercher(0, c), horsDeLaCarte(c));
    });
  }

  test("une case qui n'est pas un nombre lève une TypeError", () => {
    const chercheur = chercheurDeReference();
    const erreur = new TypeError("Brique 3 : une case doit être un nombre");
    for (const valeur of ["3", null, undefined, 3n, {}]) {
      assert.throws(() => chercheur.chercher(valeur as number, 0), erreur);
      assert.throws(() => chercheur.chercher(0, valeur as number), erreur);
    }
  });

  test("le départ se vérifie avant l'arrivée : la première faute donne l'erreur", () => {
    const chercheur = chercheurDeReference();
    assert.throws(() => chercheur.chercher(-1, "3" as unknown as number), horsDeLaCarte(-1));
    assert.throws(
      () => chercheur.chercher("3" as unknown as number, -1),
      new TypeError("Brique 3 : une case doit être un nombre"),
    );
  });
});

describe("deux recherches de suite ne se polluent pas", () => {
  test("une recherche inatteignable entre deux atteignables ne change rien", () => {
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    attendreChemin(carte, chercheur, 6, 11, 7);
    assert.equal(chercheur.chercher(0, 28), null);
    attendreChemin(carte, chercheur, 6, 11, 7);
    assert.equal(chercheur.chercher(0, 28), null);
  });

  test("même réponse quel que soit l'ordre des demandes", () => {
    // Coûts attendus : 6 -> 11 = 7 (demande 1), 24 -> 30 = 8 et 30 -> 24 = 1
    // (réseau orienté), 5 -> 6 = 6 (la carte ne boucle pas), 22 -> 23 = 1
    // (départ dans l'eau), 20 -> 20 = 0 ; 0 -> 28 et 21 -> 22 inatteignables.
    const demandes: [number, number, number | null][] = [
      [6, 11, 7],
      [0, 28, null],
      [24, 30, 8],
      [21, 22, null],
      [30, 24, 1],
      [20, 20, 0],
      [5, 6, 6],
      [22, 23, 1],
    ];
    const carte = carteDeReference();
    const dansLOrdre = creerChercheurDeChemin(carte);
    const aLEnvers = creerChercheurDeChemin(carte);
    const verifier = (
      chercheur: ReturnType<typeof creerChercheurDeChemin>,
      [depart, arrivee, cout]: [number, number, number | null],
    ): void => {
      if (cout === null) assert.equal(chercheur.chercher(depart, arrivee), null);
      else attendreChemin(carte, chercheur, depart, arrivee, cout);
    };
    for (const demande of demandes) verifier(dansLOrdre, demande);
    for (const demande of [...demandes].reverse()) verifier(aLEnvers, demande);
    // Et chaque demande deux fois de suite sur le même chercheur.
    for (const demande of demandes) {
      verifier(dansLOrdre, demande);
      verifier(dansLOrdre, demande);
    }
  });
});

describe("une carte d'une seule case", () => {
  test("le monstre est forcément sur la case du joueur : coût 0", () => {
    const carte = geler({ largeur: 1, hauteur: 1, lignes: ["P"] });
    const chercheur = creerChercheurDeChemin(carte);
    assert.deepEqual(chercheur.chercher(0, 0), { cout: 0, cases: [0] });
    assert.throws(
      () => chercheur.chercher(0, 1),
      new RangeError("Brique 3 : la case 1 est hors de la carte"),
    );
  });

  test("une carte d'une seule ligne ou d'une seule colonne", () => {
    // Ligne P F C : de 0 à 2, on entre dans F (3) puis C (5) : 8 ; retour :
    // F (3) puis P (1) : 4. Colonne P / M : aller 8, retour 1.
    const ligne = geler({ largeur: 3, hauteur: 1, lignes: ["PFC"] });
    const chercheurLigne = creerChercheurDeChemin(ligne);
    attendreChemin(ligne, chercheurLigne, 0, 2, 8);
    attendreChemin(ligne, chercheurLigne, 2, 0, 4);
    const colonne = geler({ largeur: 1, hauteur: 2, lignes: ["P", "M"] });
    const chercheurColonne = creerChercheurDeChemin(colonne);
    attendreChemin(colonne, chercheurColonne, 0, 1, 8);
    attendreChemin(colonne, chercheurColonne, 1, 0, 1);
  });
});

describe("une carte mal formée (erreurs du contrat)", () => {
  test("une carte qui n'est pas un objet lève une TypeError", () => {
    const erreur = new TypeError("Brique 3 : la carte est mal formée");
    for (const valeur of [null, undefined, 42, "PPP"]) {
      assert.throws(() => fabriquer(valeur), erreur);
    }
  });

  test("des lignes qui ne sont pas un tableau de chaînes lèvent une TypeError", () => {
    const erreur = new TypeError("Brique 3 : la carte est mal formée");
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1 }), erreur);
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1, lignes: "P" }), erreur);
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1, lignes: [1] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP", null] }), erreur);
  });

  test("des dimensions qui ne sont pas des entiers d'au moins 1 lèvent une RangeError", () => {
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    for (const mauvaise of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => fabriquer({ largeur: mauvaise, hauteur: 1, lignes: ["P"] }), erreur);
      assert.throws(() => fabriquer({ largeur: 1, hauteur: mauvaise, lignes: ["P"] }), erreur);
    }
  });

  test("un nombre ou une longueur de lignes faux lève une RangeError", () => {
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 1, lignes: ["PP", "PP"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP", "P"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP", "PPP"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1, lignes: [""] }), erreur);
  });

  test("une lettre inconnue lève une RangeError", () => {
    // « p » minuscule n'est pas une lettre du contrat ; « constructor » non plus,
    // même si COUT_ENTREE en hérite (piège signalé dans le contrat).
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    for (const ligne of ["PX", "Pp", "P ", "P?"]) {
      assert.throws(() => fabriquer({ largeur: 2, hauteur: 1, lignes: [ligne] }), erreur);
    }
    assert.throws(() => fabriquer({ largeur: 11, hauteur: 1, lignes: ["constructor"] }), erreur);
  });

  test("des dimensions énormes que les lignes ne suivent pas lèvent l'erreur de la brique", () => {
    // Les lignes disent 2 cases de large et 1 ou 2 de haut, les dimensions
    // annoncent des milliards de cases. La brique doit voir le désaccord avant
    // d'allouer ses tableaux de travail : sinon elle lève l'erreur native de
    // JavaScript (« Invalid typed array length ») ou réserve des centaines de
    // mégaoctets pour rien.
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    const avant = process.memoryUsage().arrayBuffers;
    assert.throws(() => fabriquer({ largeur: 2 ** 52, hauteur: 2, lignes: ["P", "P"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 500_000_000, hauteur: 1, lignes: ["P"] }), erreur);
    const reserve = process.memoryUsage().arrayBuffers - avant;
    assert.ok(reserve < 64 * 1024 * 1024, `la brique a réservé ${reserve} octets avant de refuser`);
  });

  test("un tableau de lignes à trous lève l'erreur « carte mal formée »", () => {
    // Un tableau de 2 cases dont la première n'a jamais été remplie : sa
    // longueur est bonne, mais lignes[0] vaut undefined, pas une chaîne.
    const lignes = new Array<string>(2);
    lignes[1] = "P";
    assert.throws(
      () => fabriquer({ largeur: 1, hauteur: 2, lignes }),
      new TypeError("Brique 3 : la carte est mal formée"),
    );
  });

  test("la case -0 se lit comme la case 0 et le chemin rend 0, pas -0", () => {
    // -0 est un entier pour JavaScript (Number.isInteger(-0) est vrai) : c'est
    // la case 0. Mais assert.deepEqual et Object.is distinguent -0 de 0 : la
    // brique doit rendre l'indice 0 lui-même, pas recopier le -0 reçu.
    const carte = geler({ largeur: 1, hauteur: 1, lignes: ["P"] });
    const chemin = creerChercheurDeChemin(carte).chercher(-0, 0);
    assert.notEqual(chemin, null);
    assert.ok(Object.is(chemin?.cases[0], 0), "la première case doit être 0, pas -0");
    assert.deepEqual(chemin, { cout: 0, cases: [0] });
  });
});

// =============================================================================
// Le test de propriété : la brique contre une méthode naïve
// =============================================================================

/**
 * La méthode naïve : le coût le moins cher de `depart` à `arrivee`, ou null.
 *
 * On part d'un tableau de coûts tous infinis sauf le départ (0). Puis on relâche
 * toutes les cases, encore et encore : pour chaque case franchissable v et
 * chacune de ses voisines u, si passer par u puis entrer dans v coûte moins que
 * ce qu'on connaît pour v, on garde ce coût. On s'arrête quand un tour entier
 * ne change plus rien. C'est lent (jusqu'à n tours de n cases), mais si simple
 * qu'on peut le croire sur parole, et sans aucun lien avec le code de la brique.
 *
 * Une arrivée infranchissable n'est jamais relâchée : elle reste infinie, donc null.
 */
function coutNaif(carte: Carte, depart: number, arrivee: number): number | null {
  const n = carte.largeur * carte.hauteur;
  const cout: number[] = new Array(n).fill(Number.POSITIVE_INFINITY);
  cout[depart] = 0;
  let change = true;
  while (change) {
    change = false;
    for (let v = 0; v < n; v++) {
      const entree = coutCase(carte, v);
      if (entree === null) continue;
      for (let u = 0; u < n; u++) {
        if (!sontVoisines(carte, u, v)) continue;
        const parU = (cout[u] ?? Number.POSITIVE_INFINITY) + entree;
        if (parU < (cout[v] ?? Number.POSITIVE_INFINITY)) {
          cout[v] = parU;
          change = true;
        }
      }
    }
  }
  const fin = cout[arrivee] ?? Number.POSITIVE_INFINITY;
  return fin === Number.POSITIVE_INFINITY ? null : fin;
}

describe("propriété : même coût que la méthode naïve sur des cartes tirées au hasard", () => {
  test("200 cartes jusqu'à 8 x 8, 10 demandes chacune, graine 2026", () => {
    const alea = creerAlea(2026, "test-brique3");
    // La plaine deux fois : environ 2 cases sur 7 sont infranchissables, assez
    // pour couper la carte en morceaux et produire des joueurs inatteignables.
    const lettres: LettreTerrain[] = ["P", "P", "F", "C", "M", "E", "R"];
    let atteignables = 0;
    let inatteignables = 0;
    for (let k = 0; k < 200; k++) {
      const largeur = alea.entier(1, 8);
      const hauteur = alea.entier(1, 8);
      const lignes: string[] = [];
      for (let y = 0; y < hauteur; y++) {
        let ligne = "";
        for (let x = 0; x < largeur; x++) ligne += alea.choisir(lettres);
        lignes.push(ligne);
      }
      const carte = geler({ largeur, hauteur, lignes });
      // Un seul chercheur pour toutes les demandes de la carte : le test
      // vérifie aussi que les recherches de suite ne se polluent pas.
      const chercheur = creerChercheurDeChemin(carte);
      for (let d = 0; d < 10; d++) {
        const depart = alea.entier(0, largeur * hauteur - 1);
        const arrivee = alea.entier(0, largeur * hauteur - 1);
        // Départ et arrivée sur la même case infranchissable : le contrat dit
        // à la fois [depart] coût 0 et null ; on ne tranche pas ici.
        if (depart === arrivee && coutCase(carte, arrivee) === null) continue;
        const attendu = coutNaif(carte, depart, arrivee);
        const contexte = `carte ${k} ${JSON.stringify(lignes)}, de ${depart} à ${arrivee}`;
        const chemin = chercheur.chercher(depart, arrivee);
        if (attendu === null) {
          assert.equal(chemin, null, `inatteignable attendu : ${contexte}`);
          inatteignables++;
        } else {
          assert.notEqual(chemin, null, `chemin attendu : ${contexte}`);
          if (chemin === null) throw new Error("inaccessible : assert.notEqual a déjà levé");
          verifierChemin(carte, depart, arrivee, chemin);
          assert.equal(chemin.cout, attendu, `coût : ${contexte}`);
          atteignables++;
        }
      }
    }
    // Garde-fou du test lui-même : les tirages couvrent bien les deux verdicts.
    assert.ok(atteignables > 100, `trop peu de demandes atteignables (${atteignables})`);
    assert.ok(inatteignables > 50, `trop peu de demandes inatteignables (${inatteignables})`);
  });
});
