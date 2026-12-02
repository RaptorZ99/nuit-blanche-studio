# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #10 - Harness des ateliers repris dans bench/
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:51:22 UTC)

Tu es l'**agent de code** de l'issue #10 (le harness de mesure) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de code et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10` (chemin avec espaces : guillemets). Branche `feat/10-harness`. `node_modules/` est déjà là.

**Auteur des commits** (le propriétaire du harness) : ajoute à chaque `git commit` l'option `--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`.

## Ta mission

`gh issue view 10 -R RaptorZ99/nuit-blanche-studio`, la partie harness de `src/contrat.ts`, puis `tests/harness.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `bench/harness.ts` est vide. Tu ne modifies pas ce test. Le modèle à adapter et à comprendre, en lecture seule : `<cours>/efrei-logistique-perf/bench/harness.ts`. Ne garde que ce qui sert au projet.

Écris `bench/harness.ts` :
- la mesure d'une fonction : échauffement, répétitions, résultat consommé (la somme de contrôle, pour que le moteur ne supprime pas le calcul), ramasse-miettes forcé avant la série quand `globalThis.gc` existe (lancé avec `--expose-gc`), horloge `performance.now()` ; la médiane et le 95e centile selon la définition du contrat (rang le plus proche) ; l'écriture du CSV avec le séparateur, le format des nombres et les refus du contrat ;
- le lanceur de `npm run bench`, protégé par `import.meta.main` (un test du dépôt importe chaque fichier de `bench/` : sans cette garde, le harness se lancerait pendant `npm test`). Il mesure une fonction vide et écrit un CSV dans `bench/resultats/`, avec un nom de fichier daté comme dans le cours. Lancé sans `--expose-gc`, il le dit clairement et s'arrête avec un code de sortie différent de zéro : une mesure sans ramasse-miettes maîtrisé n'est pas une mesure. Garde ce lanceur tout petit : la logique est dans une fonction testable, le lanceur ne fait que l'appeler, pour que la couverture tienne.
- L'horloge sert à chronométrer et à nommer le fichier, jamais à produire des données.
- Le script `bench` de `package.json` est ajouté par un autre ticket (`node --expose-gc --import tsx bench/harness.ts`) : ne touche pas à `package.json`. Vérifie ton lanceur en lançant cette commande à la main, regarde le CSV produit, puis supprime-le (ne commite aucun CSV).
- Chaque fonction explique pourquoi elle existe : pourquoi un échauffement, pourquoi consommer le résultat, pourquoi la médiane plutôt que la moyenne, pourquoi le 95e centile se lit au rang `ceil(0,95 × n)`.

`npm run verifier` doit passer (lint, types, tests, couverture). Commit `feat(harness): mesure, statistiques et CSV` avec `Closes #10` en pied de message, push.

