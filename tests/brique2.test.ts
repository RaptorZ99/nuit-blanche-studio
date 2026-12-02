// Tests de la brique 2 : déclencher les minuteries à l'heure (issue #4).
//
// Ce qu'on protège : le critère du cahier des charges, « aucune minuterie ne se
// déclenche en avance, en retard ou deux fois », et l'ordre du contrat (par
// échéance, puis par rang d'armement). Trois étages :
// 1. l'instance de référence de la fiche de cadrage (§4, brique 2), avec son
//    ordre de déclenchement calculé à la main, tour par tour ;
// 2. les cas limites de l'issue et les erreurs annoncées par src/contrat.ts ;
// 3. un test de propriété à graine fixe : la brique et un modèle naïf (une
//    simple liste triée à chaque tour) doivent rendre exactement la même chose.
//
// Rappels du contrat (interface Minuteries) utilisés partout ci-dessous :
// - chaque armement reçoit un rang : 0, 1, 2... sur toute la vie de l'objet ;
// - un report garde le rang, annuler puis réarmer en donne un nouveau ;
// - dans un tour, les événements s'appliquent d'abord, le déclenchement ensuite ;
// - declencherTour(t) rend les minuteries d'échéance <= t, triées par
//   échéance puis par rang ; elles ne sont plus en cours ensuite.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
import { TAILLE_ROUE } from "../src/contrat.ts";

/**
 * La même interface que Minuteries, mais qui accepte n'importe quoi en
 * argument : de quoi passer une chaîne ou null là où le contrat attend un
 * nombre, pour vérifier que la brique refuse au lieu de planter plus loin.
 */
interface MinuteriesBrutes {
  armer(id: unknown, echeance: unknown): void;
  reporter(id: unknown, echeance: unknown): boolean;
  annuler(id: unknown): boolean;
  declencherTour(tour: unknown): number[];
}

/** Une journée de jeu en tours : 24 h × 3 600 s × 20 tours par seconde. */
const UN_JOUR_EN_TOURS = 24 * 3_600 * 20;

