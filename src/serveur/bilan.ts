// Le bilan des rejeux (issue #11). Responsable : Maxime Caville.
//
// La commande unique rejoue les 400 tours plusieurs fois. Ce fichier
// transforme ces rejeux en réponse à la question du client : « chaque brique
// tient-elle son budget pour 95 tours sur 100 ? ». C'est une fonction pure :
// ni horloge, ni fichier ; elle se teste sur des durées écrites à la main.
//
// Le calcul se fait en deux temps :
// 1. Pour chaque tour et chaque brique, la médiane des durées sur les rejeux.
//    Pourquoi la médiane : si l'ordinateur est dérangé pendant un rejeu (une
//    autre application, le ramasse-miettes), la durée de ce tour explose dans
//    ce rejeu seulement ; la médiane l'écarte, la moyenne la garderait.
// 2. Pour chaque brique, sur ces durées par tour : la médiane, le 95e centile,
//    le maximum, le nombre de tours au-dessus du budget, et le verdict.
//    « Pour 95 tours sur 100 » se lit sur le 95e centile : la brique tient si
//    et seulement s'il reste inférieur ou égal à son budget.

import { centile95, mediane } from "../../bench/harness.ts";
import { type BilanTour, BUDGET_MS, type ParBrique } from "../contrat.ts";

/** Les quatre briques, dans l'ordre du tour, pour parcourir un ParBrique. */
const BRIQUES = ["recherches", "minuteries", "chemins", "transferts"] as const;

/** Le budget du tour complet : la somme des quatre budgets, 35 ms. */
const BUDGET_TOUR_MS =
  BUDGET_MS.recherches + BUDGET_MS.minuteries + BUDGET_MS.chemins + BUDGET_MS.transferts;

/** Une ligne par tour : la durée retenue pour chaque brique sur les rejeux. */
export interface LigneTour {
  /** Le numéro du tour. */
  tour: number;
  /** Pour chaque brique, la médiane de sa durée sur les rejeux, en ms. */
  dureesMs: ParBrique;
  /** La somme des quatre médianes de ce tour, en ms. */
  totalMs: number;
}

/** Une ligne par brique (et une pour le tour complet) : le verdict. */
export interface LigneBrique {
  /** La brique, ou « tour » pour les quatre ensemble. */
  brique: keyof ParBrique | "tour";
  /** Son budget en ms (35 pour le tour complet). */
  budgetMs: number;
  /** La médiane de ses durées sur les tours, en ms. */
  medianeMs: number;
  /** Le 95e centile de ses durées sur les tours, en ms : le critère du client. */
  centile95Ms: number;
  /** La durée la plus longue sur les tours, en ms. */
  maxMs: number;
  /** Le nombre de tours strictement au-dessus du budget. */
  toursAuDessus: number;
  /** Vrai si et seulement si le 95e centile reste sous le budget (ou l'égale). */
  tient: boolean;
}

/** Le résumé des rejeux : les lignes par tour, puis les lignes par brique. */
export interface ResumeRejeux {
  tours: LigneTour[];
  briques: LigneBrique[];
}

/**
 * Vérifie la forme des rejeux reçus.
 *
 * @param rejeux ce que l'appelant a passé
 * @throws TypeError si ce n'est pas un tableau de tableaux ; RangeError s'il
 * n'y a aucun rejeu, un rejeu sans tour, ou des rejeux de longueurs différentes
 * Complexité : O(nombre de rejeux).
 */
function verifierRejeux(rejeux: readonly (readonly BilanTour[])[]): void {
  if (!Array.isArray(rejeux)) {
    throw new TypeError("Bilan : les rejeux doivent être un tableau");
  }
  if (rejeux.length === 0) {
    throw new RangeError("Bilan : il faut au moins un rejeu");
  }
  for (const [r, rejeu] of rejeux.entries()) {
    if (!Array.isArray(rejeu)) {
      throw new TypeError(`Bilan : le rejeu ${r + 1} doit être un tableau de bilans`);
    }
    if (rejeu.length === 0) {
      throw new RangeError(`Bilan : le rejeu ${r + 1} n'a aucun tour`);
    }
    if (rejeu.length !== rejeux[0].length) {
      throw new RangeError(
        `Bilan : le rejeu ${r + 1} a ${rejeu.length} tours, le rejeu 1 en a ${rejeux[0].length}`,
      );
    }
  }
}

