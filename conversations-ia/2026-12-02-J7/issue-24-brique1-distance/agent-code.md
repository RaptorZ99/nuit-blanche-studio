# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #24 - Brique 1 : distanceLevenshtein rend undefined sans erreur au-delà de 32 caractères
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:51:52 UTC)

Tu es l'**agent de code** de l'issue #3 (brique 1, retrouver un joueur par son pseudo) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 8 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de code et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3` (chemin avec espaces : guillemets). Branche `feat/3-brique1-recherche`. `node_modules/` est déjà là. Auteur des commits : l'identité par défaut du dépôt.

## Ta mission

`gh issue view 3 -R RaptorZ99/nuit-blanche-studio`, la partie brique 1 de `src/contrat.ts`, puis `tests/brique1.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `src/brique1-recherche/index.ts` est vide. Tu ne modifies pas ce test.

Écris l'approche A de la fiche de cadrage (§4, brique 1) : **la distance de Levenshtein en force brute, contre tous les pseudos**.
- `src/brique1-recherche/levenshtein.ts` porte l'algorithme (la distance, et une fabrique du type `CreerChercheurDePseudo` du contrat, nommée d'après sa méthode) ; `src/brique1-recherche/index.ts` branche cette approche sous le nom que le contrat et le test attendent. L'index de trigrammes et pg_trgm viendront dans d'autres fichiers, à d'autres séances : ne les écris pas.
- La fabrique valide les comptes une fois (dans l'ordre des indices : la première faute trouvée donne l'erreur) et garde chaque pseudo en minuscules, pour ne pas le recalculer à chaque recherche. La recherche met la saisie en minuscules, calcule la distance à chaque pseudo, et garde les 10 meilleurs dans l'ordre du contrat (distance, puis pseudo en minuscules, puis identifiant). Les propositions rendues sont de simples objets avec exactement les champs du contrat.
- La distance est celle de Levenshtein pure, avec deux rangées (pas toute la table) : ajouter, retirer, remplacer une lettre coûtent 1 ; deux lettres inversées coûtent donc 2. C'est de la force brute, et c'est elle que l'équipe veut mesurer : aucune astuce qui évite de calculer une distance (ni borne d'arrêt, ni filtre par longueur, ni retrait des décorations). Tu peux en revanche éviter le gaspillage évident (réutiliser les deux rangées, ne pas trier les 50 000 comptes pour en garder 10).
- Validation à la frontière, erreurs et messages exactement ceux du contrat.
- Chaque fonction dit sa complexité : une distance en O(a × b) pour deux mots de longueurs a et b, une recherche en O(N × L²) pour N comptes de longueur L au plus ; dis en clair ce que cela donne pour 50 000 comptes (l'ordre de grandeur du nombre d'opérations), puisque la fiche prédit que cette approche dépasse 5 ms dès la petite échelle.

`npm run verifier` doit passer (lint, types, tests, couverture). Commit `feat(brique1): Levenshtein en force brute` avec `Closes #3` en pied de message, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git status && git log --oneline -5 && gh issue view 3 -R RaptorZ99/nuit-blanche-studio && ls src/brique1-recherche tests && cat package.json
```

Résultat :

```
On branch feat/3-brique1-recherche
Your branch is ahead of 'origin/feat/3-brique1-recherche' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
75a05cb Merge commit '5f1a713' into feat/3-brique1-recherche
85a05ba test(brique1): instance de référence et cas limites
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
title:	Brique 1 : instance de référence, puis Levenshtein en force brute
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	brique 1
comments:	0
assignees:	RaptorZ99 (Louisscrf)
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	3
--
## Contexte

Brique 1, « Retrouver un joueur par son pseudo » (`FICHE_DE_CADRAGE.md` §4, `CAHIER_DES_CHARGES.md`). Ticket du sprint 1 : « L'instance de référence de la brique 1 et son test », fini quand « le test échoue tant que la brique n'existe pas ». J7 demande en plus une approche branchée ce soir.

## Objectif

L'instance de référence et son test d'abord, puis l'approche A de la fiche : la distance de Levenshtein en force brute, contre tous les pseudos.

## Critères d'acceptation

- `tests/brique1.test.ts` porte l'instance de référence de la fiche : 15 comptes, dont deux pseudos à une lettre près (Brumelame et Brumelamme), un pseudo décoré (xX_Kraken_Xx) et des majuscules ; 6 saisies : une exacte, une lettre oubliée, deux lettres inversées, une majuscule différente, une décoration oubliée, une introuvable.
- Les résultats attendus sont calculés à la main : pour chaque saisie, les propositions et leurs distances, avec le calcul écrit en commentaire. Le relecteur les recalcule sans regarder ceux de l'auteur.
- Le test échoue tant que la brique est vide (preuve dans le commit `test:`).
- Cas limites testés : une saisie d'une seule lettre, une saisie introuvable, moins de 10 comptes, aucun compte, des distances égales (l'ordre du contrat départage), saisie vide, saisie trop longue, saisie qui n'est pas une chaîne.
- L'approche A est dans `src/brique1-recherche/` et respecte `src/contrat.ts` sans le modifier. La distance de Levenshtein est pure : deux lettres inversées coûtent 2, une décoration oubliée coûte ses lettres. Aucune astuce hors cadrage.
- Chaque fonction dit sa complexité (une distance, puis une recherche contre N pseudos).

## Fichiers

`src/brique1-recherche/` et `tests/brique1.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Louis Scarfone |
| A (approuve) | Alexandre Duro |
| C (consulté) | agent relecteur Opus 5.5, effort high |
| I (informé) | Maxime Caville |

Cadrage : `FICHE_DE_CADRAGE.md` §4 brique 1, `CLAUDE.md` (pièges de la brique 1), `README.md` (cas limites).

## Définition de fini (DoD)

- [ ] critères d
[… 1594 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && cat src/brique1-recherche/index.ts && grep -n "" src/contrat.ts | sed -n '1,400p' | grep -n -i -E "brique ?1|pseudo|compte|proposition|chercheur|saisie|MAX|erreur|export" | head -80
```

Résultat :

```
// Brique 1 : retrouver un joueur par son pseudo. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #3 écrit l'instance de référence, puis
// l'approche A (distance de Levenshtein en force brute). Ce qu'elle reçoit et
// rend est fixé par CreerChercheurDePseudo dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerChercheurDePseudo } from "../contrat.ts";

/**
 * Fabrique de la brique 1 : reçoit les comptes une fois et rend l'objet qui
 * cherche une saisie. Voir CreerChercheurDePseudo dans le contrat.
 */
export const creerChercheurDePseudo: CreerChercheurDePseudo = aImplementer("Brique 1", 3);
17:17:// - Les indices et les tours se comptent à partir de 0.
18:18:// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
23:23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
27:27://   trouvée donne l'erreur.
37:37:export const GRAINE = 2026;
40:40:export const NOMBRE_TOURS = 400;
43:43:export const TOURS_PAR_SECONDE = 20;
46:46:export const DUREE_TOUR_MS = 50;
51:51: * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
55:55:export interface ParBrique {
67:67:export const BUDGET_MS: Readonly<ParBrique> = {
75:75:export const BUDGET_HORS_PROJET_MS = 15;
82:82:export type Echelle = "petite" | "moyenne" | "grande";
85:85:export const ECHELLES: readonly Echelle[] = ["petite", "moyenne", "grande"];
94:94:export interface Rythme {
106:106:export interface Volumes {
109:109:  /** Comptes inscrits (brique 1). */
110:110:  comptes: number;
111:111:  /** Rythme des recherches de pseudo (brique 1). */
126:126:  objetsParCoffreMax: number;
134:134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
137:137:    comptes: 50_000,
145:145:    objetsParCoffreMax: 50,
157:157:// --- Brique 1 : les comptes et les recherches -------------------------------
159:159:/** Longueur minimale d'un pseudo, en caractères. */
160:160:export const PSEUDO_MIN = 3;
162:162:/** Longueur maximale d'un pseudo, en caractères. */
163:163:export const PSEUDO_MAX = 16;
165:165:/** Forme d'un pseudo : de 3 à 16 lettres sans accent, chiffres ou tirets bas. */
166:166:export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;
169:169: * Un compte : un joueur inscrit.
171:171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
172:172: * des autres fichiers renvoie à ces identifiants. Les pseudos sont uniques sans
173:173: * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
175:175:export interface Compte {
178:178:  /** Le pseudo, de la forme FORME_PSEUDO. */
179:179:  pseudo: string;
183:183: * La nature d'une saisie : exacte, avec une faute de frappe, ou introuvable.
184:184: * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
185:185: * seulement (CLAUDE.md, pièges de la brique 1). La brique ne la voit jamais.
187:187:export type NatureSaisie = "exacte" | "faute" | "in
[… 2073 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && sed -n 1,36p src/contrat.ts && sed -n 155,200p src/contrat.ts && grep -n -i -E "brique 1|pseudo|Proposition|Chercheur|SAISIE|NOMBRE_PROP" src/contrat.ts | awk -F: '$1>400'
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

// =============================================================================
// Les constantes du cadrage
// =============================================================================

/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
// à tour égal, l'ordre du fichier est l'ordre où la boucle des tours les traite.

// --- Brique 1 : les comptes et les recherches -------------------------------

/** Longueur minimale d'un pseudo, en caractères. */
export const PSEUDO_MIN = 3;

/** Longueur maximale d'un pseudo, en caractères. */
export const PSEUDO_MAX = 16;

/** Forme d'un pseudo : de 3 à 16 lettres sans accent, chiffres ou tirets bas. */
export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;

/**
 * Un compte : un joueur inscrit.
 *
 * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
 * des autres fichiers renvoie à ces identifiants. Les pseudos sont uniques sans
 * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
 */
export interface Compte {
  /** Identifiant, entier d'au moins 0, unique. */
  id
[… 3722 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && sed -n 431,496p src/contrat.ts && cat tests/brique1.test.ts
```

