// Tests du harness (bench/harness.ts, issue #10).
//
// Ce qu'on protège : le chiffre que l'équipe rendra au client. La question est
// « le 95e centile des 400 tours reste-t-il sous 50 ms ? » : si la médiane ou le
// 95e centile sont mal calculés, ou si le CSV est illisible, toute la réponse
// est fausse. Chaque série ci-dessous est calculée à la main, le calcul est écrit
// en commentaire pour qu'on puisse le refaire au tableau.
//
// Les tests tournent sans --expose-gc : la mesure doit marcher quand même (elle
// le signale, sans planter). Le CSV s'écrit dans un dossier temporaire du
// système, jamais dans le dépôt, et ce dossier est effacé à la fin.

import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, describe, test } from "node:test";
import { centile95, ecrireCsv, mediane, mesurer, mesurerFonctionVide } from "../bench/harness.ts";
import type { CelluleCsv } from "../src/contrat.ts";

/** Toutes les erreurs du harness commencent par le nom de la pièce. */
const DEBUT_MESSAGE = /^Harness : /;

/**
 * Les entiers de 1 à n, dans un ordre mélangé mais fixe (aucun aléa) :
 * la valeur de rang k dans la série triée vaut k, donc lire le 95e centile,
 * c'est lire directement le rang choisi.
 * Le mélange : k -> ((k x pas) mod n) + 1 parcourt 0..n-1 une seule fois quand
 * pas et n n'ont pas de diviseur commun (ici pas = 37, premier, et n ne le
 * contient pas).
 */
function entiersMelanges(n: number): number[] {
  const serie: number[] = [];
  for (let k = 0; k < n; k++) serie.push(((k * 37) % n) + 1);
  return serie;
}

// =============================================================================
// La médiane
// =============================================================================

describe("mediane", () => {
  test("série impaire non triée : la valeur du milieu", () => {
    // [5, 1, 4, 2, 3] triée : [1, 2, 3, 4, 5] ; n = 5, le milieu est le 3e : 3.
    assert.equal(mediane([5, 1, 4, 2, 3]), 3);
  });

  test("série paire : la moyenne des deux valeurs du milieu", () => {
    // [4, 1, 3, 2] triée : [1, 2, 3, 4] ; n = 4, milieu entre le 2e et le 3e :
    // (2 + 3) / 2 = 2,5.
    assert.equal(mediane([4, 1, 3, 2]), 2.5);
  });

  test("série paire de durées à virgule", () => {
    // [2,5 ; 1,5] triée : [1,5 ; 2,5] ; (1,5 + 2,5) / 2 = 2.
    assert.equal(mediane([2.5, 1.5]), 2);
  });

  test("le tri est numérique, pas alphabétique", () => {
    // Trié comme du texte, [10, 9, 100] donnerait [10, 100, 9] et la médiane 100.
    // Trié comme des nombres : [9, 10, 100], la médiane est 10.
    assert.equal(mediane([10, 9, 100]), 10);
  });

  test("une seule valeur : cette valeur", () => {
    assert.equal(mediane([7]), 7);
  });

  test("valeurs toutes égales : cette valeur", () => {
    assert.equal(mediane([5, 5, 5, 5]), 5);
  });

  test("la série reçue n'est pas modifiée", () => {
    const serie = [5, 1, 4, 2, 3];
    mediane(serie);
    assert.deepEqual(serie, [5, 1, 4, 2, 3]);
    // Un tableau gelé : trier en place lèverait une TypeError.
    assert.equal(mediane(Object.freeze([3, 1, 2])), 2);
  });
});

// =============================================================================
// Le 95e centile (rang le plus proche : rang Math.ceil(0,95 x n), compté à partir de 1)
// =============================================================================

