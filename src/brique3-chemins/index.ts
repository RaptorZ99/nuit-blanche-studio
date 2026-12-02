// Brique 3 : faire poursuivre les joueurs par les monstres. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #5 écrit l'instance de référence, puis
// l'approche A (Dijkstra avec tas). Ce qu'elle reçoit et rend est fixé par
// CreerChercheurDeChemin dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerChercheurDeChemin } from "../contrat.ts";

/**
 * Fabrique de la brique 3 : reçoit la carte une fois et rend l'objet qui
 * cherche un chemin entre deux cases. Voir CreerChercheurDeChemin dans le contrat.
 */
export const creerChercheurDeChemin: CreerChercheurDeChemin = aImplementer("Brique 3", 5);
