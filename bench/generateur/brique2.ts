// Générateur de la brique 2 : les minuteries de départ et leurs événements (issue #7).
// Responsable : Louis Scarfone.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique2")) et les volumes de
// l'échelle, et rend deux tableaux : les minuteries en cours au tour 0 et les
// événements des 400 tours rejoués (armer, reporter, annuler). bench/generer.ts
// les écrit dans data/<échelle>/. Il n'écrit aucun fichier et ne lit aucune horloge.
//
// L'idée : chaque minuterie écrit sa propre histoire, l'une après l'autre. Le
// générateur ne simule pas la brique (pas de tas, pas de roue, aucune structure
// qui retrouve « la prochaine minuterie à déclencher ») : pour une minuterie
// armée au tour a avec l'échéance e, il tire directement le tour de son
// prochain report et de sa prochaine annulation. Si l'un tombe avant e, il
// l'écrit et continue ; sinon la minuterie se déclenche au tour e, et il tire
// ce qui la suit au tour e + 1 : réarmée (même identifiant) ou remplacée par une
// minuterie neuve (nouvel identifiant). Quand toutes les histoires sont
// écrites, les événements sont rangés par tour, puis par ordre de création.
//
// Les événements respectent le contrat de la brique 2 : dans un tour, les
// événements passent avant le déclenchement ; on n'arme jamais une minuterie
// encore en cours (le réarmement vient au tour qui suit le déclenchement) ;
// aucune échéance n'est déjà passée (toujours au moins le tour de l'événement).
//
// Les cas limites du README, posés exprès à des identifiants connus (leur
// histoire est écrite à la main, sans report ni annulation au hasard, pour
// qu'aucun tirage ne les défasse) :
// - minuteries 0 et 1 : deux recharges à la même échéance, le tour 20 ; elles
//   se déclenchent ensemble, la 0 avant la 1 (ordre d'armement) ;
// - minuterie 2 : une remise à zéro quotidienne, échéance 1 728 000 (24 heures),
//   bien au-delà de la roue de 12 000 tours ;
// - minuterie 3 : déclenchée au tour 30, remplacée par une neuve au tour 31,
//   puis reportée au tour 40 : c'est le seul événement volontairement « dans le
//   vide » (la brique doit répondre false) ;
// - minuterie 4 : annulée au tour 50, puis réarmée (même identifiant) au tour 60.

import {
  type Alea,
  type DonneesBrique2,
  type EvenementMinuterie,
  type GenererBrique2,
  type MinuterieDepart,
  NOMBRE_TOURS,
  SORTES_MINUTERIE,
  type SorteMinuterie,
  TOURS_PAR_SECONDE,
  type Volumes,
} from "../../src/contrat.ts";

// =============================================================================
// Les constantes
// =============================================================================

/** Le début de chaque message d'erreur (règle commune du contrat). */
const PIECE = "Générateur brique 2";

/** Une minute et une heure, en tours (20 tours par seconde). */
const MINUTE = 60 * TOURS_PAR_SECONDE;
const HEURE = 60 * MINUTE;

/**
 * La durée de chaque sorte, en tours (README, « Les données ») :
 * recharges de 2 à 30 secondes, effets de 30 secondes à 5 minutes,
 * réapparitions et récoltes de 1 à 10 minutes. Une remise à zéro quotidienne
 * dure exactement 24 heures (1 728 000 tours) : c'est elle qui dépasse la roue.
 */
const DUREES: Readonly<Record<SorteMinuterie, { min: number; max: number }>> = {
  recharge: { min: 2 * TOURS_PAR_SECONDE, max: 30 * TOURS_PAR_SECONDE },
  effet: { min: 30 * TOURS_PAR_SECONDE, max: 5 * MINUTE },
  reapparition: { min: MINUTE, max: 10 * MINUTE },
  recolte: { min: MINUTE, max: 10 * MINUTE },
  "remise-a-zero": { min: 24 * HEURE, max: 24 * HEURE },
};

