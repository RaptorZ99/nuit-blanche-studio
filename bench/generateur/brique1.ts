// Générateur de la brique 1 : les comptes et les recherches de pseudo (issue #7).
// Responsable : Louis Scarfone.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique1")) et les volumes de
// l'échelle, et rend deux tableaux : les comptes (identifiant, pseudo) et les
// recherches (tour, texte tapé, nature, compte visé). bench/generer.ts les écrit
// dans data/<échelle>/. Il n'écrit aucun fichier et ne lit aucune horloge.
//
// Ce qu'il ne fait pas : chercher un pseudo. Il ne calcule aucune distance et ne
// construit aucun index ; il sait quel compte chaque saisie visait parce qu'il a
// fabriqué la saisie à partir de ce compte.
//
// Les cas limites du README, posés exprès à des endroits connus :
// - deux pseudos à une lettre près : les comptes 0 et 1, « Brumelame » et
//   « Brumelane » (en plus des milliers de paires que le hasard produit) ;
// - une saisie d'une seule lettre : la première recherche introuvable (dans
//   l'ordre des tours) ; un pseudo a au moins 3 caractères, elle est donc
//   forcément introuvable ;
// - des saisies introuvables : 10 % des recherches.

import {
  type Alea,
  type Compte,
  type DonneesBrique1,
  FORME_PSEUDO,
  type GenererBrique1,
  type NatureSaisie,
  NOMBRE_TOURS,
  type RecherchePseudo,
  type Volumes,
} from "../../src/contrat.ts";

// =============================================================================
// Les constantes
// =============================================================================

/** Le début de chaque message d'erreur (règle commune du contrat). */
const PIECE = "Générateur brique 1";

/**
 * Débuts, milieux et fins des pseudos : les syllabes de jeu du prototype du
 * 29 novembre (sonde1-pseudos.ts). Un pseudo nu est un début, un milieu et une
 * fin collés. Le milieu vide revient trois fois sur vingt et la fin vide deux
 * fois sur vingt-neuf, comme dans le prototype : ce sont des pondérations.
 */
// biome-ignore format: une liste de syllabes se lit mieux en tableau, dix par ligne
const DEBUTS = [
  "dark", "shadow", "draco", "drako", "lune", "brume", "kro", "zel", "mira", "nox",
  "sky", "fire", "ice", "lord", "kill", "pro", "noob", "wolf", "loup", "ange",
  "demon", "neko", "kaze", "ryu", "gob", "orc", "elfe", "mage", "rogue", "tank",
  "heal", "pixel", "garou", "vamp", "zero", "alpha", "omega", "storm", "black", "red",
  "blue", "king", "queen", "sir", "dame", "petit", "grand", "super", "mega", "ultra",
];
// biome-ignore format: idem
const MILIEUX = [
  "", "", "", "a", "o", "i", "y", "ou", "ax", "ix",
  "or", "an", "el", "us", "ka", "ra", "ta", "mo", "ne", "li",
];
// biome-ignore format: idem
const FINS = [
  "fire", "feu", "slayer", "hunter", "killer", "master", "lord", "sama", "kun", "chan",
  "man", "boy", "girl", "star", "blade", "lame", "heart", "coeur", "soul", "ame",
  "fang", "croc", "wing", "aile", "bane", "x", "z", "", "",
];

/** Chance qu'un début ou une fin prenne une majuscule (prototype : une sur deux). */
const CHANCE_MAJUSCULE = 0.5;

/** Les quatre décorations d'un pseudo, et leurs parts en % (prototype). */
type Decoration = "nombre" | "xX" | "tiret-nombre" | "nu";
const DECORATIONS: readonly Decoration[] = ["nombre", "xX", "tiret-nombre", "nu"];
/** 35 % un nombre à la fin, 10 % xX_..._Xx, 10 % un tiret bas et un nombre, 45 % nus. */
const PARTS_DECORATIONS = [35, 10, 10, 45];

/** Le nombre collé à la fin : de 0 à 9 999 (prototype). */
const NOMBRE_FINAL_MAX = 9_999;
/** Le nombre après le tiret bas : de 0 à 99 (prototype). */
const NOMBRE_TIRET_MAX = 99;

/**
 * Essais permis pour tirer un pseudo neuf, ou une saisie qui convient, avant
 * d'abandonner. Un tirage échoue quand le pseudo est trop long ou déjà pris ;
 * plus d'un tiers des tirages finissent par un nombre de 0 à 9 999 et sont
 * presque toujours neufs, donc mille échecs de suite ne se produisent que si
 * l'on demande plus de pseudos que les syllabes n'en permettent. On lève alors
 * une erreur claire plutôt que de boucler sans fin.
 */
