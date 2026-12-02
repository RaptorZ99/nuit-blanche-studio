// Tests du bilan des rejeux (src/serveur/bilan.ts, issue #11, phase 2).
//
// La commande unique rejoue les tours plusieurs fois. Le bilan transforme ces
// rejeux en réponse au client : « chaque brique tient-elle son budget pour 95
// tours sur 100 ? ». C'est une fonction pure : ni horloge, ni fichier.
//
// L'interface fixée par ces tests
// -------------------------------
// resumerRejeux(rejeux: readonly (readonly BilanTour[])[]): ResumeRejeux
//
// ResumeRejeux {
//   tours: LigneTour[];      // une ligne par tour, du tour 0 au dernier
//   briques: LigneBrique[];  // cinq lignes : recherches, minuteries, chemins,
//                            // transferts, puis "tour" (le tour complet)
// }
// LigneTour {
//   tour: number;            // le numéro du tour
//   dureesMs: ParBrique;     // pour chaque brique, la médiane de sa durée sur les rejeux
//   totalMs: number;         // la somme des quatre médianes de ce tour
// }
// LigneBrique {
//   brique: "recherches" | "minuteries" | "chemins" | "transferts" | "tour";
//   budgetMs: number;        // BUDGET_MS[brique] ; pour "tour", la somme des quatre (35)
//   medianeMs: number;       // médiane des durées sur les tours (lignes de `tours`)
//   centile95Ms: number;     // 95e centile sur les tours, rang ceil(0,95 x n) compté à partir de 1
//   maxMs: number;           // la durée la plus longue sur les tours
//   toursAuDessus: number;   // nombre de tours strictement au-dessus du budget
//   tient: boolean;          // vrai si et seulement si centile95Ms <= budgetMs
// }
// Pour "tour", les durées sur les tours sont les `totalMs` des lignes de `tours`.
// La médiane suit la règle du harness : pour un nombre pair de valeurs, la
// moyenne des deux du milieu.
//
// Erreurs (messages qui commencent par « Bilan : ») :
// - rejeux qui n'est pas un tableau, ou un rejeu qui n'est pas un tableau : TypeError ;
// - aucun rejeu, un rejeu sans tour, des rejeux de longueurs différentes : RangeError ;
// - deux rejeux dont la somme de contrôle diffère pour un même tour et une même
//   brique : Error qui nomme le tour et la brique.
// L'entrée n'est jamais modifiée.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { BilanTour } from "../src/contrat.ts";
import { resumerRejeux } from "../src/serveur/bilan.ts";

/**
 * Fabrique le bilan d'un tour. Les sommes de contrôle ne dépendent que du tour
 * (les briques répondent la même chose à chaque rejeu).
 *
 * @param tour le numéro du tour
 * @param durees les durées des quatre briques, dans l'ordre du tour
 */
function bilan(tour: number, durees: [number, number, number, number]): BilanTour {
  const [recherches, minuteries, chemins, transferts] = durees;
  return {
    tour,
    dureesMs: { recherches, minuteries, chemins, transferts },
    controles: {
      recherches: 100 + tour,
      minuteries: 200 + tour,
      chemins: 300 + tour,
      transferts: 0,
    },
  };
}

// L'exemple calculé à la main : trois rejeux de quatre tours
// ----------------------------------------------------------
// Durées en ms, [recherches, minuteries, chemins, transferts] :
//
//           rejeu 1            rejeu 2           rejeu 3
// tour 0    [1, 2, 10, 0]      [0, 2, 10, 0]     [2, 2, 10, 0]
// tour 1    [2, 4, 1000, 0]    [3, 4, 12, 0]     [2, 4, 12, 0]    <- rejeu 1 perturbé
// tour 2    [3, 6, 14, 1]      [3, 6, 14, 1]     [300, 6, 14, 1]  <- rejeu 3 perturbé
// tour 3    [5, 8, 20, 1]      [4, 8, 20, 1]     [4, 8, 20, 1]
//
// Médiane par tour (la valeur du milieu des trois rejeux) :
// tour 0 : recherches med(1, 0, 2) = 1 ; minuteries 2 ; chemins 10 ; transferts 0 ; total 13
// tour 1 : recherches med(2, 3, 2) = 2 ; minuteries 4 ; chemins med(1000, 12, 12) = 12 ;
//          transferts 0 ; total 18
// tour 2 : recherches med(3, 3, 300) = 3 ; minuteries 6 ; chemins 14 ; transferts 1 ; total 24
// tour 3 : recherches med(5, 4, 4) = 4 ; minuteries 8 ; chemins 20 ; transferts 1 ; total 33
// Les deux durées énormes (1 000 et 300 ms) sont écartées par la médiane.
//
// Puis, sur les 4 tours (n = 4 : médiane = moyenne des 2e et 3e valeurs triées ;
// 95e centile au rang ceil(0,95 x 4) = ceil(3,8) = 4, donc la 4e et plus grande) :
// recherches  [1, 2, 3, 4]      budget 5  : médiane 2,5, centile 4,  max 4,  au-dessus 0, tient
// minuteries  [2, 4, 6, 8]      budget 5  : médiane 5,   centile 8,  max 8,  au-dessus 2 (6 et 8), ne tient pas
// chemins     [10, 12, 14, 20]  budget 20 : médiane 13,  centile 20, max 20, au-dessus 0, tient (égal au budget)
// transferts  [0, 0, 1, 1]      budget 5  : médiane 0,5, centile 1,  max 1,  au-dessus 0, tient
// tour        [13, 18, 24, 33]  budget 35 : médiane 21,  centile 33, max 33, au-dessus 0, tient
// Le tour complet tient alors que les minuteries ne tiennent pas : chaque brique
// est jugée sur son propre budget.

