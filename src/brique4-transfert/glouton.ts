// Brique 4, approche A : le glouton par ratio (FICHE_DE_CADRAGE.md §4).
// Responsable : Maxime Caville.
//
// L'idée : on range les objets du plus rentable au moins rentable, la
// rentabilité étant la valeur divisée par le poids (des pièces d'or par
// hectogramme), puis on les prend dans cet ordre tant qu'il reste de la place.
//
// Pourquoi il peut se tromper : il ne revient jamais sur un choix. Dans
// l'instance de référence (tests/brique4.test.ts, inventaire de 100 hg), il
// prend d'abord les quatre petits objets au meilleur ratio (65 hg, 410 or) ;
// il ne reste que 35 hg et l'épée (60 hg, 300 or) ne rentre plus. Le meilleur
// choix laissait l'anneau et la potion pour garder l'épée : 550 or. Le glouton
// n'en a que 410, soit 74,5 %. C'est le piège que prédit la fiche de cadrage.

import type { ChoisirObjets, ChoixTransfert, Coffre, Objet } from "../contrat.ts";
import { validerDemande } from "./valider.ts";

/** Un objet du coffre tel que le glouton le range : son indice, son poids, sa valeur. */
interface Candidat {
  indice: number;
  poids: number;
  valeur: number;
}

/**
 * Compare deux candidats pour le tri du glouton : rend un nombre négatif si `a`
 * doit passer avant `b`, positif sinon.
 *
 * L'ordre : le plus grand ratio valeur / poids d'abord ; à ratio égal, la plus
 * grande valeur ; à valeur égale encore, le plus petit indice (le contrat).
 *
 * Pourquoi sans division : 120 / 20 et 180 / 30 valent 6 tous les deux, mais
 * d'autres ratios égaux, divisés en nombres à virgule, peuvent différer d'un
 * arrondi et casser l'égalité. On compare donc les produits en croix, qui
 * restent des entiers : va / pa > vb / pb revient à va × pb > vb × pa, puisque
 * les poids sont positifs. Les plafonds du contrat (POIDS_MAX_OBJET et
 * VALEUR_MAX_OBJET, 10^6 chacun) garantissent que ces produits (au plus 10^12)
 * et les sommes restent des entiers exacts, sous 2^53 ; validerDemande les a
 * vérifiés avant tout calcul.
 *
 * @param a le premier candidat
 * @param b le second candidat
 * @returns négatif si `a` passe d'abord, positif si c'est `b` (jamais 0 : deux
 *   candidats ont toujours des indices différents)
 * Complexité : O(1).
 */
function comparerParRatio(a: Candidat, b: Candidat): number {
  const produitA = a.valeur * b.poids;
  const produitB = b.valeur * a.poids;
  if (produitA !== produitB) return produitA > produitB ? -1 : 1;
  if (a.valeur !== b.valeur) return a.valeur > b.valeur ? -1 : 1;
  return a.indice - b.indice;
}

/**
 * Range les objets du coffre dans l'ordre du glouton, sans toucher au coffre.
 *
 * Pourquoi une copie : le contrat interdit de modifier ce qu'on reçoit ; on
 * trie donc un nouveau tableau de candidats, et on y lit une fois pour toutes
 * la valeur dans la ville d'arrivée.
 *
 * @param objets les objets du coffre, déjà vérifiés
 * @param villeArrivee la ville dont on lit la valeur
 * @returns les candidats, du plus rentable au moins rentable
 * Complexité : O(n log n) pour n objets (le tri).
 */
function rangerParRatio(objets: Objet[], villeArrivee: string): Candidat[] {
  const candidats: Candidat[] = [];
  for (let i = 0; i < objets.length; i++) {
    const objet = objets[i];
    candidats.push({
      indice: i,
      poids: objet.poids,
      valeur: objet.valeurs[villeArrivee],
    });
  }
  candidats.sort(comparerParRatio);
  return candidats;
}

/**
 * Approche A de la brique 4 : choisit les objets à emporter par le glouton
 * par ratio. Respecte ChoisirObjets du contrat (src/contrat.ts).
 *
 * Comment : on vérifie les entrées, on range les objets par ratio décroissant,
 * puis un seul passage : un objet qui rentre dans la place restante est pris,
 * sinon il est laissé et on passe au suivant (un plus léger peut encore
 * rentrer). On ne revient jamais sur un objet pris : c'est ce qui rend le
 * glouton rapide, et ce qui le fait se tromper (voir l'épée, en tête du
 * fichier).
 *
 * Cas limites : un coffre vide ou une capacité nulle donnent un choix vide
 * (tout objet pèse au moins 1 hg) ; un objet plus lourd que l'inventaire n'est
 * jamais pris ; un objet qui pèse exactement la place restante est pris.
 *
 * @param coffre le coffre du joueur dans la ville de départ
 * @param villeArrivee la ville où il revend
 * @param capacite la capacité de son inventaire, en hectogrammes
 * @returns les indices pris en ordre croissant, leur poids total et leur valeur totale
 * Complexité : O(n log n) pour n objets : le tri domine ; la vérification, le
 * passage et la remise en ordre des indices sont en O(n).
 */
export const choisirParGlouton: ChoisirObjets = (
  coffre: Coffre,
  villeArrivee: string,
  capacite: number,
): ChoixTransfert => {
  validerDemande(coffre, villeArrivee, capacite);

  const candidats = rangerParRatio(coffre.objets, villeArrivee);

  // Le passage, en O(n) : on note chaque objet pris par son indice.
  const pris: boolean[] = new Array(coffre.objets.length).fill(false);
  let placeRestante = capacite;
  let valeurTotale = 0;
  for (const candidat of candidats) {
    if (candidat.poids <= placeRestante) {
      pris[candidat.indice] = true;
      placeRestante -= candidat.poids;
      valeurTotale += candidat.valeur;
    }
  }

  // Les indices en ordre croissant, comme le veut le contrat : on relit le
  // tableau `pris` dans l'ordre, en O(n), au lieu de trier à nouveau.
  const indices: number[] = [];
  for (let i = 0; i < pris.length; i++) {
    if (pris[i]) indices.push(i);
  }

  return { indices, poidsTotal: capacite - placeRestante, valeurTotale };
};
