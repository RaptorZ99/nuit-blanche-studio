// Brique 4 : préparer un transfert entre deux villes. Responsable : Maxime Caville.
//
// Vide pour l'instant : l'issue #6 écrit l'instance de référence, puis
// l'approche A (glouton par ratio). Ce qu'elle reçoit et rend est fixé par
// ChoisirObjets dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { ChoisirObjets } from "../contrat.ts";

/**
 * La brique 4 : choisit les objets du coffre à emporter sans dépasser la
 * capacité de l'inventaire. Voir ChoisirObjets dans le contrat.
 */
export const choisirObjets: ChoisirObjets = aImplementer("Brique 4", 6);