// =============================================================================
// 1. L'instance de référence : 8 minuteries sur 6 tours (tours 0 à 5)
// =============================================================================
//
// Les identifiants sont choisis exprès pour que l'ordre des identifiants ne
// soit jamais l'ordre attendu : une brique qui trierait par identifiant au lieu
// du rang échouerait à chaque départage.
//
// Armement de départ, avant le tour 0, dans l'ordre du fichier (le rang suit) :
//
// | rang | id | sorte         | échéance  | son rôle dans l'instance                      |
// | ---- | -- | ------------- | --------- | --------------------------------------------- |
// | 0    | 7  | recharge      | 2         | même échéance que 3, armée avant lui          |
// | 1    | 3  | recharge      | 2         | même échéance que 7, armée après lui          |
// | 2    | 6  | effet         | 1         | reportée au tour 0 vers 4 (garde le rang 2)   |
// | 3    | 2  | effet         | 4         | même échéance que 6 après son report          |
// | 4    | 4  | réapparition  | 5         | annulée au tour 1, réarmée au tour 3 (rang 8) |
// | 5    | 5  | réapparition  | 5         | même échéance que 4                           |
// | 6    | 1  | récolte       | 5         | reportée au tour 3 vers le tour en cours, 3   |
// | 7    | 0  | remise à zéro | 1 728 000 | un jour plus tard, bien au-delà de la roue    |
//
// Événements, dans l'ordre où la boucle les applique :
// - tour 0 : reporter(6, 4) ;
// - tour 1 : annuler(4) ;
// - tour 3 : armer(4, 5), puis reporter(1, 3) ;
// - tour 4 : reporter(7, 6), alors que 7 s'est déjà déclenchée au tour 2.
//
// Le calcul à la main. Notation « id:échéance/rang » pour les minuteries en
// cours après les événements du tour, juste avant le déclenchement.
//
// | tour | événements du tour         | en cours avant le déclenchement            | déclenchées |
// | ---- | -------------------------- | ------------------------------------------ | ----------- |
// | 0    | reporter(6, 4) -> true     | 7:2/0 3:2/1 6:4/2 2:4/3 4:5/4 5:5/5 1:5/6  | []          |
// |      |                            | 0:1728000/7                                |             |
// | 1    | annuler(4) -> true         | 7:2/0 3:2/1 6:4/2 2:4/3 5:5/5 1:5/6 0:…/7  | []          |
// | 2    | aucun                      | 7:2/0 3:2/1 6:4/2 2:4/3 5:5/5 1:5/6 0:…/7  | [7, 3]      |
// | 3    | armer(4, 5) : rang 8 ;     | 6:4/2 2:4/3 5:5/5 1:3/6 0:…/7 4:5/8        | [1]         |
// |      | reporter(1, 3) -> true     |                                            |             |
// | 4    | reporter(7, 6) -> false    | 6:4/2 2:4/3 5:5/5 0:…/7 4:5/8              | [6, 2]      |
// | 5    | aucun                      | 5:5/5 0:…/7 4:5/8                          | [5, 4]      |
//
// Les raisons, tour par tour :
// - tour 0 : rien n'a une échéance <= 0. Le report de 6 (de 1 vers 4) garde son
//   rang 2.
// - tour 1 : 6 avait l'échéance 1 au départ, mais elle a été reportée : rien ne
//   sort. Une brique qui oublierait l'ancienne entrée de 6 la sortirait ici
//   (déclenchement en avance). 4 est annulée : elle n'est plus en cours.
// - tour 2 : 7 et 3 ont toutes deux l'échéance 2. Le rang départage : 7 (rang
//   0) avant 3 (rang 1), alors que 3 < 7 en identifiant.
// - tour 3 : 4 est réarmée et reçoit le rang suivant, 8 (les rangs 0 à 7 sont
//   pris par le départ). 1 est reportée au tour en cours (3) : les événements
//   passent avant le déclenchement, donc elle sort dans ce même tour.
// - tour 4 : 7 est déjà déclenchée, son report rend false et ne change rien.
//   6 et 2 ont l'échéance 4 : 6 (rang 2, gardé par le report) avant 2 (rang 3).
//   Une brique qui donnerait un nouveau rang au report sortirait [2, 6].
// - tour 5 : 5 et 4 ont l'échéance 5 : 5 (rang 5) avant 4 (rang 8, renouvelé
//   par le réarmement). Une brique qui garderait l'ancien rang 4 de 4 sortirait
//   [4, 5].
// - la remise à zéro 0 (échéance 1 728 000 > 12 000, la taille de la roue) ne
//   sort à aucun des 6 tours. Elle reste en cours : elle sort au tour
//   1 728 000, ni avant (tour 1 727 999), ni après.
//
// Bilan : 7, 3, 1, 6, 2, 5, 4 sortent pendant les 6 tours, chacune une fois ;
// 0 reste en cours.

/** Les minuteries de départ de l'instance de référence, dans l'ordre du fichier. */
const DEPART_REFERENCE: readonly { id: number; echeance: number }[] = [
  { id: 7, echeance: 2 },
  { id: 3, echeance: 2 },
  { id: 6, echeance: 1 },
  { id: 2, echeance: 4 },
  { id: 4, echeance: 5 },
  { id: 5, echeance: 5 },
  { id: 1, echeance: 5 },
  { id: 0, echeance: UN_JOUR_EN_TOURS },
];