/**
 * Les parts des sortes, sur 6 000, dans l'ordre de SORTES_MINUTERIE (README) :
 * la moitié de recharges (3 000), un tiers d'effets (2 000), le reste (un
 * sixième, 1 000) en réapparitions et récoltes à parts égales, moins
 * « quelques » remises à zéro. Le cadrage ne chiffre pas « quelques » : on prend
 * 10 sur 6 000 (environ 0,17 %, 83 minuteries à la petite échelle).
 */
const PARTS_SORTES = [3_000, 2_000, 495, 495, 10];

/** Part des minuteries déclenchées qui sont réarmées au tour suivant (README : 60 %). */
const CHANCE_REARMEMENT = 0.6;

/** Chance, à chaque tour, qu'une minuterie en cours soit reportée (README : 1 sur 1 000). */
const CHANCE_REPORT_PAR_TOUR = 1 / 1_000;

/** Chance, à chaque tour, qu'une minuterie en cours soit annulée (README : 1 sur 5 000). */
const CHANCE_ANNULATION_PAR_TOUR = 1 / 5_000;

/**
 * Un report donne une nouvelle échéance entre le tour suivant et 600 tours plus
 * tard (30 secondes ; prototype sonde2-minuteries.ts, repris par la consigne).
 */
const REPORT_MAX = 600;

/** Les identifiants et les tours des cas limites (voir l'en-tête). */
const ID_MEME_ECHEANCE_A = 0;
const ID_MEME_ECHEANCE_B = 1;
const ID_AU_DELA_DE_LA_ROUE = 2;
const ID_REPORT_DANS_LE_VIDE = 3;
const ID_ANNULE_PUIS_REARME = 4;
/** Il faut au moins cinq minuteries de départ pour poser les cas limites. */
const NOMBRE_CAS_LIMITES = 5;
const TOUR_MEME_ECHEANCE = 20;
const TOUR_DECLENCHEMENT_AVANT_REPORT = 30;
const TOUR_REPORT_DANS_LE_VIDE = 40;
const TOUR_ANNULATION = 50;
const TOUR_REARMEMENT_APRES_ANNULATION = 60;

// =============================================================================
// Les tirages
// =============================================================================

/**
 * Tire le nombre de tours à attendre avant qu'un événement de chance p par tour
 * arrive : 1 s'il arrive au premier tour, 2 au deuxième, etc. (loi géométrique).
 *
 * Pourquoi pas une pièce lancée à chaque tour : il faudrait 400 tirages par
 * minuterie et par sorte d'événement, 4 milliards à la grande échelle. On tire
 * la réponse en un seul coup. Le raisonnement : l'événement n'est pas encore
 * arrivé après k tours avec la chance (1 - p)^k. On tire u entre 0 et 1, et on
 * cherche le premier k tel que (1 - p)^k <= u, c'est-à-dire
 * k >= log(u) / log(1 - p). Comme u et 1 - u ont la même loi, on prend
 * u = 1 - reel(), qui n'est jamais nul (log(0) vaudrait moins l'infini).
 *
 * @param p la chance par tour, entre 0 et 1 exclus (une constante du module)
 * @returns un entier d'au moins 1 ; en moyenne 1 / p
 * Complexité : O(1), un tirage.
 */
function tirerAttente(alea: Alea, p: number): number {
  const u = 1 - alea.reel();
  return Math.floor(Math.log(u) / Math.log(1 - p)) + 1;
}

/**
 * Tire la sorte d'une minuterie selon PARTS_SORTES. Complexité : O(1), un tirage.
 */
function tirerSorte(alea: Alea): SorteMinuterie {
  return alea.choisirPondere(SORTES_MINUTERIE, PARTS_SORTES);
}

/**
 * Tire la durée d'une minuterie de cette sorte, en tours, dans DUREES.
 * Complexité : O(1), un tirage (même pour la remise à zéro, de durée fixe :
 * l'ordre des tirages ne dépend pas de la sorte).
 */
function tirerDuree(alea: Alea, sorte: SorteMinuterie): number {
  return alea.entier(DUREES[sorte].min, DUREES[sorte].max);
}

// =============================================================================
// Les minuteries de départ
// =============================================================================

