// Tests du générateur de la brique 2 : les minuteries de départ et leurs événements (issue #7).
//
// Le cœur de ce fichier est le rejeu : un petit modèle naïf, écrit ici, rejoue
// toute l'histoire des 400 tours comme le fera la boucle des tours. C'est une
// simple table « identifiant vers échéance » ; à chaque tour, on applique les
// événements du tour dans l'ordre du fichier, puis on retire les minuteries
// échues (échéance inférieure ou égale au tour). Le modèle n'a rien de rapide :
// il parcourt toute la table à chaque tour (50 000 x 400 = 20 millions de pas,
// une seconde environ). Il sert à prouver que les événements respectent le
// contrat de la brique 2, et à mesurer les taux annoncés par le cadrage.
//
// Les durées, en tours (20 tours par seconde, TOURS_PAR_SECONDE) :
// - recharge : 2 à 30 s, soit 2 x 20 = 40 à 30 x 20 = 600 tours ;
// - effet : 30 s à 5 min, soit 600 à 5 x 60 x 20 = 6 000 tours ;
// - réapparition et récolte : 1 à 10 min, soit 1 200 à 12 000 tours ;
// - remise à zéro quotidienne : jusqu'à 24 h, soit 24 x 3 600 x 20 = 1 728 000 tours.
//
// La génération coûte un peu : on la fait une seule fois (donnees()), et le
// rejeu aussi (rejeu()). Tant que le module est vide, chaque test échoue sur
// « Générateur brique 2 : à implémenter (issue #7) ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique2 } from "../bench/generateur/brique2.ts";
import {
  ACTIONS_MINUTERIE,
  type DonneesBrique2,
  GRAINE,
  NOMBRE_TOURS,
  SORTES_MINUTERIE,
  type SorteMinuterie,
  TAILLE_ROUE,
  TOURS_PAR_SECONDE,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

const PETITE = VOLUMES.petite as Volumes;

/** Le début imposé des messages d'erreur du module (règle commune du contrat). */
const PREFIXE_ERREUR = /^Générateur brique 2 : /;

/** Une minute et une heure, en tours. */
const MINUTE = 60 * TOURS_PAR_SECONDE;
const HEURE = 60 * MINUTE;

/** La fourchette de durée de chaque sorte, en tours (voir l'en-tête). */
const DUREES: Record<SorteMinuterie, { min: number; max: number }> = {
  recharge: { min: 2 * TOURS_PAR_SECONDE, max: 30 * TOURS_PAR_SECONDE },
  effet: { min: 30 * TOURS_PAR_SECONDE, max: 5 * MINUTE },
  reapparition: { min: MINUTE, max: 10 * MINUTE },
  recolte: { min: MINUTE, max: 10 * MINUTE },
  "remise-a-zero": { min: 1, max: 24 * HEURE },
};

/** Durée la plus longue permise, toutes sortes confondues : 24 heures. */
const DUREE_MAX = 24 * HEURE;

/**
 * Nombre de cas limites de la brique 2 dans le README (quatre). Un cas limite a
 * le droit de sortir des fourchettes normales : les tests de fourchette tolèrent
 * donc au plus ce nombre d'exceptions.
 */
const CAS_LIMITES = 4;

let enCache: DonneesBrique2 | null = null;

/**
 * Les données de la petite échelle, générées une seule fois pour tout le fichier.
 * On ne garde le résultat qu'en cas de succès : tant que le module est vide,
 * chaque test qui l'appelle échoue sur la même erreur « à implémenter ».
 */
function donnees(): DonneesBrique2 {
  if (enCache === null) enCache = genererBrique2(creerAlea(GRAINE, "brique2"), PETITE);
  return enCache;
}

/** Ce que le rejeu a observé sur les 400 tours. */
interface Rejeu {
  /** Fautes de cohérence trouvées (armer une minuterie en cours, échéance passée...). */
  fautes: string[];
  /** Reports d'une minuterie absente : identifiant, et si elle s'était déjà déclenchée. */
  reportsDansLeVide: { id: number; dejaDeclenchee: boolean }[];
  /** Somme, sur les tours, du nombre de minuteries en cours au début du tour. */
  minuteriesTours: number;
  /** Reports et annulations de minuteries en cours. */
  reports: number;
  annulations: number;
  /** Minuteries déclenchées aux tours 0 à 398 (leur tour suivant est rejoué). */
  declencheesAvantDernier: number;
  /** Parmi elles, celles réarmées (même identifiant) au tour suivant. */
  rearmees: number;
  /** Réarmements au tour qui suit un déclenchement : sorte connue (ou non) et durée. */
  dureesRearmement: { sorte: SorteMinuterie | undefined; duree: number }[];
  /** Durées des armements d'un identifiant jamais vu (minuteries neuves). */
  dureesNeuves: number[];
  /** Armements d'un identifiant annulé auparavant. */
  rearmementsApresAnnulation: number;
  /** Nombre de minuteries en cours à la fin de chaque tour, après le déclenchement. */
  enCoursParTour: number[];
  /** Un tour au moins a-t-il déclenché deux minuteries de même échéance ? */
  memeEcheanceDeclenchee: boolean;
}

let rejeuEnCache: Rejeu | null = null;

/**
 * Rejoue toute l'histoire avec le modèle naïf et note ce qu'il voit.
 *
 * Les règles vérifiées sont celles du contrat (interface Minuteries) :
 * - armer une minuterie déjà en cours est interdit ;
 * - une échéance est passée si elle est inférieure ou égale au dernier tour
 *   déclenché, c'est-à-dire, au tour t, inférieure à t (une échéance égale à t
 *   est permise : elle se déclenche dans ce tour) ;
 * - reporter ou annuler une minuterie absente ne lève pas d'erreur mais ne fait
 *   rien : le cadrage n'en veut qu'un, le report d'une minuterie déjà déclenchée.
 *
 * Complexité : O(tours x minuteries en cours + événements).
 */
function rejeu(): Rejeu {
  if (rejeuEnCache !== null) return rejeuEnCache;
  const { minuteriesDepart, evenementsMinuterie } = donnees();
  const r: Rejeu = {
    fautes: [],
    reportsDansLeVide: [],
    minuteriesTours: 0,
    reports: 0,
    annulations: 0,
    declencheesAvantDernier: 0,
    rearmees: 0,
    dureesRearmement: [],
    dureesNeuves: [],
    rearmementsApresAnnulation: 0,
    enCoursParTour: [],
    memeEcheanceDeclenchee: false,
  };
  const enCours = new Map<number, number>();
  const sorteDe = new Map<number, SorteMinuterie>();
  const connus = new Set<number>();
  // Pour chaque identifiant sorti de la table : comment, et à quel tour.
  const sortie = new Map<number, { comment: "declenchee" | "annulee"; tour: number }>();
  for (const m of minuteriesDepart) {
    enCours.set(m.id, m.echeance);
    sorteDe.set(m.id, m.sorte);
    connus.add(m.id);
  }

  let indice = 0;
  for (let tour = 0; tour < NOMBRE_TOURS; tour++) {
    r.minuteriesTours += enCours.size;
    // 1. Les événements du tour, dans l'ordre du fichier.
    while (indice < evenementsMinuterie.length && evenementsMinuterie[indice]?.tour === tour) {
      const e = evenementsMinuterie[indice++];
      if (e === undefined) break;
      if (e.action !== "annuler" && e.echeance !== null && e.echeance < tour) {
        r.fautes.push(`tour ${tour} : ${e.action} ${e.id} à l'échéance passée ${e.echeance}`);
      }
      if (e.action === "armer") {
        if (enCours.has(e.id)) {
          r.fautes.push(`tour ${tour} : armer la minuterie ${e.id} déjà en cours`);
          continue;
        }
        const avant = sortie.get(e.id);
        const duree = (e.echeance ?? 0) - tour;
        if (avant?.comment === "annulee") r.rearmementsApresAnnulation++;
        if (avant?.comment === "declenchee" && avant.tour === tour - 1) {
          r.rearmees++;
          r.dureesRearmement.push({ sorte: sorteDe.get(e.id), duree });
        }
        if (!connus.has(e.id)) r.dureesNeuves.push(duree);
        connus.add(e.id);
        enCours.set(e.id, e.echeance ?? 0);
      } else if (e.action === "reporter") {
        if (!enCours.has(e.id)) {
          r.reportsDansLeVide.push({
            id: e.id,
            dejaDeclenchee: sortie.get(e.id)?.comment === "declenchee",
          });
          continue;
        }
        r.reports++;
        enCours.set(e.id, e.echeance ?? 0);
      } else {
        if (!enCours.has(e.id)) {
          r.fautes.push(`tour ${tour} : annuler la minuterie ${e.id} absente`);
          continue;
        }
        r.annulations++;
        enCours.delete(e.id);
        sortie.set(e.id, { comment: "annulee", tour });
      }
    }
    // 2. Le déclenchement : on retire toutes les minuteries échues.
    const echeancesVues = new Set<number>();
    let declenchees = 0;
    for (const [id, echeance] of enCours) {
      if (echeance > tour) continue;
      if (echeancesVues.has(echeance)) r.memeEcheanceDeclenchee = true;
      echeancesVues.add(echeance);
      enCours.delete(id);
      sortie.set(id, { comment: "declenchee", tour });
      declenchees++;
    }
    if (tour < NOMBRE_TOURS - 1) r.declencheesAvantDernier += declenchees;
    r.enCoursParTour.push(enCours.size);
  }
  rejeuEnCache = r;
  return r;
}

/**
 * Parcourt toutes les valeurs d'un objet JSON et rend les nombres qui ne sont
 * pas des entiers sûrs (1.5, NaN, Infinity...). Le cadrage interdit les nombres
 * à virgule dans les données.
 */
function nombresNonEntiers(valeur: unknown, trouves: number[] = []): number[] {
  if (typeof valeur === "number") {
    if (!Number.isSafeInteger(valeur)) trouves.push(valeur);
  } else if (Array.isArray(valeur)) {
    for (const v of valeur) nombresNonEntiers(v, trouves);
  } else if (typeof valeur === "object" && valeur !== null) {
    for (const v of Object.values(valeur)) nombresNonEntiers(v, trouves);
  }
  return trouves;
}

describe("Générateur brique 2 : les minuteries de départ", () => {
  test("autant de minuteries que le volume, identifiants distincts, joueurs existants", () => {
    const { minuteriesDepart } = donnees();
    assert.equal(minuteriesDepart.length, PETITE.minuteries);
    const ids = new Set<number>();
    for (const m of minuteriesDepart) {
      assert.ok(Number.isSafeInteger(m.id) && m.id >= 0, `identifiant ${m.id}`);
      assert.equal(ids.has(m.id), false, `identifiant ${m.id} en double`);
      ids.add(m.id);
      assert.ok(
        Number.isSafeInteger(m.joueur) && m.joueur >= 0 && m.joueur < PETITE.comptes,
        `joueur ${m.joueur} de la minuterie ${m.id}`,
      );
    }
  });

  // Parts annoncées : 1/2 de recharges, 1/3 d'effets, le reste (1/6) en
  // réapparitions et récoltes, moins quelques remises à zéro. Sur 50 000
  // tirages, l'écart type d'une part de 50 % vaut racine(0,5 x 0,5 / 50 000)
  // ≈ 0,22 point : la tolérance de 2 points en laisse neuf, et absorbe les
  // remises à zéro prises sur l'une ou l'autre part. « Quelques » remises à
  // zéro : au moins une, au plus 2 % du volume.
  test("les sortes du contrat, aux parts annoncées", () => {
    const { minuteriesDepart } = donnees();
    const n = minuteriesDepart.length;
    const compte: Record<SorteMinuterie, number> = {
      recharge: 0,
      effet: 0,
      reapparition: 0,
      recolte: 0,
      "remise-a-zero": 0,
    };
    for (const m of minuteriesDepart) {
      assert.ok(SORTES_MINUTERIE.includes(m.sorte), `sorte inconnue « ${m.sorte} »`);
      compte[m.sorte]++;
    }
    const proche = (valeur: number, part: number) => Math.abs(valeur / n - part) <= 0.02;
    assert.ok(proche(compte.recharge, 1 / 2), `${compte.recharge} recharges sur ${n}`);
    assert.ok(proche(compte.effet, 1 / 3), `${compte.effet} effets sur ${n}`);
    const reste = compte.reapparition + compte.recolte;
    assert.ok(proche(reste, 1 / 6), `${reste} réapparitions et récoltes sur ${n}`);
    assert.ok(compte.reapparition >= 1 && compte.recolte >= 1, "réapparition ou récolte absente");
    const remises = compte["remise-a-zero"];
    assert.ok(remises >= 1 && remises <= 0.02 * n, `${remises} remises à zéro sur ${n}`);
  });

  // Au tour 0, une minuterie en cours a déjà commencé : son échéance est tirée
  // entre 1 et sa durée, donc entre 1 et la durée maximale de sa sorte. Le
  // contrat permettrait 0 (aucun tour n'est encore déclenché quand la boucle
  // arme les minuteries de départ), mais le cadrage tire à partir de 1.
  test("échéances de départ entre 1 et la durée maximale de la sorte", () => {
    const horsFourchette: string[] = [];
    for (const m of donnees().minuteriesDepart) {
      assert.ok(Number.isSafeInteger(m.echeance) && m.echeance >= 1, `échéance ${m.echeance}`);
      if (m.echeance > DUREES[m.sorte].max)
        horsFourchette.push(`${m.id} (${m.sorte}, ${m.echeance})`);
    }
    assert.ok(
      horsFourchette.length <= CAS_LIMITES,
      `hors fourchette : ${horsFourchette.join(", ")}`,
    );
  });

  test("cas limite : deux minuteries de départ à la même échéance", () => {
    const vues = new Set<number>();
    let doublon = false;
    for (const { echeance } of donnees().minuteriesDepart) {
      if (vues.has(echeance)) doublon = true;
      vues.add(echeance);
    }
    assert.ok(doublon, "aucune échéance partagée");
    assert.ok(rejeu().memeEcheanceDeclenchee, "aucun tour ne déclenche deux échéances égales");
  });

  // Au-delà de la roue : l'échéance est au moins TAILLE_ROUE tours après le
  // tour où on l'arme (le tour 0 pour une minuterie de départ). La file à seaux
  // doit alors passer par sa réserve.
  test("cas limite : une échéance au-delà de la roue de 12 000 tours", () => {
    const { minuteriesDepart, evenementsMinuterie } = donnees();
    let auDela = minuteriesDepart.filter((m) => m.echeance > TAILLE_ROUE).length;
    for (const e of evenementsMinuterie) {
      if (e.echeance !== null && e.echeance - e.tour > TAILLE_ROUE) auDela++;
    }
    assert.ok(auDela >= 1, "aucune échéance au-delà de 12 000 tours");
  });
});

describe("Générateur brique 2 : les événements", () => {
  test("triés par tour, tours de 0 à 399, actions du contrat, échéance quand il le faut", () => {
    const { evenementsMinuterie } = donnees();
    assert.ok(evenementsMinuterie.length > 0, "aucun événement");
    let precedent = 0;
    for (const e of evenementsMinuterie) {
      assert.ok(
        Number.isSafeInteger(e.tour) && e.tour >= 0 && e.tour < NOMBRE_TOURS,
        `tour ${e.tour}`,
      );
      assert.ok(e.tour >= precedent, `événement du tour ${e.tour} après le tour ${precedent}`);
      precedent = e.tour;
      assert.ok(ACTIONS_MINUTERIE.includes(e.action), `action inconnue « ${e.action} »`);
      assert.ok(Number.isSafeInteger(e.id) && e.id >= 0, `identifiant ${e.id}`);
      assert.ok(
        Number.isSafeInteger(e.joueur) && e.joueur >= 0 && e.joueur < PETITE.comptes,
        `joueur ${e.joueur}`,
      );
      if (e.action === "annuler") assert.equal(e.echeance, null);
      else assert.ok(Number.isSafeInteger(e.echeance), `${e.action} ${e.id} sans échéance entière`);
    }
  });

  test("une minuterie garde le même joueur dans toute son histoire", () => {
    const { minuteriesDepart, evenementsMinuterie } = donnees();
    const joueurDe = new Map<number, number>();
    for (const m of minuteriesDepart) joueurDe.set(m.id, m.joueur);
    for (const e of evenementsMinuterie) {
      const connu = joueurDe.get(e.id);
      if (connu === undefined) joueurDe.set(e.id, e.joueur);
      else assert.equal(e.joueur, connu, `minuterie ${e.id} au tour ${e.tour}`);
    }
  });

  test("cohérence : jamais d'armement en cours, d'échéance passée, d'annulation dans le vide", () => {
    assert.deepEqual(rejeu().fautes, []);
  });

  // Le seul événement « dans le vide » permis est le cas limite : le report
  // d'une minuterie déjà déclenchée (la brique doit répondre false).
  test("cas limite : le report d'une minuterie déjà déclenchée, seul report dans le vide", () => {
    const { reportsDansLeVide } = rejeu();
    assert.ok(reportsDansLeVide.length >= 1, "aucun report d'une minuterie déclenchée");
    for (const { id, dejaDeclenchee } of reportsDansLeVide) {
      assert.ok(dejaDeclenchee, `report de la minuterie ${id}, ni en cours ni déclenchée`);
    }
  });

  test("cas limite : une annulation suivie d'un réarmement du même identifiant", () => {
    assert.ok(rejeu().rearmementsApresAnnulation >= 1, "aucun réarmement après annulation");
  });

  // Un réarmement juste après un déclenchement relance la même minuterie : sa
  // durée est celle de sa sorte quand on la connaît (minuterie de départ). Une
  // minuterie neuve n'a pas de sorte dans le fichier : sa durée doit seulement
  // rester entre 1 tour et 24 heures. On tolère les cas limites. La durée se
  // mesure depuis le tour de l'armement, un tour après le déclenchement : si le
  // module compte la durée depuis le déclenchement, elle paraît plus courte
  // d'un tour. On accepte donc de min - 1 à max.
  test("durées plausibles des armements", () => {
    const { dureesRearmement, dureesNeuves } = rejeu();
    const horsFourchette: string[] = [];
    for (const { sorte, duree } of dureesRearmement) {
      const bornes = sorte === undefined ? { min: 1, max: DUREE_MAX } : DUREES[sorte];
      if (duree < bornes.min - 1 || duree > bornes.max) horsFourchette.push(`${sorte} ${duree}`);
    }
    for (const duree of dureesNeuves) {
      if (duree < 1 || duree > DUREE_MAX) horsFourchette.push(`neuve ${duree}`);
    }
    assert.ok(
      horsFourchette.length <= CAS_LIMITES,
      `hors fourchette : ${horsFourchette.join(", ")}`,
    );
  });

  // Un report donne une nouvelle échéance entre le tour suivant et 600 tours
  // plus tard (consigne du générateur, reprise du prototype).
  test("un report tombe entre le tour suivant et 600 tours plus tard", () => {
    let horsFourchette = 0;
    for (const e of donnees().evenementsMinuterie) {
      if (e.action !== "reporter" || e.echeance === null) continue;
      const ecart = e.echeance - e.tour;
      if (ecart < 1 || ecart > 600) horsFourchette++;
    }
    assert.ok(
      horsFourchette <= CAS_LIMITES,
      `${horsFourchette} reports hors de [tour + 1, tour + 600]`,
    );
  });
});

describe("Générateur brique 2 : les taux observés sur 400 tours", () => {
  // Réarmement : 60 % des déclenchées. On ne compte que les minuteries
  // déclenchées aux tours 0 à 398 : celles du tour 399 seraient réarmées au
  // tour 400, qui n'est pas rejoué. Il y en a plusieurs milliers (les recharges
  // durent au plus 600 tours) : l'écart type d'une part de 60 % sur n = 5 000
  // vaut racine(0,6 x 0,4 / 5 000) ≈ 0,7 point. La tolérance de 4 points en
  // laisse plus de cinq.
  test("environ 60 % des minuteries déclenchées sont réarmées au tour suivant", () => {
    const { declencheesAvantDernier, rearmees } = rejeu();
    assert.ok(declencheesAvantDernier >= 1000, `${declencheesAvantDernier} déclenchées seulement`);
    const part = rearmees / declencheesAvantDernier;
    assert.ok(Math.abs(part - 0.6) <= 0.04, `réarmées : ${rearmees} / ${declencheesAvantDernier}`);
  });

  // Reports : une minuterie en cours sur 1 000 par tour. Attendus : environ
  // 400 x 50 000 / 1 000 = 20 000, écart type racine(20 000) ≈ 141, soit 0,7 %.
  // Annulations : une sur 5 000 par tour, environ 4 000, écart type ≈ 63, soit
  // 1,6 %. Tolérance de 10 % et 15 % du taux : plus de six écarts types.
  test("environ une minuterie en cours sur 1 000 reportée et une sur 5 000 annulée, par tour", () => {
    const { minuteriesTours, reports, annulations } = rejeu();
    const tauxReport = reports / minuteriesTours;
    const tauxAnnulation = annulations / minuteriesTours;
    assert.ok(Math.abs(tauxReport * 1000 - 1) <= 0.1, `${reports} reports pour ${minuteriesTours}`);
    assert.ok(
      Math.abs(tauxAnnulation * 5000 - 1) <= 0.15,
      `${annulations} annulations pour ${minuteriesTours}`,
    );
  });

  // Les déclenchées sont remplacées ou réarmées au tour suivant : le nombre en
  // cours ne baisse que des annulations (si elles ne sont pas remplacées) et
  // des déclenchées du tour, pas encore remplacées. Les annulations font au
  // plus 400 x 1 / 5 000 = 8 % du volume : on demande de rester entre 85 % et
  // 105 % du volume à la fin de chaque tour.
  test("le nombre de minuteries en cours reste proche du volume tout au long du rejeu", () => {
    const { enCoursParTour } = rejeu();
    assert.equal(enCoursParTour.length, NOMBRE_TOURS);
    for (let tour = 0; tour < enCoursParTour.length; tour++) {
      const n = enCoursParTour[tour] as number;
      assert.ok(
        n >= 0.85 * PETITE.minuteries && n <= 1.05 * PETITE.minuteries,
        `${n} minuteries en cours à la fin du tour ${tour}`,
      );
    }
  });
});

describe("Générateur brique 2 : reproductibilité et format", () => {
  // Le second appel reçoit une copie des volumes : on vérifie au passage que le
  // module ne modifie pas ce qu'on lui passe (règle commune du contrat).
  test("même graine, même flux : données identiques, volumes reçus intacts", () => {
    const volumes = structuredClone(PETITE);
    const deuxieme = genererBrique2(creerAlea(GRAINE, "brique2"), volumes);
    assert.deepStrictEqual(deuxieme, donnees());
    assert.deepStrictEqual(volumes, PETITE);
  });

  test("une autre graine donne d'autres données", () => {
    const autre = genererBrique2(creerAlea(GRAINE + 1, "brique2"), PETITE);
    assert.notDeepStrictEqual(autre.minuteriesDepart, donnees().minuteriesDepart);
  });

  test("aucun nombre à virgule dans les données", () => {
    assert.deepEqual(nombresNonEntiers(donnees()), []);
  });
});

// Le contrat ne détaille pas les erreurs du générateur : on applique ses règles
// communes. Mauvais type (volumes absents) : TypeError ; bon type mais valeur
// interdite (négative, non entière) : RangeError ; le message commence par le
// nom de la pièce, « Générateur brique 2 : », comme l'erreur « à implémenter ».
describe("Générateur brique 2 : arguments mal formés", () => {
  const alea = () => creerAlea(GRAINE, "brique2");

  test("volumes absents : TypeError", () => {
    for (const volumes of [undefined, null, 42]) {
      assert.throws(() => genererBrique2(alea(), volumes as unknown as Volumes), {
        name: "TypeError",
        message: PREFIXE_ERREUR,
      });
    }
  });

  test("nombre de minuteries ou de comptes négatif ou non entier : RangeError", () => {
    for (const faux of [{ minuteries: -1 }, { minuteries: 1.5 }, { comptes: -1 }]) {
      assert.throws(() => genererBrique2(alea(), { ...PETITE, ...faux }), {
        name: "RangeError",
        message: PREFIXE_ERREUR,
      });
    }
  });
});