describe("brique 2 : l'instance de référence (8 minuteries sur 6 tours)", () => {
  test("la remise à zéro quotidienne tombe bien au-delà de la roue", () => {
    // Vérification des données de l'instance, pas de la brique : sans cela, le
    // cas « au-delà de la roue » ne serait pas couvert.
    assert.equal(UN_JOUR_EN_TOURS, 1_728_000);
    assert.ok(UN_JOUR_EN_TOURS > TAILLE_ROUE);
  });

  test("l'ordre de déclenchement tour par tour est celui calculé à la main", () => {
    const minuteries = creerMinuteries();
    for (const { id, echeance } of DEPART_REFERENCE) minuteries.armer(id, echeance);

    // Tour 0
    assert.equal(minuteries.reporter(6, 4), true);
    assert.deepEqual(minuteries.declencherTour(0), []);

    // Tour 1
    assert.equal(minuteries.annuler(4), true);
    assert.deepEqual(minuteries.declencherTour(1), []);

    // Tour 2
    assert.deepEqual(minuteries.declencherTour(2), [7, 3]);

    // Tour 3
    minuteries.armer(4, 5);
    assert.equal(minuteries.reporter(1, 3), true);
    assert.deepEqual(minuteries.declencherTour(3), [1]);

    // Tour 4
    assert.equal(minuteries.reporter(7, 6), false);
    assert.deepEqual(minuteries.declencherTour(4), [6, 2]);

    // Tour 5
    assert.deepEqual(minuteries.declencherTour(5), [5, 4]);

    // Après les 6 tours : la remise à zéro est toujours en cours et sort à
    // son échéance exacte, ni avant ni après.
    assert.deepEqual(minuteries.declencherTour(UN_JOUR_EN_TOURS - 1), []);
    assert.deepEqual(minuteries.declencherTour(UN_JOUR_EN_TOURS), [0]);
    assert.deepEqual(minuteries.declencherTour(UN_JOUR_EN_TOURS + 1), []);
  });
});

// =============================================================================
// 2. Les cas limites
// =============================================================================

describe("brique 2 : le report et l'annulation", () => {
  test("reporter une minuterie déjà déclenchée rend false et rien ne se redéclenche", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.deepEqual(minuteries.declencherTour(2), [1]);
    assert.equal(minuteries.reporter(1, 4), false);
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.deepEqual(minuteries.declencherTour(4), []);
    assert.deepEqual(minuteries.declencherTour(1_000_000), []);
  });

  test("annuler une minuterie déjà déclenchée rend false", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 0);
    assert.deepEqual(minuteries.declencherTour(0), [1]);
    assert.equal(minuteries.annuler(1), false);
  });

  test("annuler ou reporter une minuterie inconnue rend false sans rien changer", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 3);
    assert.equal(minuteries.annuler(99), false);
    assert.equal(minuteries.reporter(98, 2), false);
    // 98 n'a pas été armée par le report : rien ne sort au tour 2.
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(3), [1]);
  });

  test("annuler deux fois : true puis false, et la minuterie ne sort jamais", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.equal(minuteries.annuler(1), true);
    assert.equal(minuteries.annuler(1), false);
    assert.equal(minuteries.reporter(1, 3), false);
    assert.deepEqual(minuteries.declencherTour(10), []);
  });

  test("reporter plusieurs fois : seule la dernière échéance compte", () => {
    // Chaque report laisse une ancienne échéance derrière lui ; aucune ne doit
    // faire sortir la minuterie, ni la faire sortir deux fois.
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.equal(minuteries.reporter(1, 5), true);
    assert.equal(minuteries.reporter(1, 3), true);
    assert.equal(minuteries.reporter(1, 7), true);
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.deepEqual(minuteries.declencherTour(5), []);
    assert.deepEqual(minuteries.declencherTour(7), [1]);
    assert.deepEqual(minuteries.declencherTour(100), []);
  });

  test("annuler puis réarmer : sort une seule fois, à la nouvelle échéance", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.equal(minuteries.annuler(1), true);
    minuteries.armer(1, 4);
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(4), [1]);
    assert.deepEqual(minuteries.declencherTour(10), []);
  });

  test("réarmer une minuterie déjà déclenchée est permis et lui donne un nouveau rang", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 0); // rang 0
    minuteries.armer(2, 3); // rang 1
    assert.deepEqual(minuteries.declencherTour(0), [1]);
    minuteries.armer(1, 3); // rang 2 : sort après 2 à échéance égale
    assert.deepEqual(minuteries.declencherTour(3), [2, 1]);
  });
});

