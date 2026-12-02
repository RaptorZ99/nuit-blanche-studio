// Tests de l'aléa à graine (bench/generateur/alea.ts, issue #2).
//
// Ce qu'on protège : « même graine, mêmes empreintes » (CLAUDE.md). Si l'aléa
// change d'une machine à l'autre, ou si le générateur d'une brique décale les
// tirages d'une autre, les fichiers de données changent et les mesures ne se
// comparent plus. Chaque test tire ses nombres avec une graine fixe : il donne
// le même verdict à chaque lancement, il ne peut pas « clignoter ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";

/** Tire n réels d'un aléa : de quoi comparer deux suites d'un coup d'œil. */
function tirerReels(alea: { reel(): number }, n: number): number[] {
  const suite: number[] = [];
  for (let i = 0; i < n; i++) suite.push(alea.reel());
  return suite;
}

describe("la reproductibilité", () => {
  test("même graine et même flux donnent la même suite", () => {
    assert.deepEqual(
      tirerReels(creerAlea(2026, "brique1"), 1000),
      tirerReels(creerAlea(2026, "brique1"), 1000),
    );
  });

  test("deux graines voisines donnent des suites différentes", () => {
    assert.notDeepEqual(
      tirerReels(creerAlea(2026, "brique1"), 20),
      tirerReels(creerAlea(2027, "brique1"), 20),
    );
  });

  test("les premiers tirages sont figés, sur toute machine", () => {
    // Valeurs relevées sur la première version de l'aléa. Si ce test casse,
    // l'aléa a changé : toutes les données générées changent avec lui, et les
    // mesures déjà faites ne se comparent plus. C'est une décision d'équipe.
    const alea = creerAlea(2026, "brique1");
    assert.deepEqual(
      [alea.entier(0, 999_999), alea.entier(0, 999_999), alea.entier(0, 999_999)],
      [270596, 663114, 944118],
    );
  });

  test("la graine 0 et la plus grande graine sont acceptées", () => {
    assert.equal(tirerReels(creerAlea(0, "brique1"), 5).length, 5);
    assert.equal(tirerReels(creerAlea(4_294_967_295, "brique1"), 5).length, 5);
  });
});

describe("les flux", () => {
  test("deux flux de la même graine donnent des suites différentes", () => {
    assert.notDeepEqual(
      tirerReels(creerAlea(2026, "brique1"), 20),
      tirerReels(creerAlea(2026, "brique2"), 20),
    );
  });

  test("tirer plus dans un flux ne change pas l'autre", () => {
    const reference = tirerReels(creerAlea(2026, "brique3"), 100);

    // Même début de partie, mais cette fois le flux de la brique 4 tire
    // beaucoup avant et entre les tirages de la brique 3.
    const brique3 = creerAlea(2026, "brique3");
    const brique4 = creerAlea(2026, "brique4");
    tirerReels(brique4, 5000);
    const suite: number[] = [];
    for (let i = 0; i < 100; i++) {
      suite.push(brique3.reel());
      brique4.entier(1, 6);
    }
    assert.deepEqual(suite, reference);
  });
});

describe("les réels", () => {
  test("ils sont dans [0, 1) et couvrent tout l'intervalle", () => {
    const suite = tirerReels(creerAlea(2026, "reels"), 10_000);
    assert.ok(suite.every((x) => x >= 0 && x < 1));
    assert.ok(Math.min(...suite) < 0.01);
    assert.ok(Math.max(...suite) > 0.99);
  });
});

describe("les entiers", () => {
  test("ils respectent leurs bornes, bornes comprises", () => {
    const alea = creerAlea(2026, "entiers");
    const vus = new Set<number>();
    for (let i = 0; i < 10_000; i++) {
      const n = alea.entier(1, 6);
      assert.ok(Number.isInteger(n) && n >= 1 && n <= 6, `tirage hors bornes : ${n}`);
      vus.add(n);
    }
    assert.deepEqual([...vus].sort(), [1, 2, 3, 4, 5, 6]);
  });

  test("des bornes négatives marchent aussi", () => {
    const alea = creerAlea(2026, "entiers");
    for (let i = 0; i < 1000; i++) {
      const n = alea.entier(-3, 3);
      assert.ok(Number.isInteger(n) && n >= -3 && n <= 3);
    }
  });

  test("des bornes égales donnent toujours cette valeur", () => {
    const alea = creerAlea(2026, "entiers");
    for (let i = 0; i < 100; i++) assert.equal(alea.entier(5, 5), 5);
  });
});

describe("la chance", () => {
  test("une probabilité nulle ne réussit jamais, une probabilité 1 toujours", () => {
    const alea = creerAlea(2026, "chance");
    for (let i = 0; i < 1000; i++) {
      assert.equal(alea.chance(0), false);
      assert.equal(alea.chance(1), true);
    }
  });

  test("sur 10 000 tirages, une chance de 30 % réussit environ 3 000 fois", () => {
    const alea = creerAlea(2026, "chance");
    let reussites = 0;
    for (let i = 0; i < 10_000; i++) if (alea.chance(0.3)) reussites++;
    assert.ok(reussites > 2800 && reussites < 3200, `${reussites} réussites`);
  });
});

