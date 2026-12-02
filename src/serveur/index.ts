// La boucle des tours. Responsable : Maxime Caville.
//
// Vide pour l'instant : l'issue #11 charge les données d'une échelle et rejoue
// les tours en chronométrant chaque brique. Ce qu'elle reçoit et rend est fixé
// par ChargerDonnees et RejouerTours dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { ChargerDonnees, RejouerTours } from "../contrat.ts";

/**
 * Lit et vérifie les fichiers JSON d'un dossier data/<échelle>/.
 * Voir ChargerDonnees dans le contrat.
 */
export const chargerDonnees: ChargerDonnees = aImplementer("Chargement des données", 11);

/**
 * Rejoue les tours avec les quatre briques reçues en paramètre et rend le
 * bilan de chaque tour. Voir RejouerTours dans le contrat.
 */
export const rejouerTours: RejouerTours = aImplementer("Boucle des tours", 11);