describe("brique 2 : armer", () => {
  test("armer une minuterie déjà en cours lève une RangeError et ne change rien", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(3, 5);
    assert.throws(() => minuteries.armer(3, 2), {
      name: "RangeError",
      message: "Brique 2 : la minuterie 3 est déjà en cours",
    });
    // L'échéance 5 est gardée : rien au tour 2, une seule sortie au tour 5.
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(5), [3]);
  });

  test("une minuterie reportée reste en cours : l'armer lève une RangeError", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(3, 5);
    minuteries.reporter(3, 8);
    assert.throws(() => minuteries.armer(3, 9), {
      name: "RangeError",
      message: "Brique 2 : la minuterie 3 est déjà en cours",
    });
  });

  test("avant le premier tour, l'échéance 0 est permise", () => {
    // Aucun tour n'est encore déclenché : aucune échéance n'est passée.
    const minuteries = creerMinuteries();
    minuteries.armer(4, 0);
    assert.deepEqual(minuteries.declencherTour(0), [4]);
  });

  test("armer au tour en cours (dernier tour + 1) fait sortir dans ce tour", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(4), []);
    minuteries.armer(1, 5);
    assert.deepEqual(minuteries.declencherTour(5), [1]);
  });
});

describe("brique 2 : l'échéance déjà passée", () => {
  test("armer à une échéance égale ou inférieure au dernier tour lève une RangeError", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(5), []);
    assert.throws(() => minuteries.armer(9, 5), {
      name: "RangeError",
      message: "Brique 2 : l'échéance 5 est déjà passée",
    });
    assert.throws(() => minuteries.armer(9, 3), {
      name: "RangeError",
      message: "Brique 2 : l'échéance 3 est déjà passée",
    });
    // Le refus n'a rien armé : 9 peut être armée normalement ensuite.
    minuteries.armer(9, 6);
    assert.deepEqual(minuteries.declencherTour(6), [9]);
  });

  test("reporter une minuterie en cours vers une échéance passée lève une RangeError", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 10);
    assert.deepEqual(minuteries.declencherTour(5), []);
    assert.throws(() => minuteries.reporter(1, 4), {
      name: "RangeError",
      message: "Brique 2 : l'échéance 4 est déjà passée",
    });
    // Le refus n'a pas touché l'échéance 10.
    assert.deepEqual(minuteries.declencherTour(9), []);
    assert.deepEqual(minuteries.declencherTour(10), [1]);
  });
});

