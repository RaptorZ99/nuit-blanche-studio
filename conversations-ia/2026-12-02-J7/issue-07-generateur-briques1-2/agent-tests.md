# Conversation IA - agent de tests (Claude Opus 5.5)

- Agent : agent de tests (Claude Opus 5.5)
- Effort : high
- Issue : #7 - Générateur, petite échelle : comptes, recherches, minuteries
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:57:04 UTC)

Tu es l'**agent de tests** de l'issue #7 (le générateur de données des briques 1 et 2 : comptes, recherches, minuteries, événements) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur (règles, prototypes du 29 novembre, paramètres des briques 1 et 2) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7` (chemin avec espaces : guillemets). Branche `feat/7-generateur-comptes-minuteries`, qui part de la branche du contrat, pas encore fusionnée dans `main` : c'est voulu. Lance `npm ci`. Auteur des commits : l'identité par défaut du dépôt.

## Ta mission

`gh issue view 7 -R RaptorZ99/nuit-blanche-studio`, puis dans `src/contrat.ts` : `Volumes`, `VOLUMES`, `Compte`, `RecherchePseudo`, `NatureSaisie`, `FORME_PSEUDO`, `MinuterieDepart`, `EvenementMinuterie`, `SORTES_MINUTERIE`, `TAILLE_ROUE`, `Alea`, `GenererBrique1`, `GenererBrique2`, `DonneesBrique1`, `DonneesBrique2`, et la description de la brique 2 (`Minuteries`) pour savoir ce qu'un événement a le droit de faire. Regarde les fonctions vides `bench/generateur/brique1.ts` et `brique2.ts`, et l'aléa `bench/generateur/alea.ts`. Lis `README.md` (« Les données », « Les cas limites »).

Tu écris deux fichiers, et rien d'autre : `tests/generateur-brique1.test.ts` et `tests/generateur-brique2.test.ts`. Chaque test appelle le module avec `creerAlea(2026, "brique1")` (ou `"brique2"`) et `VOLUMES.petite`, une seule fois par fichier quand c'est possible (la génération de 50 000 objets doit rester rapide dans les tests).

**Brique 1** : le nombre de comptes et de recherches selon les volumes ; identifiants distincts ; chaque pseudo respecte `FORME_PSEUDO` ; unicité sans tenir compte de la casse ; une part visible de pseudos décorés ; des paires de pseudos à une lettre près (au moins la paire fabriquée exprès) ; recherches triées par tour, une tous les 5 tours, tours dans [0, 400) ; parts exactes des natures (70 % avec faute, 20 % exactes, 10 % introuvables : 56, 16 et 8 sur 80) ; une saisie exacte est exactement le pseudo du compte visé ; une saisie avec faute vise un compte qui existe, diffère de son pseudo, n'est le pseudo d'aucun compte (à la casse près), et se trouve à une faute du pseudo visé (lettre oubliée, en trop, remplacée, deux voisines inversées, ou majuscule changée : écris dans le test une petite fonction qui le vérifie sans calcul de distance générale) ; une saisie introuvable n'a pas de compte visé et n'est le pseudo d'aucun compte ; les cas limites du README : une saisie d'une seule lettre, deux pseudos à une lettre près, une saisie introuvable ; les cinq sortes de faute sont toutes présentes.

