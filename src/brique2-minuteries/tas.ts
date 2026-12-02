// Brique 2, approche A : le tas binaire avec entrées périmées (issue #4).
// Responsable : Louis Scarfone. Cadrage : FICHE_DE_CADRAGE.md §4, brique 2.
//
// L'idée. Les minuteries attendent dans un tas binaire : un tableau qu'on lit
// comme un arbre (les enfants de la case i sont les cases 2i + 1 et 2i + 2), où
// chaque parent passe avant ses enfants. La racine, case 0, est donc toujours
// la prochaine à sortir : la plus petite échéance, et à échéance égale le plus
// petit rang d'armement.
//
// Le problème du report et de l'annulation. Retrouver une minuterie au milieu
// du tas pour la déplacer ou l'enlever coûterait cher. On ne la cherche pas :
// - chaque minuterie en cours a une version, un numéro qui change à chaque
//   armement et à chaque report ;
// - armer ou reporter pousse une nouvelle entrée dans le tas, avec la nouvelle
//   version : les anciennes entrées de la minuterie deviennent périmées ;
// - annuler retire seulement la minuterie de la liste des minuteries en cours,
//   sans toucher au tas : toutes ses entrées deviennent périmées ;
// - à la sortie, une entrée dont la minuterie n'est plus en cours, ou dont la
//   version n'est plus la bonne, est sautée.
// Une minuterie n'a donc jamais qu'une seule entrée valide à la fois : elle ne
// peut pas se déclencher deux fois, ni à une ancienne échéance.
//
// Pas de compactage. Les entrées périmées restent dans le tas jusqu'à ce que
// leur échéance arrive et qu'on les saute : le tas grossit avec les reports.
// C'est voulu : la prédiction de la fiche de cadrage porte justement sur ce
// coût (« le tas grossit des entrées périmées laissées par les reports »), et
// la mesure doit le voir. Nettoyer le tas changerait l'approche mesurée.

import type { CreerMinuteries, Minuteries } from "../contrat.ts";

/** Une entrée du tas : une minuterie à une échéance, valable pour une version. */
interface Entree {
  echeance: number;
  rang: number;
  id: number;
  version: number;
}

/** Ce qu'on retient d'une minuterie en cours : sa version valable et son rang. */
interface EtatMinuterie {
  version: number;
  rang: number;
}

/**
 * Dit si l'entrée a doit sortir avant l'entrée b : échéance plus petite, ou
 * même échéance et rang plus petit (la première armée sort la première).
 * Complexité : O(1).
 */
function passeAvant(a: Entree, b: Entree): boolean {
  return a.echeance < b.echeance || (a.echeance === b.echeance && a.rang < b.rang);
}

/**
 * Ajoute une entrée au tas. On la pose à la fin du tableau, puis on la fait
 * remonter tant qu'elle passe avant son parent (case (i - 1) / 2 arrondie
 * en dessous) : le tas reste ordonné.
 * @param tas le tableau du tas, modifié sur place
 * @param entree l'entrée à ajouter
 * Complexité : O(log n), la hauteur de l'arbre, n entrées dans le tas.
 */
function pousser(tas: Entree[], entree: Entree): void {
  let i = tas.length;
  tas.push(entree);
  while (i > 0) {
    const parent = (i - 1) >> 1;
    const auDessus = tas[parent] as Entree;
    if (!passeAvant(entree, auDessus)) break;
    tas[i] = auDessus;
    i = parent;
  }
  tas[i] = entree;
}

/**
 * Retire et rend la racine du tas, la prochaine entrée à sortir. On met la
 * dernière entrée à sa place, puis on la fait descendre en l'échangeant avec le
 * plus prioritaire de ses deux enfants, tant qu'un enfant passe avant elle.
 * @param tas le tableau du tas, non vide, modifié sur place
 * @returns l'entrée qui était à la racine
 * Complexité : O(log n).
 */
function retirerRacine(tas: Entree[]): Entree {
  const racine = tas[0] as Entree;
  const derniere = tas.pop() as Entree;
  const n = tas.length;
  if (n === 0) return racine;
  let i = 0;
  while (true) {
    const gauche = 2 * i + 1;
    if (gauche >= n) break;
    const droite = gauche + 1;
    let enfant = gauche;
    if (droite < n && passeAvant(tas[droite] as Entree, tas[gauche] as Entree)) enfant = droite;
    const choisi = tas[enfant] as Entree;
    if (!passeAvant(choisi, derniere)) break;
    tas[i] = choisi;
    i = enfant;
  }
  tas[i] = derniere;
  return racine;
}

/**
 * Vérifie, à la frontière, qu'un argument est un entier d'au moins 0, avec les
 * erreurs et les messages exacts du contrat.
 * @param valeur l'argument reçu, de type inconnu (le testeur peut passer n'importe quoi)
 * @param nom son nom dans le message : « l'identifiant », « l'échéance », « le tour »
 * @throws TypeError si ce n'est pas un nombre ; RangeError si c'est un nombre
 * mais pas un entier sûr d'au moins 0 (négatif, 1.5, NaN, Infinity, > 2^53 - 1)
 * Complexité : O(1).
 */
