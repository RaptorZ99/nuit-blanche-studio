// Le contrat entre les briques (issue #2).
//
// Ce fichier dit ce que chaque pièce reçoit et rend : les données que le
// générateur écrit, la signature de chaque brique, celles du générateur, du
// harness et de la boucle des tours, et les constantes du cadrage. Il ne
// contient aucun algorithme : seulement des types et des constantes.
//
// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
// même temps, chacun dans son dossier. Tant que chacun respecte ce fichier, les
// pièces s'assemblent sans que personne touche au code d'un autre. Le changer
// est une décision de l'équipe (propriétaire : Louis Scarfone, CONTRIBUTING.md).
//
// Règles communes à toutes les pièces
// -----------------------------------
// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
//   ni NaN, ni Infinity, ni 1.5, ni plus grand que 2^53 - 1.
// - Les indices et les tours se comptent à partir de 0.
// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
//   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
//   quand le type est bon mais la valeur n'est pas permise (non entière,
//   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
//   armer une minuterie déjà en cours). Le message est en français et commence
//   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
//   pour les autres, seul le début est imposé.
// - Les arguments se vérifient dans l'ordre des paramètres, le type puis la
//   valeur de chacun ; viennent ensuite les vérifications d'état (déjà en
//   cours, déjà passée). La première faute trouvée donne l'erreur. Quand une
//   pièce donne plus bas son propre ordre (brique 2, brique 4), c'est le sien
//   qui compte.
// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
//   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).

// =============================================================================
// Les constantes du cadrage
// =============================================================================

/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
export const GRAINE = 2026;

/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
export const NOMBRE_TOURS = 400;

/** Le serveur recalcule le monde vingt fois par seconde. */
export const TOURS_PAR_SECONDE = 20;

/** Durée d'un tour, en millisecondes : 1 000 / 20. */
export const DUREE_TOUR_MS = 50;

/**
 * Une valeur par brique : un temps, un budget, une somme de contrôle...
 *
 * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
 * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
 * entre villes (brique 4).
 */
export interface ParBrique {
  recherches: number;
  minuteries: number;
  chemins: number;
  transferts: number;
}

/**
 * Le budget de chaque brique dans un tour, en millisecondes, fixé par le client.
 * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
 * budget. Les quatre briques ensemble ont 35 ms.
 */
export const BUDGET_MS: Readonly<ParBrique> = {
  recherches: 5,
  minuteries: 5,
  chemins: 20,
  transferts: 5,
};

/** Les 15 ms restantes du tour (réseau, combats, sauvegardes) : hors projet. */
export const BUDGET_HORS_PROJET_MS = 15;

// =============================================================================
// Les échelles et leurs volumes
// =============================================================================

/** Les trois échelles du cahier des charges. */
export type Echelle = "petite" | "moyenne" | "grande";

/** Les échelles dans l'ordre, pour valider un argument de la ligne de commande. */
export const ECHELLES: readonly Echelle[] = ["petite", "moyenne", "grande"];

/**
 * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
 *
 * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
 * 5 tours » donnerait 0,2, un nombre à virgule ; avec { nombre: 1, tousLesTours: 5 }
 * le texte du cahier des charges se lit tel quel et reste exact.
 */
export interface Rythme {
  /** Combien de demandes à chaque fois, entier d'au moins 1. */
  nombre: number;
  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
  tousLesTours: number;
}

/**
 * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
 * Les générateurs les reçoivent en paramètre : aucun volume n'est écrit en dur
 * dans leur code, si bien que la même fonction sert aux trois échelles.
 */
export interface Volumes {
  /** Joueurs connectés en même temps : le nombre que le client veut connaître. */
  joueursConnectes: number;
  /** Comptes inscrits (brique 1). */
  comptes: number;
  /** Rythme des recherches de pseudo (brique 1). */
  recherches: Rythme;
  /** Minuteries en cours au tour 0 (brique 2). */
  minuteries: number;
  /** Largeur de la carte, en cases (brique 3). */
  largeurCarte: number;
  /** Hauteur de la carte, en cases (brique 3). */
  hauteurCarte: number;
  /** Rythme des demandes de chemin (brique 3). */
  chemins: Rythme;
  /** Rythme des demandes de transfert (brique 4). */
  transferts: Rythme;
  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
  objetsParCoffreMin: number;
  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
  objetsParCoffreMax: number;
}

/**
 * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
 * la grande sont un ticket du sprint 2 ; tant qu'elles manquent ici, la
 * commande unique les refuse (« prévues au sprint 2 »).
 */
export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
  petite: {
    joueursConnectes: 5_000,
    comptes: 50_000,
    recherches: { nombre: 1, tousLesTours: 5 },
    minuteries: 50_000,
    largeurCarte: 128,
    hauteurCarte: 128,
    chemins: { nombre: 20, tousLesTours: 1 },
    transferts: { nombre: 1, tousLesTours: 2 },
    objetsParCoffreMin: 10,
    objetsParCoffreMax: 50,
  },
};

// =============================================================================
// Les données : un type par fichier JSON écrit dans data/<échelle>/
// =============================================================================
//
// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
// à tour égal, l'ordre du fichier est l'ordre où la boucle des tours les traite.