**Brique 2** : le nombre de minuteries de départ selon les volumes ; identifiants distincts ; sortes du contrat, avec les parts annoncées (la moitié de recharges, un tiers d'effets, le reste, quelques remises à zéro) à une tolérance que tu justifies ; échéances de départ d'au moins 0... regarde ce que dit le contrat sur le premier tour ; durées plausibles par sorte (20 tours par seconde) ; au moins une échéance au-delà de `TAILLE_ROUE` ; événements triés par tour, tours dans [0, 400), actions du contrat, nouvelle échéance présente quand il le faut ; **cohérence** : le test rejoue toute l'histoire avec un petit modèle naïf écrit dans le test (une table « identifiant vers échéance », et à chaque tour : appliquer les événements du tour, puis retirer les minuteries échues) et prouve qu'on n'arme jamais une minuterie en cours, qu'aucune échéance n'est déjà passée, et qu'on ne reporte ni n'annule une minuterie absente, sauf le cas limite voulu ; les taux observés sur les 400 tours (réarmement proche de 60 % des déclenchées, reports proches d'un sur 1 000 par tour, annulations proches d'une sur 5 000 par tour) à une tolérance justifiée ; le nombre de minuteries en cours reste proche du volume tout au long du rejeu ; les cas limites du README : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée, une échéance au-delà de 10 minutes, une annulation suivie d'un réarmement du même identifiant.

**Pour les deux** : même graine et même flux donnent des données identiques (`deepStrictEqual` sur deux appels) ; une autre graine donne d'autres données ; aucun nombre à virgule ; arguments mal formés (volumes absents ou négatifs) selon ce que dit le contrat.

Les tests doivent échouer parce que les fonctions vides lèvent « Générateur brique 1 : à implémenter (issue #7) » (et brique 2). `npm run lint` et `npm run types` passent. Commit `test(generateur): comptes, recherches, minuteries et événements`, push.

Si le contrat est ambigu ou te semble faux, ne le modifie pas : écris le test selon la lecture la plus naturelle et signale-le dans ton rapport.

### Outil : Bash

```bash
cat "<tmp-session>/scratchpad/briefs/regles-communes-agents.md"; echo ======; cat "<tmp-session>/scratchpad/briefs/generateur.md"
```

Résultat :

```
# Règles communes aux agents de la séance J7 (2 décembre 2026)

Ce fichier complète la consigne que l'orchestrateur t'a donnée. Lis-le en entier avant de commencer.

## Le projet en trois lignes

Dépôt `RaptorZ99/nuit-blanche-studio`, projet scolaire de M2 (EFREI Bordeaux, équipe Les Loubards). On simule le serveur d'un jeu en ligne : quatre briques algorithmiques se partagent un tour de 50 ms, un générateur à graine fabrique les données, une boucle rejoue 400 tours et les chronomètre. Après la remise, un testeur essaiera de casser le code (valeurs nulles, négatives, extrêmes, entrées mal formées), et chaque étudiant devra expliquer et modifier sa brique en direct devant un jury.

## À lire dans ton worktree avant d'écrire

`CLAUDE.md` (règles du projet, à suivre à la lettre), `CONTRIBUTING.md`, `src/contrat.ts` (le contrat : types, signatures, constantes, erreurs attendues), ton issue (`gh issue view <n> -R RaptorZ99/nuit-blanche-studio`), et les passages du cadrage qu'elle cite (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `README.md`). Lance `npm ci` si `node_modules/` manque.

## Ce que tu ne fais jamais

- Toucher à `main`, fusionner, ouvrir ou fermer une pull request ou une issue : l'orchestrateur s'en charge.
- Modifier un fichier hors de la liste « Fichiers » de ton issue. En particulier : `src/contrat.ts`, `package.json`, `tsconfig.json`, `biome.json`, `.github/`, `CLAUDE.md`, `CONTRIBUTING.md`, `README.md`, `BACKLOG.md`, et les dossiers des autres briques.
- Ajouter une dépendance npm.
- Changer une approche, un seuil, un volume ou une prédiction du cadrage. Si le cadrage ou le contrat te semble faux ou incomplet, tu ne tranches pas : tu fais le choix le plus prudent, tu le signales dans ton rapport, ou tu t'arrêtes si tu es bloqué.
- `git commit --no-verify`, `--amend` après un push, push forcé, `git stash`.

## Le code

- TypeScript strict, imports avec l'extension `.ts`, tests avec `node:test` et `node:assert/strict`.
- Aucun aléa sans graine : jamais `Math.random`. Pour un tirage, `creerAlea(graine, flux)` de `bench/generateur/alea.ts`, graine 2026. Aucune lecture d'horloge dans les briques ni dans le générateur.
- Chaque fonction porte un commentaire pédagogique en français simple, avec les accents : ce qu'elle fait, pourquoi elle existe, ses paramètres, ce qu'elle renvoie, sa complexité quand elle compte. Explique le pourquoi, ne paraphrase pas le code.
- Du code simple, qu'un étudiant peut expliquer et modifier en direct : des boucles et des tableaux, pas de génériques savants ni de métaprogrammation. Noms en français, sans accents dans les identifiants.
- Les entrées se valident à la frontière (l'appel public), jamais dans une boucle chaude. Les erreurs sont explicites : `TypeError` pour un mauvais type, `RangeError` pour une valeur hors bornes, message en français qui nomme la valeur fautive.
- Pas de code mort, pas de `console.log` oublié, pas de `any`.
- `npm run verifier` (lint, types, tests, couverture 90 % lignes, 85 % 
[… 11585 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && git status && git log --oneline -5 && gh issue view 7 -R RaptorZ99/nuit-blanche-studio && ls bench/generateur tests && cat bench/generateur/brique1.ts bench/generateur/brique2.ts bench/generateur/alea.ts
```

Résultat :

```
On branch feat/7-generateur-comptes-minuteries
Your branch is up to date with 'origin/feat/2-contrat-briques-vides'.

nothing to commit, working tree clean
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
title:	Générateur, petite échelle : comptes, recherches, minuteries
state:	OPEN
author:	RaptorZ99 ([nom affiché])
labels:	commun
comments:	0
assignees:	RaptorZ99 ([nom affiché])
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	7
--
## Contexte

Ticket du sprint 1 (`FICHE_DE_CADRAGE.md` §5) : « Le générateur, échelle petite, graine 2026 : les comptes, les recherches et les minuteries », fini quand « deux lancements donnent la même empreinte `shasum` ». J7 (critère 2 de ce soir) : « Le générateur produit la petite échelle, avec sa graine. »

## Objectif

Les données des briques 1 et 2 à la petite échelle : comptes, recherches, minuteries de départ, événements de minuterie.

## Critères d'acceptation

- `bench/generateur/brique1.ts` : 50 000 comptes (identifiant, pseudo) et 80 recherches (une tous les 5 tours sur 400 tours : numéro du tour, texte tapé, identifiant du compte visé ou vide).
  - Pseudos de 3 à 16 caractères (lettres, chiffres, tiret bas), uniques sans tenir compte de la casse, faits de syllabes de jeu, souvent décorés (chiffres, tirets bas, xX_..._Xx), beaucoup se ressemblant à une lettre près.
  - Saisies : 70 % avec une faute (lettre oubliée, en trop, remplacée, deux lettres inversées, majuscule), 20 % exactes, 10 % introuvables.
  - Cas limites présents : une saisie introuvable, deux pseudos à une lettre près, une saisie d'une seule lettre.
- `bench/generateur/brique2.ts` : 50 000 minuteries en cours au tour 0 (identifiant, joueur, sorte, tour d'échéance) et leurs événements sur 400 tours (tour, action, identifiant, joueur, nouvelle échéance).
  - La moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. Un tour dure 50 ms.
  - À chaque tour, 60 % des minuteries déclenchées sont réarmées, une minuterie sur 1 000 est reportée, une sur 5 000 est annulée.
  - Les événements sont cohérents avec le contrat : on ne reporte ni n'annule une minuterie absente, sauf le cas limite voulu.
  - Cas limites présents : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée, une échéance au-delà de 10 minutes (12 000 tours), une annulation suivie d'un réarmement.
- Même graine, mêmes fichiers, à l'octet près ; une autre graine donne d'autres fichiers.
- Le générateur n'écrit que des données : aucun algorithme des briques
[… 13376 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && wc -l src/contrat.ts && grep -n "Volumes\|VOLUMES\|Compte\b\|RecherchePseudo\|NatureSaisie\|FORME_PSEUDO\|MinuterieDepart\|EvenementMinuterie\|SORTES_MINUTERIE\|TAILLE_ROUE\|GenererBrique\|DonneesBrique\|interface Minuteries\|NOMBRE_TOURS\|TOURS_PAR" src/contrat.ts | head -60
```

Résultat :

```
     905 src/contrat.ts
40:export const NOMBRE_TOURS = 400;
43:export const TOURS_PAR_SECONDE = 20;
106:export interface Volumes {
134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
166:export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;
175:export interface Compte {
178:  /** Le pseudo, de la forme FORME_PSEUDO. */
187:export type NatureSaisie = "exacte" | "faute" | "introuvable";
190:export interface RecherchePseudo {
191:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
196:  nature: NatureSaisie;
207:export const SORTES_MINUTERIE: readonly SorteMinuterie[] = [
216:export interface MinuterieDepart {
234:export interface EvenementMinuterie {
235:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
248:export const TAILLE_ROUE = 12_000;
308:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
380:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
401:  comptes: Compte[];
402:  recherches: RecherchePseudo[];
403:  minuteriesDepart: MinuterieDepart[];
404:  evenementsMinuterie: EvenementMinuterie[];
490: *   la forme FORME_PSEUDO), avec un message qui commence par
495:export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;
521:export interface Minuteries {
698:export interface DonneesBrique1 {
699:  comptes: Compte[];
700:  recherches: RecherchePseudo[];
704:export type GenererBrique1 = (alea: Alea, volumes: Volumes) => DonneesBrique1;
707:export interface DonneesBrique2 {
708:  minuteriesDepart: MinuterieDepart[];
709:  evenementsMinuterie: EvenementMinuterie[];
717:export type GenererBrique2 = (alea: Alea, volumes: Volumes) => DonneesBrique2;
720:export interface DonneesBrique3 {
726:export type GenererBrique3 = (alea: Alea, volumes: Volumes) => DonneesBrique3;
729:export interface DonneesBrique4 {
735:export type GenererBrique4 = (alea: Alea, volumes: Volumes) => DonneesBrique4;
848:   * Nombre de tours à rejouer, entier d'au moins 1 : NOMBRE_TOURS en vrai, moins
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/src/contrat.ts`

Résultat :

```
1	// Le contrat entre les briques (issue #2).
2	//
3	// Ce fichier dit ce que chaque pièce reçoit et rend : les données que le
4	// générateur écrit, la signature de chaque brique, celles du générateur, du
5	// harness et de la boucle des tours, et les constantes du cadrage. Il ne
6	// contient aucun algorithme : seulement des types et des constantes.
7	//
8	// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
9	// même temps, chacun dans son dossier. Tant que chacun respecte ce fichier, les
10	// pièces s'assemblent sans que personne touche au code d'un autre. Le changer
11	// est une décision de l'équipe (propriétaire : Louis Scarfone, CONTRIBUTING.md).
12	//
13	// Règles communes à toutes les pièces
14	// -----------------------------------
15	// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
16	//   ni NaN, ni Infinity, ni 1.5, ni plus grand que 2^53 - 1.
17	// - Les indices et les tours se comptent à partir de 0.
18	// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
19	//   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
20	//   quand le type est bon mais la valeur n'est pas permise (non entière,
21	//   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
22	//   armer une minuterie déjà en cours). Le message est en français et commence
23	//   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24	//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
25	//   pour les autres, seul le début est imposé.
26	// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
27	//   trouvée donne l'erreur.
28	// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
29	//   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
30	// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
31	
32	// =============================================================================
33	// Les constantes du cadrage
34	// =============================================================================
35	
36	/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
37	export const GRAINE = 2026;
38	
39	/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
40	export const NOMBRE_TOURS = 400;
41	
42	/** Le serveur recalcule le monde vingt fois par seconde. */
43	export const TOURS_PAR_SECONDE = 20;
44	
45	/** Durée d'un tour, en millisecondes : 1 000 / 20. */
46	export const DUREE_TOUR_MS = 50;
47	
48	/**
49	 * Une valeur par brique : un temps, un budget, une somme de contrôle...
50	 *
51	 * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
52	 * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53	 * entre villes (brique 4).
54	 */
55	export interface ParBrique {
56	  recherches: number;
57	  minuteries: n
[… 8116 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/src/contrat.ts`

Résultat :

```
480	
481	/**
482	 * Fabrique de la brique 1 : reçoit tous les comptes une fois, hors du tour (un
483	 * index peut s'y construire), et rend l'objet de recherche.
484	 *
485	 * Erreurs :
486	 * - comptes qui n'est pas un tableau : TypeError
487	 *   « Brique 1 : les comptes doivent être un tableau » ;
488	 * - un compte mal formé : TypeError (pas un objet, id pas un nombre, pseudo pas
489	 *   une chaîne) ou RangeError (id pas un entier d'au moins 0, pseudo qui n'a pas
490	 *   la forme FORME_PSEUDO), avec un message qui commence par
491	 *   « Brique 1 : le compte d'indice <i> ».
492	 * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
493	 * jamais deux pseudos se confondaient, l'identifiant départagerait.
494	 */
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
539	   * 
[… 9032 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && grep -n "^#" README.md; awk '/^## Les données/,/^## Les commandes/' README.md | head -80; grep -n -i "cas limite" -A25 README.md | head -60
```

Résultat :

```
1:# Nuit Blanche Studio - le serveur de Terres d'Estuaire
7:## La commande unique
18:## Vérifier le dépôt
28:## La machine
32:## Les trois échelles
42:## Les données
60:## Le dépôt
## Les données

Toutes les données sont générées par `bench/generer.ts` avec une graine fixe : aucune donnée ouverte, aucune donnée réelle. Les fichiers vont dans `data/<échelle>/`, qui n'est pas commité. Deux lancements avec la même graine donnent les mêmes empreintes (`shasum data/petite/*.json`).

Ce qui rend les données réalistes :

- Les pseudos sont faits de syllabes de jeu, souvent décorés (chiffres, tirets bas, xX_..._Xx), et beaucoup se ressemblent à une lettre près. Les saisies : 70 % avec une faute (lettre oubliée, en trop, remplacée, deux lettres inversées, majuscule), 20 % exactes, 10 % introuvables.
- Les minuteries : la moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. À chaque tour, 60 % des minuteries déclenchées sont réarmées, une minuterie sur 1 000 est reportée et une sur 5 000 est annulée.
- La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre.
- Les coffres de banque : des objets de 0,1 à 35 kg ; 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires. La valeur de revente vaut le poids multiplié par un coefficient de rareté et par un tirage à part pour chaque ville : elle n'est donc jamais égale au poids. Les montures : 30 % sac seul (50 kg), 35 % cheval (200 kg), 25 % mule (450 kg), 10 % bœuf de trait (1 550 kg).

Les cas limites, présents dès la petite échelle :

- Brique 1 : une saisie introuvable, deux pseudos à une lettre près, une saisie d'une seule lettre.
- Brique 2 : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée, une échéance au-delà de 10 minutes, une annulation suivie d'un réarmement.
- Brique 3 : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
- Brique 4 : un objet plus lourd que l'inventaire, un coffre vide, un inventaire qui emporte tout le coffre, deux objets au même ratio.

## Le dépôt

- `src/` : une brique par dossier (`brique1-recherche`, `brique2-minuteries`, `brique3-chemins`, `brique4-transfert`) et `serveur/`, la boucle des tours qui assemble les quatre briques.
- `bench/` : le générateur, le harness, les CSV et les courbes.
- `tests/` : l'instance de référence de chaque brique et les cas extrêmes.
- `adr/` : un ADR par brique.
- `conversations-ia/` et `JOURNAL_IA.md` : nos échanges avec l'IA.
53:Les cas limites, présents dès la petite échelle :
54-
55-- Brique 1 : une saisie introuvable, deux pseudos à une lettre près, une saisie d'une seule lettre.
56-- Brique 2 : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée, une 
[… 826 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 1,80p tests/generer.test.ts; cat package.json | head -40; ls node_modules >/dev/null 2>&1 && echo HAS_NODE_MODULES; P=<tmp-session>/scratchpad/prototypes; cat $P/sonde1-pseudos.ts | head -80
```

Résultat :

```
// Tests de l'entrée du générateur (bench/generer.ts, issue #2).
//
// Les quatre modules du générateur sont encore vides : ces tests leur
// substituent de faux modules, minuscules mais qui tirent dans leur aléa. On
// vérifie ainsi ce que fait l'entrée elle-même : lire les arguments, donner à
// chaque module son propre flux, écrire un JSON par sorte d'objet, toujours à
// l'octet près, et s'arrêter proprement sur un module vide. Les fichiers sont
// écrits dans un dossier temporaire du système, jamais dans le dépôt.

import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import {
  analyserArguments,
  ErreurUsage,
  ecrireDonnees,
  fabriquerDonnees,
  type Generateurs,
  generer,
  principal,
  RACINE,
  versJson,
} from "../bench/generer.ts";
import { aImplementer } from "../src/a-implementer.ts";
import { FICHIERS, VOLUMES, type Volumes } from "../src/contrat.ts";

const TEMPORAIRE = mkdtempSync(join(tmpdir(), "nbs-generer-"));
after(() => rmSync(TEMPORAIRE, { recursive: true, force: true }));

/** Un dossier neuf sous le dossier temporaire, pour qu'aucun test n'en gêne un autre. */
let compteurDossiers = 0;
function dossierNeuf(): string {
  compteurDossiers++;
  return join(TEMPORAIRE, `essai-${compteurDossiers}`);
}

const PETITE = VOLUMES.petite as Volumes;

/**
 * De faux modules : chacun tire un ou deux nombres dans son aléa, si bien que
 * leurs fichiers changent avec la graine, et note ce qu'il a reçu.
 */
function fauxGenerateurs(recu: { premierTirage: Record<string, number>; volumes: Volumes[] }) {
  const generateurs: Generateurs = {
    brique1: (alea, volumes) => {
      recu.premierTirage.brique1 = alea.reel();
      recu.volumes.push(volumes);
      return {
        comptes: [{ id: 0, pseudo: `Brume${alea.entier(0, 9999)}` }],
        recherches: [{ tour: 0, saisie: "Brum", nature: "faute", compteVise: 0 }],
      };
    },
    brique2: (alea, volumes) => {
      recu.premierTirage.brique2 = alea.reel();
      recu.volumes.push(volumes);
      return {
        minuteriesDepart: [{ id: 0, joueur: 0, sorte: "recharge", echeance: alea.entier(1, 400) }],
        evenementsMinuterie: [],
      };
    },
    brique3: (alea, volumes) => {
      recu.premierTirage.brique3 = alea.reel();
      recu.volumes.push(volumes);
      return {
        carte: { largeur: 2, hauteur: 2, lignes: [alea.choisir(["PP", "PM"]), "EP"] },
        demandesChemin: [{ tour: 0, monstre: 0, caseMonstre: 0, caseJoueur: 3 }],
      };
    },
    brique4: (alea, volumes) => {
      recu.premierTirage.brique4 = alea.reel();
      recu.volumes.push(volumes);
      return { coffres: [], demandesTransfert: [] };
    },
  };
  return generateurs;
}

{
  "name": "nuit-blanche-studio",
  "version": "1.0.0",
  "pri
[… 6425 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && (npm ci >/dev/null 2>&1 && echo NPM_OK) ; cat src/a-implementer.ts | tail -20; git fetch -q origin; git branch -r; cat biome.json | head -40
```

Résultat :

```
NPM_OK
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
  origin/HEAD -> origin/main
  origin/feat/10-harness
  origin/feat/2-contrat-briques-vides
  origin/feat/3-brique1-recherche
  origin/feat/4-brique2-minuteries
  origin/feat/5-brique3-chemins
  origin/feat/6-brique4-transfert
  origin/main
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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && grep -rn "tousLesTours" --include=*.ts src bench tests | grep -v "^src/contrat.ts:9[0-9]" | head; grep -n "Les volumes" -A30 CAHIER_DES_CHARGES.md | head -50; P=<tmp-session>/scratchpad/prototypes; head -40 $P/sonde2-minuteries.ts
```

Résultat :

```
(eval):1: no matches found: --include=*.ts
42:## Les volumes et les trois échelles
43-
44-Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic. La capacité de l'inventaire ne dépend pas de l'échelle : 30 % des joueurs ont le sac seul, 35 % un cheval, 25 % une mule et 10 % un bœuf de trait.
45-
46-| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Recherches de pseudo par tour | Minuteries en cours | Carte | Chemins demandés par tour | Transferts par tour | Objets dans le coffre |
47-| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
48-| Petite | le serveur de test du studio | 5 000 | 50 000 | une tous les 5 tours | 50 000 | 128 x 128, soit 16 384 cases | 20 | un tous les 2 tours | 10 à 50 |
49-| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 | 500 000 | 2 | 500 000 | 512 x 512, soit 262 144 cases | 200 | 5 | 50 à 200 |
50-| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 20 | 5 000 000 | 2 048 x 2 048, soit 4 194 304 cases | 2 000 | 50 | 200 à 1 000 |
51-
52-## Les données
53-
54-Le générateur, à graine fixe, produit :
55-
56-- Compte : identifiant, pseudo.
57-- Recherche : numéro du tour, texte tapé (exact, avec une faute ou introuvable), identifiant du compte visé (vide si introuvable).
58-- Minuterie de départ : identifiant, joueur, sorte (recharge, effet, réapparition, récolte, remise à zéro quotidienne), tour d'échéance.
59-- Événement de minuterie : numéro du tour, action (armer, reporter ou annuler), identifiant de la minuterie, joueur, nouveau tour d'échéance.
60-- Carte : largeur, hauteur, terrain de chaque case.
61-- Demande de chemin : numéro du tour, identifiant du monstre, case du monstre, case du joueur poursuivi.
62-- Coffre de banque : identifiant, joueur, ville, liste d'objets ; chaque objet a un nom, un poids en hectogrammes, une rareté et sa valeur de revente en pièces d'or dans chaque ville.
63-- Demande de transfert : numéro du tour, joueur, coffre de départ (ville A), ville d'arrivée B, monture, capacité de l'inventaire en hectogrammes.
64-
65-Les instances de référence, écrites à la main dans tests/ :
66-
67-- Brique 1 : 15 comptes et 6 saisies.
68-- Brique 2 : 8 minuteries sur 6 tours.
69-- Brique 3 : une carte de 6 x 6 cases et 3 demandes de chemin.
70-- Brique 4 : un coffre de 6 objets et deux demandes de transfert, avec deux capacités d'inventaire différentes.
71-
72-## Ce qui reste libre
import { graine, p95, med } from "./alea.ts";
// N minuteries actives ; à chaque tour : on déclenche celles qui arrivent à échéance (dans l'ordre échéance puis armement),
// 60 % sont réarmées (recharge), on reporte R minuteries au hasard (prolonger/retarder), on en annule C (déconnexions).
const N = Number(process.argv[2] ?? 500000); const TOURS = 2000;
function duree(r: () => number) { const x = r(); if (x < 0.5) return 40 + Math.floor(r() * 560); if (x < 0.85) return 600 + Math.floor(r() * 5400); return 1200 + Math.floor(r() * 10800); }
function scenario(seed: number) { return 
[… 3634 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique1.test.ts`

```
// Tests du générateur de la brique 1 : les comptes et les recherches de pseudo (issue #7).
//
// Le générateur ne contient aucune réponse de la brique : ces tests vérifient
// donc les données elles-mêmes, avec de petites fonctions écrites ici, sans
// calcul de distance générale (pas de Levenshtein) : on compare les chaînes
// caractère par caractère, ce qu'un étudiant refait au tableau.
//
// Ce qu'on attend à la petite échelle (VOLUMES.petite, graine 2026, flux « brique1 ») :
// - 50 000 comptes, numérotés de 0 à 49 999 (contrat, Compte) ;
// - une recherche tous les 5 tours sur 400 tours : 400 / 5 = 80 recherches,
//   aux tours 0, 5, 10... 395 ;
// - 70 % de saisies avec faute, 20 % exactes, 10 % introuvables. Sur 80 :
//   0,70 x 80 = 56, 0,20 x 80 = 16, 0,10 x 80 = 8 (56 + 16 + 8 = 80). On peut
//   compter, donc les parts sont exactes, sans tolérance.
//
// La génération de 50 000 comptes coûte un peu : on la fait une seule fois
// (fonction donnees()), et seulement au premier test qui en a besoin. Tant que
// le module est vide, chaque test échoue sur « à implémenter (issue #7) ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique1 } from "../bench/generateur/brique1.ts";
import {
  type DonneesBrique1,
  FORME_PSEUDO,
  GRAINE,
  NOMBRE_TOURS,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

const PETITE = VOLUMES.petite as Volumes;

/** Le début imposé des messages d'erreur du module (règle commune du contrat). */
const PREFIXE_ERREUR = /^Générateur brique 1 : /;

let enCache: DonneesBrique1 | null = null;

/**
 * Les données de la petite échelle, générées une seule fois pour tout le fichier.
 * On ne garde le résultat qu'en cas de succès : tant que le module est vide,
 * chaque test qui l'appelle échoue sur la même erreur « à implémenter ».
 */
function donnees(): DonneesBrique1 {
  if (enCache === null) enCache = genererBrique1(creerAlea(GRAINE, "brique1"), PETITE);
  return enCache;
}

/** Le pseudo en minuscules : l'unicité et les comparaisons ignorent la casse. */
function minuscules(texte: string): string {
  return texte.toLowerCase();
}

/** Le texte sans son caractère d'indice i. */
function sansLeCaractere(texte: string, i: number): string {
  return texte.slice(0, i) + texte.slice(i + 1);
}

/** Les cinq sortes de faute de frappe du cadrage. */
type SorteFaute = "oubli" | "ajout" | "remplacement" | "inversion" | "majuscule";

/**
 * Dit quelle faute unique transforme le pseudo en la saisie, ou null s'il n'y
 * en a pas exactement une.
 *
 * Pourquoi pas une distance d'édition : on veut savoir laquelle des cinq fautes
 * du cadrage a été faite, et chacune se reconnaît à la longueur et aux places où
 * les deux chaînes diffèrent :
 * - une lettre de moins : on retrouve la saisie en ôtant un caractère du pseudo ;
 * - une lettre de plus : on retrouve le pseudo en ôtant un caractère de la saisie ;
 * - même longueur, une seule place différente : majuscule changée si c'est la
 *   même lettre dans l'autre casse, lettre remplacée sinon ;
 * - même longueur, deux places voisines i et i + 1 croisées : lettres inversées.
 *
 * Complexité : O(n²) pour un oubli ou un ajout (n essais d'une copie de n
 * caractères), O(n) sinon ; n vaut au plus 17, c'est négligeable.
 */
function sorteDeFaute(saisie: string, pseudo: string): SorteFaute | null {
  if (saisie.length === pseudo.length - 1) {
    for (let i = 0; i < pseudo.length; i++) {
      if (sansLeCaractere(pseudo, i) === saisie) return "oubli";
    }
    return null;
  }
  if (saisie.length === pseudo.length + 1) {
    for (let i = 0; i < saisie.length; i++) {
      if (sansLeCaractere(saisie, i) === pseudo) return "ajout";
    }
    return null;
  }
  if (saisie.length !== pseudo.length) return null;
  const places: number[] = [];
  for (let i = 0; i < pseudo.length; i++) {
    if (saisie[i] !== pseudo[i]) places.push(i);
  }
  if (places.length === 1) {
    const i = places[0] as number;
    const a = saisie[i] as string;
    const b = pseudo[i] as string;
    return minuscules(a) === minuscules(b) ? "majuscule" : "remplacement";
  }
  if (places.length === 2) {
    const i = places[0] as number;
    const j = places[1] as number;
    if (j === i + 1 && saisie[i] === pseudo[j] && saisie[j] === pseudo[i]) return "inversion";
  }
  return null;
}

/**
 * Compte les pseudos qui ont au moins un voisin « à une lettre près » parmi les
 * comptes : même pseudo, casse ignorée, à une lettre remplacée, ajoutée ou ôtée.
 *
 * Pourquoi pas une comparaison de toutes les paires : 50 000 pseudos font plus
 * d'un milliard de paires. À la place, on fabrique pour chaque pseudo ses
 * « gabarits » : le pseudo avec une étoile à la place de la lettre i
 * (« br*me » pour « brume »). Deux pseudos de même longueur qui ne diffèrent que
 * par la lettre i ont le même gabarit. Pour une lettre de plus ou de moins, on
 * regarde si le pseudo privé de sa lettre i est lui-même un pseudo existant.
 * Les pseudos n'ont jamais d'étoile (FORME_PSEUDO) : un gabarit ne se confond
 * pas avec un pseudo.
 *
 * Complexité : O(N x L²) avec L au plus 16, sans paire comparée.
 */
function pseudosAvecVoisin(pseudos: readonly string[]): number {
  const tous = new Set<string>();
  for (const p of pseudos) tous.add(minuscules(p));
  const parGabarit = new Map<string, number>();
  for (const p of tous) {
    for (let i = 0; i < p.length; i++) {
      const gabarit = `${p.slice(0, i)}*${p.slice(i + 1)}`;
      parGabarit.set(gabarit, (parGabarit.get(gabarit) ?? 0) + 1);
    }
  }
  let avecVoisin = 0;
  for (const p of tous) {
    let trouve = false;
    for (let i = 0; i < p.length && !trouve; i++) {
      const gabarit = `${p.slice(0, i)}*${p.slice(i + 1)}`;
      if ((parGabarit.get(gabarit) ?? 0) > 1) trouve = true;
      if (tous.has(sansLeCaractere(p, i))) trouve = true;
    }
    if (trouve) avecVoisin++;
  }
  return avecVoisin;
}

/**
 * Parcourt toutes les valeurs d'un objet JSON et rend les nombres qui ne sont
 * pas des entiers sûrs (1.5, NaN, Infinity...). Le cadrage interdit les nombres
 * à virgule dans les données.
 */
function nombresNonEntiers(valeur: unknown, trouves: number[] = []): number[] {
  if (typeof valeur === "number") {
    if (!Number.isSafeInteger(valeur)) trouves.push(valeur);
  } else if (Array.isArray(valeur)) {
    for (const v of valeur) nombresNonEntiers(v, trouves);
  } else if (typeof valeur === "object" && valeur !== null) {
    for (const v of Object.values(valeur)) nombresNonEntiers(v, trouves);
  }
  return trouves;
}

describe("Générateur brique 1 : les comptes", () => {
  test("autant de comptes que le volume, numérotés de 0 à comptes - 1", () => {
    const { comptes } = donnees();
    assert.equal(comptes.length, PETITE.comptes);
    for (let i = 0; i < comptes.length; i++) {
      assert.equal(comptes[i]?.id, i, `le compte d'indice ${i} doit avoir l'identifiant ${i}`);
    }
  });

  test("chaque pseudo a la forme du contrat : 3 à 16 lettres, chiffres ou tirets bas", () => {
    for (const { id, pseudo } of donnees().comptes) {
      assert.match(pseudo, FORME_PSEUDO, `pseudo du compte ${id} : « ${pseudo} »`);
    }
  });

  test("les pseudos sont uniques sans tenir compte de la casse", () => {
    const vus = new Map<string, number>();
    for (const { id, pseudo } of donnees().comptes) {
      const cle = minuscules(pseudo);
      assert.equal(vus.has(cle), false, `« ${pseudo} » (compte ${id}) double le compte ${vus.get(cle)}`);
      vus.set(cle, id);
    }
  });

  // Le prototype du 29 novembre décore 55 % des pseudos : 35 % d'un nombre à la
  // fin, 10 % en xX_..._Xx, 10 % d'un tiret bas et d'un nombre. Un pseudo nu
  // n'est fait que de syllabes, donc de lettres seules. La borne de 16
  // caractères peut faire écarter des pseudos décorés trop longs et déplacer un
  // peu ces parts : on demande donc une fourchette large (40 à 70 % de décorés,
  // au moins 2 % pour chaque décoration), qui dit « souvent décorés » sans
  // dépendre de la façon dont le module traite les pseudos trop longs.
  test("une part visible des pseudos est décorée, avec chacune des trois décorations", () => {
    const { comptes } = donnees();
    let decores = 0;
    let xX = 0;
    let tiretNombre = 0;
    let nombreFinal = 0;
    for (const { pseudo } of comptes) {
      if (/[0-9_]/.test(pseudo)) decores++;
      if (pseudo.startsWith("xX_") && pseudo.endsWith("_Xx")) xX++;
      else if (/_[0-9]+$/.test(pseudo)) tiretNombre++;
      else if (/[A-Za-z][0-9]+$/.test(pseudo)) nombreFinal++;
    }
    const n = comptes.length;
    assert.ok(decores >= 0.4 * n && decores <= 0.7 * n, `${decores} pseudos décorés sur ${n}`);
    assert.ok(xX >= 0.02 * n, `${xX} pseudos en xX_..._Xx sur ${n}`);
    assert.ok(tiretNombre >= 0.02 * n, `${tiretNombre} pseudos en _nombre sur ${n}`);
    assert.ok(nombreFinal >= 0.02 * n, `${nombreFinal} pseudos finis par un nombre sur ${n}`);
  });

  // « Beaucoup se ressemblant à une lettre près » (README) : avec des syllabes
  // communes (« Darkafire », « Darkofire ») et des nombres de fin (« nox12 »,
  // « nox13 »), le hasard en produit des milliers. On demande au moins 1 % des
  // comptes, soit 500 : c'est la paire fabriquée exprès, plus de quoi rendre la
  // recherche difficile. Le cas limite du README (au moins une paire) est inclus.
  test("beaucoup de pseudos ont un voisin à une lettre près (le cas limite compris)", () => {
    const { comptes } = donnees();
    const avecVoisin = pseudosAvecVoisin(comptes.map((c) => c.pseudo));
    assert.ok(avecVoisin >= 2, "aucune paire de pseudos à une lettre près");
    assert.ok(avecVoisin >= 0.01 * comptes.length, `${avecVoisin} pseudos ont un voisin`);
  });
});

describe("Générateur brique 1 : les recherches", () => {
  test("une recherche tous les 5 tours, triées par tour, aux tours 0, 5... 395", () => {
    const { recherches } = donnees();
    const { nombre, tousLesTours } = PETITE.recherches;
    // 400 tours, une tous les 5 : ceil(400 / 5) x 1 = 80 recherches.
    const attendues = Math.ceil(NOMBRE_TOURS / tousLesTours) * nombre;
    assert.equal(recherches.length, attendues);
    assert.equal(attendues, 80);
    for (let i = 0; i < recherches.length; i++) {
      const tour = recherches[i]?.tour as number;
      assert.ok(Number.isSafeInteger(tour) && tour >= 0 && tour < NOMBRE_TOURS, `tour ${tour}`);
      assert.equal(tour % tousLesTours, 0, `la recherche ${i} tombe au tour ${tour}`);
      if (i > 0) assert.ok(tour >= (recherches[i - 1]?.tour as number), "recherches non triées");
    }
    const parTour = new Map<number, number>();
    for (const { tour } of recherches) parTour.set(tour, (parTour.get(tour) ?? 0) + 1);
    for (let tour = 0; tour < NOMBRE_TOURS; tour += tousLesTours) {
      assert.equal(parTour.get(tour), nombre, `nombre de recherches au tour ${tour}`);
    }
  });

  test("parts exactes des natures : 56 avec faute, 16 exactes, 8 introuvables", () => {
    const compte = { faute: 0, exacte: 0, introuvable: 0 };
    for (const { nature } of donnees().recherches) compte[nature]++;
    assert.deepEqual(compte, { faute: 56, exacte: 16, introuvable: 8 });
  });

  test("une saisie exacte est le pseudo du compte visé, casse comprise", () => {
    const { comptes, recherches } = donnees();
    for (const r of recherches) {
      if (r.nature !== "exacte") continue;
      assert.ok(r.compteVise !== null, `saisie exacte « ${r.saisie} » sans compte visé`);
      const vise = comptes[r.compteVise];
      assert.ok(vise !== undefined, `compte visé ${r.compteVise} inexistant`);
      assert.equal(r.saisie, vise.pseudo);
    }
  });

  // Attention à la majuscule changée : « darkFire » pour « DarkFire » redevient
  // le pseudo visé une fois la casse ignorée (la brique normalise la casse). La
  // règle « une saisie avec faute n'est jamais un pseudo existant » se lit donc
  // ainsi : la saisie n'est le pseudo exact d'aucun compte, et, casse ignorée,
  // elle ne retombe que sur le compte visé, et seulement pour une majuscule.
  test("une saisie avec faute vise un compte, à une seule faute de son pseudo, et n'est aucun pseudo", () => {
    const { comptes, recherches } = donnees();
    const exacts = new Set<string>();
    const parMinuscules = new Map<string, number>();
    for (const { id, pseudo } of comptes) {
      exacts.add(pseudo);
      parMinuscules.set(minuscules(pseudo), id);
    }
    for (const r of recherches) {
      if (r.nature !== "faute") continue;
      assert.ok(r.compteVise !== null, `saisie avec faute « ${r.saisie} » sans compte visé`);
      const vise = comptes[r.compteVise];
      assert.ok(vise !== undefined, `compte visé ${r.compteVise} inexistant`);
      assert.notEqual(r.saisie, vise.pseudo);
      assert.equal(exacts.has(r.saisie), false, `« ${r.saisie} » est le pseudo d'un compte`);
      const sorte = sorteDeFaute(r.saisie, vise.pseudo);
      assert.ok(sorte !== null, `« ${r.saisie} » n'est pas à une faute de « ${vise.pseudo} »`);
      const confondu = parMinuscules.get(minuscules(r.saisie));
      if (sorte === "majuscule") assert.equal(confondu, vise.id);
      else assert.equal(confondu, undefined, `« ${r.saisie} » est le pseudo du compte ${confondu}`);
    }
  });

  // Les cinq sortes sont à parts égales : 56 / 5 = 11,2 saisies chacune en
  // moyenne. Tirées au hasard, l'écart type vaut racine(56 x 0,2 x 0,8) ≈ 3 ;
  // la fourchette de 4 à 20 laisse plus de deux écarts types de chaque côté.
  test("les cinq sortes de faute sont présentes, à parts à peu près égales", () => {
    const { comptes, recherches } = donnees();
    const compte: Record<SorteFaute, number> = {
      oubli: 0,
      ajout: 0,
      remplacement: 0,
      inversion: 0,
      majuscule: 0,
    };
    for (const r of recherches) {
      if (r.nature !== "faute" || r.compteVise === null) continue;
      const vise = comptes[r.compteVise];
      if (vise === undefined) continue;
      const sorte = sorteDeFaute(r.saisie, vise.pseudo);
      if (sorte !== null) compte[sorte]++;
    }
    for (const [sorte, n] of Object.entries(compte)) {
      assert.ok(n >= 4 && n <= 20, `${n} fautes de sorte « ${sorte} » sur 56`);
    }
  });

  test("une saisie introuvable n'a pas de compte visé et n'est aucun pseudo, casse ignorée", () => {
    const { comptes, recherches } = donnees();
    const tous = new Set<string>();
    for (const { pseudo } of comptes) tous.add(minuscules(pseudo));
    for (const r of recherches) {
      assert.ok(r.saisie.length >= 1, "saisie vide");
      if (r.nature !== "introuvable") continue;
      assert.equal(r.compteVise, null);
      assert.equal(tous.has(minuscules(r.saisie)), false, `« ${r.saisie} » existe`);
    }
  });

  // Cas limite du README : une saisie d'une seule lettre. Un pseudo a au moins
  // 3 caractères : elle est forcément introuvable.
  test("cas limite : une saisie d'une seule lettre, introuvable", () => {
    const courtes = donnees().recherches.filter((r) => r.saisie.length === 1);
    assert.ok(courtes.length >= 1, "aucune saisie d'une seule lettre");
    for (const r of courtes) {
      assert.match(r.saisie, /^[A-Za-z]$/);
      assert.equal(r.nature, "introuvable");
      assert.equal(r.compteVise, null);
    }
  });
});

describe("Générateur brique 1 : reproductibilité et format", () => {
  test("même graine, même flux : données identiques", () => {
    const deuxieme = genererBrique1(creerAlea(GRAINE, "brique1"), PETITE);
    assert.deepStrictEqual(deuxieme, donnees());
  });

  test("une autre graine donne d'autres données", () => {
    const autre = genererBrique1(creerAlea(GRAINE + 1, "brique1"), PETITE);
    assert.notDeepStrictEqual(autre.comptes, donnees().comptes);
  });

  test("aucun nombre à virgule dans les données", () => {
    assert.deepEqual(nombresNonEntiers(donnees()), []);
  });

  test("le module ne modifie pas les volumes reçus", () => {
    const volumes = structuredClone(PETITE);
    donnees();
    genererBrique1(creerAlea(GRAINE, "brique1"), volumes);
    assert.deepStrictEqual(volumes, PETITE);
  });
});

// Le contrat ne détaille pas les erreurs du générateur : on applique ses règles
// communes. Mauvais type (volumes absents) : TypeError ; bon type mais valeur
// interdite (négative, non entière) : RangeError ; le message commence par le
// nom de la pièce, « Générateur brique 1 : », comme l'erreur « à implémenter ».
describe("Générateur brique 1 : arguments mal formés", () => {
  const alea = () => creerAlea(GRAINE, "brique1");

  test("volumes absents : TypeError", () => {
    for (const volumes of [undefined, null, 42]) {
      assert.throws(() => genererBrique1(alea(), volumes as unknown as Volumes), {
        name: "TypeError",
        message: PREFIXE_ERREUR,
      });
    }
  });

  test("nombre de comptes négatif ou non entier : RangeError", () => {
    for (const comptes of [-1, 1.5, Number.NaN]) {
      assert.throws(() => genererBrique1(alea(), { ...PETITE, comptes }), {
        name: "RangeError",
        message: PREFIXE_ERREUR,
      });
    }
  });

  test("rythme des recherches négatif ou nul : RangeError", () => {
    for (const recherches of [
      { nombre: -1, tousLesTours: 5 },
      { nombre: 1, tousLesTours: 0 },
    ]) {
      assert.throws(() => genererBrique1(alea(), { ...PETITE, recherches }), {
        name: "RangeError",
        message: PREFIXE_ERREUR,
      });
    }
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique1.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique2.test.ts`

```
// Tests du générateur de la brique 2 : les minuteries de départ et leurs événements (issue #7).
//
// Le cœur de ce fichier est le rejeu : un petit modèle naïf, écrit ici, rejoue
// toute l'histoire des 400 tours comme le fera la boucle des tours. C'est une
// simple table « identifiant vers échéance » ; à chaque tour, on applique les
// événements du tour dans l'ordre du fichier, puis on retire les minuteries
// échues (échéance inférieure ou égale au tour). Le modèle n'a rien de rapide :
// il parcourt toute la table à chaque tour (50 000 x 400 = 20 millions de pas,
// une seconde environ). Il sert à prouver que les événements respectent le
// contrat de la brique 2, et à mesurer les taux annoncés par le cadrage.
//
// Les durées, en tours (20 tours par seconde, TOURS_PAR_SECONDE) :
// - recharge : 2 à 30 s, soit 2 x 20 = 40 à 30 x 20 = 600 tours ;
// - effet : 30 s à 5 min, soit 600 à 5 x 60 x 20 = 6 000 tours ;
// - réapparition et récolte : 1 à 10 min, soit 1 200 à 12 000 tours ;
// - remise à zéro quotidienne : jusqu'à 24 h, soit 24 x 3 600 x 20 = 1 728 000 tours.
//
// La génération coûte un peu : on la fait une seule fois (donnees()), et le
// rejeu aussi (rejeu()). Tant que le module est vide, chaque test échoue sur
// « Générateur brique 2 : à implémenter (issue #7) ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique2 } from "../bench/generateur/brique2.ts";
import {
  ACTIONS_MINUTERIE,
  type DonneesBrique2,
  GRAINE,
  NOMBRE_TOURS,
  SORTES_MINUTERIE,
  type SorteMinuterie,
  TAILLE_ROUE,
  TOURS_PAR_SECONDE,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

const PETITE = VOLUMES.petite as Volumes;

/** Le début imposé des messages d'erreur du module (règle commune du contrat). */
const PREFIXE_ERREUR = /^Générateur brique 2 : /;

/** Une minute et une heure, en tours. */
const MINUTE = 60 * TOURS_PAR_SECONDE;
const HEURE = 60 * MINUTE;

/** La fourchette de durée de chaque sorte, en tours (voir l'en-tête). */
const DUREES: Record<SorteMinuterie, { min: number; max: number }> = {
  recharge: { min: 2 * TOURS_PAR_SECONDE, max: 30 * TOURS_PAR_SECONDE },
  effet: { min: 30 * TOURS_PAR_SECONDE, max: 5 * MINUTE },
  reapparition: { min: MINUTE, max: 10 * MINUTE },
  recolte: { min: MINUTE, max: 10 * MINUTE },
  "remise-a-zero": { min: 1, max: 24 * HEURE },
};

/** Durée la plus longue permise, toutes sortes confondues : 24 heures. */
const DUREE_MAX = 24 * HEURE;

/**
 * Nombre de cas limites de la brique 2 dans le README (quatre). Un cas limite a
 * le droit de sortir des fourchettes normales : les tests de fourchette tolèrent
 * donc au plus ce nombre d'exceptions.
 */
const CAS_LIMITES = 4;

let enCache: DonneesBrique2 | null = null;

/**
 * Les données de la petite échelle, générées une seule fois pour tout le fichier.
 * On ne garde le résultat qu'en cas de succès : tant que le module est vide,
 * chaque test qui l'appelle échoue sur la même erreur « à implémenter ».
 */
function donnees(): DonneesBrique2 {
  if (enCache === null) enCache = genererBrique2(creerAlea(GRAINE, "brique2"), PETITE);
  return enCache;
}

/** Ce que le rejeu a observé sur les 400 tours. */
interface Rejeu {
  /** Fautes de cohérence trouvées (armer une minuterie en cours, échéance passée...). */
  fautes: string[];
  /** Reports d'une minuterie absente : identifiant, et si elle s'était déjà déclenchée. */
  reportsDansLeVide: { id: number; dejaDeclenchee: boolean }[];
  /** Somme, sur les tours, du nombre de minuteries en cours au début du tour. */
  minuteriesTours: number;
  /** Reports et annulations de minuteries en cours. */
  reports: number;
  annulations: number;
  /** Minuteries déclenchées aux tours 0 à 398 (leur tour suivant est rejoué). */
  declencheesAvantDernier: number;
  /** Parmi elles, celles réarmées (même identifiant) au tour suivant. */
  rearmees: number;
  /** Réarmements qui suivent un déclenchement : sorte, durée, et pour le contrôle. */
  dureesRearmement: { sorte: SorteMinuterie | undefined; duree: number }[];
  /** Durées des armements d'un identifiant jamais vu (minuteries neuves). */
  dureesNeuves: number[];
  /** Armements d'un identifiant annulé auparavant. */
  rearmementsApresAnnulation: number;
  /** Nombre de minuteries en cours à la fin de chaque tour, après le déclenchement. */
  enCoursParTour: number[];
  /** Un tour au moins a-t-il déclenché deux minuteries de même échéance ? */
  memeEcheanceDeclenchee: boolean;
}

let rejeuEnCache: Rejeu | null = null;

/**
 * Rejoue toute l'histoire avec le modèle naïf et note ce qu'il voit.
 *
 * Les règles vérifiées sont celles du contrat (interface Minuteries) :
 * - armer une minuterie déjà en cours est interdit ;
 * - une échéance est passée si elle est inférieure ou égale au dernier tour
 *   déclenché, c'est-à-dire, au tour t, inférieure à t (une échéance égale à t
 *   est permise : elle se déclenche dans ce tour) ;
 * - reporter ou annuler une minuterie absente ne lève pas d'erreur mais ne fait
 *   rien : le cadrage n'en veut qu'un, le report d'une minuterie déjà déclenchée.
 *
 * Complexité : O(tours x minuteries en cours + événements).
 */
function rejeu(): Rejeu {
  if (rejeuEnCache !== null) return rejeuEnCache;
  const { minuteriesDepart, evenementsMinuterie } = donnees();
  const r: Rejeu = {
    fautes: [],
    reportsDansLeVide: [],
    minuteriesTours: 0,
    reports: 0,
    annulations: 0,
    declencheesAvantDernier: 0,
    rearmees: 0,
    dureesRearmement: [],
    dureesNeuves: [],
    rearmementsApresAnnulation: 0,
    enCoursParTour: [],
    memeEcheanceDeclenchee: false,
  };
  const enCours = new Map<number, number>();
  const sorteDe = new Map<number, SorteMinuterie>();
  const connus = new Set<number>();
  // Pour chaque identifiant sorti de la table : comment, et à quel tour.
  const sortie = new Map<number, { comment: "declenchee" | "annulee"; tour: number }>();
  for (const m of minuteriesDepart) {
    enCours.set(m.id, m.echeance);
    sorteDe.set(m.id, m.sorte);
    connus.add(m.id);
  }

  let indice = 0;
  for (let tour = 0; tour < NOMBRE_TOURS; tour++) {
    r.minuteriesTours += enCours.size;
    // 1. Les événements du tour, dans l'ordre du fichier.
    while (indice < evenementsMinuterie.length && evenementsMinuterie[indice]?.tour === tour) {
      const e = evenementsMinuterie[indice++];
      if (e === undefined) break;
      if (e.action !== "annuler" && e.echeance !== null && e.echeance < tour) {
        r.fautes.push(`tour ${tour} : ${e.action} ${e.id} à l'échéance passée ${e.echeance}`);
      }
      if (e.action === "armer") {
        if (enCours.has(e.id)) {
          r.fautes.push(`tour ${tour} : armer la minuterie ${e.id} déjà en cours`);
          continue;
        }
        const avant = sortie.get(e.id);
        const duree = (e.echeance ?? 0) - tour;
        if (avant?.comment === "annulee") r.rearmementsApresAnnulation++;
        if (avant?.comment === "declenchee" && avant.tour === tour - 1) {
          r.rearmees++;
          r.dureesRearmement.push({ sorte: sorteDe.get(e.id), duree });
        }
        if (!connus.has(e.id)) r.dureesNeuves.push(duree);
        connus.add(e.id);
        enCours.set(e.id, e.echeance ?? 0);
      } else if (e.action === "reporter") {
        if (!enCours.has(e.id)) {
          r.reportsDansLeVide.push({
            id: e.id,
            dejaDeclenchee: sortie.get(e.id)?.comment === "declenchee",
          });
          continue;
        }
        r.reports++;
        enCours.set(e.id, e.echeance ?? 0);
      } else {
        if (!enCours.has(e.id)) {
          r.fautes.push(`tour ${tour} : annuler la minuterie ${e.id} absente`);
          continue;
        }
        r.annulations++;
        enCours.delete(e.id);
        sortie.set(e.id, { comment: "annulee", tour });
      }
    }
    // 2. Le déclenchement : on retire toutes les minuteries échues.
    const echeancesVues = new Set<number>();
    let declenchees = 0;
    for (const [id, echeance] of enCours) {
      if (echeance > tour) continue;
      if (echeancesVues.has(echeance)) r.memeEcheanceDeclenchee = true;
      echeancesVues.add(echeance);
      enCours.delete(id);
      sortie.set(id, { comment: "declenchee", tour });
      declenchees++;
    }
    if (tour < NOMBRE_TOURS - 1) r.declencheesAvantDernier += declenchees;
    r.enCoursParTour.push(enCours.size);
  }
  rejeuEnCache = r;
  return r;
}

/**
 * Parcourt toutes les valeurs d'un objet JSON et rend les nombres qui ne sont
 * pas des entiers sûrs (1.5, NaN, Infinity...). Le cadrage interdit les nombres
 * à virgule dans les données.
 */
function nombresNonEntiers(valeur: unknown, trouves: number[] = []): number[] {
  if (typeof valeur === "number") {
    if (!Number.isSafeInteger(valeur)) trouves.push(valeur);
  } else if (Array.isArray(valeur)) {
    for (const v of valeur) nombresNonEntiers(v, trouves);
  } else if (typeof valeur === "object" && valeur !== null) {
    for (const v of Object.values(valeur)) nombresNonEntiers(v, trouves);
  }
  return trouves;
}

describe("Générateur brique 2 : les minuteries de départ", () => {
  test("autant de minuteries que le volume, identifiants distincts, joueurs existants", () => {
    const { minuteriesDepart } = donnees();
    assert.equal(minuteriesDepart.length, PETITE.minuteries);
    const ids = new Set<number>();
    for (const m of minuteriesDepart) {
      assert.ok(Number.isSafeInteger(m.id) && m.id >= 0, `identifiant ${m.id}`);
      assert.equal(ids.has(m.id), false, `identifiant ${m.id} en double`);
      ids.add(m.id);
      assert.ok(
        Number.isSafeInteger(m.joueur) && m.joueur >= 0 && m.joueur < PETITE.comptes,
        `joueur ${m.joueur} de la minuterie ${m.id}`,
      );
    }
  });

  // Parts annoncées : 1/2 de recharges, 1/3 d'effets, le reste (1/6) en
  // réapparitions et récoltes, moins quelques remises à zéro. Sur 50 000
  // tirages, l'écart type d'une part de 50 % vaut racine(0,5 x 0,5 / 50 000)
  // ≈ 0,22 point : la tolérance de 2 points en laisse neuf, et absorbe les
  // remises à zéro prises sur l'une ou l'autre part. « Quelques » remises à
  // zéro : au moins une, au plus 2 % du volume.
  test("les sortes du contrat, aux parts annoncées", () => {
    const { minuteriesDepart } = donnees();
    const n = minuteriesDepart.length;
    const compte: Record<SorteMinuterie, number> = {
      recharge: 0,
      effet: 0,
      reapparition: 0,
      recolte: 0,
      "remise-a-zero": 0,
    };
    for (const m of minuteriesDepart) {
      assert.ok(SORTES_MINUTERIE.includes(m.sorte), `sorte inconnue « ${m.sorte} »`);
      compte[m.sorte]++;
    }
    const proche = (valeur: number, part: number) => Math.abs(valeur / n - part) <= 0.02;
    assert.ok(proche(compte.recharge, 1 / 2), `${compte.recharge} recharges sur ${n}`);
    assert.ok(proche(compte.effet, 1 / 3), `${compte.effet} effets sur ${n}`);
    const reste = compte.reapparition + compte.recolte;
    assert.ok(proche(reste, 1 / 6), `${reste} réapparitions et récoltes sur ${n}`);
    assert.ok(compte.reapparition >= 1 && compte.recolte >= 1, "réapparition ou récolte absente");
    const remises = compte["remise-a-zero"];
    assert.ok(remises >= 1 && remises <= 0.02 * n, `${remises} remises à zéro sur ${n}`);
  });

  // Au tour 0, une minuterie en cours a déjà commencé : son échéance est tirée
  // entre 1 et sa durée, donc entre 1 et la durée maximale de sa sorte. Le
  // contrat permettrait 0 (aucun tour n'est encore déclenché quand la boucle
  // arme les minuteries de départ), mais le cadrage tire à partir de 1.
  test("échéances de départ entre 1 et la durée maximale de la sorte", () => {
    const horsFourchette: string[] = [];
    for (const m of donnees().minuteriesDepart) {
      assert.ok(Number.isSafeInteger(m.echeance) && m.echeance >= 1, `échéance ${m.echeance}`);
      if (m.echeance > DUREES[m.sorte].max) horsFourchette.push(`${m.id} (${m.sorte}, ${m.echeance})`);
    }
    assert.ok(horsFourchette.length <= CAS_LIMITES, `hors fourchette : ${horsFourchette.join(", ")}`);
  });

  test("cas limite : deux minuteries de départ à la même échéance", () => {
    const vues = new Set<number>();
    let doublon = false;
    for (const { echeance } of donnees().minuteriesDepart) {
      if (vues.has(echeance)) doublon = true;
      vues.add(echeance);
    }
    assert.ok(doublon, "aucune échéance partagée");
    assert.ok(rejeu().memeEcheanceDeclenchee, "aucun tour ne déclenche deux échéances égales");
  });

  // Au-delà de la roue : l'échéance est au moins TAILLE_ROUE tours après le
  // tour où on l'arme (le tour 0 pour une minuterie de départ). La file à seaux
  // doit alors passer par sa réserve.
  test("cas limite : une échéance au-delà de la roue de 12 000 tours", () => {
    const { minuteriesDepart, evenementsMinuterie } = donnees();
    let auDela = minuteriesDepart.filter((m) => m.echeance > TAILLE_ROUE).length;
    for (const e of evenementsMinuterie) {
      if (e.echeance !== null && e.echeance - e.tour > TAILLE_ROUE) auDela++;
    }
    assert.ok(auDela >= 1, "aucune échéance au-delà de 12 000 tours");
  });
});

describe("Générateur brique 2 : les événements", () => {
  test("triés par tour, tours de 0 à 399, actions du contrat, échéance quand il le faut", () => {
    const { evenementsMinuterie } = donnees();
    assert.ok(evenementsMinuterie.length > 0, "aucun événement");
    let precedent = 0;
    for (const e of evenementsMinuterie) {
      assert.ok(Number.isSafeInteger(e.tour) && e.tour >= 0 && e.tour < NOMBRE_TOURS, `tour ${e.tour}`);
      assert.ok(e.tour >= precedent, `événement du tour ${e.tour} après le tour ${precedent}`);
      precedent = e.tour;
      assert.ok(ACTIONS_MINUTERIE.includes(e.action), `action inconnue « ${e.action} »`);
      assert.ok(Number.isSafeInteger(e.id) && e.id >= 0, `identifiant ${e.id}`);
      assert.ok(e.joueur >= 0 && e.joueur < PETITE.comptes, `joueur ${e.joueur}`);
      if (e.action === "annuler") assert.equal(e.echeance, null);
      else assert.ok(Number.isSafeInteger(e.echeance), `${e.action} ${e.id} sans échéance entière`);
    }
  });

  test("une minuterie garde le même joueur dans toute son histoire", () => {
    const { minuteriesDepart, evenementsMinuterie } = donnees();
    const joueurDe = new Map<number, number>();
    for (const m of minuteriesDepart) joueurDe.set(m.id, m.joueur);
    for (const e of evenementsMinuterie) {
      const connu = joueurDe.get(e.id);
      if (connu === undefined) joueurDe.set(e.id, e.joueur);
      else assert.equal(e.joueur, connu, `minuterie ${e.id} au tour ${e.tour}`);
    }
  });

  test("cohérence : jamais d'armement en cours, d'échéance passée, d'annulation dans le vide", () => {
    assert.deepEqual(rejeu().fautes, []);
  });

  // Le seul événement « dans le vide » permis est le cas limite : le report
  // d'une minuterie déjà déclenchée (la brique doit répondre false).
  test("cas limite : le report d'une minuterie déjà déclenchée, seul report dans le vide", () => {
    const { reportsDansLeVide } = rejeu();
    assert.ok(reportsDansLeVide.length >= 1, "aucun report d'une minuterie déclenchée");
    for (const { id, dejaDeclenchee } of reportsDansLeVide) {
      assert.ok(dejaDeclenchee, `report de la minuterie ${id}, ni en cours ni déclenchée`);
    }
  });

  test("cas limite : une annulation suivie d'un réarmement du même identifiant", () => {
    assert.ok(rejeu().rearmementsApresAnnulation >= 1, "aucun réarmement après annulation");
  });

  // Un réarmement juste après un déclenchement relance la même minuterie : sa
  // durée est celle de sa sorte quand on la connaît (minuterie de départ). Une
  // minuterie neuve n'a pas de sorte dans le fichier : sa durée doit seulement
  // rester entre 1 tour et 24 heures. On tolère les cas limites.
  test("durées plausibles des armements", () => {
    const { dureesRearmement, dureesNeuves } = rejeu();
    const horsFourchette: string[] = [];
    for (const { sorte, duree } of dureesRearmement) {
      const bornes = sorte === undefined ? { min: 1, max: DUREE_MAX } : DUREES[sorte];
      if (duree < bornes.min || duree > bornes.max) horsFourchette.push(`${sorte} ${duree}`);
    }
    for (const duree of dureesNeuves) {
      if (duree < 1 || duree > DUREE_MAX) horsFourchette.push(`neuve ${duree}`);
    }
    assert.ok(horsFourchette.length <= CAS_LIMITES, `hors fourchette : ${horsFourchette.join(", ")}`);
  });

  // Un report donne une nouvelle échéance entre le tour suivant et 600 tours
  // plus tard (consigne du générateur, reprise du prototype).
  test("un report d'une minuterie en cours tombe entre le tour suivant et 600 tours plus tard", () => {
    const { minuteriesDepart, evenementsMinuterie } = donnees();
    const enCours = new Set<number>(minuteriesDepart.map((m) => m.id));
    let horsFourchette = 0;
    for (const e of evenementsMinuterie) {
      if (e.action !== "reporter" || e.echeance === null) continue;
      const ecart = e.echeance - e.tour;
      if (ecart < 1 || ecart > 600) horsFourchette++;
    }
    assert.ok(enCours.size > 0);
    assert.ok(horsFourchette <= CAS_LIMITES, `${horsFourchette} reports hors de [tour + 1, tour + 600]`);
  });
});

describe("Générateur brique 2 : les taux observés sur 400 tours", () => {
  // Réarmement : 60 % des déclenchées. On ne compte que les minuteries
  // déclenchées aux tours 0 à 398 : celles du tour 399 seraient réarmées au
  // tour 400, qui n'est pas rejoué. Il y en a plusieurs milliers (les recharges
  // durent au plus 600 tours) : l'écart type d'une part de 60 % sur n = 5 000
  // vaut racine(0,6 x 0,4 / 5 000) ≈ 0,7 point. La tolérance de 4 points en
  // laisse plus de cinq.
  test("environ 60 % des minuteries déclenchées sont réarmées au tour suivant", () => {
    const { declencheesAvantDernier, rearmees } = rejeu();
    assert.ok(declencheesAvantDernier >= 1000, `${declencheesAvantDernier} déclenchées seulement`);
    const part = rearmees / declencheesAvantDernier;
    assert.ok(Math.abs(part - 0.6) <= 0.04, `réarmées : ${rearmees} / ${declencheesAvantDernier}`);
  });

  // Reports : une minuterie en cours sur 1 000 par tour. Attendus : environ
  // 400 x 50 000 / 1 000 = 20 000, écart type racine(20 000) ≈ 141, soit 0,7 %.
  // Annulations : une sur 5 000 par tour, environ 4 000, écart type ≈ 63, soit
  // 1,6 %. Tolérance de 10 % et 15 % du taux : plus de six écarts types.
  test("environ une minuterie en cours sur 1 000 reportée et une sur 5 000 annulée, par tour", () => {
    const { minuteriesTours, reports, annulations } = rejeu();
    const tauxReport = reports / minuteriesTours;
    const tauxAnnulation = annulations / minuteriesTours;
    assert.ok(Math.abs(tauxReport * 1000 - 1) <= 0.1, `${reports} reports pour ${minuteriesTours}`);
    assert.ok(
      Math.abs(tauxAnnulation * 5000 - 1) <= 0.15,
      `${annulations} annulations pour ${minuteriesTours}`,
    );
  });

  // Les déclenchées sont remplacées ou réarmées au tour suivant : le nombre en
  // cours ne baisse que des annulations (si elles ne sont pas remplacées) et
  // des déclenchées du tour, pas encore remplacées. Les annulations font au
  // plus 400 x 1 / 5 000 = 8 % du volume : on demande de rester entre 85 % et
  // 105 % du volume à la fin de chaque tour.
  test("le nombre de minuteries en cours reste proche du volume tout au long du rejeu", () => {
    const { enCoursParTour } = rejeu();
    assert.equal(enCoursParTour.length, NOMBRE_TOURS);
    for (let tour = 0; tour < enCoursParTour.length; tour++) {
      const n = enCoursParTour[tour] as number;
      assert.ok(
        n >= 0.85 * PETITE.minuteries && n <= 1.05 * PETITE.minuteries,
        `${n} minuteries en cours à la fin du tour ${tour}`,
      );
    }
  });
});

describe("Générateur brique 2 : reproductibilité et format", () => {
  test("même graine, même flux : données identiques", () => {
    const deuxieme = genererBrique2(creerAlea(GRAINE, "brique2"), PETITE);
    assert.deepStrictEqual(deuxieme, donnees());
  });

  test("une autre graine donne d'autres données", () => {
    const autre = genererBrique2(creerAlea(GRAINE + 1, "brique2"), PETITE);
    assert.notDeepStrictEqual(autre.minuteriesDepart, donnees().minuteriesDepart);
  });

  test("aucun nombre à virgule dans les données", () => {
    assert.deepEqual(nombresNonEntiers(donnees()), []);
  });
});

// Le contrat ne détaille pas les erreurs du générateur : on applique ses règles
// communes. Mauvais type (volumes absents) : TypeError ; bon type mais valeur
// interdite (négative, non entière) : RangeError ; le message commence par le
// nom de la pièce, « Générateur brique 2 : », comme l'erreur « à implémenter ».
describe("Générateur brique 2 : arguments mal formés", () => {
  const alea = () => creerAlea(GRAINE, "brique2");

  test("volumes absents : TypeError", () => {
    for (const volumes of [undefined, null, 42]) {
      assert.throws(() => genererBrique2(alea(), volumes as unknown as Volumes), {
        name: "TypeError",
        message: PREFIXE_ERREUR,
      });
    }
  });

  test("nombre de minuteries ou de comptes négatif ou non entier : RangeError", () => {
    for (const faux of [{ minuteries: -1 }, { minuteries: 1.5 }, { comptes: -1 }]) {
      assert.throws(() => genererBrique2(alea(), { ...PETITE, ...faux }), {
        name: "RangeError",
        message: PREFIXE_ERREUR,
      });
    }
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique2.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && python3 - <<'EOF'
import re
p='tests/generateur-brique1.test.ts'
s=open(p).read()
s=s.replace('''  test("même graine, même flux : données identiques", () => {
    const deuxieme = genererBrique1(creerAlea(GRAINE, "brique1"), PETITE);
    assert.deepStrictEqual(deuxieme, donnees());
  });''','''  // Le second appel reçoit une copie des volumes : on vérifie au passage que le
  // module ne modifie pas ce qu'on lui passe (règle commune du contrat).
  test("même graine, même flux : données identiques, volumes reçus intacts", () => {
    const volumes = structuredClone(PETITE);
    const deuxieme = genererBrique1(creerAlea(GRAINE, "brique1"), volumes);
    assert.deepStrictEqual(deuxieme, donnees());
    assert.deepStrictEqual(volumes, PETITE);
  });''')
s=s.replace('''
  test("le module ne modifie pas les volumes reçus", () => {
    const volumes = structuredClone(PETITE);
    donnees();
    genererBrique1(creerAlea(GRAINE, "brique1"), volumes);
    assert.deepStrictEqual(volumes, PETITE);
  });
''','')
open(p,'w').write(s)
p='tests/generateur-brique2.test.ts'
s=open(p).read()
s=s.replace('''  test("même graine, même flux : données identiques", () => {
    const deuxieme = genererBrique2(creerAlea(GRAINE, "brique2"), PETITE);
    assert.deepStrictEqual(deuxieme, donnees());
  });''','''  // Le second appel reçoit une copie des volumes : on vérifie au passage que le
  // module ne modifie pas ce qu'on lui passe (règle commune du contrat).
  test("même graine, même flux : données identiques, volumes reçus intacts", () => {
    const volumes = structuredClone(PETITE);
    const deuxieme = genererBrique2(creerAlea(GRAINE, "brique2"), volumes);
    assert.deepStrictEqual(deuxieme, donnees());
    assert.deepStrictEqual(volumes, PETITE);
  });''')
s=s.replace('''    const { minuteriesDepart, evenementsMinuterie } = donnees();
    const enCours = new Set<number>(minuteriesDepart.map((m) => m.id));
    let horsFourchette = 0;
    for (const e of evenementsMinuterie) {''','''    let horsFourchette = 0;
    for (const e of donnees().evenementsMinuterie) {''')
s=s.replace('''    assert.ok(enCours.size > 0);
''','')
s=s.replace('''  test("un report d'une minuterie en cours tombe entre''','''  test("un report tombe entre''')
s=s.replace('''  /** Réarmements qui suivent un déclenchement : sorte, durée, et pour le contrôle. */''','''  /** Réarmements au tour qui suit un déclenchement : sorte connue (ou non) et durée. */''')
s=s.replace('''      assert.ok(e.joueur >= 0 && e.joueur < PETITE.comptes, `joueur ${e.joueur}`);''','''      assert.ok(
        Number.isSafeInteger(e.joueur) && e.joueur >= 0 && e.joueur < PETITE.comptes,
        `joueur ${e.joueur}`,
      );''')
open(p,'w').write(s)
EOF
npm run format >/dev/null 2>&1; npm run lint 2>&1 | tail -15; npm run types 2>&1 | tail -15
```

Résultat :

```
> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 25 files in 8ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 2 files you've previously read: ../issue-7/tests/generateur-brique1.test.ts, ../issue-7/tests/generateur-brique2.test.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && node --test --test-reporter=spec tests/generateur-brique1.test.ts tests/generateur-brique2.test.ts 2>&1 | grep -E "^\s*(✔|✖|ℹ)|à implémenter|Error \[|AssertionError" | sort | uniq -c | sort -rn | head -40
```

Résultat :

```
  18   Error: Générateur brique 2 : à implémenter (issue #7)
  15   Error: Générateur brique 1 : à implémenter (issue #7)
   5   AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
   3     actual: Error: Générateur brique 1 : à implémenter (issue #7)
   3       message: 'Générateur brique 1 : à implémenter (issue #7)',
   2     actual: Error: Générateur brique 2 : à implémenter (issue #7)
   2       message: 'Générateur brique 2 : à implémenter (issue #7)',
   1 ✖ volumes absents : TypeError (1.015042ms)
   1 ✖ volumes absents : TypeError (0.988541ms)
   1 ✖ une saisie introuvable n'a pas de compte visé et n'est aucun pseudo, casse ignorée (0.061541ms)
   1 ✖ une saisie exacte est le pseudo du compte visé, casse comprise (0.067667ms)
   1 ✖ une saisie avec faute vise un compte, à une seule faute de son pseudo, et n'est aucun pseudo (0.101834ms)
   1 ✖ une recherche tous les 5 tours, triées par tour, aux tours 0, 5... 395 (0.129166ms)
   1 ✖ une part visible des pseudos est décorée, avec chacune des trois décorations (0.070792ms)
   1 ✖ une minuterie garde le même joueur dans toute son histoire (0.078958ms)
   1 ✖ une autre graine donne d'autres données (0.05675ms)
   1 ✖ une autre graine donne d'autres données (0.056417ms)
   1 ✖ un report tombe entre le tour suivant et 600 tours plus tard (0.048792ms)
   1 ✖ triés par tour, tours de 0 à 399, actions du contrat, échéance quand il le faut (0.125959ms)
   1 ℹ todo 0
   1 ℹ tests 38
   1 ℹ suites 9
   1 ℹ skipped 0
   1 ✖ rythme des recherches négatif ou nul : RangeError (0.158709ms)
   1 ℹ pass 0
   1 ✖ parts exactes des natures : 56 avec faute, 16 exactes, 8 introuvables (0.054417ms)
   1 ✖ nombre de minuteries ou de comptes négatif ou non entier : RangeError (0.194041ms)
   1 ✖ nombre de comptes négatif ou non entier : RangeError (0.188125ms)
   1 ✖ même graine, même flux : données identiques, volumes reçus intacts (0.098166ms)
   1 ✖ même graine, même flux : données identiques, volumes reçus intacts (0.095667ms)
   1 ✖ les sortes du contrat, aux parts annoncées (0.0915ms)
   1 ✖ les pseudos sont uniques sans tenir compte de la casse (0.066625ms)
   1 ✖ les cinq sortes de faute sont présentes, à parts à peu près égales (0.103375ms)
   1 ✖ le nombre de minuteries en cours reste proche du volume tout au long du rejeu (0.059334ms)
   1 ✖ Générateur brique 2 : reproductibilité et format (0.27675ms)
   1 ✖ Générateur brique 2 : les taux observés sur 400 tours (0.248833ms)
   1 ✖ Générateur brique 2 : les minuteries de départ (1.308125ms)
   1 ✖ Générateur brique 2 : les événements (0.811209ms)
   1 ✖ Générateur brique 2 : arguments mal formés (1.265458ms)
   1 ✖ Générateur brique 1 : reproductibilité et format (0.272208ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && grep -n "rester entre 1 tour et 24 heures\|const bornes = sorte\|if (duree < bornes.min" tests/generateur-brique2.test.ts
```

Résultat :

```
370:  // rester entre 1 tour et 24 heures. On tolère les cas limites.
375:      const bornes = sorte === undefined ? { min: 1, max: DUREE_MAX } : DUREES[sorte];
376:      if (duree < bornes.min || duree > bornes.max) horsFourchette.push(`${sorte} ${duree}`);
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique2.test.ts`

Résultat :

```
364	    assert.ok(rejeu().rearmementsApresAnnulation >= 1, "aucun réarmement après annulation");
365	  });
366	
367	  // Un réarmement juste après un déclenchement relance la même minuterie : sa
368	  // durée est celle de sa sorte quand on la connaît (minuterie de départ). Une
369	  // minuterie neuve n'a pas de sorte dans le fichier : sa durée doit seulement
370	  // rester entre 1 tour et 24 heures. On tolère les cas limites.
371	  test("durées plausibles des armements", () => {
372	    const { dureesRearmement, dureesNeuves } = rejeu();
373	    const horsFourchette: string[] = [];
374	    for (const { sorte, duree } of dureesRearmement) {
375	      const bornes = sorte === undefined ? { min: 1, max: DUREE_MAX } : DUREES[sorte];
376	      if (duree < bornes.min || duree > bornes.max) horsFourchette.push(`${sorte} ${duree}`);
377	    }
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique2.test.ts`

Remplacer :
```
  // rester entre 1 tour et 24 heures. On tolère les cas limites.
  test("durées plausibles des armements", () => {
    const { dureesRearmement, dureesNeuves } = rejeu();
    const horsFourchette: string[] = [];
    for (const { sorte, duree } of dureesRearmement) {
      const bornes = sorte === undefined ? { min: 1, max: DUREE_MAX } : DUREES[sorte];
      if (duree < bornes.min || duree > bornes.max) horsFourchette.push(`${sorte} ${duree}`);
```

Par :
```
  // rester entre 1 tour et 24 heures. On tolère les cas limites. La durée se
  // mesure depuis le tour de l'armement, un tour après le déclenchement : si le
  // module compte la durée depuis le déclenchement, elle paraît plus courte
  // d'un tour. On accepte donc de min - 1 à max.
  test("durées plausibles des armements", () => {
    const { dureesRearmement, dureesNeuves } = rejeu();
    const horsFourchette: string[] = [];
    for (const { sorte, duree } of dureesRearmement) {
      const bornes = sorte === undefined ? { min: 1, max: DUREE_MAX } : DUREES[sorte];
      if (duree < bornes.min - 1 || duree > bornes.max) horsFourchette.push(`${sorte} ${duree}`);
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique2.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && npm run lint 2>&1 | tail -3 && npm run types 2>&1 | tail -3 && npm test 2>&1 | grep -E "^ℹ (tests|pass|fail)" ; git add tests/generateur-brique1.test.ts tests/generateur-brique2.test.ts && git commit -q -m "test(generateur): comptes, recherches, minuteries et événements

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push -q -u origin feat/7-generateur-comptes-minuteries 2>&1 | tail -3; git log --oneline -3
```

Résultat :

```
> biome check .

Checked 25 files in 8ms. No fixes applied.
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

ℹ tests 109
ℹ pass 71
ℹ fail 38
remote: Create a pull request for 'feat/7-generateur-comptes-minuteries' on GitHub by visiting:        
remote:      https://github.com/RaptorZ99/nuit-blanche-studio/pull/new/feat/7-generateur-comptes-minuteries        
remote: 
1b8d771 test(generateur): comptes, recherches, minuteries et événements
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
```

### Réponse de l'agent (15:03:29 UTC)

Les tests de l'issue #7 sont écrits, commités et poussés. Les 38 nouveaux tests échouent, tous pour la bonne raison : les deux fonctions vides lèvent « Générateur brique 1 : à implémenter (issue #7) » et « Générateur brique 2 : à implémenter (issue #7) ». `npm run lint` et `npm run types` passent. Je n'ai pas pu vérifier les tests contre une vraie génération, puisque le module n'existe pas encore : le premier passage de l'agent de code dira si une tolérance est trop serrée.

## 1. Branche et fichiers

- `1b8d771 test(generateur): comptes, recherches, minuteries et événements`, poussé sur `feat/7-generateur-comptes-minuteries`. Le commit précédent est `7199291`, sur la branche du contrat.
- Deux fichiers touchés, rien d'autre :
  - `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique1.test.ts`
  - `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/tests/generateur-brique2.test.ts`

## 2. Tests

`npm test` donne 109 tests : 71 passent (les tests existants) et 38 échouent (les nouveaux). Les tests d'arguments mal formés attendent une `TypeError` ou une `RangeError` et reçoivent l'`Error` « à implémenter ».

## 3. Ce qui est attendu (petite échelle, graine 2026)

**Brique 1**
- 50 000 comptes, avec `id` égal à l'indice.
- 400 / 5 = 80 recherches, une à chacun des tours 0, 5, … 395.
- Natures exactes : 0,7 × 80 = 56 avec faute, 16 exactes, 8 introuvables.
- Une petite fonction du test, `sorteDeFaute`, reconnaît la faute en comparant les deux chaînes lettre par lettre, sans calcul de distance. Elle distingue les cinq sortes : lettre oubliée, lettre en trop, lettre remplacée, deux voisines inversées, majuscule changée.
- Les pseudos qui ont un voisin à une lettre près se trouvent sans comparer toutes les paires, grâce à des gabarits du type « br*me ».
- Chaque fichier ne génère qu'une fois : le résultat est gardé en mémoire et réutilisé par les tests suivants.

**Brique 2**
- Les durées sont en tours (20 par seconde) : recharge de 40 à 600, effet de 600 à 6 000, réapparition et récolte de 1 200 à 12 000, remise à zéro jusqu'à 1 728 000.
- Un petit modèle naïf rejoue les 400 tours : une table identifiant → échéance ; à chaque tour, il applique les événements dans l'ordre du fichier, puis retire les minuteries échues.
- Ce rejeu vérifie qu'on n'arme jamais une minuterie en cours, qu'aucune échéance n'est inférieure au tour, qu'on n'annule jamais une minuterie absente, et que les seuls reports « dans le vide » visent une minuterie déjà déclenchée.
- Il mesure aussi les taux, le nombre de minuteries en cours et les cas limites.

**Tolérances et leur justification**

| Contrôle | Tolérance | Justification |
| --- | --- | --- |
| Parts des sortes | ±2 points | écart type ≈ 0,22 point sur 50 000 |
| Remises à zéro | de 1 à 2 % du volume | « quelques » |
| Réarmement | 60 % ±4 points | plusieurs milliers de minuteries déclenchées |
| Reports | 1/1 000 ±10 % | environ 20 000 attendus, écart type ≈ 0,7 % |
| Annulations | 1/5 000 ±15 % | environ 4 000 attendues, écart type ≈ 1,6 % |
| Minuteries en cours à chaque tour | de 85 à 105 % du volume | les annulations font perdre au plus 8 % |
| Fautes par sorte | de 4 à 20 sur 56 | 11,2 attendues chacune, écart type ≈ 3 |
| Pseudos décorés | de 40 à 70 %, et au moins 2 % par décoration | la limite de 16 caractères peut déplacer les parts |
| Pseudos avec un voisin à une lettre près | au moins 1 % des comptes | « beaucoup » |

## 4. Choix, doutes et écarts

- **Le contrat se contredit sur la majuscule changée.** « Une saisie avec faute n'est le pseudo d'aucun compte, à la casse près » est impossible pour cette faute : une fois la casse ignorée, elle redevient le pseudo visé. Le test vérifie donc que la saisie n'est le pseudo exact d'aucun compte. Casse ignorée, elle ne peut retomber que sur le compte visé, et seulement pour une majuscule. Par ailleurs, le test attend une seule lettre changée de casse, et non tout le pseudo passé en minuscules comme dans le prototype. C'est à faire trancher par l'équipe.
- **Le contrat ne dit rien des erreurs du générateur.** J'ai appliqué ses règles communes : `TypeError` si les volumes sont absents, `null` ou un nombre ; `RangeError` pour un nombre de comptes ou de minuteries négatif, à virgule ou NaN, et pour un rythme de recherches négatif ou nul. Le message doit commencer par « Générateur brique 1 : » (ou 2), comme le message « à implémenter ». À faire confirmer.
- **Échéances de départ.** Le contrat permettrait 0, puisque aucun tour n'est déclenché quand la boucle arme les minuteries de départ. J'ai suivi la consigne du générateur, qui tire à partir de 1, et je l'ai écrit en commentaire.
- **Exceptions tolérées.** Les contrôles de durée et la fenêtre de report (entre le tour suivant et 600 tours plus tard) acceptent au plus 4 exceptions, une par cas limite, parce qu'un cas limite a le droit de sortir des fourchettes.
- **Réarmement compté depuis le déclenchement.** La durée d'un réarmement est acceptée de « minimum − 1 » à « maximum », au cas où le module compte la durée depuis le tour du déclenchement plutôt que depuis le tour de l'armement.
- **Contrôles ajoutés au-delà de la consigne :**
  - un identifiant garde le même joueur dans toute son histoire ;
  - les volumes reçus ne sont pas modifiés (règle commune du contrat) ;
  - le cas « deux minuteries à la même échéance » se vérifie aussi pendant le rejeu (un même tour en déclenche deux).
- **Ce qui ne se teste pas.** On ne peut pas savoir quelle paire de pseudos a été fabriquée exprès, ni à quel identifiant est posé chaque cas limite de la brique 2 : les tests vérifient que le cas est présent, pas où il est.
- **Ce qui n'a pas été fait.** Les tests n'ont tourné contre aucune vraie génération, ce qui serait sortir de mon rôle. Le temps de la génération et du rejeu (estimé à environ une seconde) n'est donc pas mesuré non plus.

## 5. Ligne proposée pour `JOURNAL_IA.md`

> 2 déc. 2026, issue #7, agent de tests : demandé les tests du générateur des briques 1 et 2 ; gardé un rejeu naïf (table identifiant → échéance) qui prouve que les événements respectent le contrat et mesure les taux, et un repérage des fautes sans calcul de distance ; rejeté une comparaison de toutes les paires de pseudos (plus d'un milliard), remplacée par des gabarits ; erreur trouvée : le contrat interdit qu'une saisie avec faute soit un pseudo à la casse près, ce que la faute « majuscule changée » contredit toujours.