const ESSAIS_MAX = 1_000;

/**
 * La paire de pseudos à une lettre près, fabriquée exprès (cas limite du
 * README) : comptes 0 et 1. Faits de syllabes de la liste (« brume » + « lame »),
 * ils ne diffèrent que par l'avant-dernière lettre, m ou n.
 */
const PAIRE_A_UNE_LETTRE = ["Brumelame", "Brumelane"];

/** Les parts des natures de saisie, en % (README, « Les données »). */
const PART_EXACTES = 20;
const PART_INTROUVABLES = 10;
// Le reste, 70 %, est fait de saisies avec une faute : on le déduit, pour que
// les trois parts fassent toujours le total.

/** Les cinq sortes de faute de frappe (README), à parts égales. */
type SorteFaute = "oubli" | "ajout" | "remplacement" | "inversion" | "majuscule";
const SORTES_FAUTE: readonly SorteFaute[] = [
  "oubli",
  "ajout",
  "remplacement",
  "inversion",
  "majuscule",
];

/** Les lettres qu'on tape par erreur (en trop ou à la place d'une autre). */
const LETTRES = [..."abcdefghijklmnopqrstuvwxyz"];
/** Les lettres d'une saisie d'une seule lettre : minuscules et majuscules. */
const LETTRES_DEUX_CASSES = [...LETTRES, ...LETTRES.map((l) => l.toUpperCase())];

// =============================================================================
// Les pseudos
// =============================================================================

/**
 * Met une majuscule à la première lettre d'une syllabe, une fois sur deux.
 *
 * @param syllabe la syllabe, éventuellement vide (rien à changer alors, mais on
 * consomme quand même le tirage, pour garder un ordre de tirages fixe)
 * @returns la syllabe, avec ou sans majuscule
 * Complexité : O(longueur de la syllabe).
 */
function majusculeAuHasard(alea: Alea, syllabe: string): string {
  const avecMajuscule = alea.chance(CHANCE_MAJUSCULE);
  if (!avecMajuscule || syllabe.length === 0) return syllabe;
  return syllabe.charAt(0).toUpperCase() + syllabe.slice(1);
}

/**
 * Fabrique un pseudo candidat : un début, un milieu, une fin, puis une décoration.
 *
 * Le candidat peut être trop long (« xX_ShadowouSlayer_Xx ») ou déjà pris :
 * c'est tirerPseudoNeuf qui le refuse. On ne le raccourcit pas, pour que chaque
 * pseudo accepté ressemble exactement à ce que décrit le prototype.
 *
 * Les tirages, toujours dans cet ordre : début, sa majuscule, milieu, fin, sa
 * majuscule, la décoration, puis le nombre s'il y en a un.
 *
 * @returns un pseudo candidat, pas encore vérifié
 * Complexité : O(1) (une vingtaine de caractères au plus).
 */
function fabriquerPseudo(alea: Alea): string {
  const debut = majusculeAuHasard(alea, alea.choisir(DEBUTS));
  const milieu = alea.choisir(MILIEUX);
  const fin = majusculeAuHasard(alea, alea.choisir(FINS));
  const nu = debut + milieu + fin;
  const decoration = alea.choisirPondere(DECORATIONS, PARTS_DECORATIONS);
  if (decoration === "nombre") return nu + String(alea.entier(0, NOMBRE_FINAL_MAX));
  if (decoration === "xX") return `xX_${nu}_Xx`;
  if (decoration === "tiret-nombre") return `${nu}_${alea.entier(0, NOMBRE_TIRET_MAX)}`;
  return nu;
}

/**
 * Dit si un pseudo peut entrer : il a la forme du contrat (3 à 16 lettres,
 * chiffres ou tirets bas) et personne ne l'a déjà, casse ignorée.
 *
 * @param pris l'ensemble des pseudos déjà donnés, écrits en minuscules. Ce
 * n'est pas un index de recherche : il ne sert qu'à répondre « déjà pris ? »
 * pendant la génération, comme un registre des inscriptions.
 * Complexité : O(longueur du pseudo).
 */
function pseudoAcceptable(pseudo: string, pris: ReadonlySet<string>): boolean {
  return FORME_PSEUDO.test(pseudo) && !pris.has(pseudo.toLowerCase());
}

