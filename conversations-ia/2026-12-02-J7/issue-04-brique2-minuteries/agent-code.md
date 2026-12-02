# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #4 - Brique 2 : instance de référence, puis tas binaire
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:51:08 UTC)

Tu es l'**agent de code** de l'issue #4 (brique 2, déclencher les minuteries à l'heure) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de code et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4` (chemin avec espaces : guillemets). Branche `feat/4-brique2-minuteries`. `node_modules/` est déjà là. Auteur des commits : l'identité par défaut du dépôt.

## Ta mission

`gh issue view 4 -R RaptorZ99/nuit-blanche-studio`, la partie brique 2 de `src/contrat.ts`, puis `tests/brique2.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `src/brique2-minuteries/index.ts` est vide. Tu ne modifies pas ce test.

Écris l'approche A de la fiche de cadrage (§4, brique 2) : **le tas binaire, où les reports et les annulations laissent des entrées périmées qu'on saute à la sortie**.
- `src/brique2-minuteries/tas.ts` porte l'algorithme (une fabrique du type `CreerMinuteries` du contrat, nommée d'après sa méthode) ; `src/brique2-minuteries/index.ts` branche cette approche sous le nom que le contrat et le test attendent. La file à seaux et le tri complet viendront dans d'autres fichiers, à d'autres séances : ne les écris pas.
- Le tas est un tableau lu comme un arbre, ordonné par échéance puis par rang d'armement. Chaque minuterie en cours a une version : armer ou reporter pousse une nouvelle entrée et rend les anciennes périmées, annuler rend l'entrée périmée sans toucher au tas ; à la sortie, une entrée dont la version n'est plus la bonne est sautée. Le rang est donné à l'armement, gardé lors d'un report, renouvelé par un réarmement. C'est ce qui garantit qu'une minuterie ne se déclenche jamais deux fois.
- Pas de compactage du tas : la prédiction de la fiche porte justement sur ces entrées périmées (le tas grossit). Dis-le en commentaire.
- Validation à la frontière, erreurs et messages exactement ceux du contrat. Un point que le contrat ne tranche pas : reporter ou annuler une minuterie inconnue ou déjà déclenchée rend `false` même si la nouvelle échéance est déjà passée (rien ne se passe pour une minuterie qui n'est plus là) ; l'erreur « échéance déjà passée » ne vaut que pour une minuterie en cours. Les arguments mal formés (mauvais type, négatif, non entier) lèvent toujours leur erreur, minuterie connue ou non. Dis-le en commentaire et dans ton rapport.
- Chaque fonction dit sa complexité : armer et reporter en O(log n), annuler en O(1), déclencher en O(k log n) pour k entrées sorties, périmées comprises.

`npm run verifier` doit passer (lint, types, tests, couverture). Commit `feat(brique2): tas binaire avec entrées périmées` avec `Closes #4` en pied de message, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && git status && git log --oneline -5 && gh issue view 4 -R RaptorZ99/nuit-blanche-studio && ls src/brique2-minuteries tests && cat package.json
```

Résultat :

```
On branch feat/4-brique2-minuteries
Your branch is ahead of 'origin/feat/4-brique2-minuteries' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
b704363 Merge commit '5f1a713' into feat/4-brique2-minuteries
f7e3758 test(brique2): instance de référence, cas limites et modèle naïf
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
title:	Brique 2 : instance de référence, puis tas binaire
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	brique 2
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
number:	4
--
## Contexte

Brique 2, « Déclencher les minuteries à l'heure » (`FICHE_DE_CADRAGE.md` §4). Ticket du sprint 1 : « L'instance de référence de la brique 2 et son test », fini quand « l'ordre attendu est écrit à la main, vérifié à deux ». J7 demande en plus une approche branchée ce soir.

## Objectif

L'instance de référence et son test d'abord, puis l'approche A de la fiche : un tas binaire, où les reports et les annulations laissent des entrées périmées qu'on saute à la sortie.

## Critères d'acceptation

- `tests/brique2.test.ts` porte l'instance de référence de la fiche : 8 minuteries sur 6 tours, dont deux à la même échéance (l'ordre d'armement départage), une reportée, une annulée puis réarmée, une reportée au tour en cours, une remise à zéro quotidienne au-delà de la roue de 12 000 tours.
- L'ordre de déclenchement attendu, tour par tour, est écrit à la main avec son raisonnement en commentaire. Le relecteur le recalcule sans regarder celui de l'auteur.
- Le test échoue tant que la brique est vide (preuve dans le commit `test:`).
- Cas limites testés : le report d'une minuterie déjà déclenchée (rien ne se passe, jamais deux déclenchements), l'annulation d'une minuterie inconnue, armer une minuterie déjà en cours, une échéance déjà passée, un tour qui recule, un tour sans rien à déclencher, des identifiants et des échéances mal formés.
- Un test de propriété à graine fixe compare la brique à un modèle naïf (une simple liste triée à chaque tour) sur quelques centaines d'opérations mêlées : mêmes déclenchements, même ordre, aucun doublon.
- L'approche A est dans `src/brique2-minuteries/` et respecte `src/contrat.ts` sans le modifier : une version par minuterie rend les anciennes entrées périmées. Pas de compactage du tas : la prédiction de la fiche porte justement sur ces entrées périmées.
- Chaque fonction dit sa complexité.

