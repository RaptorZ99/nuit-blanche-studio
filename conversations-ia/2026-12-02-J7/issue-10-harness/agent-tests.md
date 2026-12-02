# Conversation IA - agent de tests (Claude Opus 5.5)

- Agent : agent de tests (Claude Opus 5.5)
- Effort : high
- Issue : #10 - Harness des ateliers repris dans bench/
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:47:01 UTC)

Tu es l'**agent de tests** de l'issue #10 (le harness de mesure) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 8 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de tests et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10` (chemin avec espaces : guillemets). Branche `feat/10-harness`, qui part de la branche du contrat, pas encore fusionnée dans `main` : c'est voulu. Lance `npm ci`.

**Auteur des commits** (le propriétaire du harness) : ajoute à chaque `git commit` l'option `--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`.

## Ta mission

`gh issue view 10 -R RaptorZ99/nuit-blanche-studio`, puis dans `src/contrat.ts` la partie du harness (`OptionsMesure`, `ResultatMesure`, `Mesurer`, `Statistique`, `CelluleCsv`, `EcrireCsv` et leurs commentaires, qui fixent la définition du 95e centile, le format du CSV et les erreurs) et la fonction vide `bench/harness.ts`. Le modèle du cours, en lecture seule, pour comprendre d'où vient ce harness : `<cours>/efrei-logistique-perf/bench/harness.ts`. Tu écris un seul fichier : `tests/harness.test.ts`.