// --- Brique 1 : les comptes et les recherches -------------------------------

/** Longueur minimale d'un pseudo, en caractères. */
export const PSEUDO_MIN = 3;

/** Longueur maximale d'un pseudo, en caractères. */
export const PSEUDO_MAX = 16;

/** Forme d'un pseudo : de 3 à 16 lettres sans accent, chiffres ou tirets bas. */
export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;

/**
 * Un compte : un joueur inscrit.
 *
 * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
 * des autres fichiers renvoie à ces identifiants. Les pseudos sont uniques sans
 * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
 */
export interface Compte {
  /** Identifiant, entier d'au moins 0, unique. */
  id: number;
  /** Le pseudo, de la forme FORME_PSEUDO. */
  pseudo: string;
}

/**
 * La nature d'une saisie : exacte, avec une faute de frappe, ou introuvable.
 * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
 * seulement (CLAUDE.md, pièges de la brique 1). La brique ne la voit jamais.
 */
export type NatureSaisie = "exacte" | "faute" | "introuvable";

/** Une recherche de pseudo : ce qu'un joueur a tapé pendant un tour. */
export interface RecherchePseudo {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Le texte tapé, tel quel (majuscules et fautes comprises). */
  saisie: string;
  /** Exacte, avec une faute ou introuvable. */
  nature: NatureSaisie;
  /** L'identifiant du compte que le joueur cherchait ; null si introuvable. */
  compteVise: number | null;
}

// --- Brique 2 : les minuteries ----------------------------------------------

/** La sorte d'une minuterie : à quoi elle sert dans le jeu. */
export type SorteMinuterie = "recharge" | "effet" | "reapparition" | "recolte" | "remise-a-zero";

/** Toutes les sortes, pour les tirer au hasard ou les valider. */
export const SORTES_MINUTERIE: readonly SorteMinuterie[] = [
  "recharge",
  "effet",
  "reapparition",
  "recolte",
  "remise-a-zero",
];

/** Une minuterie en cours au tour 0, avant le premier tour rejoué. */
export interface MinuterieDepart {
  /** Identifiant, entier d'au moins 0, unique parmi les minuteries en cours. */
  id: number;
  /** Identifiant du compte du joueur concerné. */
  joueur: number;
  /** À quoi elle sert : la brique ne s'en sert pas, la donnée rend le jeu lisible. */
  sorte: SorteMinuterie;
  /** Tour où elle doit se déclencher, entier d'au moins 0. */
  echeance: number;
}

/** Ce qu'un joueur fait à une minuterie : la lancer, changer son échéance, la retirer. */
export type ActionMinuterie = "armer" | "reporter" | "annuler";

/** Les trois actions, pour les tirer au hasard ou les valider. */
export const ACTIONS_MINUTERIE: readonly ActionMinuterie[] = ["armer", "reporter", "annuler"];

/** Un événement de minuterie pendant un tour. */
export interface EvenementMinuterie {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Armer, reporter ou annuler. */
  action: ActionMinuterie;
  /** Identifiant de la minuterie. */
  id: number;
  /** Identifiant du compte du joueur concerné. */
  joueur: number;
  /** Nouveau tour d'échéance pour armer et reporter ; null pour annuler. */
  echeance: number | null;
}

/** Taille de la roue de la file à seaux : 12 000 tours, soit 10 minutes. */
export const TAILLE_ROUE = 12_000;

// --- Brique 3 : la carte et les demandes de chemin ---------------------------

/**
 * La lettre de chaque terrain sur la carte.
 * La montagne est « R » (comme roc) parce que « M » est déjà le marais.
 */
export const LETTRE_TERRAIN = {
  plaine: "P",
  foret: "F",
  colline: "C",
  marais: "M",
  eau: "E",
  montagne: "R",
} as const;

/** Une lettre de terrain : P, F, C, M, E ou R. */
export type LettreTerrain = "P" | "F" | "C" | "M" | "E" | "R";

/**
 * Le coût d'un pas qui entre dans une case de ce terrain ; null : infranchissable.
 *
 * Le coût est celui de la case d'arrivée : aller de la plaine au marais coûte 8,
 * revenir coûte 1. Le réseau des cases est donc orienté. Pour savoir si un
 * caractère est une lettre de terrain, utiliser Object.hasOwn(COUT_ENTREE, c),
 * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
 */
export const COUT_ENTREE: Readonly<Record<LettreTerrain, number | null>> = {
  P: 1,
  F: 3,
  C: 5,
  M: 8,
  E: null,
  R: null,
};

/**
 * La carte : un rectangle de cases, un caractère de terrain par case.
 *
 * `lignes[y][x]` est le terrain de la case de colonne x et de ligne y. Ouvert
 * dans un éditeur, le fichier montre la carte telle quelle, une ligne par ligne.
 *
 * Partout ailleurs, une case se désigne par un seul entier, son indice :
 * `y * largeur + x`, de 0 à largeur * hauteur - 1. On retrouve x = indice % largeur
 * et y = Math.floor(indice / largeur). Une case a au plus quatre voisines (haut,
 * bas, gauche, droite) ; la carte ne boucle pas : à droite de x = largeur - 1 il
 * n'y a rien, même si l'indice + 1 existe (c'est la ligne suivante).
 */
