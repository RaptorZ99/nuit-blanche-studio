// Brique 4 : la vérification des entrées, commune à toutes les approches.
// Responsable : Maxime Caville.
//
// Pourquoi un fichier à part : le glouton (approche A), la programmation
// dynamique (B) et le backtracking (C) reçoivent les mêmes entrées et doivent
// lever les mêmes erreurs, celles de ChoisirObjets dans src/contrat.ts. On les
// écrit une seule fois ici, et chaque approche l'appelle avant de calculer.

import { CAPACITE_MAX, type Coffre, POIDS_MAX_OBJET, VALEUR_MAX_OBJET } from "../contrat.ts";

/**
 * Vérifie les trois arguments de la brique 4 et lève l'erreur du contrat à la
 * première faute trouvée. Ne rend rien : si elle revient, tout est bon.
 *
 * Pourquoi elle existe : la brique est appelée avec des données lues dans un
 * JSON, qu'un testeur peut avoir abîmées. On vérifie tout ici, à la frontière,
 * une seule fois par appel, pour que la boucle de l'algorithme n'ait plus
 * aucun test à faire.
 *
 * L'ordre des vérifications (le contrat : « la première faute trouvée donne
 * l'erreur ») :
 * 1. le coffre est un objet avec un tableau `objets` (TypeError) ;
 * 2. la ville d'arrivée est une chaîne (TypeError) ;
 * 3. la capacité est un nombre (TypeError), puis un entier de 0 à CAPACITE_MAX
 *    (RangeError) ;
 * 4. la forme de chaque objet : un objet dont `valeurs` est un objet
 *    (TypeError). Le contrat ne dit pas où placer cette vérification ; on la
 *    fait avant la ville, sur tout le coffre, parce qu'on ne peut pas chercher
 *    la ville dans des `valeurs` qui n'existent pas ;
 * 5. chaque objet a une valeur propre pour la ville d'arrivée (RangeError
 *    « ville inconnue ») ; un coffre vide n'a aucun objet pour le dire ;
 * 6. chaque objet a un poids entier de 1 à POIDS_MAX_OBJET et une valeur
 *    entière de 0 à VALEUR_MAX_OBJET dans la ville d'arrivée, la seule lue
 *    (TypeError si ce n'est pas un nombre, RangeError sinon). Ces plafonds
 *    garantissent que les produits en croix du glouton (au plus 10^12) et les
 *    sommes restent des entiers exacts, sous 2^53.
 * Les étapes 4, 5 et 6 parcourent chacune tout le coffre : ainsi une ville
 * inconnue sur l'objet 3 passe avant un poids faux sur l'objet 0, comme
 * l'ordre du contrat le demande.
 *
 * @param coffre le coffre reçu, de type inconnu tant qu'il n'est pas vérifié
 * @param villeArrivee la ville d'arrivée reçue
 * @param capacite la capacité reçue, en hectogrammes
 * Complexité : O(n) pour n objets (trois passages sur le coffre).
 */
export function validerDemande(coffre: Coffre, villeArrivee: string, capacite: number): void {
  // 1. Le coffre : un objet (pas null) avec un tableau `objets`.
  if (typeof coffre !== "object" || coffre === null || !Array.isArray(coffre.objets)) {
    throw new TypeError("Brique 4 : le coffre est mal formé");
  }
  // 2. La ville d'arrivée.
  if (typeof villeArrivee !== "string") {
    throw new TypeError("Brique 4 : la ville d'arrivée doit être une chaîne");
  }
  // 3. La capacité : d'abord le type, puis la valeur.
  if (typeof capacite !== "number") {
    throw new TypeError("Brique 4 : la capacité doit être un nombre");
  }
  if (!Number.isSafeInteger(capacite) || capacite < 0 || capacite > CAPACITE_MAX) {
    throw new RangeError(`Brique 4 : la capacité doit être un entier de 0 à ${CAPACITE_MAX} hg`);
  }

  const objets = coffre.objets;

  // 4. La forme de chaque objet, sur tout le coffre.
  for (let i = 0; i < objets.length; i++) {
    const objet = objets[i];
    if (typeof objet !== "object" || objet === null) {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} n'est pas un objet`);
    }
    if (typeof objet.valeurs !== "object" || objet.valeurs === null) {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} n'a pas de valeurs`);
    }
  }

  // 5. La ville : chaque objet doit avoir sa propre valeur pour elle.
  // Object.hasOwn et pas `in` : « toString » existe sur tout objet par héritage.
  for (let i = 0; i < objets.length; i++) {
    if (!Object.hasOwn(objets[i].valeurs, villeArrivee)) {
      throw new RangeError(`Brique 4 : ville inconnue « ${villeArrivee} »`);
    }
  }

  // 6. Le poids et la valeur de chaque objet, plafonds compris.
  for (let i = 0; i < objets.length; i++) {
    const objet = objets[i];
    const poids = objet.poids;
    const valeur = objet.valeurs[villeArrivee];
    if (typeof poids !== "number") {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} a un poids qui n'est pas un nombre`);
    }
    if (!Number.isSafeInteger(poids) || poids < 1 || poids > POIDS_MAX_OBJET) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit peser un entier de 1 à ${POIDS_MAX_OBJET} hg`,
      );
    }
    if (typeof valeur !== "number") {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} a une valeur qui n'est pas un nombre`);
    }
    if (!Number.isSafeInteger(valeur) || valeur < 0 || valeur > VALEUR_MAX_OBJET) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit valoir un entier de 0 à ${VALEUR_MAX_OBJET} pièces d'or`,
      );
    }
  }
}
