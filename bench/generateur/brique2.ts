// Générateur de la brique 2 : les minuteries de départ et leurs événements. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #7 l'écrit. Il reçoit son flux d'aléa et
// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
// écrit dans data/<échelle>/. Voir GenererBrique2 dans src/contrat.ts.

import { aImplementer } from "../../src/a-implementer.ts";
import type { GenererBrique2 } from "../../src/contrat.ts";

/**
 * Produit les minuteries de départ et leurs événements d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique2") et des volumes de l'échelle.
 */
export const genererBrique2: GenererBrique2 = aImplementer("Générateur brique 2", 7);
