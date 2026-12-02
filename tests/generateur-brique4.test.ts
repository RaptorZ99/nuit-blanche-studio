// Tests du générateur de la brique 4 : les coffres de banque et les demandes de
// transfert (bench/generateur/brique4.ts, issue #9).
//
// Ce qu'on protège : des données conformes au cadrage (README, « Les données » ;
// CAHIER_DES_CHARGES.md, « Les volumes » et règle R9) et au contrat
// (src/contrat.ts : Coffre, Objet, DemandeTransfert, CAPACITE_MONTURE), avec
// les quatre cas limites du README présents dès la petite échelle.
//
// Les données de la graine 2026 sont générées une seule fois (fonction donnees)
// et partagées par les tests. Tout est à graine fixe : chaque test rend le même
// verdict à chaque lancement. Le test ne connaît pas les identifiants des cas
// limites : il les retrouve dans les données, comme le ferait un relecteur.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique4 } from "../bench/generateur/brique4.ts";
import {
  CAPACITE_MONTURE,
  type Coffre,
  type DemandeTransfert,
  type DonneesBrique4,
  GRAINE,
  MONTURES,
  type Monture,
  NOMBRE_TOURS,
  type Objet,
  RARETES,
  type Rarete,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

const PETITE = VOLUMES.petite as Volumes;

/** Poids le plus grand d'un objet ordinaire : 35 kg, soit 350 hg (README). */
const POIDS_MAX_HG = 350;

/** Parts des montures annoncées par le README, en pour cent. */
const PARTS_MONTURES: Readonly<Record<Monture, number>> = {
  sac: 30,
  cheval: 35,
  mule: 25,
  boeuf: 10,
};

/** Parts des raretés annoncées par le README, en pour cent. */
const PARTS_RARETES: Readonly<Record<Rarete, number>> = {
  commun: 60,
  rare: 28,
  epique: 10,
  legendaire: 2,
};

/**
 * Gèle un objet et tout ce qu'il contient. On passe au générateur des volumes
 * gelés : s'il essayait de les modifier (le contrat l'interdit), le mode strict
 * des modules lèverait une erreur et le test tomberait.
 */
function gelerProfond<T>(valeur: T): T {
  if (typeof valeur === "object" && valeur !== null) {
    for (const cle of Object.keys(valeur)) {
      gelerProfond((valeur as Record<string, unknown>)[cle]);
    }
    Object.freeze(valeur);
  }
  return valeur;
}

/** Une copie gelée des volumes de la petite échelle. */
function petiteGelee(): Volumes {
  return gelerProfond(structuredClone(PETITE));
}

/** Génère les données d'une graine, flux « brique4 », petite échelle. */
function generer(graine: number, volumes: Volumes = petiteGelee()): DonneesBrique4 {
  return genererBrique4(creerAlea(graine, "brique4"), volumes);
}

/** Les données de la graine du projet, générées une fois puis gardées. */
let cache: DonneesBrique4 | undefined;
function donnees(): DonneesBrique4 {
  if (cache === undefined) cache = generer(GRAINE);
  return cache;
}

/** Le coffre de chaque identifiant, pour suivre une demande jusqu'à son coffre. */
function coffresParId(d: DonneesBrique4): Map<number, Coffre> {
  const parId = new Map<number, Coffre>();
  for (const coffre of d.coffres) parId.set(coffre.id, coffre);
  return parId;
}

/** Le coffre d'une demande ; échoue si la demande désigne un coffre absent. */
function coffreDe(demande: DemandeTransfert, parId: Map<number, Coffre>): Coffre {
  const coffre = parId.get(demande.coffre);
  assert.ok(
    coffre,
    `la demande du tour ${demande.tour} désigne le coffre ${demande.coffre}, absent`,
  );
  return coffre;
}

/** Tous les objets de tous les coffres, à plat. */
function tousLesObjets(d: DonneesBrique4): Objet[] {
  const objets: Objet[] = [];
  for (const coffre of d.coffres) for (const objet of coffre.objets) objets.push(objet);
  return objets;
}

/** Les villes connues : celles où les objets ont une valeur, triées par ordre des codes. */
function villesConnues(d: DonneesBrique4): string[] {
  const villes = new Set<string>();
  for (const objet of tousLesObjets(d))
    for (const ville of Object.keys(objet.valeurs)) villes.add(ville);
  return [...villes].sort();
}

/**
 * L'écart toléré sur un compte tiré au hasard : 4 écarts types de la loi
 * binomiale, plus une marge pour les cas limites fabriqués exprès.
 *
 * Pourquoi 4 écarts types : sur n tirages de probabilité p, le compte suit une
 * loi binomiale d'écart type racine(n p (1 - p)). Un générateur juste reste à
 * moins de 4 écarts types 99,99 fois sur 100 ; sur les huit parts vérifiées
 * ici, le risque de rejeter un générateur juste reste sous 1 sur 1 000. Plus
 * serré (3 écarts types), on le rejetterait environ 2 fois sur 100. Les cas
 * limites (un joueur à pied pour l'enclume, une grande monture pour tout
 * emporter...) peuvent imposer quelques tirages : la marge `forces` les couvre.
 *
 * Exemple, les montures (n = 200) : bœuf, p = 0,10, écart type 4,2, tolérance
 * 4 x 4,2 + 2 = 19, donc de 1 à 39 bœufs ; cheval, p = 0,35, écart type 6,7,
 * tolérance 29, donc de 41 à 99 chevaux.
 */
function ecartTolere(n: number, p: number, forces: number): number {
  return 4 * Math.sqrt(n * p * (1 - p)) + forces;
}

/** Vérifie que chaque valeur sort à sa part annoncée, à la tolérance d'ecartTolere. */
function verifierParts<T extends string>(
  tirages: readonly T[],
  parts: Readonly<Record<T, number>>,
  forces: number,
): void {
  const n = tirages.length;
  for (const valeur of Object.keys(parts) as T[]) {
    let compte = 0;
    for (const tirage of tirages) if (tirage === valeur) compte++;
    const p = parts[valeur] / 100;
    const attendu = n * p;
    const tolerance = ecartTolere(n, p, forces);
    assert.ok(
      Math.abs(compte - attendu) <= tolerance,
      `${valeur} : ${compte} sur ${n}, attendu ${attendu.toFixed(1)} à ${tolerance.toFixed(1)} près`,
    );
  }
}

/** Parcourt toute la structure et rend chaque nombre rencontré. */
function tousLesNombres(valeur: unknown, sortie: number[] = []): number[] {
  if (typeof valeur === "number") sortie.push(valeur);
  else if (typeof valeur === "object" && valeur !== null) {
    for (const enfant of Object.values(valeur)) tousLesNombres(enfant, sortie);
  }
  return sortie;
}

describe("les demandes de transfert", () => {
  test("une demande tous les 2 tours : 200 sur 400 tours, à partir du tour 0", () => {
    // Rythme de la petite échelle : 1 demande tous les 2 tours, soit 400 / 2 = 200.
    const { nombre, tousLesTours } = PETITE.transferts;
    const demandes = donnees().demandesTransfert;
    assert.equal(demandes.length, nombre * Math.ceil(NOMBRE_TOURS / tousLesTours));
    assert.equal(demandes.length, 200);
    const parTour = new Map<number, number>();
    for (const demande of demandes) {
      assert.ok(Number.isSafeInteger(demande.tour), `tour ${demande.tour} non entier`);
      assert.ok(
        demande.tour >= 0 && demande.tour < NOMBRE_TOURS,
        `tour ${demande.tour} hors de [0, 400)`,
      );
      assert.equal(
        demande.tour % tousLesTours,
        0,
        `tour ${demande.tour} : pas un multiple de ${tousLesTours}`,
      );
      parTour.set(demande.tour, (parTour.get(demande.tour) ?? 0) + 1);
    }
    for (const [tour, compte] of parTour) assert.equal(compte, nombre, `tour ${tour}`);
  });

  test("les demandes sont triées par tour", () => {
    const demandes = donnees().demandesTransfert;
    for (let i = 1; i < demandes.length; i++) {
      const avant = demandes[i - 1] as DemandeTransfert;
      const apres = demandes[i] as DemandeTransfert;
      assert.ok(
        avant.tour <= apres.tour,
        `demande ${i} : tour ${apres.tour} après le tour ${avant.tour}`,
      );
    }
  });

  test("chaque demande a exactement les champs du contrat", () => {
    for (const demande of donnees().demandesTransfert) {
      assert.deepEqual(Object.keys(demande).sort(), [
        "capacite",
        "coffre",
        "joueur",
        "monture",
        "tour",
        "villeArrivee",
      ]);
    }
  });

  test("chaque demande désigne un coffre qui existe, et le joueur est celui du coffre", () => {
    const d = donnees();
    const parId = coffresParId(d);
    for (const demande of d.demandesTransfert) {
      const coffre = coffreDe(demande, parId);
      assert.equal(demande.joueur, coffre.joueur, `demande du tour ${demande.tour}`);
    }
  });

  test("le joueur est un compte inscrit : de 0 à comptes - 1", () => {
    for (const demande of donnees().demandesTransfert) {
      assert.ok(Number.isSafeInteger(demande.joueur), `joueur ${demande.joueur} non entier`);
      assert.ok(
        demande.joueur >= 0 && demande.joueur < PETITE.comptes,
        `joueur ${demande.joueur} hors de [0, ${PETITE.comptes})`,
      );
    }
  });

  test("la ville d'arrivée n'est jamais celle du coffre et fait partie des villes connues", () => {
    const d = donnees();
    const parId = coffresParId(d);
    const villes = villesConnues(d);
    for (const demande of d.demandesTransfert) {
      const coffre = coffreDe(demande, parId);
      assert.notEqual(demande.villeArrivee, coffre.ville, `demande du tour ${demande.tour}`);
      assert.ok(villes.includes(demande.villeArrivee), `ville inconnue : ${demande.villeArrivee}`);
      // Chaque objet du coffre a une valeur dans la ville d'arrivée : c'est là qu'on le revend.
      for (const objet of coffre.objets) {
        assert.ok(
          Object.hasOwn(objet.valeurs, demande.villeArrivee),
          `${objet.nom} n'a pas de valeur à ${demande.villeArrivee}`,
        );
      }
    }
  });

  test("la monture est du contrat et la capacité est exactement celle de la monture", () => {
    for (const demande of donnees().demandesTransfert) {
      assert.ok(MONTURES.includes(demande.monture), `monture inconnue : ${demande.monture}`);
      assert.equal(demande.capacite, CAPACITE_MONTURE[demande.monture]);
    }
  });

  test("les montures sortent à leurs parts : 30 % sac, 35 % cheval, 25 % mule, 10 % bœuf", () => {
    // 200 tirages, tolérance de 4 écarts types plus 2 montures imposées par les
    // cas limites (voir ecartTolere) : sac de 60 à 120 (attendu 60 ± 28),
    // cheval de 41 à 99, mule de 23 à 77, bœuf de 1 à 39.
    const montures = donnees().demandesTransfert.map((demande) => demande.monture);
    verifierParts(montures, PARTS_MONTURES, 2);
  });
});

describe("les coffres", () => {
  test("identifiants entiers et distincts, un coffre par demande", () => {
    const d = donnees();
    const ids = new Set<number>();
    for (const coffre of d.coffres) {
      assert.ok(Number.isSafeInteger(coffre.id) && coffre.id >= 0, `identifiant ${coffre.id}`);
      assert.ok(!ids.has(coffre.id), `identifiant ${coffre.id} en double`);
      ids.add(coffre.id);
    }
    assert.equal(d.coffres.length, d.demandesTransfert.length);
    // Chaque coffre est désigné par une seule demande.
    const designes = new Set<number>();
    for (const demande of d.demandesTransfert) {
      assert.ok(!designes.has(demande.coffre), `coffre ${demande.coffre} désigné deux fois`);
      designes.add(demande.coffre);
    }
    assert.equal(designes.size, ids.size);
  });

  test("chaque coffre a exactement les champs du contrat", () => {
    for (const coffre of donnees().coffres) {
      assert.deepEqual(Object.keys(coffre).sort(), ["id", "joueur", "objets", "ville"]);
    }
  });

  test("de 10 à 50 objets par coffre, hors le coffre vide du cas limite", () => {
    const { objetsParCoffreMin, objetsParCoffreMax } = PETITE;
    let vides = 0;
    for (const coffre of donnees().coffres) {
      if (coffre.objets.length === 0) {
        vides++;
        continue;
      }
      assert.ok(
        coffre.objets.length >= objetsParCoffreMin && coffre.objets.length <= objetsParCoffreMax,
        `coffre ${coffre.id} : ${coffre.objets.length} objets`,
      );
    }
    assert.equal(vides, 1, "un seul coffre vide, celui du cas limite");
  });

  test("la ville du coffre est connue, et il y a plusieurs villes", () => {
    const d = donnees();
    const villes = villesConnues(d);
    // La consigne en prévoit cinq ; le cadrage dit seulement « plusieurs ».
    assert.ok(villes.length >= 2, `${villes.length} ville(s) seulement`);
    const villesDesCoffres = new Set<string>();
    for (const coffre of d.coffres) {
      assert.ok(
        villes.includes(coffre.ville),
        `coffre ${coffre.id} : ville inconnue ${coffre.ville}`,
      );
      villesDesCoffres.add(coffre.ville);
    }
    assert.ok(villesDesCoffres.size >= 2, "tous les coffres sont dans la même ville");
  });
});

describe("les objets", () => {
  test("chaque objet a exactement les champs du contrat, et un nom non vide", () => {
    for (const objet of tousLesObjets(donnees())) {
      assert.deepEqual(Object.keys(objet).sort(), ["nom", "poids", "rarete", "valeurs"]);
      assert.equal(typeof objet.nom, "string");
      assert.ok(objet.nom.trim().length > 0, "nom vide");
    }
  });

  test("poids entier de 1 à 350 hg, sauf l'objet trop lourd du cas limite", () => {
    const horsFourchette: Objet[] = [];
    for (const objet of tousLesObjets(donnees())) {
      assert.ok(
        Number.isSafeInteger(objet.poids),
        `${objet.nom} : poids ${objet.poids} non entier`,
      );
      assert.ok(objet.poids >= 1, `${objet.nom} : poids ${objet.poids}`);
      if (objet.poids > POIDS_MAX_HG) horsFourchette.push(objet);
    }
    // Un seul objet sort de la fourchette : l'enclume, plus lourde que le sac seul (500 hg).
    assert.equal(horsFourchette.length, 1, "un seul objet au-delà de 350 hg");
    assert.ok((horsFourchette[0] as Objet).poids > CAPACITE_MONTURE.sac);
  });

  test("la rareté est du contrat, aux parts 60 %, 28 %, 10 %, 2 %", () => {
    // Environ 200 coffres de 30 objets en moyenne, soit autour de 6 000 objets.
    // Tolérance de 4 écarts types (voir ecartTolere) : pour les légendaires,
    // n = 6 000 et p = 0,02 donnent un écart type de 10,8, soit 120 ± 45.
    const objets = tousLesObjets(donnees());
    for (const objet of objets) {
      assert.ok(RARETES.includes(objet.rarete), `${objet.nom} : rareté ${objet.rarete}`);
    }
    verifierParts(
      objets.map((objet) => objet.rarete),
      PARTS_RARETES,
      2,
    );
  });

  test("une valeur entière d'au moins 1 dans chaque ville connue", () => {
    const d = donnees();
    const villes = villesConnues(d);
    for (const objet of tousLesObjets(d)) {
      assert.deepEqual(Object.keys(objet.valeurs).sort(), villes, `${objet.nom} : villes`);
      for (const ville of villes) {
        const valeur = objet.valeurs[ville] as number;
        assert.ok(Number.isSafeInteger(valeur), `${objet.nom} à ${ville} : ${valeur} non entier`);
        assert.ok(valeur >= 1, `${objet.nom} à ${ville} : ${valeur}`);
      }
    }
  });

  test("règle R9 : la valeur n'est jamais égale au poids, dans aucune ville", () => {
    for (const objet of tousLesObjets(donnees())) {
      for (const [ville, valeur] of Object.entries(objet.valeurs)) {
        assert.notEqual(
          valeur,
          objet.poids,
          `${objet.nom} à ${ville} : valeur = poids = ${valeur}`,
        );
      }
    }
  });

  test("la valeur suit le poids et la rareté (ordre de grandeur)", () => {
    // On somme valeurs et poids par rareté, toutes villes confondues, et on
    // compare les rapports. Pas de formule exacte : la rareté doit faire monter
    // le rapport valeur sur poids, et un légendaire doit valoir au moins dix
    // fois plus au kilo qu'un commun (coefficients de la consigne : 1 et 20).
    const sommeValeurs: Record<Rarete, number> = { commun: 0, rare: 0, epique: 0, legendaire: 0 };
    const sommePoids: Record<Rarete, number> = { commun: 0, rare: 0, epique: 0, legendaire: 0 };
    for (const objet of tousLesObjets(donnees())) {
      for (const valeur of Object.values(objet.valeurs)) {
        sommeValeurs[objet.rarete] += valeur;
        sommePoids[objet.rarete] += objet.poids;
      }
      if (objet.rarete === "commun") {
        // Un commun vaut à peu près son poids : jamais moins de 0,4 fois, jamais
        // plus de 2,5 fois (un commun de 1 hg peut valoir 2, à cause de R9).
        for (const valeur of Object.values(objet.valeurs)) {
          assert.ok(
            valeur >= 0.4 * objet.poids && valeur <= 2.5 * objet.poids,
            `${objet.nom} : commun de ${objet.poids} hg qui vaut ${valeur}`,
          );
        }
      }
    }
    const rapport = (rarete: Rarete): number => sommeValeurs[rarete] / sommePoids[rarete];
    assert.ok(rapport("commun") < rapport("rare"), "un rare doit valoir plus au kilo qu'un commun");
    assert.ok(rapport("rare") < rapport("epique"), "un épique doit valoir plus au kilo qu'un rare");
    assert.ok(
      rapport("epique") < rapport("legendaire"),
      "un légendaire doit valoir plus qu'un épique",
    );
    assert.ok(
      rapport("legendaire") >= 10 * rapport("commun"),
      `légendaire ${rapport("legendaire").toFixed(2)} contre commun ${rapport("commun").toFixed(2)}`,
    );
  });

  test("la valeur d'un même objet change d'une ville à l'autre pour une part visible des objets", () => {
    // Le tirage est à part pour chaque ville. Un objet léger et commun peut
    // retomber sur la même valeur partout (5 hg x 0,9 à 1,1 arrondi donne
    // souvent 5) ; dès 20 hg (la moitié des objets) l'écart de ± 10 % fait au
    // moins ± 2 pièces. On demande donc qu'au moins 30 % des objets aient deux
    // valeurs différentes.
    const objets = tousLesObjets(donnees());
    let differents = 0;
    for (const objet of objets) {
      if (new Set(Object.values(objet.valeurs)).size > 1) differents++;
    }
    assert.ok(differents >= 0.3 * objets.length, `${differents} objets sur ${objets.length}`);
  });
});

describe("les cas limites du README", () => {
  test("un coffre vide", () => {
    assert.ok(donnees().coffres.some((coffre) => coffre.objets.length === 0));
  });

  test("un objet plus lourd que l'inventaire : l'enclume dans le coffre d'un joueur à pied", () => {
    const d = donnees();
    const parId = coffresParId(d);
    const trouve = d.demandesTransfert.some(
      (demande) =>
        demande.monture === "sac" &&
        coffreDe(demande, parId).objets.some((objet) => objet.poids > demande.capacite),
    );
    assert.ok(
      trouve,
      "aucun objet plus lourd que le sac seul (500 hg) dans le coffre d'un joueur à pied",
    );
  });

  test("un inventaire qui emporte tout le coffre", () => {
    // Un coffre non vide dont la somme des poids ne dépasse pas la capacité de la demande.
    const d = donnees();
    const parId = coffresParId(d);
    const trouve = d.demandesTransfert.some((demande) => {
      const coffre = coffreDe(demande, parId);
      let total = 0;
      for (const objet of coffre.objets) total += objet.poids;
      return coffre.objets.length > 0 && total <= demande.capacite;
    });
    assert.ok(trouve, "aucun inventaire n'emporte tout son coffre");
  });

  test("deux objets d'un même coffre au même ratio dans la ville d'arrivée", () => {
    // Même ratio : v1 / p1 = v2 / p2, comparé sans division par v1 x p2 = v2 x p1
    // (entiers exacts, pas d'arrondi). Exemple : 30 pièces pour 10 hg et 60 pour 20 hg.
    const d = donnees();
    const parId = coffresParId(d);
    const trouve = d.demandesTransfert.some((demande) => {
      const objets = coffreDe(demande, parId).objets;
      for (let i = 0; i < objets.length; i++) {
        for (let j = i + 1; j < objets.length; j++) {
          const a = objets[i] as Objet;
          const b = objets[j] as Objet;
          const va = a.valeurs[demande.villeArrivee] as number;
          const vb = b.valeurs[demande.villeArrivee] as number;
          if (va * b.poids === vb * a.poids) return true;
        }
      }
      return false;
    });
    assert.ok(trouve, "aucune paire d'objets au même ratio dans la ville d'arrivée");
  });
});

describe("la reproductibilité", () => {
  test("même graine et même flux donnent des données identiques, à l'octet près", () => {
    assert.equal(JSON.stringify(generer(GRAINE)), JSON.stringify(donnees()));
  });

  test("une autre graine donne d'autres données", () => {
    assert.notEqual(JSON.stringify(generer(GRAINE + 1)), JSON.stringify(donnees()));
  });

  test("aucun nombre à virgule dans les données", () => {
    for (const nombre of tousLesNombres(donnees())) {
      assert.ok(Number.isSafeInteger(nombre), `nombre non entier : ${nombre}`);
    }
  });

  test("les volumes viennent du paramètre, pas du code", () => {
    // D'autres volumes : 2 demandes tous les 10 tours (2 x 40 = 80) et des
    // coffres de 3 à 4 objets. Les cas limites restent présents.
    const volumes = gelerProfond({
      ...structuredClone(PETITE),
      transferts: { nombre: 2, tousLesTours: 10 },
      objetsParCoffreMin: 3,
      objetsParCoffreMax: 4,
    });
    const d = generer(GRAINE, volumes);
    assert.equal(d.demandesTransfert.length, 80);
    assert.equal(d.coffres.length, 80);
    for (const demande of d.demandesTransfert) assert.equal(demande.tour % 10, 0);
    for (const coffre of d.coffres) {
      const n = coffre.objets.length;
      assert.ok(n === 0 || (n >= 3 && n <= 4), `coffre ${coffre.id} : ${n} objets`);
    }
    assert.ok(
      d.coffres.some((coffre) => coffre.objets.length === 0),
      "le coffre vide manque",
    );
  });
});

describe("les arguments mal formés", () => {
  // Contrat, règles communes : TypeError pour un mauvais type JavaScript,
  // RangeError pour une valeur interdite, message qui commence par le nom de la
  // pièce. Le contrat ne fixe pas d'erreur propre au générateur : on lit ces
  // règles communes, avec les bornes de Rythme (entiers d'au moins 1).
  const MESSAGE = /^Générateur brique 4 : /;
  const alea = (): ReturnType<typeof creerAlea> => creerAlea(GRAINE, "brique4");
  const appeler = (a: unknown, v: unknown) => () => genererBrique4(a as never, v as never);
  const avec = (changement: Record<string, unknown>): unknown => ({
    ...structuredClone(PETITE),
    ...changement,
  });

  test("un aléa qui n'est pas un objet : TypeError", () => {
    for (const mauvais of [null, undefined, 2026, "brique4"]) {
      assert.throws(
        appeler(mauvais, petiteGelee()),
        (e: unknown) => e instanceof TypeError && MESSAGE.test(e.message),
      );
    }
  });

  test("des volumes qui ne sont pas un objet : TypeError", () => {
    for (const mauvais of [null, undefined, 5000, "petite"]) {
      assert.throws(
        appeler(alea(), mauvais),
        (e: unknown) => e instanceof TypeError && MESSAGE.test(e.message),
      );
    }
  });

  test("un rythme des transferts qui n'est pas un objet : TypeError", () => {
    assert.throws(
      appeler(alea(), avec({ transferts: null })),
      (e: unknown) => e instanceof TypeError && MESSAGE.test(e.message),
    );
  });

  test("des bornes de coffre ou un rythme hors des valeurs permises : RangeError", () => {
    const mauvais: Record<string, unknown>[] = [
      { objetsParCoffreMin: 2.5 },
      { objetsParCoffreMin: -1 },
      { objetsParCoffreMin: 51, objetsParCoffreMax: 50 },
      { objetsParCoffreMax: Number.NaN },
      { transferts: { nombre: 0, tousLesTours: 2 } },
      { transferts: { nombre: 1, tousLesTours: 0 } },
      { transferts: { nombre: 1.5, tousLesTours: 2 } },
    ];
    for (const changement of mauvais) {
      assert.throws(
        appeler(alea(), avec(changement)),
        (e: unknown) => e instanceof RangeError && MESSAGE.test(e.message),
        JSON.stringify(changement),
      );
    }
  });
});
