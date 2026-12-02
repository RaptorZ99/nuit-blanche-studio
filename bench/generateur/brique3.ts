// Générateur de la brique 3 : la carte et les demandes de chemin. Responsable : Alexandre Duro.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique3")) et les volumes de
// l'échelle, et rend la carte et les demandes ; bench/generer.ts les écrit dans
// data/<échelle>/. Voir GenererBrique3 dans src/contrat.ts.
//
// Les étapes, dans l'ordre où les tirages sont faits :
// 1. un relief : un bruit de valeur à deux niveaux (grandes régions + détails) ;
// 2. les terrains : on coupe le relief aux quantiles, du plus bas au plus haut :
//    eau, marais, plaine, forêt, colline, montagne ;
// 3. les îles : de petits carrés de plaine entourés d'un anneau d'eau, posés à
//    des endroits connus (aucun tirage) ;
// 4. le motif du détour : une ligne droite de marais doublée d'un détour de
//    plaine, à un endroit connu (aucun tirage) ;
// 5. les demandes : d'abord les trois cas limites, puis les demandes ordinaires.
//
// Le générateur ne calcule aucun chemin : il sait où sont ses îles et son
// motif parce qu'il les a posés lui-même.

import type {
  Alea,
  Carte,
  DemandeChemin,
  DonneesBrique3,
  GenererBrique3,
  LettreTerrain,
  Volumes,
} from "../../src/contrat.ts";
import { COUT_ENTREE, LETTRE_TERRAIN, NOMBRE_TOURS } from "../../src/contrat.ts";

// =============================================================================
// Les paramètres (le cadrage ne les fixe pas tous : d'où vient chacun)
// =============================================================================

/**
 * Les terrains, du plus bas au plus haut du relief, et leur part de la carte
 * en pourcentage (la somme fait 100).
 *
 * D'où viennent les parts : le README dit « environ un tiers de cases
 * infranchissables » ; eau (20) + montagne (13) = 33 %. Le marais est la bande
 * juste au-dessus de l'eau, donc « au bord de l'eau » ; 8 % le garde fin (sur le
 * bruit du prototype, une bande de 8 % reste à 2 pas de l'eau dans 71 à 81 % des
 * cas). Plaine, forêt et colline se partagent le reste, la plaine en premier :
 * c'est le terrain le plus courant d'une carte de jeu. Ces parts sont un choix
 * de l'équipe, pas du cahier des charges.
 */
const BANDES: readonly { lettre: LettreTerrain; pourcent: number }[] = [
  { lettre: LETTRE_TERRAIN.eau, pourcent: 20 },
  { lettre: LETTRE_TERRAIN.marais, pourcent: 8 },
  { lettre: LETTRE_TERRAIN.plaine, pourcent: 27 },
  { lettre: LETTRE_TERRAIN.foret, pourcent: 20 },
  { lettre: LETTRE_TERRAIN.colline, pourcent: 12 },
  { lettre: LETTRE_TERRAIN.montagne, pourcent: 13 },
];

/** Échelle du bruit des grandes régions, en cases (prototype sonde3-carte.ts : 32). */
const ECHELLE_GROSSE = 32;

/** Poids des grandes régions, en dixièmes (prototype : 0,7). */
const POIDS_GROSSE = 7;

/** Échelle du bruit des détails, en cases (prototype : 8). */
const ECHELLE_FINE = 8;

/** Poids des détails, en dixièmes (prototype : 0,3). */
const POIDS_FINE = 3;

/**
 * Plus grande valeur d'un point de la grille du bruit. Le prototype tirait des
 * réels dans [0, 1) ; on tire des entiers de 0 à 65 535 pour que tout le calcul
 * du relief reste en entiers, exact sur toutes les machines.
 */
const VALEUR_MAX_GRILLE = 65_535;

/** Distance de Manhattan monstre-joueur, exclue : « moins de 30 cases » (README). */
const DISTANCE_MAX_EXCLUE = 30;