## Fichiers

`src/brique2-minuteries/` et `tests/brique2.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Louis Scarfone |
| A (approuve) | Alexandre Duro |
| C (consulté) | agent relecteur Opus 5.5, effort 
[… 1791 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && cat src/contrat.ts && echo ---- && cat src/brique2-minuteries/index.ts && echo ---- && grep -n "" src/brique1*/index.ts | head -40
```

Résultat :

```
<persisted-output>
Output too large (37KB). Full output saved to: ~/.claude/projects/-Users-Workingplace-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/bf645hkzh.txt

Preview (first 2KB):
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
...
</persisted-output>
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts`

Résultat :

```
1	// Tests de la brique 2 : déclencher les minuteries à l'heure (issue #4).
2	//
3	// Ce qu'on protège : le critère du cahier des charges, « aucune minuterie ne se
4	// déclenche en avance, en retard ou deux fois », et l'ordre du contrat (par
5	// échéance, puis par rang d'armement). Trois étages :
6	// 1. l'instance de référence de la fiche de cadrage (§4, brique 2), avec son
7	//    ordre de déclenchement calculé à la main, tour par tour ;
8	// 2. les cas limites de l'issue et les erreurs annoncées par src/contrat.ts ;
9	// 3. un test de propriété à graine fixe : la brique et un modèle naïf (une
10	//    simple liste triée à chaque tour) doivent rendre exactement la même chose.
11	//
12	// Rappels du contrat (interface Minuteries) utilisés partout ci-dessous :
13	// - chaque armement reçoit un rang : 0, 1, 2... sur toute la vie de l'objet ;
14	// - un report garde le rang, annuler puis réarmer en donne un nouveau ;
15	// - dans un tour, les événements s'appliquent d'abord, le déclenchement ensuite ;
16	// - declencherTour(t) rend les minuteries d'échéance <= t, triées par
17	//   échéance puis par rang ; elles ne sont plus en cours ensuite.
18	
19	import assert from "node:assert/strict";
20	import { describe, test } from "node:test";
21	import { creerAlea } from "../bench/generateur/alea.ts";
22	import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
23	import { TAILLE_ROUE } from "../src/contrat.ts";
24	
25	/**
26	 * La même interface que Minuteries, mais qui accepte n'importe quoi en
27	 * argument : de quoi passer une chaîne ou null là où le contrat attend un
28	 * nombre, pour vérifier que la brique refuse au lieu de planter plus loin.
29	 */
30	interface MinuteriesBrutes {
31	  armer(id: unknown, echeance: unknown): void;
32	  reporter(id: unknown, echeance: unknown): boolean;
33	  annuler(id: unknown): boolean;
34	  declencherTour(tour: unknown): number[];
35	}
36	
37	/** Une journée de jeu en tours : 24 h × 3 600 s × 20 tours par seconde. */
38	const UN_JOUR_EN_TOURS = 24 * 3_600 * 20;
39	
40	// =============================================================================
41	// 1. L'instance de référence : 8 minuteries sur 6 tours (tours 0 à 5)
42	// =============================================================================
43	//
44	// Les identifiants sont choisis exprès pour que l'ordre des identifiants ne
45	// soit jamais l'ordre attendu : une brique qui trierait par identifiant au lieu
46	// du rang échouerait à chaque départage.
47	//
48	// Armement de départ, avant le tour 0, dans l'ordre du fichier (le rang suit) :
49	//
50	// | rang | id | sorte         | échéance  | son rôle dans l'instance                      |
51	// | ---- | -- | ------------- | --------- | --------------------------------------------- |
52	// | 0    | 7  | recharge      | 2         | même échéance que 3, armée avant lui          |
53	// | 1    | 3  | recharge      | 2         | même échéance que 7, armée après lui          |
54	// | 2    | 
[… 26161 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && grep -n -i "brique 2\|minuter\|TAILLE_ROUE" src/contrat.ts | head -60; cat src/brique2-minuteries/index.ts; ls src/*/
```

Résultat :