Résultat :

```
<persisted-output>
Output too large (30.5KB). Full output saved to: ~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/b9zmrdctx.txt

Preview (first 2KB):
// --- Brique 1 : retrouver un joueur par son pseudo (issue #3) ----------------

/** Nombre maximal de propositions rendues par une recherche de pseudo. */
export const MAX_PROPOSITIONS = 10;

/** Longueur maximale d'une saisie, en caractères (`.length`) : deux fois un pseudo. */
export const LONGUEUR_MAX_SAISIE = 32;

/** Un compte proposé au joueur qui a tapé une saisie. */
export interface Proposition {
  /** Identifiant du compte. */
  id: number;
  /** Son pseudo, tel qu'il est écrit dans le compte (casse d'origine). */
  pseudo: string;
  /**
   * Distance de Levenshtein entre la saisie et le pseudo, tous deux en
   * minuscules : insérer, supprimer ou remplacer une lettre coûte 1 ; deux
   * lettres inversées coûtent 2. Toutes les approches rendent cette distance.
   */
  distance: number;
}

/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
export interface ChercheurDePseudo {
  /**
   * Cherche les comptes dont le pseudo ressemble à la saisie.
   *
   * - La casse est normalisée des deux côtés avec toLowerCase ; aucune autre
   *   transformation (les espaces comptent comme des caractères).
   * - Rend au plus MAX_PROPOSITIONS propositions, triées par distance
   *   croissante, puis par pseudo en minuscules (ordre de <), puis par
   *   identifiant croissant.
   * - Aucun seuil de distance : même une saisie introuvable reçoit les comptes
   *   les plus proches. S'il y a moins de 10 comptes, ils sont tous proposés.
   * - L'approche exacte (force brute) rend les 10 plus proches ; une approche
   *   par index peut en manquer : c'est ce que mesure le rappel.
   * - Saisie vide : aucune proposition (tableau vide).
   *
   * Erreurs :
   * - saisie qui n'est pas une chaîne : TypeError
   *   « Brique 1 : la saisie doit être une chaîne » ;
   * - saisie de plus de 32 caractères : RangeError
   *   « Brique 1 : la saisie dépasse 32 caractères ».
   *
   * @param saisie le texte tapé par le joueur
...
</persisted-output>
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && grep -n -E "import|throws|assert\.|test\(|describe\(|message|Error|null|\{ id|Object\.|deepEqual" tests/brique1.test.ts | head -150
```

Résultat :

```
37:import assert from "node:assert/strict";
38:import { describe, test } from "node:test";
39:import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
40:import {
56:  { id: 0, pseudo: "Brumelame" },
57:  { id: 1, pseudo: "Brumelamme" },
58:  { id: 2, pseudo: "xX_Kraken_Xx" },
59:  { id: 3, pseudo: "Orvalis" },
60:  { id: 4, pseudo: "TOMBEFEU" },
61:  { id: 5, pseudo: "Sylvane" },
62:  { id: 6, pseudo: "Gribouille" },
63:  { id: 7, pseudo: "Pakoto" },
64:  { id: 8, pseudo: "Zephyr_42" },
65:  { id: 9, pseudo: "Ondine" },
66:  { id: 10, pseudo: "MarteauNoir" },
67:  { id: 11, pseudo: "Vipere" },
68:  { id: 12, pseudo: "Lunatik" },
69:  { id: 13, pseudo: "Corbeau" },
70:  { id: 14, pseudo: "Hirondelle" },
81:    throw new Error(`test mal écrit : ${pseudo} n'est pas dans l'instance de référence`);
83:  return { id: compte.id, pseudo: compte.pseudo, distance };
86:describe("brique 1, instance de référence (15 comptes, 6 saisies)", () => {
111:  test("saisie exacte : Gribouille", () => {
113:    assert.deepEqual(chercheur.chercher("Gribouille"), [
154:  test("une lettre oubliée : Brumlame", () => {
156:    assert.deepEqual(chercheur.chercher("Brumlame"), [
196:  test("deux lettres inversées : Zehpyr_42", () => {
198:    assert.deepEqual(chercheur.chercher("Zehpyr_42"), [
238:  test("une majuscule différente : tombefeu", () => {
240:    assert.deepEqual(chercheur.chercher("tombefeu"), [
297:  test("une décoration oubliée : Kraken (le bon compte n'arrive que 8e)", () => {
299:    assert.deepEqual(chercheur.chercher("Kraken"), [
339:  test("saisie introuvable : Qqq reçoit quand même les 10 plus proches", () => {
341:    assert.deepEqual(chercheur.chercher("Qqq"), [
355:  test("le même chercheur sert pour plusieurs saisies et rend toujours la même réponse", () => {
359:    assert.deepEqual(chercheur.chercher("Brumlame"), premiere);
362:  test("la brique ne modifie pas la liste des comptes qu'on lui passe", () => {
366:    assert.deepEqual(copie, COMPTES);
374:describe("brique 1, cas limites", () => {
398:  test("une saisie d'une seule lettre : b", () => {
400:    assert.deepEqual(chercheur.chercher("b"), [
414:  test(`plus de ${MAX_PROPOSITIONS} comptes : exactement ${MAX_PROPOSITIONS} propositions`, () => {
416:    assert.equal(chercheur.chercher("Ondine").length, MAX_PROPOSITIONS);
423:  test("moins de 10 comptes : tous sont proposés", () => {
425:      { id: 0, pseudo: "Brumelame" },
426:      { id: 1, pseudo: "Pakoto" },
427:      { id: 2, pseudo: "Ondine" },
430:    assert.deepEqual(chercheur.chercher("zzz"), [
431:      { id: 2, pseudo: "Ondine", distance: 6 },
432:      { id: 1, pseudo: "Pakoto", distance: 6 },
433:      { id: 0, pseudo: "Brumelame", distance: 9 },
437:  test("aucun compte : aucune proposition, sans erreur", () => {
439:    assert.deepEqual(chercheur.chercher("Brumlame"), []);
448:  test("distances égales : le pseudo en minuscules départage, pas la casse d'origine", () => {
450:      { id: 0, pseudo: "Zeta" },
45
[… 4438 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && sed -n 530,536p tests/brique1.test.ts; sed -n 566,578p tests/brique1.test.ts; grep -n -i "brique ?1\|creerChercheurDePseudo" tests/a-implementer.test.ts tests/depot.test.ts; ls src; sed -n 1,40p src/brique2-minuteries/index.ts 2>/dev/null | head -5
```

Résultat :

```
  });

  // Le premier compte est toujours valide : le message doit nommer l'indice 1,
  // celui du compte fautif.
  const valide: Compte = { id: 0, pseudo: "Ondine" };
  const debut = /^Brique 1 : le compte d'indice 1/;

  test("un identifiant qui n'est pas un entier d'au moins 0 : RangeError", () => {
    for (const id of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53]) {
      assert.throws(() => creerChercheurDePseudo([valide, { id, pseudo: "Pakoto" }]), {
        name: "RangeError",
        message: debut,
      });
    }
  });

  test("un pseudo qui n'a pas la forme permise : RangeError", () => {
    // Trop court, trop long (17), espace, accent, tiret, vide.
    for (const pseudo of ["ab", "a".repeat(17), "Brume lame", "Vipère", "Zephyr-42", ""]) {
      assert.throws(() => creerChercheurDePseudo([valide, { id: 1, pseudo }]), {
a-implementer.ts
brique1-recherche
brique2-minuteries
brique3-chemins
brique4-transfert
contrat.ts
serveur
// Brique 2 : déclencher les minuteries à l'heure. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #4 écrit l'instance de référence, puis
// l'approche A (tas binaire). Ce qu'elle reçoit et rend est fixé par
// CreerMinuteries dans src/contrat.ts.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && sed -n 88,150p src/contrat.ts; grep -n -i -A12 "brique 1" FICHE_DE_CADRAGE.md | grep -i -E "prédi|ms|force|opérations" | head
```

Résultat :

```
 * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
 *
 * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
 * 5 tours » donnerait 0,2, un nombre à virgule ; avec { nombre: 1, tousLesTours: 5 }
 * le texte du cahier des charges se lit tel quel et reste exact.
 */
export interface Rythme {
  /** Combien de demandes à chaque fois, entier d'au moins 1. */
  nombre: number;
  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
  tousLesTours: number;
}

/**
 * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
 * Les générateurs les reçoivent en paramètre : aucun volume n'est écrit en dur
 * dans leur code, si bien que la même fonction sert aux trois échelles.
 */
export interface Volumes {
  /** Joueurs connectés en même temps : le nombre que le client veut connaître. */
  joueursConnectes: number;
  /** Comptes inscrits (brique 1). */
  comptes: number;
  /** Rythme des recherches de pseudo (brique 1). */
  recherches: Rythme;
  /** Minuteries en cours au tour 0 (brique 2). */
  minuteries: number;
  /** Largeur de la carte, en cases (brique 3). */
  largeurCarte: number;
  /** Hauteur de la carte, en cases (brique 3). */
  hauteurCarte: number;
  /** Rythme des demandes de chemin (brique 3). */
  chemins: Rythme;
  /** Rythme des demandes de transfert (brique 4). */
  transferts: Rythme;
  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
  objetsParCoffreMin: number;
  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
  objetsParCoffreMax: number;
}

/**
 * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
 * la grande sont un ticket du sprint 2 ; tant qu'elles manquent ici, la
 * commande unique les refuse (« prévues au sprint 2 »).
 */
export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
  petite: {
    joueursConnectes: 5_000,
    comptes: 50_000,
    recherches: { nombre: 1, tousLesTours: 5 },
    minuteries: 50_000,
    largeurCarte: 128,
    hauteurCarte: 128,
    chemins: { nombre: 20, tousLesTours: 1 },
    transferts: { nombre: 1, tousLesTours: 2 },
    objetsParCoffreMin: 10,
    objetsParCoffreMax: 50,
  },
};

// =============================================================================
// Les données : un type par fichier JSON écrit dans data/<échelle>/
20-- Sa question : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
21-- Ce que l'application vise à lui faire gagner : tenir les tours de 50 ms au pic d'aujourd'hui (50 000 joueurs), et lui dire, chiffre à l'appui, à partir de combien de joueurs il lui faudra un deuxième serveur avant l'extension Grande Marée.
47-| Le critère d'acceptation | Pour 95 tours sur 100, les recherches du tour en moins de 5 ms ; le bon compte parmi les 10 propositions pour 95 saisies avec une faute sur 100. |
49-| Approche A | distance de Levenshtein en force brute, contre tous les pseudos 
[… 912 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3/src/brique1-recherche/levenshtein.ts`