describe("brique 2 : le tour", () => {
  test("un tour sans rien à déclencher rend un tableau vide", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(0), []);
    minuteries.armer(1, 10);
    assert.deepEqual(minuteries.declencherTour(1), []);
  });

  test("un tour qui recule lève une RangeError", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.throws(() => minuteries.declencherTour(2), {
      name: "RangeError",
      message: "Brique 2 : le tour 2 n'avance pas",
    });
  });

  test("un tour répété lève une RangeError", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.throws(() => minuteries.declencherTour(3), {
      name: "RangeError",
      message: "Brique 2 : le tour 3 n'avance pas",
    });
  });

  test("un tour refusé ne fait rien sortir : les minuteries attendent le bon tour", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 4);
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.throws(() => minuteries.declencherTour(1), RangeError);
    assert.deepEqual(minuteries.declencherTour(4), [1]);
  });

  test("un saut de plusieurs tours ne perd rien et garde l'ordre échéance puis rang", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(9, 7); // rang 0
    minuteries.armer(8, 2); // rang 1
    minuteries.armer(7, 7); // rang 2
    minuteries.armer(6, 2); // rang 3
    minuteries.armer(5, 11); // rang 4, au-delà du saut
    // Échéance 2 : 8 (rang 1) puis 6 (rang 3) ; échéance 7 : 9 (rang 0) puis 7 (rang 2).
    assert.deepEqual(minuteries.declencherTour(10), [8, 6, 9, 7]);
    assert.deepEqual(minuteries.declencherTour(11), [5]);
  });

  test("un saut au-delà de la roue de 12 000 tours ne perd rien", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, TAILLE_ROUE + 5);
    minuteries.armer(2, 3);
    minuteries.armer(3, TAILLE_ROUE - 1);
    minuteries.armer(4, 3 * TAILLE_ROUE);
    assert.deepEqual(minuteries.declencherTour(2 * TAILLE_ROUE), [2, 3, 1]);
    assert.deepEqual(minuteries.declencherTour(3 * TAILLE_ROUE - 1), []);
    assert.deepEqual(minuteries.declencherTour(3 * TAILLE_ROUE), [4]);
  });

  test("les grands identifiants sont gardés tels quels", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(Number.MAX_SAFE_INTEGER, 1);
    minuteries.armer(0, 1);
    assert.deepEqual(minuteries.declencherTour(1), [Number.MAX_SAFE_INTEGER, 0]);
  });
});

describe("brique 2 : les entrées mal formées", () => {
  // Valeurs qui ne sont pas des nombres : TypeError.
  const PAS_DES_NOMBRES: readonly unknown[] = ["3", null, undefined, true, {}, [1], 3n];
  // Nombres qui ne sont pas des entiers d'au moins 0 : RangeError.
  const NOMBRES_INTERDITS: readonly number[] = [
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ];

  const ID_TYPE = { name: "TypeError", message: "Brique 2 : l'identifiant doit être un nombre" };
  const ID_VALEUR = {
    name: "RangeError",
    message: "Brique 2 : l'identifiant doit être un entier positif ou nul",
  };
  const ECHEANCE_TYPE = { name: "TypeError", message: "Brique 2 : l'échéance doit être un nombre" };
  const ECHEANCE_VALEUR = {
    name: "RangeError",
    message: "Brique 2 : l'échéance doit être un entier positif ou nul",
  };
  const TOUR_TYPE = { name: "TypeError", message: "Brique 2 : le tour doit être un nombre" };
  const TOUR_VALEUR = {
    name: "RangeError",
    message: "Brique 2 : le tour doit être un entier positif ou nul",
  };

  test("un identifiant qui n'est pas un nombre lève une TypeError, dans les trois opérations", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    for (const id of PAS_DES_NOMBRES) {
      assert.throws(() => minuteries.armer(id, 5), ID_TYPE, `armer(${String(id)})`);
      assert.throws(() => minuteries.reporter(id, 5), ID_TYPE, `reporter(${String(id)})`);
      assert.throws(() => minuteries.annuler(id), ID_TYPE, `annuler(${String(id)})`);
    }
  });

  test("un identifiant non entier, négatif, NaN ou trop grand lève une RangeError", () => {
    const minuteries = creerMinuteries();
    for (const id of NOMBRES_INTERDITS) {
      assert.throws(() => minuteries.armer(id, 5), ID_VALEUR, `armer(${id})`);
      assert.throws(() => minuteries.reporter(id, 5), ID_VALEUR, `reporter(${id})`);
      assert.throws(() => minuteries.annuler(id), ID_VALEUR, `annuler(${id})`);
    }
  });

  test("une échéance qui n'est pas un nombre lève une TypeError", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    minuteries.armer(1, 10); // pour que le report vise une minuterie en cours
    for (const echeance of PAS_DES_NOMBRES) {
      assert.throws(
        () => minuteries.armer(2, echeance),
        ECHEANCE_TYPE,
        `armer(2, ${String(echeance)})`,
      );
      assert.throws(
        () => minuteries.reporter(1, echeance),
        ECHEANCE_TYPE,
        `reporter(1, ${String(echeance)})`,
      );
    }
  });

  test("une échéance non entière, négative, NaN ou trop grande lève une RangeError", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 10);
    for (const echeance of NOMBRES_INTERDITS) {
      assert.throws(() => minuteries.armer(2, echeance), ECHEANCE_VALEUR, `armer(2, ${echeance})`);
      assert.throws(
        () => minuteries.reporter(1, echeance),
        ECHEANCE_VALEUR,
        `reporter(1, ${echeance})`,
      );
    }
  });

  test("un tour qui n'est pas un nombre lève une TypeError", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    for (const tour of PAS_DES_NOMBRES) {
      assert.throws(() => minuteries.declencherTour(tour), TOUR_TYPE, `tour ${String(tour)}`);
    }
  });

  test("un tour non entier, négatif, NaN ou trop grand lève une RangeError", () => {
    const minuteries = creerMinuteries();
    for (const tour of NOMBRES_INTERDITS) {
      assert.throws(() => minuteries.declencherTour(tour), TOUR_VALEUR, `tour ${tour}`);
    }
  });

  test("l'identifiant se vérifie avant l'échéance : la première faute donne l'erreur", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    assert.throws(() => minuteries.armer("1", "5"), ID_TYPE);
    assert.throws(() => minuteries.armer(-1, "5"), ID_VALEUR);
    assert.throws(() => minuteries.reporter(1.5, Number.NaN), ID_VALEUR);
  });

  test("une entrée refusée ne laisse aucune trace", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    assert.throws(() => minuteries.armer(1, -3), ECHEANCE_VALEUR);
    assert.throws(() => minuteries.armer(1, "3"), ECHEANCE_TYPE);
    assert.throws(() => minuteries.declencherTour(Number.NaN), TOUR_VALEUR);
    // 1 n'est pas en cours (l'armer marche) et aucun tour n'est passé (0 est permis).
    minuteries.armer(1, 0);
    assert.deepEqual(minuteries.declencherTour(0), [1]);
  });
});