1. **Les statistiques, sur des séries calculées à la main** (le calcul en commentaire) : la médiane d'une série impaire, paire, non triée, d'une seule valeur, de valeurs toutes égales ; le 95e centile selon la définition du contrat sur des séries de 1, 20, 100 et 400 valeurs (400, c'est le nombre de tours : le test montre quel rang est lu) ; l'entrée n'est jamais modifiée ; série vide, valeur non finie, mauvais type : l'erreur du contrat.
2. **La mesure** : avec une fonction qui compte ses appels, le nombre d'appels vaut échauffement plus répétitions ; le résultat porte autant de durées que de répétitions, toutes finies et positives ou nulles ; la médiane et le 95e centile du résultat sont ceux de ses durées ; la somme de contrôle de la fonction est bien consommée et rendue ; options mal formées (négatives, non entières, zéro répétition) : l'erreur du contrat. La mesure marche sans `--expose-gc` (les tests tournent sans ce drapeau).
3. **Le CSV** : écrit dans un dossier temporaire du système (jamais dans le dépôt), relu par le test : en-tête, une ligne par mesure, séparateur et format des nombres du contrat ; le dossier est créé s'il manque ; un nom de fichier dangereux (`../x.csv`, un chemin absolu, un nom vide) est refusé ; une cellule qui contient le séparateur ou un saut de ligne ne casse pas le fichier (selon ce que dit le contrat). Nettoie le dossier temporaire à la fin.
4. Les tests doivent échouer parce que la fonction vide lève « … : à implémenter (issue #10) ». `npm run lint` et `npm run types` passent. Commit `test(harness): statistiques, mesure et CSV`, push.

Si le contrat est ambigu ou te semble faux, ne le modifie pas : écris le test selon la lecture la plus naturelle et signale-le dans ton rapport.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git status && git log --oneline -3 && ls tests bench src && cat bench/harness.ts && cat package.json && gh issue view 10 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
On branch feat/10-harness
nothing to commit, working tree clean
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
bench:
generateur
harness.ts
resultats

src:
a-implementer.ts
brique1-recherche
brique2-minuteries
brique3-chemins
brique4-transfert
contrat.ts
serveur

tests:
a-implementer.test.ts
alea.test.ts
depot.test.ts
// Le harness : le banc de mesure. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #10 le reprend du cours
// (efrei-logistique-perf/bench/harness.ts), en ne gardant que ce qui sert au
// projet. Ce qu'il offre est fixé par Mesurer, Statistique et EcrireCsv dans
// src/contrat.ts.

import { aImplementer } from "../src/a-implementer.ts";
import type { EcrireCsv, Mesurer, Statistique } from "../src/contrat.ts";

/**
 * Mesure une fonction : échauffement, répétitions chronométrées, résultat
 * consommé, médiane et 95e centile. Voir Mesurer dans le contrat.
 */
export const mesurer: Mesurer = aImplementer("Harness", 10);

/** La médiane d'une série de durées. Voir Statistique dans le contrat. */
export const mediane: Statistique = aImplementer("Harness", 10);

/**
 * Le 95e centile d'une série de durées, par la méthode du rang le plus proche.
 * Voir Statistique dans le contrat.
 */
export const centile95: Statistique = aImplementer("Harness", 10);

/** Écrit un CSV dans un dossier donné. Voir EcrireCsv dans le contrat. */
export const ecrireCsv: EcrireCsv = aImplementer("Harness", 10);
{
  "name": "nuit-blanche-studio",
  "version": "1.0.0",
  "private": true,
  "description": "Simulation du serveur de Terres d'Estuaire : quatre briques algorithmiques mesurées. Algorithmie comparative, M2 EFREI Bordeaux, équipe Les Loubards.",
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "test": "node --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
    "lint": "biome check .",
    "format": "biome check --write .",
    "types": "tsc --noEmit",
    "verifier": "npm run lint && npm run types && npm test"
  },
  "devDependencies": {
    "@biomejs/biome": "2.6.9",
    "@types/node": "24.19.4",
    "tsx": "4.23.15",
    "typescript": "7.0.2"
  }
}
title:	Harness des ateliers repris dans bench/
state:	OPEN
author:	RaptorZ99 ([nom affiché])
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

Ticket du sprint 1 (`FICHE_DE_CADRAGE.md` §5) : « Le harness des ateliers repris dans `bench/` », fini quand « il mesure une fonction vide et écrit un CSV ». Règle du projet (`CLAUDE.md`) : «
[… 2308 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && grep -n "" src/contrat.ts | sed -n '1,40p'; grep -n -i "harness\|Mesur\|Statistique\|Csv\|centile" src/contrat.ts | head -60; cat src/a-implementer.ts; cat tests/a-implementer.test.ts | head -40; ls node_modules >/dev/null 2>&1 && echo HAS_NM
```

Résultat :

```
Exit code 1
1:// Le contrat entre les briques (issue #2).
2://
3:// Ce fichier dit ce que chaque pièce reçoit et rend : les données que le
4:// générateur écrit, la signature de chaque brique, celles du générateur, du
5:// harness et de la boucle des tours, et les constantes du cadrage. Il ne
6:// contient aucun algorithme : seulement des types et des constantes.
7://
8:// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
9:// même temps, chacun dans son dossier. Tant que chacun respecte ce fichier, les
10:// pièces s'assemblent sans que personne touche au code d'un autre. Le changer
11:// est une décision de l'équipe (propriétaire : Louis Scarfone, CONTRIBUTING.md).
12://
13:// Règles communes à toutes les pièces
14:// -----------------------------------
15:// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
16://   ni NaN, ni Infinity, ni 1.5, ni plus grand que 2^53 - 1.
17:// - Les indices et les tours se comptent à partir de 0.
18:// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
19://   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
20://   quand le type est bon mais la valeur n'est pas permise (non entière,
21://   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
22://   armer une minuterie déjà en cours). Le message est en français et commence
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24://   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
25://   pour les autres, seul le début est imposé.
26:// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
27://   trouvée donne l'erreur.
28:// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
29://   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
30:// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
31:
32:// =============================================================================
33:// Les constantes du cadrage
34:// =============================================================================
35:
36:/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
37:export const GRAINE = 2026;
38:
39:/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
40:export const NOMBRE_TOURS = 400;
5:// harness et de la boucle des tours, et les constantes du cadrage. Il ne
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
64: * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
184: * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
466:   *   par index peut en manquer : c'est ce que mesure le rappel.
730:// --- Le harness (bench/harness.ts, issue #10) --------------------------------
732:/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
733:export i
[… 4918 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/src/contrat.ts`

Résultat :

```
725	}
726	
727	/** Générateur de la brique 4 (issue #9) : les coffres et les demandes de transfert. */
728	export type GenererBrique4 = (alea: Alea, volumes: Volumes) => DonneesBrique4;
729	
730	// --- Le harness (bench/harness.ts, issue #10) --------------------------------
731	
732	/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
733	export interface OptionsMesure {
734	  /** Appels non mesurés avant la mesure, entier d'au moins 0 : le moteur compile le code. */
735	  echauffement: number;
736	  /** Appels mesurés, entier d'au moins 1. */
737	  repetitions: number;
738	}
739	
740	/** Le résultat d'une mesure. */
741	export interface ResultatMesure {
742	  /** Le nom donné à la mesure (il finit dans le CSV). */
743	  nom: string;
744	  /** La durée de chaque répétition, en millisecondes, dans l'ordre. */
745	  dureesMs: number[];
746	  /** La médiane des durées. */
747	  medianeMs: number;
748	  /** Le 95e centile des durées. */
749	  centile95Ms: number;
750	  /** La somme de contrôle rendue par la fonction mesurée. */
751	  controle: number;
752	}
753	
754	/**
755	 * Mesure une fonction : `echauffement` appels non chronométrés, puis
756	 * `repetitions` appels chronométrés un par un, avec un passage du ramasse-miettes
757	 * avant chacun quand Node est lancé avec --expose-gc (sinon le harness le dit).
758	 *
759	 * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
760	 * pour que le moteur ne puisse pas supprimer un calcul dont personne ne lit le
761	 * résultat. Elle doit rendre la même somme à chaque appel, sinon le harness
762	 * lève une Error « Harness : <nom> ne rend pas la même somme de contrôle ».
763	 *
764	 * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
765	 * échauffement ou répétitions hors de leurs bornes : RangeError ; messages qui
766	 * commencent par « Harness : ».
767	 */
768	export type Mesurer = (
769	  nom: string,
770	  fonction: () => number,
771	  options: OptionsMesure,
772	) => ResultatMesure;
773	
774	/**
775	 * Une statistique d'une série de durées : la médiane ou le 95e centile.
776	 *
777	 * - Médiane : la valeur du milieu de la série triée ; pour un nombre pair de
778	 *   valeurs, la moyenne des deux du milieu.
779	 * - 95e centile, par la méthode du rang le plus proche : la valeur de rang
780	 *   Math.ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1
781	 *   (n = 1 : la valeur ; n = 20 : la 19e ; n = 400 : la 380e). C'est exactement
782	 *   « 95 tours sur 100 » : au moins 95 % des valeurs sont inférieures ou égales
783	 *   au 95e centile, donc le critère est tenu si et seulement s'il reste sous le
784	 *   budget.
785	 *
786	 * La série reçue n'est pas modifiée (on trie une copie).
787	 * Erreurs : pas un tableau, TypeError ; série vide ou valeur qui n'est pas un
788	 * nombre fini, RangeError ; messages qui commencent par « Harness : ».
789	 * Complexité : O(n log n), le tri.
790	 */
791	export type Statis
[… 1789 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && (npm ci --silent 2>&1 | tail -3); cat tests/alea.test.ts | head -30; cat "<cours>/efrei-logistique-perf/bench/harness.ts" | head -120
```

Résultat :

```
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
// Le harness : le banc de mesure de la cellule performance.
// Il lance les variantes d'un même sujet sur des lots de tailles croissantes, répète les mesures
// et exporte les résultats. Il sert à chaque atelier jusqu'au projet.
//
//   npm run bench
//   npm run bench -- --sujet affectation --jeu moyenne --tailles 1000,2000,5000,10000 --variantes naive,tri,map --repetitions 5 --echauffement 200
//   npm run bench -- --liste            (les sujets disponibles et leurs variantes)
//
// Un sujet (bench/sujets/<sujet>.ts) dit quoi mesurer ; le harness dit comment mesurer.
// Résultats : bench/resultats/<horodatage>-<sujet>.csv, une ligne par mesure,
// et bench/resultats/<horodatage>-<sujet>.json, le protocole (machine, jeu, répétitions, échauffement).
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { cpus, totalmem, type as typeOs, release } from "node:os";
import { join, relative, resolve } from "node:path";
import { lireOptions } from "../outils/options.js";
import type { Sujet } from "./sujets/types.js";

const options = lireOptions({
  valeur: ["sujet", "jeu", "tailles", "variantes", "repetitions", "echauffement", "chauffe-max", "resultats"],
  drapeau: ["liste"],
});

const dossierSujets = resolve("bench", "sujets");
if (options.present("liste")) {
  for (const f of readdirSync(dossierSujets).filter(f => f.endsWith(".ts") && f !== "types.ts").sort()) {
    const s: Sujet = (await import(`./sujets/${f.replace(/\.ts$/, ".js")}`)).default;
    console.log(`${s.nom.padEnd(14)} ${s.titre}`);
    console.log(`${"".padEnd(14)} variantes : ${Object.keys(s.variantes).join(", ")} ; par défaut --jeu ${s.parDefaut.jeu} --tailles ${s.parDefaut.tailles.join(",")}`);
  }
  process.exit(0);
}

const nomSuje
[… 5874 caractères coupés à l'export]
```

### Outil : Bash

```bash
node -e 'for (const n of [1,20,21,100,400]) console.log(n, 0.95*n, Math.ceil(0.95*n)); console.log((12.3456).toFixed(3), (-3.14159).toFixed(3), (0.5).toFixed(3))'; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && ls node_modules | head -3; cat biome.json | head -30
```

Résultat :

```
1 0.95 1
20 19 19
21 19.95 20
100 95 95
400 380 380
12.346 -3.142 0.500
@biomejs
@esbuild
@types
{
  "$schema": "https://biomejs.dev/schemas/2.6.9/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "includes": [
      "src/**",
      "bench/**",
      "tests/**",
      "package.json",
      "tsconfig.json",
      "biome.json",
      "!.claude",
      "!data",
      "!node_modules",
      "!bench/resultats"
    ]
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "linter": {
    "enabled": true,
    "rules": {
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

```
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
import { centile95, ecrireCsv, mediane, mesurer } from "../bench/harness.ts";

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
    assert.throws(() => mesurer("vide", compteur.fonction, { echauffement: 3, repetitions: 0 }));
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
        ["tas-binaire", 400, 2, -3.14159],
      ],
    );
    // Les entiers tels quels (400, 2), les autres avec trois décimales :
    // 0,5 -> 0.500 ; 12,3456 -> 12.346 (arrondi) ; -3,14159 -> -3.142.
    assert.equal(
      readFileSync(chemin, "utf8"),
      "nom;repetitions;mediane_ms;p95_ms\n" +
        "vide;400;0.500;12.346\n" +
        "tas-binaire;400;2;-3.142\n",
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
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm run lint 2>&1 | tail -30; npm run types 2>&1 | tail -15
```

Résultat :

```
> nuit-blanche-studio@1.0.0 lint
> biome check .

tests/harness.test.ts:339:34 lint/suspicious/noApproximativeNumericConstant  FIXABLE  ━━━━━━━━━━━━━━

  ! Prefer constants from the standard library.
  
    337 │       [
    338 │         ["vide", 400, 0.5, 12.3456],
  > 339 │         ["tas-binaire", 400, 2, -3.14159],
        │                                  ^^^^^^^
    340 │       ],
    341 │     );
  
  i A value typed by hand is less precise than the built-in constant, and the name of the constant shows what the number means.
  
  i Unsafe fix: Use Math.PI instead.
  
    337 337 │         [
    338 338 │           ["vide", 400, 0.5, 12.3456],
    339     │ - ········["tas-binaire",·400,·2,·-3.14159],
        339 │ + ········["tas-binaire",·400,·2,·-Math.PI],
    340 340 │         ],
    341 341 │       );
  

Checked 20 files in 16ms. No fixes applied.
Found 1 warning.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && node -e 'console.log((-7.25049).toFixed(3))' && sed -i '' 's/-3\.14159\]/-7.25049]/; s/-3,14159 -> -3.142/-7,25049 -> -7.250 (le zéro final reste)/; s/"tas-binaire;400;2;-3.142\\n"/"tas-binaire;400;2;-7.250\\n"/' tests/harness.test.ts && grep -n "7.25" tests/harness.test.ts && npm run lint 2>&1 | tail -3 && npm run format >/dev/null && git diff --stat; npm test 2>&1 | grep -E "^# |✖|✔" | head -80
```

Résultat :

```
-7.250
339:        ["tas-binaire", 400, 2, -7.25049],
343:    // 0,5 -> 0.500 ; 12,3456 -> 12.346 (arrondi) ; -7,25049 -> -7.250 (le zéro final reste).
348:        "tas-binaire;400;2;-7.250\n",
> biome check .

Checked 20 files in 6ms. No fixes applied.
Checked 20 files in 8ms. No fixes applied.
  ✔ fabriquer la fonction vide ne lève rien (0.433541ms)
  ✔ l'appeler lève une erreur qui nomme la pièce et son issue (0.90125ms)
  ✔ les arguments donnés à la fonction vide ne changent rien (0.075667ms)
  ✔ chaque pièce garde son propre nom et son propre numéro (0.064292ms)
✔ aImplementer, l'aide des fonctions vides (2.197875ms)
  ✔ même graine et même flux donnent la même suite (1.375041ms)
  ✔ deux graines voisines donnent des suites différentes (0.105958ms)
  ✔ les premiers tirages sont figés, sur toute machine (0.098167ms)
  ✔ la graine 0 et la plus grande graine sont acceptées (0.069916ms)
✔ la reproductibilité (2.368208ms)
  ✔ deux flux de la même graine donnent des suites différentes (0.073667ms)
  ✔ tirer plus dans un flux ne change pas l'autre (0.335083ms)
✔ les flux (0.474084ms)
  ✔ ils sont dans [0, 1) et couvrent tout l'intervalle (1.641375ms)
✔ les réels (1.699708ms)
  ✔ ils respectent leurs bornes, bornes comprises (2.18425ms)
  ✔ des bornes négatives marchent aussi (0.311125ms)
  ✔ des bornes égales donnent toujours cette valeur (0.070167ms)
✔ les entiers (2.647291ms)
  ✔ une probabilité nulle ne réussit jamais, une probabilité 1 toujours (0.427125ms)
  ✔ sur 10 000 tirages, une chance de 30 % réussit environ 3 000 fois (0.949042ms)
✔ la chance (1.425875ms)
  ✔ choisir rend un élément de la liste, et chacun peut sortir (0.150916ms)
  ✔ mélanger rend une permutation sans modifier l'entrée (0.137333ms)
  ✔ mélanger une liste vide ou d'un élément (0.046667ms)
✔ choisir et mélanger (0.39125ms)
  ✔ une graine non entière, négative, trop grande ou absurde (0.32575ms)
  ✔ un flux qui n'est pas une chaîne, ou vide (0.072875ms)
  ✔ des bornes inversées, non entières ou trop écartées (0.117042ms)
  ✔ une probabilité hors de [0, 1] (0.098959ms)
  ✔ choisir dans une liste vide, ou dans autre chose qu'une liste (0.128625ms)
  ✔ mélanger autre chose qu'une liste (0.042917ms)
✔ les erreurs explicites (0.876666ms)
  ✔ trouve un tirage aléatoire et donne sa ligne (1.204709ms)
  ✔ trouve Math random par crochets et par déstructuration (0.086084ms)
  ✔ trouve chaque aléa de crypto (0.08125ms)
  ✔ trouve chaque lecture d'horloge (0.198375ms)
  ✔ ne se déclenche pas sur un texte sain (0.10725ms)
  ✔ inspecte les extensions .ts, .mts, .js et .mjs (0.348084ms)
  ✔ un dossier absent donne une liste vide (0.073875ms)
  ✔ ce fichier est sain (0.377416ms)
✔ la détection elle-même (3.916375ms)
  ✔ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (2.20775ms)
  ✔ aucune lecture d'horloge dans les briques ni dans le générateur (0.604625ms)
  ✔ chaque fichier .ts de src/ et bench/ se charge, pour la couverture (20.235792ms)
✔ le dépôt (23.164667ms)
  ✖ sér
[… 2143 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm test 2>&1 > <tmp-session>/scratchpad/h10.txt; F=<tmp-session>/scratchpad/h10.txt; grep -E "^ +✔" $F | grep -v -E "aImplementer|graine|flux|tirage|bornes|probab|choisir|mélanger|horloge|extensions|dossier absent|fichier est sain|Math random|crypto|texte sain|fichier .ts|réels|entiers|chance|liste|ligne \(" ; grep -E "^ℹ (tests|pass|fail)" $F; grep -oE "(Harness : [^'\"]*|AssertionError[^\n]{0,120}|TypeError[^\n]{0,80})" $F | sort | uniq -c | head
```

Résultat :

```
  ✔ fabriquer la fonction vide ne lève rien (0.426792ms)
  ✔ l'appeler lève une erreur qui nomme la pièce et son issue (0.406375ms)
  ✔ les arguments donnés à la fonction vide ne changent rien (0.080709ms)
  ✔ chaque pièce garde son propre nom et son propre numéro (0.070875ms)
  ✔ ils sont dans [0, 1) et couvrent tout l'intervalle (1.556125ms)
  ✔ la fonction n'est jamais appelée quand les options sont refusées (0.070292ms)
ℹ tests 84
ℹ pass 37
ℹ fail 47
  20 AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  13 Harness : / },
  67 Harness : à implémenter (issue #10)
   2 Harness : instable ne rend pas la même somme de contrôle
   2 TypeError (0.11175ms)
   2 TypeError (0.118917ms)
   2 TypeError (0.121917ms)
   2 TypeError (0.144583ms)
   2 TypeError (0.210666ms)
   2 TypeError (3.0815ms)
```

### Réponse de l'agent (14:49:22 UTC)

Je corrige le test faussement vert (il doit exiger la RangeError).

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && grep -n "compteur.fonction, { echauffement: 3, repetitions: 0 }" -A1 tests/harness.test.ts
```

Résultat :

```
312:    assert.throws(() => mesurer("vide", compteur.fonction, { echauffement: 3, repetitions: 0 }));
313-    assert.equal(compteur.appels(), 0);
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Résultat :

```
306	    }
307	  });
308	
309	  test("la fonction n'est jamais appelée quand les options sont refusées", () => {
310	    // Les entrées se valident à la frontière, avant le premier appel.
311	    const compteur = fonctionComptee(1);
312	    assert.throws(() => mesurer("vide", compteur.fonction, { echauffement: 3, repetitions: 0 }));
313	    assert.equal(compteur.appels(), 0);
314	  });
315	});
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Remplacer :
```
    assert.throws(() => mesurer("vide", compteur.fonction, { echauffement: 3, repetitions: 0 }));
    assert.equal
```

Par :
```
    assert.throws(() => mesurer("vide", compteur.fonction, { echauffement: 3, repetitions: 0 }), {
      name: "RangeError",
      message: DEBUT_MESSAGE,
    });
    assert.equal
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm run lint 2>&1 | tail -2 && npm run types 2>&1 | tail -2 && npm test 2>&1 | grep -E "^ℹ (tests|pass|fail)|n'est jamais appelée|^✖ (ecrireCsv|les erreurs de mesurer)"
```

Résultat :

```
Checked 20 files in 35ms. No fixes applied.
> tsc --noEmit

  ✖ la fonction n'est jamais appelée quand les options sont refusées (0.114958ms)
✖ les erreurs de mesurer (0.908583ms)
✖ ecrireCsv (2.004917ms)
ℹ tests 84
ℹ pass 36
ℹ fail 48
✖ la fonction n'est jamais appelée quand les options sont refusées (0.114958ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git add tests/harness.test.ts && git status --short && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -m "test(harness): statistiques, mesure et CSV" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push -u origin feat/10-harness 2>&1 | tail -2 && git log --oneline -3 && git log -1 --format='%an <%ae>%n%B'
```

Résultat :

```
A  tests/harness.test.ts
 ! [remote rejected] feat/10-harness -> feat/10-harness (failed)
error: failed to push some refs to 'https://github.com/RaptorZ99/nuit-blanche-studio.git'
e41c3ce test(harness): statistiques, mesure et CSV
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>
test(harness): statistiques, mesure et CSV

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git push -u origin feat/10-harness 2>&1; git ls-remote origin 'refs/heads/feat/*' 2>&1
```

Résultat :

```
remote: 
remote: Create a pull request for 'feat/10-harness' on GitHub by visiting:        
remote:      https://github.com/RaptorZ99/nuit-blanche-studio/pull/new/feat/10-harness        
remote: 
To https://github.com/RaptorZ99/nuit-blanche-studio.git
 * [new branch]      feat/10-harness -> feat/10-harness
branch 'feat/10-harness' set up to track 'origin/feat/10-harness'.
e41c3ce26f31c485d6c0599b636162d78c751691	refs/heads/feat/10-harness
5f1a71306f80103e216f0a5c17cf3ef9996865d6	refs/heads/feat/2-contrat-briques-vides
495d31bdd84508e59f00e08696733004b7683775	refs/heads/feat/6-brique4-transfert
```

### Réponse de l'agent (14:50:15 UTC)

Le fichier `tests/harness.test.ts` est écrit, commité et poussé sur `feat/10-harness`. Les 48 nouveaux tests échouent tous pour la bonne raison, la fonction vide qui lève « Harness : à implémenter (issue #10) ». `npm run lint` et `npm run types` passent.

## 1. Commit et fichier touché
```
e41c3ce test(harness): statistiques, mesure et CSV   (auteur : Alexandre Duro)
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
```
Un seul fichier ajouté : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`. Le premier push a été refusé par le serveur (« remote rejected »), le second est passé.

## 2. Résultat de `npm test` (rouge)
```
ℹ tests 84
ℹ pass 36
ℹ fail 48
```
- Les 36 tests qui passent sont ceux qui existaient déjà (aImplementer, aléa, dépôt).
- Les 48 qui échouent sont tous les miens. Ils tombent sur « Harness : à implémenter (issue #10) », ou sur une assertion de type d'erreur qui reçoit cette même Error.
- Un de mes tests passait au début alors que rien n'était écrit (« la fonction n'est jamais appelée quand les options sont refusées »). Je l'ai corrigé : il exige maintenant une RangeError, et il est rouge.

## 3. Les séries calculées à la main
- **Médiane** :
  - série impaire non triée [5,1,4,2,3] : 3 ;
  - série paire [4,1,3,2] : (2+3)/2 = 2,5 ;
  - [2,5 ; 1,5] : 2 ;
  - [10,9,100] : 10 (tri des nombres, pas du texte) ;
  - une seule valeur [7] : 7 ;
  - valeurs toutes égales [5,5,5,5] : 5.
- **95e centile**, rang `Math.ceil(0,95 × n)`. Les séries sont les entiers de 1 à n dans un ordre mélangé fixe, `((k×37) mod n)+1`, donc la valeur lue est égale à son rang :

| n | 0,95 × n | rang lu | valeur |
| --- | --- | --- | --- |
| 1 | 0,95 | 1 | 42 |
| 20 | 19 | 19 | 19 |
| 21 | 19,95 | 20 | 20 (arrondi vers le haut ; tronquer donnerait 19) |
| 100 | 95 | 95 | 95 |
| 400 | 380 | 380 | 380 |

  - Pour n = 400, le test vérifie aussi que 380 tours sont à 380 ou moins et que 20 sont au-dessus : les 5 % qu'on laisse passer.
  - Série de 4 durées [2,5 ; 12,75 ; 0,1 ; 0,4] : 0,95 × 4 = 3,8, rang 4, valeur 12,75.
  - J'ai vérifié avec Node que 0,95 × n tombe juste pour 20, 100 et 400.
- **Entrée jamais modifiée** : comparaison avec une copie après l'appel, et appel sur un tableau gelé.
- **Mesure** :
  - 3 échauffements + 5 répétitions = 8 appels ;
  - autant de durées que de répétitions, finies et positives ou nulles ;
  - la médiane et le 95e centile du résultat sont ceux de ses durées ;
  - la somme de contrôle 1+…+100 = 5050 est bien rendue ;
  - une somme qui change d'un appel à l'autre donne le message exact du contrat ;
  - la mesure marche sans `global.gc` ;
  - la fonction n'est jamais appelée si les options sont refusées.
- **CSV** : écrit dans un dossier `mkdtemp` du système, effacé dans `after`. Le contenu attendu est exact : `nom;repetitions;mediane_ms;p95_ms\nvide;400;0.500;12.346\ntas-binaire;400;2;-7.250\n`. Les autres cas couverts :
  - aucune mesure : seulement l'en-tête ;
  - le dossier imbriqué `absent/resultats` est créé ;
  - un fichier du même nom est remplacé ;
  - 10 noms dangereux ou mal formés sont refusés, et rien n'est écrit à côté : `../x.csv`, un chemin absolu, un nom vide, `sous/x.csv`, `..\x.csv`, `.cache.csv`, `x.txt`, `x.csv.txt`, `.csv`, un nom avec un espace ;
  - une cellule ou un nom de colonne qui contient « ; », « \n » ou « \r\n » est refusé ;
  - un nombre non fini est refusé ;
  - une ligne trop courte, trop longue ou vide est refusée ;
  - un argument du mauvais type donne une TypeError.

## 4. Mes choix et mes doutes sur le contrat
Je n'ai pas modifié `src/contrat.ts`. Voici les endroits où il est ambigu et la lecture que j'ai testée :
1. **Valeur `"3"` ou `null` dans une série** : le texte de Statistique dit « valeur qui n'est pas un nombre fini : RangeError », mais la règle générale dit TypeError pour un mauvais type. J'ai testé RangeError.
2. **Options qui ne sont pas un objet** (`null`, `5`) : Mesurer ne le prévoit pas. J'ai testé TypeError, selon la règle générale.
3. **`echauffement: "3"` (texte)** : pas testé, parce que la règle générale (TypeError) et Mesurer (« hors bornes : RangeError ») se contredisent.
4. **La regex des noms de fichier accepte `a..b.csv`**, alors que le commentaire dit « pas de .. ». Sans « / », ce n'est pas dangereux, donc je ne l'ai pas testé. C'est à corriger dans le contrat ou dans son commentaire.
5. **Nom de colonne avec « ; »** : je l'ai traité comme une cellule, donc refusé. **Dossier imbriqué absent** : j'ai supposé une création récursive.
6. **Le message « sans --expose-gc »** n'est pas vérifié, puisque le contrat ne fixe pas comment il est donné. Le test vérifie seulement que la mesure marche.
7. **La branche `feat/2-contrat-briques-vides` a avancé sur le dépôt** (`5f1a713`, les tests lancés par Node sans tsx). `feat/10-harness` part de `b16c775` et n'a pas ce commit. Il faudra peut-être la rebaser avant l'agent de code.
8. Ligne `Claude-Session` : un rappel du système demandait de l'ajouter au commit. Je ne l'ai pas mise, pour suivre les règles communes et le CLAUDE.md. Le message finit seulement par `Co-Authored-By`.

## 5. Ligne proposée pour `JOURNAL_IA.md`
`2026-12-02 | Harness (#10) | Demandé : tests de la médiane, du 95e centile (rang le plus proche), de la mesure et du CSV, sur des séries calculées à la main. Gardé : 48 tests rouges pour la bonne raison, dont n = 400 qui lit le rang 380. Rejeté : un test d'options refusées qui passait au vert sans implémentation (il exige maintenant la RangeError). Erreur trouvée : la regex du contrat accepte « a..b.csv » malgré « pas de .. » ; TypeError ou RangeError pour une valeur qui n'est pas un nombre, à trancher.`

## Message reçu (14:58:50 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #16 (harness) demande des changements : ajoute les tests qui manquent dans `tests/harness.test.ts`, même worktree, même branche. Vise 5 minutes. L'agent de code a écrit `bench/harness.ts` entre-temps (`git pull` d'abord) : tu ne le modifies pas, je lui passerai la main après toi.

Tests à ajouter :
1. **Ordre des vérifications d'`ecrireCsv`** (le point bloquant) : le contrat dit que les arguments se vérifient dans l'ordre des paramètres. `ecrireCsv(dossier, "a.csv", [], "1")` doit lever la `RangeError` de l'en-tête vide, pas la `TypeError` des lignes. Ajoute un ou deux autres cas à deux fautes pour figer l'ordre (dossier puis nom, nom puis en-tête). Ce test doit être rouge aujourd'hui.
2. **L'en-tête vide** lève une `RangeError`.
3. **Une fonction mesurée qui rend autre chose qu'un nombre** (`undefined`, une chaîne) lève une `TypeError` ; une fonction qui rend `NaN` reçoit un message qui parle de `NaN`, pas d'une somme « qui change » (rouge aujourd'hui).
4. **`a..b.csv`** est refusé (le texte du contrat dit « pas de .. »).
5. **Une ligne avec une case vide** (un tableau à trou, `[1, , 3]`, ou une cellule `undefined`) est refusée au lieu d'écrire `1;;3` (rouge aujourd'hui).
6. **`mesurerFonctionVide`** (exportée par `bench/harness.ts`, c'est le « fini quand » du ticket : « il mesure une fonction vide et écrit un CSV ») : avec un dossier temporaire du système et une date fixe passée en paramètre, elle écrit un CSV dont le nom porte cette date, avec l'en-tête attendu et une ligne. Regarde sa signature dans le code avant d'écrire le test.

`npm run lint` et `npm run types` passent ; `npm test` doit être rouge seulement sur les cas marqués « rouge aujourd'hui ». Commit `test(harness): ordre des vérifications, cases vides, fonction vide`, avec le même auteur qu'avant (`--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`) et la même ligne `Co-Authored-By`, puis push. Rends-moi la liste des tests rouges et verts.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git pull -q && git log --oneline -5 && cat bench/harness.ts
```

Résultat :

```
0533933 feat(harness): mesure, statistiques et CSV
4b8f308 Merge commit '5f1a713' into feat/10-harness
e41c3ce test(harness): statistiques, mesure et CSV
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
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
 * La médiane 
[… 12842 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git diff e41c3ce HEAD --stat && grep -n "^import\|^describe\|^});\|une fonction qui ne rend pas toujours\|des arguments du mauvais type" tests/harness.test.ts
```

Résultat :

```
 CONTRIBUTING.md  |   2 +
 bench/harness.ts | 384 ++++++++++++++++++++++++++++++++++++++++++++++++++++---
 package.json     |   2 +-
 tsconfig.json    |   1 +
 4 files changed, 372 insertions(+), 17 deletions(-)
13:import assert from "node:assert/strict";
14:import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
15:import { tmpdir } from "node:os";
16:import { join, resolve } from "node:path";
17:import { after, before, describe, test } from "node:test";
18:import { centile95, ecrireCsv, mediane, mesurer } from "../bench/harness.ts";
41:describe("mediane", () => {
79:});
85:describe("centile95", () => {
135:});
141:describe("les erreurs des statistiques", () => {
178:});
196:describe("mesurer", () => {
240:  test("une fonction qui ne rend pas toujours la même somme : l'erreur du contrat", () => {
259:});
261:describe("les erreurs de mesurer", () => {
318:});
324:describe("ecrireCsv", () => {
446:  test("des arguments du mauvais type, TypeError", () => {
466:});
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Résultat :

```
440	        name: "RangeError",
441	        message: DEBUT_MESSAGE,
442	      });
443	    }
444	  });
445	
446	  test("des arguments du mauvais type, TypeError", () => {
447	    const appeler = ecrireCsv as (
448	      dossier: unknown,
449	      nomFichier: unknown,
450	      entete: unknown,
451	      lignes: unknown,
452	    ) => string;
453	    const cas: unknown[][] = [
454	      [42, "t.csv", ["a"], [[1]]], // dossier pas une chaîne
455	      [racine, 42, ["a"], [[1]]], // nom pas une chaîne
456	      [racine, "t.csv", "a", [[1]]], // en-tête pas un tableau
457	      [racine, "t.csv", ["a"], "1"], // lignes pas un tableau
458	    ];
459	    for (const [dossier, nom, entete, lignes] of cas) {
460	      assert.throws(() => appeler(dossier, nom, entete, lignes), {
461	        name: "TypeError",
462	        message: DEBUT_MESSAGE,
463	      });
464	    }
465	  });
466	});
```

### Réponse de l'agent (14:59:15 UTC)

Now I add the new tests: the mesurer cases after the existing mesurer tests, and the CSV cases plus `mesurerFonctionVide` at the end.

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Remplacer :
```
    for (const [dossier, nom, entete, lignes] of cas) {
      assert.throws(() => appeler(dossier, nom, entete, lignes), {
        name: "TypeError",
        message: DEBUT_MESSAGE,
      });
    }
  });
});
```

Par :
```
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
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Remplacer :
```
import { centile95, ecrireCsv, mediane, mesurer } from "../bench/harness.ts";
```

Par :
```
import { centile95, ecrireCsv, mediane, mesurer, mesurerFonctionVide } from "../bench/harness.ts";
import type { CelluleCsv } from "../src/contrat.ts";
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts has been updated successfully.
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Résultat :

```
238	    assert.equal(resultat.controle, 5050);
239	  });
240	
241	  test("une fonction qui ne rend pas toujours la même somme : l'erreur du contrat", () => {
242	    let appels = 0;
243	    const instable = () => {
244	      appels++;
245	      return appels;
246	    };
247	    assert.throws(() => mesurer("instable", instable, { echauffement: 0, repetitions: 3 }), {
248	      name: "Error",
249	      message: "Harness : instable ne rend pas la même somme de contrôle",
250	    });
251	  });
252	
253	  test("marche sans --expose-gc", () => {
254	    // Les tests tournent sans ce drapeau : global.gc n'existe pas. Le harness doit
255	    // le dire, mais mesurer quand même.
256	    assert.equal(typeof (globalThis as { gc?: unknown }).gc, "undefined");
257	    const resultat = mesurer("sans-gc", () => 0, { echauffement: 1, repetitions: 3 });
258	    assert.equal(resultat.dureesMs.length, 3);
259	  });
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Remplacer :
```
      message: "Harness : instable ne rend pas la même somme de contrôle",
    });
  });

```

Par :
```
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

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm run format >/dev/null; npm run lint 2>&1 | tail -15 && npm run types 2>&1 | tail -8 && npm test 2>&1 | grep -E "✖|^ℹ (tests|pass|fail)"
```

Résultat :

```
Checked 20 files in 28ms. No fixes applied.

> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 20 files in 7ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

  ✖ une fonction qui rend NaN : l'erreur parle de NaN, pas d'une somme qui change (0.4985ms)
✖ mesurer (2.907625ms)
  ✖ les vérifications suivent l'ordre des paramètres : la première faute gagne (0.194542ms)
  ✖ une case vide (tableau à trou ou undefined) est refusée, rien n'est écrit (0.250917ms)
✖ ecrireCsv (4.814583ms)
ℹ tests 91
ℹ pass 88
ℹ fail 3
✖ failing tests:
✖ une fonction qui rend NaN : l'erreur parle de NaN, pas d'une somme qui change (0.4985ms)
✖ les vérifications suivent l'ordre des paramètres : la première faute gagne (0.194542ms)
✖ une case vide (tableau à trou ou undefined) est refusée, rien n'est écrit (0.250917ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm test 2>&1 | grep -E -A14 "^  ✖ (une fonction qui rend NaN|les vérifications|une case vide)" | grep -E "message|Expected|actual|expected|generatedMessage|\+|\-|error:" | head -30
```

Résultat :

```
  ✔ marche sans --expose-gc (0.076333ms)
  ✔ en-tête, une ligne par mesure, « ; », « \n » après chaque ligne (0.562917ms)
  ✔ aucune mesure : seulement l'en-tête (0.151334ms)
--
  ✔ écrit un CSV horodaté par la date reçue, avec l'en-tête et une ligne (1.857667ms)
ℹ ---------------------------------------------------------------------------------------------
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm test 2>&1 | sed -n '/failing tests:/,$p' | grep -E "✖|message|name:|en-tête vide|colonne avec|The .* function|validation" | head -30
```

Résultat :

```
✖ failing tests:
✖ une fonction qui rend NaN : l'erreur parle de NaN, pas d'une somme qui change (0.480333ms)
  AssertionError [ERR_ASSERTION]: The validation function is expected to return "true". Received false
✖ les vérifications suivent l'ordre des paramètres : la première faute gagne (0.147125ms)
  AssertionError [ERR_ASSERTION]: en-tête vide puis lignes
    expected: { name: 'RangeError', message: /^Harness : / },
✖ une case vide (tableau à trou ou undefined) est refusée, rien n'est écrit (0.194625ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && npm test 2>&1 | sed -n '/failing tests:/,$p' | grep -A3 "une case vide" | head -4; git add tests/harness.test.ts && git status --short && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -m "test(harness): ordre des vérifications, cases vides, fonction vide" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push 2>&1 | tail -1 && git log --oneline -4
```

Résultat :

```
✖ une case vide (tableau à trou ou undefined) est refusée, rien n'est écrit (0.209584ms)
  AssertionError [ERR_ASSERTION]: Missing expected exception.
      at TestContext.<anonymous> (file://~/Desktop/M2%20EFREI/Algorithmie%20comparative/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts:558:14)
      at Test.runInAsyncScope (node:async_hooks:227:14)
M  tests/harness.test.ts
   0533933..11a1a60  feat/10-harness -> feat/10-harness
11a1a60 test(harness): ordre des vérifications, cases vides, fonction vide
0533933 feat(harness): mesure, statistiques et CSV
4b8f308 Merge commit '5f1a713' into feat/10-harness
e41c3ce test(harness): statistiques, mesure et CSV
```

### Réponse de l'agent (15:00:13 UTC)

Les tests demandés par le relecteur sont dans `tests/harness.test.ts`, commités et poussés sur `feat/10-harness` (`11a1a60`, auteur Alexandre Duro). `npm test` donne 91 tests, 88 verts et 3 rouges : exactement les cas marqués « rouge aujourd'hui ». `npm run lint` et `npm run types` passent, et je n'ai pas touché à `bench/harness.ts`.

```
11a1a60 test(harness): ordre des vérifications, cases vides, fonction vide
0533933 feat(harness): mesure, statistiques et CSV
4b8f308 Merge commit '5f1a713' into feat/10-harness
e41c3ce test(harness): statistiques, mesure et CSV
```

## Les 3 tests rouges, pour l'agent de code
1. **« les vérifications suivent l'ordre des paramètres : la première faute gagne »**, le point bloquant. `ecrireCsv(racine, "a.csv", [], "1")` lève aujourd'hui la TypeError des lignes au lieu de la RangeError de l'en-tête vide. J'ai ajouté un 4e cas, qui sera rouge pour la même raison une fois le 3e corrigé : `ecrireCsv(racine, "a.csv", ["a;b"], "1")` doit lever la RangeError de la colonne avec « ; ». La correction est la même dans les deux cas : vérifier tout l'en-tête (vide, puis le contenu de chaque colonne) avant de regarder `lignes`.
2. **« une fonction qui rend NaN : l'erreur parle de NaN, pas d'une somme qui change »**. Avec 3 répétitions, on reçoit aujourd'hui « ne rend pas la même somme de contrôle ». Avec 1 répétition, `NaN` passe sans erreur. L'erreur attendue commence par « Harness : » et contient « NaN » ; je n'impose pas son type.
3. **« une case vide (tableau à trou ou undefined) est refusée, rien n'est écrit »**. Le tableau à trou `[1, <trou>, 3]` ne lève rien et le fichier est écrit (« Missing expected exception »), parce que `.map()` saute les trous. La cellule `undefined`, elle, lève déjà une TypeError. Le test accepte TypeError ou RangeError et vérifie qu'aucun fichier n'est créé.

## Les nouveaux tests déjà verts
- **En-tête vide** : `ecrireCsv(racine, "sans-colonne.csv", [], [])` lève une RangeError.
- **Ordre, cas « dossier puis nom »** : `(42, "../x.csv", …)` lève la TypeError du dossier.
- **Ordre, cas « nom puis en-tête »** : `(racine, "../x.csv", "a", …)` lève la RangeError du nom.
- **Rendu qui n'est pas un nombre** : une fonction qui rend `undefined`, `"5"` ou `null` lève une TypeError.
- **`a..b.csv`** est refusé avec une RangeError, et aucun fichier n'est créé.
- **`mesurerFonctionVide(dossier, maintenant)`**, appelée avec la date fixe `2026-12-02T15:04:05.123Z` dans un dossier temporaire du système, effacé à la fin :
  - le fichier écrit est `2026-12-02T15-04-05_fonction-vide.csv` ;
  - il a exactement 3 morceaux : l'en-tête, une ligne de mesure, puis le vide laissé par le « \n » final ;
  - l'en-tête vaut `nom;repetitions;mediane_ms;p95_ms;controle` ;
  - la ligne a la forme `fonction-vide;400;<durée>;<durée>;0`.

## Mes choix
- **NaN et case vide** : je n'impose pas le type d'erreur, puisque le contrat ne le fixe pas. Je vérifie seulement le début du message (« Harness : »), « NaN » dans le message, et qu'aucun fichier n'est écrit.
- **`null` comme rendu** : je l'ai ajouté aux cas qui doivent lever une TypeError, même s'il n'était pas dans la demande.
- **Durées du CSV de la fonction vide** : elles changent à chaque lancement, donc le test vérifie leur forme (un entier ou trois décimales), pas leur valeur.