```
22://   armer une minuterie déjà en cours). Le message est en français et commence
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
57:  minuteries: number;
69:  minuteries: 5,
113:  /** Minuteries en cours au tour 0 (brique 2). */
114:  minuteries: number;
139:    minuteries: 50_000,
201:// --- Brique 2 : les minuteries ----------------------------------------------
203:/** La sorte d'une minuterie : à quoi elle sert dans le jeu. */
204:export type SorteMinuterie = "recharge" | "effet" | "reapparition" | "recolte" | "remise-a-zero";
207:export const SORTES_MINUTERIE: readonly SorteMinuterie[] = [
215:/** Une minuterie en cours au tour 0, avant le premier tour rejoué. */
216:export interface MinuterieDepart {
217:  /** Identifiant, entier d'au moins 0, unique parmi les minuteries en cours. */
222:  sorte: SorteMinuterie;
227:/** Ce qu'un joueur fait à une minuterie : la lancer, changer son échéance, la retirer. */
228:export type ActionMinuterie = "armer" | "reporter" | "annuler";
231:export const ACTIONS_MINUTERIE: readonly ActionMinuterie[] = ["armer", "reporter", "annuler"];
233:/** Un événement de minuterie pendant un tour. */
234:export interface EvenementMinuterie {
238:  action: ActionMinuterie;
239:  /** Identifiant de la minuterie. */
248:export const TAILLE_ROUE = 12_000;
403:  minuteriesDepart: MinuterieDepart[];
404:  evenementsMinuterie: EvenementMinuterie[];
419:  minuteriesDepart: "minuteries-depart.json",
420:  evenementsMinuterie: "evenements-minuterie.json",
497:// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------
500: * L'objet des minuteries, qui garde toutes les minuteries en cours.
502: * Il se souvient du dernier tour déclenché (aucun au départ). Une minuterie est
505: * vie de l'objet. Le rang départage deux minuteries de même échéance (la
510: * annuler), puis déclenche le tour : une minuterie armée ou reportée au tour en
515: *   « Brique 2 : l'identifiant doit être un nombre » (ou « l'échéance », « le tour ») ;
517: *   « Brique 2 : l'identifiant doit être un entier positif ou nul » (de même) ;
519: *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
521:export interface Minuteries {
523:   * Arme une minuterie : elle se déclenchera au tour `echeance`.
524:   * Réarmer une minuterie déjà déclenchée ou annulée est permis (nouveau rang).
525:   * Erreur en plus : minuterie déjà en cours, RangeError
526:   * « Brique 2 : la minuterie <id> est déjà en cours ».
531:   * Change l'échéance d'une minuterie en cours ; elle garde son rang.
532:   * @returns true si la minuterie était en cours ; false, sans rien changer, si
538:   * Retire une minuterie en cours : elle ne se déclenchera pas.
539:   * @returns true si la minuterie était en cours ; false, sans rien changer, si
545:   * Déclenche le tour : rend les identifiants des minuteries en cours dont
550:   * Ran
[… 1627 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/src/contrat.ts`

Résultat :

```
495	export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;
496	
497	// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------
498	
499	/**
500	 * L'objet des minuteries, qui garde toutes les minuteries en cours.
501	 *
502	 * Il se souvient du dernier tour déclenché (aucun au départ). Une minuterie est
503	 * « en cours » de son armement jusqu'à son déclenchement ou son annulation.
504	 * Chaque armement reçoit un rang : 0 pour le premier, puis 1, 2... sur toute la
505	 * vie de l'objet. Le rang départage deux minuteries de même échéance (la
506	 * première armée sort la première) ; un report le garde, annuler puis réarmer
507	 * en donne un nouveau.
508	 *
509	 * Dans un tour, la boucle applique d'abord les événements (armer, reporter,
510	 * annuler), puis déclenche le tour : une minuterie armée ou reportée au tour en
511	 * cours se déclenche donc dans ce tour.
512	 *
513	 * Erreurs communes aux quatre opérations :
514	 * - id, échéance ou tour qui n'est pas un nombre : TypeError
515	 *   « Brique 2 : l'identifiant doit être un nombre » (ou « l'échéance », « le tour ») ;
516	 * - id, échéance ou tour qui n'est pas un entier d'au moins 0 : RangeError
517	 *   « Brique 2 : l'identifiant doit être un entier positif ou nul » (de même) ;
518	 * - échéance déjà passée, c'est-à-dire inférieure ou égale au dernier tour
519	 *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
520	 */
521	export interface Minuteries {
522	  /**
523	   * Arme une minuterie : elle se déclenchera au tour `echeance`.
524	   * Réarmer une minuterie déjà déclenchée ou annulée est permis (nouveau rang).
525	   * Erreur en plus : minuterie déjà en cours, RangeError
526	   * « Brique 2 : la minuterie <id> est déjà en cours ».
527	   */
528	  armer(id: number, echeance: number): void;
529	
530	  /**
531	   * Change l'échéance d'une minuterie en cours ; elle garde son rang.
532	   * @returns true si la minuterie était en cours ; false, sans rien changer, si
533	   * elle est inconnue, déjà déclenchée ou annulée.
534	   */
535	  reporter(id: number, echeance: number): boolean;
536	
537	  /**
538	   * Retire une minuterie en cours : elle ne se déclenchera pas.
539	   * @returns true si la minuterie était en cours ; false, sans rien changer, si
540	   * elle est inconnue, déjà déclenchée ou annulée.
541	   */
542	  annuler(id: number): boolean;
543	
544	  /**
545	   * Déclenche le tour : rend les identifiants des minuteries en cours dont
546	   * l'échéance est inférieure ou égale à `tour`, triés par échéance puis par
547	   * rang. Elles ne sont plus en cours ensuite. Un tour sans rien : tableau vide.
548	   * Le tour doit avancer (sauter des tours est permis : rien ne se perd).
549	   * Erreur en plus : tour inférieur ou égal au dernier tour déclenché,
550	   * RangeError « Brique 2 : le tour <t> n'avance pas ».
551	   */
552	  declencherTour(tour: number): number[];
553	}
554	
555	/**
556	 * Fabrique de 
[… 375 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && grep -n -A30 -i "brique 2" FICHE_DE_CADRAGE.md | sed -n '1,80p'; cat tests/a-implementer.test.ts | head -40; grep -rn "a-implementer\|aImplementer" tests src --include=*.ts | grep -v "^src/brique[134]"
```