```
// Brique 1, approche A : la distance de Levenshtein en force brute.
//
// Pour chaque saisie, on calcule la distance entre la saisie et chacun des
// pseudos, sans exception, et on garde les 10 plus proches. C'est l'approche
// exacte : elle ne rate jamais le bon compte, mais elle paie une distance par
// compte. C'est précisément ce coût que l'équipe veut mesurer (FICHE_DE_CADRAGE.md
// §4) : aucune astuce ici pour éviter un calcul (ni borne d'arrêt, ni filtre par
// longueur, ni retrait des décorations).

import {
  type ChercheurDePseudo,
  type Compte,
  FORME_PSEUDO,
  LONGUEUR_MAX_SAISIE,
  MAX_PROPOSITIONS,
  type Proposition,
} from "../contrat.ts";

// Les deux rangées de la table de Levenshtein, allouées une seule fois pour tout
// le module et réutilisées à chaque distance : 50 000 distances par recherche
// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);

/**
 * Distance de Levenshtein entre deux mots : le nombre minimal de lettres à
 * ajouter, retirer ou remplacer pour passer de `a` à `b`. Chaque opération
 * coûte 1 ; deux lettres inversées coûtent donc 2 (deux remplacements), et une
 * décoration oubliée coûte toutes ses lettres.
 *
 * La table complète aurait (a.length + 1) × (b.length + 1) cases, mais la case
 * (i, j) ne dépend que de la rangée i - 1 et de la case (i, j - 1) : deux
 * rangées suffisent, et on les échange à chaque lettre de `a`.
 *
 * Les lettres se comparent telles quelles : c'est à l'appelant de mettre les
 * deux mots en minuscules.
 *
 * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
 * @param b le second mot, au plus LONGUEUR_MAX_SAISIE caractères
 * @returns la distance, entier de 0 à max(a.length, b.length)
 *
 * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
 * par couple de lettres), O(b) en mémoire, déjà allouée.
 */
export function distanceLevenshtein(a: string, b: string): number {
  const longueurA = a.length;
  const longueurB = b.length;

  // Rangée 0 : passer du mot vide aux j premières lettres de b coûte j ajouts.
  for (let j = 0; j <= longueurB; j++) {
    rangeePrecedente[j] = j;
  }

  for (let i = 1; i <= longueurA; i++) {
    // Colonne 0 : passer des i premières lettres de a au mot vide coûte i retraits.
    rangeeCourante[0] = i;
    const lettreA = a.charCodeAt(i - 1);
    for (let j = 1; j <= longueurB; j++) {
      const remplacement = rangeePrecedente[j - 1] + (lettreA === b.charCodeAt(j - 1) ? 0 : 1);
      const retrait = rangeePrecedente[j] + 1;
      const ajout = rangeeCourante[j - 1] + 1;
      rangeeCourante[j] = Math.min(remplacement, retrait, ajout);
    }
    // La rangée courante devient la précédente ; l'ancienne précédente sera
    // réécrite en entier à la lettre suivante.
    const echange = rangeePrecedente;
    rangeePrecedente = rangeeCourante;
    rangeeCourante = echange;
  }

  return rangeePrecedente[longueurB];
}

/**
 * Vérifie un compte reçu par la fabrique et lève l'erreur du contrat s'il est
 * mal formé. Les champs se vérifient dans l'ordre (l'objet, puis l'id, puis le
 * pseudo), pour que la première faute donne l'erreur.
 *
 * @param compte la valeur trouvée dans le tableau des comptes
 * @param indice sa position dans le tableau, citée dans le message
 *
 * Complexité : O(1) (un pseudo fait au plus 16 caractères).
 */
function verifierCompte(compte: unknown, indice: number): void {
  const debut = `Brique 1 : le compte d'indice ${indice}`;
  if (typeof compte !== "object" || compte === null) {
    throw new TypeError(`${debut} n'est pas un objet (reçu : ${String(compte)})`);
  }
  const { id, pseudo } = compte as { id: unknown; pseudo: unknown };
  if (typeof id !== "number") {
    throw new TypeError(`${debut} a un id qui n'est pas un nombre (reçu : ${String(id)})`);
  }
  if (!Number.isSafeInteger(id) || id < 0) {
    throw new RangeError(`${debut} a un id qui n'est pas un entier d'au moins 0 (reçu : ${id})`);
  }
  if (typeof pseudo !== "string") {
    throw new TypeError(`${debut} a un pseudo qui n'est pas une chaîne (reçu : ${String(pseudo)})`);
  }
  if (!FORME_PSEUDO.test(pseudo)) {
    throw new RangeError(
      `${debut} a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "${pseudo}")`,
    );
  }
}

/**
 * Fabrique de l'approche A : reçoit tous les comptes une fois, hors du tour,
 * et rend l'objet qui cherche une saisie (voir CreerChercheurDePseudo dans le
 * contrat).
 *
 * Elle vérifie les comptes une seule fois, dans l'ordre des indices, puis range
 * chaque compte dans trois tableaux parallèles : l'identifiant, le pseudo
 * d'origine (pour la réponse) et le pseudo en minuscules (pour la distance et
 * le départage). Ainsi la recherche ne remet aucun pseudo en minuscules : elle
 * ne fait que calculer des distances. Le tableau reçu n'est jamais modifié.
 *
 * @param comptes tous les comptes inscrits
 * @returns le chercheur de pseudo
 * @throws TypeError si `comptes` n'est pas un tableau ou si un compte a un champ
 *   du mauvais type ; RangeError si un id ou un pseudo n'est pas permis
 *
 * Complexité : O(N) pour N comptes (chaque pseudo fait au plus 16 caractères).
 */
export function creerChercheurLevenshtein(comptes: readonly Compte[]): ChercheurDePseudo {
  if (!Array.isArray(comptes)) {
    throw new TypeError("Brique 1 : les comptes doivent être un tableau");
  }

  const ids: number[] = [];
  const pseudos: string[] = [];
  const minuscules: string[] = [];
  for (let i = 0; i < comptes.length; i++) {
    verifierCompte(comptes[i], i);
    ids.push(comptes[i].id);
    pseudos.push(comptes[i].pseudo);
    minuscules.push(comptes[i].pseudo.toLowerCase());
  }

  /**
   * Dit si le compte d'indice `i`, à distance `di`, passe avant le compte
   * d'indice `k`, à distance `dk`, dans l'ordre du contrat : distance
   * croissante, puis pseudo en minuscules (ordre de <), puis id croissant.
   *
   * Complexité : O(1) (comparer deux pseudos d'au plus 16 caractères).
   */
  function passeAvant(di: number, i: number, dk: number, k: number): boolean {
    if (di !== dk) {
      return di < dk;
    }
    if (minuscules[i] !== minuscules[k]) {
      return minuscules[i] < minuscules[k];
    }
    return ids[i] < ids[k];
  }

  /**
   * Cherche la saisie contre tous les pseudos et rend les 10 plus proches
   * (voir ChercheurDePseudo dans le contrat).
   *
   * Les meilleurs se gardent dans deux petits tableaux triés (indices et
   * distances) d'au plus MAX_PROPOSITIONS cases : un compte qui passe avant le
   * dernier y entre à sa place par décalage, le dernier tombe si la liste est
   * pleine. On évite ainsi de trier les 50 000 comptes pour n'en garder que 10.
   *
   * @param saisie le texte tapé par le joueur
   * @returns au plus 10 propositions { id, pseudo, distance }, dans l'ordre du contrat
   * @throws TypeError si la saisie n'est pas une chaîne ; RangeError si elle
   *   dépasse 32 caractères
   *
   * Complexité : O(N × L²) pour N comptes et des mots d'au plus L caractères
   * (une distance par compte ; garder les 10 meilleurs ne coûte que O(N × 10)).
   * À la petite échelle, N = 50 000 : une saisie et un pseudo d'une dizaine de
   * lettres font environ 10 × 10 = 100 cases par distance, soit environ
   * 5 millions de cases par recherche (jusqu'à 32 × 16 × 50 000 ≈ 25 millions
   * pour une saisie de 32 caractères). C'est pourquoi la fiche de cadrage
   * prédit que cette approche dépasse 5 ms dès la petite échelle.
   */
  function chercher(saisie: string): Proposition[] {
    if (typeof saisie !== "string") {
      throw new TypeError("Brique 1 : la saisie doit être une chaîne");
    }
    if (saisie.length > LONGUEUR_MAX_SAISIE) {
      throw new RangeError(`Brique 1 : la saisie dépasse ${LONGUEUR_MAX_SAISIE} caractères`);
    }
    if (saisie.length === 0) {
      return [];
    }

    const saisieMinuscule = saisie.toLowerCase();
    const meilleursIndices: number[] = [];
    const meilleuresDistances: number[] = [];

    for (let i = 0; i < minuscules.length; i++) {
      const distance = distanceLevenshtein(saisieMinuscule, minuscules[i]);

      // Liste pleine et compte qui ne bat pas le dernier : il n'entre pas.
      const nombre = meilleursIndices.length;
      if (
        nombre === MAX_PROPOSITIONS &&
        !passeAvant(distance, i, meilleuresDistances[nombre - 1], meilleursIndices[nombre - 1])
      ) {
        continue;
      }

      // On cherche sa place depuis la fin, en décalant d'un cran vers la droite
      // ceux qu'il doit précéder ; le dernier sort si la liste était pleine.
      let place = nombre === MAX_PROPOSITIONS ? nombre - 1 : nombre;
      while (
        place > 0 &&
        passeAvant(distance, i, meilleuresDistances[place - 1], meilleursIndices[place - 1])
      ) {
        meilleursIndices[place] = meilleursIndices[place - 1];
        meilleuresDistances[place] = meilleuresDistances[place - 1];
        place--;
      }
      meilleursIndices[place] = i;
      meilleuresDistances[place] = distance;
    }

    const propositions: Proposition[] = [];
    for (let rang = 0; rang < meilleursIndices.length; rang++) {
      const indice = meilleursIndices[rang];
      propositions.push({
        id: ids[indice],
        pseudo: pseudos[indice],
        distance: meilleuresDistances[rang],
      });
    }
    return propositions;
  }

  return { chercher };
}

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-3/src/brique1-recherche/levenshtein.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3/src/brique1-recherche/index.ts`

```
// Brique 1 : retrouver un joueur par son pseudo. Responsable : Louis Scarfone.
//
// Ce fichier choisit l'approche branchée dans le serveur, sous le nom que le
// contrat attend. Aujourd'hui : l'approche A, la distance de Levenshtein en
// force brute (levenshtein.ts). L'index de trigrammes et pg_trgm viendront dans
// leurs propres fichiers ; changer d'approche, c'est changer la ligne ci-dessous.