// =============================================================================
// 3. Le test de propriété : la brique contre un modèle naïf
// =============================================================================
//
// Le modèle garde les minuteries en cours dans une simple liste. À chaque tour,
// il prend celles dont l'échéance est atteinte et les trie par échéance puis
// par rang : O(n log n) par tour, trop lent pour le serveur, mais si simple
// qu'on peut le vérifier à l'œil. La brique doit rendre exactement la même
// chose, opération par opération.

/** Une minuterie en cours dans le modèle naïf. */
interface MinuterieModele {
  id: number;
  echeance: number;
  rang: number;
}

/**
 * Le modèle naïf des minuteries : une liste, triée seulement au déclenchement.
 * Il suppose des entrées valides ; c'est le test qui les fabrique.
 */
class ModeleNaif {
  enCours: MinuterieModele[] = [];
  prochainRang = 0;
  dernierTour = -1;

  /** Vrai si la minuterie est en cours. O(n). */
  estEnCours(id: number): boolean {
    return this.enCours.some((m) => m.id === id);
  }

  /** Arme une minuterie qui n'est pas en cours, avec le rang suivant. O(1). */
  armer(id: number, echeance: number): void {
    this.enCours.push({ id, echeance, rang: this.prochainRang });
    this.prochainRang++;
  }

  /** Change l'échéance, garde le rang ; false si la minuterie n'est pas en cours. O(n). */
  reporter(id: number, echeance: number): boolean {
    const minuterie = this.enCours.find((m) => m.id === id);
    if (minuterie === undefined) return false;
    minuterie.echeance = echeance;
    return true;
  }

  /** Retire la minuterie ; false si elle n'est pas en cours. O(n). */
  annuler(id: number): boolean {
    const avant = this.enCours.length;
    this.enCours = this.enCours.filter((m) => m.id !== id);
    return this.enCours.length < avant;
  }