export interface Carte {
  /** Nombre de colonnes, entier d'au moins 1. */
  largeur: number;
  /** Nombre de lignes, entier d'au moins 1. */
  hauteur: number;
  /** `hauteur` chaînes de `largeur` lettres de terrain chacune. */
  lignes: string[];
}

/** Une demande de chemin : un monstre en chasse veut rejoindre son joueur. */
export interface DemandeChemin {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Identifiant du monstre, entier d'au moins 0. */
  monstre: number;
  /** Indice de la case du monstre (le départ). */
  caseMonstre: number;
  /** Indice de la case du joueur poursuivi (l'arrivée). */
  caseJoueur: number;
}

// --- Brique 4 : les coffres et les demandes de transfert ---------------------

/** La rareté d'un objet. */
export type Rarete = "commun" | "rare" | "epique" | "legendaire";

/** Toutes les raretés, de la plus courante à la plus rare. */
export const RARETES: readonly Rarete[] = ["commun", "rare", "epique", "legendaire"];

/** La monture du joueur, qui fixe la capacité de son inventaire. */
export type Monture = "sac" | "cheval" | "mule" | "boeuf";

/** Toutes les montures, de la plus petite à la plus grande. */
export const MONTURES: readonly Monture[] = ["sac", "cheval", "mule", "boeuf"];

/**
 * La capacité de l'inventaire selon la monture, en hectogrammes (1 hg = 100 g) :
 * 50 kg avec le sac seul, 200 kg avec un cheval, 450 kg avec une mule, 1 550 kg
 * avec un bœuf de trait.
 */
export const CAPACITE_MONTURE: Readonly<Record<Monture, number>> = {
  sac: 500,
  cheval: 2_000,
  mule: 4_500,
  boeuf: 15_500,
};

/**
 * La plus grande capacité permise, en hectogrammes : celle du bœuf de trait.
 * Au-delà, la brique 4 refuse la demande : une table de programmation dynamique
 * de plusieurs milliards de cases ne doit pas pouvoir être demandée par erreur.
 */
export const CAPACITE_MAX = 15_500;

/**
 * Le plus grand poids permis pour un objet, en hectogrammes (100 tonnes).
 *
 * Pourquoi un plafond, avec VALEUR_MAX_OBJET : le glouton compare deux ratios
 * par un produit en croix (valeur de a x poids de b), et la programmation
 * dynamique additionne des valeurs. Avec ces deux bornes, tout produit en croix
 * vaut au plus 10^12 et toute somme d'un coffre au plus 2^32 objets x 10^6 :
 * tout reste un entier exact, sous 2^53. Sans elles, des valeurs proches du plus
 * grand entier sûr fausseraient l'ordre du glouton sans aucune erreur. Les
 * valeurs du jeu sont très en dessous : un légendaire de 35 kg (350 hg) vaut
 * moins de 10 000 pièces d'or.
 */
export const POIDS_MAX_OBJET = 1_000_000;

/** La plus grande valeur permise pour un objet, en pièces d'or (voir POIDS_MAX_OBJET). */
export const VALEUR_MAX_OBJET = 1_000_000;

/** Un objet rangé dans un coffre de banque. */
export interface Objet {
  /** Nom lisible (« Épée du Kraken ») ; la brique ne s'en sert pas. */
  nom: string;
  /** Poids en hectogrammes, entier de 1 à POIDS_MAX_OBJET. */
  poids: number;
  /** Rareté ; la brique ne s'en sert pas, le générateur en tire la valeur. */
  rarete: Rarete;
  /**
   * La valeur de revente dans chaque ville, en pièces d'or, entier de 0 à
   * VALEUR_MAX_OBJET : le nom de la ville donne la valeur. Elle n'est jamais
   * égale au poids.
   */
  valeurs: Record<string, number>;
}

/** Le coffre d'un joueur à la banque d'une ville. */
export interface Coffre {
  /** Identifiant, entier d'au moins 0, unique. */
  id: number;
  /** Identifiant du compte du joueur. */
  joueur: number;
  /** La ville de la banque (la ville A du transfert). */
  ville: string;
  /** Les objets rangés, peut-être aucun ; une proposition les désigne par leur indice ici. */
  objets: Objet[];
}

/** Une demande de transfert : un joueur part de la ville du coffre vers une autre. */
export interface DemandeTransfert {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Identifiant du compte du joueur. */
  joueur: number;
  /** Identifiant du coffre de départ (dans le fichier des coffres). */
  coffre: number;
  /** La ville d'arrivée B, jamais celle du coffre. */
  villeArrivee: string;
  /** La monture du joueur. */
  monture: Monture;
  /** Capacité de l'inventaire en hectogrammes : CAPACITE_MONTURE[monture]. */
  capacite: number;
}

// --- L'ensemble des données d'une échelle ------------------------------------

/**
 * Toutes les données d'une échelle, une propriété par fichier JSON.
 * La boucle des tours les reçoit ; le chargement les lit dans data/<échelle>/.
 */
export interface DonneesJeu {
  comptes: Compte[];
  recherches: RecherchePseudo[];
  minuteriesDepart: MinuterieDepart[];
  evenementsMinuterie: EvenementMinuterie[];
  carte: Carte;
  demandesChemin: DemandeChemin[];
  coffres: Coffre[];
  demandesTransfert: DemandeTransfert[];
}