function verifierEntier(valeur: unknown, nom: string): asserts valeur is number {
  if (typeof valeur !== "number") {
    throw new TypeError(`Brique 2 : ${nom} doit être un nombre`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < 0) {
    throw new RangeError(`Brique 2 : ${nom} doit être un entier positif ou nul`);
  }
}

/**
 * Fabrique de la brique 2, approche A : rend un objet des minuteries vide,
 * rangé dans un tas binaire, sans aucun tour déclenché.
 *
 * Un choix que le contrat ne tranche pas : reporter une minuterie qui n'est pas
 * en cours (inconnue, déjà déclenchée ou annulée) rend false même si la
 * nouvelle échéance est déjà passée, car rien ne se passe pour une minuterie
 * qui n'est plus là. L'erreur « échéance déjà passée » ne vaut que pour une
 * minuterie en cours. De même, armer une minuterie en cours lève « déjà en
 * cours » avant de regarder l'échéance. Les arguments mal formés (mauvais
 * type, négatif, non entier) lèvent toujours leur erreur, minuterie connue ou
 * non.
 */
export const creerMinuteriesTas: CreerMinuteries = () => {
  /** Le tas des entrées, valides et périmées mêlées. */
  const tas: Entree[] = [];
  /** Les minuteries en cours, par identifiant. */
  const enCours = new Map<number, EtatMinuterie>();
  /** Le rang du prochain armement : 0, 1, 2... sur toute la vie de l'objet. */
  let prochainRang = 0;
  /**
   * Le prochain numéro de version. Un seul compteur pour toutes les minuteries :
   * une version n'est jamais donnée deux fois, donc une entrée laissée par un
   * armement annulé ne redevient jamais valable après un réarmement.
   */
  let prochaineVersion = 0;
  /** Le dernier tour déclenché ; -1 tant qu'aucun tour ne l'a été. */
  let dernierTour = -1;

  /**
   * Refuse une échéance inférieure ou égale au dernier tour déclenché : la
   * minuterie sortirait en retard. Complexité : O(1).
   */
  function verifierPasPassee(echeance: number): void {
    if (echeance <= dernierTour) {
      throw new RangeError(`Brique 2 : l'échéance ${echeance} est déjà passée`);
    }
  }

  const minuteries: Minuteries = {
    /**
     * Arme une minuterie qui n'est pas en cours : elle reçoit le rang suivant
     * et une version neuve, et son entrée entre dans le tas.
     * Cas limites : réarmer une minuterie déclenchée ou annulée est permis
     * (nouveau rang) ; une minuterie déjà en cours, ou une échéance déjà
     * passée, lève une RangeError sans rien changer.
     * Complexité : O(log n), n entrées dans le tas (périmées comprises).
     */
    armer(id: number, echeance: number): void {
      verifierEntier(id, "l'identifiant");
      verifierEntier(echeance, "l'échéance");
      if (enCours.has(id)) {
        throw new RangeError(`Brique 2 : la minuterie ${id} est déjà en cours`);
      }
      verifierPasPassee(echeance);
      const etat: EtatMinuterie = { version: prochaineVersion, rang: prochainRang };
      prochaineVersion++;
      prochainRang++;
      enCours.set(id, etat);
      pousser(tas, { echeance, rang: etat.rang, id, version: etat.version });
    },

    /**
     * Change l'échéance d'une minuterie en cours : on ne touche pas à son
     * ancienne entrée, on en pousse une nouvelle avec le même rang et une
     * version neuve ; l'ancienne devient périmée.
     * @returns true si la minuterie était en cours ; false sinon, sans rien changer
     * Cas limites : minuterie inconnue, déjà déclenchée ou annulée : false,
     * même si l'échéance est déjà passée ; minuterie en cours vers une
     * échéance passée : RangeError ; reporter au tour en cours est permis.
     * Complexité : O(log n).
     */
    reporter(id: number, echeance: number): boolean {
      verifierEntier(id, "l'identifiant");
      verifierEntier(echeance, "l'échéance");
      const etat = enCours.get(id);
      if (etat === undefined) return false;
      verifierPasPassee(echeance);
      etat.version = prochaineVersion;
      prochaineVersion++;
      pousser(tas, { echeance, rang: etat.rang, id, version: etat.version });
      return true;
    },

    /**
     * Retire une minuterie en cours. Son entrée reste dans le tas, mais elle
     * sera sautée à la sortie puisque la minuterie n'est plus en cours.
     * @returns true si la minuterie était en cours ; false sinon
     * Cas limites : annuler deux fois rend true puis false.
     * Complexité : O(1), le tas n'est pas touché.
     */
    annuler(id: number): boolean {
      verifierEntier(id, "l'identifiant");
      return enCours.delete(id);
    },

    /**
     * Déclenche le tour : sort du tas, dans l'ordre, toutes les entrées
     * d'échéance inférieure ou égale au tour. Une entrée valide (minuterie en
     * cours, bonne version) donne un déclenchement, et la minuterie quitte les
     * minuteries en cours ; une entrée périmée est jetée sans bruit.
     * @returns les identifiants déclenchés, par échéance puis par rang
     * Cas limites : un tour sans rien rend [] ; un saut de plusieurs tours ne
     * perd rien ; un tour qui recule ou se répète lève une RangeError.
     * Complexité : O(k log n), k entrées sorties du tas, périmées comprises.
     */
    declencherTour(tour: number): number[] {
      verifierEntier(tour, "le tour");
      if (tour <= dernierTour) {
        throw new RangeError(`Brique 2 : le tour ${tour} n'avance pas`);
      }
      dernierTour = tour;
      const declenchees: number[] = [];
      while (tas.length > 0 && (tas[0] as Entree).echeance <= tour) {
        const entree = retirerRacine(tas);
        const etat = enCours.get(entree.id);
        if (etat === undefined || etat.version !== entree.version) continue;
        enCours.delete(entree.id);
        declenchees.push(entree.id);
      }
      return declenchees;
    },
  };
  return minuteries;
};
