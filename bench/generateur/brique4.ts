// Générateur de la brique 4 : les coffres de banque et les demandes de transfert. Responsable : Maxime Caville.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique4")) et les volumes de
// l'échelle, et rend les coffres et les demandes ; bench/generer.ts les écrit
// dans data/<échelle>/. Il n'écrit aucun fichier, ne lit aucune horloge, et ne
// résout aucun transfert : il fabrique des données, pas la réponse de la brique.
//
// Une demande de transfert = un joueur, son coffre dans une ville, une ville
// d'arrivée différente, une monture (donc une capacité). Un coffre par demande :
// la demande numéro i désigne le coffre numéro i.
//
// Les cas limites du README sont posés exprès sur les quatre premières demandes
// (voir CAS_LIMITES plus bas). À la petite échelle (une demande tous les
// 2 tours) :
//   - tour 0, coffre 0 : le coffre vide ;
//   - tour 2, coffre 1 : l'enclume de 60 kg chez un joueur à pied (sac, 50 kg) ;
//   - tour 4, coffre 2 : l'inventaire (bœuf) qui emporte tout le coffre ;
//   - tour 6, coffre 3 : deux objets au même ratio valeur / poids.

import {
  type Alea,
  CAPACITE_MONTURE,
  type Coffre,
  type DemandeTransfert,
  type DonneesBrique4,
  type GenererBrique4,
  MONTURES,
  type Monture,
  NOMBRE_TOURS,
  type Objet,
  RARETES,
  type Rarete,
  type Volumes,
} from "../../src/contrat.ts";

// =============================================================================
// Les paramètres
// =============================================================================

/**
 * Les cinq villes de l'estuaire, aux noms inventés. Choix du jour : le cadrage
 * dit « plusieurs villes », sans nombre ni noms ; cinq suffit pour que la ville
 * d'arrivée ait quatre possibilités. L'ordre compte : c'est l'ordre des tirages
 * de valeur dans fabriquerObjet.
 */
const VILLES: readonly string[] = [
  "Port-Vasière",
  "Sablerive",
  "Brumecale",
  "Hautgrève",
  "Anse-aux-Hérons",
];

/**
 * Les parts des raretés, en pour cent, dans l'ordre de RARETES (contrat) :
 * 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires (README, « Les données »).
 */
const PARTS_RARETES: readonly number[] = [60, 28, 10, 2];

/**
 * Le coefficient de chaque rareté : la valeur d'un objet vaut à peu près son
 * poids multiplié par ce coefficient. Repris du prototype du 29 novembre
 * (sonde6-transfert.ts : 1, 3, 8, 20) ; le cadrage ne fixe pas ces nombres.
 */
const COEFFICIENT_RARETE: Readonly<Record<Rarete, number>> = {
  commun: 1,
  rare: 3,
  epique: 8,
  legendaire: 20,
};

/** Une tranche de poids : sa part en pour cent et ses bornes en hectogrammes. */
interface TranchePoids {
  part: number;
  min: number;
  max: number;
}

/**
 * Les tranches de poids, en hectogrammes (1 hg = 100 g). Reprises du prototype
 * du 29 novembre : la moitié des objets sont légers (0,1 à 2 kg), 35 % moyens
 * (2 à 9,9 kg), 15 % lourds (10 à 35 kg). Le prototype s'arrêtait à 349 hg ; on
 * va jusqu'à 350 hg, les 35 kg du README.
 */
const TRANCHES_POIDS: readonly TranchePoids[] = [
  { part: 50, min: 1, max: 20 },
  { part: 35, min: 20, max: 99 },
  { part: 15, min: 100, max: 350 },
];

/** La tranche légère : celle des cas limites qui veulent des objets légers. */
const TRANCHE_LEGERE = TRANCHES_POIDS[0] as TranchePoids;

/**
 * Le tirage à part pour chaque ville, en pour cent : la valeur dans une ville
 * vaut de 90 % à 110 % de poids x coefficient. Repris du prototype (0,9 à 1,1),
 * mais tiré en pour cent entiers : aucun nombre à virgule n'entre dans le calcul
 * avant l'arrondi final.
 */
const POURCENT_VILLE_MIN = 90;
const POURCENT_VILLE_MAX = 110;

/**
 * Les parts des montures, en pour cent, dans l'ordre de MONTURES (contrat) :
 * 30 % sac seul, 35 % cheval, 25 % mule, 10 % bœuf de trait (README).
 */
const PARTS_MONTURES: readonly number[] = [30, 35, 25, 10];