/**
 * Tire des candidats jusqu'à en trouver un acceptable.
 *
 * @param pris les pseudos déjà donnés, en minuscules (non modifié ici)
 * @returns un pseudo neuf, de la forme du contrat
 * @throws Error si ESSAIS_MAX candidats de suite sont refusés : les syllabes ne
 * suffisent plus pour le nombre de comptes demandé
 * Complexité : O(1) en moyenne (quelques essais), O(ESSAIS_MAX) au pire.
 */
function tirerPseudoNeuf(alea: Alea, pris: ReadonlySet<string>): string {
  for (let essai = 0; essai < ESSAIS_MAX; essai++) {
    const candidat = fabriquerPseudo(alea);
    if (pseudoAcceptable(candidat, pris)) return candidat;
  }
  throw new Error(
    `${PIECE} : ${ESSAIS_MAX} pseudos refusés de suite (${pris.size} déjà pris), ` +
      "les syllabes ne suffisent pas pour tant de comptes",
  );
}

/**
 * Crée tous les comptes : la paire fabriquée exprès aux identifiants 0 et 1,
 * puis des pseudos tirés au hasard, tous uniques sans tenir compte de la casse.
 *
 * @param nombre le nombre de comptes, au moins la taille de la paire (vérifié)
 * @returns les comptes, d'identifiants 0 à nombre - 1, et l'ensemble des
 * pseudos en minuscules (réutilisé pour vérifier les saisies)
 * Complexité : O(nombre) en moyenne, grâce à l'ensemble : jamais de
 * comparaison de toutes les paires.
 */
function creerComptes(alea: Alea, nombre: number): { comptes: Compte[]; pris: Set<string> } {
  const comptes: Compte[] = [];
  const pris = new Set<string>();
  for (const pseudo of PAIRE_A_UNE_LETTRE) {
    comptes.push({ id: comptes.length, pseudo });
    pris.add(pseudo.toLowerCase());
  }
  while (comptes.length < nombre) {
    const pseudo = tirerPseudoNeuf(alea, pris);
    comptes.push({ id: comptes.length, pseudo });
    pris.add(pseudo.toLowerCase());
  }
  return { comptes, pris };
}

// =============================================================================
// Les fautes de frappe
// =============================================================================

/**
 * Une lettre minuscule tirée au hasard, différente de `interdite` casse
 * ignorée : remplacer « m » par « M » serait une faute de majuscule, pas une
 * lettre remplacée.
 *
 * Complexité : O(1) en moyenne (une chance sur 26 de retirer).
 */
function lettreAuHasard(alea: Alea, interdite: string): string {
  let lettre = alea.choisir(LETTRES);
  while (lettre === interdite.toLowerCase()) lettre = alea.choisir(LETTRES);
  return lettre;
}

/**
 * Applique au pseudo une faute de la sorte demandée, à une place tirée au hasard.
 *
 * - oubli : on ôte un caractère ;
 * - ajout : on glisse une lettre en trop, à n'importe quelle place (fin comprise) ;
 * - remplacement : un caractère devient une autre lettre ;
 * - inversion : deux caractères voisins échangent leur place ;
 * - majuscule : une lettre change de casse.
 *
 * @returns la saisie fautive, ou null si cette faute ne change rien ici
 * (inversion de deux caractères égaux, « ll » de « Killer ») : l'appelant
 * tire alors un autre essai
 * Complexité : O(longueur du pseudo).
 */
function appliquerFaute(alea: Alea, pseudo: string, sorte: SorteFaute): string | null {
  const n = pseudo.length;
  if (sorte === "oubli") {
    const i = alea.entier(0, n - 1);
    return pseudo.slice(0, i) + pseudo.slice(i + 1);
  }
  if (sorte === "ajout") {
    const i = alea.entier(0, n);
    return pseudo.slice(0, i) + lettreAuHasard(alea, "") + pseudo.slice(i);
  }
  if (sorte === "remplacement") {
    const i = alea.entier(0, n - 1);
    return pseudo.slice(0, i) + lettreAuHasard(alea, pseudo.charAt(i)) + pseudo.slice(i + 1);
  }
  if (sorte === "inversion") {
    const i = alea.entier(0, n - 2);
    const a = pseudo.charAt(i);
    const b = pseudo.charAt(i + 1);
    if (a === b) return null;
    return pseudo.slice(0, i) + b + a + pseudo.slice(i + 2);
  }
  // Majuscule : on ne choisit que parmi les lettres (un chiffre n'a pas de casse).
  // Un pseudo contient toujours une lettre : il commence par une syllabe ou par « xX_ ».
  const places: number[] = [];
  for (let i = 0; i < n; i++) if (/[A-Za-z]/.test(pseudo.charAt(i))) places.push(i);
  const i = alea.choisir(places);
  const c = pseudo.charAt(i);
  const autre = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
  return pseudo.slice(0, i) + autre + pseudo.slice(i + 1);
}