/** Les trois rejeux de l'exemple. */
function rejeuxExemple(): BilanTour[][] {
  return [
    [
      bilan(0, [1, 2, 10, 0]),
      bilan(1, [2, 4, 1000, 0]),
      bilan(2, [3, 6, 14, 1]),
      bilan(3, [5, 8, 20, 1]),
    ],
    [
      bilan(0, [0, 2, 10, 0]),
      bilan(1, [3, 4, 12, 0]),
      bilan(2, [3, 6, 14, 1]),
      bilan(3, [4, 8, 20, 1]),
    ],
    [
      bilan(0, [2, 2, 10, 0]),
      bilan(1, [2, 4, 12, 0]),
      bilan(2, [300, 6, 14, 1]),
      bilan(3, [4, 8, 20, 1]),
    ],
  ];
}

describe("resumerRejeux : l'exemple calculé à la main", () => {
  test("une ligne par tour : la médiane de chaque brique sur les rejeux, et leur total", () => {
    const { tours } = resumerRejeux(rejeuxExemple());
    assert.deepEqual(tours, [
      {
        tour: 0,
        dureesMs: { recherches: 1, minuteries: 2, chemins: 10, transferts: 0 },
        totalMs: 13,
      },
      {
        tour: 1,
        dureesMs: { recherches: 2, minuteries: 4, chemins: 12, transferts: 0 },
        totalMs: 18,
      },
      {
        tour: 2,
        dureesMs: { recherches: 3, minuteries: 6, chemins: 14, transferts: 1 },
        totalMs: 24,
      },
      {
        tour: 3,
        dureesMs: { recherches: 4, minuteries: 8, chemins: 20, transferts: 1 },
        totalMs: 33,
      },
    ]);
  });

  test("cinq lignes par brique : budget, médiane, 95e centile, maximum, tours au-dessus, verdict", () => {
    const { briques } = resumerRejeux(rejeuxExemple());
    assert.deepEqual(briques, [
      {
        brique: "recherches",
        budgetMs: 5,
        medianeMs: 2.5,
        centile95Ms: 4,
        maxMs: 4,
        toursAuDessus: 0,
        tient: true,
      },
      {
        brique: "minuteries",
        budgetMs: 5,
        medianeMs: 5,
        centile95Ms: 8,
        maxMs: 8,
        toursAuDessus: 2,
        tient: false,
      },
      {
        brique: "chemins",
        budgetMs: 20,
        medianeMs: 13,
        centile95Ms: 20,
        maxMs: 20,
        toursAuDessus: 0,
        tient: true,
      },
      {
        brique: "transferts",
        budgetMs: 5,
        medianeMs: 0.5,
        centile95Ms: 1,
        maxMs: 1,
        toursAuDessus: 0,
        tient: true,
      },
      {
        brique: "tour",
        budgetMs: 35,
        medianeMs: 21,
        centile95Ms: 33,
        maxMs: 33,
        toursAuDessus: 0,
        tient: true,
      },
    ]);
  });

  test("un nombre pair de rejeux : la médiane par tour est la moyenne des deux du milieu", () => {
    // Tour 0, recherches : rejeux 1 et 4 ms -> (1 + 4) / 2 = 2,5.
    const { tours } = resumerRejeux([[bilan(0, [1, 0, 0, 0])], [bilan(0, [4, 0, 0, 0])]]);
    assert.equal(tours[0]?.dureesMs.recherches, 2.5);
    assert.equal(tours[0]?.totalMs, 2.5);
  });

  test("un seul rejeu : la médiane d'une valeur est cette valeur", () => {
    const rejeu = [bilan(0, [1, 2, 3, 4]), bilan(1, [5, 6, 7, 8])];
    const { tours } = resumerRejeux([rejeu]);
    assert.deepEqual(tours, [
      {
        tour: 0,
        dureesMs: { recherches: 1, minuteries: 2, chemins: 3, transferts: 4 },
        totalMs: 10,
      },
      {
        tour: 1,
        dureesMs: { recherches: 5, minuteries: 6, chemins: 7, transferts: 8 },
        totalMs: 26,
      },
    ]);
  });

  test("l'entrée n'est jamais modifiée", () => {
    const rejeux = rejeuxExemple();
    const avant = structuredClone(rejeux);
    resumerRejeux(rejeux);
    assert.deepEqual(rejeux, avant);
  });
});