describe("centile95", () => {
  test("n = 1 : rang ceil(0,95) = 1, la valeur elle-même", () => {
    assert.equal(centile95([42]), 42);
  });

  test("n = 20 : rang ceil(19) = 19, l'avant-dernière valeur triée", () => {
    // 20..1 triée : [1, 2, ..., 20] ; 0,95 x 20 = 19, rang 19 : la valeur 19.
    const serie = Array.from({ length: 20 }, (_, i) => 20 - i);
    assert.equal(centile95(serie), 19);
  });

  test("n = 21 : rang ceil(19,95) = 20, on arrondit vers le haut", () => {
    // 0,95 x 21 = 19,95 ; arrondi au-dessus : rang 20. Arrondir au plus proche
    // donnerait aussi 20, mais tronquer donnerait 19 : ce test l'interdit.
    assert.equal(centile95(entiersMelanges(21)), 20);
  });

  test("n = 100 : rang ceil(95) = 95", () => {
    // Les entiers 1..100 mélangés ; triés, le rang 95 porte la valeur 95.
    assert.equal(centile95(entiersMelanges(100)), 95);
  });

  test("n = 400, le nombre de tours : rang ceil(380) = 380", () => {
    // Les entiers 1..400 mélangés : la durée du tour de rang k (trié) vaut k ms.
    // 0,95 x 400 = 380 : on lit le 380e tour le plus rapide, soit 380.
    // Les 20 tours plus lents (381 à 400) sont les 5 % qu'on laisse passer :
    // « 95 tours sur 100 » sont à 380 ms ou moins.
    const serie = entiersMelanges(400);
    const p95 = centile95(serie);
    assert.equal(p95, 380);
    assert.equal(serie.filter((d) => d <= p95).length, 380);
    assert.equal(serie.filter((d) => d > p95).length, 20);
  });

  test("valeurs toutes égales : cette valeur", () => {
    assert.equal(centile95([3, 3, 3, 3, 3]), 3);
  });

  test("série non triée de durées à virgule", () => {
    // n = 4 : 0,95 x 4 = 3,8, rang 4 ; triée : [0,1 ; 0,4 ; 2,5 ; 12,75], la 4e.
    assert.equal(centile95([2.5, 12.75, 0.1, 0.4]), 12.75);
  });

  test("la série reçue n'est pas modifiée", () => {
    const serie = entiersMelanges(20);
    const copie = [...serie];
    centile95(serie);
    assert.deepEqual(serie, copie);
    assert.equal(centile95(Object.freeze(entiersMelanges(20))), 19);
  });
});

// =============================================================================
// Les erreurs des statistiques
// =============================================================================

describe("les erreurs des statistiques", () => {
  for (const [nom, statistique] of [
    ["mediane", mediane],
    ["centile95", centile95],
  ] as const) {
    test(`${nom} : pas un tableau, TypeError`, () => {
      const appeler = statistique as (valeurs: unknown) => number;
      for (const mauvais of [undefined, null, 3, "1;2;3", { length: 2, 0: 1, 1: 2 }]) {
        assert.throws(() => appeler(mauvais), { name: "TypeError", message: DEBUT_MESSAGE });
      }
    });

    test(`${nom} : série vide, RangeError`, () => {
      assert.throws(() => statistique([]), { name: "RangeError", message: DEBUT_MESSAGE });
    });

    test(`${nom} : valeur qui n'est pas un nombre fini, RangeError`, () => {
      for (const mauvais of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        assert.throws(() => statistique([1, mauvais, 3]), {
          name: "RangeError",
          message: DEBUT_MESSAGE,
        });
      }
    });

    test(`${nom} : valeur qui n'est pas un nombre (texte, null), RangeError`, () => {
      // Le contrat range « valeur qui n'est pas un nombre fini » en RangeError :
      // "3" ou null dans la série ne sont pas des nombres finis.
      const appeler = statistique as (valeurs: unknown) => number;
      for (const mauvais of ["3", null, undefined]) {
        assert.throws(() => appeler([1, mauvais, 3]), {
          name: "RangeError",
          message: DEBUT_MESSAGE,
        });
      }
    });
  }
});

// =============================================================================
// La mesure
// =============================================================================

/** Une fonction à mesurer qui compte ses appels et rend toujours la même somme. */
function fonctionComptee(controle: number): { fonction: () => number; appels: () => number } {
  let appels = 0;
  return {
    fonction: () => {
      appels++;
      return controle;
    },
    appels: () => appels,
  };
}

