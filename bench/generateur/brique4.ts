// Générateur de la brique 4 : les coffres de banque et les demandes de transfert. Responsable : Maxime Caville.
//
// Vide pour l'instant : l'issue #9 l'écrit. Il reçoit son flux d'aléa et
// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
// écrit dans data/<échelle>/. Voir GenererBrique4 dans src/contrat.ts.

import { aImplementer } from "../../src/a-implementer.ts";
import type { GenererBrique4 } from "../../src/contrat.ts";

/**
 * Produit les coffres de banque et les demandes de transfert d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique4") et des volumes de l'échelle.
 */
export const genererBrique4: GenererBrique4 = aImplementer("Générateur brique 4", 9);