/**
 * Crée les minuteries en cours au tour 0, d'identifiants 0 à volume - 1.
 *
 * Une minuterie en cours au tour 0 a déjà commencé : on tire sa durée, puis le
 * temps qu'il lui reste, entre 1 tour et toute sa durée. Les tirages, dans cet
 * ordre : sorte, durée, échéance, joueur. Les cinq premières sont ensuite
 * imposées pour poser les cas limites (voir l'en-tête), sans changer l'ordre
 * des tirages.
 *
 * @param volume le nombre de minuteries, au moins NOMBRE_CAS_LIMITES (vérifié)
 * @param comptes le nombre de comptes, au moins 1 : le joueur est l'un d'eux
 * Complexité : O(volume).
 */
function creerDepart(alea: Alea, volume: number, comptes: number): MinuterieDepart[] {
  const departs: MinuterieDepart[] = [];
  for (let id = 0; id < volume; id++) {
    const sorte = tirerSorte(alea);
    const echeance = alea.entier(1, tirerDuree(alea, sorte));
    departs.push({ id, joueur: alea.entier(0, comptes - 1), sorte, echeance });
  }
  imposer(departs, ID_MEME_ECHEANCE_A, "recharge", TOUR_MEME_ECHEANCE);
  imposer(departs, ID_MEME_ECHEANCE_B, "recharge", TOUR_MEME_ECHEANCE);
  imposer(departs, ID_AU_DELA_DE_LA_ROUE, "remise-a-zero", DUREES["remise-a-zero"].max);
  imposer(departs, ID_REPORT_DANS_LE_VIDE, "recharge", TOUR_DECLENCHEMENT_AVANT_REPORT);
  imposer(departs, ID_ANNULE_PUIS_REARME, "effet", DUREES.effet.max);
  return departs;
}

/**
 * Impose la sorte et l'échéance d'une minuterie de départ (cas limite). Les
 * valeurs imposées restent dans la fourchette de la sorte. Complexité : O(1).
 */
function imposer(
  departs: MinuterieDepart[],
  id: number,
  sorte: SorteMinuterie,
  echeance: number,
): void {
  const m = departs[id] as MinuterieDepart;
  m.sorte = sorte;
  m.echeance = echeance;
}

// =============================================================================
// Les histoires
// =============================================================================

/** Une minuterie dont on écrit l'histoire : armée au tour `arme`, échéance `echeance`. */
interface Suivie {
  id: number;
  joueur: number;
  sorte: SorteMinuterie;
  /** Tour de l'armement ou du dernier report ; -1 pour une minuterie de départ. */
  arme: number;
  echeance: number;
}

/** Ce que partagent toutes les histoires pendant la génération. */
interface Atelier {
  alea: Alea;
  comptes: number;
  /** Prochain identifiant libre pour une minuterie neuve. */
  prochainId: number;
  /** Les événements, rangés par tour : parTour[t] dans l'ordre de création. */
  parTour: EvenementMinuterie[][];
  /** Les minuteries neuves dont l'histoire reste à écrire, dans l'ordre de création. */
  aSuivre: Suivie[];
}

/**
 * Écrit un événement dans le casier de son tour.
 *
 * Pourquoi un casier par tour : à la fin, il suffit de mettre les casiers bout
 * à bout pour avoir les événements triés par tour, puis par ordre de création,
 * sans trier (O(n) au lieu de O(n log n)).
 *
 * Complexité : O(1).
 */
function ecrire(
  atelier: Atelier,
  tour: number,
  action: EvenementMinuterie["action"],
  m: Suivie,
  echeance: number | null,
): void {
  (atelier.parTour[tour] as EvenementMinuterie[]).push({
    tour,
    action,
    id: m.id,
    joueur: m.joueur,
    echeance,
  });
}

/**
 * Arme une minuterie neuve au tour donné : nouvel identifiant, joueur et sorte
 * tirés, échéance au bout d'une durée entière de sa sorte. Elle remplace une
 * minuterie déclenchée sans réarmement, ou annulée, pour que le nombre de
 * minuteries en cours reste proche du volume. Son histoire s'écrira plus tard,
 * dans l'ordre de création.
 *
 * Complexité : O(1), trois tirages (sorte, joueur, durée).
 */
