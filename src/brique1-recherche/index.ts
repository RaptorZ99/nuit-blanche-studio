// Brique 1 : retrouver un joueur par son pseudo. Responsable : Louis Scarfone.
//
// Ce fichier choisit l'approche branchée dans le serveur, sous le nom que le
// contrat attend. Aujourd'hui : l'approche A, la distance de Levenshtein en
// force brute (levenshtein.ts). L'index de trigrammes et pg_trgm viendront dans
// leurs propres fichiers ; changer d'approche, c'est changer la ligne ci-dessous.

import type { CreerChercheurDePseudo } from "../contrat.ts";
import { creerChercheurLevenshtein } from "./levenshtein.ts";

/**
 * Fabrique de la brique 1 : reçoit les comptes une fois et rend l'objet qui
 * cherche une saisie. Voir CreerChercheurDePseudo dans le contrat.
 */
export const creerChercheurDePseudo: CreerChercheurDePseudo = creerChercheurLevenshtein;
