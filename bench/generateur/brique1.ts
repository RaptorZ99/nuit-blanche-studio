// Générateur de la brique 1 : les comptes et les recherches de pseudo. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #7 l'écrit. Il reçoit son flux d'aléa et
// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
// écrit dans data/<échelle>/. Voir GenererBrique1 dans src/contrat.ts.

import { aImplementer } from "../../src/a-implementer.ts";
import type { GenererBrique1 } from "../../src/contrat.ts";

/**
 * Produit les comptes et les recherches de pseudo d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique1") et des volumes de l'échelle.
 */
export const genererBrique1: GenererBrique1 = aImplementer("Générateur brique 1", 7);
