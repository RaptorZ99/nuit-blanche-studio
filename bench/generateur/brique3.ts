// Générateur de la brique 3 : la carte et les demandes de chemin. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #8 l'écrit. Il reçoit son flux d'aléa et
// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
// écrit dans data/<échelle>/. Voir GenererBrique3 dans src/contrat.ts.

import { aImplementer } from "../../src/a-implementer.ts";
import type { GenererBrique3 } from "../../src/contrat.ts";

/**
 * Produit la carte et les demandes de chemin d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique3") et des volumes de l'échelle.
 */
export const genererBrique3: GenererBrique3 = aImplementer("Générateur brique 3", 8);
