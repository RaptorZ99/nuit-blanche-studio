# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : high
- Issue : #10 - Harness des ateliers repris dans bench/
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:54:25 UTC)

Tu es l'**agent relecteur** de la pull request #16 (issue #10, le harness de mesure) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion. Le temps est compté : vise 8 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent relecteur, comment publier ton verdict et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où regarder

Worktree de la branche `feat/10-harness` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt (tu peux y importer le code par son chemin absolu). Vérifie d'abord avec `gh pr view 16 -R RaptorZ99/nuit-blanche-studio` que la pull request #16 est bien celle de la branche `feat/10-harness` ; sinon cherche-la avec `gh pr list -R RaptorZ99/nuit-blanche-studio`.

La branche part de celle du contrat (issue #2, pas encore fusionnée) : la pull request montre donc aussi les commits du contrat. **Tu ne relis que `bench/harness.ts` et `tests/harness.test.ts`** (commits `e41c3ce` et `0533933`) ; le contrat a son propre relecteur. Si tu vois une faute dans le contrat, signale-la sans la compter contre cette pull request.

## Ce que tu fais

1. `gh issue view 10 -R RaptorZ99/nuit-blanche-studio` (critères d'acceptation), la partie harness de `src/contrat.ts`, `CLAUDE.md` (« Les règles du code », les mesures). Le modèle du cours dont ce harness est repris : `<cours>/efrei-logistique-perf/bench/harness.ts`.
2. **Refais les statistiques à la main avant de lire les résultats attendus** : pour les séries du test (ne lis d'abord que les données), calcule la médiane et le 95e centile selon la définition du contrat (rang le plus proche, `ceil(0,95 × n)`), puis compare. Pour 400 valeurs, quel rang est lu, et combien de tours restent au-dessus ? Est-ce bien « pour 95 tours sur 100 » ?
3. **La mesure est-elle une vraie mesure ?** Le résultat est-il réellement consommé (le moteur peut-il supprimer le calcul) ? L'échauffement et le ramasse-miettes sont-ils hors du chronomètre ? L'horloge est-elle monotone ? Que mesure-t-on pour une fonction vide (le coût de la mesure elle-même) ? Compare avec le harness du cours : a-t-on perdu une précaution utile ?
4. **Cherche à casser** : série vide, `NaN`, `Infinity`, `-0`, un seul élément, un million d'éléments ; options à 0, négatives, à virgule, en texte ; une fonction mesurée qui lève une erreur, qui rend `undefined`, qui change de somme de contrôle ; CSV avec nom dangereux (`../x.csv`, `a..b.csv`, chemin absolu, nom vide, nom très long, nom avec `\0`), cellule avec `;`, saut de ligne, guillemet, nombre non fini, dossier qui est en fait un fichier. Lance `node --expose-gc --import tsx bench/harness.ts` et sans `--expose-gc` (supprime le CSV produit, n'en laisse aucun dans le dépôt).
5. Vérifie chaque critère d'acceptation, les erreurs contre le contrat, les commentaires pédagogiques (pourquoi un échauffement, pourquoi consommer le résultat, pourquoi la médiane, pourquoi ce rang), l'ordre des commits (le test avant le code), l'auteur des commits (Alexandre Duro), qu'aucun fichier hors de l'issue n'a changé dans ces deux commits, et que `npm run verifier` passe. L'auteur signale que le lanceur et quelques messages d'erreur de type ne sont pas couverts par les tests : dis si c'est acceptable.

Publie ton verdict dans la pull request et rends-moi le verdict, les problèmes bloquants avec fichier et ligne, les améliorations, et ce que tu n'as pas pu vérifier.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && gh pr view 16 -R RaptorZ99/nuit-blanche-studio --json headRefName,baseRefName,title,state,body | head -c 4000; echo; gh issue view 10 -R RaptorZ99/nuit-blanche-studio; git log --format='%h %an <%ae> %s' -8; git show --stat e41c3ce 0533933 | grep -E '^(commit|Author| [a-z])'
```

Résultat :

```
{"baseRefName":"main","body":"## Description\n\nLe harness de mesure, repris des ateliers du cours et réduit à ce qui sert au projet : mesurer une fonction (échauffement, répétitions, résultat consommé, ramasse-miettes forcé quand Node est lancé avec `--expose-gc`), la médiane, le 95e centile au rang le plus proche (`ceil(0,95 × n)`, soit la 380e valeur sur 400 tours), et l'écriture d'un CSV dans `bench/resultats/`.\n\n`npm run bench` mesure une fonction vide et écrit un CSV. Sans `--expose-gc`, le lanceur refuse de tourner : une mesure sans ramasse-miettes maîtrisé n'est pas une mesure.\n\nLe test est venu d'abord (`e41c3ce`, 48 tests rouges sur « Harness : à implémenter (issue #10) »), le code ensuite (`0533933`). Commits au nom d'Alexandre Duro, propriétaire du harness.\n\nLa branche part de celle du contrat (issue #2) : tant que celle-ci n'est pas fusionnée, ses commits apparaissent aussi dans cette pull request. Seuls `bench/harness.ts` et `tests/harness.test.ts` sont à relire ici.\n\nCloses #10\n\n## Définition de fini\n\n- [x] critères d'acceptation remplis\n- [x] tests écrits avant le code (un commit `test:` précède le commit de code) et verts\n- [x] chaque fonction porte son commentaire pédagogique\n- [x] entrées validées, erreurs explicites\n- [ ] CI verte : `qualite`, `tests`, `securite`\n- [ ] conversations des agents exportées dans `conversations-ia/`\n- [x] documentation à jour\n- [x] RACI renseigné (issue #10)\n- [ ] relecture par un agent différent de l'auteur, verdict écrit dans la pull request\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n","headRefName":"feat/10-harness","state":"OPEN","title":"feat(harness): mesure, statistiques et CSV"}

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
- `npm run bench` mesure une fonction vide et écrit un CSV dans `bench/resultats/`. Lancé sans `--expose-gc`, le harness le dit clairement
[… 2802 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && grep -n -i -A3 'harness\|centile\|mediane\|CSV\|Mesure\|SerieMesuree\|OptionsMesure' src/contrat.ts | head -150
```

Résultat :

```
5:// harness et de la boucle des tours, et les constantes du cadrage. Il ne
6-// contient aucun algorithme : seulement des types et des constantes.
7-//
8-// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
--
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24-//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
25-//   pour les autres, seul le début est imposé.
26-// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
--
64: * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
65- * budget. Les quatre briques ensemble ont 35 ms.
66- */
67-export const BUDGET_MS: Readonly<ParBrique> = {
--
184: * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
185- * seulement (CLAUDE.md, pièges de la brique 1). La brique ne la voit jamais.
186- */
187-export type NatureSaisie = "exacte" | "faute" | "introuvable";
--
466:   *   par index peut en manquer : c'est ce que mesure le rappel.
467-   * - Saisie vide : aucune proposition (tableau vide).
468-   *
469-   * Erreurs :
--
730:// --- Le harness (bench/harness.ts, issue #10) --------------------------------
731-
732:/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
733:export interface OptionsMesure {
734:  /** Appels non mesurés avant la mesure, entier d'au moins 0 : le moteur compile le code. */
735-  echauffement: number;
736-  /** Appels mesurés, entier d'au moins 1. */
737-  repetitions: number;
--
740:/** Le résultat d'une mesure. */
741:export interface ResultatMesure {
742:  /** Le nom donné à la mesure (il finit dans le CSV). */
743-  nom: string;
744-  /** La durée de chaque répétition, en millisecondes, dans l'ordre. */
745-  dureesMs: number[];
--
747:  medianeMs: number;
748:  /** Le 95e centile des durées. */
749:  centile95Ms: number;
750-  /** La somme de contrôle rendue par la fonction mesurée. */
751-  controle: number;
752-}
--
755: * Mesure une fonction : `echauffement` appels non chronométrés, puis
756- * `repetitions` appels chronométrés un par un, avec un passage du ramasse-miettes
757: * avant chacun quand Node est lancé avec --expose-gc (sinon le harness le dit).
758- *
759: * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
760- * pour que le moteur ne puisse pas supprimer un calcul dont personne ne lit le
761: * résultat. Elle doit rendre la même somme à chaque appel, sinon le harness
762: * lève une Error « Harness : <nom> ne rend pas la même somme de contrôle ».
763- *
764- * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
765- * échauffement ou répétitions hors de leurs bornes : RangeError ; messages qui
766: * commencent par « Harness : ».
767- */
768:export type Mesurer = (
769-  nom: string,
770-  fonction: () => number,
771:  options: OptionsMesure,
772:) => ResultatMesure;
773-
774-/**
775: * Une statistique d'une série de durées : la 
[… 2109 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/bench/harness.ts`

Résultat :

```
1	// Le harness : le banc de mesure. Responsable : Alexandre Duro.
2	//
3	//   npm run bench      (node --expose-gc --import tsx bench/harness.ts)
4	//
5	// Repris du harness des ateliers (efrei-logistique-perf/bench/harness.ts), en ne
6	// gardant que ce qui sert au projet : l'échauffement, les répétitions
7	// chronométrées, le résultat consommé, le ramasse-miettes forcé, la médiane, le
8	// 95e centile et le CSV. Les sujets, les tailles croissantes, la mémoire et le
9	// protocole JSON du cours ne servent pas ici : la boucle des tours (issue #11)
10	// appellera mesurer() et ecrireCsv().
11	//
12	// Ce qu'il offre est fixé par Mesurer, Statistique et EcrireCsv dans
13	// src/contrat.ts. L'horloge sert à chronométrer et à nommer le fichier, jamais
14	// à produire des données.
15	
16	import { mkdirSync, writeFileSync } from "node:fs";
17	import { join, relative, resolve } from "node:path";
18	import {
19	  type CelluleCsv,
20	  type EcrireCsv,
21	  type Mesurer,
22	  NOMBRE_TOURS,
23	  type ResultatMesure,
24	  type Statistique,
25	} from "../src/contrat.ts";
26	
27	/** La forme d'un nom de fichier CSV permis (contrat, EcrireCsv). */
28	const NOM_FICHIER_PERMIS = /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/;
29	
30	/** Vrai une fois que l'absence de --expose-gc a été signalée : on ne le dit qu'une fois. */
31	let absenceGcSignalee = false;
32	
33	// =============================================================================
34	// Les statistiques
35	// =============================================================================
36	
37	/**
38	 * Vérifie une série de durées et en rend une copie triée par ordre croissant.
39	 *
40	 * Pourquoi une copie : le contrat interdit de modifier ce qu'on reçoit, et
41	 * sort() trie en place (sur un tableau gelé, il lèverait une TypeError).
42	 * Pourquoi (a, b) => a - b : sans comparateur, sort() compare du texte, et
43	 * [9, 10, 100] deviendrait [10, 100, 9].
44	 *
45	 * @param valeurs la série à vérifier
46	 * @returns une nouvelle série, triée, avec les mêmes valeurs
47	 * Erreurs : pas un tableau, TypeError ; vide ou valeur qui n'est pas un nombre
48	 * fini, RangeError.
49	 * Complexité : O(n log n), le tri.
50	 */
51	function trierCopie(valeurs: readonly number[]): number[] {
52	  if (!Array.isArray(valeurs)) {
53	    throw new TypeError(`Harness : la série doit être un tableau, reçu ${typeof valeurs}`);
54	  }
55	  if (valeurs.length === 0) {
56	    throw new RangeError("Harness : la série est vide, aucune statistique possible");
57	  }
58	  for (const [i, valeur] of valeurs.entries()) {
59	    if (typeof valeur !== "number" || !Number.isFinite(valeur)) {
60	      throw new RangeError(
61	        `Harness : la valeur ${i} de la série n'est pas un nombre fini (${String(valeur)})`,
62	      );
63	    }
64	  }
65	  return [...valeurs].sort((a, b) => a - b);
66	}
67	
68	/**
69	 * La médiane : la valeur du milieu de la série triée ; pour un nombre pair de
70	 * valeurs, la moyenne des deux du milieu.
71	 *
72
[… 13938 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && sed -n 1,30p src/contrat.ts; sed -n 730,825p src/contrat.ts | sed -n 1,12p; cat "<cours>/efrei-logistique-perf/bench/harness.ts"
```

Résultat :

```
// Le contrat entre les briques (issue #2).
//
// Ce fichier dit ce que chaque pièce reçoit et rend : les données que le
// générateur écrit, la signature de chaque brique, celles du générateur, du
// harness et de la boucle des tours, et les constantes du cadrage. Il ne
// contient aucun algorithme : seulement des types et des constantes.
//
// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
// même temps, chacun dans son dossier. Tant que chacun respecte ce fichier, les
// pièces s'assemblent sans que personne touche au code d'un autre. Le changer
// est une décision de l'équipe (propriétaire : Louis Scarfone, CONTRIBUTING.md).
//
// Règles communes à toutes les pièces
// -----------------------------------
// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
//   ni NaN, ni Infinity, ni 1.5, ni plus grand que 2^53 - 1.
// - Les indices et les tours se comptent à partir de 0.
// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
//   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
//   quand le type est bon mais la valeur n'est pas permise (non entière,
//   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
//   armer une minuterie déjà en cours). Le message est en français et commence
//   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
//   pour les autres, seul le début est imposé.
// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
//   trouvée donne l'erreur.
// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
//   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
// --- Le harness (bench/harness.ts, issue #10) --------------------------------

/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
export interface OptionsMesure {
  /** Appels non mesurés avant la mesure, entier d'au moins 0 : le moteur compile le code. */
  echauffement: number;
  /** Appels mesurés, entier d'au moins 1. */
  repetitions: number;
}

/** Le résultat d'une mesure. */
export interface ResultatMesure {
// Le harness : le banc de mesure de la cellule performance.
// Il lance les variantes d'un même sujet sur des lots de tailles croissantes, répète les mesures
// et exporte les résultats. Il sert à chaque atelier jusqu'au projet.
//
//   npm run bench
//   npm run bench -- --sujet affectation --jeu moyenne --tailles 1000,2000,5000,10000 --variantes naive,tri,map --repetitions 5 --echauffement 200
//   npm run bench -- --liste            (les sujets disponibles et leurs variantes)
//
// Un sujet (bench/sujets/<sujet>.ts) dit quoi mesurer ; le harness dit comment mesurer.
// Résultats : bench/resultats/<horodatage>-<sujet>.csv, une ligne par mesure
[… 9423 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-10/tests/harness.test.ts`

Résultat :

```
1	// Tests du harness (bench/harness.ts, issue #10).
2	//
3	// Ce qu'on protège : le chiffre que l'équipe rendra au client. La question est
4	// « le 95e centile des 400 tours reste-t-il sous 50 ms ? » : si la médiane ou le
5	// 95e centile sont mal calculés, ou si le CSV est illisible, toute la réponse
6	// est fausse. Chaque série ci-dessous est calculée à la main, le calcul est écrit
7	// en commentaire pour qu'on puisse le refaire au tableau.
8	//
9	// Les tests tournent sans --expose-gc : la mesure doit marcher quand même (elle
10	// le signale, sans planter). Le CSV s'écrit dans un dossier temporaire du
11	// système, jamais dans le dépôt, et ce dossier est effacé à la fin.
12	
13	import assert from "node:assert/strict";
14	import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
15	import { tmpdir } from "node:os";
16	import { join, resolve } from "node:path";
17	import { after, before, describe, test } from "node:test";
18	import { centile95, ecrireCsv, mediane, mesurer } from "../bench/harness.ts";
19	
20	/** Toutes les erreurs du harness commencent par le nom de la pièce. */
21	const DEBUT_MESSAGE = /^Harness : /;
22	
23	/**
24	 * Les entiers de 1 à n, dans un ordre mélangé mais fixe (aucun aléa) :
25	 * la valeur de rang k dans la série triée vaut k, donc lire le 95e centile,
26	 * c'est lire directement le rang choisi.
27	 * Le mélange : k -> ((k x pas) mod n) + 1 parcourt 0..n-1 une seule fois quand
28	 * pas et n n'ont pas de diviseur commun (ici pas = 37, premier, et n ne le
29	 * contient pas).
30	 */
31	function entiersMelanges(n: number): number[] {
32	  const serie: number[] = [];
33	  for (let k = 0; k < n; k++) serie.push(((k * 37) % n) + 1);
34	  return serie;
35	}
36	
37	// =============================================================================
38	// La médiane
39	// =============================================================================
40	
41	describe("mediane", () => {
42	  test("série impaire non triée : la valeur du milieu", () => {
43	    // [5, 1, 4, 2, 3] triée : [1, 2, 3, 4, 5] ; n = 5, le milieu est le 3e : 3.
44	    assert.equal(mediane([5, 1, 4, 2, 3]), 3);
45	  });
46	
47	  test("série paire : la moyenne des deux valeurs du milieu", () => {
48	    // [4, 1, 3, 2] triée : [1, 2, 3, 4] ; n = 4, milieu entre le 2e et le 3e :
49	    // (2 + 3) / 2 = 2,5.
50	    assert.equal(mediane([4, 1, 3, 2]), 2.5);
51	  });
52	
53	  test("série paire de durées à virgule", () => {
54	    // [2,5 ; 1,5] triée : [1,5 ; 2,5] ; (1,5 + 2,5) / 2 = 2.
55	    assert.equal(mediane([2.5, 1.5]), 2);
56	  });
57	
58	  test("le tri est numérique, pas alphabétique", () => {
59	    // Trié comme du texte, [10, 9, 100] donnerait [10, 100, 9] et la médiane 100.
60	    // Trié comme des nombres : [9, 10, 100], la médiane est 10.
61	    assert.equal(mediane([10, 9, 100]), 10);
62	  });
63	
64	  test("une seule valeur : cette valeur", () => {
65	    assert.equal(mediane([7]), 7);
66	  });
67	
68	  test("va
[… 16334 caractères coupés à l'export]
```

### Outil : Bash

```bash
mkdir -p <tmp-session>/scratchpad/relecture16 && node -e '
let bad=[];for(let n=1;n<=2000000;n++){const a=Math.ceil(0.95*n), b=Math.ceil(95*n/100), c=Math.floor((95*n+99)/100); if(a!==c) bad.push([n,a,c,0.95*n]); if(bad.length>10)break;} console.log("ecarts flottants:",bad.length, JSON.stringify(bad.slice(0,10)));
console.log(0.95*20, 0.95*100, 0.95*400);'
```

Résultat :

```
ecarts flottants: 0 []
19 95 380
```

### Outil : Bash

```bash
D=<tmp-session>/scratchpad/relecture16; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-10"; cat > $D/casser.ts <<EOF
import { mediane, centile95, mesurer, ecrireCsv } from "$W/bench/harness.ts";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
const t = (nom: string, f: () => unknown) => { try { const r = f(); console.log("OK  ", nom, "=>", typeof r === "string" && r.length > 120 ? r.slice(0,120)+"…" : r); } catch (e) { const er = e as Error; console.log("ERR ", nom, "=>", er.name, "|", er.message.slice(0,140)); } };
const A = (x: unknown) => x as number[];
t("med -0", () => Object.is(mediane([-0]), -0));
t("med [0,-0]", () => mediane([0,-0]));
t("p95 sparse", () => centile95(A([1,,3])));
t("p95 Float64Array", () => centile95(A(new Float64Array([1,2]))));
t("med MAX", () => mediane([Number.MAX_VALUE, Number.MAX_VALUE]));
const big = Array.from({length: 1_000_000}, (_, i) => (i * 7919) % 1_000_000);
let d = performance.now(); t("p95 1e6", () => centile95(big)); console.log("   temps ms", (performance.now()-d).toFixed(1));
d = performance.now(); t("med 1e6", () => mediane(big)); console.log("   temps ms", (performance.now()-d).toFixed(1));
const m = mesurer as any;
t("opt texte", () => m("x", () => 0, { echauffement: "3", repetitions: 1 }));
t("opt 0 rep", () => m("x", () => 0, { echauffement: 0, repetitions: 0 }));
t("opt -0 rep1", () => m("x", () => 0, { echauffement: -0, repetitions: 1 }).dureesMs.length);
t("opt 2^53", () => m("x", () => 0, { echauffement: 2**53, repetitions: 1 }));
t("opt manquantes {}", () => m("x", () => 0, {}));
t("opt tableau []", () => m("x", () => 0, []));
t("rend undefined", () => m("x", () => undefined, { echauffement: 0, repetitions: 1 }));
t("rend NaN", () => m("x", () => NaN, { echauffement: 0, repetitions: 2 }));
t("rend NaN 1 rep", () => m("x", () => NaN, { echauffement: 0, repetitions: 1 }).controle);
t("rend Infinity", () => m("x", () => Infinity, { echauffement: 1, repetitions: 2 }).controle);
t("rend 0 puis -0", () => { let i=0; return m("x", () => (i++ ? -0 : 0), { echauffement: 0, repetitions: 3 }).controle; });
t("rend bigint", () => m("x", () => 1n, { echauffement: 0, repetitions: 1 }));
t("rend promesse", () => m("x", async () => 1, { echauffement: 0, repetitions: 1 }));
t("lève", () => m("x", () => { throw new Error("boum"); }, { echauffement: 0, repetitions: 1 }));
t("change à la chauffe", () => { let i=0; return m("x", () => (i++ < 3 ? 1 : 2), { echauffement: 3, repetitions: 2 }); });
t("nom vide", () => m("", () => 0, { echauffement: 0, repetitions: 1 }).nom);
t("nom avec ;", () => m("a;b", () => 0, { echauffement: 0, repetitions: 1 }).nom);
// coût d'une fonction vide
const r = mesurer("vide", () => 0, { echauffement: 200, repetitions: 400 });
console.log("vide: mediane", r.medianeMs, "p95", r.centile95Ms, "min", Math.min(...r.dureesMs), "zeros", r.dureesMs.filter(x=>x===0).length);
const R = mkdtempSync(join(tmpdir(), "rel16-"));
const c = (nom: string, args: unknown[]) => t(nom, () => (ecrireCsv as any)(...args));
for (const n of ["../x.csv", "a..b.csv", "/tmp/abs.csv", "", "a".repeat(300)+".csv", "a\0b.csv", "x.csv\0", "CON.csv", "a.CSV", "x.csv\n"]) c("nom "+JSON.stringify(n.length>40?n.slice(0,10)+"…("+n.length+")":n), [R, n, ["a"], [[1]]]);
c("cellule guillemet", [R, "q.csv", ["a"], [["he said \"x\""]]]);
c("cellule tab", [R, "tab.csv", ["a"], [["a\tb"]]]);
c("cellule \\u2028", [R, "u.csv", ["a"], [["a b"]]]);
c("cellule =cmd", [R, "f.csv", ["a"], [["=1+1"]]]);
c("cellule null", [R, "n.csv", ["a"], [[null]]]);
c("cellule bool", [R, "b.csv", ["a"], [[true]]]);
c("ligne trouée", [R, "trou.csv", ["a","b"], [[1, , ]].map(x=>{x.length=2;return x;})]);
c("lignes trouées", [R, "trou2.csv", ["a"], [ , [1]]]);
c("1e21", [R, "big.csv", ["a"], [[1e21]]]);
c("1e-7", [R, "small.csv", ["a"], [[1e-7]]]);
c("-0", [R, "mz.csv", ["a"], [[-0]]]);
c("0.0005", [R, "half.csv", ["a"], [[0.0005, ]]]);
writeFileSync(join(R, "fichier"), "x");
c("dossier = fichier", [join(R, "fichier"), "a.csv", ["a"], [[1]]]);
c("dossier vide", ["", "rel16-tmp.csv", ["a"], [[1]]]);
c("dossier relatif ..", [join(R, "..", "rel16-up"), "a.csv", ["a"], [[1]]]);
console.log("trou.csv:", existsSync(join(R,"trou.csv")) ? JSON.stringify(readFileSync(join(R,"trou.csv"),"utf8")) : "absent");
console.log("trou2.csv:", existsSync(join(R,"trou2.csv")) ? JSON.stringify(readFileSync(join(R,"trou2.csv"),"utf8")) : "absent");
EOF
cd $D && node --import "file://$W/node_modules/tsx/dist/esm/index.mjs" casser.ts 2>&1; rm -f $D/rel16-tmp.csv rel16-tmp.csv; ls "$W" | grep rel16; rm -rf /var/folders/*/*/T/rel16-up 2>/dev/null; true
```

Résultat :

```
OK   med -0 => true
OK   med [0,-0] => 0
ERR  p95 sparse => RangeError | Harness : la valeur 1 de la série n'est pas un nombre fini (undefined)
ERR  p95 Float64Array => TypeError | Harness : la série doit être un tableau, reçu object
OK   med MAX => Infinity
OK   p95 1e6 => 949999
   temps ms 166.1
OK   med 1e6 => 499999.5
   temps ms 191.9
ERR  opt texte => TypeError | Harness : echauffement doit être un nombre, reçu string
ERR  opt 0 rep => RangeError | Harness : repetitions doit être un entier d'au moins 1, reçu 0
Harness : Node lancé sans --expose-gc, le ramasse-miettes n'est pas forcé
OK   opt -0 rep1 => 1
ERR  opt 2^53 => RangeError | Harness : echauffement doit être un entier d'au moins 0, reçu 9007199254740992
ERR  opt manquantes {} => TypeError | Harness : echauffement doit être un nombre, reçu undefined
ERR  opt tableau [] => TypeError | Harness : echauffement doit être un nombre, reçu undefined
ERR  rend undefined => TypeError | Harness : x doit rendre un nombre, reçu undefined
ERR  rend NaN => Error | Harness : x ne rend pas la même somme de contrôle
OK   rend NaN 1 rep => NaN
OK   rend Infinity => Infinity
OK   rend 0 puis -0 => -0
ERR  rend bigint => TypeError | Harness : x doit rendre un nombre, reçu bigint
ERR  rend promesse => TypeError | Harness : x doit rendre un nombre, reçu object
ERR  lève => Error | boum
ERR  change à la chauffe => Error | Harness : x ne rend pas la même somme de contrôle
OK   nom vide => 
OK   nom avec ; => a;b
vide: mediane 0.00016600000003563764 p95 0.00020800000004328467 min 0.00012499999991177901 zeros 0
ERR  nom "../x.csv" => RangeError | Harness : nom de fichier refusé (« ../x.csv »)
ERR  nom "a..b.csv" => RangeError | Harness : nom de fichier refusé (« a..b.csv »)
ERR  nom "/tmp/abs.csv" => RangeError | Harness : nom de fichier refusé (« /tmp/abs.csv »)
ERR  nom "" => RangeError | Harness : nom de fichier refusé («  »)
ERR  nom "aaaaaaaaaa…(304)" => Error | ENAMETOOLONG: name too long, open '/var/folders/18/67hgr6jd75z1vxls_njvkl080000gp/T/rel16-VYLDgz/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
ERR  nom "a\u0000b.csv" => RangeError | Harness : nom de fichier refusé (« a b.csv »)
ERR  nom "x.csv\u0000" => RangeError | Harness : nom de fichier refusé (« x.csv  »)
OK   nom "CON.csv" => /var/folders/18/67hgr6jd75z1vxls_njvkl080000gp/T/rel16-VYLDgz/CON.csv
ERR  nom "a.CSV" => RangeError | Harness : nom de fichier refusé (« a.CSV »)
ERR  nom "x.csv\n" => RangeError | Harness : nom de fichier refusé (« x.csv
 »)
OK   cellule guillemet => /var/folders/18/67hgr6jd75z1vxls_njvkl080000gp/T/rel16-VYLDgz/q.csv
OK   cellule tab => /var/folders/18/67hgr6jd75z1vxls_njvkl080000gp/T/rel16-VYLDgz/tab.csv
OK   cellule   => /var/folders/18/67hgr6jd75z1vxls_njvkl080000gp/T/rel16-VYLDgz/u.csv
OK   cellule =cmd => /var/folders/18/67hgr6jd75z1vxls_njvkl080000gp/T/rel16-VYLDgz/f.csv
ERR  cellule null => TypeError | Harness : ligne 1, colonne 1, une cellule doit être un texte ou un nombre
ERR  cellule bool => TypeError | Har
[… 918 caractères coupés à l'export]
```

### Outil : Bash

```bash
D=<tmp-session>/scratchpad/relecture16; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-10"; cat > $D/ordre.ts <<EOF
import { ecrireCsv } from "$W/bench/harness.ts";
const e = ecrireCsv as any;
for (const [n, a] of [["entete [] + lignes texte", ["/tmp/x-rel16", "a.csv", [], "1"]], ["entete [42] + lignes texte", ["/tmp/x-rel16", "a.csv", [42], "1"]]] as const) { try { e(...a); } catch (x) { console.log(n, "=>", (x as Error).name, (x as Error).message); } }
EOF
cd $D && node --import "file://$W/node_modules/tsx/dist/esm/index.mjs" ordre.ts; ls /tmp/x-rel16 2>/dev/null
cd "$W" && git status --short; ls bench/resultats 2>/dev/null; cat package.json | grep -n '"bench"\|"verifier"\|"test"'; echo ---; node --expose-gc --import tsx bench/harness.ts; echo "code $?"; ls bench/resultats; cat bench/resultats/*.csv; echo ---; node --import tsx bench/harness.ts; echo "code $?"; npm run bench 2>&1 | tail -2; ls bench/resultats; cat .gitignore | grep -n resultats
```

Résultat :

```
entete [] + lignes texte => TypeError Harness : les lignes doivent être un tableau
entete [42] + lignes texte => TypeError Harness : les lignes doivent être un tableau
11:    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
15:    "verifier": "npm run lint && npm run types && npm test"
---
Harness : CSV écrit dans bench/resultats/2026-12-02T14-55-57_fonction-vide.csv
code 0
2026-12-02T14-55-57_fonction-vide.csv
nom;repetitions;mediane_ms;p95_ms;controle
fonction-vide;400;0.000;0.000;0
---
Harness : lancez Node avec --expose-gc (npm run bench), sinon ce n'est pas une mesure.
code 1
npm error   npm run
npm error A complete log of this run can be found in: ~/.npm/_logs/2026-12-02T14_55_58_504Z-debug-0.log
2026-12-02T14-55-57_fonction-vide.csv
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-10"; cd "$W"; rm -f bench/resultats/2026-12-02T14-55-57_fonction-vide.csv; rmdir bench/resultats 2>/dev/null; git status --short; npm run bench 2>&1 | head -5; sed -n 1,25p package.json; echo ---; git fetch -q origin; for b in origin/main origin/feat/2-contrat-briques-vides; do echo "== $b"; git show $b:package.json | grep -n '"bench"\|"tout"\|"generer"'; done; git log --oneline origin/feat/2-contrat-briques-vides -3; cat .gitignore
```

Résultat :

```
npm error Missing script: "bench"
npm error
npm error To see a list of scripts, run:
npm error   npm run
npm error A complete log of this run can be found in: ~/.npm/_logs/2026-12-02T14_56_04_604Z-debug-0.log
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
    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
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
---
== origin/main
== origin/feat/2-contrat-briques-vides
12:    "generer": "tsx bench/generer.ts",
13:    "bench": "node --expose-gc --import tsx bench/harness.ts",
14:    "tout": "node --expose-gc --import tsx bench/tout.ts",
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
node_modules/
data/
.DS_Store
.claude/
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-10"; cd "$W"; git log --format='--- %h%n%B' e41c3ce -1; git log --format='--- %h%n%B' 0533933 -1; git show --stat --format= 4b8f308 | tail -3; git diff --stat 26594fa..e41c3ce -- . ; echo; git show e41c3ce:bench/harness.ts | grep -n 'à implémenter' ; npm run verifier 2>&1 | grep -E 'harness|^# (tests|pass|fail)|all files|error|Error|Checked|ℹ (tests|pass|fail)' | head -30
```

Résultat :

```
--- e41c3ce
test(harness): statistiques, mesure et CSV

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

--- 0533933
feat(harness): mesure, statistiques et CSV

Closes #10

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

 package.json    | 2 +-
 tsconfig.json   | 1 +
 3 files changed, 4 insertions(+), 1 deletion(-)
 .github/workflows/ci.yml                           |    9 +-
 CONTRIBUTING.md                                    |   31 +-
 .../2026-12-02-J7/issue-01-socle/agent-auteur.md   | 2211 ++++++++++++++++++++
 .../2026-12-02-J7/issue-01-socle/agent-revue.md    | 1004 +++++++++
 docs/pilotage.md                                   |   63 +
 tests/depot.test.ts                                |  126 +-
 tests/harness.test.ts                              |  466 +++++
 7 files changed, 3867 insertions(+), 43 deletions(-)

Checked 20 files in 27ms. No fixes applied.
  ✔ mediane : pas un tableau, TypeError (0.393417ms)
  ✔ mediane : série vide, RangeError (0.079541ms)
  ✔ mediane : valeur qui n'est pas un nombre fini, RangeError (0.124125ms)
  ✔ mediane : valeur qui n'est pas un nombre (texte, null), RangeError (0.10725ms)
  ✔ centile95 : pas un tableau, TypeError (0.079625ms)
  ✔ centile95 : série vide, RangeError (0.041416ms)
  ✔ centile95 : valeur qui n'est pas un nombre fini, RangeError (0.080083ms)
  ✔ centile95 : valeur qui n'est pas un nombre (texte, null), RangeError (0.070583ms)
  ✔ nom qui n'est pas une chaîne, TypeError (0.525958ms)
  ✔ fonction qui n'est pas une fonction, TypeError (0.107291ms)
  ✔ options qui ne sont pas un objet, TypeError (0.082542ms)
  ✔ échauffement négatif, non entier ou non fini, RangeError (0.117792ms)
  ✔ zéro répétition, négatives, non entières ou non finies, RangeError (0.104833ms)
  ✔ un nom de fichier dangereux ou mal formé est refusé, RangeError, rien n'est écrit (0.134375ms)
  ✔ une cellule qui contient « ; » ou un saut de ligne est refusée, RangeError (0.20475ms)
  ✔ un nom de colonne qui contient « ; » ou un saut de ligne est refusé, RangeError (0.097333ms)
  ✔ un nombre qui n'est pas fini est refusé, RangeError (0.117042ms)
  ✔ une ligne qui n'a pas autant de cellules que l'en-tête est refusée, RangeError (0.105083ms)
  ✔ des arguments du mauvais type, TypeError (0.103833ms)
ℹ tests 84
ℹ pass 84
ℹ fail 0
ℹ  harness.ts          |  91.03 |    89.19 |   90.91 | 129-130 156-157 256-257 300-301 306-307 313-314 354-366 371-379
ℹ all files            |  97.92 |    93.60 |   95.45 |
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-10"; cd "$W"; git show e41c3ce:bench/harness.ts | grep -n -i 'implémenter\|export' | head; git diff e41c3ce 0533933 --stat; git log --format='%h %p %s' -4
```

Résultat :

```
15:export const mesurer: Mesurer = aImplementer("Harness", 10);
18:export const mediane: Statistique = aImplementer("Harness", 10);
24:export const centile95: Statistique = aImplementer("Harness", 10);
27:export const ecrireCsv: EcrireCsv = aImplementer("Harness", 10);
 CONTRIBUTING.md  |   2 +
 bench/harness.ts | 384 ++++++++++++++++++++++++++++++++++++++++++++++++++++---
 package.json     |   2 +-
 tsconfig.json    |   1 +
 4 files changed, 372 insertions(+), 17 deletions(-)
0533933 4b8f308 feat(harness): mesure, statistiques et CSV
4b8f308 e41c3ce 5f1a713 Merge commit '5f1a713' into feat/10-harness
e41c3ce b16c775 test(harness): statistiques, mesure et CSV
5f1a713 b16c775 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture16/verdict.md`

```
**Verdict de l'agent relecteur : CHANGEMENTS DEMANDÉS**

Relecture limitée à `bench/harness.ts` (`0533933`) et `tests/harness.test.ts` (`e41c3ce`), comme demandé. Le code est juste, les statistiques sont exactes, et la mesure est une vraie mesure. Il reste un petit écart au contrat (l'ordre des vérifications de `ecrireCsv`), qui se corrige en deux minutes. Il faut aussi tenir compte d'une condition de fusion : sur cette branche, `npm run bench` n'existe pas encore.

## Statistiques refaites à la main (à partir des seules données, avant de lire les valeurs attendues)

| Série | Calcul | Attendu par le test | Accord |
| --- | --- | --- | --- |
| `[5,1,4,2,3]` | triée `[1..5]`, milieu = 3e → 3 | 3 | oui |
| `[4,1,3,2]` | (2+3)/2 = 2,5 | 2.5 | oui |
| `[2.5,1.5]` | (1,5+2,5)/2 = 2 | 2 | oui |
| `[10,9,100]` | tri numérique `[9,10,100]` → 10 | 10 | oui |
| `[42]` (p95) | ceil(0,95) = 1 → 42 | 42 | oui |
| 20..1 (p95) | ceil(19) = 19 → 19 | 19 | oui |
| `entiersMelanges(21)` | 37 mod 21 = 16, pgcd(16,21) = 1 : permutation ; ceil(19,95) = 20 → 20 | 20 | oui |
| `entiersMelanges(100)` | pgcd(37,100) = 1 ; rang 95 → 95 | 95 | oui |
| `entiersMelanges(400)` | pgcd(37,400) = 1 ; rang 380 → 380 ; 380 valeurs ≤ p95, 20 au-dessus | 380 / 380 / 20 | oui |
| `[2.5,12.75,0.1,0.4]` | ceil(3,8) = 4 → 12,75 | 12.75 | oui |
| CSV `12.3456`, `-7.25049`, `0.5` | toFixed(3) : 12.346, -7.250, 0.500 | idem | oui |

Pour 400 tours, on lit la 380e valeur triée et 20 tours restent au-dessus : au moins 95 % des tours sont inférieurs ou égaux au p95, c'est bien « 95 tours sur 100 ». J'ai aussi vérifié que `Math.ceil(0.95 * n)` ne souffre d'aucune erreur d'arrondi flottant : il est identique à l'entier exact `ceil(95n/100)` pour tout n de 1 à 2 000 000.

## Critères d'acceptation

| Critère | Preuve | État |
| --- | --- | --- |
| Respecte `src/contrat.ts` sans le modifier, reprend le harness des ateliers | `git show --stat 0533933` : seul `bench/harness.ts` ; signatures `Mesurer`, `Statistique`, `EcrireCsv` typées par le contrat ; `npm run types` vert. Un écart : l'ordre des vérifications (bloquant 1) | partiel |
| Échauffement, répétitions, résultat consommé, GC forcé quand `--expose-gc` | l. 206-217 : la chauffe se fait hors du chronomètre, `gc?.()` est appelé avant `performance.now()`, et la somme est lue et comparée hors du chronomètre puis rendue dans `controle` | oui |
| Médiane et 95e centile | voir le tableau ci-dessus | oui |
| `npm run bench` mesure une fonction vide et écrit un CSV ; sans `--expose-gc`, le harness le dit | `node --expose-gc --import tsx bench/harness.ts` → code 0 et CSV `2026-12-02T14-55-57_fonction-vide.csv` (supprimé ensuite). Sans le drapeau → code 1 et « Harness : lancez Node avec --expose-gc… ». **Mais `npm run bench` → « Missing script: "bench" »** (condition de fusion ci-dessous) | partiel |
| 95e centile défini et testé (vide, une valeur, égales, non triée) | l. 85-178 du test | oui |
| CSV testé : en-tête, une ligne par mesure, séparateur, format fixe, nom dangereux refusé | l. 335-465 du test | oui |
| L'horloge sert seulement à chronométrer et à nommer le fichier | `performance.now()` dans `mesurer` ; `new Date()` seulement dans le lanceur, passé en paramètre à `mesurerFonctionVide` | oui |
| Le test d'abord, puis le code | `e41c3ce` (test) précède `0533933` (feat). À `e41c3ce`, les quatre exports valent `aImplementer("Harness", 10)` | oui |
| Auteur, messages, fichiers | les deux commits sont au nom d'Alexandre Duro ; les messages finissent par la seule ligne `Co-Authored-By` ; chaque commit ne touche que son fichier | oui |
| `npm run verifier` | lint, types et 84 tests verts ; `harness.ts` à 91,03 % des lignes, 89,19 % des branches, 90,91 % des fonctions | oui |

## Problèmes

### Bloquant

1. **`bench/harness.ts` l. 293-309 : `ecrireCsv` ne vérifie pas les arguments dans l'ordre des paramètres.** Le contrat dit : « Les arguments se vérifient dans l'ordre des paramètres : la première faute trouvée donne l'erreur. » Or le type de `lignes` est vérifié avant le contenu de `entete` (en-tête vide, nom de colonne qui n'est pas un texte ou qui contient « ; »). Essai : `ecrireCsv(d, "a.csv", [], "1")` lève `TypeError … les lignes doivent être un tableau` au lieu de `RangeError … l'en-tête est vide`, et c'est pareil avec `[42]` comme en-tête. Correction : déplacer `if (!Array.isArray(lignes))` après la boucle sur l'en-tête (l. 303-309), puis ajouter un test qui passe à la fois un en-tête vide et des lignes invalides.

### Condition de fusion (ne vient pas du code relu)

- **`npm run bench` n'existe pas sur cette branche.** Le script vient du commit `7199291`, sur `feat/2-contrat-briques-vides`, poussé après le départ de cette branche. `package.json` est hors de la liste des fichiers de l'issue, donc l'auteur ne pouvait pas l'ajouter. Il faut fusionner #2 (avec `7199291`), puis mettre cette branche à jour et relancer `npm run bench`, avant de cocher ce critère.

### À améliorer plus tard

1. **La fonction vide s'écrit `0.000` dans le CSV** (médiane mesurée ≈ 0,000166 ms, p95 ≈ 0,000208 ms). `toFixed(3)` en millisecondes cache le plancher que `mesurerFonctionVide` veut justement montrer (l. 341-343). C'est le contrat qui impose trois décimales : il faut une décision d'équipe, par exemple une colonne en microsecondes ou plus de décimales pour les durées.
2. **Le CSV du lanceur ne garde que le résumé**, alors que le cours écrivait une ligne par répétition. Les 400 durées brutes sont perdues pour l'ADR et pour un histogramme. C'est conforme au contrat, mais c'est à prévoir pour la boucle des tours (#11).
3. **Précaution du cours perdue : le protocole** (le JSON avec le processeur, les cœurs, la mémoire, la version de Node et le système, d'où se recopiait la rubrique 3 de l'ADR). Il n'est pas exigé par l'issue, mais il sera utile pour les ADR (#11 ou plus tard). Le plafond `chauffe-max` a aussi disparu ; ce n'est pas gênant ici, puisque les appels durent quelques millisecondes.
4. **Une case vide dans une ligne passe en silence** (l. 320-324) : `ligne.map` saute les trous, et une ligne `[1, <vide>]` s'écrit `1;` sans erreur. Il faudrait parcourir la ligne avec `for (const [j, cellule] of ligne.entries())`, comme pour l'en-tête : la case vide vaut alors `undefined` et lève la `TypeError` prévue.
5. **Des erreurs système sortent sans « Harness : »** : un nom de 300 caractères (accepté par l'expression régulière) lève `ENAMETOOLONG`, un dossier qui est en fait un fichier lève `EEXIST`, et un dossier `""` lève `ENOENT`. On pourrait limiter la longueur du nom (255) et vérifier que le dossier n'est pas vide.
6. **Une fonction qui rend `NaN`** reçoit un message trompeur, « ne rend pas la même somme de contrôle » (`NaN !== NaN`), et avec une seule répétition `controle: NaN` est accepté. On pourrait refuser une somme qui n'est pas un nombre fini dans `consommer`.
7. **Un guillemet `"` dans une cellule est accepté** : un tableur peut le lire comme le début d'un champ entre guillemets et fusionner des colonnes. Le contrat ne le refuse pas, donc une décision d'équipe est nécessaire.
8. **Tests manquants, peu coûteux** : `mesurerFonctionVide` (l. 353-366) est exportée et se teste avec un dossier temporaire et une `Date` fixe (nom du fichier attendu `2026-12-02T15-04-05_fonction-vide.csv`). C'est le « fini » du ticket, et il n'est pas couvert. Il manque aussi « l'en-tête est vide » (l. 299-301, une `RangeError`, pas un message de type), « la fonction rend autre chose qu'un nombre » (l. 155-157), et `"a..b.csv"` dans la liste des noms refusés (le code le refuse bien, je l'ai vérifié). Que le bloc `import.meta.main` ne soit pas couvert est acceptable. En revanche, la couverture des fonctions (90,91 %) frôle le seuil de 90 %.
9. **Commentaire** : dire pourquoi `performance.now()` et pas `Date.now()` (horloge monotone, sous la milliseconde, insensible à un changement d'heure du système). C'est une question classique de jury.
10. `mediane([Number.MAX_VALUE, Number.MAX_VALUE])` rend `Infinity` (`(a + b) / 2` déborde). C'est sans effet sur des durées, à noter seulement.

## Essais pour casser le code (jetables, hors du dépôt)

Tous refusés avec le bon type et « Harness : » : série vide, `NaN`, `±Infinity`, série trouée, `Float64Array`, options en texte, options `{}`, `[]`, 0, négatives, 1,5, `NaN`, `2^53`, fonction qui rend `undefined`, une promesse ou un `bigint`, somme qui change pendant la chauffe, noms `../x.csv`, `a..b.csv`, chemin absolu, `""`, `a\0b.csv`, `x.csv\n`, `a.CSV`, cellules avec `;`, `\n`, `\r`, `null` ou un booléen, nombres non finis. Valeurs acceptées à juste titre : `-0` (médiane `-0`, CSV `0`), une série d'un million de valeurs (≈ 170 ms), une fonction qui lève (l'erreur remonte telle quelle), 0 puis `-0` comme somme de contrôle.

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture16/verdict.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && gh pr review 16 -R RaptorZ99/nuit-blanche-studio --comment --body-file <tmp-session>/scratchpad/relecture16/verdict.md && gh pr view 16 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1].url'; git status --short; ls bench
```

Résultat :

```
generateur
harness.ts
resultats
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && ls -la bench/resultats; git ls-files bench/resultats; gh pr view 16 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[] | [.author.login, .state, .submittedAt, (.body|.[0:60])] | @tsv'
```

Résultat :

```
total 0
drwxr-xr-x  3 Workingplace  staff   96  2 déc.  15:56 .
drwxr-xr-x  5 Workingplace  staff  160  2 déc.  15:53 ..
-rw-r--r--  1 Workingplace  staff    0  2 déc.  15:45 .gitkeep
bench/resultats/.gitkeep
RaptorZ99	COMMENTED	2026-12-02T14:57:26Z	**Verdict de l'agent relecteur : CHANGEMENTS DEMANDÉS**\n\nRel
```

### Réponse de l'agent (14:57:53 UTC)

**Verdict : CHANGEMENTS DEMANDÉS.** Je l'ai publié en commentaire de relecture sur la PR #16 (vérifiée : c'est bien la branche `feat/10-harness`). Le code est juste et la mesure est une vraie mesure. Un seul point bloque, et il se corrige en deux minutes. S'y ajoute une condition de fusion qui ne vient pas du code relu.

**Statistiques refaites à la main.** J'ai calculé toutes les séries du test à partir des seules données, avant de lire les résultats attendus : tout concorde. Pour 400 valeurs, on lit la 380e valeur triée et 20 tours restent au-dessus : c'est bien « 95 tours sur 100 ». `Math.ceil(0.95 * n)` donne exactement le même rang que le calcul en entiers pour tout n de 1 à 2 000 000, donc aucune erreur d'arrondi.

**La mesure tient.**
- Le résultat est lu, comparé puis rendu, hors du chronomètre : le moteur ne peut pas supprimer le calcul.
- L'échauffement et le ramasse-miettes sont hors du chronomètre, et `performance.now()` est une horloge monotone.
- Sur une fonction vide, la médiane vaut environ 0,000166 ms et le 95e centile environ 0,000208 ms.

**Bloquant**
- `bench/harness.ts`, lignes 293 à 309 : `ecrireCsv` vérifie le type de `lignes` avant le contenu de `entete`, ce qui contredit la règle du contrat « les arguments se vérifient dans l'ordre des paramètres ». Exemple : `ecrireCsv(d, "a.csv", [], "1")` lève une `TypeError` sur les lignes au lieu de la `RangeError` « l'en-tête est vide ». Correction : déplacer le contrôle `Array.isArray(lignes)` après la boucle sur l'en-tête, et ajouter un test.

**Condition de fusion**
- `npm run bench` n'existe pas sur cette branche (« Missing script: "bench" »). Le script arrive avec le commit `7199291` de la branche du contrat (`feat/2-contrat-briques-vides`), poussé après le départ de celle-ci. Il faut fusionner #2, mettre cette branche à jour, puis relancer `npm run bench`. Le lancement direct marche déjà : avec `--expose-gc`, code 0 et un CSV écrit ; sans, code 1 et un message clair.

**À améliorer plus tard**
- **Fonction vide à `0.000`.** Le CSV l'écrit `0.000;0.000`, parce que le contrat impose `toFixed(3)` en ms. Le « plancher » que la fonction vide doit montrer disparaît : c'est une décision d'équipe sur le contrat.
- **Durées brutes perdues.** Le CSV ne garde qu'une ligne de résumé, alors que le cours écrivait une ligne par répétition : les 400 durées sont perdues.
- **Protocole perdu.** Le JSON du cours (processeur, mémoire, version de Node, système) n'est pas repris, alors qu'il servira aux ADR. Le plafond de chauffe du cours a aussi disparu, ce qui ne gêne pas ici.
- **Case vide acceptée.** Une ligne `[1, <vide>]` s'écrit `1;` sans erreur, parce que `map` saute les trous (lignes 320 à 324).
- **Erreurs système sans « Harness : ».** Un nom de 300 caractères donne `ENAMETOOLONG`, un dossier qui est en fait un fichier donne `EEXIST`, un dossier vide donne `ENOENT`.
- **Message trompeur pour `NaN`.** Une fonction qui rend `NaN` reçoit « ne rend pas la même somme de contrôle ».
- **Guillemet accepté** dans une cellule : un tableur peut le lire comme le début d'un champ et décaler les colonnes. C'est une décision d'équipe, le contrat ne le refuse pas.
- **Commentaire manquant** : pourquoi `performance.now()` et pas `Date.now()`, une question classique de jury.

**Tests non couverts, comme l'auteur le signale.** Ne pas tester le lanceur est acceptable. En revanche, trois tests peu coûteux manquent :
- `mesurerFonctionVide`, exportée et facile à tester avec une date fixe, alors que c'est le « fini » du ticket ;
- l'en-tête vide, qui est une `RangeError` et pas un simple message de type ;
- une fonction qui rend autre chose qu'un nombre.

La couverture des fonctions, à 90,91 %, frôle le seuil de 90 %. `"a..b.csv"` est bien refusé par le code, mais n'est pas dans la liste des noms testés.

**Ce qui a été vérifié**
- Les deux commits sont au nom d'Alexandre Duro, le test avant le code.
- Chaque commit ne touche que son fichier, et les messages finissent par la seule ligne `Co-Authored-By`.
- `npm run verifier` passe : lint, types, 84 tests.
- Les essais pour casser le code (séries vides ou mal formées, options fausses, noms de fichier dangereux, cellules interdites…) sont tous refusés avec le bon type d'erreur et « Harness : ». Seules exceptions : les cas listés plus haut.
- Le CSV de mes essais a été supprimé, et l'arbre de travail est propre.
- Je n'ai vu aucune faute dans la partie harness du contrat.

**Ce que je n'ai pas pu vérifier**
- `npm run bench` lui-même, puisque le script est absent de la branche.
- La CI de la PR, que je n'ai pas consultée.
- Des mesures sur secteur sans application lourde ouverte : mes chiffres de la fonction vide sont indicatifs.

Le texte du verdict est aussi dans `<tmp-session>/scratchpad/relecture16/verdict.md`.

**Proposition de ligne pour `JOURNAL_IA.md`** : relecture de la PR #16 par un agent. Demandé : refaire les statistiques et chercher à casser le harness. Gardé : statistiques exactes, mesure correcte. Erreur trouvée : `ecrireCsv` ne vérifie pas les arguments dans l'ordre du contrat, et `npm run bench` dépend du commit `7199291` du contrat. Rejeté : rien.

## Message reçu (15:01:51 UTC)

The coordinator sent a message while you were working:
Seconde relecture de la PR #16 (harness) : l'agent de tests puis l'agent de code ont poussé les corrections, dis-moi si ton point bloquant est levé. Vise 3 minutes, ne relis que ce qui a changé depuis `0533933` (`git pull` dans le worktree, puis `git diff 0533933..HEAD`).

Ce qui a été fait :
- commit `11a1a60` (tests) : ordre des vérifications d'`ecrireCsv`, en-tête vide, fonction qui rend autre chose qu'un nombre, `NaN`, `a..b.csv`, case vide, `mesurerFonctionVide` avec une date fixe ;
- commit `5afaf5b` (code) : `ecrireCsv` vérifie le dossier, le nom, tout l'en-tête, puis les lignes ; `NaN` refusé avec un message qui le nomme, même pour une seule répétition ; lignes parcourues par indice (plus de `map`, donc plus de trou silencieux) ; commentaire sur `performance.now()`.

Ta « condition de fusion » (le script `npm run bench` arrive avec la branche du contrat) : je mettrai la branche à jour avec `main` dès que le contrat sera fusionné, et je relancerai `npm run bench` moi-même avant de fusionner. Tes points « à améliorer plus tard » (trois décimales qui écrasent le plancher, durées brutes, protocole de la machine, préfixe des erreurs système, guillemet) vont dans le backlog.

Publie ton second verdict dans la PR #16, même format, et rends-moi le verdict avec ce qui reste. Toujours aucune modification de fichier suivi.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git pull -q && git log --format='%h %an %s' 0533933..HEAD && git diff 0533933..HEAD --stat && git diff 0533933..HEAD -- bench/harness.ts
```

Résultat :

```
5afaf5b Alexandre Duro fix(harness): ordre des vérifications, NaN et cases vides
11a1a60 Alexandre Duro test(harness): ordre des vérifications, cases vides, fonction vide
 bench/harness.ts      |  48 ++++++++++++------
 tests/harness.test.ts | 135 +++++++++++++++++++++++++++++++++++++++++++++++++-
 2 files changed, 167 insertions(+), 16 deletions(-)
diff --git a/bench/harness.ts b/bench/harness.ts
index 20a7442..d86b38a 100644
--- a/bench/harness.ts
+++ b/bench/harness.ts
@@ -16,7 +16,6 @@
 import { mkdirSync, writeFileSync } from "node:fs";
 import { join, relative, resolve } from "node:path";
 import {
-  type CelluleCsv,
   type EcrireCsv,
   type Mesurer,
   NOMBRE_TOURS,
@@ -147,14 +146,22 @@ function verifierEntier(nom: string, valeur: unknown, minimum: number): void {
  * @param nom le nom de la mesure, pour le message d'erreur
  * @param somme la somme rendue par cet appel
  * @param attendue la somme du premier appel (undefined au premier appel)
+ * Pourquoi refuser NaN à part : NaN !== NaN, donc la comparaison dirait à tort
+ * « ne rend pas la même somme » ; et avec une seule répétition il n'y aurait
+ * rien à comparer, NaN passerait en silence.
+ *
  * @returns la somme de contrôle à garder
- * Erreurs : pas un nombre, TypeError ; somme différente, Error du contrat.
+ * Erreurs : pas un nombre, TypeError ; NaN, RangeError ; somme différente,
+ * Error du contrat.
  * Complexité : O(1).
  */
 function consommer(nom: string, somme: unknown, attendue: number | undefined): number {
   if (typeof somme !== "number") {
     throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
   }
+  if (Number.isNaN(somme)) {
+    throw new RangeError(`Harness : ${nom} rend NaN, ce n'est pas une somme de contrôle`);
+  }
   if (attendue !== undefined && somme !== attendue) {
     throw new Error(`Harness : ${nom} ne rend pas la même somme de contrôle`);
   }
@@ -168,6 +175,11 @@ function consommer(nom: string, somme: unknown, attendue: number | undefined): n
  * Pourquoi un échauffement : les premiers appels passent par l'interpréteur,
  * puis le moteur compile le code chaud. Mesurer dès le premier appel, c'est
  * mesurer la compilation, pas l'algorithme.
+ * Pourquoi performance.now() et pas Date.now() : Date.now() donne l'heure
+ * murale, à la milliseconde près, et elle peut reculer ou sauter quand le
+ * système recale son horloge. performance.now() est monotone (elle ne recule
+ * jamais) et précise sous la milliseconde : indispensable quand un appel dure
+ * quelques microsecondes et qu'un tour n'a que 50 ms.
  * Pourquoi le ramasse-miettes avant chaque répétition (contrat : « avant
  * chacun ») : il passe quand il veut ; le forcer avant le chronomètre évite
  * qu'une répétition paie le ménage laissé par la précédente. Sans --expose-gc,
@@ -238,14 +250,14 @@ export const mesurer: Mesurer = (nom, fonction, options) => {
  * de ligne une ligne. Pourquoi trois décimales fixes : toutes les durées ont
  * la même large
[… 3026 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && git show --stat --format='%h %an%n%B' 11a1a60 5afaf5b | grep -v '^$'; git diff 0533933..HEAD -- tests/harness.test.ts | grep '^+' | grep -v '^+++' | head -150
```

Résultat :

```
11a1a60 Alexandre Duro
test(harness): ordre des vérifications, cases vides, fonction vide
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
 tests/harness.test.ts | 135 +++++++++++++++++++++++++++++++++++++++++++++++++-
 1 file changed, 134 insertions(+), 1 deletion(-)
5afaf5b Alexandre Duro
fix(harness): ordre des vérifications, NaN et cases vides
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
 bench/harness.ts | 48 +++++++++++++++++++++++++++++++++---------------
 1 file changed, 33 insertions(+), 15 deletions(-)
+import { centile95, ecrireCsv, mediane, mesurer, mesurerFonctionVide } from "../bench/harness.ts";
+import type { CelluleCsv } from "../src/contrat.ts";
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
+          !erreur.message.includes("ne rend pas la même somme"),
+      );
+    }
+  });
+
+
+  test("un en-tête vide est refusé, RangeError", () => {
+    // Zéro colonne : le fichier n'aurait qu'une ligne vide, ce n'est pas un CSV.
+    assert.throws(() => ecrireCsv(racine, "sans-colonne.csv", [], []), {
+      name: "RangeError",
+      message: DEBUT_MESSAGE,
+    });
+  });
+
+  test("les vérifications suivent l'ordre des paramètres : la première faute gagne", () => {
+    // Règle du contrat : « les arguments se vérifient dans l'ordre des
+    // paramètres : la première faute trouvée donne l'erreur ». Chaque cas a deux
+    // fautes ; l'erreur attendue est celle du paramètre qui vient en premier.
+    const appeler = ecrireCsv as (
+      dossier: unknown,
+      nomFichier: unknown,
+      entete: unknown,
+      lignes: unknown,
+    ) => string;
+    const cas: [unknown[], string, string][] = [
+      // dossier (pas une chaîne) avant nom (dangereux) : TypeError du dossier
+      [[42, "../x.csv", ["a"], [[1]]]
[… 3500 caractères coupés à l'export]
```

### Outil : Bash

```bash
D=<tmp-session>/scratchpad/relecture16; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-10"; cat > $D/second.ts <<EOF
import { ecrireCsv, mesurer } from "$W/bench/harness.ts";
import { mkdtempSync, existsSync, readdirSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const R = mkdtempSync(join(tmpdir(), "rel16b-"));
const t = (n: string, f: () => unknown) => { try { console.log("OK ", n, f()); } catch (e) { console.log("ERR", n, (e as Error).name, (e as Error).message); } };
const e = ecrireCsv as any; const m = mesurer as any;
t("entete [] + lignes texte", () => e(R, "a.csv", [], "1"));
t("entete [42] + lignes texte", () => e(R, "a.csv", [42], "1"));
t("entete trou + lignes texte", () => e(R, "a.csv", new Array(2), "1"));
const l: unknown[] = [1, , ]; l.length = 2;
t("ligne trouée", () => e(R, "trou.csv", ["a","b"], [l]));
t("lignes trouées", () => e(R, "t2.csv", ["a"], [ , [1]]));
t("NaN 1 rep", () => m("x", () => NaN, { echauffement: 0, repetitions: 1 }));
t("NaN chauffe", () => m("x", () => NaN, { echauffement: 1, repetitions: 1 }));
t("Infinity", () => m("x", () => Infinity, { echauffement: 0, repetitions: 2 }).controle);
t("-0/0", () => { let i=0; return m("x", () => (i++ ? -0 : 0), { echauffement: 0, repetitions: 2 }).controle; });
console.log("fichiers écrits:", readdirSync(R));
EOF
cd $D && node --import "file://$W/node_modules/tsx/dist/esm/index.mjs" second.ts 2>&1 | grep -v 'expose-gc'; cd "$W" && npm run verifier 2>&1 | grep -E 'Checked|error|ℹ (tests|pass|fail)|harness.ts|all files'; git status --short
```

Résultat :

```
ERR entete [] + lignes texte RangeError Harness : l'en-tête est vide
ERR entete [42] + lignes texte TypeError Harness : en-tête, colonne 1, le nom doit être un texte
ERR entete trou + lignes texte TypeError Harness : en-tête, colonne 1, le nom doit être un texte
ERR ligne trouée TypeError Harness : ligne 1, colonne 2, une cellule doit être un texte ou un nombre
ERR lignes trouées TypeError Harness : la ligne 1 doit être un tableau
ERR NaN 1 rep RangeError Harness : x rend NaN, ce n'est pas une somme de contrôle
ERR NaN chauffe RangeError Harness : x rend NaN, ce n'est pas une somme de contrôle
OK  Infinity Infinity
OK  -0/0 -0
fichiers écrits: []
Checked 20 files in 45ms. No fixes applied.
ℹ tests 91
ℹ pass 91
ℹ fail 0
ℹ  harness.ts          |  96.22 |    93.75 |  100.00 | 128-129 316-317 328-329 389-397
ℹ all files            |  99.09 |    96.18 |  100.00 |
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture16/verdict2.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Seconde relecture, limitée à ce qui a changé depuis `0533933` : `11a1a60` (tests) puis `5afaf5b` (code). Les deux commits sont au nom d'Alexandre Duro, le test vient avant le code, et chacun ne touche que son fichier (`tests/harness.test.ts`, puis `bench/harness.ts`). Les messages finissent par la seule ligne `Co-Authored-By`.

## Le point bloquant de la première relecture

| Point | Preuve | État |
| --- | --- | --- |
| Ordre des vérifications d'`ecrireCsv` (règle du contrat : la première faute gagne) | `bench/harness.ts` : l'en-tête est vérifié en entier (type, vide, chaque colonne) avant le type de `lignes`. Essais jetables : `([], "1")` → `RangeError … l'en-tête est vide` ; `([42], "1")` → `TypeError … en-tête, colonne 1` ; un en-tête troué avec `"1"` → `TypeError` sur la colonne 1. Le nouveau test couvre quatre cas à deux fautes | **levé** |

## Les points « à améliorer » traités au passage

| Point | Preuve | État |
| --- | --- | --- |
| Case vide écrite en silence | boucle par indice : `[1, <trou>]` → `TypeError … ligne 1, colonne 2` ; aucun fichier écrit (dossier temporaire vide après les essais) | corrigé |
| `NaN` rendu par la fonction | `RangeError … rend NaN, ce n'est pas une somme de contrôle`, avec 1 répétition comme avec 3, et aussi pendant la chauffe | corrigé |
| Pourquoi `performance.now()` | commentaire ajouté : horloge monotone et précise sous la milliseconde, contre `Date.now()`, l'heure murale qui peut reculer | corrigé |
| Tests manquants : en-tête vide, rendu qui n'est pas un nombre, `a..b.csv`, `mesurerFonctionVide` | tests ajoutés ; `mesurerFonctionVide` est testée avec une date fixe et le nom attendu `2026-12-02T15-04-05_fonction-vide.csv` | corrigé |

`npm run verifier` : lint et types verts, 91 tests sur 91. `bench/harness.ts` passe de 91,03 / 89,19 / 90,91 % à 96,22 / 93,75 / 100 % (lignes / branches / fonctions). Les lignes non couvertes sont le bloc `import.meta.main` et deux messages de type, ce qui est acceptable.

## Ce qui reste

- **Condition de fusion, inchangée** : `npm run bench` n'existe pas encore sur cette branche, le script arrive avec le contrat (`7199291`). L'orchestrateur mettra la branche à jour avec `main` après la fusion du contrat et relancera `npm run bench` avant de fusionner.
- **Report au backlog, accepté** : trois décimales qui écrasent le plancher de la fonction vide (`0.000`), durées brutes non gardées, protocole de la machine, erreurs système sans « Harness : », guillemet accepté dans une cellule.
- **Détail sans conséquence** : dans le commentaire de `consommer`, le paragraphe « Pourquoi refuser NaN à part » est placé entre `@param` et `@returns`. Il serait mieux avant les `@param`.

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture16/verdict2.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-10" && gh pr review 16 -R RaptorZ99/nuit-blanche-studio --comment --body-file <tmp-session>/scratchpad/relecture16/verdict2.md && gh pr view 16 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1] | [.state, .submittedAt, (.body|.[0:55])] | @tsv'; git status --short
```

Résultat :

```
COMMENTED	2026-12-02T15:02:38Z	**Verdict de l'agent relecteur : APPROUVÉ**\n\nSeconde re
```

### Réponse de l'agent (15:02:49 UTC)

**Second verdict : APPROUVÉ.** Mon point bloquant est levé. Le verdict est publié en commentaire de relecture sur la PR #16.

**Le point bloquant.** `ecrireCsv` vérifie maintenant tout l'en-tête (type, vide, chaque colonne) avant de regarder les lignes. Je l'ai contrôlé avec des essais jetables qui cumulent deux fautes :
- `([], "1")` donne la `RangeError` « l'en-tête est vide » ;
- `([42], "1")` donne la `TypeError` sur la colonne 1 ;
- un en-tête à trou suivi de `"1"` donne aussi la `TypeError` sur la colonne 1.

Le nouveau test couvre quatre cas de ce genre.

**Corrigé au passage**
- **Case vide** : elle lève maintenant une `TypeError` (ligne 1, colonne 2) et aucun fichier n'est écrit.
- **`NaN`** : il est refusé avec une `RangeError` qui le nomme, avec une seule répétition comme avec plusieurs, et aussi pendant l'échauffement.
- **Commentaire** : il explique maintenant pourquoi `performance.now()` et pas `Date.now()`.
- **Tests ajoutés** : en-tête vide, fonction qui ne rend pas un nombre, `a..b.csv`, et `mesurerFonctionVide` avec une date fixe.

**Ce qui a été vérifié**
- Le test (`11a1a60`) précède le code (`5afaf5b`), chacun ne touche que son fichier, et les deux sont au nom d'Alexandre Duro.
- `npm run verifier` passe : lint, types, 91 tests sur 91.
- La couverture de `bench/harness.ts` passe à 96,22 % des lignes, 93,75 % des branches et 100 % des fonctions. Seuls restent hors des tests le lanceur et deux messages d'erreur de type, ce qui est acceptable.
- Je n'ai modifié aucun fichier suivi.

**Ce qui reste**
- **Condition de fusion, inchangée** : `npm run bench` n'existe pas encore sur la branche. Tu as prévu de la mettre à jour avec `main` après la fusion du contrat et de relancer `npm run bench` avant de fusionner.
- **Report au backlog** : je l'accepte pour les cinq points (trois décimales, durées brutes, protocole de la machine, préfixe des erreurs système, guillemet).
- **Détail sans conséquence** : dans le commentaire de `consommer`, le paragraphe sur `NaN` est placé entre `@param` et `@returns`. Il serait mieux avant les `@param`.

Le texte du verdict est dans `<tmp-session>/scratchpad/relecture16/verdict2.md`.