// =============================================================================
// Les saisies
// =============================================================================

/**
 * Une saisie exacte : le pseudo d'un compte tiré au hasard, tel quel.
 *
 * Complexité : O(1).
 */
function saisieExacte(alea: Alea, comptes: readonly Compte[]): RecherchePseudo {
  const vise = alea.choisir(comptes);
  return { tour: 0, saisie: vise.pseudo, nature: "exacte", compteVise: vise.id };
}

/**
 * Une saisie avec une faute de la sorte demandée, sur le pseudo d'un compte
 * tiré au hasard.
 *
 * La saisie ne doit être le pseudo d'aucun compte, casse ignorée : sinon la
 * bonne réponse serait cet autre compte, pas celui qu'on visait. Seule la faute
 * de majuscule retombe, casse ignorée, sur le compte visé, et c'est voulu : la
 * brique normalise la casse. Si l'essai ne convient pas, on retire un compte et
 * une place.
 *
 * @param pris les pseudos de tous les comptes, en minuscules
 * @throws Error après ESSAIS_MAX essais refusés (jamais avec des volumes réels)
 * Complexité : O(longueur d'un pseudo) en moyenne.
 */
function saisieAvecFaute(
  alea: Alea,
  comptes: readonly Compte[],
  pris: ReadonlySet<string>,
  sorte: SorteFaute,
): RecherchePseudo {
  for (let essai = 0; essai < ESSAIS_MAX; essai++) {
    const vise = alea.choisir(comptes);
    const saisie = appliquerFaute(alea, vise.pseudo, sorte);
    if (saisie === null) continue;
    const retombe = pris.has(saisie.toLowerCase());
    if (sorte === "majuscule" ? !retombe : retombe) continue;
    return { tour: 0, saisie, nature: "faute", compteVise: vise.id };
  }
  throw new Error(`${PIECE} : aucune saisie avec faute « ${sorte} » trouvée`);
}

/**
 * Une saisie introuvable : un pseudo plausible, fait des mêmes syllabes, que
 * personne ne porte (casse ignorée). C'est le joueur qui cherche un ami qui
 * n'est pas inscrit.
 *
 * Complexité : O(1) en moyenne.
 */
function saisieIntrouvable(alea: Alea, pris: ReadonlySet<string>): RecherchePseudo {
  return { tour: 0, saisie: tirerPseudoNeuf(alea, pris), nature: "introuvable", compteVise: null };
}

/**
 * La saisie d'une seule lettre (cas limite) : une lettre au hasard, minuscule
 * ou majuscule. Un pseudo a au moins 3 caractères : elle est introuvable.
 *
 * Complexité : O(1).
 */
function saisieUneLettre(alea: Alea): RecherchePseudo {
  const saisie = alea.choisir(LETTRES_DEUX_CASSES);
  return { tour: 0, saisie, nature: "introuvable", compteVise: null };
}

/**
 * Prépare la nature de chaque recherche, dans un ordre mélangé.
 *
 * Les parts sont exactes : on compte d'abord combien de saisies de chaque
 * nature (20 % exactes, 10 % introuvables, le reste avec faute ; à la petite
 * échelle 16, 8 et 56 sur 80), on les aligne, puis on mélange la liste avec
 * l'aléa pour que les natures ne se suivent pas par paquets. Il y a au moins une
 * introuvable, pour pouvoir poser la saisie d'une seule lettre.
 *
 * @param total le nombre de recherches, au moins 1
 * @returns un tableau de `total` natures
 * Complexité : O(total).
 */
function naturesMelangees(alea: Alea, total: number): NatureSaisie[] {
  const exactes = Math.round((total * PART_EXACTES) / 100);
  const introuvables = Math.max(1, Math.round((total * PART_INTROUVABLES) / 100));
  const fautes = total - exactes - introuvables;
  const natures: NatureSaisie[] = [];
  for (let i = 0; i < fautes; i++) natures.push("faute");
  for (let i = 0; i < exactes; i++) natures.push("exacte");
  for (let i = 0; i < introuvables; i++) natures.push("introuvable");
  return alea.melanger(natures);
}