/**
 * Nombre d'essais pour tirer une case avant d'abandonner. Un essai réussit
 * environ une fois sur trois (deux tiers de cases franchissables, et la case
 * du joueur peut sortir de la carte) : 1 000 échecs de suite n'arrivent pas sur
 * une vraie carte, mais la boucle ne peut pas tourner sans fin.
 */
const ESSAIS_MAX = 1_000;

/** Côté du carré de plaine d'une île, en cases. L'anneau d'eau fait une case de large. */
const COTE_ILE = 3;

/**
 * Les centres des îles, en quarts de la carte : [1, 1] veut dire au quart de
 * la largeur et au quart de la hauteur. Trois îles : « quelques îles » (README),
 * loin les unes des autres et loin du motif du détour.
 */
const ILES_EN_QUARTS: readonly (readonly [number, number])[] = [
  [1, 1],
  [3, 1],
  [1, 3],
];

/** Le centre du motif du détour, en quarts de la carte : en bas à droite, seul. */
const MOTIF_EN_QUARTS: readonly [number, number] = [3, 3];

/** Nombre de cases de marais en ligne droite dans le motif du détour. */
const MARAIS_DU_MOTIF = 3;

/**
 * Plus petit côté de carte accepté. En dessous, les îles et le motif ne
 * tiennent pas sans se toucher ou toucher le bord : à 16 cases, les quarts sont
 * en 4 et 12, chaque île occupe 5 x 5 cases et le motif 5 x 2.
 */
const COTE_MIN = 16;

/** Nombre de cas limites posés en tête des demandes (île, même case, détour). */
const NOMBRE_CAS_LIMITES = 3;

/** Préfixe des messages d'erreur (contrat : le nom de la pièce d'abord). */
const PIECE = "Générateur brique 3 : ";

// =============================================================================
// La validation des arguments
// =============================================================================

/** Ce qu'on garde des volumes, une fois vérifiés. */
interface Parametres {
  largeur: number;
  hauteur: number;
  nombre: number;
  tousLesTours: number;
}

/**
 * Vérifie qu'un champ est un entier d'au moins `min`.
 *
 * @param valeur le champ reçu, de type inconnu (les volumes peuvent venir d'un JSON)
 * @param nom son nom, pour le message
 * @param min la plus petite valeur permise
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas un
 * entier ou s'il est plus petit que min (NaN et Infinity compris)
 */
function verifierEntier(valeur: unknown, nom: string, min: number): number {
  if (typeof valeur !== "number") throw new TypeError(`${PIECE}${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(`${PIECE}${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
  }
  return valeur;
}

/**
 * Vérifie les arguments à la frontière, dans l'ordre des paramètres (contrat) :
 * l'aléa, puis les dimensions de la carte, puis le rythme des demandes.
 *
 * Pourquoi un côté minimal : les cas limites sont posés à des endroits fixés
 * en quarts de la carte ; sur une carte de quelques cases, ils se
 * chevaucheraient ou sortiraient de la carte. On refuse plutôt que de rendre
 * des données sans leurs cas limites.
 *
 * @returns les dimensions et le rythme, vérifiés
 * @throws TypeError pour un mauvais type ; RangeError pour une valeur interdite
 * Complexité : O(1).
 */
function verifierArguments(alea: unknown, volumes: unknown): Parametres {
  if (typeof alea !== "object" || alea === null) {
    throw new TypeError(`${PIECE}l'aléa doit être un objet`);
  }
  if (typeof (alea as Alea).entier !== "function") {
    throw new TypeError(`${PIECE}l'aléa doit avoir une méthode entier`);
  }
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError(`${PIECE}les volumes doivent être un objet`);
  }
  const v = volumes as Volumes;
  const largeur = verifierEntier(v.largeurCarte, "la largeur de la carte", COTE_MIN);
  const hauteur = verifierEntier(v.hauteurCarte, "la hauteur de la carte", COTE_MIN);
  const chemins: unknown = v.chemins;
  if (typeof chemins !== "object" || chemins === null) {
    throw new TypeError(`${PIECE}le rythme des chemins doit être un objet`);
  }
  const rythme = chemins as Volumes["chemins"];
  const nombre = verifierEntier(rythme.nombre, "le nombre de demandes de chemin", 1);
  const tousLesTours = verifierEntier(rythme.tousLesTours, "le rythme des demandes de chemin", 1);
  return { largeur, hauteur, nombre, tousLesTours };
}

