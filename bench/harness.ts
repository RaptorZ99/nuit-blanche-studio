// Le harness : le banc de mesure. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #10 le reprend du cours
// (efrei-logistique-perf/bench/harness.ts), en ne gardant que ce qui sert au
// projet. Ce qu'il offre est fixé par Mesurer, Statistique et EcrireCsv dans
// src/contrat.ts.

import { aImplementer } from "../src/a-implementer.ts";
import type { EcrireCsv, Mesurer, Statistique } from "../src/contrat.ts";

/**
 * Mesure une fonction : échauffement, répétitions chronométrées, résultat
 * consommé, médiane et 95e centile. Voir Mesurer dans le contrat.
 */
export const mesurer: Mesurer = aImplementer("Harness", 10);

/** La médiane d'une série de durées. Voir Statistique dans le contrat. */
export const mediane: Statistique = aImplementer("Harness", 10);

/**
 * Le 95e centile d'une série de durées, par la méthode du rang le plus proche.
 * Voir Statistique dans le contrat.
 */
export const centile95: Statistique = aImplementer("Harness", 10);

/** Écrit un CSV dans un dossier donné. Voir EcrireCsv dans le contrat. */
export const ecrireCsv: EcrireCsv = aImplementer("Harness", 10);
