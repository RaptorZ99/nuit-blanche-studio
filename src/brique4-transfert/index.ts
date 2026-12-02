// Brique 4 : préparer un transfert entre deux villes. Responsable : Maxime Caville.
//
// Ce fichier branche l'approche que le reste du serveur appelle. Aujourd'hui :
// l'approche A, le glouton par ratio (glouton.ts). Les approches B
// (programmation dynamique) et C (backtracking) viendront dans d'autres
// fichiers de ce dossier ; pour en changer, il suffit de changer la ligne
// ci-dessous. Ce qu'elle reçoit et rend est fixé par ChoisirObjets dans
// src/contrat.ts.

import type { ChoisirObjets } from "../contrat.ts";
import { choisirParGlouton } from "./glouton.ts";

/**
 * La brique 4 : choisit les objets du coffre à emporter sans dépasser la
 * capacité de l'inventaire. Voir ChoisirObjets dans le contrat.
 * Complexité : celle de l'approche branchée, O(n log n) pour le glouton.
 */
export const choisirObjets: ChoisirObjets = choisirParGlouton;
