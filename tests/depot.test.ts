// Garde-fou du dépôt : « aucun aléa sans graine » (CLAUDE.md, règles du code).
//
// Deux règles, vérifiées en lisant le texte des fichiers source (.ts, .mts,
// .js, .mjs) :
// - aucun tirage aléatoire non reproductible (random de Math, aléa de crypto)
//   dans src/, bench/ et tests/ : tout aléa passe par le générateur à graine ;
// - aucune lecture d'horloge (Date, performance now, process hrtime) dans les
//   briques ni dans le générateur : leurs résultats ne doivent dépendre que des
//   données. Le harness et la boucle des tours, eux, ont le droit de chronométrer.
//
// Ce que ce garde-fou ne fait pas : c'est un filet contre l'oubli, pas une
// preuve. Il lit du texte, il ne comprend pas le code. Un contournement
// volontaire reste possible (un alias, un appel coupé sur deux lignes, un nom
// recollé à l'exécution). Il attrape les écritures qu'on fait par mégarde ou
// par copier-coller depuis les ateliers ; la relecture fait le reste. Un
// commentaire qui écrit un appel interdit en toutes lettres est signalé aussi.
//
// Pour que ce fichier ne se signale pas lui-même, il n'écrit jamais un appel
// interdit en toutes lettres : les motifs sont des expressions régulières dont
// le texte source ne se reconnaît pas (« Math\s*\.\s*random » ne contient pas
// le point juste après « Math »), et les exemples sont recollés par
// concaténation.
//
// Ce fichier comble aussi un trou de la couverture de Node : elle ne compte que
// les fichiers chargés par un test. Le dernier test importe donc chaque fichier
// .ts de src/ et bench/ ; un fichier sans test fait alors baisser le chiffre.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, test } from "node:test";
import { pathToFileURL } from "node:url";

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

/** Les extensions inspectées par le garde-fou. */
const EXTENSIONS = [".ts", ".mts", ".js", ".mjs"];