/**
 * Le nom du fichier de chaque sorte de données, dans data/<échelle>/.
 * `Record<keyof DonneesJeu, string>` oblige à donner un nom de fichier pour
 * chaque propriété de DonneesJeu : en oublier une ne compile pas.
 */
export const FICHIERS: Readonly<Record<keyof DonneesJeu, string>> = {
  comptes: "comptes.json",
  recherches: "recherches.json",
  minuteriesDepart: "minuteries-depart.json",
  evenementsMinuterie: "evenements-minuterie.json",
  carte: "carte.json",
  demandesChemin: "demandes-chemin.json",
  coffres: "coffres.json",
  demandesTransfert: "demandes-transfert.json",
};

// =============================================================================
// Les signatures des briques
// =============================================================================

// --- Brique 1 : retrouver un joueur par son pseudo (issue #3) ----------------

/** Nombre maximal de propositions rendues par une recherche de pseudo. */
export const MAX_PROPOSITIONS = 10;

/** Longueur maximale d'une saisie, en caractères (`.length`) : deux fois un pseudo. */
export const LONGUEUR_MAX_SAISIE = 32;

/** Un compte proposé au joueur qui a tapé une saisie. */
export interface Proposition {
  /** Identifiant du compte. */
  id: number;
  /** Son pseudo, tel qu'il est écrit dans le compte (casse d'origine). */
  pseudo: string;
  /**
   * Distance de Levenshtein entre la saisie et le pseudo, tous deux en
   * minuscules : insérer, supprimer ou remplacer une lettre coûte 1 ; deux
   * lettres inversées coûtent 2. Toutes les approches rendent cette distance.
   */
  distance: number;
}

/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
export interface ChercheurDePseudo {
  /**
   * Cherche les comptes dont le pseudo ressemble à la saisie.
   *
   * - La casse est normalisée des deux côtés avec toLowerCase ; aucune autre
   *   transformation (les espaces comptent comme des caractères).
   * - Rend au plus MAX_PROPOSITIONS propositions, triées par distance
   *   croissante, puis par pseudo en minuscules (ordre de <), puis par
   *   identifiant croissant.
   * - Aucun seuil de distance : même une saisie introuvable reçoit les comptes
   *   les plus proches. S'il y a moins de 10 comptes, ils sont tous proposés.
   * - L'approche exacte (force brute) rend les 10 plus proches ; une approche
   *   par index peut en manquer : c'est ce que mesure le rappel.
   * - Saisie vide : aucune proposition (tableau vide).
   *
   * Erreurs :
   * - saisie qui n'est pas une chaîne : TypeError
   *   « Brique 1 : la saisie doit être une chaîne » ;
   * - saisie de plus de 32 caractères : RangeError
   *   « Brique 1 : la saisie dépasse 32 caractères ». La limite se compte sur
   *   la saisie reçue (`.length`), avant la mise en minuscules : une lettre comme
   *   « İ » devient deux unités en minuscules, si bien qu'une distance peut
   *   dépasser 32.
   *
   * @param saisie le texte tapé par le joueur
   * @returns les propositions, dans l'ordre ci-dessus
   */
  chercher(saisie: string): Proposition[];
}

/**
 * Fabrique de la brique 1 : reçoit tous les comptes une fois, hors du tour (un
 * index peut s'y construire), et rend l'objet de recherche.
 *
 * Erreurs :
 * - comptes qui n'est pas un tableau : TypeError
 *   « Brique 1 : les comptes doivent être un tableau » ;
 * - un compte mal formé : TypeError (pas un objet, id pas un nombre, pseudo pas
 *   une chaîne) ou RangeError (id pas un entier d'au moins 0, pseudo qui n'a pas
 *   la forme FORME_PSEUDO), avec un message qui commence par
 *   « Brique 1 : le compte d'indice <i> ».
 * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
 * jamais deux pseudos se confondaient, l'identifiant départagerait.
 *
 * L'approche C (pg_trgm, dans PGlite) n'a qu'une API asynchrone : elle aura sa
 * propre signature (une fabrique et un chercher qui rendent une Promise),
 * mesurée à part, hors de la boucle des tours (ticket à venir). Cette
 * signature-ci reste synchrone.
 */
export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;

// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------

/**
 * L'objet des minuteries, qui garde toutes les minuteries en cours.
 *
 * Il se souvient du dernier tour déclenché (aucun au départ). Une minuterie est
 * « en cours » de son armement jusqu'à son déclenchement ou son annulation.
 * Chaque armement reçoit un rang : 0 pour le premier, puis 1, 2... sur toute la
 * vie de l'objet. Le rang départage deux minuteries de même échéance (la
 * première armée sort la première) ; un report le garde, annuler puis réarmer
 * en donne un nouveau.
 *
 * Dans un tour, la boucle applique d'abord les événements (armer, reporter,
 * annuler), puis déclenche le tour : une minuterie armée ou reportée au tour en
 * cours se déclenche donc dans ce tour.
 *
 * Erreurs communes aux quatre opérations :
 * - id, échéance ou tour qui n'est pas un nombre : TypeError
 *   « Brique 2 : l'identifiant doit être un nombre » (ou « l'échéance », « le tour ») ;
 * - id, échéance ou tour qui n'est pas un entier d'au moins 0 : RangeError
 *   « Brique 2 : l'identifiant doit être un entier positif ou nul » (de même) ;
 * - échéance déjà passée, c'est-à-dire inférieure ou égale au dernier tour
 *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
 *
 * Ordre des vérifications : le type puis la valeur de l'identifiant, puis de
 * l'échéance ; ensuite l'état de la minuterie (armer lève « déjà en cours »,
 * reporter et annuler rendent false si elle n'est pas en cours) ; enfin
 * l'échéance déjà passée. Reporter une minuterie absente rend donc false même
 * avec une échéance passée, et armer une minuterie en cours avec une échéance
 * passée lève « déjà en cours ».
 */