describe("choisir et mélanger", () => {
  test("choisir rend un élément de la liste, et chacun peut sortir", () => {
    const alea = creerAlea(2026, "choisir");
    const liste = ["plaine", "forêt", "colline"];
    const vus = new Set<string>();
    for (let i = 0; i < 300; i++) vus.add(alea.choisir(liste));
    assert.deepEqual([...vus].sort(), [...liste].sort());
  });

  test("mélanger rend une permutation sans modifier l'entrée", () => {
    const alea = creerAlea(2026, "melanger");
    const entree = Array.from({ length: 20 }, (_, i) => i);
    const copie = [...entree];
    const melange = alea.melanger(entree);
    assert.deepEqual(entree, copie, "l'entrée a été modifiée");
    assert.notEqual(melange, entree, "il faut un nouveau tableau");
    assert.deepEqual(
      [...melange].sort((a, b) => a - b),
      copie,
    );
    assert.notDeepEqual(melange, copie, "20 éléments restés en place : pas mélangé");
  });

  test("mélanger une liste vide ou d'un élément", () => {
    const alea = creerAlea(2026, "melanger");
    assert.deepEqual(alea.melanger([]), []);
    assert.deepEqual(alea.melanger(["seul"]), ["seul"]);
  });
});

describe("le choix pondéré", () => {
  test("chaque valeur sort selon son poids : 60, 28, 10, 2", () => {
    const alea = creerAlea(2026, "pondere");
    const compte = new Map<string, number>();
    const raretes = ["commun", "rare", "epique", "legendaire"];
    for (let i = 0; i < 10_000; i++) {
      const r = alea.choisirPondere(raretes, [60, 28, 10, 2]);
      compte.set(r, (compte.get(r) ?? 0) + 1);
    }
    // Tolérance large : on vérifie la proportion, pas le hasard au tirage près.
    const attendu = { commun: 6000, rare: 2800, epique: 1000, legendaire: 200 };
    for (const [rarete, n] of Object.entries(attendu)) {
      const vu = compte.get(rarete) ?? 0;
      assert.ok(Math.abs(vu - n) < n * 0.1 + 30, `${rarete} : ${vu} au lieu de ${n} environ`);
    }
  });

  test("un poids nul ne sort jamais, des poids à virgule marchent", () => {
    const alea = creerAlea(2026, "pondere");
    for (let i = 0; i < 1000; i++) {
      assert.notEqual(alea.choisirPondere(["a", "b", "c"], [0.3, 0, 0.7]), "b");
      assert.equal(alea.choisirPondere(["x", "seul"], [0, 5]), "seul");
    }
  });

  test("il consomme un seul tirage, comme choisir", () => {
    const a = creerAlea(2026, "pondere");
    const b = creerAlea(2026, "pondere");
    a.choisirPondere(["a", "b"], [1, 1]);
    b.reel();
    assert.equal(a.reel(), b.reel());
  });

  test("l'ajouter n'a pas changé les autres tirages", () => {
    const alea = creerAlea(2026, "brique1");
    assert.equal(alea.entier(0, 999_999), 270596);
  });
});

describe("les erreurs explicites", () => {
  // Les appels volontairement faux passent par « as unknown as » : TypeScript
  // les refuserait, mais un fichier JSON ou un testeur peut les produire.
  const alea = creerAlea(2026, "erreurs");

  test("une graine non entière, négative, trop grande ou absurde", () => {
    for (const graine of [1.5, -1, 4_294_967_296, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => creerAlea(graine, "brique1"), RangeError, `graine ${graine}`);
    }
    assert.throws(() => creerAlea("2026" as unknown as number, "brique1"), TypeError);
  });

  test("un flux qui n'est pas une chaîne, ou vide", () => {
    assert.throws(() => creerAlea(2026, 3 as unknown as string), TypeError);
    assert.throws(() => creerAlea(2026, ""), RangeError);
  });

  test("des bornes inversées, non entières ou trop écartées", () => {
    assert.throws(() => alea.entier(6, 1), RangeError);
    assert.throws(() => alea.entier(1.5, 3), RangeError);
    assert.throws(() => alea.entier(0, 4_294_967_296), RangeError);
    assert.throws(() => alea.entier("1" as unknown as number, 3), TypeError);
  });

  test("une probabilité hors de [0, 1]", () => {
    for (const p of [-0.1, 1.5, Number.NaN]) {
      assert.throws(() => alea.chance(p), RangeError, `probabilité ${p}`);
    }
    assert.throws(() => alea.chance("0.5" as unknown as number), TypeError);
  });

  test("choisir dans une liste vide, ou dans autre chose qu'une liste", () => {
    assert.throws(() => alea.choisir([]), { name: "RangeError", message: /^Aléa : .*vide/ });
    assert.throws(() => alea.choisir(null as unknown as string[]), TypeError);
  });

  test("mélanger autre chose qu'une liste", () => {
    assert.throws(() => alea.melanger("abc" as unknown as string[]), TypeError);
  });

  test("un choix pondéré mal formé", () => {
    const valeurs = ["a", "b"];
    assert.throws(() => alea.choisirPondere(valeurs, [1, -1]), {
      name: "RangeError",
      message: /^Aléa : .*négatif/,
    });
    assert.throws(() => alea.choisirPondere(valeurs, [0, 0]), {
      name: "RangeError",
      message: /^Aléa : .*somme/,
    });
    assert.throws(() => alea.choisirPondere(valeurs, [1]), {
      name: "RangeError",
      message: /^Aléa : .*longueur/,
    });
    assert.throws(() => alea.choisirPondere([], []), RangeError);
    assert.throws(() => alea.choisirPondere(valeurs, [1, Number.NaN]), RangeError);
    assert.throws(() => alea.choisirPondere(valeurs, [1, Number.POSITIVE_INFINITY]), RangeError);
    assert.throws(() => alea.choisirPondere(valeurs, [1, "2" as unknown as number]), TypeError);
    assert.throws(() => alea.choisirPondere("ab" as unknown as string[], [1, 1]), TypeError);
    assert.throws(() => alea.choisirPondere(valeurs, null as unknown as number[]), TypeError);
  });
});