  /** Sort les minuteries d'échéance <= tour, par échéance puis rang. O(n log n). */
  declencherTour(tour: number): number[] {
    const sorties = this.enCours.filter((m) => m.echeance <= tour);
    this.enCours = this.enCours.filter((m) => m.echeance > tour);
    sorties.sort((a, b) => a.echeance - b.echeance || a.rang - b.rang);
    this.dernierTour = tour;
    return sorties.map((m) => m.id);
  }
}

describe("brique 2 : le test de propriété contre le modèle naïf", () => {
  test("le modèle naïf refait l'instance de référence", () => {
    // On vérifie le modèle avant de s'en servir comme juge.
    const modele = new ModeleNaif();
    for (const { id, echeance } of DEPART_REFERENCE) modele.armer(id, echeance);
    const sorties: number[][] = [];
    modele.reporter(6, 4);
    sorties.push(modele.declencherTour(0));
    modele.annuler(4);
    sorties.push(modele.declencherTour(1));
    sorties.push(modele.declencherTour(2));
    modele.armer(4, 5);
    modele.reporter(1, 3);
    sorties.push(modele.declencherTour(3));
    assert.equal(modele.reporter(7, 6), false);
    sorties.push(modele.declencherTour(4));
    sorties.push(modele.declencherTour(5));
    assert.deepEqual(sorties, [[], [], [7, 3], [1], [6, 2], [5, 4]]);
  });

  test("600 opérations mêlées à graine fixe : mêmes déclenchements, même ordre, aucun doublon", () => {
    const alea = creerAlea(2026, "test-brique2");
    const minuteries = creerMinuteries();
    const modele = new ModeleNaif();
    // Peu d'identifiants et des échéances proches : beaucoup d'égalités
    // d'échéance, de reports et de réarmements du même identifiant.
    const NOMBRE_IDS = 20;
    let declenchements = 0;
    // Tenu à part du modèle : les identifiants armés et pas encore sortis ni
    // annulés. Une sortie doit en faire partie, puis le quitte : un identifiant
    // ne peut donc pas sortir deux fois sans avoir été réarmé entre-temps.
    const armesPasSortis = new Set<number>();

    for (let pas = 0; pas < 600; pas++) {
      const id = alea.entier(0, NOMBRE_IDS - 1);
      const echeance = modele.dernierTour + alea.entier(1, 8);
      const tirage = alea.reel();
      const trace = `pas ${pas}`;

      if (tirage < 0.35) {
        if (modele.estEnCours(id)) {
          assert.throws(() => minuteries.armer(id, echeance), RangeError, trace);
        } else {
          minuteries.armer(id, echeance);
          modele.armer(id, echeance);
          armesPasSortis.add(id);
        }
      } else if (tirage < 0.55) {
        assert.equal(minuteries.reporter(id, echeance), modele.reporter(id, echeance), trace);
      } else if (tirage < 0.65) {
        assert.equal(minuteries.annuler(id), modele.annuler(id), trace);
        armesPasSortis.delete(id);
      } else {
        const tour = modele.dernierTour + alea.entier(1, 3);
        const attendu = modele.declencherTour(tour);
        const obtenu = minuteries.declencherTour(tour);
        assert.deepEqual(obtenu, attendu, `${trace}, tour ${tour}`);
        for (const sorti of obtenu) {
          assert.ok(armesPasSortis.has(sorti), `${trace} : ${sorti} sort sans être armée`);
          armesPasSortis.delete(sorti);
        }
        declenchements += obtenu.length;
      }
    }

    // On vide tout ce qui reste, d'un seul saut.
    const fin = modele.dernierTour + 100;
    assert.deepEqual(minuteries.declencherTour(fin), modele.declencherTour(fin));
    // Le test a bien exercé la brique (garde-fou contre un tirage dégénéré).
    assert.ok(declenchements > 50, `seulement ${declenchements} déclenchements`);
  });
});
