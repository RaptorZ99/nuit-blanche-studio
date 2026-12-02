// Brique 1 : retrouver un joueur par son pseudo. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #3 écrit l'instance de référence, puis
// l'approche A (distance de Levenshtein en force brute). Ce qu'elle reçoit et
// rend est fixé par CreerChercheurDePseudo dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerChercheurDePseudo } from "../contrat.ts";

/**
 * Fabrique de la brique 1 : reçoit les comptes une fois et rend l'objet qui
 * cherche une saisie. Voir CreerChercheurDePseudo dans le contrat.
 */
export const creerChercheurDePseudo: CreerChercheurDePseudo = aImplementer("Brique 1", 3);