/** La ligne d'une brique dans le résumé, ou un échec si elle manque. */
function ligne(rejeux: BilanTour[][], brique: string) {
  const trouvee = resumerRejeux(rejeux).briques.find((l) => l.brique === brique);
  assert.ok(trouvee, `pas de ligne pour ${brique}`);
  return trouvee;
}

describe("resumerRejeux : le verdict à la frontière", () => {
  test("un 95e centile exactement égal au budget tient", () => {
    // Un seul tour : le 95e centile (rang ceil(0,95) = 1) est sa durée, 5 ms = budget.
    const resultat = ligne([[bilan(0, [5, 0, 0, 0])]], "recherches");
    assert.equal(resultat.centile95Ms, 5);
    assert.equal(resultat.toursAuDessus, 0);
    assert.equal(resultat.tient, true);
  });

  test("un cheveu au-dessus du budget ne tient pas", () => {
    const resultat = ligne([[bilan(0, [5.001, 0, 0, 0])]], "recherches");
    assert.equal(resultat.toursAuDessus, 1);
    assert.equal(resultat.tient, false);
  });

  /**
   * Un rejeu de 400 tours : les `lents` premiers tours prennent 9 ms de
   * recherches (au-dessus du budget de 5), les autres 1 ms.
   */
  function quatreCentsTours(lents: number): BilanTour[][] {
    const rejeu: BilanTour[] = [];
    for (let tour = 0; tour < 400; tour++) rejeu.push(bilan(tour, [tour < lents ? 9 : 1, 0, 0, 0]));
    return [rejeu];
  }

  test("400 tours dont 20 au-dessus du budget : tient (95 tours sur 100)", () => {
    // Triées : 380 fois 1 ms, puis 20 fois 9 ms. Rang ceil(0,95 x 400) = 380 : 1 ms.
    const resultat = ligne(quatreCentsTours(20), "recherches");
    assert.equal(resultat.centile95Ms, 1);
    assert.equal(resultat.maxMs, 9);
    assert.equal(resultat.toursAuDessus, 20);
    assert.equal(resultat.tient, true);
  });

  test("400 tours dont 21 au-dessus du budget : ne tient plus", () => {
    // Triées : 379 fois 1 ms, puis 21 fois 9 ms. La 380e valeur est 9 ms.
    const resultat = ligne(quatreCentsTours(21), "recherches");
    assert.equal(resultat.centile95Ms, 9);
    assert.equal(resultat.toursAuDessus, 21);
    assert.equal(resultat.tient, false);
  });

  test("le tour complet a pour budget la somme des quatre, 35 ms", () => {
    // Tour 0 : 5 + 5 + 20 + 5 = 35, au budget ; tour 1 : 36, au-dessus.
    // n = 2 : rang ceil(1,9) = 2, le 95e centile vaut 36.
    const resultat = ligne([[bilan(0, [5, 5, 20, 5]), bilan(1, [5, 5, 20, 6])]], "tour");
    assert.equal(resultat.budgetMs, 35);
    assert.equal(resultat.medianeMs, 35.5);
    assert.equal(resultat.centile95Ms, 36);
    assert.equal(resultat.toursAuDessus, 1);
    assert.equal(resultat.tient, false);
  });
});

/** Vérifie que `lancer` lève une erreur de la classe donnée, message « Bilan : » et textes attendus. */
function leveBilan(lancer: () => unknown, classe: typeof Error, ...textes: string[]): void {
  assert.throws(lancer, (erreur: unknown) => {
    assert.ok(erreur instanceof classe, `attendu ${classe.name}, reçu ${String(erreur)}`);
    assert.match(erreur.message, /^Bilan : /);
    for (const texte of textes) assert.ok(erreur.message.includes(texte), erreur.message);
    return true;
  });
}

describe("resumerRejeux : la reproductibilité", () => {
  test("deux rejeux dont la somme de contrôle diffère : Error qui dit le tour et la brique", () => {
    const rejeux = rejeuxExemple();
    const fautif = rejeux[2]?.[1];
    assert.ok(fautif);
    fautif.controles.chemins += 1;
    leveBilan(() => resumerRejeux(rejeux), Error, "tour 1", "chemins");
  });

  test("deux rejeux qui n'ont pas le même nombre de tours : RangeError", () => {
    const rejeux = rejeuxExemple();
    rejeux[1]?.pop();
    leveBilan(() => resumerRejeux(rejeux), RangeError);
  });
});

describe("resumerRejeux : les erreurs", () => {
  test("un argument qui n'est pas un tableau : TypeError", () => {
    leveBilan(() => resumerRejeux("rejeux" as unknown as BilanTour[][]), TypeError);
  });

  test("un rejeu qui n'est pas un tableau : TypeError", () => {
    leveBilan(() => resumerRejeux([null] as unknown as BilanTour[][]), TypeError);
  });

  test("aucun rejeu : RangeError", () => {
    leveBilan(() => resumerRejeux([]), RangeError);
  });

  test("un rejeu sans tour : RangeError", () => {
    leveBilan(() => resumerRejeux([[]]), RangeError);
  });
});