// =============================================================================
// Le relief : un bruit de valeur à deux niveaux
// =============================================================================

/**
 * Un bruit de valeur à une échelle : une grille de points tirés au hasard,
 * espacés de `echelle` cases, et entre les points une moyenne pondérée des
 * quatre coins (interpolation bilinéaire), comme le prototype sonde3-carte.ts.
 *
 * Pourquoi c'est un relief et pas du bruit : deux cases voisines sont
 * entourées des mêmes quatre points de grille, avec des poids presque égaux ;
 * leurs hauteurs sont donc proches. Les terrains forment des régions.
 *
 * Pourquoi tout en entiers : la case (x, y) est à fx = x mod echelle cases du
 * coin gauche ; au lieu de diviser par l'échelle, on garde les poids entiers
 * (echelle - fx) et fx. Le résultat vaut echelle² fois la moyenne, sans aucune
 * virgule : il est le même sur toutes les machines. Le plus grand résultat est
 * VALEUR_MAX_GRILLE x echelle², loin de la limite des entiers exacts (2^53).
 *
 * @param alea le flux d'aléa ; on tire les points ligne par ligne, toujours dans cet ordre
 * @param largeur nombre de colonnes de la carte
 * @param hauteur nombre de lignes de la carte
 * @param echelle écart entre deux points de la grille, en cases
 * @returns la hauteur de chaque case, rangée à l'indice y * largeur + x, de 0 à VALEUR_MAX_GRILLE x echelle²
 * Complexité : O(largeur x hauteur) ; (largeur / echelle + 2) x (hauteur / echelle + 2) tirages.
 */
function bruitDeValeur(alea: Alea, largeur: number, hauteur: number, echelle: number): number[] {
  // Assez de points pour que la case la plus à droite ait encore un coin à sa droite.
  const pointsX = Math.floor((largeur - 1) / echelle) + 2;
  const pointsY = Math.floor((hauteur - 1) / echelle) + 2;
  const grille: number[] = [];
  for (let i = 0; i < pointsX * pointsY; i++) grille.push(alea.entier(0, VALEUR_MAX_GRILLE));

  const hauteurs: number[] = [];
  for (let y = 0; y < hauteur; y++) {
    const gy = Math.floor(y / echelle);
    const fy = y - gy * echelle;
    for (let x = 0; x < largeur; x++) {
      const gx = Math.floor(x / echelle);
      const fx = x - gx * echelle;
      // Les quatre coins : en haut à gauche, en haut à droite, en bas à gauche, en bas à droite.
      const a = grille[gy * pointsX + gx] as number;
      const b = grille[gy * pointsX + gx + 1] as number;
      const c = grille[(gy + 1) * pointsX + gx] as number;
      const d = grille[(gy + 1) * pointsX + gx + 1] as number;
      hauteurs.push(
        a * (echelle - fx) * (echelle - fy) +
          b * fx * (echelle - fy) +
          c * (echelle - fx) * fy +
          d * fx * fy,
      );
    }
  }
  return hauteurs;
}

/**
 * Le relief : 7 dixièmes de grandes régions (échelle 32) et 3 dixièmes de
 * détails (échelle 8), comme le prototype.
 *
 * Pourquoi deux niveaux : les grandes régions font des lacs et des massifs,
 * les détails découpent leurs bords pour que la carte ne soit pas faite de
 * grosses taches lisses.
 *
 * Les deux bruits n'ont pas la même unité (ils valent echelle² fois leur
 * moyenne) : on multiplie chacun par l'echelle² de l'autre pour les ramener à
 * la même, puis on les pondère. Plus grande valeur : 10 x 65 535 x 32² x 8²,
 * environ 4 x 10^10, toujours un entier exact.
 *
 * @returns la hauteur de chaque case, un entier, à l'indice y * largeur + x
 * Complexité : O(largeur x hauteur).
 */