export interface Minuteries {
  /**
   * Arme une minuterie : elle se déclenchera au tour `echeance`.
   * Réarmer une minuterie déjà déclenchée ou annulée est permis (nouveau rang).
   * Erreur en plus : minuterie déjà en cours, RangeError
   * « Brique 2 : la minuterie <id> est déjà en cours ».
   */
  armer(id: number, echeance: number): void;

  /**
   * Change l'échéance d'une minuterie en cours ; elle garde son rang.
   * @returns true si la minuterie était en cours ; false, sans rien changer, si
   * elle est inconnue, déjà déclenchée ou annulée.
   */
  reporter(id: number, echeance: number): boolean;

  /**
   * Retire une minuterie en cours : elle ne se déclenchera pas.
   * @returns true si la minuterie était en cours ; false, sans rien changer, si
   * elle est inconnue, déjà déclenchée ou annulée.
   */
  annuler(id: number): boolean;

  /**
   * Déclenche le tour : rend les identifiants des minuteries en cours dont
   * l'échéance est inférieure ou égale à `tour`, triés par échéance puis par
   * rang. Elles ne sont plus en cours ensuite. Un tour sans rien : tableau vide.
   * Le tour doit avancer (sauter des tours est permis : rien ne se perd).
   * Erreur en plus : tour inférieur ou égal au dernier tour déclenché,
   * RangeError « Brique 2 : le tour <t> n'avance pas ».
   */
  declencherTour(tour: number): number[];
}

/**
 * Fabrique de la brique 2 : rend un objet des minuteries vide, sans aucun tour
 * déclenché. La boucle y arme ensuite les minuteries de départ, dans l'ordre du
 * fichier, avant le tour 0 et hors chronomètre. La sorte et le joueur ne sont
 * pas donnés à la brique : ils ne changent pas l'ordre de déclenchement.
 */
export type CreerMinuteries = () => Minuteries;

// --- Brique 3 : faire poursuivre les joueurs par les monstres (issue #5) -----

/** Un chemin trouvé par la brique 3. */
export interface Chemin {
  /** Somme des coûts d'entrée des cases du chemin, la case de départ exclue. */
  cout: number;
  /**
   * Les indices des cases, du départ à l'arrivée compris ; chacune est voisine
   * de la précédente et franchissable (le départ excepté : on en sort toujours).
   * Départ égal à l'arrivée : [depart], coût 0, même si cette case est
   * infranchissable (le monstre y est déjà).
   */
  cases: number[];
}

/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
export interface ChercheurDeChemin {
  /**
   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
   *
   * Plusieurs chemins peuvent avoir le même coût : n'importe lequel convient.
   * Deux recherches de suite ne se polluent pas (même réponse, quel que soit
   * l'ordre des demandes).
   *
   * Erreurs :
   * - case qui n'est pas un nombre : TypeError « Brique 3 : une case doit être un nombre » ;
   * - case qui n'est pas un entier de 0 à largeur * hauteur - 1 : RangeError
   *   « Brique 3 : la case <c> est hors de la carte ». `-0` se lit comme la
   *   case 0 (c'est le même nombre pour JavaScript).
   *
   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
   * ou case d'arrivée infranchissable et différente du départ)
   */
  chercher(depart: number, arrivee: number): Chemin | null;
}

/**
 * Fabrique de la brique 3 : reçoit la carte une fois, hors du tour. Les
 * tableaux de travail s'allouent ici, une seule fois : aucune recherche ne
 * remet à zéro un tableau de toute la carte.
 *
 * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; largeur ou
 * hauteur qui n'est pas un nombre : TypeError ; qui n'est pas un entier d'au
 * moins 1, nombre ou longueur de lignes faux, lettre inconnue : RangeError ;
 * messages qui commencent par « Brique 3 : ».
 */
export type CreerChercheurDeChemin = (carte: Carte) => ChercheurDeChemin;

// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------

/** Le choix d'objets d'un transfert. */
export interface ChoixTransfert {
  /** Indices des objets choisis dans `coffre.objets`, en ordre croissant, sans doublon. */
  indices: number[];
  /** Somme de leurs poids, en hectogrammes ; jamais plus que la capacité. */
  poidsTotal: number;
  /** Somme de leurs valeurs dans la ville d'arrivée, en pièces d'or. */
  valeurTotale: number;
}