Résultat :

```
12:| Louis Scarfone | Brique 1, retrouver un joueur ; brique 2, les minuteries |
13-| Alexandre Duro | Brique 3, la poursuite des monstres |
14-| Maxime Caville | Brique 4, les transferts entre villes |
15-
16-## 2. Le sujet
17-
18-- Le sujet choisi : 1, le sujet libre.
19-- Le client : Nuit Blanche Studio, studio bordelais qui exploite Terres d'Estuaire, un jeu de rôle en ligne à monde unique (500 000 comptes, 50 000 joueurs connectés au pic).
20-- Sa question : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
21-- Ce que l'application vise à lui faire gagner : tenir les tours de 50 ms au pic d'aujourd'hui (50 000 joueurs), et lui dire, chiffre à l'appui, à partir de combien de joueurs il lui faudra un deuxième serveur avant l'extension Grande Marée.
22-
23-Notre cahier des charges est dans `CAHIER_DES_CHARGES.md`, à la racine du dépôt.
24-
25-## 3. Les données
26-
27-- D'où elles viennent : notre générateur, dans `bench/generer.ts`, écrit avec le prompt du sujet 1 (`PROMPT_GENERATEUR.md`) ; sa graine : 2026. Il produit les comptes et les recherches, les minuteries et leurs événements, la carte et les demandes de chemin, les coffres de banque et les demandes de transfert.
28-- Données ouvertes : aucune, tout est généré, carte comprise.
29-
30-| Échelle | Ce qu'elle représente | Les volumes |
31-| --- | --- | --- |
32-| Petite | le serveur de test du studio | 5 000 joueurs connectés, 50 000 comptes, carte de 128 x 128 cases |
33-| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 joueurs connectés, 500 000 comptes, carte de 512 x 512 cases |
34-| Grande | l'extension Grande Marée | 500 000 joueurs connectés, 5 000 000 de comptes, carte de 2 048 x 2 048 cases |
35-
36-Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic.
37-
38-## 4. Les quatre briques
39-
40-Le budget du tour, fixé par le client : 20 ms pour les chemins, 5 ms pour les recherches, 5 ms pour les minuteries, 5 ms pour les transferts, 15 ms pour le reste du jeu.
41-
42-### Brique 1 - Retrouver : retrouver un joueur par son pseudo
--
56:### Brique 2 - Ordonner et prioriser : déclencher les minuteries à l'heure
57-
58-| | |
59-| --- | --- |
60-| Le besoin du client, en une phrase | À chaque tour, déclencher dans l'ordre les recharges, les effets et les réapparitions arrivés à échéance, alors que les joueurs en reportent et en annulent sans cesse. |
61-| Le critère d'acceptation | Pour 95 tours sur 100, les minuteries du tour traitées en moins de 5 ms ; aucune minuterie déclenchée en avance, en retard ou deux fois. |
62-| La taille du problème aux trois échelles | petite : 50 000 minuteries en cours ; moyenne : 500 000 ; grande : 5 000 000 |
63-| Approche A | tas binaire, les reports et les annulations laissant des entrées périmées qu'on saute à la sortie |
64-| Approche B | file à seaux, un seau par tour sur une roue de 12 000 tours (10 minutes), plus une réserve pour les échéances au-delà |
65-| Une troisième approche |
[… 6165 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && grep -rn "brique2\|aImplementer\|creerMinuteries" tests/depot.test.ts src/serveur bench 2>/dev/null | head; cat biome.json | head -40
```

Résultat :