function relief(alea: Alea, largeur: number, hauteur: number): number[] {
  const grosse = bruitDeValeur(alea, largeur, hauteur, ECHELLE_GROSSE);
  const fine = bruitDeValeur(alea, largeur, hauteur, ECHELLE_FINE);
  const hauteurs: number[] = [];
  for (let i = 0; i < grosse.length; i++) {
    hauteurs.push(
      POIDS_GROSSE * (grosse[i] as number) * ECHELLE_FINE * ECHELLE_FINE +
        POIDS_FINE * (fine[i] as number) * ECHELLE_GROSSE * ECHELLE_GROSSE,
    );
  }
  return hauteurs;
}

// =============================================================================
// Les terrains : la coupe aux quantiles
// =============================================================================

/**
 * Donne un terrain à chaque case en coupant le relief aux quantiles : les 20 %
 * de cases les plus basses sont de l'eau, les 8 % suivantes du marais, et
 * ainsi de suite jusqu'aux 13 % les plus hautes, la montagne.
 *
 * Pourquoi des quantiles et pas des seuils fixes : un seuil fixe (« eau sous
 * 0,36 ») donne une part qui dépend du hasard et de la taille de la carte. Le
 * prototype en est la preuve : 22 % de cases infranchissables en 128 x 128 au
 * lieu d'un tiers, et le journal de l'équipe note déjà une première carte à 1
 * à 4 %. En classant les cases de la plus basse à la plus haute, on compte
 * exactement : les parts sont justes à toutes les échelles et pour toute graine.
 *
 * Comment : on trie les numéros des cases par hauteur (on ne touche pas au
 * tableau des hauteurs). Deux cases de même hauteur sont départagées par leur
 * numéro, pour que l'ordre ne dépende pas de la façon dont le tri est écrit.
 * La bande k s'arrête au rang total x (somme des parts jusqu'à k) / 100.
 *
 * @param hauteurs la hauteur de chaque case
 * @returns la lettre de terrain de chaque case, au même indice
 * Complexité : O(n log n) pour le tri, n = nombre de cases ; O(n) en mémoire.
 */
function couperAuxQuantiles(hauteurs: readonly number[]): LettreTerrain[] {
  const total = hauteurs.length;
  const ordre: number[] = [];
  for (let i = 0; i < total; i++) ordre.push(i);
  ordre.sort((i, j) => (hauteurs[i] as number) - (hauteurs[j] as number) || i - j);

  const terrains = new Array<LettreTerrain>(total);
  let rang = 0;
  let cumul = 0;
  for (const bande of BANDES) {
    cumul += bande.pourcent;
    const fin = Math.floor((total * cumul) / 100);
    for (; rang < fin; rang++) terrains[ordre[rang] as number] = bande.lettre;
  }
  return terrains;
}

// =============================================================================
// Les cas limites posés sur la carte
// =============================================================================

/**
 * Le point de la carte situé à (qx quarts de la largeur, qy quarts de la hauteur).
 *
 * @returns l'indice de la case, y * largeur + x
 */
function caseEnQuarts(largeur: number, hauteur: number, qx: number, qy: number): number {
  return Math.floor((hauteur * qy) / 4) * largeur + Math.floor((largeur * qx) / 4);
}

/**
 * Pose les îles : pour chaque centre, un carré de plaine de COTE_ILE cases
 * entouré d'un anneau d'eau d'une case.
 *
 * Pourquoi : le README veut un joueur inatteignable. Une case de plaine de
 * l'île ne touche que la plaine de l'île ou l'eau de l'anneau ; aucun monstre
 * hors de l'île ne peut donc y entrer. On le sait par construction, sans
 * calculer de chemin ni parcourir la carte.
 *
 * On écrase ce que le relief avait mis là : c'est voulu, une île est un cas
 * limite fabriqué exprès. Le motif déplace quelques dizaines de cases, sans
 * effet notable sur les parts de terrain.
 *
 * @param terrains les terrains, modifiés sur place
 * @returns les indices des centres des îles, dans l'ordre de ILES_EN_QUARTS
 * Complexité : O(nombre d'îles x (COTE_ILE + 2)²).
 */
