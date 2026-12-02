// L'aléa à graine du générateur (issue #2), repris du cours
// (efrei-logistique-perf/data/generateur/alea.ts) et adapté au projet.
//
// Ce qu'on garde du cours : mulberry32, un petit générateur pseudo-aléatoire
// sur 32 bits. Même graine, même suite de nombres, sur toutes les machines,
// parce qu'il ne fait que des opérations entières (Math.imul, décalages, ou
// exclusif), qui donnent le même résultat partout.
//
// Ce qu'on ajoute : un flux par brique. creerAlea(2026, "brique3") et
// creerAlea(2026, "brique4") partent de deux états différents, tirés de la
// graine et du nom du flux. Chaque générateur de brique a donc ses propres
// tirages : en changer un (tirer un nombre de plus) ne décale pas les tirages
// des autres, et leurs fichiers ne bougent pas.
//
// Ce qu'on laisse : la loi normale du cours, dont le contrat n'a pas besoin.
// Le choix pondéré, lui, est repris : les raretés (60, 28, 10, 2 %) et les
// montures (30, 35, 25, 10 %) se tirent ainsi.

import type { Alea } from "../../src/contrat.ts";

/** Plus grande graine permise : la graine tient sur 32 bits, comme l'état. */
const GRAINE_MAX = 0xffff_ffff;

/** Nombre de valeurs différentes d'un tirage de 32 bits : 2^32. */
const VALEURS_32_BITS = 0x1_0000_0000;

/** Point de départ du hachage FNV-1a (32 bits), une constante publiée de l'algorithme. */
const FNV_DEPART = 0x811c_9dc5;

/** Multiplicateur du hachage FNV-1a (32 bits), le « nombre premier FNV ». */
const FNV_PREMIER = 0x0100_0193;

/** Pas de mulberry32 : ce qu'on ajoute à l'état à chaque tirage. */
const PAS_MULBERRY = 0x6d2b_79f5;

/**
 * Calcule l'état de départ d'un flux à partir de la graine et du nom du flux.
 *
 * Pourquoi hacher : deux noms différents (« brique1 », « brique2 ») doivent
 * donner deux états éloignés, et la même paire (graine, nom) toujours le même.
 * FNV-1a mélange la graine, puis chaque caractère du nom, par un ou exclusif
 * suivi d'une multiplication entière sur 32 bits (Math.imul).
 *
 * @param graine entier de 0 à 2^32 - 1, déjà vérifié
 * @param flux nom non vide, déjà vérifié
 * @returns un entier de 0 à 2^32 - 1
 * Complexité : O(longueur du nom).
 */
function hacherFlux(graine: number, flux: string): number {
  let h = Math.imul(FNV_DEPART ^ graine, FNV_PREMIER);
  for (let i = 0; i < flux.length; i++) {
    h = Math.imul(h ^ flux.charCodeAt(i), FNV_PREMIER);
  }
  return h >>> 0;
}

/**
 * Vérifie qu'un argument est un entier et lève l'erreur du contrat sinon.
 *
 * @param valeur l'argument reçu, de type inconnu (il peut venir d'un JSON)
 * @param nom son nom, pour le message
 * @throws TypeError si ce n'est pas un nombre, RangeError s'il n'est pas entier
 */