import type { CreerChercheurDePseudo } from "../contrat.ts";
import { creerChercheurLevenshtein } from "./levenshtein.ts";

/**
 * Fabrique de la brique 1 : reçoit les comptes une fois et rend l'objet qui
 * cherche une saisie. Voir CreerChercheurDePseudo dans le contrat.
 */
export const creerChercheurDePseudo: CreerChercheurDePseudo = creerChercheurLevenshtein;

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-3/src/brique1-recherche/index.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && npm run verifier 2>&1 | tail -70
```

Résultat :

```
> nuit-blanche-studio@1.0.0 verifier
> npm run lint && npm run types && npm test


> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 21 files in 30ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

src/brique1-recherche/levenshtein.ts(61,28): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(62,23): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(63,21): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(73,3): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.
src/brique1-recherche/levenshtein.ts(153,14): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(153,30): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(155,12): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(155,21): error TS2532: Object is possibly 'undefined'.
src/brique1-recherche/levenshtein.ts(196,61): error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
  Type 'undefined' is not assignable to type 'string'.
src/brique1-recherche/levenshtein.ts(202,34): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.
src/brique1-recherche/levenshtein.ts(212,33): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.
src/brique1-recherche/levenshtein.ts(214,9): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.
src/brique1-recherche/levenshtein.ts(215,9): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.
src/brique1-recherche/levenshtein.ts(226,17): error TS2538: Type 'undefined' cannot be used as an index type.
src/brique1-recherche/levenshtein.ts(227,25): error TS2538: Type 'undefined' cannot be used as an index type.
src/brique1-recherche/levenshtein.ts(228,9): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && cat biome.json | head -60; grep -rn -E "\] as number|\]!|\?\? 0" src bench | head
```

Résultat :

```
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
      "preset": "recommended"
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "double",
      "semicolons": "always"
    }
  },
  "assist": {
    "enabled": true,
    "actions": {
      "source": {
        "organizeImports": "on"
      }
    }
  }
}
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && cat tsconfig.json; printf 'export function f(t: number[]): number {\n  return t[0]!;\n}\n' > src/brique1-recherche/essai.ts && npx biome check src/brique1-recherche/essai.ts; rm src/brique1-recherche/essai.ts
```

Résultat :

```
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "skipLibCheck": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts", "bench/**/*.ts", "tests/**/*.ts"]
}
src/brique1-recherche/essai.ts:2:10 lint/style/noNonNullAssertion ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ! Forbidden non-null assertion.
  
    1 │ export function f(t: number[]): number {
  > 2 │   return t[0]!;
      │          ^^^^^
    3 │ }
    4 │ 
  
  i A non-null assertion tells TypeScript to ignore a possible null or undefined value. If the value is missing at runtime, the code fails with an error that the compiler could not catch.
  
  i Check that the value is defined before using it, for example with an if statement or optional chaining, instead of asserting it.
  