function armerNeuve(atelier: Atelier, tour: number): void {
  const { alea } = atelier;
  const sorte = tirerSorte(alea);
  const joueur = alea.entier(0, atelier.comptes - 1);
  const m: Suivie = { id: atelier.prochainId++, joueur, sorte, arme: tour, echeance: 0 };
  m.echeance = tour + tirerDuree(alea, sorte);
  ecrire(atelier, tour, "armer", m, m.echeance);
  atelier.aSuivre.push(m);
}

/**
 * Ce qui suit le déclenchement de la minuterie à son échéance e : au tour
 * e + 1, elle est réarmée (60 %, même identifiant, durée de sa sorte) ou
 * remplacée par une minuterie neuve. Pas au tour e : le contrat interdit
 * d'armer une minuterie encore en cours, et dans un tour les événements passent
 * avant le déclenchement.
 *
 * @param m la minuterie, qui doit se déclencher avant le dernier tour rejoué
 * @returns true si elle est réarmée (son histoire continue), false sinon
 * Complexité : O(1).
 */
function apresDeclenchement(atelier: Atelier, m: Suivie): boolean {
  const tour = m.echeance + 1;
  if (!atelier.alea.chance(CHANCE_REARMEMENT)) {
    armerNeuve(atelier, tour);
    return false;
  }
  m.arme = tour;
  m.echeance = tour + tirerDuree(atelier.alea, m.sorte);
  ecrire(atelier, tour, "armer", m, m.echeance);
  return true;
}

/**
 * Écrit l'histoire d'une minuterie jusqu'au dernier tour rejoué.
 *
 * À chaque étape, la minuterie est en cours depuis le tour `arme` avec
 * l'échéance `echeance`. On tire le tour de son prochain report et celui de sa
 * prochaine annulation (tirerAttente) :
 * - si le premier des deux tombe au plus tard à l'échéance, et dans les tours
 *   rejoués, on l'écrit : une annulation finit l'histoire (une neuve la
 *   remplace au même tour) ; un report donne une nouvelle échéance et on
 *   recommence depuis ce tour (une chance par tour ne dépend pas du passé, on
 *   peut donc retirer les deux attentes) ;
 * - sinon elle se déclenche à son échéance ; si ce qui suit tombe encore dans
 *   les tours rejoués, on le tire (apresDeclenchement).
 * À égalité, l'annulation passe : la minuterie disparaît, il n'y a plus rien à reporter.
 *
 * Complexité : O(nombre d'événements de la minuterie), deux tirages par étape.
 */
function suivre(atelier: Atelier, m: Suivie): void {
  const { alea } = atelier;
  for (;;) {
    const report = m.arme + tirerAttente(alea, CHANCE_REPORT_PAR_TOUR);
    const annulation = m.arme + tirerAttente(alea, CHANCE_ANNULATION_PAR_TOUR);
    const prochain = Math.min(report, annulation);
    if (prochain <= m.echeance && prochain < NOMBRE_TOURS) {
      if (annulation <= report) {
        ecrire(atelier, annulation, "annuler", m, null);
        armerNeuve(atelier, annulation);
        return;
      }
      m.arme = report;
      m.echeance = report + alea.entier(1, REPORT_MAX);
      ecrire(atelier, report, "reporter", m, m.echeance);
      continue;
    }
    // Déclenchée au-delà des tours rejoués, ou au dernier : la suite n'est pas rejouée.
    if (m.echeance + 1 >= NOMBRE_TOURS) return;
    if (!apresDeclenchement(atelier, m)) return;
  }
}

/**
 * Écrit à la main l'histoire des cinq minuteries des cas limites (voir
 * l'en-tête), puis laisse le hasard reprendre là où c'est sans danger.
 *
 * Complexité : O(1) plus leurs histoires ordinaires.
 */