/**
 * Les noms de base des objets ; la rareté y ajoute un complément. Choix du
 * jour : le nom ne sert qu'à lire les données, la brique ne s'en sert pas.
 */
const NOMS_OBJETS: readonly string[] = [
  "Épée",
  "Bouclier",
  "Casque",
  "Hache",
  "Arc",
  "Amulette",
  "Anneau",
  "Potion",
  "Grimoire",
  "Lingot",
  "Peau de loup",
  "Filet de pêche",
];

/** Le complément de nom de chaque rareté (« Hache du Kraken »). Choix du jour. */
const COMPLEMENT_RARETE: Readonly<Record<Rarete, string>> = {
  commun: "",
  rare: " de l'estuaire",
  epique: " du Kraken",
  legendaire: " des Anciens",
};

/**
 * Le poids de l'enclume du cas limite : 600 hg, soit 60 kg (consigne du jour).
 * C'est le seul objet hors de la fourchette de 1 à 350 hg, exprès : il dépasse
 * le sac seul (500 hg), si bien que le joueur à pied ne peut jamais l'emporter.
 */
const POIDS_ENCLUME = 600;

/**
 * Où sont les cas limites : le numéro de la demande (et donc du coffre) qui
 * porte chacun. Les quatre premières, pour qu'on les trouve sans chercher.
 */
const CAS_LIMITES = {
  coffreVide: 0,
  enclume: 1,
  toutEmporter: 2,
  memeRatio: 3,
} as const;

/** Nombre de cas limites : il faut au moins autant de demandes. */
const NOMBRE_CAS_LIMITES = 4;

/**
 * Le plus petit nombre d'objets permis par coffre : 2, parce que le coffre du
 * cas « même ratio » doit contenir une paire d'objets, et le coffre de
 * l'enclume l'enclume plus au moins un objet ordinaire.
 */
const OBJETS_PAR_COFFRE_PLANCHER = 2;

// =============================================================================
// La validation des volumes reçus
// =============================================================================

/**
 * Vérifie qu'un volume est un entier d'au moins `min`, sinon lève l'erreur du
 * contrat. On le fait à l'entrée, une fois, jamais dans les boucles.
 *
 * @param valeur ce qu'on a reçu (il peut venir d'un JSON, d'où unknown)
 * @param nom son nom, pour le message
 * @param min la plus petite valeur permise
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas
 * entier (NaN compris) ou plus petit que min
 * Complexité : O(1).
 */
function verifierEntier(valeur: unknown, nom: string, min: number): asserts valeur is number {
  if (typeof valeur !== "number") {
    throw new TypeError(`Générateur brique 4 : ${nom} doit être un nombre (reçu ${typeof valeur})`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(
      `Générateur brique 4 : ${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`,
    );
  }
}

/**
 * Vérifie les arguments du générateur, dans l'ordre des paramètres : d'abord
 * l'aléa, puis les volumes dont la brique 4 se sert (comptes, rythme des
 * transferts, bornes des coffres).
 *
 * Pourquoi « au moins 4 demandes » : les quatre cas limites sont posés sur les
 * quatre premières demandes ; avec moins, l'un d'eux manquerait sans bruit.
 *
 * @param alea l'aléa reçu
 * @param volumes les volumes reçus
 * @throws TypeError si l'aléa, les volumes ou le rythme ne sont pas des objets,
 * ou si un volume n'est pas un nombre ; RangeError si un volume est hors bornes
 * Complexité : O(1).
 */
function validerArguments(alea: unknown, volumes: unknown): asserts volumes is Volumes {
  if (typeof alea !== "object" || alea === null) {
    throw new TypeError("Générateur brique 4 : l'aléa doit être un objet Alea");
  }
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError("Générateur brique 4 : les volumes doivent être un objet");
  }
  const v = volumes as Record<string, unknown>;
  verifierEntier(v.comptes, "comptes", 1);
  const transferts = v.transferts;
  if (typeof transferts !== "object" || transferts === null) {
    throw new TypeError("Générateur brique 4 : transferts doit être un objet Rythme");
  }
  const rythme = transferts as Record<string, unknown>;
  verifierEntier(rythme.nombre, "transferts.nombre", 1);
  verifierEntier(rythme.tousLesTours, "transferts.tousLesTours", 1);
  verifierEntier(v.objetsParCoffreMin, "objetsParCoffreMin", OBJETS_PAR_COFFRE_PLANCHER);
  verifierEntier(v.objetsParCoffreMax, "objetsParCoffreMax", OBJETS_PAR_COFFRE_PLANCHER);
  if (v.objetsParCoffreMin > v.objetsParCoffreMax) {
    throw new RangeError(
      `Générateur brique 4 : objetsParCoffreMin (${v.objetsParCoffreMin}) dépasse objetsParCoffreMax (${v.objetsParCoffreMax})`,
    );
  }
  const total = rythme.nombre * Math.ceil(NOMBRE_TOURS / rythme.tousLesTours);
  if (total < NOMBRE_CAS_LIMITES) {
    throw new RangeError(
      `Générateur brique 4 : ${total} demande(s) seulement, il en faut au moins ${NOMBRE_CAS_LIMITES} pour les cas limites`,
    );
  }
}

