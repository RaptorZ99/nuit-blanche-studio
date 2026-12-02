// Brique 2 : déclencher les minuteries à l'heure. Responsable : Louis Scarfone.
//
// Ce fichier choisit l'approche que la boucle des tours et les tests utilisent,
// sous le nom fixé par CreerMinuteries dans src/contrat.ts. Pour l'instant,
// seule l'approche A existe : le tas binaire avec entrées périmées (tas.ts).
// La file à seaux et le tri complet viendront dans leurs propres fichiers.

import type { CreerMinuteries } from "../contrat.ts";
import { creerMinuteriesTas } from "./tas.ts";

/**
 * Fabrique de la brique 2 : rend un objet des minuteries vide (armer, reporter,
 * annuler, déclencher le tour). Branchée sur l'approche A, le tas binaire.
 */
export const creerMinuteries: CreerMinuteries = creerMinuteriesTas;