```
src/serveur/index.ts:7:import { aImplementer } from "../a-implementer.ts";
src/serveur/index.ts:14:export const chargerDonnees: ChargerDonnees = aImplementer("Chargement des données", 11);
src/serveur/index.ts:20:export const rejouerTours: RejouerTours = aImplementer("Boucle des tours", 11);
bench/harness.ts:8:import { aImplementer } from "../src/a-implementer.ts";
bench/harness.ts:15:export const mesurer: Mesurer = aImplementer("Harness", 10);
bench/harness.ts:18:export const mediane: Statistique = aImplementer("Harness", 10);
bench/harness.ts:24:export const centile95: Statistique = aImplementer("Harness", 10);
bench/harness.ts:27:export const ecrireCsv: EcrireCsv = aImplementer("Harness", 10);
bench/generateur/brique1.ts:7:import { aImplementer } from "../../src/a-implementer.ts";
bench/generateur/brique1.ts:14:export const genererBrique1: GenererBrique1 = aImplementer("Générateur brique 1", 7);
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
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && cat tsconfig.json; cat src/a-implementer.ts | head -30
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
// L'aide des fonctions vides (issue #2).
//
// Règle de la séance du 2 décembre : « chaque brique existe, vide, déjà appelée
// par la commande unique ». Une fonction vide a déjà la bonne signature (celle
// du contrat), mais elle lève une erreur qui dit quelle issue doit l'écrire.
// Ce fichier est à part pour pouvoir disparaître quand plus aucune pièce n'est
// vide (issue #11), sans toucher au contrat.

/**
 * Fabrique une fonction vide qui lève « <nom> : à implémenter (issue #<n>) ».
 *
 * Pourquoi rendre une fonction plutôt que lever tout de suite : la pièce doit
 * exister et se laisser importer (le reste du code compile et s'assemble) ;
 * c'est seulement quand on l'appelle qu'on apprend qu'elle n'est pas écrite.
 *
 * Elle se range dans n'importe quelle signature du contrat : une fonction qui
 * ignore ses paramètres et ne rend jamais rien (`never`) convient à TypeScript
 * partout où l'on attend une fonction.
 *
 * @param nom la pièce, telle qu'on veut la lire dans le message (« Brique 1 »)
 * @param issue le numéro de l'issue qui l'écrira
 * @returns une fonction qui lève une `Error` à chaque appel
 * Complexité : O(1).
 */
export function aImplementer(nom: string, issue: number): () => never {
  return () => {
    throw new Error(`${nom} : à implémenter (issue #${issue})`);
  };
}
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/src/brique2-minuteries/tas.ts`

```
// Brique 2, approche A : le tas binaire avec entrées périmées (issue #4).
// Responsable : Louis Scarfone. Cadrage : FICHE_DE_CADRAGE.md §4, brique 2.
//
// L'idée. Les minuteries attendent dans un tas binaire : un tableau qu'on lit
// comme un arbre (les enfants de la case i sont les cases 2i + 1 et 2i + 2), où
// chaque parent passe avant ses enfants. La racine, case 0, est donc toujours
// la prochaine à sortir : la plus petite échéance, et à échéance égale le plus
// petit rang d'armement.
//
// Le problème du report et de l'annulation. Retrouver une minuterie au milieu
// du tas pour la déplacer ou l'enlever coûterait cher. On ne la cherche pas :
// - chaque minuterie en cours a une version, un numéro qui change à chaque
//   armement et à chaque report ;
// - armer ou reporter pousse une nouvelle entrée dans le tas, avec la nouvelle
//   version : les anciennes entrées de la minuterie deviennent périmées ;
// - annuler retire seulement la minuterie de la liste des minuteries en cours,
//   sans toucher au tas : toutes ses entrées deviennent périmées ;
// - à la sortie, une entrée dont la minuterie n'est plus en cours, ou dont la
//   version n'est plus la bonne, est sautée.
// Une minuterie n'a donc jamais qu'une seule entrée valide à la fois : elle ne
// peut pas se déclencher deux fois, ni à une ancienne échéance.
//
// Pas de compactage. Les entrées périmées restent dans le tas jusqu'à ce que
// leur échéance arrive et qu'on les saute : le tas grossit avec les reports.
// C'est voulu : la prédiction de la fiche de cadrage porte justement sur ce
// coût (« le tas grossit des entrées périmées laissées par les reports »), et
// la mesure doit le voir. Nettoyer le tas changerait l'approche mesurée.

import type { CreerMinuteries, Minuteries } from "../contrat.ts";

/** Une entrée du tas : une minuterie à une échéance, valable pour une version. */
interface Entree {
  echeance: number;
  rang: number;
  id: number;
  version: number;
}

/** Ce qu'on retient d'une minuterie en cours : sa version valable et son rang. */
interface EtatMinuterie {
  version: number;
  rang: number;
}

/**
 * Dit si l'entrée a doit sortir avant l'entrée b : échéance plus petite, ou
 * même échéance et rang plus petit (la première armée sort la première).
 * Complexité : O(1).
 */
function passeAvant(a: Entree, b: Entree): boolean {
  return a.echeance < b.echeance || (a.echeance === b.echeance && a.rang < b.rang);
}

/**
 * Ajoute une entrée au tas. On la pose à la fin du tableau, puis on la fait
 * remonter tant qu'elle passe avant son parent (case (i - 1) / 2 arrondie
 * en dessous) : le tas reste ordonné.
 * @param tas le tableau du tas, modifié sur place
 * @param entree l'entrée à ajouter
 * Complexité : O(log n), la hauteur de l'arbre, n entrées dans le tas.
 */
function pousser(tas: Entree[], entree: Entree): void {
  let i = tas.length;
  tas.push(entree);
  while (i > 0) {
    const parent = (i - 1) >> 1;
    const auDessus = tas[parent] as Entree;
    if (!passeAvant(entree, auDessus)) break;
    tas[i] = auDessus;
    i = parent;
  }
  tas[i] = entree;
}

/**
 * Retire et rend la racine du tas, la prochaine entrée à sortir. On met la
 * dernière entrée à sa place, puis on la fait descendre en l'échangeant avec le
 * plus prioritaire de ses deux enfants, tant qu'un enfant passe avant elle.
 * @param tas le tableau du tas, non vide, modifié sur place
 * @returns l'entrée qui était à la racine
 * Complexité : O(log n).
 */