function poserIles(terrains: LettreTerrain[], largeur: number, hauteur: number): number[] {
  const rayonPlaine = Math.floor(COTE_ILE / 2);
  const rayonAnneau = rayonPlaine + 1;
  const centres: number[] = [];
  for (const [qx, qy] of ILES_EN_QUARTS) {
    const centre = caseEnQuarts(largeur, hauteur, qx, qy);
    const cx = centre % largeur;
    const cy = Math.floor(centre / largeur);
    for (let dy = -rayonAnneau; dy <= rayonAnneau; dy++) {
      for (let dx = -rayonAnneau; dx <= rayonAnneau; dx++) {
        const dansLaPlaine = Math.abs(dx) <= rayonPlaine && Math.abs(dy) <= rayonPlaine;
        terrains[(cy + dy) * largeur + cx + dx] = dansLaPlaine
          ? LETTRE_TERRAIN.plaine
          : LETTRE_TERRAIN.eau;
      }
    }
    centres.push(centre);
  }
  return centres;
}

/**
 * Pose le motif du détour : sur une ligne, une case de plaine a, MARAIS_DU_MOTIF
 * cases de marais, une case de plaine b ; et sur la ligne du dessus, de la
 * plaine tout le long, de l'aplomb de a à l'aplomb de b.
 *
 *   P P P P P      <- le détour : plus long, mais 1 par pas
 *   a M M M b      <- la ligne droite : la plus courte, mais 8 par marais
 *
 * Calcul : la ligne droite fait 4 pas et coûte 8 + 8 + 8 + 1 = 25 ; le détour
 * (monter, longer, redescendre sur b) fait 6 pas et coûte 6. C'est le cas
 * limite du README : le chemin le plus court en cases n'est pas le moins
 * coûteux. Un algorithme qui compterait les pas au lieu des coûts se trompe.
 *
 * @param terrains les terrains, modifiés sur place
 * @returns les cases a (départ du monstre) et b (le joueur)
 * Complexité : O(MARAIS_DU_MOTIF).
 */
function poserMotifDetour(
  terrains: LettreTerrain[],
  largeur: number,
  hauteur: number,
): { a: number; b: number } {
  const centre = caseEnQuarts(largeur, hauteur, MOTIF_EN_QUARTS[0], MOTIF_EN_QUARTS[1]);
  const demi = Math.floor((MARAIS_DU_MOTIF + 1) / 2);
  const a = centre - demi;
  const b = a + MARAIS_DU_MOTIF + 1;
  for (let c = a; c <= b; c++) {
    terrains[c] = c === a || c === b ? LETTRE_TERRAIN.plaine : LETTRE_TERRAIN.marais;
    terrains[c - largeur] = LETTRE_TERRAIN.plaine;
  }
  return { a, b };
}

// =============================================================================
// Les demandes de chemin
// =============================================================================

/** Vrai si la case se traverse (coût non nul dans COUT_ENTREE). */
function franchissable(terrains: readonly LettreTerrain[], indice: number): boolean {
  return COUT_ENTREE[terrains[indice] as LettreTerrain] !== null;
}

/**
 * Tire une case à moins de DISTANCE_MAX_EXCLUE pas (distance de Manhattan) d'un
 * centre : un écart dx, puis un écart dy dans ce qu'il reste de pas. Elle peut
 * tomber hors de la carte : on rend alors -1 et l'appelant recommence.
 *
 * Pourquoi tirer ainsi : le prototype tirait dans un carré de 61 cases de côté,
 * jusqu'à 60 pas, alors que le README dit « moins de 30 cases ». Ici la
 * distance |dx| + |dy| est au plus 29 par construction.
 *
 * @returns l'indice de la case tirée, ou -1 si elle sort de la carte
 * Complexité : O(1) ; deux tirages, toujours.
 */