Là où le test et le contrat laissent un doute (une valeur qui n'est pas un nombre dans une série, un nom de fichier comme `a..b.csv`), suis le test, puis le texte du contrat, et signale-le dans ton rapport.

### Outil : Read

Fichier : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

Résultat :

```
1	# Règles communes aux agents de la séance J7 (2 décembre 2026)
2	
3	Ce fichier complète la consigne que l'orchestrateur t'a donnée. Lis-le en entier avant de commencer.
4	
5	## Le projet en trois lignes
6	
7	Dépôt `RaptorZ99/nuit-blanche-studio`, projet scolaire de M2 (EFREI Bordeaux, équipe Les Loubards). On simule le serveur d'un jeu en ligne : quatre briques algorithmiques se partagent un tour de 50 ms, un générateur à graine fabrique les données, une boucle rejoue 400 tours et les chronomètre. Après la remise, un testeur essaiera de casser le code (valeurs nulles, négatives, extrêmes, entrées mal formées), et chaque étudiant devra expliquer et modifier sa brique en direct devant un jury.
8	
9	## À lire dans ton worktree avant d'écrire
10	
11	`CLAUDE.md` (règles du projet, à suivre à la lettre), `CONTRIBUTING.md`, `src/contrat.ts` (le contrat : types, signatures, constantes, erreurs attendues), ton issue (`gh issue view <n> -R RaptorZ99/nuit-blanche-studio`), et les passages du cadrage qu'elle cite (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `README.md`). Lance `npm ci` si `node_modules/` manque.
12	
13	## Ce que tu ne fais jamais
14	
15	- Toucher à `main`, fusionner, ouvrir ou fermer une pull request ou une issue : l'orchestrateur s'en charge.
16	- Modifier un fichier hors de la liste « Fichiers » de ton issue. En particulier : `src/contrat.ts`, `package.json`, `tsconfig.json`, `biome.json`, `.github/`, `CLAUDE.md`, `CONTRIBUTING.md`, `README.md`, `BACKLOG.md`, et les dossiers des autres briques.
17	- Ajouter une dépendance npm.
18	- Changer une approche, un seuil, un volume ou une prédiction du cadrage. Si le cadrage ou le contrat te semble faux ou incomplet, tu ne tranches pas : tu fais le choix le plus prudent, tu le signales dans ton rapport, ou tu t'arrêtes si tu es bloqué.
19	- `git commit --no-verify`, `--amend` après un push, push forcé, `git stash`.
20	
21	## Le code
22	
23	- TypeScript strict, imports avec l'extension `.ts`, tests avec `node:test` et `node:assert/strict`.
24	- Aucun aléa sans graine : jamais `Math.random`. Pour un tirage, `creerAlea(graine, flux)` de `bench/generateur/alea.ts`, graine 2026. Aucune lecture d'horloge dans les briques ni dans le générateur.
25	- Chaque fonction porte un commentaire pédagogique en français simple, avec les accents : ce qu'elle fait, pourquoi elle existe, ses paramètres, ce qu'elle renvoie, sa complexité quand elle compte. Explique le pourquoi, ne paraphrase pas le code.
26	- Du code simple, qu'un étudiant peut expliquer et modifier en direct : des boucles et des tableaux, pas de génériques savants ni de métaprogrammation. Noms en français, sans accents dans les identifiants.
27	- Les entrées se valident à la frontière (l'appel public), jamais dans une boucle chaude. Les erreurs sont explicites : `TypeError` pour un mauvais type, `RangeError` pour une valeur hors bornes, message en français qui nomme la valeur fautive.
28	- Pas de code mort, pas de `console.log` oublié, pas de `an
[… 3637 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git status && git log --oneline -5 && gh issue view 10 -R RaptorZ99/nuit-blanche-studio && cat tests/harness.test.ts && cat bench/harness.ts && cat package.json && ls bench tests
```

Résultat :

```
On branch feat/10-harness
Your branch is ahead of 'origin/feat/10-harness' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
4b8f308 Merge commit '5f1a713' into feat/10-harness
e41c3ce test(harness): statistiques, mesure et CSV
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
title:	Harness des ateliers repris dans bench/
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	commun
comments:	0
assignees:	AlexandreDuro (Alexandre Duro)
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	10
--
## Contexte

Ticket du sprint 1 (`FICHE_DE_CADRAGE.md` §5) : « Le harness des ateliers repris dans `bench/` », fini quand « il mesure une fonction vide et écrit un CSV ». Règle du projet (`CLAUDE.md`) : « Une mesure sans CSV n'est pas une mesure. »

## Objectif

Le harness du cours, adapté et compris : échauffement, répétitions, résultat consommé, médiane et 95e centile, CSV dans `bench/resultats/`.

## Critères d'acceptation

- `bench/harness.ts` respecte `src/contrat.ts` sans le modifier et reprend le harness des ateliers (`../efrei-logistique-perf/bench/harness.ts`) en ne gardant que ce qui sert au projet.
- Il offre : mesurer une fonction (échauffement, répétitions, résultat consommé pour que le moteur ne supprime pas le calcul, ramasse-miettes forcé entre les séries quand `--expose-gc` est là), calculer la médiane et le 95e centile d'une série, écrire un CSV.
- `npm run bench` mesure une fonction vide et écrit un CSV dans `bench/resultats/`. Lancé sans `--expose-gc`, le harness le dit clairement.
- La définition du 95e centile est écrite et testée sur des séries calculées à la main (série vide, une seule valeur, valeurs égales, série non triée).
- Le CSV est testé : en-tête, une ligne par mesure, séparateur, nombres au format fixe ; un nom de fichier dangereux est refusé.
- L'horloge sert à chronométrer et à nommer le fichier, jamais à produire des données.
- Tests d'abord, puis le code.

## Fichiers

`bench/harness.ts`, `tests/harness.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Alexandre Duro (propriétaire du harness) |
| A (approuve) | Maxime Caville |
| C (consulté) | agent relecteur Opus 5.5, effort high |
| I (informé) | Louis Scarfone |

Cadrage : `FICHE_DE_CADRAGE.md` §5, `CLAUDE.md` (« Les règles du code », les mesures).

## Définition de fini (DoD)

- [ ] critères d'acceptation remplis
- [ ] tests écrits avant le code (un commit `test:` précède le commit de code) et verts
- [ ] chaque fonction porte son commentaire pédagogique : ce qu'elle fait, pourquoi elle existe, ses paramètres, ce qu'elle renvoie, sa complexité
- [ ] entrées validées, erreurs explicites
- [ ] CI
[… 19986 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && grep -n -i -B2 -A40 "harness" src/contrat.ts | head -200; cat src/a-implementer.ts; cat tests/depot.test.ts | head -80; ls bench/resultats; cat .gitignore
```

Résultat :

```
3-// Ce fichier dit ce que chaque pièce reçoit et rend : les données que le
4-// générateur écrit, la signature de chaque brique, celles du générateur, du
5:// harness et de la boucle des tours, et les constantes du cadrage. Il ne
6-// contient aucun algorithme : seulement des types et des constantes.
7-//
8-// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
9-// même temps, chacun dans son dossier. Tant que chacun respecte ce fichier, les
10-// pièces s'assemblent sans que personne touche au code d'un autre. Le changer
11-// est une décision de l'équipe (propriétaire : Louis Scarfone, CONTRIBUTING.md).
12-//
13-// Règles communes à toutes les pièces
14-// -----------------------------------
15-// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
16-//   ni NaN, ni Infinity, ni 1.5, ni plus grand que 2^53 - 1.
17-// - Les indices et les tours se comptent à partir de 0.
18-// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
19-//   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
20-//   quand le type est bon mais la valeur n'est pas permise (non entière,
21-//   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
22-//   armer une minuterie déjà en cours). Le message est en français et commence
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24-//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
25-//   pour les autres, seul le début est imposé.
26-// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
27-//   trouvée donne l'erreur.
28-// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
29-//   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
30-// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
31-
32-// =============================================================================
33-// Les constantes du cadrage
34-// =============================================================================
35-
36-/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
37-export const GRAINE = 2026;
38-
39-/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
40-export const NOMBRE_TOURS = 400;
41-
42-/** Le serveur recalcule le monde vingt fois par seconde. */
43-export const TOURS_PAR_SECONDE = 20;
44-
45-/** Durée d'un tour, en millisecondes : 1 000 / 20. */
46-export const DUREE_TOUR_MS = 50;
47-
48-/**
49- * Une valeur par brique : un temps, un budget, une somme de contrôle...
50- *
51- * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
52- * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53- * entre villes (brique 4).
54- */
55-export interface ParBrique {
56-  recherches: number;
57-  minuteries: number;
58-  chemins: number;
59-  transferts: numbe
[… 10558 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/efrei-logistique-perf/bench/harness.ts`

Résultat :

```
1	// Le harness : le banc de mesure de la cellule performance.
2	// Il lance les variantes d'un même sujet sur des lots de tailles croissantes, répète les mesures
3	// et exporte les résultats. Il sert à chaque atelier jusqu'au projet.
4	//
5	//   npm run bench
6	//   npm run bench -- --sujet affectation --jeu moyenne --tailles 1000,2000,5000,10000 --variantes naive,tri,map --repetitions 5 --echauffement 200
7	//   npm run bench -- --liste            (les sujets disponibles et leurs variantes)
8	//
9	// Un sujet (bench/sujets/<sujet>.ts) dit quoi mesurer ; le harness dit comment mesurer.
10	// Résultats : bench/resultats/<horodatage>-<sujet>.csv, une ligne par mesure,
11	// et bench/resultats/<horodatage>-<sujet>.json, le protocole (machine, jeu, répétitions, échauffement).
12	import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
13	import { cpus, totalmem, type as typeOs, release } from "node:os";
14	import { join, relative, resolve } from "node:path";
15	import { lireOptions } from "../outils/options.js";
16	import type { Sujet } from "./sujets/types.js";
17	
18	const options = lireOptions({
19	  valeur: ["sujet", "jeu", "tailles", "variantes", "repetitions", "echauffement", "chauffe-max", "resultats"],
20	  drapeau: ["liste"],
21	});
22	
23	const dossierSujets = resolve("bench", "sujets");
24	if (options.present("liste")) {
25	  for (const f of readdirSync(dossierSujets).filter(f => f.endsWith(".ts") && f !== "types.ts").sort()) {
26	    const s: Sujet = (await import(`./sujets/${f.replace(/\.ts$/, ".js")}`)).default;
27	    console.log(`${s.nom.padEnd(14)} ${s.titre}`);
28	    console.log(`${"".padEnd(14)} variantes : ${Object.keys(s.variantes).join(", ")} ; par défaut --jeu ${s.parDefaut.jeu} --tailles ${s.parDefaut.tailles.join(",")}`);
29	  }
30	  process.exit(0);
31	}
32	
33	const nomSujet = options.lire("sujet", "affectation");
34	if (!existsSync(join(dossierSujets, `${nomSujet}.ts`))) {
35	  console.error(`sujet inconnu : ${nomSujet} (npm run bench -- --liste pour voir les sujets)`);
36	  process.exit(1);
37	}
38	const sujet: Sujet = (await import(`./sujets/${nomSujet}.js`)).default;
39	
40	const nomJeu = options.lire("jeu", sujet.parDefaut.jeu);
41	const tailles = options.lire("tailles", sujet.parDefaut.tailles.join(",")).split(",").map(Number);
42	const nomsVariantes = options.lire("variantes", sujet.parDefaut.variantes.join(",")).split(",");
43	const repetitions = Number(options.lire("repetitions", "1"));
44	const echauffement = Number(options.lire("echauffement", "0"));
45	// La chauffe d'une variante, à une taille, s'arrête après `echauffement` tours ou après `chauffeMax` millisecondes.
46	const chauffeMax = Number(options.lire("chauffe-max", "5000"));
47	const dossierResultats = resolve(options.lire("resultats", join("bench", "resultats")));
48	if (tailles.some(t => !Number.isInteger(t) || t < 1)) { console.error("--tailles attend des entiers positifs séparés par des virgules"); process.exit(1); }
49	if (!Nu
[… 7614 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && ls -la bench/resultats; grep -n "import(" -A5 tests/depot.test.ts | head -30; grep -rn "gc" node_modules/@types/node/globals.d.ts | head; node --version; cat CONTRIBUTING.md | head -60
```

Résultat :

```
total 0
drwxr-xr-x  3 Workingplace  staff   96  2 déc.  15:45 .
drwxr-xr-x  5 Workingplace  staff  160  2 déc.  15:45 ..
-rw-r--r--  1 Workingplace  staff    0  2 déc.  15:45 .gitkeep
241:    for (const fichier of fichiers) await import(pathToFileURL(fichier).href);
242-  });
243-});
node_modules/@types/node/globals.d.ts:72: * Enable this API with the `--expose-gc` CLI flag.
node_modules/@types/node/globals.d.ts:74:declare var gc: NodeJS.GCFunction | undefined;
v24.22.1
# Contribuer à Nuit Blanche Studio

Les règles communes de l'équipe Les Loubards. Elles complètent `CLAUDE.md`, qui reste la référence pour le code et l'IA.

## Définition de fini (par issue)

Les mêmes neuf points que la checklist du modèle de pull request (`.github/pull_request_template.md`), dans le même ordre :

1. critères d'acceptation remplis ;
2. tests écrits avant le code (un commit `test:` précède le commit de code) et verts ;
3. chaque fonction porte son commentaire pédagogique ;
4. entrées validées, erreurs explicites ;
5. CI verte : `qualite`, `tests`, `securite` ;
6. conversations des agents exportées dans `conversations-ia/` ;
7. documentation à jour ;
8. RACI renseigné ;
9. relecture par un agent différent de l'auteur, verdict écrit dans la pull request.

## Quality gates (automatiques, en CI)

Le workflow `.github/workflows/ci.yml` vérifie à chaque pull request :

| Gate | Job | Commande |
| --- | --- | --- |
| lint et formatage | `qualite` | `npm run lint` |
| types | `qualite` | `npm run types` |
| tests | `tests` | `npm test` |
| couverture : 90 % des lignes, 85 % des branches, 90 % des fonctions, sur `src/` et `bench/` | `tests` | `npm test` |
| détection de secrets sur tout l'historique | `securite` | gitleaks |
| dépendances vulnérables (niveau élevé et plus) | `securite` | `npm audit --audit-level=high` |

Un seul job rouge bloque la fusion : la branche `main` est protégée. On n'y pousse pas directement, tout passe par une pull request ; les contrôles `qualite`, `tests` et `securite` sont requis pour fusionner ; la règle s'applique aussi aux administrateurs.

Pourquoi ce seuil de couverture : notre code est fait de fonctions pures, sans entrées-sorties, donc une couverture haute coûte peu. Les branches de validation des entrées se testent : c'est justement là qu'un testeur attaquera. La marge sous 100 % couvre les gardes défensives qu'on ne peut pas atteindre par l'interface publique, et évite d'écrire des tests sans valeur sur le code des scripts de lancement.

La couverture de Node ne compte que les fichiers chargés pendant les tests. Pour qu'un fichier sans test fasse quand même baisser le chiffre, `tests/depot.test.ts` importe chaque fichier `.ts` de `src/` et de `bench/`.

Les tests passent par Node seul, sans `tsx` : Node 24 retire lui-même les types, sans rien déplacer, donc la couverture compte les vraies lignes du `.ts` (avec `tsx`, elle comptait des commentaires ou numérotait le code transpilé). `erasableSyntaxOnly`, dans `tsconfig.json`, refuse l
[… 1964 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/bench/harness.ts`

```
// Le harness : le banc de mesure. Responsable : Alexandre Duro.
//
//   npm run bench      (node --expose-gc --import tsx bench/harness.ts)
//
// Repris du harness des ateliers (efrei-logistique-perf/bench/harness.ts), en ne
// gardant que ce qui sert au projet : l'échauffement, les répétitions
// chronométrées, le résultat consommé, le ramasse-miettes forcé, la médiane, le
// 95e centile et le CSV. Les sujets, les tailles croissantes, la mémoire et le
// protocole JSON du cours ne servent pas ici : la boucle des tours (issue #11)
// appellera mesurer() et ecrireCsv().
//
// Ce qu'il offre est fixé par Mesurer, Statistique et EcrireCsv dans
// src/contrat.ts. L'horloge sert à chronométrer et à nommer le fichier, jamais
// à produire des données.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  type CelluleCsv,
  type EcrireCsv,
  type Mesurer,
  NOMBRE_TOURS,
  type ResultatMesure,
  type Statistique,
} from "../src/contrat.ts";

/** La forme d'un nom de fichier CSV permis (contrat, EcrireCsv). */
const NOM_FICHIER_PERMIS = /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/;

/** Vrai une fois que l'absence de --expose-gc a été signalée : on ne le dit qu'une fois. */
let absenceGcSignalee = false;

// =============================================================================
// Les statistiques
// =============================================================================

/**
 * Vérifie une série de durées et en rend une copie triée par ordre croissant.
 *
 * Pourquoi une copie : le contrat interdit de modifier ce qu'on reçoit, et
 * sort() trie en place (sur un tableau gelé, il lèverait une TypeError).
 * Pourquoi (a, b) => a - b : sans comparateur, sort() compare du texte, et
 * [9, 10, 100] deviendrait [10, 100, 9].
 *
 * @param valeurs la série à vérifier
 * @returns une nouvelle série, triée, avec les mêmes valeurs
 * Erreurs : pas un tableau, TypeError ; vide ou valeur qui n'est pas un nombre
 * fini, RangeError.
 * Complexité : O(n log n), le tri.
 */
function trierCopie(valeurs: readonly number[]): number[] {
  if (!Array.isArray(valeurs)) {
    throw new TypeError(`Harness : la série doit être un tableau, reçu ${typeof valeurs}`);
  }
  if (valeurs.length === 0) {
    throw new RangeError("Harness : la série est vide, aucune statistique possible");
  }
  for (const [i, valeur] of valeurs.entries()) {
    if (typeof valeur !== "number" || !Number.isFinite(valeur)) {
      throw new RangeError(
        `Harness : la valeur ${i} de la série n'est pas un nombre fini (${String(valeur)})`,
      );
    }
  }
  return [...valeurs].sort((a, b) => a - b);
}