describe("mesurer", () => {
  test("appelle la fonction échauffement + répétitions fois", () => {
    // 3 appels de chauffe + 5 appels mesurés = 8 appels.
    const compteur = fonctionComptee(1);
    mesurer("compte", compteur.fonction, { echauffement: 3, repetitions: 5 });
    assert.equal(compteur.appels(), 8);
  });

  test("sans échauffement : seulement les répétitions", () => {
    const compteur = fonctionComptee(1);
    mesurer("sans-chauffe", compteur.fonction, { echauffement: 0, repetitions: 1 });
    assert.equal(compteur.appels(), 1);
  });

  test("le résultat : le nom, une durée par répétition, finie et positive ou nulle", () => {
    const resultat = mesurer("vide", () => 0, { echauffement: 2, repetitions: 7 });
    assert.equal(resultat.nom, "vide");
    assert.equal(resultat.dureesMs.length, 7);
    for (const duree of resultat.dureesMs) {
      assert.ok(Number.isFinite(duree), `durée non finie : ${duree}`);
      assert.ok(duree >= 0, `durée négative : ${duree}`);
    }
  });

  test("la médiane et le 95e centile du résultat sont ceux de ses durées", () => {
    const resultat = mesurer("stats", () => 0, { echauffement: 0, repetitions: 20 });
    assert.equal(resultat.medianeMs, mediane(resultat.dureesMs));
    assert.equal(resultat.centile95Ms, centile95(resultat.dureesMs));
    // Le 95e centile ne peut pas être sous la médiane : rang 19 contre rangs 10 et 11.
    assert.ok(resultat.centile95Ms >= resultat.medianeMs);
  });

  test("la somme de contrôle de la fonction est consommée et rendue", () => {
    // La fonction fait un vrai calcul (1 + 2 + ... + 100 = 100 x 101 / 2 = 5050) :
    // le harness doit lire ce résultat et le rendre.
    const somme = () => {
      let total = 0;
      for (let i = 1; i <= 100; i++) total += i;
      return total;
    };
    const resultat = mesurer("somme", somme, { echauffement: 5, repetitions: 5 });
    assert.equal(resultat.controle, 5050);
  });

  test("une fonction qui ne rend pas toujours la même somme : l'erreur du contrat", () => {
    let appels = 0;
    const instable = () => {
      appels++;
      return appels;
    };
    assert.throws(() => mesurer("instable", instable, { echauffement: 0, repetitions: 3 }), {
      name: "Error",
      message: "Harness : instable ne rend pas la même somme de contrôle",
    });
  });

  test("une fonction qui rend autre chose qu'un nombre : TypeError", () => {
    // Le contrat type la fonction () => number ; undefined (une fonction qui
    // oublie son return) ou un texte ne sont pas une somme de contrôle.
    for (const rendu of [undefined, "5", null]) {
      const fonction = (() => rendu) as unknown as () => number;
      assert.throws(() => mesurer("pas-un-nombre", fonction, { echauffement: 0, repetitions: 2 }), {
        name: "TypeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("une fonction qui rend NaN : l'erreur parle de NaN, pas d'une somme qui change", () => {
    // NaN !== NaN : une comparaison naïve dirait « ne rend pas la même somme »
    // alors que la fonction rend toujours la même chose, une somme invalide.
    // Avec une seule répétition, il n'y a même rien à comparer : NaN doit quand
    // même être refusé.
    for (const options of [
      { echauffement: 0, repetitions: 3 },
      { echauffement: 0, repetitions: 1 },
    ]) {
      assert.throws(
        () => mesurer("nan", () => Number.NaN, options),
        (erreur: unknown) =>
          erreur instanceof Error &&
          DEBUT_MESSAGE.test(erreur.message) &&
          erreur.message.includes("NaN") &&
          !erreur.message.includes("ne rend pas la même somme"),
      );
    }
  });

  test("marche sans --expose-gc", () => {
    // Les tests tournent sans ce drapeau : global.gc n'existe pas. Le harness doit
    // le dire, mais mesurer quand même.
    assert.equal(typeof (globalThis as { gc?: unknown }).gc, "undefined");
    const resultat = mesurer("sans-gc", () => 0, { echauffement: 1, repetitions: 3 });
    assert.equal(resultat.dureesMs.length, 3);
  });
});

describe("les erreurs de mesurer", () => {
  const appeler = mesurer as (nom: unknown, fonction: unknown, options: unknown) => unknown;

  test("nom qui n'est pas une chaîne, TypeError", () => {
    for (const mauvais of [undefined, null, 42, ["vide"]]) {
      assert.throws(() => appeler(mauvais, () => 0, { echauffement: 0, repetitions: 1 }), {
        name: "TypeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("fonction qui n'est pas une fonction, TypeError", () => {
    for (const mauvais of [undefined, null, 0, "() => 0"]) {
      assert.throws(() => appeler("vide", mauvais, { echauffement: 0, repetitions: 1 }), {
        name: "TypeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("options qui ne sont pas un objet, TypeError", () => {
    for (const mauvais of [undefined, null, 5]) {
      assert.throws(() => appeler("vide", () => 0, mauvais), {
        name: "TypeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("échauffement négatif, non entier ou non fini, RangeError", () => {
    for (const mauvais of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => mesurer("vide", () => 0, { echauffement: mauvais, repetitions: 1 }), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("zéro répétition, négatives, non entières ou non finies, RangeError", () => {
    for (const mauvais of [0, -3, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => mesurer("vide", () => 0, { echauffement: 0, repetitions: mauvais }), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("la fonction n'est jamais appelée quand les options sont refusées", () => {
    // Les entrées se valident à la frontière, avant le premier appel.
    const compteur = fonctionComptee(1);
    assert.throws(() => mesurer("vide", compteur.fonction, { echauffement: 3, repetitions: 0 }), {
      name: "RangeError",
      message: DEBUT_MESSAGE,
    });
    assert.equal(compteur.appels(), 0);
  });
});

// =============================================================================
// Le CSV
// =============================================================================

describe("ecrireCsv", () => {
  let racine = "";

  before(() => {
    racine = mkdtempSync(join(tmpdir(), "nbs-harness-"));
  });

  after(() => {
    rmSync(racine, { recursive: true, force: true });
  });

  test("en-tête, une ligne par mesure, « ; », « \\n » après chaque ligne", () => {
    const chemin = ecrireCsv(
      racine,
      "mesures.csv",
      ["nom", "repetitions", "mediane_ms", "p95_ms"],
      [
        ["vide", 400, 0.5, 12.3456],
        ["tas-binaire", 400, 2, -7.25049],
      ],
    );
    // Les entiers tels quels (400, 2), les autres avec trois décimales :
    // 0,5 -> 0.500 ; 12,3456 -> 12.346 (arrondi) ; -7,25049 -> -7.250 (le zéro final reste).
    assert.equal(
      readFileSync(chemin, "utf8"),
      "nom;repetitions;mediane_ms;p95_ms\n" +
        "vide;400;0.500;12.346\n" +
        "tas-binaire;400;2;-7.250\n",
    );
  });

  test("rend le chemin du fichier écrit, dans le dossier donné", () => {
    const chemin = ecrireCsv(racine, "chemin.csv", ["a"], [[1]]);
    assert.equal(resolve(chemin), resolve(racine, "chemin.csv"));
    assert.ok(existsSync(chemin));
  });

  test("aucune mesure : seulement l'en-tête", () => {
    const chemin = ecrireCsv(racine, "vide.csv", ["nom", "mediane_ms"], []);
    assert.equal(readFileSync(chemin, "utf8"), "nom;mediane_ms\n");
  });

  test("le dossier est créé s'il manque", () => {
    const dossier = join(racine, "absent", "resultats");
    assert.equal(existsSync(dossier), false);
    const chemin = ecrireCsv(dossier, "cree.csv", ["a", "b"], [["x", 0]]);
    assert.equal(readFileSync(chemin, "utf8"), "a;b\nx;0\n");
  });

  test("un fichier du même nom est remplacé", () => {
    writeFileSync(join(racine, "remplace.csv"), "ancien contenu\n");
    const chemin = ecrireCsv(racine, "remplace.csv", ["a"], [[1]]);
    assert.equal(readFileSync(chemin, "utf8"), "a\n1\n");
  });

  test("un nom de fichier dangereux ou mal formé est refusé, RangeError, rien n'est écrit", () => {
    const dossier = join(racine, "cible");
    const mauvais = [
      "../x.csv", // remonte d'un dossier
      join(racine, "absolu.csv"), // chemin absolu
      "", // vide
      "sous/x.csv", // un « / »
      "..\\x.csv", // un « \ » (séparateur de Windows)
      ".cache.csv", // commence par un point (fichier caché)
      "x.txt", // ne finit pas par .csv
      "x.csv.txt",
      ".csv",
      "x y.csv", // un espace
    ];
    for (const nom of mauvais) {
      assert.throws(() => ecrireCsv(dossier, nom, ["a"], [[1]]), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
    assert.equal(existsSync(join(racine, "x.csv")), false);
  });

  test("des noms de fichier corrects sont acceptés", () => {
    for (const nom of ["2026-12-02T10-00-00_brique1.csv", "A.csv", "mesure_v2.1.csv"]) {
      assert.ok(existsSync(ecrireCsv(racine, nom, ["a"], [[1]])));
    }
  });

  test("une cellule qui contient « ; » ou un saut de ligne est refusée, RangeError", () => {
    // Le contrat ne met pas de guillemets : une telle cellule casserait les
    // colonnes ou les lignes, donc elle est refusée.
    for (const cellule of ["a;b", "a\nb", "a\r\nb", ";"]) {
      assert.throws(() => ecrireCsv(racine, "cellule.csv", ["a"], [[cellule]]), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("un nom de colonne qui contient « ; » ou un saut de ligne est refusé, RangeError", () => {
    for (const colonne of ["duree;ms", "duree\nms"]) {
      assert.throws(() => ecrireCsv(racine, "entete.csv", [colonne], [[1]]), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("un nombre qui n'est pas fini est refusé, RangeError", () => {
    for (const nombre of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.throws(() => ecrireCsv(racine, "infini.csv", ["a"], [[nombre]]), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("une ligne qui n'a pas autant de cellules que l'en-tête est refusée, RangeError", () => {
    for (const ligne of [[1], [1, 2, 3], []]) {
      assert.throws(() => ecrireCsv(racine, "largeur.csv", ["a", "b"], [ligne]), {
        name: "RangeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("des arguments du mauvais type, TypeError", () => {
    const appeler = ecrireCsv as (
      dossier: unknown,
      nomFichier: unknown,
      entete: unknown,
      lignes: unknown,
    ) => string;
    const cas: unknown[][] = [
      [42, "t.csv", ["a"], [[1]]], // dossier pas une chaîne
      [racine, 42, ["a"], [[1]]], // nom pas une chaîne
      [racine, "t.csv", "a", [[1]]], // en-tête pas un tableau
      [racine, "t.csv", ["a"], "1"], // lignes pas un tableau
    ];
    for (const [dossier, nom, entete, lignes] of cas) {
      assert.throws(() => appeler(dossier, nom, entete, lignes), {
        name: "TypeError",
        message: DEBUT_MESSAGE,
      });
    }
  });

  test("un en-tête vide est refusé, RangeError", () => {
    // Zéro colonne : le fichier n'aurait qu'une ligne vide, ce n'est pas un CSV.
    assert.throws(() => ecrireCsv(racine, "sans-colonne.csv", [], []), {
      name: "RangeError",
      message: DEBUT_MESSAGE,
    });
  });

  test("les vérifications suivent l'ordre des paramètres : la première faute gagne", () => {
    // Règle du contrat : « les arguments se vérifient dans l'ordre des
    // paramètres : la première faute trouvée donne l'erreur ». Chaque cas a deux
    // fautes ; l'erreur attendue est celle du paramètre qui vient en premier.
    const appeler = ecrireCsv as (
      dossier: unknown,
      nomFichier: unknown,
      entete: unknown,
      lignes: unknown,
    ) => string;
    const cas: [unknown[], string, string][] = [
      // dossier (pas une chaîne) avant nom (dangereux) : TypeError du dossier
      [[42, "../x.csv", ["a"], [[1]]], "TypeError", "dossier puis nom"],
      // nom (dangereux) avant en-tête (pas un tableau) : RangeError du nom
      [[racine, "../x.csv", "a", [[1]]], "RangeError", "nom puis en-tête"],
      // en-tête (vide) avant lignes (pas un tableau) : RangeError de l'en-tête
      [[racine, "a.csv", [], "1"], "RangeError", "en-tête vide puis lignes"],
      // en-tête (colonne avec « ; ») avant lignes (pas un tableau) : RangeError
      [[racine, "a.csv", ["a;b"], "1"], "RangeError", "colonne avec ; puis lignes"],
    ];
    for (const [[dossier, nom, entete, lignes], erreur, quoi] of cas) {
      assert.throws(
        () => appeler(dossier, nom, entete, lignes),
        { name: erreur, message: DEBUT_MESSAGE },
        quoi,
      );
    }
  });

  test("« a..b.csv » est refusé : pas de « .. » dans le nom, RangeError", () => {
    // La regex du contrat laisse passer « a..b.csv », mais son texte dit « pas de .. ».
    assert.throws(() => ecrireCsv(racine, "a..b.csv", ["a"], [[1]]), {
      name: "RangeError",
      message: DEBUT_MESSAGE,
    });
    assert.equal(existsSync(join(racine, "a..b.csv")), false);
  });

  test("une case vide (tableau à trou ou undefined) est refusée, rien n'est écrit", () => {
    // Sans ce refus, [1, <trou>, 3] s'écrirait « 1;;3 » : une mesure perdue en
    // silence. Une case vide n'est ni un texte ni un nombre (TypeError) ; on
    // accepte aussi RangeError, le contrat ne tranche pas entre les deux.
    const aTrou: CelluleCsv[] = new Array(3);
    aTrou[0] = 1;
    aTrou[2] = 3;
    const avecUndefined = [1, undefined, 3] as unknown as CelluleCsv[];
    for (const [ligne, nom] of [
      [aTrou, "trou.csv"],
      [avecUndefined, "undefined.csv"],
    ] as const) {
      assert.throws(
        () => ecrireCsv(racine, nom, ["a", "b", "c"], [ligne]),
        (erreur: unknown) =>
          (erreur instanceof TypeError || erreur instanceof RangeError) &&
          DEBUT_MESSAGE.test(erreur.message),
      );
      assert.equal(existsSync(join(racine, nom)), false);
    }
  });
});

// =============================================================================
// La mesure d'une fonction vide (le « fini quand » du ticket)
// =============================================================================

describe("mesurerFonctionVide", () => {
  let racine = "";

  before(() => {
    racine = mkdtempSync(join(tmpdir(), "nbs-fonction-vide-"));
  });

  after(() => {
    rmSync(racine, { recursive: true, force: true });
  });

  test("écrit un CSV horodaté par la date reçue, avec l'en-tête et une ligne", () => {
    // Date fixe : 2026-12-02T15:04:05.123Z -> « 2026-12-02T15-04-05 » (ni « : »
    // ni « . », interdits par le nom de fichier du contrat).
    const chemin = mesurerFonctionVide(racine, new Date("2026-12-02T15:04:05.123Z"));
    assert.equal(resolve(chemin), resolve(racine, "2026-12-02T15-04-05_fonction-vide.csv"));

    const lignes = readFileSync(chemin, "utf8").split("\n");
    // En-tête, une ligne de mesure, puis la chaîne vide laissée par le « \n » final.
    assert.equal(lignes.length, 3);
    assert.equal(lignes[0], "nom;repetitions;mediane_ms;p95_ms;controle");
    // 400 répétitions (les 400 tours), une durée entière ou à trois décimales,
    // et la somme de contrôle 0 de la fonction vide.
    assert.match(lignes[1] ?? "", /^fonction-vide;400;\d+(\.\d{3})?;\d+(\.\d{3})?;0$/);
    assert.equal(lignes[2], "");
  });
});
