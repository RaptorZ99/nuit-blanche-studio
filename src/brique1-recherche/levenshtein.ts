// Brique 1, approche A : la distance de Levenshtein en force brute.
//
// Pour chaque saisie, on calcule la distance entre la saisie et chacun des
// pseudos, sans exception, et on garde les 10 plus proches. C'est l'approche
// exacte : elle ne rate jamais le bon compte, mais elle paie une distance par
// compte. C'est précisément ce coût que l'équipe veut mesurer (FICHE_DE_CADRAGE.md
// §4) : aucune astuce ici pour éviter un calcul (ni borne d'arrêt, ni filtre par
// longueur, ni retrait des décorations).

import {
  type ChercheurDePseudo,
  type Compte,
  FORME_PSEUDO,
  LONGUEUR_MAX_SAISIE,
  MAX_PROPOSITIONS,
  type Proposition,
} from "../contrat.ts";

// Les deux rangées de la table de Levenshtein, allouées une seule fois pour tout
// le module et réutilisées à chaque distance : 50 000 distances par recherche
// ne doivent pas créer 100 000 petits tableaux. Elles ont une case par lettre
// du second mot, plus une. Leur taille de départ suffit à la recherche, qui leur
// passe un pseudo (16 caractères au plus) ; distanceLevenshtein les agrandit si
// on lui donne un second mot plus long.
let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);

/**
 * Distance de Levenshtein entre deux mots : le nombre minimal de lettres à
 * ajouter, retirer ou remplacer pour passer de `a` à `b`. Chaque opération
 * coûte 1 ; deux lettres inversées coûtent donc 2 (deux remplacements), et une
 * décoration oubliée coûte toutes ses lettres.
 *
 * La table complète aurait (a.length + 1) × (b.length + 1) cases, mais la case
 * (i, j) ne dépend que de la rangée i - 1 et de la case (i, j - 1) : deux
 * rangées suffisent, et on les échange à chaque lettre de `a`.
 *
 * Les lettres se comparent telles quelles : c'est à l'appelant de mettre les
 * deux mots en minuscules.
 *
 * @param a le premier mot, de n'importe quelle longueur
 * @param b le second mot, de n'importe quelle longueur
 * @returns la distance, entier de 0 à max(a.length, b.length)
 *
 * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
 * par couple de lettres), O(b) en mémoire, déjà allouée dans le cas courant.
 */
export function distanceLevenshtein(a: string, b: string): number {
  const longueurA = a.length;
  const longueurB = b.length;

  // Un tableau typé ne grandit pas tout seul, et une écriture au-delà de sa
  // fin est ignorée sans erreur (une lecture rend undefined) : sans ce test,
  // un second mot trop long donnerait une distance fausse ou undefined. On
  // agrandit donc les deux rangées, une fois, à la taille du mot. Dans la
  // recherche, le second mot est un pseudo de 16 caractères au plus : ce test
  // ne coûte qu'une comparaison par distance et n'alloue jamais rien.
  if (longueurB + 1 > rangeePrecedente.length) {
    rangeePrecedente = new Int32Array(longueurB + 1);
    rangeeCourante = new Int32Array(longueurB + 1);
  }

  // Rangée 0 : passer du mot vide aux j premières lettres de b coûte j ajouts.
  for (let j = 0; j <= longueurB; j++) {
    rangeePrecedente[j] = j;
  }

  for (let i = 1; i <= longueurA; i++) {
    const lettreA = a.charCodeAt(i - 1);
    // Les trois voisines de la case (i, j) : en haut (i - 1, j), à gauche
    // (i, j - 1) et en diagonale (i - 1, j - 1). On garde la gauche et la
    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
    let diagonale = rangeePrecedente[0];
    let gauche = i; // colonne 0 : passer des i premières lettres de a au mot vide coûte i retraits
    rangeeCourante[0] = gauche;
    for (let j = 1; j <= longueurB; j++) {
      const haut = rangeePrecedente[j];
      const remplacement = diagonale + (lettreA === b.charCodeAt(j - 1) ? 0 : 1);
      const valeur = Math.min(remplacement, haut + 1, gauche + 1); // remplacer, retirer, ajouter
      rangeeCourante[j] = valeur;
      gauche = valeur;
      diagonale = haut;
    }
    // La rangée courante devient la précédente ; l'ancienne précédente sera
    // réécrite en entier à la lettre suivante.
    const echange = rangeePrecedente;
    rangeePrecedente = rangeeCourante;
    rangeeCourante = echange;
  }

  return rangeePrecedente[longueurB];
}

