// Brique 2 : déclencher les minuteries à l'heure. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #4 écrit l'instance de référence, puis
// l'approche A (tas binaire). Ce qu'elle reçoit et rend est fixé par
// CreerMinuteries dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerMinuteries } from "../contrat.ts";

/**
 * Fabrique de la brique 2 : rend un objet des minuteries vide (armer, reporter,
 * annuler, déclencher le tour). Voir CreerMinuteries dans le contrat.
 */
export const creerMinuteries: CreerMinuteries = aImplementer("Brique 2", 4);