/**
 * La brique 4 : choisit les objets du coffre à emporter vers la ville
 * d'arrivée sans dépasser la capacité, pour la plus grande valeur de revente.
 *
 * - Un coffre vide ou une capacité nulle : aucun objet, poids 0, valeur 0.
 * - Le glouton, à ratio valeur / poids égal, prend d'abord l'objet de plus
 *   grande valeur, puis celui de plus petit indice.
 * - Seuls le poids et la valeur dans la ville d'arrivée comptent : le nom et
 *   la rareté ne sont pas lus.
 *
 * Erreurs, dans cet ordre, toutes vérifiées avant tout calcul, même avec une
 * capacité nulle (c'est l'ordre propre de la brique 4) :
 * 1. coffre qui n'est pas un objet avec un tableau `objets` : TypeError
 *    « Brique 4 : le coffre est mal formé » ;
 * 2. ville d'arrivée qui n'est pas une chaîne : TypeError
 *    « Brique 4 : la ville d'arrivée doit être une chaîne » ;
 * 3. capacité qui n'est pas un nombre : TypeError
 *    « Brique 4 : la capacité doit être un nombre » ;
 * 4. capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
 *    « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
 * 5. sur tout le coffre, un objet qui n'est pas un objet, ou dont `valeurs`
 *    n'est pas un objet : TypeError, message qui commence par
 *    « Brique 4 : l'objet d'indice <i> » ;
 * 6. un objet sans valeur propre pour la ville d'arrivée (vérifier avec
 *    Object.hasOwn) : RangeError dont le message est exactement
 *    `Brique 4 : ville inconnue « ${villeArrivee} »` ; un coffre vide n'a pas
 *    d'objet pour le dire, il rend donc un choix vide ;
 * 7. un poids qui n'est pas un entier de 1 à POIDS_MAX_OBJET, ou une valeur
 *    dans la ville d'arrivée qui n'est pas un entier de 0 à VALEUR_MAX_OBJET
 *    (les autres villes ne sont pas lues) : TypeError si ce n'est pas un nombre,
 *    RangeError sinon, message qui commence par « Brique 4 : l'objet d'indice <i> ».
 *
 * @param coffre le coffre du joueur dans la ville de départ
 * @param villeArrivee la ville où il revend
 * @param capacite la capacité de son inventaire, en hectogrammes
 */
export type ChoisirObjets = (
  coffre: Coffre,
  villeArrivee: string,
  capacite: number,
) => ChoixTransfert;

// =============================================================================
// Les pièces communes
// =============================================================================

// --- L'aléa à graine (bench/generateur/alea.ts, issue #2) --------------------

/**
 * Un flux de nombres pseudo-aléatoires à graine : la seule source d'aléa permise.
 * Même graine et même nom de flux, même suite de tirages, sur toute machine.
 * Chaque appel consomme des tirages : changer l'ordre des appels change la suite.
 *
 * On l'obtient par creerAlea(graine, flux) (bench/generateur/alea.ts) : graine
 * qui n'est pas un nombre ou flux qui n'est pas une chaîne, TypeError ; graine
 * qui n'est pas un entier de 0 à 2^32 - 1 ou flux vide, RangeError. Toutes les
 * erreurs de l'aléa commencent par « Aléa : ».
 */
export interface Alea {
  /** Un réel dans [0, 1). Consomme un tirage. */
  reel(): number;
  /**
   * Un entier de min à max, bornes comprises. Consomme un tirage. Borne qui
   * n'est pas un nombre : TypeError ; borne non entière, min > max ou plus de
   * 2^32 valeurs possibles (un tirage n'a que 2^32 résultats) : RangeError.
   */
  entier(min: number, max: number): number;
  /**
   * Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage.
   * Pas un nombre : TypeError ; hors de [0, 1] (NaN compris) : RangeError.
   */
  chance(probabilite: number): boolean;
  /**
   * Un élément de la liste, chacun avec la même chance. Consomme un tirage.
   * Pas un tableau : TypeError ; liste vide : RangeError.
   */
  choisir<T>(liste: readonly T[]): T;
  /**
   * Une copie mélangée de la liste ; la liste reçue n'est pas modifiée.
   * Pas un tableau : TypeError.
   */
  melanger<T>(liste: readonly T[]): T[];
  /**
   * Une valeur tirée selon son poids : choisirPondere(RARETES, [60, 28, 10, 2])
   * rend « commun » 60 fois sur 100. Un poids par valeur, nombre fini d'au moins
   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Pas un
   * tableau ou poids qui n'est pas un nombre : TypeError ; longueurs
   * différentes, poids négatif ou infini (NaN compris), somme nulle : RangeError.
   * Consomme un tirage.
   */
  choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T;
}

// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
//
// Chaque module reçoit son propre flux d'aléa (creerAlea(graine, "brique1")...)
// et les volumes de l'échelle, et rend les objets à écrire. Il n'écrit aucun
// fichier lui-même : bench/generer.ts écrit chaque tableau dans FICHIERS[...].
// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
// présents dès la petite échelle.
//
// Ses erreurs suivent la règle commune, avec un message qui commence par
// « Générateur brique N : ». L'aléa se vérifie avant les volumes.

/** Ce que rend le générateur de la brique 1. */
export interface DonneesBrique1 {
  comptes: Compte[];
  recherches: RecherchePseudo[];
}