function tirerCaseProche(alea: Alea, largeur: number, hauteur: number, centre: number): number {
  const pasMax = DISTANCE_MAX_EXCLUE - 1;
  const dx = alea.entier(-pasMax, pasMax);
  const reste = pasMax - Math.abs(dx);
  const dy = alea.entier(-reste, reste);
  const x = (centre % largeur) + dx;
  const y = Math.floor(centre / largeur) + dy;
  if (x < 0 || y < 0 || x >= largeur || y >= hauteur) return -1;
  return y * largeur + x;
}

/** L'erreur levée quand ESSAIS_MAX tirages de suite ont échoué. */
function erreurEssais(quoi: string): Error {
  return new Error(
    `${PIECE}aucune case franchissable trouvée pour ${quoi} en ${ESSAIS_MAX} essais`,
  );
}

/**
 * Tire un couple ordinaire monstre-joueur : deux cases franchissables
 * différentes, à moins de 30 pas l'une de l'autre.
 *
 * Chaque essai fait toujours les mêmes trois tirages (case du monstre, dx, dy),
 * qu'il réussisse ou non : l'ordre des tirages ne dépend que de la graine.
 *
 * @returns [case du monstre, case du joueur]
 * @throws Error si ESSAIS_MAX essais échouent de suite
 * Complexité : O(1) en moyenne, O(ESSAIS_MAX) au pire.
 */
function tirerCouple(
  alea: Alea,
  terrains: readonly LettreTerrain[],
  largeur: number,
  hauteur: number,
): [number, number] {
  for (let essai = 0; essai < ESSAIS_MAX; essai++) {
    const monstre = alea.entier(0, terrains.length - 1);
    const joueur = tirerCaseProche(alea, largeur, hauteur, monstre);
    if (joueur === -1 || joueur === monstre) continue;
    if (franchissable(terrains, monstre) && franchissable(terrains, joueur)) {
      return [monstre, joueur];
    }
  }
  throw erreurEssais("un couple monstre-joueur");
}

/**
 * Prépare les trois cas limites du README, dans un ordre fixe :
 * 1. un joueur au centre de la première île, et son monstre sur une case
 *    franchissable hors de l'île, à moins de 30 pas : il ne peut pas l'atteindre ;
 * 2. un monstre déjà sur la case de son joueur (chemin de longueur 0) ;
 * 3. le monstre en a et le joueur en b du motif du détour.
 *
 * Pour le cas 1, « hors de l'île » se lit sur la position : à plus de
 * rayonAnneau cases du centre en x ou en y, on est hors du carré de l'île et
 * de son anneau. Aucun chemin n'est calculé.
 *
 * Ces demandes sortent des fourchettes ordinaires (distance 0 pour le cas 2,
 * joueur inatteignable pour le cas 1) : c'est ce qui en fait des cas limites.
 *
 * @returns trois couples [case du monstre, case du joueur]
 * @throws Error si aucun monstre n'est trouvé près de l'île en ESSAIS_MAX essais
 * Complexité : O(1) en moyenne.
 */
function preparerCasLimites(
  alea: Alea,
  terrains: readonly LettreTerrain[],
  largeur: number,
  hauteur: number,
  iles: readonly number[],
  motif: { a: number; b: number },
): [number, number][] {
  const rayonAnneau = Math.floor(COTE_ILE / 2) + 1;
  const joueurIle = iles[0] as number;
  let monstreIle = -1;
  for (let essai = 0; essai < ESSAIS_MAX && monstreIle === -1; essai++) {
    const c = tirerCaseProche(alea, largeur, hauteur, joueurIle);
    if (c === -1 || !franchissable(terrains, c)) continue;
    const horsX = Math.abs((c % largeur) - (joueurIle % largeur)) > rayonAnneau;
    const horsY = Math.abs(Math.floor(c / largeur) - Math.floor(joueurIle / largeur)) > rayonAnneau;
    if (horsX || horsY) monstreIle = c;
  }
  if (monstreIle === -1) throw erreurEssais("le monstre du joueur sur l'île");

  const [surPlace] = tirerCouple(alea, terrains, largeur, hauteur);
  return [
    [monstreIle, joueurIle],
    [surPlace, surPlace],
    [motif.a, motif.b],
  ];
}