// =============================================================================
// Les objets
// =============================================================================

/**
 * Tire un poids ordinaire : d'abord la tranche (légère, moyenne, lourde) selon
 * sa part, puis un poids entier dans la tranche, chacun avec la même chance.
 *
 * @param alea le flux d'aléa ; consomme deux tirages
 * @returns un poids entier de 1 à 350 hg
 * Complexité : O(1).
 */
function tirerPoids(alea: Alea): number {
  const parts = TRANCHES_POIDS.map((tranche) => tranche.part);
  const tranche = alea.choisirPondere(TRANCHES_POIDS, parts);
  return alea.entier(tranche.min, tranche.max);
}

/**
 * Écarte une valeur égale au poids (règle R9 du cahier des charges).
 *
 * Pourquoi : un commun (coefficient 1) de 5 hg tiré à 98 % vaut 4,9, arrondi
 * à 5 : sa valeur retombe sur son poids. Or le cadrage veut que la valeur ne
 * soit jamais égale au poids, pour qu'une brique qui confondrait les deux
 * champs donne un résultat visiblement faux.
 *
 * Comment, de la façon la plus simple : si la valeur égale le poids, on ajoute
 * une pièce. On ajoute plutôt qu'on retire, pour ne jamais tomber à 0 (un objet
 * de 1 hg vaudrait 0). Un écart d'une pièce ne change rien à l'ordre de
 * grandeur : un commun vaut toujours à peu près son poids.
 *
 * @param valeur la valeur arrondie, entier d'au moins 1
 * @param poids le poids de l'objet, en hectogrammes
 * @returns la valeur, ou valeur + 1 si elle égalait le poids
 * Complexité : O(1).
 */
function ecarterValeurEgalePoids(valeur: number, poids: number): number {
  return valeur === poids ? valeur + 1 : valeur;
}

/**
 * Calcule la valeur d'un objet dans une ville : poids x coefficient de rareté
 * x pourcentage de la ville / 100, arrondi à l'entier, au moins 1, puis écartée
 * du poids (R9).
 *
 * Le produit poids x coefficient x pourcentage est un entier exact (au plus
 * 600 x 20 x 110) : seule la division par 100 donne une virgule, que l'arrondi
 * efface aussitôt. Math.round donne le même résultat sur toute machine.
 *
 * @param poids en hectogrammes, entier d'au moins 1
 * @param rarete la rareté de l'objet
 * @param pourcent le tirage de la ville, entier de 90 à 110
 * @returns la valeur de revente, entier d'au moins 1, jamais égal au poids
 * Complexité : O(1).
 */
function valeurDansUneVille(poids: number, rarete: Rarete, pourcent: number): number {
  const arrondie = Math.max(1, Math.round((poids * COEFFICIENT_RARETE[rarete] * pourcent) / 100));
  return ecarterValeurEgalePoids(arrondie, poids);
}

/**
 * Fabrique un objet d'un poids donné : tire sa rareté, son nom, puis un
 * pourcentage pour chaque ville, dans l'ordre de VILLES, et en déduit sa valeur
 * dans chaque ville.
 *
 * Pourquoi le poids vient de l'appelant : les objets ordinaires le tirent avec
 * tirerPoids, mais les cas limites ont besoin d'objets légers ou d'une enclume ;
 * la même fonction sert à tous.
 *
 * @param alea le flux d'aléa ; consomme 2 + nombre de villes tirages
 * @param poids en hectogrammes, entier d'au moins 1
 * @param nomImpose un nom à la place du nom tiré (l'enclume), ou undefined
 * @param rareteImposee une rareté à la place de la rareté tirée, ou undefined
 * @returns un nouvel objet, conforme au contrat
 * Complexité : O(nombre de villes).
 */