const ALEA: Motif[] = [
  { nom: "aléa : Math random", regle: /\bMath\s*\.\s*random\b/ },
  { nom: "aléa : Math random par crochets", regle: /\bMath\s*\[\s*["'`]random["'`]\s*\]/ },
  { nom: "aléa : random tiré de Math", regle: /\{[^}]*\brandom\b[^}]*\}\s*=\s*Math\b/ },
  { nom: "aléa : crypto", regle: /\brandom(UUID|Bytes|Int)\b|\bgetRandom(Values)\b/ },
];

const HORLOGE: Motif[] = [
  { nom: "horloge : Date", regle: /\bDate\s*[(.]/ },
  { nom: "horloge : constructeur Date", regle: /\bnew\s+Date\b/ },
  { nom: "horloge : performance now", regle: /\bperformance\s*\.\s*now\b/ },
  { nom: "horloge : process hrtime", regle: /\bprocess\s*\.\s*hrtime\b/ },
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
  for (const [i, ligne] of texte.split("\n").entries()) {
    for (const motif of motifs) {
      if (motif.regle.test(ligne)) {
        trouvailles.push({ nom: motif.nom, ligne: i + 1 });
      }
    }
  }
  return trouvailles;
}

/**
 * Liste récursivement les fichiers d'un dossier qui portent une des extensions.
 *
 * Un dossier absent renvoie une liste vide : au début du projet, bench/ ou
 * src/ n'ont pas encore de code, et le garde-fou ne doit pas échouer pour ça.
 * On n'explore que les dossiers qu'on lui donne, jamais node_modules/.
 *
 * @param dossier chemin absolu du dossier
 * @param extensions extensions acceptées, par exemple [".ts"]
 * @returns les chemins absolus, triés pour un ordre stable
 * Complexité : O(F) avec F le nombre d'entrées sous le dossier.
 */
function listerFichiers(dossier: string, extensions: string[]): string[] {
  if (!existsSync(dossier)) return [];
  const fichiers: string[] = [];
  for (const entree of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, entree.name);
    if (entree.isDirectory()) {
      if (entree.name !== "node_modules") fichiers.push(...listerFichiers(chemin, extensions));
    } else if (extensions.some((ext) => entree.name.endsWith(ext))) {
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
 * Complexité : O(F) comme listerFichiers.
 */
function fichiersSansHorloge(): string[] {
  const src = join(RACINE, "src");
  const briques = existsSync(src)
    ? readdirSync(src, { withFileTypes: true })
        .filter((e) => e.isDirectory() && e.name.startsWith("brique"))
        .flatMap((e) => listerFichiers(join(src, e.name), EXTENSIONS))
    : [];
  const generer = join(RACINE, "bench", "generer.ts");
  return [
    ...briques,
    ...(existsSync(generer) ? [generer] : []),
    ...listerFichiers(join(RACINE, "bench", "generateur"), EXTENSIONS),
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

/** Raccourci des auto-tests : les noms des motifs trouvés dans un texte. */
function noms(texte: string, motifs: Motif[]): string[] {
  return trouverAppelsInterdits(texte, motifs).map((t) => t.nom);
}

describe("la détection elle-même", () => {
  test("trouve un tirage aléatoire et donne sa ligne", () => {
    const fautif = `const a = 1;\nconst x = Math${".random"}();`;
    assert.deepEqual(trouverAppelsInterdits(fautif, ALEA), [
      { nom: "aléa : Math random", ligne: 2 },
    ]);
  });

  test("trouve Math random par crochets et par déstructuration", () => {
    assert.deepEqual(noms(`Math${'["random"]'}()`, ALEA), ["aléa : Math random par crochets"]);
    assert.deepEqual(noms(`const { random } = ${"Math"};`, ALEA), ["aléa : random tiré de Math"]);
  });

  test("trouve chaque aléa de crypto", () => {
    const fautifs = [
      `crypto.random${"UUID"}()`,
      `random${"Bytes"}(8)`,
      `random${"Int"}(6)`,
      `crypto.getRandom${"Values"}(t)`,
    ];
    for (const fautif of fautifs) assert.deepEqual(noms(fautif, ALEA), ["aléa : crypto"], fautif);
  });

  test("trouve chaque lecture d'horloge", () => {
    assert.deepEqual(noms(`${"Date"}.now()`, HORLOGE), ["horloge : Date"]);
    assert.deepEqual(noms(`${"Date"}()`, HORLOGE), ["horloge : Date"]);
    assert.deepEqual(noms(`new ${"Date"}()`, HORLOGE), [
      "horloge : Date",
      "horloge : constructeur Date",
    ]);
    assert.deepEqual(noms(`performance${".now"}()`, HORLOGE), ["horloge : performance now"]);
    assert.deepEqual(noms(`process${".hrtime"}.bigint()`, HORLOGE), ["horloge : process hrtime"]);
  });

  test("ne se déclenche pas sur un texte sain", () => {
    const sain = [
      "const graine = 2026;",
      "const mathRandom = tirer(graine);",
      "const dateLimite = 3;",
      "type Echeance = { date: number };",
      "const { tirer } = alea;",
    ].join("\n");
    assert.deepEqual(trouverAppelsInterdits(sain, [...ALEA, ...HORLOGE]), []);
  });

  test("inspecte les extensions .ts, .mts, .js et .mjs", () => {
    const ici = join(RACINE, "tests", "depot.test.ts");
    assert.ok(listerFichiers(join(RACINE, "tests"), EXTENSIONS).includes(ici));
    assert.deepEqual(EXTENSIONS, [".ts", ".mts", ".js", ".mjs"]);
  });

  test("un dossier absent donne une liste vide", () => {
    assert.deepEqual(listerFichiers(join(RACINE, "dossier-qui-n-existe-pas"), EXTENSIONS), []);
  });

  test("ce fichier est sain", () => {
    assert.deepEqual(
      controler([join(RACINE, "tests", "depot.test.ts")], [...ALEA, ...HORLOGE]),
      [],
    );
  });
});

describe("le dépôt", () => {
  test("aucun tirage aléatoire sans graine dans src/, bench/ et tests/", () => {
    const fichiers = ["src", "bench", "tests"].flatMap((d) =>
      listerFichiers(join(RACINE, d), EXTENSIONS),
    );
    assert.deepEqual(controler(fichiers, ALEA), []);
  });

  test("aucune lecture d'horloge dans les briques ni dans le générateur", () => {
    assert.deepEqual(controler(fichiersSansHorloge(), HORLOGE), []);
  });

  // Charger chaque fichier suffit pour que la couverture le compte : une
  // fonction que personne ne teste apparaît alors comme non couverte. Les
  // fichiers lancés en ligne de commande protègent leur lancement par
  // import.meta.main (CONTRIBUTING.md), donc les importer ne les exécute pas.
  test("chaque fichier .ts de src/ et bench/ se charge, pour la couverture", async () => {
    const fichiers = ["src", "bench"]
      .flatMap((d) => listerFichiers(join(RACINE, d), [".ts"]))
      .filter((f) => !f.endsWith(".d.ts"));
    for (const fichier of fichiers) await import(pathToFileURL(fichier).href);
  });
});