/**
 * La médiane : la valeur du milieu de la série triée ; pour un nombre pair de
 * valeurs, la moyenne des deux du milieu.
 *
 * Pourquoi la médiane plutôt que la moyenne : une seule répétition ralentie
 * (le système qui s'interrompt, le ramasse-miettes qui passe) tire la moyenne
 * vers le haut ; la médiane, elle, ne bouge presque pas. Elle dit « le temps
 * habituel ».
 *
 * @param valeurs la série de durées (non modifiée)
 * @returns la médiane
 * Complexité : O(n log n), le tri.
 */
export const mediane: Statistique = (valeurs) => {
  const triees = trierCopie(valeurs);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
};

/**
 * Le 95e centile, par la méthode du rang le plus proche : la valeur de rang
 * ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1.
 *
 * Pourquoi ce chiffre : le client demande des tours de 50 ms « 95 fois sur
 * 100 ». La médiane cache les tours lents ; le 95e centile les regarde.
 * Pourquoi arrondir au-dessus : au rang ceil(0,95 x n), au moins 95 % des
 * valeurs sont inférieures ou égales à celle qu'on lit. Tronquer (n = 21 :
 * rang 19 au lieu de 20) donnerait un chiffre trop optimiste. Pour 400 tours,
 * on lit le 380e : les 20 plus lents sont les 5 % qu'on laisse passer.
 * Le « - 1 » passe du rang (compté à partir de 1) à l'indice du tableau
 * (compté à partir de 0).
 *
 * @param valeurs la série de durées (non modifiée)
 * @returns le 95e centile
 * Complexité : O(n log n), le tri.
 */
export const centile95: Statistique = (valeurs) => {
  const triees = trierCopie(valeurs);
  const rang = Math.ceil(0.95 * triees.length);
  return triees[rang - 1];
};

// =============================================================================
// La mesure
// =============================================================================

/**
 * Vérifie qu'une option de mesure est un entier d'au moins `minimum`.
 *
 * @param nom le nom de l'option, pour le message d'erreur
 * @param valeur la valeur reçue
 * @param minimum la plus petite valeur permise
 * Erreurs : pas un nombre, TypeError ; non entier ou sous le minimum, RangeError.
 * Complexité : O(1).
 */