function fabriquerObjet(
  alea: Alea,
  poids: number,
  nomImpose?: string,
  rareteImposee?: Rarete,
): Objet {
  // Les deux tirages ont toujours lieu, même quand on impose : l'ordre des
  // tirages reste le même quel que soit l'objet, ce qui le rend facile à suivre.
  const rareteTiree = alea.choisirPondere(RARETES, PARTS_RARETES);
  const nomTire = alea.choisir(NOMS_OBJETS);
  const rarete = rareteImposee ?? rareteTiree;
  const nom = nomImpose ?? nomTire + COMPLEMENT_RARETE[rarete];
  const valeurs: Record<string, number> = {};
  for (const ville of VILLES) {
    const pourcent = alea.entier(POURCENT_VILLE_MIN, POURCENT_VILLE_MAX);
    valeurs[ville] = valeurDansUneVille(poids, rarete, pourcent);
  }
  return { nom, poids, rarete, valeurs };
}

/**
 * Fabrique une liste d'objets ordinaires (poids tiré par tirerPoids).
 *
 * @param alea le flux d'aléa
 * @param nombre combien d'objets, entier d'au moins 0
 * @returns un nouveau tableau de `nombre` objets
 * Complexité : O(nombre x nombre de villes).
 */
function fabriquerObjets(alea: Alea, nombre: number): Objet[] {
  const objets: Objet[] = [];
  for (let i = 0; i < nombre; i++) objets.push(fabriquerObjet(alea, tirerPoids(alea)));
  return objets;
}

// =============================================================================
// Les coffres, ordinaires et cas limites
// =============================================================================

/**
 * Les objets d'un coffre ordinaire : un nombre tiré entre les bornes des
 * volumes, puis autant d'objets ordinaires.
 *
 * @param alea le flux d'aléa
 * @param volumes les volumes, déjà validés
 * @returns de objetsParCoffreMin à objetsParCoffreMax objets
 * Complexité : O(objets x villes).
 */
function objetsOrdinaires(alea: Alea, volumes: Volumes): Objet[] {
  const nombre = alea.entier(volumes.objetsParCoffreMin, volumes.objetsParCoffreMax);
  return fabriquerObjets(alea, nombre);
}

/**
 * Cas limite « objet plus lourd que l'inventaire » : un coffre ordinaire dont
 * le dernier objet est une enclume de 60 kg (POIDS_ENCLUME). La demande qui le
 * désigne a la monture sac (500 hg) : l'enclume ne peut jamais partir.
 * Le nombre d'objets reste dans les bornes : l'enclume prend la place d'un
 * objet ordinaire.
 *
 * @returns les objets du coffre, l'enclume en dernier
 * Complexité : O(objets x villes).
 */
function objetsAvecEnclume(alea: Alea, volumes: Volumes): Objet[] {
  const nombre = alea.entier(volumes.objetsParCoffreMin, volumes.objetsParCoffreMax);
  const objets = fabriquerObjets(alea, nombre - 1);
  objets.push(fabriquerObjet(alea, POIDS_ENCLUME, "Enclume de forgeron", "commun"));
  return objets;
}

/**
 * Cas limite « l'inventaire emporte tout le coffre » : objetsParCoffreMin
 * objets, tous de la tranche légère (au plus 20 hg). La demande qui le désigne
 * a la monture bœuf (15 500 hg). La somme des poids est donc au plus
 * objetsParCoffreMin x 20 hg, soit 200 hg à la petite échelle : tout tient, et
 * on le sait sans rien calculer, tant que objetsParCoffreMin reste sous 775.
 *
 * @returns les objets du coffre
 * Complexité : O(objets x villes).
 */
function objetsLegers(alea: Alea, volumes: Volumes): Objet[] {
  const objets: Objet[] = [];
  for (let i = 0; i < volumes.objetsParCoffreMin; i++) {
    const poids = alea.entier(TRANCHE_LEGERE.min, TRANCHE_LEGERE.max);
    objets.push(fabriquerObjet(alea, poids));
  }
  return objets;
}

/**
 * Cas limite « deux objets au même ratio » : un coffre ordinaire dont les deux
 * derniers objets sont un objet léger et son « lot de deux », de poids double
 * et de valeur double dans chaque ville. Leur ratio valeur / poids est donc le
 * même partout, dans la ville d'arrivée comprise : (2v) / (2p) = v / p.
 *
 * Le lot de deux respecte R9 sans rien ajouter : 2v = 2p seulement si v = p,
 * ce que fabriquerObjet a déjà écarté. L'objet est pris dans la tranche légère
 * pour que le double reste sous 350 hg (au plus 40 hg).
 *
 * @returns les objets du coffre, la paire en dernier
 * Complexité : O(objets x villes).
 */