/**
 * Calcule la ligne d'une brique à partir de ses durées par tour.
 *
 * @param brique le nom de la brique, ou « tour »
 * @param budgetMs son budget
 * @param durees ses durées, une par tour (non modifiées : le harness trie une copie)
 * @returns la ligne, verdict compris
 * Complexité : O(n log n) pour n tours, le tri des statistiques.
 */
function ligneBrique(
  brique: LigneBrique["brique"],
  budgetMs: number,
  durees: number[],
): LigneBrique {
  let maxMs = 0;
  let toursAuDessus = 0;
  for (const duree of durees) {
    if (duree > maxMs) maxMs = duree;
    if (duree > budgetMs) toursAuDessus++;
  }
  const centile = centile95(durees);
  return {
    brique,
    budgetMs,
    medianeMs: mediane(durees),
    centile95Ms: centile,
    maxMs,
    toursAuDessus,
    tient: centile <= budgetMs,
  };
}

/**
 * Résume plusieurs rejeux des mêmes tours : une ligne par tour, puis une ligne
 * par brique et une pour le tour complet.
 *
 * Elle vérifie aussi que les rejeux sont reproductibles : pour un même tour et
 * une même brique, tous doivent avoir la même somme de contrôle. Sinon, une
 * brique ne rend pas toujours la même chose (un état qui fuit d'un rejeu à
 * l'autre, un aléa caché), et ses temps ne veulent rien dire.
 *
 * @param rejeux les bilans de chaque rejeu, tous de la même longueur (non modifiés)
 * @returns le résumé
 * @throws TypeError ou RangeError si les rejeux sont mal formés ; Error qui
 * nomme le tour et la brique si deux sommes de contrôle diffèrent. Messages qui
 * commencent par « Bilan : ».
 * Complexité : O(R x T + T log T), R rejeux et T tours.
 */
export function resumerRejeux(rejeux: readonly (readonly BilanTour[])[]): ResumeRejeux {
  verifierRejeux(rejeux);
  const premier = rejeux[0];

  const tours: LigneTour[] = [];
  for (const [t, reference] of premier.entries()) {
    const dureesMs: ParBrique = { recherches: 0, minuteries: 0, chemins: 0, transferts: 0 };
    for (const brique of BRIQUES) {
      const valeurs: number[] = [];
      for (const [r, rejeu] of rejeux.entries()) {
        const bilan = rejeu[t];
        if (bilan.controles[brique] !== reference.controles[brique]) {
          throw new Error(
            `Bilan : au tour ${reference.tour}, la somme de contrôle de ${brique} diffère ` +
              `entre le rejeu 1 et le rejeu ${r + 1} : la brique n'est pas reproductible`,
          );
        }
        valeurs.push(bilan.dureesMs[brique]);
      }
      dureesMs[brique] = mediane(valeurs);
    }
    const totalMs =
      dureesMs.recherches + dureesMs.minuteries + dureesMs.chemins + dureesMs.transferts;
    tours.push({ tour: reference.tour, dureesMs, totalMs });
  }

  const briques: LigneBrique[] = [];
  for (const brique of BRIQUES) {
    const durees = tours.map((ligne) => ligne.dureesMs[brique]);
    briques.push(ligneBrique(brique, BUDGET_MS[brique], durees));
  }
  briques.push(
    ligneBrique(
      "tour",
      BUDGET_TOUR_MS,
      tours.map((ligne) => ligne.totalMs),
    ),
  );
  return { tours, briques };
}