/**
 * Lit et vérifie un compte reçu par la fabrique, et rend ce que le chercheur
 * en garde. Lève l'erreur du contrat s'il est mal formé. Les champs se
 * vérifient dans l'ordre (l'objet, puis l'id, puis le pseudo), pour que la
 * première faute donne l'erreur.
 *
 * Chaque champ est lu une seule fois, dans une variable : c'est cette valeur-là
 * qu'on vérifie et qu'on range. Un champ relu plus tard pourrait avoir changé
 * (un accesseur, par exemple) et faire entrer une valeur jamais vérifiée.
 *
 * @param compte la valeur trouvée dans le tableau des comptes
 * @param indice sa position dans le tableau, citée dans le message
 * @returns l'id, le pseudo et le pseudo en minuscules, tels que vérifiés
 * @throws TypeError ou RangeError, avec un message qui commence par
 *   « Brique 1 : le compte d'indice <indice> »
 *
 * Complexité : O(1) (un pseudo fait au plus 16 caractères).
 */
function lireCompte(compte: unknown, indice: number): Entree {
  const debut = `Brique 1 : le compte d'indice ${indice}`;
  if (typeof compte !== "object" || compte === null) {
    throw new TypeError(`${debut} n'est pas un objet (reçu : ${String(compte)})`);
  }
  const { id, pseudo } = compte as { id: unknown; pseudo: unknown };
  if (typeof id !== "number") {
    throw new TypeError(`${debut} a un id qui n'est pas un nombre (reçu : ${String(id)})`);
  }
  if (!Number.isSafeInteger(id) || id < 0) {
    throw new RangeError(`${debut} a un id qui n'est pas un entier d'au moins 0 (reçu : ${id})`);
  }
  if (typeof pseudo !== "string") {
    throw new TypeError(`${debut} a un pseudo qui n'est pas une chaîne (reçu : ${String(pseudo)})`);
  }
  if (!FORME_PSEUDO.test(pseudo)) {
    throw new RangeError(
      `${debut} a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "${pseudo}")`,
    );
  }
  return { id, pseudo, minuscule: pseudo.toLowerCase() };
}

/** Un compte tel que le chercheur le range : son pseudo en minuscules est calculé une fois. */
interface Entree {
  id: number;
  /** Le pseudo d'origine, rendu dans la proposition. */
  pseudo: string;
  /** Le pseudo en minuscules, comparé à la saisie et utilisé pour départager. */
  minuscule: string;
}

/** Un compte retenu parmi les meilleurs pendant une recherche, avec sa distance. */
interface Candidat {
  entree: Entree;
  distance: number;
}

/**
 * Dit si le compte `a`, à distance `distanceA`, passe avant le compte `b`, à
 * distance `distanceB`, dans l'ordre du contrat : distance croissante, puis
 * pseudo en minuscules (ordre de <, jamais localeCompare), puis id croissant.
 *
 * Complexité : O(1) (comparer deux pseudos d'au plus 16 caractères).
 */
function passeAvant(distanceA: number, a: Entree, distanceB: number, b: Entree): boolean {
  if (distanceA !== distanceB) {
    return distanceA < distanceB;
  }
  if (a.minuscule !== b.minuscule) {
    return a.minuscule < b.minuscule;
  }
  return a.id < b.id;
}

/**
 * Fabrique de l'approche A : reçoit tous les comptes une fois, hors du tour,
 * et rend l'objet qui cherche une saisie (voir CreerChercheurDePseudo dans le
 * contrat).
 *
 * Elle lit et vérifie les comptes une seule fois, dans l'ordre des indices (la
 * première faute trouvée donne l'erreur), et range chaque compte avec son
 * pseudo déjà en minuscules : la recherche n'a plus qu'à calculer des
 * distances. Le tableau reçu n'est jamais modifié : on en fait une copie.
 *
 * @param comptes tous les comptes inscrits
 * @returns le chercheur de pseudo
 * @throws TypeError si `comptes` n'est pas un tableau ou si un compte a un champ
 *   du mauvais type ; RangeError si un id ou un pseudo n'est pas permis
 *
 * Complexité : O(N) pour N comptes (chaque pseudo fait au plus 16 caractères).
 */