/** Générateur de la brique 1 (issue #7) : les comptes et les recherches. */
export type GenererBrique1 = (alea: Alea, volumes: Volumes) => DonneesBrique1;

/** Ce que rend le générateur de la brique 2. */
export interface DonneesBrique2 {
  minuteriesDepart: MinuterieDepart[];
  evenementsMinuterie: EvenementMinuterie[];
}

/**
 * Générateur de la brique 2 (issue #7) : les minuteries de départ et leurs
 * événements. Les événements respectent le contrat de la brique 2 : on n'arme
 * pas une minuterie en cours, on ne donne pas d'échéance déjà passée.
 */
export type GenererBrique2 = (alea: Alea, volumes: Volumes) => DonneesBrique2;

/** Ce que rend le générateur de la brique 3. */
export interface DonneesBrique3 {
  carte: Carte;
  demandesChemin: DemandeChemin[];
}

/** Générateur de la brique 3 (issue #8) : la carte et les demandes de chemin. */
export type GenererBrique3 = (alea: Alea, volumes: Volumes) => DonneesBrique3;

/** Ce que rend le générateur de la brique 4. */
export interface DonneesBrique4 {
  coffres: Coffre[];
  demandesTransfert: DemandeTransfert[];
}

/** Générateur de la brique 4 (issue #9) : les coffres et les demandes de transfert. */
export type GenererBrique4 = (alea: Alea, volumes: Volumes) => DonneesBrique4;

// --- Le harness (bench/harness.ts, issue #10) --------------------------------

/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
export interface OptionsMesure {
  /** Appels non mesurés avant la mesure, entier d'au moins 0 : le moteur compile le code. */
  echauffement: number;
  /** Appels mesurés, entier d'au moins 1. */
  repetitions: number;
}

/** Le résultat d'une mesure. */
export interface ResultatMesure {
  /** Le nom donné à la mesure (il finit dans le CSV). */
  nom: string;
  /** La durée de chaque répétition, en millisecondes, dans l'ordre. */
  dureesMs: number[];
  /** La médiane des durées. */
  medianeMs: number;
  /** Le 95e centile des durées. */
  centile95Ms: number;
  /** La somme de contrôle rendue par la fonction mesurée. */
  controle: number;
}

/**
 * Mesure une fonction : `echauffement` appels non chronométrés, puis
 * `repetitions` appels chronométrés un par un, avec un passage du ramasse-miettes
 * avant chacun quand Node est lancé avec --expose-gc (sinon le harness le dit).
 *
 * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
 * pour que le moteur ne puisse pas supprimer un calcul dont personne ne lit le
 * résultat. Elle doit rendre la même somme à chaque appel, échauffement
 * compris, sinon le harness lève une Error
 * « Harness : <nom> ne rend pas la même somme de contrôle ».
 *
 * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
 * échauffement ou répétitions hors de leurs bornes : RangeError ; somme de
 * contrôle qui n'est pas un nombre : TypeError ; somme NaN : RangeError ;
 * messages qui commencent par « Harness : ».
 */
export type Mesurer = (
  nom: string,
  fonction: () => number,
  options: OptionsMesure,
) => ResultatMesure;

/**
 * Une statistique d'une série de durées : la médiane ou le 95e centile.
 *
 * - Médiane : la valeur du milieu de la série triée ; pour un nombre pair de
 *   valeurs, la moyenne des deux du milieu.
 * - 95e centile, par la méthode du rang le plus proche : la valeur de rang
 *   Math.ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1
 *   (n = 1 : la valeur ; n = 20 : la 19e ; n = 400 : la 380e). C'est exactement
 *   « 95 tours sur 100 » : au moins 95 % des valeurs sont inférieures ou égales
 *   au 95e centile, donc le critère est tenu si et seulement s'il reste sous le
 *   budget.
 *
 * La série reçue n'est pas modifiée (on trie une copie).
 * Erreurs : pas un tableau, TypeError ; série vide, ou élément qui n'est pas un
 * nombre fini quel que soit son type ("3", null, NaN), RangeError : c'est une
 * exception à la règle commune, voulue telle quelle ; messages qui commencent
 * par « Harness : ».
 * Complexité : O(n log n), le tri.
 */
export type Statistique = (valeurs: readonly number[]) => number;

/** Une cellule de CSV : un texte ou un nombre. */
export type CelluleCsv = string | number;

/**
 * Écrit un CSV dans un dossier donné et rend le chemin du fichier écrit.
 *
 * Format : séparateur « ; », première ligne l'en-tête, une ligne par mesure,
 * fin de ligne « \n », y compris après la dernière. Un nombre entier s'écrit tel
 * quel, un nombre à virgule avec trois décimales (toFixed(3)). Le dossier est
 * créé s'il manque ; un fichier du même nom est remplacé.
 *
 * Erreurs : nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/
 * ou qui contient « .. » (pas de « / », a..b.csv est refusé, finit par .csv),
 * RangeError ; cellule qui n'est ni un texte ni un nombre, TypeError ; ligne qui n'a pas
 * autant de cellules que l'en-tête, cellule qui contient « ; » ou un retour à la
 * ligne, nombre qui n'est pas fini, RangeError ; messages qui commencent par
 * « Harness : ».
 *
 * @param dossier le dossier où écrire (bench/resultats/ en vrai, un dossier
 * temporaire en test)
 * @param nomFichier le nom du fichier, horodaté par l'appelant s'il le veut
 * @param entete les noms des colonnes
 * @param lignes les lignes, chacune avec autant de cellules que l'en-tête
 * @returns le chemin du fichier écrit
 */