/**
 * Écrit les demandes de chemin, triées par tour : `nombre` demandes à chaque
 * tour multiple de `tousLesTours`, de 0 à NOMBRE_TOURS - 1. À la petite
 * échelle : 20 demandes à chacun des 400 tours, 8 000 en tout.
 *
 * Les trois premières demandes (tour 0 à la petite échelle) sont les cas
 * limites, à un endroit connu ; les autres sont des couples ordinaires.
 * Chaque demande a son propre monstre : l'identifiant est son numéro dans la
 * liste (un monstre par demande, le plus simple qui respecte le contrat).
 *
 * @returns les demandes, dans l'ordre où la boucle des tours les traite
 * @throws RangeError s'il y a moins de demandes que de cas limites
 * Complexité : O(nombre de demandes).
 */
function ecrireDemandes(
  alea: Alea,
  terrains: readonly LettreTerrain[],
  p: Parametres,
  iles: readonly number[],
  motif: { a: number; b: number },
): DemandeChemin[] {
  const toursAvecDemandes = Math.floor((NOMBRE_TOURS - 1) / p.tousLesTours) + 1;
  if (toursAvecDemandes * p.nombre < NOMBRE_CAS_LIMITES) {
    throw new RangeError(
      `${PIECE}il faut au moins ${NOMBRE_CAS_LIMITES} demandes de chemin pour poser les cas limites (reçu ${toursAvecDemandes * p.nombre})`,
    );
  }
  const casLimites = preparerCasLimites(alea, terrains, p.largeur, p.hauteur, iles, motif);
  const demandes: DemandeChemin[] = [];
  for (let tour = 0; tour < NOMBRE_TOURS; tour += p.tousLesTours) {
    for (let k = 0; k < p.nombre; k++) {
      const numero = demandes.length;
      const [caseMonstre, caseJoueur] =
        casLimites[numero] ?? tirerCouple(alea, terrains, p.largeur, p.hauteur);
      demandes.push({ tour, monstre: numero, caseMonstre, caseJoueur });
    }
  }
  return demandes;
}

// =============================================================================
// L'entrée du module
// =============================================================================

/**
 * Produit la carte et les demandes de chemin d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique3") et des volumes de l'échelle.
 *
 * Ordre des tirages, toujours le même : la grille du bruit à l'échelle 32, puis
 * celle de l'échelle 8, puis le monstre du joueur sur l'île, le monstre déjà
 * sur place, et enfin les demandes ordinaires une par une. Même graine, même
 * JSON, à l'octet près ; ni horloge, ni tirage sans graine, ni nombre à virgule rendu.
 *
 * @param alea le flux d'aléa de la brique 3
 * @param volumes les volumes de l'échelle (largeurCarte, hauteurCarte, chemins) ; non modifiés
 * @returns la carte (une chaîne par ligne) et les demandes triées par tour
 * @throws TypeError pour un argument du mauvais type ; RangeError pour une
 * valeur interdite (dimension non entière ou sous 16, rythme non entier ou nul)
 * Complexité : O(n log n), n = nombre de cases (le tri de la coupe aux
 * quantiles), plus O(nombre de demandes).
 */
export const genererBrique3: GenererBrique3 = (alea, volumes) => {
  const p = verifierArguments(alea, volumes);
  const terrains = couperAuxQuantiles(relief(alea, p.largeur, p.hauteur));
  const iles = poserIles(terrains, p.largeur, p.hauteur);
  const motif = poserMotifDetour(terrains, p.largeur, p.hauteur);
  const demandesChemin = ecrireDemandes(alea, terrains, p, iles, motif);

  const lignes: string[] = [];
  for (let y = 0; y < p.hauteur; y++) {
    lignes.push(terrains.slice(y * p.largeur, (y + 1) * p.largeur).join(""));
  }
  const carte: Carte = { largeur: p.largeur, hauteur: p.hauteur, lignes };
  const donnees: DonneesBrique3 = { carte, demandesChemin };
  return donnees;
};
