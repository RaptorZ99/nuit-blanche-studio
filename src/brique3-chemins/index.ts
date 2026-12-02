// Brique 3 : faire poursuivre les joueurs par les monstres. Responsable : Alexandre Duro.
//
// Ce fichier choisit l'approche branchée sous le nom que le contrat attend
// (CreerChercheurDeChemin dans src/contrat.ts). Pour l'instant : l'approche A,
// Dijkstra avec tas (dijkstra.ts). A* viendra dans son propre fichier.

import type { CreerChercheurDeChemin } from "../contrat.ts";
import { creerChercheurDijkstra } from "./dijkstra.ts";

/**
 * Fabrique de la brique 3 : reçoit la carte une fois et rend l'objet qui
 * cherche un chemin entre deux cases. Branchée sur Dijkstra avec tas.
 * Complexité : celle de creerChercheurDijkstra, O(V) une fois par partie.
 */
export const creerChercheurDeChemin: CreerChercheurDeChemin = creerChercheurDijkstra;