function verifierEntier(nom: string, valeur: unknown, minimum: number): void {
  if (typeof valeur !== "number") {
    throw new TypeError(`Harness : ${nom} doit être un nombre, reçu ${typeof valeur}`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < minimum) {
    throw new RangeError(`Harness : ${nom} doit être un entier d'au moins ${minimum}, reçu ${valeur}`);
  }
}

/**
 * Appelle la fonction mesurée une fois et vérifie sa somme de contrôle.
 *
 * Pourquoi consommer le résultat : un calcul dont personne ne lit le résultat
 * peut être supprimé par le compilateur à la volée, et l'on chronométrerait du
 * vide. Ici, la somme est lue, comparée à la première, puis rendue dans le
 * résultat de la mesure : le calcul ne peut pas disparaître. La comparaison
 * attrape aussi une fonction qui ne fait pas toujours la même chose.
 *
 * @param nom le nom de la mesure, pour le message d'erreur
 * @param somme la somme rendue par cet appel
 * @param attendue la somme du premier appel (undefined au premier appel)
 * @returns la somme de contrôle à garder
 * Erreurs : pas un nombre, TypeError ; somme différente, Error du contrat.
 * Complexité : O(1).
 */
function consommer(nom: string, somme: unknown, attendue: number | undefined): number {
  if (typeof somme !== "number") {
    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
  }
  if (attendue !== undefined && somme !== attendue) {
    throw new Error(`Harness : ${nom} ne rend pas la même somme de contrôle`);
  }
  return somme;
}

/**
 * Mesure une fonction : `echauffement` appels non chronométrés, puis
 * `repetitions` appels chronométrés un par un avec performance.now().
 *
 * Pourquoi un échauffement : les premiers appels passent par l'interpréteur,
 * puis le moteur compile le code chaud. Mesurer dès le premier appel, c'est
 * mesurer la compilation, pas l'algorithme.
 * Pourquoi le ramasse-miettes avant chaque répétition (contrat : « avant
 * chacun ») : il passe quand il veut ; le forcer avant le chronomètre évite
 * qu'une répétition paie le ménage laissé par la précédente. Sans --expose-gc,
 * globalThis.gc n'existe pas : on le dit une fois, et on mesure quand même
 * (les tests tournent ainsi). Le lanceur, lui, refuse de mesurer sans.
 *
 * @param nom le nom de la mesure (il finit dans le CSV)
 * @param fonction la fonction à mesurer, qui rend une somme de contrôle
 * @param options le nombre d'appels de chauffe et de répétitions
 * @returns le nom, les durées en ms, leur médiane, leur 95e centile, la somme
 * Erreurs : voir Mesurer dans le contrat ; les options sont vérifiées avant le
 * premier appel.
 * Complexité : O(r log r) en plus des appels, avec r les répétitions (le tri des
 * statistiques).
 */
export const mesurer: Mesurer = (nom, fonction, options) => {
  if (typeof nom !== "string") {
    throw new TypeError(`Harness : le nom doit être une chaîne, reçu ${typeof nom}`);
  }
  if (typeof fonction !== "function") {
    throw new TypeError(`Harness : la fonction de ${nom} n'est pas une fonction`);
  }
  if (typeof options !== "object" || options === null) {
    throw new TypeError(`Harness : les options de ${nom} doivent être un objet`);
  }
  verifierEntier("echauffement", options.echauffement, 0);
  verifierEntier("repetitions", options.repetitions, 1);

  const gc = globalThis.gc;
  if (gc === undefined && !absenceGcSignalee) {
    absenceGcSignalee = true;
    console.warn("Harness : Node lancé sans --expose-gc, le ramasse-miettes n'est pas forcé");
  }

  let controle: number | undefined;
  for (let i = 0; i < options.echauffement; i++) {
    controle = consommer(nom, fonction(), controle);
  }

  const dureesMs: number[] = [];
  for (let r = 0; r < options.repetitions; r++) {
    gc?.();
    const debut = performance.now();
    const somme = fonction();
    dureesMs.push(performance.now() - debut);
    controle = consommer(nom, somme, controle);
  }

  return {
    nom,
    dureesMs,
    medianeMs: mediane(dureesMs),
    centile95Ms: centile95(dureesMs),
    // Au moins une répétition a eu lieu (vérifié plus haut) : controle est un nombre.
    controle: controle as number,
  };
};

// =============================================================================
// Le CSV
// =============================================================================

/**
 * Vérifie une cellule et l'écrit comme le contrat le demande.
 *
 * Pourquoi refuser « ; » et les retours à la ligne : le contrat n'entoure pas
 * les cellules de guillemets, donc un « ; » ajouterait une colonne et un saut
 * de ligne une ligne. Pourquoi trois décimales fixes : toutes les durées ont
 * la même largeur, et 0,1 + 0,2 ne s'écrit pas 0.30000000000000004.
 *
 * @param cellule un texte ou un nombre
 * @param ou la position, pour le message d'erreur (« ligne 2, colonne 1 »)
 * @returns le texte de la cellule
 * Erreurs : ni texte ni nombre, TypeError ; « ; », retour à la ligne ou nombre
 * qui n'est pas fini, RangeError.
 * Complexité : O(longueur de la cellule).
 */
function ecrireCellule(cellule: CelluleCsv, ou: string): string {
  if (typeof cellule === "number") {
    if (!Number.isFinite(cellule)) {
      throw new RangeError(`Harness : ${ou}, le nombre ${cellule} n'est pas fini`);
    }
    return Number.isInteger(cellule) ? String(cellule) : cellule.toFixed(3);
  }
  if (typeof cellule !== "string") {
    throw new TypeError(`Harness : ${ou}, une cellule doit être un texte ou un nombre`);
  }
  if (/[;\r\n]/.test(cellule)) {
    throw new RangeError(`Harness : ${ou}, la cellule contient « ; » ou un retour à la ligne`);
  }
  return cellule;
}

/**
 * Écrit un CSV dans un dossier et rend le chemin du fichier écrit.
 *
 * Pourquoi un CSV : « une mesure sans CSV n'est pas une mesure » (CLAUDE.md).
 * Le tableur, l'ADR et le jury relisent ce fichier, pas la console.
 * Pourquoi refuser un nom de fichier : il vient de l'appelant ; « ../x.csv »
 * ou un chemin absolu écriraient hors de bench/resultats/. Tout est vérifié
 * avant d'écrire : un CSV refusé ne laisse aucun fichier à moitié écrit.
 *
 * @param dossier le dossier où écrire, créé s'il manque
 * @param nomFichier le nom du fichier (forme du contrat, sans « .. »)
 * @param entete les noms des colonnes, au moins un
 * @param lignes les lignes, chacune avec autant de cellules que l'en-tête
 * @returns le chemin du fichier écrit
 * Erreurs : voir EcrireCsv dans le contrat.
 * Complexité : O(taille du fichier).
 */
export const ecrireCsv: EcrireCsv = (dossier, nomFichier, entete, lignes) => {
  if (typeof dossier !== "string") {
    throw new TypeError(`Harness : le dossier doit être une chaîne, reçu ${typeof dossier}`);
  }
  if (typeof nomFichier !== "string") {
    throw new TypeError(`Harness : le nom de fichier doit être une chaîne, reçu ${typeof nomFichier}`);
  }
  if (!NOM_FICHIER_PERMIS.test(nomFichier) || nomFichier.includes("..")) {
    throw new RangeError(`Harness : nom de fichier refusé (« ${nomFichier} »)`);
  }
  if (!Array.isArray(entete)) {
    throw new TypeError("Harness : l'en-tête doit être un tableau");
  }
  if (!Array.isArray(lignes)) {
    throw new TypeError("Harness : les lignes doivent être un tableau");
  }
  if (entete.length === 0) {
    throw new RangeError("Harness : l'en-tête est vide");
  }

  const texte: string[] = [];
  texte.push(entete.map((nom, j) => ecrireCellule(String(nom) === nom ? nom : (nom as never), `en-tête, colonne ${j + 1}`)).join(";"));
  for (const [i, ligne] of lignes.entries()) {
    if (!Array.isArray(ligne)) {
      throw new TypeError(`Harness : la ligne ${i + 1} doit être un tableau`);
    }
    if (ligne.length !== entete.length) {
      throw new RangeError(
        `Harness : la ligne ${i + 1} a ${ligne.length} cellules, l'en-tête en a ${entete.length}`,
      );
    }
    texte.push(ligne.map((cellule, j) => ecrireCellule(cellule, `ligne ${i + 1}, colonne ${j + 1}`)).join(";"));
  }

  mkdirSync(dossier, { recursive: true });
  const chemin = join(dossier, nomFichier);
  writeFileSync(chemin, `${texte.join("\n")}\n`, "utf8");
  return chemin;
};

// =============================================================================
// Le lanceur de npm run bench
// =============================================================================

/**
 * Mesure une fonction vide et écrit le CSV : le « fini » du ticket (fiche de
 * cadrage §5, « il mesure une fonction vide et écrit un CSV »).
 *
 * Pourquoi une fonction vide : elle mesure le harness lui-même (le coût d'un
 * appel et de performance.now()), le plancher sous lequel aucune brique ne
 * descendra. 400 répétitions, comme les 400 tours ; 200 appels de chauffe,
 * comme dans le cours.
 * Pourquoi l'horodatage en paramètre : l'horloge ne sert qu'à nommer le
 * fichier, et l'appelant la lit.
 *
 * @param dossier le dossier des résultats
 * @param maintenant l'instant de la mesure, pour le nom du fichier
 * @returns le chemin du CSV écrit
 * Complexité : O(r log r), avec r = 400 répétitions.
 */
export function mesurerFonctionVide(dossier: string, maintenant: Date): string {
  const r: ResultatMesure = mesurer("fonction-vide", () => 0, {
    echauffement: 200,
    repetitions: NOMBRE_TOURS,
  });
  // 2026-12-02T15:04:05.123Z -> 2026-12-02T15-04-05 : ni « : » ni « . » dans le nom.
  const horodatage = maintenant.toISOString().replace(/[:.]/g, "-").slice(0, 19);
  return ecrireCsv(
    dossier,
    `${horodatage}_fonction-vide.csv`,
    ["nom", "repetitions", "mediane_ms", "p95_ms", "controle"],
    [[r.nom, r.dureesMs.length, r.medianeMs, r.centile95Ms, r.controle]],
  );
}

// Lancé directement (npm run bench), pas importé par un test. Sans --expose-gc,
// le ramasse-miettes n'est pas maîtrisé : ce n'est pas une mesure, on s'arrête.
if (import.meta.main) {
  if (globalThis.gc === undefined) {
    console.error("Harness : lancez Node avec --expose-gc (npm run bench), sinon ce n'est pas une mesure.");
    process.exit(1);
  }
  const chemin = mesurerFonctionVide(resolve(import.meta.dirname, "resultats"), new Date());
  console.log(`Harness : CSV écrit dans ${relative(process.cwd(), chemin)}`);
}

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/bench/harness.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/bench/harness.ts`

Remplacer :
```
  const texte: string[] = [];
  texte.push(entete.map((nom, j) => ecrireCellule(String(nom) === nom ? nom : (nom as never), `en-tête, colonne ${j + 1}`)).join(";"));
  for
```

Par :
```
  const colonnes: string[] = [];
  for (const [j, colonne] of entete.entries()) {
    if (typeof colonne !== "string") {
      throw new TypeError(`Harness : en-tête, colonne ${j + 1}, le nom doit être un texte`);
    }
    colonnes.push(ecrireCellule(colonne, `en-tête, colonne ${j + 1}`));
  }
  const texte: string[] = [colonnes.join(";")];
  for
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/bench/harness.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm run format >/dev/null 2>&1; npm run verifier 2>&1 | tail -60
```

Résultat :

```
> nuit-blanche-studio@1.0.0 verifier
> npm run lint && npm run types && npm test


> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 20 files in 6ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

bench/harness.ts(81,14): error TS2322: Type '(valeurs: readonly number[]) => number | undefined' is not assignable to type 'Statistique'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.
bench/harness.ts(84,54): error TS2532: Object is possibly 'undefined'.
bench/harness.ts(84,75): error TS2532: Object is possibly 'undefined'.
bench/harness.ts(104,14): error TS2322: Type '(valeurs: readonly number[]) => number | undefined' is not assignable to type 'Statistique'.
  Type 'number | undefined' is not assignable to type 'number'.
    Type 'undefined' is not assignable to type 'number'.
[This command modified 1 file you've previously read: ../issue-10/bench/harness.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && grep -rn " as number\|!\]\|\]!" bench src | head; sed -n 75,110p bench/harness.ts
```

Résultat :

```
bench/harness.ts:221:    controle: controle as number,
 * habituel ».
 *
 * @param valeurs la série de durées (non modifiée)
 * @returns la médiane
 * Complexité : O(n log n), le tri.
 */
export const mediane: Statistique = (valeurs) => {
  const triees = trierCopie(valeurs);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
};

/**
 * Le 95e centile, par la méthode du rang le plus proche : la valeur de rang
 * ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1.
 *
 * Pourquoi ce chiffre : le client demande des tours de 50 ms « 95 fois sur
 * 100 ». La médiane cache les tours lents ; le 95e centile les regarde.
 * Pourquoi arrondir au-dessus : au rang ceil(0,95 x n), au moins 95 % des
 * valeurs sont inférieures ou égales à celle qu'on lit. Tronquer (n = 21 :
 * rang 19 au lieu de 20) donnerait un chiffre trop optimiste. Pour 400 tours,
 * on lit le 380e : les 20 plus lents sont les 5 % qu'on laisse passer.
 * Le « - 1 » passe du rang (compté à partir de 1) à l'indice du tableau
 * (compté à partir de 0).
 *
 * @param valeurs la série de durées (non modifiée)
 * @returns le 95e centile
 * Complexité : O(n log n), le tri.
 */
export const centile95: Statistique = (valeurs) => {
  const triees = trierCopie(valeurs);
  const rang = Math.ceil(0.95 * triees.length);
  return triees[rang - 1];
};

// =============================================================================
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && python3 - <<'EOF'
p="bench/harness.ts"
s=open(p).read()
s=s.replace("""  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;""","""  const milieu = Math.floor(triees.length / 2);
  // La série a au moins une valeur, donc milieu et milieu - 1 (n pair, n >= 2)
  // sont des indices valides : « as number » le dit à TypeScript.
  const haut = triees[milieu] as number;
  return triees.length % 2 === 1 ? haut : ((triees[milieu - 1] as number) + haut) / 2;""")
s=s.replace("""  const rang = Math.ceil(0.95 * triees.length);
  return triees[rang - 1];""","""  const rang = Math.ceil(0.95 * triees.length);
  // n >= 1 donne 1 <= rang <= n : l'indice rang - 1 existe toujours.
  return triees[rang - 1] as number;""")
open(p,"w").write(s)
EOF
npm run format >/dev/null 2>&1; npm run verifier 2>&1 | grep -v "^# \|✔" | tail -60
```

Résultat :

```
> tsc --noEmit


> nuit-blanche-studio@1.0.0 test
> node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts"

▶ aImplementer, l'aide des fonctions vides
▶ la reproductibilité
▶ les flux
▶ les réels
▶ les entiers
▶ la chance
▶ choisir et mélanger
▶ les erreurs explicites
▶ la détection elle-même
▶ le dépôt
Harness : Node lancé sans --expose-gc, le ramasse-miettes n'est pas forcé
▶ mediane
▶ centile95
▶ les erreurs des statistiques
▶ mesurer
▶ les erreurs de mesurer
▶ ecrireCsv
ℹ tests 84
ℹ suites 16
ℹ pass 84
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 114.050625
ℹ start of coverage report
ℹ ---------------------------------------------------------------------------------------------------------------------
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ ---------------------------------------------------------------------------------------------------------------------
ℹ bench                |        |          |         | 
ℹ  generateur          |        |          |         | 
ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
ℹ   brique1.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique2.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique3.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique4.ts         | 100.00 |   100.00 |  100.00 | 
ℹ  harness.ts          |  91.03 |    89.19 |   90.91 | 129-130 156-157 256-257 300-301 306-307 313-314 354-366 371-379
ℹ src                  |        |          |         | 
ℹ  a-implementer.ts    | 100.00 |   100.00 |  100.00 | 
ℹ  brique1-recherche   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique2-minuteries  |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique3-chemins     |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  serveur             |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ ---------------------------------------------------------------------------------------------------------------------
ℹ all files            |  97.92 |    93.60 |   95.45 | 
ℹ ---------------------------------------------------------------------------------------------------------------------
ℹ end of coverage report
[This command modified 1 file you've previously read: ../issue-10/bench/harness.ts. Call Read before editing.]
```

### Réponse de l'agent (14:53:17 UTC)

Tout est vert. Je vérifie maintenant le lanceur à la main, avec et sans `--expose-gc`.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && node --import tsx bench/harness.ts; echo "code=$?"; node --expose-gc --import tsx bench/harness.ts; echo "code=$?"; for f in bench/resultats/*.csv; do echo "== $f"; cat "$f"; done; rm -f bench/resultats/*.csv; git status --short
```

Résultat :

```
Harness : lancez Node avec --expose-gc (npm run bench), sinon ce n'est pas une mesure.
code=1
Harness : CSV écrit dans bench/resultats/2026-12-02T14-53-19_fonction-vide.csv
code=0
== bench/resultats/2026-12-02T14-53-19_fonction-vide.csv
nom;repetitions;mediane_ms;p95_ms;controle
fonction-vide;400;0.000;0.000;0
 M bench/harness.ts
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && node -e '
import("./bench/harness.ts").then(({ecrireCsv, mesurer, mediane})=>{
 for (const f of [()=>ecrireCsv("/tmp/x","a..b.csv",["a"],[[1]]), ()=>ecrireCsv("/tmp/x","a.csv",[],[]), ()=>ecrireCsv("/tmp/x","a.csv",[1],[]), ()=>mesurer("x",()=>"s",{echauffement:0,repetitions:1}), ()=>mesurer("x",()=>0,{repetitions:1}), ()=>mediane([1,,3])])
  try{f();console.log("PAS DE REFUS")}catch(e){console.log(e.name, e.message)}
})' 2>&1 | grep -v ramasse
```

Résultat :

```
RangeError Harness : nom de fichier refusé (« a..b.csv »)
RangeError Harness : l'en-tête est vide
TypeError Harness : en-tête, colonne 1, le nom doit être un texte
TypeError Harness : x doit rendre un nombre, reçu string
TypeError Harness : echauffement doit être un nombre, reçu undefined
RangeError Harness : la valeur 1 de la série n'est pas un nombre fini (undefined)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git add bench/harness.ts && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
feat(harness): mesure, statistiques et CSV

Closes #10

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/10-harness 2>&1 | tail -2; git log --oneline -4; git status --short
```

Résultat :

```
   e41c3ce..0533933  feat/10-harness -> feat/10-harness
branch 'feat/10-harness' set up to track 'origin/feat/10-harness'.
0533933 feat(harness): mesure, statistiques et CSV
4b8f308 Merge commit '5f1a713' into feat/10-harness
e41c3ce test(harness): statistiques, mesure et CSV
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

### Réponse de l'agent (14:53:54 UTC)

Le harness de l'issue #10 est écrit, `npm run verifier` passe (84 tests sur 84), et la branche `feat/10-harness` est poussée. Seul `bench/harness.ts` a changé.

## 1. Commits et fichiers

```
0533933 feat(harness): mesure, statistiques et CSV        (auteur Alexandre Duro, pied « Closes #10 »)
4b8f308 Merge commit '5f1a713' into feat/10-harness
e41c3ce test(harness): statistiques, mesure et CSV
```
Le push a aussi publié le commit de fusion `4b8f308`. Il était local, je ne l'ai pas créé.

## 2. Tests

`npm run verifier` : lint, types et tests au vert, 84 tests réussis. Couverture totale : 97,92 % des lignes, 93,60 % des branches, 95,45 % des fonctions. Pour `bench/harness.ts` seul : 91 / 89 / 90,9 %. Ce qui n'est pas couvert, c'est le lanceur et quelques messages d'erreur de type.

J'ai lancé le lanceur à la main :
- **Sans `--expose-gc`** : il affiche « Harness : lancez Node avec --expose-gc (npm run bench), sinon ce n'est pas une mesure. » et sort avec le code 1.
- **Avec `--expose-gc`** : il écrit `bench/resultats/2026-12-02T14-53-19_fonction-vide.csv`, qui contient `nom;repetitions;mediane_ms;p95_ms;controle` puis `fonction-vide;400;0.000;0.000;0`. J'ai supprimé le fichier ensuite, aucun CSV n'est commité.

## 3. Les fonctions

- **`trierCopie`** (interne) vérifie la série (un tableau, non vide, que des nombres finis) et rend une copie triée. La copie existe parce que le contrat interdit de modifier ce qu'on reçoit. Le comparateur `a - b` évite le tri alphabétique. O(n log n).
- **`mediane`** rend la valeur du milieu, ou la moyenne des deux du milieu si la série est paire. On la préfère à la moyenne parce qu'une seule répétition lente ne la déplace pas. O(n log n).
- **`centile95`** rend la valeur de rang `ceil(0,95 × n)`, en comptant à partir de 1, donc l'indice `rang - 1`. L'arrondi vers le haut garantit qu'au moins 95 % des valeurs sont inférieures ou égales. Pour 400 tours, c'est la 380e valeur. O(n log n).
- **`verifierEntier`** (interne) rejette une option qui n'est pas un nombre (TypeError) et une option non entière ou sous son minimum (RangeError). O(1).
- **`consommer`** (interne) lit la somme de contrôle, exige que ce soit un nombre et qu'elle soit la même à chaque appel. Sinon elle lève l'erreur exacte du contrat. Lire la somme empêche le moteur de supprimer le calcul. O(1).
- **`mesurer`** vérifie tous les arguments avant le premier appel, puis fait l'échauffement (pour que le moteur ait compilé le code avant qu'on chronomètre), puis les répétitions chronométrées avec `performance.now()`. Le ramasse-miettes est forcé avant chaque répétition quand il est disponible. Sans lui, un avertissement s'affiche une fois et la mesure continue. Le résultat contient les durées, la médiane, le 95e centile et la somme.
- **`ecrireCellule`** (interne) écrit un entier tel quel et un nombre à virgule avec `toFixed(3)`. Elle refuse « ; », `\r` et `\n` (il n'y a pas de guillemets) ainsi que NaN et ±∞.
- **`ecrireCsv`** vérifie tout avant d'écrire (types, nom de fichier, en-tête, largeur des lignes), crée le dossier s'il manque, remplace le fichier du même nom et rend son chemin. O(taille du fichier).
- **`mesurerFonctionVide`** fait 200 appels de chauffe puis 400 répétitions, et écrit `<horodatage>_fonction-vide.csv`. L'horodatage est passé en paramètre : l'horloge ne sert qu'au nom du fichier.
- **Le lanceur**, protégé par `import.meta.main`, refuse de tourner sans ramasse-miettes forcé, sinon il appelle `mesurerFonctionVide`.

## 4. Choix et écarts à signaler

1. **Moment du ramasse-miettes.** Ta consigne dit « avant la série », l'issue dit « entre les séries », le contrat dit « avant chacun ». J'ai suivi le contrat : un passage avant chaque répétition, hors du chronomètre.
2. **Le nom `a..b.csv`.** L'expression régulière du contrat l'accepte, mais le texte du contrat dit « pas de « .. » ». Le test ne le couvre pas. Je le refuse, en suivant le texte du contrat.
3. **Valeur qui n'est pas un nombre dans une série** (`"3"`, `null`, `undefined`) : RangeError, comme le demande le test, qui s'appuie sur la formule « pas un nombre fini » du contrat.
4. **Ajouts prudents, absents du test et du contrat :**
   - un en-tête vide lève une RangeError ;
   - un nom de colonne qui n'est pas un texte lève une TypeError ;
   - une ligne qui n'est pas un tableau lève une TypeError ;
   - une fonction mesurée qui rend autre chose qu'un nombre lève une TypeError ;
   - une option absente ou qui n'est pas un nombre lève une TypeError (NaN reste une RangeError, comme dans le test).
5. **Paramètres du lanceur.** 200 appels de chauffe comme dans le cours, `NOMBRE_TOURS` (400) répétitions. Le CSV a une ligne par mesure avec la somme de contrôle en plus. L'horodatage est en UTC (`toISOString`), comme dans le cours.
6. **Avertissement dans `npm test`.** Une ligne « Node lancé sans --expose-gc » s'affiche une fois pendant les tests. C'est voulu : le contrat demande que le harness le dise.
7. Deux `as number` sur des indices dont on sait qu'ils existent, chacun avec un commentaire, parce que TypeScript strict ne peut pas le prouver seul.

## 5. Proposition de ligne pour `JOURNAL_IA.md`

> 2026-12-02 — Harness (#10), agent de code. Demandé : `bench/harness.ts` repris du cours (mesure, médiane, 95e centile au rang le plus proche, CSV, lanceur protégé par `import.meta.main`). Gardé : échauffement, répétitions, résultat consommé, ramasse-miettes forcé, horodatage du nom de fichier. Rejeté : sujets, tailles croissantes, mémoire, protocole JSON du cours. Erreur trouvée : la consigne, l'issue et le contrat ne disaient pas la même chose sur le moment du ramasse-miettes (le contrat a été suivi : avant chaque répétition), et le contrat se contredit sur « a..b.csv » (refusé, comme le dit son texte).

## Message reçu (15:00:28 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #16 (harness) demande des changements : l'agent de tests vient d'ajouter les tests correspondants (`git pull` dans ton worktree, commit `11a1a60`), trois sont rouges, à toi de les faire passer sans les modifier. Vise 5 minutes.

Dans `bench/harness.ts` :
1. **`ecrireCsv` vérifie ses arguments dans l'ordre des paramètres** (le point bloquant) : le dossier, le nom du fichier, puis tout l'en-tête (vide, puis le contenu de chaque colonne), et seulement ensuite `lignes`. La première faute gagne.
2. **Une fonction mesurée qui rend `NaN`** reçoit une erreur qui commence par « Harness : » et qui parle de `NaN`, y compris avec une seule répétition (aujourd'hui `NaN` passe sans erreur dans ce cas).
3. **Une case vide** (tableau à trou, cellule `undefined`) est refusée et rien n'est écrit : ne te sers pas de `map` pour parcourir une ligne, il saute les trous.
4. Ajoute en commentaire pourquoi l'horloge est `performance.now()` et pas `Date.now()` (monotone, précise sous la milliseconde : c'est une question classique de jury).

`npm run verifier` doit passer. Commit `fix(harness): ordre des vérifications, NaN et cases vides`, même auteur qu'avant (`--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`), même ligne `Co-Authored-By`, puis push. Rends-moi le `git log --oneline -3`, la sortie verte, et la couverture de `bench/harness.ts`.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git pull -q && git log --oneline -3 && git show 11a1a60 --stat && git show 11a1a60 -- tests/harness.test.ts | head -200
```

Résultat :

```
11a1a60 test(harness): ordre des vérifications, cases vides, fonction vide
0533933 feat(harness): mesure, statistiques et CSV
4b8f308 Merge commit '5f1a713' into feat/10-harness
commit 11a1a6013be64afd66a52542651a5a12ff64093d
Author: Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>
Date:   Wed Dec 2 15:59:57 2026 +0100

    test(harness): ordre des vérifications, cases vides, fonction vide
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

 tests/harness.test.ts | 135 +++++++++++++++++++++++++++++++++++++++++++++++++-
 1 file changed, 134 insertions(+), 1 deletion(-)
commit 11a1a6013be64afd66a52542651a5a12ff64093d
Author: Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>
Date:   Wed Dec 2 15:59:57 2026 +0100

    test(harness): ordre des vérifications, cases vides, fonction vide
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

diff --git a/tests/harness.test.ts b/tests/harness.test.ts
index 51a6d71..452a9d3 100644
--- a/tests/harness.test.ts
+++ b/tests/harness.test.ts
@@ -15,7 +15,8 @@ import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "no
 import { tmpdir } from "node:os";
 import { join, resolve } from "node:path";
 import { after, before, describe, test } from "node:test";
-import { centile95, ecrireCsv, mediane, mesurer } from "../bench/harness.ts";
+import { centile95, ecrireCsv, mediane, mesurer, mesurerFonctionVide } from "../bench/harness.ts";
+import type { CelluleCsv } from "../src/contrat.ts";
 
 /** Toutes les erreurs du harness commencent par le nom de la pièce. */
 const DEBUT_MESSAGE = /^Harness : /;
@@ -249,6 +250,38 @@ describe("mesurer", () => {
     });
   });
 
+  test("une fonction qui rend autre chose qu'un nombre : TypeError", () => {
+    // Le contrat type la fonction () => number ; undefined (une fonction qui
+    // oublie son return) ou un texte ne sont pas une somme de contrôle.
+    for (const rendu of [undefined, "5", null]) {
+      const fonction = (() => rendu) as unknown as () => number;
+      assert.throws(() => mesurer("pas-un-nombre", fonction, { echauffement: 0, repetitions: 2 }), {
+        name: "TypeError",
+        message: DEBUT_MESSAGE,
+      });
+    }
+  });
+
+  test("une fonction qui rend NaN : l'erreur parle de NaN, pas d'une somme qui change", () => {
+    // NaN !== NaN : une comparaison naïve dirait « ne rend pas la même somme »
+    // alors que la fonction rend toujours la même chose, une somme invalide.
+    // Avec une seule répétition, il n'y a même rien à comparer : NaN doit quand
+    // même être refusé.
+    for (const options of [
+      { echauffement: 0, repetitions: 3 },
+      { echauffement: 0, repetitions: 1 },
+    ]) {
+      assert.throws(
+        () => mesurer("nan", () => Number.NaN, options),
+        (erreur: unknown) =>
+          erreur instanceof Error &&
+          DEBUT_MESSAGE.test(erreur.message) &&
+          erreur.message.includes("NaN") &&
+          !erreur.message.i
[… 4762 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/bench/harness.ts`

Résultat :

```
140	 *
141	 * Pourquoi consommer le résultat : un calcul dont personne ne lit le résultat
142	 * peut être supprimé par le compilateur à la volée, et l'on chronométrerait du
143	 * vide. Ici, la somme est lue, comparée à la première, puis rendue dans le
144	 * résultat de la mesure : le calcul ne peut pas disparaître. La comparaison
145	 * attrape aussi une fonction qui ne fait pas toujours la même chose.
146	 *
147	 * @param nom le nom de la mesure, pour le message d'erreur
148	 * @param somme la somme rendue par cet appel
149	 * @param attendue la somme du premier appel (undefined au premier appel)
150	 * @returns la somme de contrôle à garder
151	 * Erreurs : pas un nombre, TypeError ; somme différente, Error du contrat.
152	 * Complexité : O(1).
153	 */
154	function consommer(nom: string, somme: unknown, attendue: number | undefined): number {
155	  if (typeof somme !== "number") {
156	    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
157	  }
158	  if (attendue !== undefined && somme !== attendue) {
159	    throw new Error(`Harness : ${nom} ne rend pas la même somme de contrôle`);
160	  }
161	  return somme;
162	}
163	
164	/**
165	 * Mesure une fonction : `echauffement` appels non chronométrés, puis
166	 * `repetitions` appels chronométrés un par un avec performance.now().
167	 *
168	 * Pourquoi un échauffement : les premiers appels passent par l'interpréteur,
169	 * puis le moteur compile le code chaud. Mesurer dès le premier appel, c'est
170	 * mesurer la compilation, pas l'algorithme.
171	 * Pourquoi le ramasse-miettes avant chaque répétition (contrat : « avant
172	 * chacun ») : il passe quand il veut ; le forcer avant le chronomètre évite
173	 * qu'une répétition paie le ménage laissé par la précédente. Sans --expose-gc,
174	 * globalThis.gc n'existe pas : on le dit une fois, et on mesure quand même
175	 * (les tests tournent ainsi). Le lanceur, lui, refuse de mesurer sans.
176	 *
177	 * @param nom le nom de la mesure (il finit dans le CSV)
178	 * @param fonction la fonction à mesurer, qui rend une somme de contrôle
179	 * @param options le nombre d'appels de chauffe et de répétitions
180	 * @returns le nom, les durées en ms, leur médiane, leur 95e centile, la somme
181	 * Erreurs : voir Mesurer dans le contrat ; les options sont vérifiées avant le
182	 * premier appel.
183	 * Complexité : O(r log r) en plus des appels, avec r les répétitions (le tri des
184	 * statistiques).
185	 */
186	export const mesurer: Mesurer = (nom, fonction, options) => {
187	  if (typeof nom !== "string") {
188	    throw new TypeError(`Harness : le nom doit être une chaîne, reçu ${typeof nom}`);
189	  }
190	  if (typeof fonction !== "function") {
191	    throw new TypeError(`Harness : la fonction de ${nom} n'est pas une fonction`);
192	  }
193	  if (typeof options !== "object" || options === null) {
194	    throw new TypeError(`Harness : les options de ${nom} doivent être un objet`);
195	  }
196	  verifierEntier("echauffe
[… 5423 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && python3 - <<'EOF'
p="bench/harness.ts"
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep(""" * @returns la somme de contrôle à garder
 * Erreurs : pas un nombre, TypeError ; somme différente, Error du contrat.""",""" * Pourquoi refuser NaN à part : NaN !== NaN, donc la comparaison dirait à tort
 * « ne rend pas la même somme » ; et avec une seule répétition il n'y aurait
 * rien à comparer, NaN passerait en silence.
 *
 * @returns la somme de contrôle à garder
 * Erreurs : pas un nombre, TypeError ; NaN, RangeError ; somme différente,
 * Error du contrat.""")
rep("""    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
  }
""","""    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
  }
  if (Number.isNaN(somme)) {
    throw new RangeError(`Harness : ${nom} rend NaN, ce n'est pas une somme de contrôle`);
  }
""")
rep(""" * mesurer la compilation, pas l'algorithme.
""",""" * mesurer la compilation, pas l'algorithme.
 * Pourquoi performance.now() et pas Date.now() : Date.now() donne l'heure
 * murale, à la milliseconde près, et elle peut reculer ou sauter quand le
 * système recale son horloge. performance.now() est monotone (elle ne recule
 * jamais) et précise sous la milliseconde : indispensable quand un appel dure
 * quelques microsecondes et qu'un tour n'a que 50 ms.
""")
rep("""  if (!Array.isArray(entete)) {
    throw new TypeError("Harness : l'en-tête doit être un tableau");
  }
  if (!Array.isArray(lignes)) {
    throw new TypeError("Harness : les lignes doivent être un tableau");
  }
  if (entete.length === 0) {
    throw new RangeError("Harness : l'en-tête est vide");
  }

  const colonnes: string[] = [];
  for (const [j, colonne] of entete.entries()) {
    if (typeof colonne !== "string") {
      throw new TypeError(`Harness : en-tête, colonne ${j + 1}, le nom doit être un texte`);
    }
    colonnes.push(ecrireCellule(colonne, `en-tête, colonne ${j + 1}`));
  }
  const texte: string[] = [colonnes.join(";")];
  for (const [i, ligne] of lignes.entries()) {""","""  // Ordre du contrat : tout l'en-tête est vérifié avant de regarder les lignes.
  if (!Array.isArray(entete)) {
    throw new TypeError("Harness : l'en-tête doit être un tableau");
  }
  if (entete.length === 0) {
    throw new RangeError("Harness : l'en-tête est vide");
  }
  const colonnes: string[] = [];
  for (let j = 0; j < entete.length; j++) {
    const colonne = entete[j];
    if (typeof colonne !== "string") {
      throw new TypeError(`Harness : en-tête, colonne ${j + 1}, le nom doit être un texte`);
    }
    colonnes.push(ecrireCellule(colonne, `en-tête, colonne ${j + 1}`));
  }
  if (!Array.isArray(lignes)) {
    throw new TypeError("Harness : les lignes doivent être un tableau");
  }

  const texte: string[] = [colonnes.join(";")];
  for (let i = 0; i < lignes.length; i++) {
    const ligne = lignes[i];""")
rep("""    texte.push(
      ligne
        .map((cellule, j) => ecrireCellule(cellule, `ligne ${i + 1}, colonne ${j + 1}`))
        .join(";"),
    );""","""    // Une boucle par indice, pas map : map saute les trous d'un tableau
    // ([1, <trou>, 3]), qui s'écriraient « 1;;3 ». Ici un trou se lit undefined,
    // et ecrireCellule le refuse.
    const cellules: string[] = [];
    for (let j = 0; j < ligne.length; j++) {
      cellules.push(ecrireCellule(ligne[j] as CelluleCsv, `ligne ${i + 1}, colonne ${j + 1}`));
    }
    texte.push(cellules.join(";"));""")
open(p,"w").write(s)
EOF
npm run format >/dev/null 2>&1; npm run verifier 2>&1 | grep -E "error|✖|ℹ (tests|pass|fail)|harness.ts|all files|not ok" 
```

Résultat :

```
ℹ tests 91
ℹ pass 91
ℹ fail 0
ℹ  harness.ts          |  96.23 |    93.75 |  100.00 | 129-130 317-318 329-330 390-398
ℹ all files            |  99.09 |    96.18 |  100.00 |
[This command modified 1 file you've previously read: ../issue-10/bench/harness.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && sed -i '' -e 's/function ecrireCellule(cellule: CelluleCsv, ou: string): string {/function ecrireCellule(cellule: unknown, ou: string): string {/' -e 's/ecrireCellule(ligne\[j\] as CelluleCsv, /ecrireCellule(ligne[j], /' -e 's/ \* @param cellule un texte ou un nombre$/ * @param cellule un texte ou un nombre (unknown : un trou de tableau se lit undefined)/' bench/harness.ts && npm run format >/dev/null 2>&1; npm run verifier 2>&1 | grep -E "error|✖|ℹ (tests|pass|fail)|harness.ts|all files|not ok"; git diff --stat
```

Résultat :

```
bench/harness.ts:19:3 lint/correctness/noUnusedImports  FIXABLE  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ℹ tests 91
ℹ pass 91
ℹ fail 0
ℹ  harness.ts          |  96.23 |    93.75 |  100.00 | 129-130 317-318 329-330 390-398
ℹ all files            |  99.09 |    96.18 |  100.00 | 
 bench/harness.ts | 47 +++++++++++++++++++++++++++++++++--------------
 1 file changed, 33 insertions(+), 14 deletions(-)
[This command modified 1 file you've previously read: ../issue-10/bench/harness.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && sed -i '' '/^  type CelluleCsv,$/d' bench/harness.ts && npm run format >/dev/null 2>&1; npm run verifier > <tmp-session>/scratchpad/verif10.txt 2>&1; echo "code=$?"; grep -E "error|✖|Checked|ℹ (tests|pass|fail)|harness.ts|all files" <tmp-session>/scratchpad/verif10.txt; node --expose-gc --import tsx bench/harness.ts && cat bench/resultats/*.csv && rm -f bench/resultats/*.csv; git status --short
```

Résultat :

```
code=0
Checked 20 files in 7ms. No fixes applied.
ℹ tests 91
ℹ pass 91
ℹ fail 0
ℹ  harness.ts          |  96.22 |    93.75 |  100.00 | 128-129 316-317 328-329 389-397
ℹ all files            |  99.09 |    96.18 |  100.00 | 
Harness : CSV écrit dans bench/resultats/2026-12-02T15-01-12_fonction-vide.csv
nom;repetitions;mediane_ms;p95_ms;controle
fonction-vide;400;0.000;0.000;0
 M bench/harness.ts
[This command modified 1 file you've previously read: ../issue-10/bench/harness.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git add bench/harness.ts && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
fix(harness): ordre des vérifications, NaN et cases vides

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -q 2>&1 | tail -2; git log --oneline -3; git status -sb | head -1
```

Résultat :

```
 ! [remote rejected] feat/10-harness -> feat/10-harness (failed)
error: failed to push some refs to 'https://github.com/RaptorZ99/nuit-blanche-studio.git'
5afaf5b fix(harness): ordre des vérifications, NaN et cases vides
11a1a60 test(harness): ordre des vérifications, cases vides, fonction vide
0533933 feat(harness): mesure, statistiques et CSV
## feat/10-harness...origin/feat/10-harness [ahead 1]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git fetch -q origin && git status -sb | head -1 && git push origin feat/10-harness 2>&1 | tail -5
```

Résultat :

```
## feat/10-harness...origin/feat/10-harness [ahead 1]
To https://github.com/RaptorZ99/nuit-blanche-studio.git
   11a1a60..5afaf5b  feat/10-harness -> feat/10-harness
```

### Réponse de l'agent (15:01:41 UTC)

Les quatre corrections demandées par la relecture de la PR #16 sont faites et poussées. `npm run verifier` passe (91 tests sur 91) sans que j'aie touché aux tests. Le premier push a été rejeté par le serveur avec « failed », sans autre message. Après un `fetch`, la branche n'avait divergé de rien et le deuxième push est passé (`11a1a60..5afaf5b`).

**`git log --oneline -3`**
```
5afaf5b fix(harness): ordre des vérifications, NaN et cases vides
11a1a60 test(harness): ordre des vérifications, cases vides, fonction vide
0533933 feat(harness): mesure, statistiques et CSV
```
Le commit a l'auteur Alexandre Duro et la seule ligne `Co-Authored-By`. Un seul fichier a changé : `bench/harness.ts`.

**Sortie de `npm run verifier`** (code de sortie 0)
```
Checked 20 files in 7ms. No fixes applied.     (lint)
tsc --noEmit                                   (aucune erreur)
ℹ tests 91
ℹ pass 91
ℹ fail 0
```

**Couverture de `bench/harness.ts`** : 96,22 % des lignes, 93,75 % des branches, 100 % des fonctions. Sur tous les fichiers : 99,09 / 96,18 / 100 %. Les lignes non couvertes sont le lanceur (389-397), le refus d'une option qui n'est pas un nombre (128-129), et les refus de colonne d'en-tête pas en texte (316-317) et de ligne pas en tableau (328-329).

**Ce qui a changé**
1. **Ordre des vérifications dans `ecrireCsv`** : le dossier, puis le nom du fichier, puis tout l'en-tête (un tableau, non vide, chaque colonne en texte sans « ; » ni retour à la ligne), et seulement ensuite `lignes`. La première faute donne l'erreur.
2. **`NaN`** : `consommer` le refuse avec une RangeError « Harness : <nom> rend NaN, ce n'est pas une somme de contrôle », même avec une seule répétition. Le commentaire explique pourquoi : `NaN !== NaN`, donc sans ce test l'erreur parlerait à tort d'une somme qui change.
3. **Cases vides** : les lignes et les en-têtes se parcourent avec une boucle par indice, plus avec `map`. Un trou se lit donc `undefined`, et `ecrireCellule` le refuse avec une TypeError. J'ai aussi fait accepter `unknown` à `ecrireCellule`, ce qui supprime le cast. Rien n'est écrit sur le disque, car tout est vérifié avant l'écriture.
4. **Commentaire sur l'horloge** dans `mesurer` : `Date.now()` donne l'heure murale à la milliseconde près, et elle peut reculer ou sauter quand le système recale son horloge. `performance.now()` est monotone et précise sous la milliseconde.

`npm run bench` lancé à la main écrit toujours un CSV correct (`fonction-vide;400;0.000;0.000;0`). Je l'ai supprimé ensuite, l'arbre de travail est propre.

**Ligne pour `JOURNAL_IA.md`** : 2026-12-02 — Harness (#10), correction après relecture. Demandé : ordre des vérifications de `ecrireCsv`, refus de NaN, refus des cases vides, commentaire sur l'horloge. Gardé : les quatre. Erreur trouvée : `map` sautait les trous d'un tableau, donc une case vide s'écrivait en silence « 1;;3 ».