Checked 1 file in 4ms. No fixes applied.
Found 1 warning.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && python3 - <<'EOF'
p='src/brique1-recherche/levenshtein.ts'
s=open(p,encoding='utf-8').read()
old=s[s.index('  for (let i = 1; i <= longueurA; i++) {'):s.index('/**\n * Vérifie un compte')]
new='''  for (let i = 1; i <= longueurA; i++) {
    const lettreA = a.charCodeAt(i - 1);
    // Les trois voisines de la case (i, j) : en haut (i - 1, j), à gauche
    // (i, j - 1) et en diagonale (i - 1, j - 1). On garde la gauche et la
    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
    // Les indices restent entre 0 et longueurB, ce que TypeScript ne sait pas
    // prouver : d'où le « as number ».
    let diagonale = rangeePrecedente[0] as number;
    let gauche = i; // colonne 0 : passer des i premières lettres de a au mot vide coûte i retraits
    rangeeCourante[0] = gauche;
    for (let j = 1; j <= longueurB; j++) {
      const haut = rangeePrecedente[j] as number;
      const remplacement = diagonale + (lettreA === b.charCodeAt(j - 1) ? 0 : 1);
      const valeur = Math.min(remplacement, haut + 1, gauche + 1); // remplacer, retirer, ajouter
      rangeeCourante[j] = valeur;
      gauche = valeur;
      diagonale = haut;
    }
    // La rangée courante devient la précédente ; l'ancienne précédente sera
    // réécrite en entier à la lettre suivante.
    const echange = rangeePrecedente;
    rangeePrecedente = rangeeCourante;
    rangeeCourante = echange;
  }

  return rangeePrecedente[longueurB] as number;
}

'''
s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
EOF
grep -n "export function creerChercheurLevenshtein" src/brique1-recherche/levenshtein.ts; wc -l src/brique1-recherche/levenshtein.ts
```

Résultat :

```
134:export function creerChercheurLevenshtein(comptes: readonly Compte[]): ChercheurDePseudo {
     243 src/brique1-recherche/levenshtein.ts
```

### Réponse de l'agent (14:53:49 UTC)

Now I rewrite the factory part with entries and guarded comparisons.

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3/src/brique1-recherche/levenshtein.ts`

Résultat :

```
80	
81	  return rangeePrecedente[longueurB] as number;
82	}
83	
84	/**
85	 * Vérifie un compte reçu par la fabrique et lève l'erreur du contrat s'il est
86	 * mal formé. Les champs se vérifient dans l'ordre (l'objet, puis l'id, puis le
87	 * pseudo), pour que la première faute donne l'erreur.
88	 *
89	 * @param compte la valeur trouvée dans le tableau des comptes
90	 * @param indice sa position dans le tableau, citée dans le message
91	 *
92	 * Complexité : O(1) (un pseudo fait au plus 16 caractères).
93	 */
94	function verifierCompte(compte: unknown, indice: number): void {
95	  const debut = `Brique 1 : le compte d'indice ${indice}`;
96	  if (typeof compte !== "object" || compte === null) {
97	    throw new TypeError(`${debut} n'est pas un objet (reçu : ${String(compte)})`);
98	  }
99	  const { id, pseudo } = compte as { id: unknown; pseudo: unknown };
100	  if (typeof id !== "number") {
101	    throw new TypeError(`${debut} a un id qui n'est pas un nombre (reçu : ${String(id)})`);
102	  }
103	  if (!Number.isSafeInteger(id) || id < 0) {
104	    throw new RangeError(`${debut} a un id qui n'est pas un entier d'au moins 0 (reçu : ${id})`);
105	  }
106	  if (typeof pseudo !== "string") {
107	    throw new TypeError(`${debut} a un pseudo qui n'est pas une chaîne (reçu : ${String(pseudo)})`);
108	  }
109	  if (!FORME_PSEUDO.test(pseudo)) {
110	    throw new RangeError(
111	      `${debut} a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "${pseudo}")`,
112	    );
113	  }
114	}
115	
116	/**
117	 * Fabrique de l'approche A : reçoit tous les comptes une fois, hors du tour,
118	 * et rend l'objet qui cherche une saisie (voir CreerChercheurDePseudo dans le
119	 * contrat).
120	 *
121	 * Elle vérifie les comptes une seule fois, dans l'ordre des indices, puis range
122	 * chaque compte dans trois tableaux parallèles : l'identifiant, le pseudo
123	 * d'origine (pour la réponse) et le pseudo en minuscules (pour la distance et
124	 * le départage). Ainsi la recherche ne remet aucun pseudo en minuscules : elle
125	 * ne fait que calculer des distances. Le tableau reçu n'est jamais modifié.
126	 *
127	 * @param comptes tous les comptes inscrits
128	 * @returns le chercheur de pseudo
129	 * @throws TypeError si `comptes` n'est pas un tableau ou si un compte a un champ
130	 *   du mauvais type ; RangeError si un id ou un pseudo n'est pas permis
131	 *
132	 * Complexité : O(N) pour N comptes (chaque pseudo fait au plus 16 caractères).
133	 */
134	export function creerChercheurLevenshtein(comptes: readonly Compte[]): ChercheurDePseudo {
135	  if (!Array.isArray(comptes)) {
136	    throw new TypeError("Brique 1 : les comptes doivent être un tableau");
137	  }
138	
139	  const ids: number[] = [];
140	  const pseudos: string[] = [];
141	  const minuscules: string[] = [];
142	  for (let i = 0; i < comptes.length; i++) {
143	    verifierCompte(comptes[i], i);
144	    ids.push(comptes[i].id);
145	    pseudos.push(comp
[… 4181 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && python3 - <<'EOF'
p='src/brique1-recherche/levenshtein.ts'
s=open(p,encoding='utf-8').read()
s=s.replace('function verifierCompte(compte: unknown, indice: number): void {','function verifierCompte(compte: unknown, indice: number): asserts compte is Compte {')
s=s.replace(''' * @param indice sa position dans le tableau, citée dans le message
 *''',''' * @param indice sa position dans le tableau, citée dans le message
 * @throws TypeError ou RangeError, avec un message qui commence par
 *   « Brique 1 : le compte d'indice <indice> »
 *''')
start=s.index('/**\n * Fabrique de l\'approche A')
new='''/** Un compte tel que le chercheur le range : son pseudo en minuscules est calculé une fois. */
interface Entree {
  id: number;
  /** Le pseudo d'origine, rendu dans la proposition. */
  pseudo: string;
  /** Le pseudo en minuscules, comparé à la saisie et utilisé pour départager. */
  minuscule: string;
}

/** Un compte retenu parmi les meilleurs pendant une recherche, avec sa distance. */
interface Candidat {
  entree: Entree;
  distance: number;
}

/**
 * Dit si le compte `a`, à distance `distanceA`, passe avant le compte `b`, à
 * distance `distanceB`, dans l'ordre du contrat : distance croissante, puis
 * pseudo en minuscules (ordre de <, jamais localeCompare), puis id croissant.
 *
 * Complexité : O(1) (comparer deux pseudos d'au plus 16 caractères).
 */
function passeAvant(distanceA: number, a: Entree, distanceB: number, b: Entree): boolean {
  if (distanceA !== distanceB) {
    return distanceA < distanceB;
  }
  if (a.minuscule !== b.minuscule) {
    return a.minuscule < b.minuscule;
  }
  return a.id < b.id;
}

/**
 * Fabrique de l'approche A : reçoit tous les comptes une fois, hors du tour,
 * et rend l'objet qui cherche une saisie (voir CreerChercheurDePseudo dans le
 * contrat).
 *
 * Elle vérifie les comptes une seule fois, dans l'ordre des indices (la
 * première faute trouvée donne l'erreur), puis range chaque compte avec son
 * pseudo déjà en minuscules : la recherche n'a plus qu'à calculer des
 * distances. Le tableau reçu n'est jamais modifié : on en fait une copie.
 *
 * @param comptes tous les comptes inscrits
 * @returns le chercheur de pseudo
 * @throws TypeError si `comptes` n'est pas un tableau ou si un compte a un champ
 *   du mauvais type ; RangeError si un id ou un pseudo n'est pas permis
 *
 * Complexité : O(N) pour N comptes (chaque pseudo fait au plus 16 caractères).
 */
export function creerChercheurLevenshtein(comptes: readonly Compte[]): ChercheurDePseudo {
  if (!Array.isArray(comptes)) {
    throw new TypeError("Brique 1 : les comptes doivent être un tableau");
  }

  const entrees: Entree[] = [];
  for (let i = 0; i < comptes.length; i++) {
    const compte: unknown = comptes[i];
    verifierCompte(compte, i);
    entrees.push({ id: compte.id, pseudo: compte.pseudo, minuscule: compte.pseudo.toLowerCase() });
  }

  /**
   * Cherche la saisie contre tous les pseudos et rend les 10 plus proches
   * (voir ChercheurDePseudo dans le contrat).
   *
   * Les meilleurs se gardent dans un petit tableau trié d'au plus
   * MAX_PROPOSITIONS cases. Un compte qui ne passe pas avant le dernier d'une
   * liste pleine n'y entre pas ; sinon on l'ajoute à la fin, on le fait remonter
   * à sa place, et le dernier sort si la liste déborde. On évite ainsi de trier
   * les 50 000 comptes pour n'en garder que 10.
   *
   * @param saisie le texte tapé par le joueur
   * @returns au plus 10 propositions { id, pseudo, distance }, dans l'ordre du
   *   contrat ; aucune pour une saisie vide
   * @throws TypeError si la saisie n'est pas une chaîne ; RangeError si elle
   *   dépasse 32 caractères
   *
   * Complexité : O(N × L²) pour N comptes et des mots d'au plus L caractères
   * (une distance par compte ; garder les 10 meilleurs ne coûte que O(N × 10)).
   * À la petite échelle, N = 50 000 : une saisie et un pseudo d'une dizaine de
   * lettres font environ 10 × 10 = 100 cases par distance, soit environ
   * 5 millions de cases par recherche (jusqu'à 32 × 16 × 50 000, environ
   * 25 millions, pour une saisie de 32 caractères). C'est pourquoi la fiche de
   * cadrage prédit que cette approche dépasse 5 ms dès la petite échelle.
   */
  function chercher(saisie: string): Proposition[] {
    if (typeof saisie !== "string") {
      throw new TypeError("Brique 1 : la saisie doit être une chaîne");
    }
    if (saisie.length > LONGUEUR_MAX_SAISIE) {
      throw new RangeError(`Brique 1 : la saisie dépasse ${LONGUEUR_MAX_SAISIE} caractères`);
    }
    if (saisie.length === 0) {
      return [];
    }

    const saisieMinuscule = saisie.toLowerCase();
    const meilleurs: Candidat[] = [];

    for (const entree of entrees) {
      const distance = distanceLevenshtein(saisieMinuscule, entree.minuscule);

      // Liste pleine et compte qui ne bat pas le dernier : il n'entre pas
      // (tant que la liste n'est pas pleine, cette case est vide).
      const dernier = meilleurs[MAX_PROPOSITIONS - 1];
      if (dernier !== undefined && !passeAvant(distance, entree, dernier.distance, dernier.entree)) {
        continue;
      }

      // On l'ajoute à la fin, puis on décale d'un cran vers la droite chaque
      // voisin qu'il doit précéder, jusqu'à trouver sa place.
      const candidat: Candidat = { entree, distance };
      meilleurs.push(candidat);
      let place = meilleurs.length - 1;
      while (place > 0) {
        const voisin = meilleurs[place - 1];
        if (voisin === undefined || !passeAvant(distance, entree, voisin.distance, voisin.entree)) {
          break;
        }
        meilleurs[place] = voisin;
        place--;
      }
      meilleurs[place] = candidat;

      // Onze cases : le dernier sort.
      if (meilleurs.length > MAX_PROPOSITIONS) {
        meilleurs.pop();
      }
    }

    // De simples objets avec exactement les champs du contrat.
    return meilleurs.map((candidat) => ({
      id: candidat.entree.id,
      pseudo: candidat.entree.pseudo,
      distance: candidat.distance,
    }));
  }

  return { chercher };
}
'''
s=s[:start]+new
open(p,'w',encoding='utf-8').write(s)
EOF
npm run format >/dev/null 2>&1; npm run verifier 2>&1 | grep -v "^# Subtest\|^ *✔" | tail -60
```

Résultat :

```
Checked 21 files in 7ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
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
▶ brique 1, instance de référence (15 comptes, 6 saisies)
▶ brique 1, cas limites
▶ brique 1, comptes mal formés
▶ la détection elle-même
▶ le dépôt
ℹ tests 63
ℹ suites 13
ℹ pass 63
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 110.026667
ℹ start of coverage report
ℹ ---------------------------------------------------------------------
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ ---------------------------------------------------------------------
ℹ bench                |        |          |         | 
ℹ  generateur          |        |          |         | 
ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
ℹ   brique1.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique2.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique3.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique4.ts         | 100.00 |   100.00 |  100.00 | 
ℹ  harness.ts          | 100.00 |   100.00 |  100.00 | 
ℹ src                  |        |          |         | 
ℹ  a-implementer.ts    | 100.00 |   100.00 |  100.00 | 
ℹ  brique1-recherche   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   levenshtein.ts     | 100.00 |   100.00 |  100.00 | 
ℹ  brique2-minuteries  |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique3-chemins     |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  serveur             |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ ---------------------------------------------------------------------
ℹ all files            | 100.00 |   100.00 |  100.00 | 
ℹ ---------------------------------------------------------------------
ℹ end of coverage report
[This command modified 1 file you've previously read: ../issue-3/src/brique1-recherche/levenshtein.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git status --short && S=<tmp-session>/scratchpad && cat > $S/essai-b1.ts <<EOF
import { creerChercheurDePseudo } from "$PWD/src/brique1-recherche/index.ts";
import { creerAlea } from "$PWD/bench/generateur/alea.ts";
const a = creerAlea(2026, "essai") as any;
const L = "abAB_1";
function naive(x: string, y: string): number { const t: number[][] = []; for (let i=0;i<=x.length;i++){t.push([]);for(let j=0;j<=y.length;j++){t[i]![j]= i===0?j: j===0?i: Math.min(t[i-1]![j]!+1,t[i]![j-1]!+1,t[i-1]![j-1]!+(x[i-1]===y[j-1]?0:1));}} return t[x.length]![y.length]!; }
const r = () => { const m = Object.keys(a).find(k=>/entier/i.test(k)); return m; };
let erreurs = 0;
for (let essai = 0; essai < 300; essai++) {
  const n = essai % 30; const comptes = [];
  for (let i = 0; i < n; i++) { let p=""; const len = 3 + ((essai*7+i*13)%5); for (let k=0;k<len;k++) p += L[(essai*31+i*17+k*11+(i*k))%L.length]; comptes.push({ id: (i*37)%101, pseudo: p }); }
  const saisie = "aB_".slice(0, 1 + essai%3) + "bA".repeat(essai%4);
  const s = saisie.toLowerCase();
  const attendu = comptes.map(c=>({id:c.id,pseudo:c.pseudo,distance:naive(s,c.pseudo.toLowerCase())})).sort((x,y)=> x.distance-y.distance || (x.pseudo.toLowerCase()<y.pseudo.toLowerCase()?-1:x.pseudo.toLowerCase()>y.pseudo.toLowerCase()?1:0) || x.id-y.id).slice(0,10);
  if (JSON.stringify(creerChercheurDePseudo(comptes).chercher(saisie)) !== JSON.stringify(attendu)) erreurs++;
}
console.log("erreurs", erreurs, r());
EOF
npx tsx $S/essai-b1.ts
```

Résultat :

```
 M src/brique1-recherche/index.ts
?? src/brique1-recherche/levenshtein.ts
erreurs 0 entier
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git add src/brique1-recherche/index.ts src/brique1-recherche/levenshtein.ts && git commit -q -F - <<'EOF'
feat(brique1): Levenshtein en force brute

Approche A de la fiche de cadrage : la saisie en minuscules est comparée
à chaque pseudo avec la distance de Levenshtein (deux rangées réutilisées),
et les 10 plus proches sont gardés dans l'ordre du contrat.

Closes #3

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/3-brique1-recherche 2>&1 | tail -3 && git log --oneline -4
```

Résultat :

```
To https://github.com/RaptorZ99/nuit-blanche-studio.git
   85a05ba..af5cdcc  feat/3-brique1-recherche -> feat/3-brique1-recherche
branch 'feat/3-brique1-recherche' set up to track 'origin/feat/3-brique1-recherche'.
af5cdcc feat(brique1): Levenshtein en force brute
75a05cb Merge commit '5f1a713' into feat/3-brique1-recherche
85a05ba test(brique1): instance de référence et cas limites
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

### Réponse de l'agent (14:54:59 UTC)

L'approche A de la brique 1 (Levenshtein en force brute) est écrite, `npm run verifier` passe, et le commit est poussé sur `feat/3-brique1-recherche`.

## 1. Commits et fichiers

```
af5cdcc feat(brique1): Levenshtein en force brute      (pied : Closes #3)
75a05cb Merge commit '5f1a713' into feat/3-brique1-recherche
85a05ba test(brique1): instance de référence et cas limites
```

Le merge `75a05cb` était déjà sur la branche à mon arrivée, pas encore poussé. Il est parti avec mon push.

Fichiers touchés, rien d'autre :
- `src/brique1-recherche/levenshtein.ts` (nouveau)
- `src/brique1-recherche/index.ts`

## 2. Tests

`npm run verifier` : lint et types sans erreur, 63 tests sur 63 réussis, couverture à 100 % (lignes, branches, fonctions), y compris sur `levenshtein.ts`. Le test `tests/brique1.test.ts` n'a pas été modifié.

J'ai aussi fait un essai jetable hors du dépôt : 300 cas comparés à une version naïve (toute la table, puis un tri complet). Aucune différence.

## 3. Les fonctions, en français simple

- **`distanceLevenshtein(a, b)`** compte le nombre minimal de lettres à ajouter, retirer ou remplacer pour passer d'un mot à l'autre, chaque opération coûtant 1. Deux lettres inversées coûtent donc 2, et une décoration oubliée coûte toutes ses lettres.
  - Elle n'utilise que deux rangées de la table, créées une seule fois pour tout le fichier et échangées à chaque lettre.
  - Pour chaque case, elle garde les voisines « gauche » et « diagonale » dans des variables et ne lit que celle « du haut ».
  - Complexité : O(a × b) en temps, O(b) en mémoire.
  - Cas limites : un mot vide donne la longueur de l'autre. Les deux mots doivent faire au plus 32 caractères, ce que les vérifications à l'entrée garantissent.
- **`verifierCompte(compte, i)`** vérifie un compte dans l'ordre : est-ce un objet, puis l'id (un nombre, puis un entier d'au moins 0), puis le pseudo (une chaîne, puis la forme `FORME_PSEUDO`). Une erreur de type donne une `TypeError`, une valeur interdite une `RangeError`. Le message commence par « Brique 1 : le compte d'indice i » et cite la valeur reçue. Complexité : O(1).
- **`passeAvant(...)`** dit si un compte passe avant un autre dans l'ordre du contrat : distance, puis pseudo en minuscules comparé avec `<`, puis id. Complexité : O(1).
- **`creerChercheurLevenshtein(comptes)`** vérifie que `comptes` est un tableau, puis chaque compte dans l'ordre des indices : la première faute trouvée donne l'erreur. Elle range ensuite une copie de chaque compte avec son pseudo déjà en minuscules, sans toucher au tableau reçu. Complexité : O(N).
- **`chercher(saisie)`** fait les vérifications dans cet ordre :
  - la saisie n'est pas une chaîne : `TypeError` ;
  - elle dépasse 32 caractères : `RangeError` ;
  - elle est vide : `[]`.

  Ensuite, elle met la saisie en minuscules et calcule la distance à chaque pseudo, sans exception. Elle garde les 10 meilleurs dans un petit tableau trié : on ajoute à la fin, on fait remonter le compte à sa place, et le dernier sort s'il y en a 11. Elle rend de simples objets `{ id, pseudo, distance }`.
  - Complexité : O(N × L²).
  - Pour 50 000 comptes, une saisie et un pseudo d'une dizaine de lettres font environ 100 cases par distance, soit environ 5 millions de cases par recherche. Avec une saisie de 32 caractères contre des pseudos de 16, on monte à environ 25 millions. Ce chiffre est écrit dans le commentaire, avec le renvoi à la prédiction de la fiche (plus de 5 ms dès la petite échelle).
- **`index.ts`** branche `creerChercheurLevenshtein` sous le nom `creerChercheurDePseudo` attendu par le contrat. Changer d'approche plus tard, ce sera changer cette seule ligne.

## 4. Choix au-delà de la consigne et doutes

- Le projet active l'option TypeScript `noUncheckedIndexedAccess`, et Biome refuse la forme `t[i]!`. Il reste donc deux `as number` dans la distance, expliqués en commentaire, et une garde `voisin === undefined` dans la boucle qui fait remonter un compte.
- La fabrique range les comptes dans une liste d'objets `{ id, pseudo, minuscule }`, et non dans trois tableaux séparés. C'est le même principe (minuscules calculées une fois), mais plus simple à typer.
- Les deux rangées sont communes à tout le fichier, pour ne pas créer 100 000 petits tableaux par recherche. Elles mesurent 33 cases, ce qui suffit puisque la saisie fait au plus 32 caractères.
- La règle « pas de borne d'arrêt » est respectée. Le seul raccourci saute l'insertion dans les 10 meilleurs, jamais un calcul de distance.
- Le message de commit ne porte que la ligne `Co-Authored-By`, sans ligne `Claude-Session`, comme le demandent les règles communes.
- Aucun écart au cadrage, aucun doute sur le test.

## 5. Proposition de ligne pour `JOURNAL_IA.md`

> 2026-12-02, brique 1, agent de code (Opus 5.5) : demandé l'approche A (Levenshtein en force brute, deux rangées, 10 meilleurs dans l'ordre du contrat) ; gardé la distance avec les voisines haut, gauche et diagonale, et le petit tableau trié de 10 places au lieu d'un tri des 50 000 comptes ; rejeté les accès `t[i]!` (refusés par Biome) et toute borne d'arrêt ou filtre par longueur (hors cadrage) ; erreur trouvée : la première version ne passait pas `tsc` à cause de `noUncheckedIndexedAccess`, corrigée en restructurant le code plutôt qu'en masquant les erreurs.

## Message reçu (15:35:38 UTC)

The coordinator sent a message while you were working:
Nouvelle issue pour toi, trouvée par la revue finale : l'issue #24 (`gh issue view 24 -R RaptorZ99/nuit-blanche-studio`). L'agent de tests a écrit six tests rouges, à toi de les faire passer sans les modifier. Vise 5 minutes.

Ton worktree a changé de branche : il est sur `fix/24-brique1-distance-longue`, qui part de `main` (`git pull` : commit de tests `cb90950`). Ton code de la brique 1 y est fusionné tel que tu l'as laissé.

Dans `src/brique1-recherche/levenshtein.ts` :
1. **`distanceLevenshtein` est juste pour deux mots de n'importe quelle longueur**, et rend toujours un entier, jamais `undefined`. Aujourd'hui, les deux rangées ont une taille fixe et l'écriture hors d'un tableau typé est ignorée en silence. Garde l'idée des deux rangées réutilisées (pas d'allocation par appel dans le cas courant) : agrandis-les seulement quand le second mot est plus long que ce qu'elles peuvent tenir, et dis en commentaire pourquoi (un tableau typé ne grandit pas tout seul et ignore une écriture hors bornes). Corrige la phrase du commentaire qui bornait les deux mots. La recherche, elle, ne change pas : le chemin chaud (une saisie contre 50 000 pseudos de 16 caractères au plus) ne doit pas payer ce correctif.
2. **Chaque champ d'un compte est lu une seule fois** : la fabrique lit `id` et `pseudo` dans des variables locales, les vérifie, et range ces mêmes valeurs. Un compte dont un champ change entre deux lectures ne peut plus faire planter la fabrique ni faire entrer une valeur jamais vérifiée.
3. Le contrat a retiré l'option TypeScript `noUncheckedIndexedAccess` : retire de ce fichier les conversions `as number` et la garde `=== undefined` que tu avais écrites seulement pour elle, si elles ne protègent rien.

`npm run verifier` doit passer. Commit `fix(brique1): distance juste sur des mots longs, champs lus une seule fois` avec `Closes #24` en pied de message, identité par défaut du dépôt, même ligne `Co-Authored-By` qu'avant, puis push. Rends-moi le `git log --oneline -3`, la sortie verte, la couverture de `levenshtein.ts`, et un mot sur le coût du correctif dans le chemin chaud.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git status --short --branch && git pull -q 2>&1 | tail -2; git log --oneline -3 && gh issue view 24 -R RaptorZ99/nuit-blanche-studio | sed -n '/Contexte/,$p' | head -50 && git show --stat HEAD | head -20
```

Résultat :

```
## fix/24-brique1-distance-longue...origin/fix/24-brique1-distance-longue
cb90950 test(brique1): distance sur des mots longs, champ lu une seule fois
af7a514 Fusion de la PR #22 : générateur des briques 1 et 2, comptes, recherches, minuteries (#7)
09aec18 Merge branch 'main' into feat/7-generateur-comptes-minuteries
commit cb90950bd4202018424d29c07744bdadc32dd2bc
Author: RaptorZ99 <[adresse masquée]>
Date:   Wed Dec 2 16:35:05 2026 +0100

    test(brique1): distance sur des mots longs, champ lu une seule fois
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

 tests/brique1.test.ts | 111 ++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 111 insertions(+)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git show HEAD -- tests/brique1.test.ts | sed -n '1,160p' | grep '^+' ; grep -n noUnchecked tsconfig.json
```

Résultat :

```
+++ b/tests/brique1.test.ts
+import { distanceLevenshtein } from "../src/brique1-recherche/levenshtein.ts";
+
+// =============================================================================
+// La distance sur des mots longs, et les champs lus une seule fois (issue #24)
+// =============================================================================
+
+describe("brique 1, distanceLevenshtein sur des mots de n'importe quelle longueur", () => {
+  /**
+   * Vérifie que la distance de `a` à `b` vaut `attendue`, que c'est bien un
+   * entier (jamais undefined), et qu'elle est la même dans les deux sens : on
+   * passe de `a` à `b` en défaisant à l'envers les opérations qui mènent de
+   * `b` à `a` (un ajout devient un retrait, un remplacement reste un
+   * remplacement), donc la distance est symétrique.
+   */
+  function verifierDistance(a: string, b: string, attendue: number): void {
+    const aller = distanceLevenshtein(a, b);
+    const retour = distanceLevenshtein(b, a);
+    assert.ok(Number.isInteger(aller), `distance de ${a.length} à ${b.length} lettres : ${aller}`);
+    assert.ok(
+      Number.isInteger(retour),
+      `distance de ${b.length} à ${a.length} lettres : ${retour}`,
+    );
+    assert.equal(aller, attendue);
+    assert.equal(retour, attendue);
+  }
+
+  // « a » contre 40 « x » : on remplace le a par un x, puis on ajoute les 39
+  // autres x : 40 opérations. Les longueurs diffèrent de 39 et le a n'est pas
+  // un x, donc on ne peut pas faire mieux : distance 40. C'est l'exemple de
+  // l'issue : le second mot dépasse 32 caractères.
+  test("« a » contre 40 « x » vaut 40, dans un sens comme dans l'autre", () => {
+    assert.equal(distanceLevenshtein("a", "x".repeat(40)), 40);
+    assert.equal(distanceLevenshtein("x".repeat(40), "a"), 40);
+  });
+
+  // 49 « a » puis un « b », contre 50 « a » : même longueur, une seule place
+  // différente (la dernière) : un remplacement, b -> a. Distance 1.
+  test("deux mots de 50 caractères qui diffèrent d'une lettre valent 1", () => {
+    verifierDistance(`${"a".repeat(49)}b`, "a".repeat(50), 1);
+  });
+
+  // Le mot vide contre 100 « z » : 100 ajouts, et il en faut au moins 100
+  // puisque les longueurs diffèrent de 100. Distance 100.
+  test("le mot vide contre un mot de 100 caractères vaut 100", () => {
+    verifierDistance("", "z".repeat(100), 100);
+  });
+
+  // Trois couples de longueurs très différentes, calculés à la main :
+  // - « brumelame » (9) contre « brumelame » suivi de 31 tirets bas (40) :
+  //   on garde les 9 lettres et on ajoute les 31 tirets bas ; les longueurs
+  //   diffèrent de 31 : distance 31.
+  // - « abc » (3) contre « abc » répété 20 fois (60) : on garde le premier
+  //   « abc » et on ajoute les 57 autres lettres ; les longueurs diffèrent de
+  //   57 : distance 57.
+  // - « xyz » (3) contre 64 « a » : aucune lettre commune, on remplace x, y, z
+  //   par trois a et on ajoute les 61 autres ; chacune des 64 lettres du long
+  //   
[… 2660 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && grep -n "" src/brique1-recherche/levenshtein.ts | sed -n '18,120p;150,170p;200,230p'
```

Résultat :

```
18:
19:// Les deux rangées de la table de Levenshtein, allouées une seule fois pour tout
20:// le module et réutilisées à chaque distance : 50 000 distances par recherche
21:// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
22:// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
23:// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
24:let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
25:let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
26:
27:/**
28: * Distance de Levenshtein entre deux mots : le nombre minimal de lettres à
29: * ajouter, retirer ou remplacer pour passer de `a` à `b`. Chaque opération
30: * coûte 1 ; deux lettres inversées coûtent donc 2 (deux remplacements), et une
31: * décoration oubliée coûte toutes ses lettres.
32: *
33: * La table complète aurait (a.length + 1) × (b.length + 1) cases, mais la case
34: * (i, j) ne dépend que de la rangée i - 1 et de la case (i, j - 1) : deux
35: * rangées suffisent, et on les échange à chaque lettre de `a`.
36: *
37: * Les lettres se comparent telles quelles : c'est à l'appelant de mettre les
38: * deux mots en minuscules.
39: *
40: * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
41: * @param b le second mot, au plus LONGUEUR_MAX_SAISIE caractères
42: * @returns la distance, entier de 0 à max(a.length, b.length)
43: *
44: * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
45: * par couple de lettres), O(b) en mémoire, déjà allouée.
46: */
47:export function distanceLevenshtein(a: string, b: string): number {
48:  const longueurA = a.length;
49:  const longueurB = b.length;
50:
51:  // Rangée 0 : passer du mot vide aux j premières lettres de b coûte j ajouts.
52:  for (let j = 0; j <= longueurB; j++) {
53:    rangeePrecedente[j] = j;
54:  }
55:
56:  for (let i = 1; i <= longueurA; i++) {
57:    const lettreA = a.charCodeAt(i - 1);
58:    // Les trois voisines de la case (i, j) : en haut (i - 1, j), à gauche
59:    // (i, j - 1) et en diagonale (i - 1, j - 1). On garde la gauche et la
60:    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
61:    // Les indices restent entre 0 et longueurB, ce que TypeScript ne sait pas
62:    // prouver : d'où le « as number ».
63:    let diagonale = rangeePrecedente[0] as number;
64:    let gauche = i; // colonne 0 : passer des i premières lettres de a au mot vide coûte i retraits
65:    rangeeCourante[0] = gauche;
66:    for (let j = 1; j <= longueurB; j++) {
67:      const haut = rangeePrecedente[j] as number;
68:      const remplacement = diagonale + (lettreA === b.charCodeAt(j - 1) ? 0 : 1);
69:      const valeur = Math.min(remplacement, haut + 1, gauche + 1); // remplacer, retirer, ajouter
70:      rangeeCourante[j] = valeur;
71:      gauche = valeur;
72:      diagonale = haut;
73:    }
74:    // La rangée courante devient la précédente ; l'ancienne précédente sera
75:    // réécrite en e
[… 4368 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && python3 - <<'EOF'
p='src/brique1-recherche/levenshtein.ts'
s=open(p,encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep('''// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
''','''// ne doivent pas créer 100 000 petits tableaux. Elles ont une case par lettre
// du second mot, plus une. Leur taille de départ suffit à la recherche, qui leur
// passe un pseudo (16 caractères au plus) ; distanceLevenshtein les agrandit si
// on lui donne un second mot plus long.
''')
rep(''' * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
 * @param b le second mot, au plus LONGUEUR_MAX_SAISIE caractères
 * @returns la distance, entier de 0 à max(a.length, b.length)
 *
 * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
 * par couple de lettres), O(b) en mémoire, déjà allouée.
 */''',''' * @param a le premier mot, de n'importe quelle longueur
 * @param b le second mot, de n'importe quelle longueur
 * @returns la distance, entier de 0 à max(a.length, b.length)
 *
 * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
 * par couple de lettres), O(b) en mémoire, déjà allouée dans le cas courant.
 */''')
rep('''  const longueurB = b.length;

''','''  const longueurB = b.length;

  // Un tableau typé ne grandit pas tout seul, et une écriture au-delà de sa
  // fin est ignorée sans erreur (une lecture rend undefined) : sans ce test,
  // un second mot trop long donnerait une distance fausse ou undefined. On
  // agrandit donc les deux rangées, une fois, à la taille du mot. Dans la
  // recherche, le second mot est un pseudo de 16 caractères au plus : ce test
  // ne coûte qu'une comparaison par distance et n'alloue jamais rien.
  if (longueurB + 1 > rangeePrecedente.length) {
    rangeePrecedente = new Int32Array(longueurB + 1);
    rangeeCourante = new Int32Array(longueurB + 1);
  }

''')
rep('''    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
    // Les indices restent entre 0 et longueurB, ce que TypeScript ne sait pas
    // prouver : d'où le « as number ».
    let diagonale = rangeePrecedente[0] as number;''','''    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
    let diagonale = rangeePrecedente[0];''')
rep('const haut = rangeePrecedente[j] as number;','const haut = rangeePrecedente[j];')
rep('return rangeePrecedente[longueurB] as number;','return rangeePrecedente[longueurB];')
# lireCompte
a=s.index('/**\n * Vérifie un compte reçu')
b=s.index('/** Un compte tel que le chercheur le range')
s=s[:a]+'''/**
 * Lit et vérifie un compte reçu par la fabrique, et rend ce que le chercheur
 * en garde. Lève l'erreur du contrat s'il est mal formé. Les champs se
 * vérifient dans l'ordre (l'objet, puis l'id, puis le pseudo), pour que la
 * première faute donne l'erreur.
 *
 * Chaque champ est lu une seule fois, dans une variable : c'est cette valeur-là
 * qu'on vérifie et qu'on range. Un champ relu plus tard pourrait avoir changé
 * (un accesseur, par exemple) et faire entrer une valeur jamais vérifiée.
 *
 * @param compte la valeur trouvée dans le tableau des comptes
 * @param indice sa position dans le tableau, citée dans le message
 * @returns l'id, le pseudo et le pseudo en minuscules, tels que vérifiés
 * @throws TypeError ou RangeError, avec un message qui commence par
 *   « Brique 1 : le compte d'indice <indice> »
 *
 * Complexité : O(1) (un pseudo fait au plus 16 caractères).
 */
function lireCompte(compte: unknown, indice: number): Entree {
  const debut = `Brique 1 : le compte d'indice ${indice}`;
  if (typeof compte !== "object" || compte === null) {
    throw new TypeError(`${debut} n'est pas un objet (reçu : ${String(compte)})`);
  }
  const { id, pseudo } = compte as { id: unknown; pseudo: unknown };
  if (typeof id !== "number") {
    throw new TypeError(`${debut} a un id qui n'est pas un nombre (reçu : ${String(id)})`);
  }
  if (!Number.isSafeInteger(id) || id < 0) {
    throw new RangeError(`${debut} a un id qui n'est pas un entier d'au moins 0 (reçu : ${id})`);
  }
  if (typeof pseudo !== "string") {
    throw new TypeError(`${debut} a un pseudo qui n'est pas une chaîne (reçu : ${String(pseudo)})`);
  }
  if (!FORME_PSEUDO.test(pseudo)) {
    throw new RangeError(
      `${debut} a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "${pseudo}")`,
    );
  }
  return { id, pseudo, minuscule: pseudo.toLowerCase() };
}

'''+s[b:]
open(p,'w',encoding='utf-8').write(s)
EOF
grep -n -B2 -A6 "const entrees" src/brique1-recherche/levenshtein.ts; grep -n -A8 "while (place > 0)" src/brique1-recherche/levenshtein.ts
```

Résultat :

```
187-  }
188-
189:  const entrees: Entree[] = [];
190-  for (let i = 0; i < comptes.length; i++) {
191-    const compte: unknown = comptes[i];
192-    verifierCompte(compte, i);
193-    entrees.push({ id: compte.id, pseudo: compte.pseudo, minuscule: compte.pseudo.toLowerCase() });
194-  }
195-
252:      while (place > 0) {
253-        const voisin = meilleurs[place - 1];
254-        if (voisin === undefined || !passeAvant(distance, entree, voisin.distance, voisin.entree)) {
255-          break;
256-        }
257-        meilleurs[place] = voisin;
258-        place--;
259-      }
260-      meilleurs[place] = candidat;
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && python3 - <<'EOF'
p='src/brique1-recherche/levenshtein.ts'
s=open(p,encoding='utf-8').read()
old='''    const compte: unknown = comptes[i];
    verifierCompte(compte, i);
    entrees.push({ id: compte.id, pseudo: compte.pseudo, minuscule: compte.pseudo.toLowerCase() });'''
assert old in s
s=s.replace(old,'''    entrees.push(lireCompte(comptes[i], i));''')
old='if (voisin === undefined || !passeAvant(distance, entree, voisin.distance, voisin.entree)) {'
assert old in s
s=s.replace(old,'if (!passeAvant(distance, entree, voisin.distance, voisin.entree)) {')
s=s.replace(''' * Elle vérifie les comptes une seule fois, dans l'ordre des indices (la
 * première faute trouvée donne l'erreur), puis range chaque compte avec son
 * pseudo déjà en minuscules''',''' * Elle lit et vérifie les comptes une seule fois, dans l'ordre des indices (la
 * première faute trouvée donne l'erreur), et range chaque compte avec son
 * pseudo déjà en minuscules''')
open(p,'w',encoding='utf-8').write(s)
EOF
grep -n "as number\|undefined\|verifierCompte\|LONGUEUR_MAX_SAISIE caract" src/brique1-recherche/levenshtein.ts; npm run format >/dev/null 2>&1; npm run verifier 2>&1 | grep -E "error|✖|ℹ (tests|pass|fail)|levenshtein|all files|Checked|Found" 
```

Résultat :

```
53:  // fin est ignorée sans erreur (une lecture rend undefined) : sans ce test,
54:  // un second mot trop long donnerait une distance fausse ou undefined. On
239:        dernier !== undefined &&
Checked 37 files in 13ms. No fixes applied.
ℹ tests 353
ℹ pass 353
ℹ fail 0
ℹ   levenshtein.ts     | 100.00 |   100.00 |  100.00 | 
ℹ all files            |  98.74 |    96.27 |   99.28 |
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git status --short && git diff --stat && git add src/brique1-recherche/levenshtein.ts && git commit -q -F - <<'EOF'
fix(brique1): distance juste sur des mots longs, champs lus une seule fois

Les deux rangées s'agrandissent quand le second mot les dépasse (un tableau
typé ignore une écriture hors bornes) ; la fabrique lit id et pseudo une
seule fois et range les valeurs vérifiées.

Closes #24

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -q 2>&1 | tail -2; git log --oneline -3; git status -sb | head -1
```

Résultat :

```
 M src/brique1-recherche/levenshtein.ts
 src/brique1-recherche/levenshtein.ts | 57 +++++++++++++++++++++++-------------
 1 file changed, 36 insertions(+), 21 deletions(-)
2b4bdda fix(brique1): distance juste sur des mots longs, champs lus une seule fois
cb90950 test(brique1): distance sur des mots longs, champ lu une seule fois
af7a514 Fusion de la PR #22 : générateur des briques 1 et 2, comptes, recherches, minuteries (#7)
## fix/24-brique1-distance-longue...origin/fix/24-brique1-distance-longue
```

### Réponse de l'agent (15:36:40 UTC)

L'issue #24 est corrigée : les six tests rouges passent sans avoir été modifiés, `npm run verifier` est vert, et le commit est poussé sur `fix/24-brique1-distance-longue`.

## `git log --oneline -3`
```
2b4bdda fix(brique1): distance juste sur des mots longs, champs lus une seule fois
cb90950 test(brique1): distance sur des mots longs, champ lu une seule fois
af7a514 Fusion de la PR #22 : générateur des briques 1 et 2, comptes, recherches, minuteries (#7)
```
Le pied du message porte `Closes #24` et la même ligne `Co-Authored-By` qu'avant. Commit fait avec l'identité par défaut du dépôt. Seul fichier touché : `src/brique1-recherche/levenshtein.ts`.

## Sortie de `npm run verifier`
- Lint : 37 fichiers vérifiés, rien à corriger. `tsc` : aucune erreur.
- Tests : 353 au total, 353 réussis, 0 en échec.
- Couverture de `levenshtein.ts` : 100 % des lignes, 100 % des branches, 100 % des fonctions. Sur tout le projet : 98,74 % des lignes, 96,27 % des branches, 99,28 % des fonctions.

## Ce qui a changé dans `levenshtein.ts`
1. **Distance juste sur des mots longs.** Au début de `distanceLevenshtein`, si le second mot ne tient pas dans les rangées, on alloue deux nouvelles rangées de cette taille. Elles restent ensuite pour les appels suivants. Le commentaire explique pourquoi : un tableau typé ne grandit pas tout seul, et une écriture au-delà de sa fin est ignorée sans erreur. La phrase qui bornait les deux mots à 32 caractères dit maintenant « de n'importe quelle longueur ».
2. **Champs lus une seule fois.** `verifierCompte` est remplacée par `lireCompte(compte, indice)`. Elle lit `id` et `pseudo` une seule fois dans des variables, les vérifie dans le même ordre avec les mêmes messages, et rend `{ id, pseudo, minuscule }` à partir de ces valeurs-là. La fabrique se contente de `entrees.push(lireCompte(comptes[i], i))`.
3. **`noUncheckedIndexedAccess`.** Les trois `as number` et la garde `voisin === undefined` sont retirés : ils ne protégeaient rien. J'ai gardé `dernier !== undefined` : tant que les 10 places ne sont pas remplies, `meilleurs[9]` est vraiment vide, et ce test est ce qui l'empêche de planter.

## Coût du correctif dans le chemin chaud
Une seule comparaison d'entiers par appel de la distance. La recherche passe toujours un pseudo (16 caractères au plus) en second mot, et les rangées font déjà 33 cases au départ. Elles ne sont donc jamais réallouées pendant une recherche. La lecture unique des champs se fait dans la fabrique, une seule fois et hors du tour : la recherche n'en paie rien.