function retirerRacine(tas: Entree[]): Entree {
  const racine = tas[0] as Entree;
  const derniere = tas.pop() as Entree;
  const n = tas.length;
  if (n === 0) return racine;
  let i = 0;
  while (true) {
    const gauche = 2 * i + 1;
    if (gauche >= n) break;
    const droite = gauche + 1;
    let enfant = gauche;
    if (droite < n && passeAvant(tas[droite] as Entree, tas[gauche] as Entree)) enfant = droite;
    const choisi = tas[enfant] as Entree;
    if (!passeAvant(choisi, derniere)) break;
    tas[i] = choisi;
    i = enfant;
  }
  tas[i] = derniere;
  return racine;
}

/**
 * Vérifie, à la frontière, qu'un argument est un entier d'au moins 0, avec les
 * erreurs et les messages exacts du contrat.
 * @param valeur l'argument reçu, de type inconnu (le testeur peut passer n'importe quoi)
 * @param nom son nom dans le message : « l'identifiant », « l'échéance », « le tour »
 * @throws TypeError si ce n'est pas un nombre ; RangeError si c'est un nombre
 * mais pas un entier sûr d'au moins 0 (négatif, 1.5, NaN, Infinity, > 2^53 - 1)
 * Complexité : O(1).
 */
function verifierEntier(valeur: unknown, nom: string): asserts valeur is number {
  if (typeof valeur !== "number") {
    throw new TypeError(`Brique 2 : ${nom} doit être un nombre`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < 0) {
    throw new RangeError(`Brique 2 : ${nom} doit être un entier positif ou nul`);
  }
}

/**
 * Fabrique de la brique 2, approche A : rend un objet des minuteries vide,
 * rangé dans un tas binaire, sans aucun tour déclenché.
 *
 * Un choix que le contrat ne tranche pas : reporter une minuterie qui n'est pas
 * en cours (inconnue, déjà déclenchée ou annulée) rend false même si la
 * nouvelle échéance est déjà passée, car rien ne se passe pour une minuterie
 * qui n'est plus là. L'erreur « échéance déjà passée » ne vaut que pour une
 * minuterie en cours. De même, armer une minuterie en cours lève « déjà en
 * cours » avant de regarder l'échéance. Les arguments mal formés (mauvais
 * type, négatif, non entier) lèvent toujours leur erreur, minuterie connue ou
 * non.
 */
export const creerMinuteriesTas: CreerMinuteries = () => {
  /** Le tas des entrées, valides et périmées mêlées. */
  const tas: Entree[] = [];
  /** Les minuteries en cours, par identifiant. */
  const enCours = new Map<number, EtatMinuterie>();
  /** Le rang du prochain armement : 0, 1, 2... sur toute la vie de l'objet. */
  let prochainRang = 0;
  /**
   * Le prochain numéro de version. Un seul compteur pour toutes les minuteries :
   * une version n'est jamais donnée deux fois, donc une entrée laissée par un
   * armement annulé ne redevient jamais valable après un réarmement.
   */
  let prochaineVersion = 0;
  /** Le dernier tour déclenché ; -1 tant qu'aucun tour ne l'a été. */
  let dernierTour = -1;

  /**
   * Refuse une échéance inférieure ou égale au dernier tour déclenché : la
   * minuterie sortirait en retard. Complexité : O(1).
   */
  function verifierPasPassee(echeance: number): void {
    if (echeance <= dernierTour) {
      throw new RangeError(`Brique 2 : l'échéance ${echeance} est déjà passée`);
    }
  }

  const minuteries: Minuteries = {
    /**
     * Arme une minuterie qui n'est pas en cours : elle reçoit le rang suivant
     * et une version neuve, et son entrée entre dans le tas.
     * Cas limites : réarmer une minuterie déclenchée ou annulée est permis
     * (nouveau rang) ; une minuterie déjà en cours, ou une échéance déjà
     * passée, lève une RangeError sans rien changer.
     * Complexité : O(log n), n entrées dans le tas (périmées comprises).
     */
    armer(id: number, echeance: number): void {
      verifierEntier(id, "l'identifiant");
      verifierEntier(echeance, "l'échéance");
      if (enCours.has(id)) {
        throw new RangeError(`Brique 2 : la minuterie ${id} est déjà en cours`);
      }
      verifierPasPassee(echeance);
      const etat: EtatMinuterie = { version: prochaineVersion, rang: prochainRang };
      prochaineVersion++;
      prochainRang++;
      enCours.set(id, etat);
      pousser(tas, { echeance, rang: etat.rang, id, version: etat.version });
    },

    /**
     * Change l'échéance d'une minuterie en cours : on ne touche pas à son
     * ancienne entrée, on en pousse une nouvelle avec le même rang et une
     * version neuve ; l'ancienne devient périmée.
     * @returns true si la minuterie était en cours ; false sinon, sans rien changer
     * Cas limites : minuterie inconnue, déjà déclenchée ou annulée : false,
     * même si l'échéance est déjà passée ; minuterie en cours vers une
     * échéance passée : RangeError ; reporter au tour en cours est permis.
     * Complexité : O(log n).
     */
    reporter(id: number, echeance: number): boolean {
      verifierEntier(id, "l'identifiant");
      verifierEntier(echeance, "l'échéance");
      const etat = enCours.get(id);
      if (etat === undefined) return false;
      verifierPasPassee(echeance);
      etat.version = prochaineVersion;
      prochaineVersion++;
      pousser(tas, { echeance, rang: etat.rang, id, version: etat.version });
      return true;
    },

    /**
     * Retire une minuterie en cours. Son entrée reste dans le tas, mais elle
     * sera sautée à la sortie puisque la minuterie n'est plus en cours.
     * @returns true si la minuterie était en cours ; false sinon
     * Cas limites : annuler deux fois rend true puis false.
     * Complexité : O(1), le tas n'est pas touché.
     */
    annuler(id: number): boolean {
      verifierEntier(id, "l'identifiant");
      return enCours.delete(id);
    },

    /**
     * Déclenche le tour : sort du tas, dans l'ordre, toutes les entrées
     * d'échéance inférieure ou égale au tour. Une entrée valide (minuterie en
     * cours, bonne version) donne un déclenchement, et la minuterie quitte les
     * minuteries en cours ; une entrée périmée est jetée sans bruit.
     * @returns les identifiants déclenchés, par échéance puis par rang
     * Cas limites : un tour sans rien rend [] ; un saut de plusieurs tours ne
     * perd rien ; un tour qui recule ou se répète lève une RangeError.
     * Complexité : O(k log n), k entrées sorties du tas, périmées comprises.
     */
    declencherTour(tour: number): number[] {
      verifierEntier(tour, "le tour");
      if (tour <= dernierTour) {
        throw new RangeError(`Brique 2 : le tour ${tour} n'avance pas`);
      }
      dernierTour = tour;
      const declenchees: number[] = [];
      while (tas.length > 0 && (tas[0] as Entree).echeance <= tour) {
        const entree = retirerRacine(tas);
        const etat = enCours.get(entree.id);
        if (etat === undefined || etat.version !== entree.version) continue;
        enCours.delete(entree.id);
        declenchees.push(entree.id);
      }
      return declenchees;
    },
  };
  return minuteries;
};

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-4/src/brique2-minuteries/tas.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/src/brique2-minuteries/index.ts`

```
// Brique 2 : déclencher les minuteries à l'heure. Responsable : Louis Scarfone.
//
// Ce fichier choisit l'approche que la boucle des tours et les tests utilisent,
// sous le nom fixé par CreerMinuteries dans src/contrat.ts. Pour l'instant,
// seule l'approche A existe : le tas binaire avec entrées périmées (tas.ts).
// La file à seaux et le tri complet viendront dans leurs propres fichiers.

import type { CreerMinuteries } from "../contrat.ts";
import { creerMinuteriesTas } from "./tas.ts";

/**
 * Fabrique de la brique 2 : rend un objet des minuteries vide (armer, reporter,
 * annuler, déclencher le tour). Branchée sur l'approche A, le tas binaire.
 */
export const creerMinuteries: CreerMinuteries = creerMinuteriesTas;

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-4/src/brique2-minuteries/index.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && npm run verifier 2>&1 | grep -v "^# Subtest\|^ *✔" | tail -60
```

Résultat :

```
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
▶ brique 2 : l'instance de référence (8 minuteries sur 6 tours)
▶ brique 2 : le report et l'annulation
▶ brique 2 : armer
▶ brique 2 : l'échéance déjà passée
▶ brique 2 : le tour
▶ brique 2 : les entrées mal formées
▶ brique 2 : le test de propriété contre le modèle naïf
▶ la détection elle-même
▶ le dépôt
ℹ tests 68
ℹ suites 17
ℹ pass 68
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 113.79025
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
ℹ  brique2-minuteries  |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   tas.ts             | 100.00 |   100.00 |  100.00 | 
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
```

### Réponse de l'agent (14:52:33 UTC)

Tout passe : le lint, les types, 68 tests sur 68, couverture à 100 %. Je commite et je pousse.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && git add src/brique2-minuteries/tas.ts src/brique2-minuteries/index.ts && git commit -q -F - <<'EOF'
feat(brique2): tas binaire avec entrées périmées

Approche A de la fiche de cadrage : une version par minuterie, les reports
et les annulations laissent des entrées périmées sautées à la sortie, sans
compactage du tas. Branchée sous creerMinuteries.

Closes #4

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/4-brique2-minuteries 2>&1 | tail -2 && git log --oneline -4 && git show --stat HEAD | tail -4
```

Résultat :

```
   f7e3758..08f5008  feat/4-brique2-minuteries -> feat/4-brique2-minuteries
branch 'feat/4-brique2-minuteries' set up to track 'origin/feat/4-brique2-minuteries'.
08f5008 feat(brique2): tas binaire avec entrées périmées
b704363 Merge commit '5f1a713' into feat/4-brique2-minuteries
f7e3758 test(brique2): instance de référence, cas limites et modèle naïf
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste

 src/brique2-minuteries/index.ts |  13 ++-
 src/brique2-minuteries/tas.ts   | 246 ++++++++++++++++++++++++++++++++++++++++
 2 files changed, 253 insertions(+), 6 deletions(-)
```

### Réponse de l'agent (14:52:56 UTC)

L'approche A (le tas binaire) est écrite et branchée sous `creerMinuteries`. `npm run verifier` passe en entier, c'est commité et poussé sur `feat/4-brique2-minuteries`. Je n'ai pas touché au test.

## 1. Commits et fichiers

```
08f5008 feat(brique2): tas binaire avec entrées périmées      (Closes #4)
b704363 Merge commit '5f1a713' into feat/4-brique2-minuteries
f7e3758 test(brique2): instance de référence, cas limites et modèle naïf
```
- `src/brique2-minuteries/tas.ts` (nouveau, 246 lignes)
- `src/brique2-minuteries/index.ts` (il branche `creerMinuteries = creerMinuteriesTas`)

Ma branche avait déjà deux commits non poussés : le commit de fusion `b704363` et celui qu'il ramène, `5f1a713` (venu de main). Mon push les a envoyés avec le mien.

## 2. Tests

`npm run verifier` : le lint et les types passent, puis 68 tests sur 68 (dont tous ceux de la brique 2, y compris le test de propriété sur 600 opérations). La couverture est de 100 % en lignes, branches et fonctions, sur tous les fichiers, `tas.ts` compris.

## 3. Les fonctions

- **`passeAvant(a, b)`** : dit si l'entrée a sort avant b, d'abord par échéance, puis par rang si l'échéance est la même. O(1).
- **`pousser(tas, entree)`** : ajoute l'entrée à la fin du tableau, puis la fait remonter tant qu'elle passe avant son parent. O(log n), où n compte toutes les entrées du tas, périmées comprises.
- **`retirerRacine(tas)`** : rend la racine, met la dernière entrée à sa place et la fait descendre vers le meilleur de ses deux enfants. O(log n). Si le tas ne contenait qu'une entrée, elle est rendue directement.
- **`verifierEntier(valeur, nom)`** : `TypeError` si ce n'est pas un nombre (y compris `3n`), `RangeError` si ce n'est pas un entier sûr d'au moins 0 (négatif, 1.5, NaN, Infinity, au-dessus de 2^53 − 1). Les messages sont mot pour mot ceux du contrat. O(1).
- **`verifierPasPassee(echeance)`** : `RangeError` si l'échéance est inférieure ou égale au dernier tour déclenché. Ce dernier tour vaut −1 au départ, donc l'échéance 0 est permise avant le premier tour. O(1).
- **`armer`** : vérifie l'identifiant puis l'échéance, refuse une minuterie déjà en cours puis une échéance passée, donne le rang suivant et une version neuve, et pousse une entrée. O(log n). Réarmer après un déclenchement ou une annulation donne un nouveau rang.
- **`reporter`** : rend `false` si la minuterie n'est pas en cours. Sinon, il vérifie que l'échéance n'est pas passée, donne une version neuve, garde le rang et pousse une nouvelle entrée ; l'ancienne devient périmée. O(log n).
- **`annuler`** : retire la minuterie de la liste des minuteries en cours sans toucher au tas, et rend `true` ou `false`. O(1).
- **`declencherTour`** : vérifie que le tour est bien formé et qu'il avance, puis sort du tas toutes les entrées dont l'échéance est au plus le tour. Une entrée dont la minuterie n'est plus en cours, ou dont la version n'est plus la bonne, est sautée. O(k log n) pour k entrées sorties, périmées comprises.

Il n'y a pas de compactage : un commentaire en tête de `tas.ts` explique que la prédiction de la fiche porte justement sur la croissance du tas.

## 4. Choix au-delà de la consigne, et doutes

- **Reporter une minuterie absente** : `reporter` sur une minuterie inconnue, déjà déclenchée ou annulée rend `false` même si l'échéance est déjà passée. L'erreur « échéance déjà passée » ne vaut que pour une minuterie en cours. Les arguments mal formés lèvent toujours leur erreur. C'est écrit dans le commentaire de la fabrique.
- **Ordre des deux erreurs d'`armer`** : quand une minuterie est en cours *et* que l'échéance est passée, « déjà en cours » passe avant « déjà passée ». Le contrat ne tranche pas et aucun test ne tombe sur ce cas. J'ai suivi l'ordre des paramètres : l'état de l'identifiant, puis celui de l'échéance.
- **Compteur de versions** : il est commun à toutes les minuteries, pas propre à chacune. Chaque minuterie garde bien sa version à elle, mais un numéro n'est jamais donné deux fois. Une entrée laissée par une minuterie annulée ne peut donc jamais redevenir valable après un réarmement.

## 5. Ligne proposée pour `JOURNAL_IA.md`

| 2026-12-02 | Brique 2 | Demandé : l'approche A (tas binaire, entrées périmées avec une version par minuterie) pour faire passer `tests/brique2.test.ts` sans le modifier. Gardé : un tas en tableau avec ses deux fonctions de remontée et de descente, une table des minuteries en cours avec leur version et leur rang, aucun compactage. Rejeté : un compteur de versions propre à chaque minuterie, remplacé par un compteur commun pour qu'aucune version ne revienne. Erreur trouvée : aucune, tous les tests verts du premier coup. |