function verifierEntier(valeur: unknown, nom: string): asserts valeur is number {
  if (typeof valeur !== "number") throw new TypeError(`Aléa : ${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur)) throw new RangeError(`Aléa : ${nom} doit être un entier`);
}

/**
 * Vérifie qu'un argument est un tableau.
 *
 * @param liste l'argument reçu
 * @throws TypeError si ce n'est pas un tableau
 */
function verifierListe(liste: unknown): void {
  if (!Array.isArray(liste)) throw new TypeError("Aléa : la liste doit être un tableau");
}

/**
 * Crée un flux de nombres pseudo-aléatoires (contrat : Alea).
 *
 * Pourquoi une graine bornée à 32 bits : l'état de mulberry32 tient sur 32 bits ;
 * une graine plus grande serait tronquée en silence, et deux graines
 * différentes donneraient les mêmes fichiers. On préfère refuser.
 *
 * @param graine entier de 0 à 4 294 967 295 (2^32 - 1) ; le projet utilise GRAINE, 2026
 * @param flux le nom du flux, non vide : « brique1 », « brique2 »...
 * @returns un objet Alea dont chaque méthode consomme des tirages du flux
 * @throws TypeError si la graine n'est pas un nombre ou le flux pas une chaîne ;
 * RangeError si la graine n'est pas un entier de 0 à 2^32 - 1 ou si le flux est vide
 * Complexité : O(longueur du nom) pour créer, puis O(1) par tirage.
 */
export function creerAlea(graine: number, flux: string): Alea {
  if (typeof graine !== "number") throw new TypeError("Aléa : la graine doit être un nombre");
  if (!Number.isInteger(graine) || graine < 0 || graine > GRAINE_MAX) {
    throw new RangeError("Aléa : la graine doit être un entier de 0 à 4294967295");
  }
  if (typeof flux !== "string") throw new TypeError("Aléa : le flux doit être une chaîne");
  if (flux.length === 0) throw new RangeError("Aléa : le flux doit avoir un nom");

  let etat = hacherFlux(graine, flux);

  /**
   * Un tirage de mulberry32 : avance l'état d'un pas, puis le mélange.
   *
   * L'état avance d'un pas fixe et impair : il parcourt les 2^32 valeurs avant
   * de revenir au départ. Les multiplications et les décalages mélangent ses
   * bits pour que deux états voisins donnent des nombres sans rapport. La somme
   * `t + Math.imul(...)` peut dépasser 32 bits : elle reste exacte (moins de
   * 2^33) et le ou exclusif la ramène à 32 bits, le même partout.
   *
   * @returns un réel dans [0, 1) : l'entier de 32 bits obtenu, divisé par 2^32
   * Complexité : O(1).
   */
  function reel(): number {
    etat = (etat + PAS_MULBERRY) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / VALEURS_32_BITS;
  }

  /**
   * Un entier de min à max, bornes comprises, chaque valeur avec la même chance.
   *
   * On découpe [0, 1) en (max - min + 1) parts égales et on regarde dans
   * laquelle tombe le réel. Au plus 2^32 valeurs possibles : au-delà, certaines
   * ne pourraient jamais sortir (un tirage n'a que 2^32 résultats), on refuse.
   *
   * @throws TypeError si une borne n'est pas un nombre ; RangeError si elle
   * n'est pas entière, si min > max ou si l'intervalle dépasse 2^32 valeurs
   * Complexité : O(1).
   */
  function entier(min: number, max: number): number {
    verifierEntier(min, "la borne min");
    verifierEntier(max, "la borne max");
    if (min > max) throw new RangeError(`Aléa : bornes inversées (min ${min} > max ${max})`);
    const nombreDeValeurs = max - min + 1;
    if (nombreDeValeurs > VALEURS_32_BITS) {
      throw new RangeError("Aléa : l'intervalle dépasse 2^32 valeurs");
    }
    return min + Math.floor(reel() * nombreDeValeurs);
  }

  /**
   * Vrai avec la probabilité donnée : 0 jamais, 1 toujours, 0,3 trois fois sur dix.
   *
   * @throws TypeError si ce n'est pas un nombre ; RangeError hors de [0, 1] (NaN compris)
   * Complexité : O(1).
   */
  function chance(probabilite: number): boolean {
    if (typeof probabilite !== "number") {
      throw new TypeError("Aléa : la probabilité doit être un nombre");
    }
    if (!(probabilite >= 0 && probabilite <= 1)) {
      throw new RangeError("Aléa : la probabilité doit être entre 0 et 1");
    }
    return reel() < probabilite;
  }

  /**
   * Un élément de la liste, chacun avec la même chance.
   *
   * @throws TypeError si ce n'est pas un tableau ; RangeError si la liste est vide
   * Complexité : O(1).
   */
  function choisir<T>(liste: readonly T[]): T {
    verifierListe(liste);
    if (liste.length === 0)
      throw new RangeError("Aléa : impossible de choisir dans une liste vide");
    // L'indice tiré est dans le tableau : l'élément existe.
    return liste[entier(0, liste.length - 1)] as T;
  }

  /**
   * Une copie mélangée de la liste, par le mélange de Fisher-Yates.
   *
   * On parcourt la copie de la fin vers le début et on échange chaque case
   * avec une case tirée parmi celles qui la précèdent ou elle-même : chaque
   * ordre possible sort avec la même chance. On mélange une copie pour ne
   * jamais modifier ce que l'appelant nous a confié.
   *
   * @throws TypeError si ce n'est pas un tableau
   * Complexité : O(n) en temps et en mémoire ; n - 1 tirages.
   */
  function melanger<T>(liste: readonly T[]): T[] {
    verifierListe(liste);
    const copie = liste.slice();
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(reel() * (i + 1));
      // i et j sont des indices du tableau : les deux éléments existent.
      const echange = copie[i] as T;
      copie[i] = copie[j] as T;
      copie[j] = echange;
    }
    return copie;
  }

  /**
   * Une valeur tirée selon son poids : avec les poids [60, 28, 10, 2], la
   * première sort 60 fois sur 100. Les poids n'ont pas besoin de faire 100.
   *
   * On aligne les poids bout à bout sur une règle de longueur « somme des
   * poids », on tire un point sur cette règle, et on rend la valeur dont le
   * morceau contient le point. Un poids nul a un morceau vide : sa valeur ne
   * sort jamais. Si l'arrondi des réels faisait dépasser le point au-delà du
   * dernier morceau, on rend la dernière valeur de poids non nul.
   *
   * @param valeurs les valeurs possibles
   * @param poids un poids par valeur, nombre fini d'au moins 0, dans le même ordre
   * @throws TypeError si l'un n'est pas un tableau ou si un poids n'est pas un
   * nombre ; RangeError si les longueurs diffèrent, si un poids est négatif ou
   * infini (NaN compris), ou si la somme des poids est nulle (liste vide comprise)
   * Complexité : O(n) ; un seul tirage.
   */
  function choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T {
    verifierListe(valeurs);
    verifierListe(poids);
    if (valeurs.length !== poids.length) {
      throw new RangeError("Aléa : les valeurs et les poids n'ont pas la même longueur");
    }
    let somme = 0;
    let dernierNonNul = -1;
    for (let i = 0; i < poids.length; i++) {
      const p: unknown = poids[i];
      if (typeof p !== "number") throw new TypeError("Aléa : un poids doit être un nombre");
      if (!(p >= 0 && p < Number.POSITIVE_INFINITY)) {
        throw new RangeError(`Aléa : poids négatif ou infini (${p})`);
      }
      somme += p;
      if (p > 0) dernierNonNul = i;
    }
    if (!(somme > 0 && somme < Number.POSITIVE_INFINITY)) {
      throw new RangeError("Aléa : la somme des poids doit être positive et finie");
    }
    const point = reel() * somme;
    let fin = 0;
    for (let i = 0; i < dernierNonNul; i++) {
      fin += poids[i] as number;
      if (point < fin) return valeurs[i] as T;
    }
    return valeurs[dernierNonNul] as T;
  }

  return { reel, entier, chance, choisir, melanger, choisirPondere };
}