function poserCasLimites(atelier: Atelier, departs: readonly MinuterieDepart[]): void {
  const suivie = (id: number): Suivie => ({ ...(departs[id] as MinuterieDepart), arme: -1 });

  // 0 et 1 : rien avant le tour 20, où elles se déclenchent ensemble ; ensuite, le hasard.
  for (const id of [ID_MEME_ECHEANCE_A, ID_MEME_ECHEANCE_B]) {
    const m = suivie(id);
    if (apresDeclenchement(atelier, m)) suivre(atelier, m);
  }

  // 2 : échéance à 24 heures, rien pendant les 400 tours.

  // 3 : déclenchée au tour 30, remplacée par une neuve au tour 31, reportée au tour 40.
  const declenchee = suivie(ID_REPORT_DANS_LE_VIDE);
  armerNeuve(atelier, TOUR_DECLENCHEMENT_AVANT_REPORT + 1);
  const echeanceDansLeVide = TOUR_REPORT_DANS_LE_VIDE + atelier.alea.entier(1, REPORT_MAX);
  ecrire(atelier, TOUR_REPORT_DANS_LE_VIDE, "reporter", declenchee, echeanceDansLeVide);

  // 4 : annulée au tour 50, réarmée au tour 60 pour une durée d'effet ; ensuite, le hasard.
  const annulee = suivie(ID_ANNULE_PUIS_REARME);
  ecrire(atelier, TOUR_ANNULATION, "annuler", annulee, null);
  annulee.arme = TOUR_REARMEMENT_APRES_ANNULATION;
  annulee.echeance = annulee.arme + tirerDuree(atelier.alea, annulee.sorte);
  ecrire(atelier, annulee.arme, "armer", annulee, annulee.echeance);
  suivre(atelier, annulee);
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
 * Vérifie les volumes reçus, avant tout tirage, dans l'ordre de Volumes : il
 * faut au moins un compte (chaque minuterie appartient à un joueur) et au moins
 * cinq minuteries (les cas limites).
 *
 * @throws TypeError si les volumes ne sont pas un objet ou si un champ n'est pas
 * un nombre ; RangeError si une valeur n'est pas permise
 */
function verifierVolumes(volumes: unknown): asserts volumes is Volumes {
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError(`${PIECE} : les volumes doivent être un objet`);
  }
  const { comptes, minuteries } = volumes as Partial<Volumes>;
  verifierEntier(comptes, "le nombre de comptes", 1);
  verifierEntier(minuteries, "le nombre de minuteries", NOMBRE_CAS_LIMITES);
}

/**
 * Produit les minuteries de départ et leurs événements d'une échelle (contrat :
 * GenererBrique2).
 *
 * Les histoires s'écrivent dans un ordre fixe : les cas limites, puis les
 * autres minuteries de départ par identifiant croissant, puis les minuteries
 * neuves dans leur ordre de création (une neuve peut en créer d'autres : on
 * avance dans la liste jusqu'à son bout).
 *
 * @param alea le flux creerAlea(graine, "brique2") ; tous les tirages passent par lui
 * @param volumes les volumes de l'échelle (non modifiés)
 * @returns les minuteries de départ et les événements triés par tour, puis par création
 * @throws TypeError ou RangeError si les volumes sont mal formés
 * Complexité : O(minuteries + événements).
 */
export const genererBrique2: GenererBrique2 = (alea, volumes): DonneesBrique2 => {
  verifierVolumes(volumes);
  const minuteriesDepart = creerDepart(alea, volumes.minuteries, volumes.comptes);
  const atelier: Atelier = {
    alea,
    comptes: volumes.comptes,
    prochainId: volumes.minuteries,
    parTour: [],
    aSuivre: [],
  };
  for (let tour = 0; tour < NOMBRE_TOURS; tour++) atelier.parTour.push([]);

  poserCasLimites(atelier, minuteriesDepart);
  for (let id = NOMBRE_CAS_LIMITES; id < minuteriesDepart.length; id++) {
    suivre(atelier, { ...(minuteriesDepart[id] as MinuterieDepart), arme: -1 });
  }
  for (let i = 0; i < atelier.aSuivre.length; i++) {
    suivre(atelier, atelier.aSuivre[i] as Suivie);
  }

  const evenementsMinuterie: EvenementMinuterie[] = [];
  for (const casier of atelier.parTour) {
    for (const evenement of casier) evenementsMinuterie.push(evenement);
  }
  return { minuteriesDepart, evenementsMinuterie };
};
