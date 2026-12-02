// Garde-fou du dépôt : « aucun aléa sans graine » (CLAUDE.md, règles du code).
//
// Deux règles, vérifiées en lisant le texte des fichiers TypeScript :
// - aucun tirage aléatoire non reproductible (la fonction random de Math)
//   dans src/, bench/ et tests/ : tout aléa passe par le générateur à graine ;
// - aucune lecture d'horloge dans les briques ni dans le générateur : leurs
//   résultats ne doivent dépendre que des données. Le harness et la boucle des
//   tours, eux, ont le droit de chronométrer.
//
// Pour que ce fichier ne se signale pas lui-même, il n'écrit jamais un appel
// interdit en toutes lettres : les motifs sont des expressions régulières dont
// le texte source ne se reconnaît pas (« Math\s*\.\s*random » ne contient pas
// le point juste après « Math »), et les exemples sont recollés par
// concaténation.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, test } from "node:test";

/** Un motif interdit et le nom lisible qu'on affiche quand il est trouvé. */
interface Motif {
  nom: string;
  regle: RegExp;
}

/** Un appel interdit trouvé : quoi, et à quelle ligne (comptée à partir de 1). */
interface Trouvaille {
  nom: string;
  ligne: number;
}

const RACINE = resolve(import.meta.dirname, "..");

const ALEA: Motif[] = [{ nom: "aléa : Math random", regle: /\bMath\s*\.\s*random\b/ }];

const HORLOGE: Motif[] = [
  { nom: "horloge : Date now", regle: /\bDate\s*\.\s*now\b/ },
  { nom: "horloge : constructeur Date", regle: /\bnew\s+Date\b/ },
  { nom: "horloge : performance now", regle: /\bperformance\s*\.\s*now\b/ },
];

/**
 * Cherche les appels interdits dans un texte, ligne par ligne.
 *
 * Pourquoi ligne par ligne : le message d'échec donne la ligne fautive, on
 * corrige sans chercher. Un appel coupé sur deux lignes passerait, ce qui est
 * accepté : personne n'écrit ainsi par mégarde.
 *
 * @param texte le contenu d'un fichier
 * @param motifs les motifs interdits
 * @returns les trouvailles, dans l'ordre des lignes (vide si le texte est sain)
 * Complexité : O(L x M) avec L la longueur du texte et M le nombre de motifs.
 */
function trouverAppelsInterdits(texte: string, motifs: Motif[]): Trouvaille[] {
  const trouvailles: Trouvaille[] = [];
  const lignes = texte.split("\n");
  for (let i = 0; i < lignes.length; i++) {
    for (const motif of motifs) {
      if (motif.regle.test(lignes[i])) {
        trouvailles.push({ nom: motif.nom, ligne: i + 1 });
      }
    }
  }
  return trouvailles;
}

/**
 * Liste récursivement les fichiers .ts d'un dossier.
 *
 * Un dossier absent renvoie une liste vide : au début du projet, bench/ ou
 * src/ n'ont pas encore de code, et le garde-fou ne doit pas échouer pour ça.
 * On n'explore que les dossiers qu'on lui donne, jamais node_modules/.
 *
 * @param dossier chemin absolu du dossier
 * @returns les chemins absolus des fichiers .ts, triés pour un ordre stable
 * Complexité : O(F) avec F le nombre d'entrées sous le dossier.
 */
function listerFichiersTs(dossier: string): string[] {
  if (!existsSync(dossier)) return [];
  const fichiers: string[] = [];
  for (const entree of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, entree.name);
    if (entree.isDirectory()) {
      if (entree.name !== "node_modules") fichiers.push(...listerFichiersTs(chemin));
    } else if (entree.name.endsWith(".ts")) {
      fichiers.push(chemin);
    }
  }
  return fichiers.sort();
}

/**
 * Les fichiers où l'horloge est interdite : chaque src/brique*, bench/generer.ts
 * et bench/generateur/.
 *
 * @returns les chemins absolus, éventuellement aucun
 * Complexité : O(F) comme listerFichiersTs.
 */
function fichiersSansHorloge(): string[] {
  const src = join(RACINE, "src");
  const briques = existsSync(src)
    ? readdirSync(src, { withFileTypes: true })
        .filter((e) => e.isDirectory() && e.name.startsWith("brique"))
        .flatMap((e) => listerFichiersTs(join(src, e.name)))
    : [];
  const generer = join(RACINE, "bench", "generer.ts");
  return [
    ...briques,
    ...(existsSync(generer) ? [generer] : []),
    ...listerFichiersTs(join(RACINE, "bench", "generateur")),
  ];
}

/**
 * Passe des fichiers au crible et rend un rapport lisible, une ligne par faute.
 *
 * @param fichiers chemins absolus
 * @param motifs motifs interdits
 * @returns « chemin:ligne nom », vide si tout est sain
 * Complexité : O(somme des tailles des fichiers x M).
 */
function controler(fichiers: string[], motifs: Motif[]): string[] {
  return fichiers.flatMap((fichier) =>
    trouverAppelsInterdits(readFileSync(fichier, "utf8"), motifs).map(
      (t) => `${relative(RACINE, fichier)}:${t.ligne} ${t.nom}`,
    ),
  );
}

describe("la détection elle-même", () => {
  test("trouve un tirage aléatoire et donne sa ligne", () => {
    const fautif = `const a = 1;\nconst x = Math${".random"}();`;
    assert.deepEqual(trouverAppelsInterdits(fautif, ALEA), [{ nom: "aléa : Math random", ligne: 2 }]);
  });

  test("trouve chaque lecture d'horloge", () => {
    const fautif = [`Date${".now"}()`, `new ${"Date"}()`, `performance${".now"}()`].join("\n");
    assert.deepEqual(
      trouverAppelsInterdits(fautif, HORLOGE).map((t) => t.nom),
      ["horloge : Date now", "horloge : constructeur Date", "horloge : performance now"],
    );
  });

  test("ne se déclenche pas sur un texte sain", () => {
    const sain = "const graine = 2026;\nconst mathRandom = tirer(graine);\nconst dateLimite = 3;";
    assert.deepEqual(trouverAppelsInterdits(sain, [...ALEA, ...HORLOGE]), []);
  });

  test("un dossier absent donne une liste vide", () => {
    assert.deepEqual(listerFichiersTs(join(RACINE, "dossier-qui-n-existe-pas")), []);
  });

  test("ce fichier est bien inspecté, et il est sain", () => {
    const ici = join(RACINE, "tests", "depot.test.ts");
    assert.ok(listerFichiersTs(join(RACINE, "tests")).includes(ici));
    assert.deepEqual(controler([ici], [...ALEA, ...HORLOGE]), []);
  });
});

describe("le dépôt", () => {
  test("aucun tirage aléatoire sans graine dans src/, bench/ et tests/", () => {
    const fichiers = ["src", "bench", "tests"].flatMap((d) => listerFichiersTs(join(RACINE, d)));
    assert.deepEqual(controler(fichiers, ALEA), []);
  });

  test("aucune lecture d'horloge dans les briques ni dans le générateur", () => {
    assert.deepEqual(controler(fichiersSansHorloge(), HORLOGE), []);
  });
});