/**
 * Crée toutes les recherches : `nombre` recherches tous les `tousLesTours`
 * tours, aux tours 0, tousLesTours, 2 x tousLesTours... jusqu'au dernier tour
 * rejoué.
 *
 * Les fautes prennent les cinq sortes à tour de rôle (oubli, ajout,
 * remplacement, inversion, majuscule, puis on recommence) : les parts sont
 * égales à une saisie près (12, 11, 11, 11, 11 sur 56). Comme l'ordre des
 * natures est mélangé, l'ordre des sortes dans les tours l'est aussi.
 *
 * @returns les recherches, triées par tour
 * Complexité : O(nombre de recherches) en moyenne.
 */
function creerRecherches(
  alea: Alea,
  volumes: Volumes,
  comptes: readonly Compte[],
  pris: ReadonlySet<string>,
): RecherchePseudo[] {
  const { nombre, tousLesTours } = volumes.recherches;
  const tours: number[] = [];
  for (let tour = 0; tour < NOMBRE_TOURS; tour += tousLesTours) {
    for (let k = 0; k < nombre; k++) tours.push(tour);
  }
  const natures = naturesMelangees(alea, tours.length);
  const recherches: RecherchePseudo[] = [];
  let fautesPosees = 0;
  let uneLettrePosee = false;
  for (let i = 0; i < tours.length; i++) {
    let recherche: RecherchePseudo;
    if (natures[i] === "exacte") {
      recherche = saisieExacte(alea, comptes);
    } else if (natures[i] === "faute") {
      const sorte = SORTES_FAUTE[fautesPosees % SORTES_FAUTE.length] as SorteFaute;
      fautesPosees++;
      recherche = saisieAvecFaute(alea, comptes, pris, sorte);
    } else if (!uneLettrePosee) {
      uneLettrePosee = true;
      recherche = saisieUneLettre(alea);
    } else {
      recherche = saisieIntrouvable(alea, pris);
    }
    recherche.tour = tours[i] as number;
    recherches.push(recherche);
  }
  return recherches;
}

// =============================================================================
// L'entrée du module
// =============================================================================

/**
 * Vérifie qu'un champ des volumes est un entier d'au moins `min`.
 *
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas
 * entier ou s'il est trop petit (NaN compris)
 */
function verifierEntier(valeur: unknown, nom: string, min: number): void {
  if (typeof valeur !== "number") throw new TypeError(`${PIECE} : ${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(
      `${PIECE} : ${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`,
    );
  }
}

/**
 * Vérifie les volumes reçus, avant tout tirage.
 *
 * Il faut au moins deux comptes (la paire à une lettre près), et un rythme de
 * recherches fait de deux entiers d'au moins 1 (contrat, Rythme).
 *
 * @throws TypeError si les volumes ou le rythme ne sont pas des objets, ou si
 * un champ n'est pas un nombre ; RangeError si une valeur n'est pas permise
 */
function verifierVolumes(volumes: unknown): asserts volumes is Volumes {
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError(`${PIECE} : les volumes doivent être un objet`);
  }
  const { comptes, recherches } = volumes as Partial<Volumes>;
  verifierEntier(comptes, "le nombre de comptes", PAIRE_A_UNE_LETTRE.length);
  if (typeof recherches !== "object" || recherches === null) {
    throw new TypeError(`${PIECE} : le rythme des recherches doit être un objet`);
  }
  verifierEntier(recherches.nombre, "le nombre de recherches", 1);
  verifierEntier(recherches.tousLesTours, "l'intervalle des recherches", 1);
}

/**
 * Produit les comptes et les recherches de pseudo d'une échelle (contrat :
 * GenererBrique1).
 *
 * @param alea le flux creerAlea(graine, "brique1") ; tous les tirages passent par lui
 * @param volumes les volumes de l'échelle (non modifiés)
 * @returns les comptes, numérotés de 0 à comptes - 1, et les recherches triées par tour
 * @throws TypeError ou RangeError si les volumes sont mal formés
 * Complexité : O(comptes + recherches) en moyenne.
 */
export const genererBrique1: GenererBrique1 = (alea, volumes): DonneesBrique1 => {
  verifierVolumes(volumes);
  const { comptes, pris } = creerComptes(alea, volumes.comptes);
  const recherches = creerRecherches(alea, volumes, comptes, pris);
  return { comptes, recherches };
};