export function creerChercheurLevenshtein(comptes: readonly Compte[]): ChercheurDePseudo {
  if (!Array.isArray(comptes)) {
    throw new TypeError("Brique 1 : les comptes doivent être un tableau");
  }

  const entrees: Entree[] = [];
  for (let i = 0; i < comptes.length; i++) {
    entrees.push(lireCompte(comptes[i], i));
  }

  /**
   * Cherche la saisie contre tous les pseudos et rend les 10 plus proches
   * (voir ChercheurDePseudo dans le contrat).
   *
   * Les meilleurs se gardent dans un petit tableau trié d'au plus
   * MAX_PROPOSITIONS cases. Un compte qui ne passe pas avant le dernier d'une
   * liste pleine n'y entre pas ; sinon on l'ajoute à la fin, on le fait remonter
   * à sa place, et le dernier sort si la liste déborde. On évite ainsi de trier
   * les 50 000 comptes pour n'en garder que 10.
   *
   * @param saisie le texte tapé par le joueur
   * @returns au plus 10 propositions { id, pseudo, distance }, dans l'ordre du
   *   contrat ; aucune pour une saisie vide
   * @throws TypeError si la saisie n'est pas une chaîne ; RangeError si elle
   *   dépasse 32 caractères
   *
   * Complexité : O(N × L²) pour N comptes et des mots d'au plus L caractères
   * (une distance par compte ; garder les 10 meilleurs ne coûte que O(N × 10)).
   * À la petite échelle, N = 50 000 : une saisie et un pseudo d'une dizaine de
   * lettres font environ 10 × 10 = 100 cases par distance, soit environ
   * 5 millions de cases par recherche (jusqu'à 32 × 16 × 50 000, environ
   * 25 millions, pour une saisie de 32 caractères). C'est pourquoi la fiche de
   * cadrage prédit que cette approche dépasse 5 ms dès la petite échelle.
   */
  function chercher(saisie: string): Proposition[] {
    if (typeof saisie !== "string") {
      throw new TypeError("Brique 1 : la saisie doit être une chaîne");
    }
    if (saisie.length > LONGUEUR_MAX_SAISIE) {
      throw new RangeError(`Brique 1 : la saisie dépasse ${LONGUEUR_MAX_SAISIE} caractères`);
    }
    if (saisie.length === 0) {
      return [];
    }

    const saisieMinuscule = saisie.toLowerCase();
    const meilleurs: Candidat[] = [];

    for (const entree of entrees) {
      const distance = distanceLevenshtein(saisieMinuscule, entree.minuscule);

      // Liste pleine et compte qui ne bat pas le dernier : il n'entre pas
      // (tant que la liste n'est pas pleine, cette case est vide).
      const dernier = meilleurs[MAX_PROPOSITIONS - 1];
      if (
        dernier !== undefined &&
        !passeAvant(distance, entree, dernier.distance, dernier.entree)
      ) {
        continue;
      }

      // On l'ajoute à la fin, puis on décale d'un cran vers la droite chaque
      // voisin qu'il doit précéder, jusqu'à trouver sa place.
      const candidat: Candidat = { entree, distance };
      meilleurs.push(candidat);
      let place = meilleurs.length - 1;
      while (place > 0) {
        const voisin = meilleurs[place - 1];
        if (!passeAvant(distance, entree, voisin.distance, voisin.entree)) {
          break;
        }
        meilleurs[place] = voisin;
        place--;
      }
      meilleurs[place] = candidat;

      // Onze cases : le dernier sort.
      if (meilleurs.length > MAX_PROPOSITIONS) {
        meilleurs.pop();
      }
    }

    // De simples objets avec exactement les champs du contrat.
    return meilleurs.map((candidat) => ({
      id: candidat.entree.id,
      pseudo: candidat.entree.pseudo,
      distance: candidat.distance,
    }));
  }

  return { chercher };
}