export type EcrireCsv = (
  dossier: string,
  nomFichier: string,
  entete: string[],
  lignes: CelluleCsv[][],
) => string;

// --- La boucle des tours (src/serveur/index.ts, issue #11) -------------------

/**
 * Les quatre briques, passées en paramètre à la boucle des tours.
 * Pourquoi en paramètre : on peut lui donner de fausses briques en test, et
 * plus tard une autre approche (A, B ou C) sans toucher à la boucle.
 */
export interface Briques {
  creerChercheurDePseudo: CreerChercheurDePseudo;
  creerMinuteries: CreerMinuteries;
  creerChercheurDeChemin: CreerChercheurDeChemin;
  choisirObjets: ChoisirObjets;
}

/** Comment rejouer : combien de tours, avec quelle horloge. */
export interface OptionsRejeu {
  /**
   * Nombre de tours à rejouer, entier d'au moins 1 : NOMBRE_TOURS en vrai, moins
   * en test. Les tours vont de 0 à tours - 1 ; les données des tours suivants
   * sont ignorées.
   */
  tours: number;
  /**
   * L'horloge, en millisecondes, facultative : performance.now par défaut ; une
   * fausse horloge en test pour connaître les durées à l'avance.
   */
  horloge?: () => number;
}

/** Le bilan d'un tour rejoué. */
export interface BilanTour {
  /** Numéro du tour. */
  tour: number;
  /** Le temps passé dans chaque brique pendant ce tour, en millisecondes. */
  dureesMs: ParBrique;
  /**
   * Une somme de contrôle par brique, un entier de 0 à 2^32 - 1 : elle lit
   * chaque résultat (le moteur ne peut pas sauter le calcul) et se compare d'un
   * lancement à l'autre.
   *
   * La formule : on part de 0 et, pour chaque valeur entière x lue dans l'ordre,
   * somme = (Math.imul(somme + 1, 31) + x) >>> 0. Multiplier par 31 avant
   * d'ajouter rend la somme sensible à l'ordre ; le « + 1 » fait que chaque
   * valeur lue la change, même 0 (sans lui, [0, 5] et [5] se confondraient, et
   * un seul résultat nul ressemblerait à un tour sans travail) ; >>> 0 la garde
   * sur 32 bits, exacte. Exemples à refaire à la main : [] donne 0, [0] donne
   * 31, [5] donne 36, [0, 5] donne 997, [-1] donne 30.
   * Les valeurs lues ne dépendent que de ce que toutes les approches exactes
   * rendent à l'identique :
   * - recherches : l'identifiant de chaque proposition, dans l'ordre rendu ;
   * - minuteries : chaque identifiant déclenché, dans l'ordre rendu ;
   * - chemins : le coût de chaque chemin (pas ses cases), -1 si inatteignable ;
   * - transferts : la valeur totale de chaque choix (pas ses indices).
   * Un tour sans travail pour une brique garde 0.
   */
  controles: ParBrique;
}

/**
 * Rejoue les tours et chronomètre chaque brique à part.
 *
 * Avant le tour 0, hors chronomètre : construire le chercheur de pseudo avec
 * les comptes, l'objet des minuteries (puis y armer les minuteries de départ,
 * dans l'ordre du fichier) et le chercheur de chemin avec la carte.
 * Puis, pour chaque tour t, dans cet ordre, chaque étape chronométrée à part :
 * 1. recherches : chercher chaque saisie du tour t ;
 * 2. minuteries : appliquer les événements du tour t dans l'ordre du fichier,
 *    puis declencherTour(t) ;
 * 3. chemins : chercher chaque demande du tour t ;
 * 4. transferts : choisirObjets(coffre désigné, villeArrivee, capacite) pour
 *    chaque demande du tour t.
 *
 * Erreurs, messages qui commencent par « Boucle des tours : » :
 * - options mal formées : TypeError ou RangeError, avant d'appeler aucune brique ;
 * - demande de transfert vers un coffre inconnu : erreur dès la préparation,
 *   avant le tour 0 ;
 * - une brique qui lève une erreur : erreur enveloppée qui dit le tour et la
 *   brique, l'erreur d'origine dans `cause`.
 *
 * @returns un bilan par tour, du tour 0 au dernier
 */
export type RejouerTours = (
  donnees: DonneesJeu,
  briques: Briques,
  options: OptionsRejeu,
) => BilanTour[];

/**
 * Lit les fichiers FICHIERS d'un dossier data/<échelle>/ et vérifie leur forme.
 * Erreurs, messages qui commencent par « Données : » et nomment le fichier :
 * fichier absent ou JSON illisible, Error ; contenu mal formé, TypeError ou
 * RangeError selon la règle commune, avec l'indice de l'élément fautif.
 */
export type ChargerDonnees = (dossier: string) => DonneesJeu;