function objetsAvecMemeRatio(alea: Alea, volumes: Volumes): Objet[] {
  const nombre = alea.entier(volumes.objetsParCoffreMin, volumes.objetsParCoffreMax);
  const objets = fabriquerObjets(alea, nombre - 2);
  const seul = fabriquerObjet(alea, alea.entier(TRANCHE_LEGERE.min, TRANCHE_LEGERE.max));
  const valeursDoubles: Record<string, number> = {};
  for (const ville of VILLES) valeursDoubles[ville] = 2 * (seul.valeurs[ville] as number);
  const lot: Objet = {
    nom: `Lot de deux : ${seul.nom}`,
    poids: 2 * seul.poids,
    rarete: seul.rarete,
    valeurs: valeursDoubles,
  };
  objets.push(seul, lot);
  return objets;
}

// =============================================================================
// Les demandes
// =============================================================================

/**
 * Fabrique un coffre et la demande de transfert qui le désigne.
 *
 * Ordre des tirages, toujours le même : le joueur, la ville du coffre, la ville
 * d'arrivée, la monture, puis les objets. La ville d'arrivée se tire parmi les
 * villes autres que celle du coffre : elle n'est jamais la même.
 *
 * @param alea le flux d'aléa
 * @param volumes les volumes, déjà validés
 * @param numero le numéro de la demande, qui sert aussi d'identifiant au coffre
 * @param tour le tour de la demande
 * @returns le coffre et sa demande
 * Complexité : O(objets x villes).
 */
function fabriquerDemande(
  alea: Alea,
  volumes: Volumes,
  numero: number,
  tour: number,
): { coffre: Coffre; demande: DemandeTransfert } {
  const joueur = alea.entier(0, volumes.comptes - 1);
  const ville = alea.choisir(VILLES);
  const villeArrivee = alea.choisir(VILLES.filter((autre) => autre !== ville));
  let monture: Monture = alea.choisirPondere(MONTURES, PARTS_MONTURES);
  let objets: Objet[];
  if (numero === CAS_LIMITES.coffreVide) {
    objets = [];
  } else if (numero === CAS_LIMITES.enclume) {
    monture = "sac";
    objets = objetsAvecEnclume(alea, volumes);
  } else if (numero === CAS_LIMITES.toutEmporter) {
    monture = "boeuf";
    objets = objetsLegers(alea, volumes);
  } else if (numero === CAS_LIMITES.memeRatio) {
    objets = objetsAvecMemeRatio(alea, volumes);
  } else {
    objets = objetsOrdinaires(alea, volumes);
  }
  const coffre: Coffre = { id: numero, joueur, ville, objets };
  const demande: DemandeTransfert = {
    tour,
    joueur,
    coffre: numero,
    villeArrivee,
    monture,
    capacite: CAPACITE_MONTURE[monture],
  };
  return { coffre, demande };
}

/**
 * Produit les coffres de banque et les demandes de transfert d'une échelle, à
 * partir de l'aléa creerAlea(graine, "brique4") et des volumes de l'échelle.
 *
 * On parcourt les tours de 0 à NOMBRE_TOURS - 1 par pas de
 * transferts.tousLesTours, et on fabrique transferts.nombre demandes à chaque
 * fois : les demandes sortent déjà triées par tour. La demande numéro i désigne
 * le coffre numéro i ; les quatre premières portent les cas limites.
 *
 * @param alea le flux d'aléa du générateur
 * @param volumes les volumes de l'échelle ; jamais modifiés
 * @returns les coffres et les demandes, dans le même ordre
 * @throws TypeError / RangeError si les arguments sont mal formés (validerArguments)
 * Complexité : O(demandes x objets par coffre x villes), linéaire dans la
 * taille des données produites.
 */
export const genererBrique4: GenererBrique4 = (alea, volumes): DonneesBrique4 => {
  validerArguments(alea, volumes);
  const coffres: Coffre[] = [];
  const demandesTransfert: DemandeTransfert[] = [];
  const { nombre, tousLesTours } = volumes.transferts;
  for (let tour = 0; tour < NOMBRE_TOURS; tour += tousLesTours) {
    for (let k = 0; k < nombre; k++) {
      const { coffre, demande } = fabriquerDemande(alea, volumes, coffres.length, tour);
      coffres.push(coffre);
      demandesTransfert.push(demande);
    }
  }
  return { coffres, demandesTransfert };
};
