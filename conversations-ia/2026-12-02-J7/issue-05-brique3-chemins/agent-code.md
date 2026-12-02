# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #5 - Brique 3 : instance de référence, puis Dijkstra avec tas
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:52:07 UTC)

Tu es l'**agent de code** de l'issue #5 (brique 3, faire poursuivre les joueurs par les monstres) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de code et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5` (chemin avec espaces : guillemets). Branche `feat/5-brique3-chemins`. `node_modules/` est déjà là.

**Auteur des commits** (le responsable de la brique 3) : ajoute à chaque `git commit` l'option `--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`.

## Ta mission

`gh issue view 5 -R RaptorZ99/nuit-blanche-studio`, la partie brique 3 de `src/contrat.ts`, puis `tests/brique3.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `src/brique3-chemins/index.ts` est vide. Tu ne modifies pas ce test.

Écris l'approche A de la fiche de cadrage (§4, brique 3) : **Dijkstra avec un tas, arrêté dès qu'il atteint le joueur, sur une carte rangée en tableaux compacts**.
- `src/brique3-chemins/dijkstra.ts` porte l'algorithme (une fabrique du type `CreerChercheurDeChemin` du contrat, nommée d'après sa méthode) ; `src/brique3-chemins/index.ts` branche cette approche sous le nom que le contrat et le test attendent. A* viendra dans un autre fichier, à une autre séance : ne l'écris pas.
- La fabrique valide la carte une fois et la range en tableaux typés : un octet de coût d'entrée par case (0 pour une case infranchissable), les quatre voisins calculés à partir de l'indice (pas de liste d'adjacence, pas de matrice). Elle alloue une seule fois les tableaux de travail (meilleur coût connu, case précédente, tas).
- **Aucune remise à zéro d'un tableau de toute la carte à chaque recherche** : un tableau de « tampons » dit à quelle recherche appartient la valeur d'une case ; on change de numéro de recherche au lieu d'effacer. Explique-le en commentaire, c'est un des pièges notés dans `CLAUDE.md`, et dis ce qui se passe quand le numéro fait le tour.
- Le coût d'un pas est celui de la case où l'on entre (le réseau est orienté) ; la case de départ ne coûte rien et on en sort toujours ; l'arrêt se fait quand la case du joueur sort du tas (pas quand elle y entre : c'est là que son coût est définitif, dis pourquoi). Un joueur inatteignable se détecte quand le tas est vide : la fonction rend `null`. Le chemin se retrouve en remontant les cases précédentes.
- Deux points que le contrat ne tranche pas, à écrire en commentaire et dans ton rapport : si le départ et l'arrivée sont la même case, la réponse est le coût 0 et cette seule case, même si elle est infranchissable (le monstre est déjà sur place) ; une dimension de carte qui n'est pas un nombre lève une `TypeError` (mauvais type), une dimension qui est un nombre non permis lève une `RangeError`. Si le test dit autre chose, le test gagne et tu me le signales.
- Validation à la frontière (la carte à la fabrique, les deux cases à chaque recherche, sans rien de coûteux), erreurs et messages exactement ceux du contrat.
- Chaque fonction dit sa complexité : O((V + E) log V) au pire, V cases et E = 4 V arêtes ; dis en clair ce que coûte un joueur inatteignable (toute la région du monstre est parcourue).

`npm run verifier` doit passer (lint, types, tests, couverture). Commit `feat(brique3): Dijkstra avec tas sur tableaux compacts` avec `Closes #5` en pied de message, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git status && git log --oneline -5 && ls src/brique3-chemins tests && gh issue view 5 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
On branch feat/5-brique3-chemins
Your branch is ahead of 'origin/feat/5-brique3-chemins' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
5152fcc Merge commit '5f1a713' into feat/5-brique3-chemins
1876fb1 test(brique3): instance de référence, cas limites et méthode naïve
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
src/brique3-chemins:
index.ts

tests:
a-implementer.test.ts
alea.test.ts
brique3.test.ts
depot.test.ts
title:	Brique 3 : instance de référence, puis Dijkstra avec tas
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	brique 3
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
number:	5
--
## Contexte

Brique 3, « Faire poursuivre les joueurs par les monstres » (`FICHE_DE_CADRAGE.md` §4). Ticket du sprint 1 : « L'instance de référence de la brique 3 et son test », fini quand « les coûts attendus sont calculés à la main, vérifiés à deux ». J7 demande en plus une approche branchée ce soir.

## Objectif

L'instance de référence et son test d'abord, puis l'approche A de la fiche : Dijkstra avec un tas, arrêté dès qu'il atteint le joueur, sur une carte rangée en tableaux compacts.

## Critères d'acceptation

- `tests/brique3.test.ts` porte l'instance de référence de la fiche : une carte de 6 x 6 cases et 3 demandes : la ligne droite traverse un marais alors qu'un détour par la plaine coûte moins, un joueur sur une île est inatteignable, un monstre est déjà sur la case du joueur.
- Les coûts attendus sont calculés à la main, avec la carte dessinée et le calcul écrit en commentaire. Le relecteur les recalcule sans regarder ceux de l'auteur.
- Le test échoue tant que la brique est vide (preuve dans le commit `test:`).
- Le test vérifie le coût, et que le chemin rendu est un vrai chemin (cases voisines, franchissables, dont les coûts d'entrée font bien le total) ; il n'impose pas un chemin parmi plusieurs de même coût.
- Cas limites testés : le réseau orienté (aller de la plaine au marais coûte 8, revenir coûte 1), une case hors de la carte, une arrivée infranchissable, deux recherches de suite qui ne se polluent pas, une carte d'une seule case.
- Un test de propriété à graine fixe compare le coût à celui d'une méthode naïve (relâcher toutes les cases jusqu'à stabilité) sur de petites cartes tirées au hasard.
- L'approche A est dans `src/brique3-chemins/` et respecte `src/contrat.ts` sans le modifier. Un octet de terrain par case, les quatre voisins calculés. Aucune remise à zéro d'un tableau de toute la carte à chaque recherche. Un joueur inatteignable est détecté et signalé.
- Chaque fonction dit sa complexité.

## Fichiers

`src/brique3-chemins/` et `tests/brique3.test.ts`, rien d'autre.

## RAC
[… 1012 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && cat src/contrat.ts && cat src/brique3-chemins/index.ts && ls src/*/ && cat package.json
```

Résultat :

```
<persisted-output>
Output too large (37.4KB). Full output saved to: ~/.claude/projects/-Users-Workingplace-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/bb57bsszq.txt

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

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Résultat :

```
1	// Tests de la brique 3 : faire poursuivre les joueurs par les monstres (issue #5).
2	//
3	// Ce qu'on protège : la brique rend, pour chaque demande, le chemin le moins
4	// coûteux du monstre jusqu'à son joueur, ou null si le joueur est inatteignable
5	// (contrat : CreerChercheurDeChemin et ChercheurDeChemin dans src/contrat.ts).
6	//
7	// Trois familles de tests :
8	// 1. l'instance de référence de la fiche de cadrage (§4, brique 3), dont les
9	//    coûts sont calculés à la main ci-dessous ;
10	// 2. les cas limites de l'issue et du contrat (réseau orienté, case hors de la
11	//    carte, arrivée infranchissable, recherches de suite, carte d'une case,
12	//    carte mal formée) ;
13	// 3. un test de propriété à graine fixe : sur de petites cartes tirées au
14	//    hasard, le coût de la brique est comparé à celui d'une méthode naïve.
15	//
16	// Le chemin rendu est vérifié, pas imposé : quand plusieurs chemins ont le même
17	// coût, n'importe lequel convient (contrat). L'aide verifierChemin contrôle que
18	// c'est un vrai chemin de la carte et que ses coûts d'entrée font le total.
19	
20	import assert from "node:assert/strict";
21	import { describe, test } from "node:test";
22	import { creerAlea } from "../bench/generateur/alea.ts";
23	import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
24	import {
25	  type Carte,
26	  type Chemin,
27	  COUT_ENTREE,
28	  LETTRE_TERRAIN,
29	  type LettreTerrain,
30	} from "../src/contrat.ts";
31	
32	// =============================================================================
33	// Les aides du test
34	// =============================================================================
35	
36	/**
37	 * Le coût d'entrée de la case d'indice `indice`, ou null si elle est
38	 * infranchissable (eau, montagne). Lit la lettre dans `carte.lignes`.
39	 */
40	function coutCase(carte: Carte, indice: number): number | null {
41	  const x = indice % carte.largeur;
42	  const y = Math.floor(indice / carte.largeur);
43	  const lettre = carte.lignes[y]?.[x] ?? "";
44	  assert.ok(Object.hasOwn(COUT_ENTREE, lettre), `la case ${indice} n'a pas de terrain connu`);
45	  return COUT_ENTREE[lettre as LettreTerrain];
46	}
47	
48	/**
49	 * Vrai si les cases a et b se touchent par un côté. La carte ne boucle pas :
50	 * les indices 5 et 6 d'une carte de largeur 6 se suivent, mais l'un est au bout
51	 * d'une ligne et l'autre au début de la suivante, ils ne sont pas voisins.
52	 */
53	function sontVoisines(carte: Carte, a: number, b: number): boolean {
54	  const xa = a % carte.largeur;
55	  const ya = Math.floor(a / carte.largeur);
56	  const xb = b % carte.largeur;
57	  const yb = Math.floor(b / carte.largeur);
58	  return Math.abs(xa - xb) + Math.abs(ya - yb) === 1;
59	}
60	
61	/**
62	 * Vérifie que `chemin` est un vrai chemin de `depart` à `arrivee` sur la carte :
63	 * la première case est le départ, la dernière l'arrivée, chaque case est un
64	 * indice de la carte, voisine de la précédente et franchissa
[… 22887 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && grep -n -i "brique 3\|carte\|chemin\|COUT_ENTREE\|LETTRE_TERRAIN\|LettreTerrain" src/contrat.ts | head -80; cat src/brique3-chemins/index.ts; ls src/*; grep -n '"scripts"' -A 20 package.json
```

Résultat :

```
21://   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
58:  chemins: number;
70:  chemins: 20,
115:  /** Largeur de la carte, en cases (brique 3). */
116:  largeurCarte: number;
117:  /** Hauteur de la carte, en cases (brique 3). */
118:  hauteurCarte: number;
119:  /** Rythme des demandes de chemin (brique 3). */
120:  chemins: Rythme;
140:    largeurCarte: 128,
141:    hauteurCarte: 128,
142:    chemins: { nombre: 20, tousLesTours: 1 },
153:// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
250:// --- Brique 3 : la carte et les demandes de chemin ---------------------------
253: * La lettre de chaque terrain sur la carte.
256:export const LETTRE_TERRAIN = {
266:export type LettreTerrain = "P" | "F" | "C" | "M" | "E" | "R";
273: * caractère est une lettre de terrain, utiliser Object.hasOwn(COUT_ENTREE, c),
274: * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
276:export const COUT_ENTREE: Readonly<Record<LettreTerrain, number | null>> = {
286: * La carte : un rectangle de cases, un caractère de terrain par case.
289: * dans un éditeur, le fichier montre la carte telle quelle, une ligne par ligne.
294: * bas, gauche, droite) ; la carte ne boucle pas : à droite de x = largeur - 1 il
297:export interface Carte {
306:/** Une demande de chemin : un monstre en chasse veut rejoindre son joueur. */
307:export interface DemandeChemin {
405:  carte: Carte;
406:  demandesChemin: DemandeChemin[];
421:  carte: "carte.json",
422:  demandesChemin: "demandes-chemin.json",
563:// --- Brique 3 : faire poursuivre les joueurs par les monstres (issue #5) -----
565:/** Un chemin trouvé par la brique 3. */
566:export interface Chemin {
567:  /** Somme des coûts d'entrée des cases du chemin, la case de départ exclue. */
577:/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
578:export interface ChercheurDeChemin {
580:   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
582:   * Plusieurs chemins peuvent avoir le même coût : n'importe lequel convient.
587:   * - case qui n'est pas un nombre : TypeError « Brique 3 : une case doit être un nombre » ;
589:   *   « Brique 3 : la case <c> est hors de la carte ».
591:   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
594:  chercher(depart: number, arrivee: number): Chemin | null;
598: * Fabrique de la brique 3 : reçoit la carte une fois, hors du tour. Les
600: * remet à zéro un tableau de toute la carte.
602: * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
603: * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; dimensions qui
605: * inconnue : RangeError, message qui commence par « Brique 3 : ».
607:export type CreerChercheurDeChemin = (carte: Carte) => ChercheurDeChemin;
712:/** Ce que rend le générateur de la brique 3. */
714:  ca
[… 1976 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && sed -n 250,310p src/contrat.ts; sed -n 560,610p src/contrat.ts; cat tests/a-implementer.test.ts | head -60; grep -n -A12 "brique 3" FICHE_DE_CADRAGE.md | head -60
```

Résultat :

```
// --- Brique 3 : la carte et les demandes de chemin ---------------------------

/**
 * La lettre de chaque terrain sur la carte.
 * La montagne est « R » (comme roc) parce que « M » est déjà le marais.
 */
export const LETTRE_TERRAIN = {
  plaine: "P",
  foret: "F",
  colline: "C",
  marais: "M",
  eau: "E",
  montagne: "R",
} as const;

/** Une lettre de terrain : P, F, C, M, E ou R. */
export type LettreTerrain = "P" | "F" | "C" | "M" | "E" | "R";

/**
 * Le coût d'un pas qui entre dans une case de ce terrain ; null : infranchissable.
 *
 * Le coût est celui de la case d'arrivée : aller de la plaine au marais coûte 8,
 * revenir coûte 1. Le réseau des cases est donc orienté. Pour savoir si un
 * caractère est une lettre de terrain, utiliser Object.hasOwn(COUT_ENTREE, c),
 * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
 */
export const COUT_ENTREE: Readonly<Record<LettreTerrain, number | null>> = {
  P: 1,
  F: 3,
  C: 5,
  M: 8,
  E: null,
  R: null,
};

/**
 * La carte : un rectangle de cases, un caractère de terrain par case.
 *
 * `lignes[y][x]` est le terrain de la case de colonne x et de ligne y. Ouvert
 * dans un éditeur, le fichier montre la carte telle quelle, une ligne par ligne.
 *
 * Partout ailleurs, une case se désigne par un seul entier, son indice :
 * `y * largeur + x`, de 0 à largeur * hauteur - 1. On retrouve x = indice % largeur
 * et y = Math.floor(indice / largeur). Une case a au plus quatre voisines (haut,
 * bas, gauche, droite) ; la carte ne boucle pas : à droite de x = largeur - 1 il
 * n'y a rien, même si l'indice + 1 existe (c'est la ligne suivante).
 */
export interface Carte {
  /** Nombre de colonnes, entier d'au moins 1. */
  largeur: number;
  /** Nombre de lignes, entier d'au moins 1. */
  hauteur: number;
  /** `hauteur` chaînes de `largeur` lettres de terrain chacune. */
  lignes: string[];
}

/** Une demande de chemin : un monstre en chasse veut rejoindre son joueur. */
export interface DemandeChemin {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Identifiant du monstre, entier d'au moins 0. */
 */
export type CreerMinuteries = () => Minuteries;

// --- Brique 3 : faire poursuivre les joueurs par les monstres (issue #5) -----

/** Un chemin trouvé par la brique 3. */
export interface Chemin {
  /** Somme des coûts d'entrée des cases du chemin, la case de départ exclue. */
  cout: number;
  /**
   * Les indices des cases, du départ à l'arrivée compris ; chacune est voisine
   * de la précédente et franchissable (le départ excepté : on en sort toujours).
   * Monstre déjà sur la case du joueur : [depart], coût 0.
   */
  cases: number[];
}

/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
export interface ChercheurDeChemin {
  /**
   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
   *
   * Plusieurs chemins peuvent avoir le même coût : n'importe lequel convient.
   * Deux recherches de suite ne
[… 3953 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && awk '/## 4/,/## 5/' FICHE_DE_CADRAGE.md | grep -n -i -B2 -A25 "brique 3" | head -70; cat src/a-implementer.ts | head -30
```

Résultat :

```
31-| Le ou la responsable | Louis Scarfone |
32-
33:### Brique 3 - Parcourir un réseau : faire poursuivre les joueurs par les monstres
34-
35-| | |
36-| --- | --- |
37-| Le besoin du client, en une phrase | Donner à chaque monstre en chasse le chemin le moins coûteux jusqu'au joueur qu'il poursuit, en tenant compte du terrain. |
38-| Le critère d'acceptation | Pour 95 tours sur 100, les chemins du tour en moins de 20 ms ; chaque chemin le moins coûteux possible ; un joueur inatteignable signalé. |
39-| La taille du problème aux trois échelles | petite : 16 384 cases, 20 chemins par tour ; moyenne : 262 144 cases, 200 chemins par tour ; grande : 4 194 304 cases, 2 000 chemins par tour |
40-| Approche A | Dijkstra avec tas, arrêté dès qu'il atteint le joueur |
41-| Approche B | A*, avec la distance de Manhattan comme estimation : chaque pas coûte au moins 1, elle ne surestime jamais |
42-| Une troisième approche | aucune ; la carte est rangée en tableaux compacts (un octet de terrain par case, les quatre voisins calculés). La matrice est écartée par le calcul : 262 144 x 262 144 cases à la moyenne échelle. |
43-| La prédiction | Le joueur poursuivi est proche du monstre : A* fonce vers lui et visite bien moins de cases que Dijkstra, qui s'étend dans toutes les directions. Nous pensons qu'A* tient les 200 chemins de la moyenne échelle et que Dijkstra ne les tient pas ; aucun des deux ne tiendra les 2 000 chemins de la grande. La taille de la carte compte peu tant que le joueur est atteignable ; un joueur inatteignable, lui, fait parcourir toute sa région de la carte : à la grande échelle, des millions de cases pour une seule demande. |
44-| L'instance de référence | une carte de 6 x 6 cases et 3 demandes : la ligne droite traverse un marais alors qu'un détour par la plaine coûte moins, un joueur sur une île est inatteignable, un monstre est déjà sur la case du joueur ; les coûts attendus calculés à la main. |
45-| Le ou la responsable | Alexandre Duro |
46-
47-### Brique 4 - Optimiser sous contrainte : préparer un transfert entre deux villes
48-
49-| | |
50-| --- | --- |
51-| Le besoin du client, en une phrase | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter sans dépasser ce que sa monture peut porter, pour que leur revente en ville B rapporte le plus de pièces d'or. |
52-| Le critère d'acceptation | Pour 95 tours sur 100, les transferts du tour en moins de 5 ms ; au moins 95 % de la meilleure valeur pour 95 transferts sur 100, vérifié à la petite échelle. |
53-| La taille du problème aux trois échelles | petite : coffres de 10 à 50 objets, un transfert tous les 2 tours ; moyenne : 50 à 200 objets, 5 transferts par tour ; grande : 200 à 1 000 objets, 50 transferts par tour. À toutes les échelles, l'inventaire porte de 500 à 15 500 hg selon la monture. |
54-| Approche A | glouton par ratio, la valeur divisée par le poids |
55-| Approche B | programmation dynamique, la capacité de l'inventaire comptée en hectogramme
[… 2640 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

```
// Brique 3, approche A : Dijkstra avec un tas, arrêté dès qu'il atteint le joueur
// (FICHE_DE_CADRAGE.md §4, brique 3). Responsable : Alexandre Duro.
//
// L'idée de Dijkstra : on fait grandir, depuis le monstre, une « tache » de cases
// dont on connaît le coût définitif, toujours par la case la moins chère encore
// en attente. Le tas range ces cases en attente pour donner la moins chère en
// O(log n). Dès que la case du joueur sort du tas, on a sa réponse : on s'arrête.
//
// La carte est rangée en tableaux compacts : un octet de coût d'entrée par case,
// et les quatre voisins se calculent à partir de l'indice. Pas de liste
// d'adjacence ni de matrice : à la moyenne échelle (262 144 cases), une matrice
// aurait 262 144 x 262 144 cases (fiche de cadrage).
//
// Notation des complexités : V cases, E arêtes. Chaque case a au plus quatre
// voisines, donc E <= 4 V.

import { COUT_ENTREE, type Carte, type Chemin, type ChercheurDeChemin } from "../contrat.ts";

/** Plus grande valeur d'un Uint32Array : le dernier numéro de recherche possible. */
const DERNIER_NUMERO = 0xffffffff;

/**
 * Vérifie une dimension de la carte (largeur ou hauteur) et la rend.
 *
 * Point que le contrat ne tranche pas : il dit « RangeError » pour une
 * dimension qui n'est pas un entier d'au moins 1. On suit sa règle commune :
 * une valeur qui n'est pas un nombre du tout (chaîne, null...) a le mauvais type,
 * donc TypeError ; un nombre non permis (0, -1, 1.5, NaN, Infinity) a le bon type
 * mais une mauvaise valeur, donc RangeError.
 *
 * @param nom « largeur » ou « hauteur », pour le message
 * @param valeur la valeur lue dans la carte
 * @returns la dimension, entier d'au moins 1
 * Complexité : O(1).
 */
function verifierDimension(nom: string, valeur: unknown): number {
  if (typeof valeur !== "number") {
    throw new TypeError(`Brique 3 : la ${nom} de la carte doit être un nombre`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < 1) {
    throw new RangeError(`Brique 3 : la ${nom} ${valeur} doit être un entier d'au moins 1`);
  }
  return valeur;
}

/**
 * Valide la carte et la range dans un tableau d'un octet par case : le coût
 * pour ENTRER dans la case (1, 3, 5 ou 8), ou 0 si elle est infranchissable
 * (eau, montagne). Le tableau est rangé par indice : case (x, y) en y * largeur + x.
 *
 * Elle existe pour faire tout le travail lent une seule fois, hors du tour : la
 * recherche n'a plus qu'à lire un octet, sans chaîne ni dictionnaire.
 *
 * Ordre des vérifications (règle du contrat : la première faute donne l'erreur) :
 * l'objet, la largeur, la hauteur, puis les lignes.
 *
 * @param carte la carte reçue, jamais modifiée
 * @returns les coûts d'entrée, un octet par case
 * Complexité : O(V), on lit chaque lettre une fois.
 */
function rangerCarte(carte: Carte): { largeur: number; couts: Uint8Array } {
  if (typeof carte !== "object" || carte === null || Array.isArray(carte)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  const largeur = verifierDimension("largeur", carte.largeur);
  const hauteur = verifierDimension("hauteur", carte.hauteur);
  const lignes: unknown = carte.lignes;
  if (!Array.isArray(lignes) || !lignes.every((ligne) => typeof ligne === "string")) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  if (lignes.length !== hauteur) {
    throw new RangeError(
      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
    );
  }
  const couts = new Uint8Array(largeur * hauteur);
  for (let y = 0; y < hauteur; y++) {
    const ligne: string = lignes[y];
    if (ligne.length !== largeur) {
      throw new RangeError(
        `Brique 3 : la ligne ${y} a ${ligne.length} lettres au lieu de ${largeur} (la largeur)`,
      );
    }
    for (let x = 0; x < largeur; x++) {
      const lettre = ligne[x] as string;
      // Object.hasOwn et non COUT_ENTREE[lettre] !== undefined : « constructor »
      // existe sur tout objet (piège signalé dans le contrat).
      if (!Object.hasOwn(COUT_ENTREE, lettre)) {
        throw new RangeError(`Brique 3 : la lettre « ${lettre} » en (${x}, ${y}) est inconnue`);
      }
      couts[y * largeur + x] = COUT_ENTREE[lettre as keyof typeof COUT_ENTREE] ?? 0;
    }
  }
  return { largeur, couts };
}

/**
 * Vérifie une case demandée (départ ou arrivée) avec les erreurs exactes du
 * contrat. Deux comparaisons : rien de coûteux, on peut l'appeler à chaque recherche.
 *
 * @param c la case reçue
 * @param nombreDeCases V, le nombre de cases de la carte
 * Complexité : O(1).
 */
function verifierCase(c: unknown, nombreDeCases: number): asserts c is number {
  if (typeof c !== "number") {
    throw new TypeError("Brique 3 : une case doit être un nombre");
  }
  if (!Number.isInteger(c) || c < 0 || c >= nombreDeCases) {
    throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }
}

/**
 * Fabrique de l'approche A : valide la carte une fois, la range en tableaux
 * compacts et alloue une seule fois les tableaux de travail. Elle rend l'objet
 * dont la méthode `chercher` fait un Dijkstra à chaque demande.
 *
 * Les tableaux de travail (V cases) :
 * - `meilleur[i]` : le meilleur coût connu pour aller du départ à la case i ;
 * - `precedente[i]` : la case d'où l'on vient pour atteindre i à ce coût, pour
 *   retrouver le chemin à la fin ;
 * - `tampons[i]` : le numéro de la recherche qui a écrit meilleur[i] et
 *   precedente[i] (voir plus bas).
 * Et le tas, rangé dans deux tableaux parallèles `tasCases` et `tasCouts`.
 *
 * Pourquoi des tampons : sans eux, chaque recherche devrait remettre meilleur à
 * « infini » sur toute la carte, soit 4 millions de cases à la grande échelle,
 * même si le joueur est à trois pas (piège noté dans CLAUDE.md). À la place,
 * chaque recherche prend un nouveau numéro. Une valeur de meilleur[i] ne compte
 * que si tampons[i] vaut le numéro de la recherche en cours ; sinon elle date
 * d'une recherche passée et la case est « jamais vue », comme si elle valait
 * l'infini. Changer de numéro efface tout d'un coup, en O(1).
 *
 * Quand le numéro fait le tour : les tampons sont des entiers de 32 bits, donc
 * après 4 294 967 295 recherches le numéro suivant n'existe plus. On remet
 * alors, une seule fois, tous les tampons à 0 (O(V)) et on repart du numéro 1.
 * Sans cette remise, un vieux tampon pourrait reprendre le numéro en cours et
 * faire croire qu'une case a déjà un coût. À 2 000 recherches par tour et 20
 * tours par seconde, cela arrive au bout d'environ 1 200 jours de partie.
 *
 * @param carte la carte, validée ici (erreurs du contrat), jamais modifiée
 * @returns le chercheur de chemin
 * Complexité : O(V) en temps et en mémoire, une seule fois par partie.
 */
export function creerChercheurDijkstra(carte: Carte): ChercheurDeChemin {
  const { largeur, couts } = rangerCarte(carte);
  const nombreDeCases = couts.length;

  const meilleur = new Float64Array(nombreDeCases);
  const precedente = new Int32Array(nombreDeCases);
  const tampons = new Uint32Array(nombreDeCases);
  let numero = 0;

  // Le tas peut contenir plusieurs fois la même case : quand on trouve mieux
  // pour une case déjà dans le tas, on la remet avec son nouveau coût au lieu de
  // chercher l'ancienne pour la modifier (plus simple). L'ancienne, périmée,
  // sera ignorée quand elle sortira. Une case n'entre dans le tas que si son
  // coût baisse, et seule une voisine qui sort du tas peut le faire baisser :
  // au plus 4 entrées par case, plus le départ. 4 V + 1 places suffisent.
  const tailleMaxTas = 4 * nombreDeCases + 1;
  const tasCases = new Int32Array(tailleMaxTas);
  const tasCouts = new Float64Array(tailleMaxTas);
  let tailleTas = 0;

  /**
   * Ajoute la case `c` au tas avec le coût `cout`. On la pose au bout, puis on
   * la fait remonter tant que son parent (indice (k - 1) / 2) coûte plus cher.
   * Complexité : O(log V).
   */
  function pousser(c: number, cout: number): void {
    let k = tailleTas;
    tailleTas++;
    while (k > 0) {
      const parent = (k - 1) >> 1;
      if ((tasCouts[parent] as number) <= cout) break;
      tasCases[k] = tasCases[parent] as number;
      tasCouts[k] = tasCouts[parent] as number;
      k = parent;
    }
    tasCases[k] = c;
    tasCouts[k] = cout;
  }

  /**
   * Retire le sommet du tas (la case la moins chère) : le dernier élément prend
   * sa place puis redescend vers le plus petit de ses deux enfants (indices
   * 2k + 1 et 2k + 2) tant qu'il coûte plus cher. Le tas ne doit pas être vide.
   * Complexité : O(log V).
   */
  function retirerSommet(): void {
    tailleTas--;
    const c = tasCases[tailleTas] as number;
    const cout = tasCouts[tailleTas] as number;
    let k = 0;
    while (true) {
      let enfant = 2 * k + 1;
      if (enfant >= tailleTas) break;
      if (
        enfant + 1 < tailleTas &&
        (tasCouts[enfant + 1] as number) < (tasCouts[enfant] as number)
      ) {
        enfant++;
      }
      if ((tasCouts[enfant] as number) >= cout) break;
      tasCases[k] = tasCases[enfant] as number;
      tasCouts[k] = tasCouts[enfant] as number;
      k = enfant;
    }
    tasCases[k] = c;
    tasCouts[k] = cout;
  }

  /**
   * Regarde la voisine `v` de la case `u` (atteinte au coût `coutU`) : si entrer
   * dans v depuis u coûte moins que tout ce qu'on connaît pour v dans cette
   * recherche, on retient ce coût, on note u comme précédente et on met v dans
   * le tas. Une case infranchissable (octet 0) n'est jamais entrée.
   * Complexité : O(log V).
   */
  function relacher(u: number, coutU: number, v: number): void {
    const entree = couts[v] as number;
    if (entree === 0) return;
    const parU = coutU + entree;
    if (tampons[v] === numero && (meilleur[v] as number) <= parU) return;
    tampons[v] = numero;
    meilleur[v] = parU;
    precedente[v] = u;
    pousser(v, parU);
  }

  /**
   * Remonte les cases précédentes depuis l'arrivée jusqu'au départ, puis
   * retourne la liste pour qu'elle aille du départ à l'arrivée.
   * Complexité : O(L), L le nombre de cases du chemin.
   */
  function reconstruire(depart: number, arrivee: number): Chemin {
    const cases: number[] = [];
    let c = arrivee;
    while (c !== depart) {
      cases.push(c);
      c = precedente[c] as number;
    }
    cases.push(depart);
    cases.reverse();
    return { cout: meilleur[arrivee] as number, cases };
  }

  /**
   * Cherche le chemin le moins coûteux de `depart` à `arrivee` (contrat :
   * ChercheurDeChemin.chercher).
   *
   * Règles :
   * - le coût d'un pas est celui de la case où l'on ENTRE : aller de la plaine
   *   au marais coûte 8, revenir coûte 1, le réseau est orienté ;
   * - la case de départ ne coûte rien et on en sort toujours, même si c'est de
   *   l'eau (le monstre y est déjà) ;
   * - point que le contrat ne tranche pas : si le départ et l'arrivée sont la
   *   même case, la réponse est le coût 0 et cette seule case, même si elle est
   *   infranchissable (le monstre est déjà sur place, il n'a rien à franchir) ;
   * - une arrivée infranchissable (autre que le départ) rend null tout de suite,
   *   sans parcourir la carte : on ne peut jamais y entrer.
   *
   * Pourquoi s'arrêter quand le joueur SORT du tas, et pas quand il y entre :
   * quand une case entre dans le tas, on connaît un chemin vers elle, pas
   * forcément le meilleur ; un détour encore en attente peut faire moins cher
   * (la ligne droite par le marais entre la première, le détour par la plaine
   * gagne ensuite). Quand elle sort, c'est la moins chère de tout le tas ; comme
   * aucun pas ne coûte moins de 1, tout autre chemin passe par une case du tas
   * et coûte au moins autant : son coût est définitif.
   *
   * Un joueur inatteignable se détecte quand le tas se vide sans l'avoir vu
   * sortir : la fonction rend null. Pour le savoir, il a fallu visiter toute la
   * région du monstre (toutes les cases qu'il peut atteindre) : à la grande
   * échelle, des millions de cases pour une seule demande.
   *
   * @param depart la case du monstre
   * @param arrivee la case du joueur
   * @returns le chemin (coût et cases), ou null si le joueur est inatteignable
   * Complexité : O((V + E) log V) au pire, soit O(V log V) puisque E <= 4 V ;
   * bien moins quand le joueur est proche, car on s'arrête dès qu'on l'atteint.
   */
  function chercher(depart: number, arrivee: number): Chemin | null {
    verifierCase(depart, nombreDeCases);
    verifierCase(arrivee, nombreDeCases);
    if (depart === arrivee) return { cout: 0, cases: [depart] };
    if (couts[arrivee] === 0) return null;

    // Nouveau numéro de recherche : toutes les valeurs des recherches passées
    // deviennent périmées d'un coup, sans rien effacer (voir la fabrique).
    if (numero === DERNIER_NUMERO) {
      tampons.fill(0);
      numero = 0;
    }
    numero++;

    tailleTas = 0;
    tampons[depart] = numero;
    meilleur[depart] = 0;
    precedente[depart] = -1;
    pousser(depart, 0);

    while (tailleTas > 0) {
      const u = tasCases[0] as number;
      const coutU = tasCouts[0] as number;
      retirerSommet();
      // Entrée périmée : on a trouvé mieux pour u depuis qu'elle a été poussée.
      if (coutU > (meilleur[u] as number)) continue;
      if (u === arrivee) return reconstruire(depart, arrivee);

      // Les quatre voisines, calculées à partir de l'indice. La carte ne boucle
      // pas : on teste le bord avant chaque voisine.
      const x = u % largeur;
      if (u >= largeur) relacher(u, coutU, u - largeur); // en haut
      if (u + largeur < nombreDeCases) relacher(u, coutU, u + largeur); // en bas
      if (x > 0) relacher(u, coutU, u - 1); // à gauche
      if (x < largeur - 1) relacher(u, coutU, u + 1); // à droite
    }
    return null;
  }

  return { chercher };
}

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/index.ts`

```
// Brique 3 : faire poursuivre les joueurs par les monstres. Responsable : Alexandre Duro.
//
// Ce fichier choisit l'approche branchée sous le nom que le contrat attend
// (CreerChercheurDeChemin dans src/contrat.ts). Pour l'instant : l'approche A,
// Dijkstra avec tas (dijkstra.ts). A* viendra dans son propre fichier.

import type { CreerChercheurDeChemin } from "../contrat.ts";
import { creerChercheurDijkstra } from "./dijkstra.ts";

/**
 * Fabrique de la brique 3 : reçoit la carte une fois et rend l'objet qui
 * cherche un chemin entre deux cases. Branchée sur Dijkstra avec tas.
 * Complexité : celle de creerChercheurDijkstra, O(V) une fois par partie.
 */
export const creerChercheurDeChemin: CreerChercheurDeChemin = creerChercheurDijkstra;

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/index.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && npm run format >/dev/null 2>&1; git diff --stat; npm run verifier 2>&1 | tail -60
```

Résultat :

```
 src/brique3-chemins/index.ts | 13 +++++++------
 1 file changed, 7 insertions(+), 6 deletions(-)

> nuit-blanche-studio@1.0.0 verifier
> npm run lint && npm run types && npm test


> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 21 files in 8ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

src/brique3-chemins/dijkstra.ts(78,11): error TS2322: Type 'string | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.
[This command modified 1 file you've previously read: ../issue-5/src/brique3-chemins/dijkstra.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && sed -n 70,82p src/brique3-chemins/dijkstra.ts; git diff --stat src/brique3-chemins/dijkstra.ts
```

Résultat :

```
  }
  if (lignes.length !== hauteur) {
    throw new RangeError(
      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
    );
  }
  const couts = new Uint8Array(largeur * hauteur);
  for (let y = 0; y < hauteur; y++) {
    const ligne: string = lignes[y];
    if (ligne.length !== largeur) {
      throw new RangeError(
        `Brique 3 : la ligne ${y} a ${ligne.length} lettres au lieu de ${largeur} (la largeur)`,
      );
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Résultat :

```
76	  const couts = new Uint8Array(largeur * hauteur);
77	  for (let y = 0; y < hauteur; y++) {
78	    const ligne: string = lignes[y];
79	    if (ligne.length !== largeur) {
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
    const ligne: string = lignes[y];
```

Par :
```
    const ligne = lignes[y] as string;
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && npm run verifier 2>&1 | grep -v "^\s*✔" | tail -50
```

Résultat :

```
▶ choisir et mélanger
▶ les erreurs explicites
▶ l'instance de référence (fiche de cadrage, brique 3)
▶ le réseau orienté : le coût d'un pas est celui de la case d'arrivée
▶ les arrivées et départs infranchissables
▶ une case hors de la carte (erreurs du contrat)
▶ deux recherches de suite ne se polluent pas
▶ une carte d'une seule case
▶ une carte mal formée (erreurs du contrat)
▶ propriété : même coût que la méthode naïve sur des cartes tirées au hasard
▶ la détection elle-même
▶ le dépôt
ℹ tests 64
ℹ suites 18
ℹ pass 64
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 320.609833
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
ℹ  brique3-chemins     |        |          |         | 
ℹ   dijkstra.ts        |  98.45 |    95.89 |  100.00 | 38-39 292-294
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  serveur             |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ ---------------------------------------------------------------------
ℹ all files            |  99.69 |    97.60 |  100.00 | 
ℹ ---------------------------------------------------------------------
ℹ end of coverage report
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && S=<tmp-session>/scratchpad/essai-b3.ts && cat > $S <<EOF
import { creerChercheurDeChemin as f } from "$PWD/src/brique3-chemins/index.ts";
for (const c of [{largeur:"2",hauteur:1,lignes:["PP"]},{largeur:2,hauteur:null,lignes:["PP"]},[], {largeur:1,hauteur:1,lignes:["E"]}]) {
  try { const r = f(c as never); console.log("ok", JSON.stringify(r.chercher(0,0))); } catch (e) { console.log((e as Error).name, (e as Error).message); }
}
const n = 2048; const l = Array.from({length:n}, (_, y) => y === n-1 ? "E".repeat(n) : "P".repeat(n));
const ch = f({largeur:n,hauteur:n,lignes:l});
let t = performance.now(); console.log(ch.chercher(0, n*n-1), "inatteignable ms", (performance.now()-t).toFixed(1));
t = performance.now(); console.log(ch.chercher(n*1000+1000, n*1003+1004)?.cout, "proche ms", (performance.now()-t).toFixed(3));
EOF
node $S
```

Résultat :

```
TypeError Brique 3 : la largeur de la carte doit être un nombre
TypeError Brique 3 : la hauteur de la carte doit être un nombre
TypeError Brique 3 : la carte est mal formée
ok {"cout":0,"cases":[0]}
null inatteignable ms 0.0
7 proche ms 0.210
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git add src/brique3-chemins/ && git status --short && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
feat(brique3): Dijkstra avec tas sur tableaux compacts

Approche A de la fiche de cadrage : un octet de coût d'entrée par case,
les quatre voisins calculés, tableaux de travail alloués une fois, numéro
de recherche au lieu d'une remise à zéro, arrêt quand le joueur sort du tas.

Closes #5

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/5-brique3-chemins 2>&1 | tail -2 && git log --oneline -4
```

Résultat :

```
A  src/brique3-chemins/dijkstra.ts
M  src/brique3-chemins/index.ts
   1876fb1..37b2105  feat/5-brique3-chemins -> feat/5-brique3-chemins
branch 'feat/5-brique3-chemins' set up to track 'origin/feat/5-brique3-chemins'.
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts
5152fcc Merge commit '5f1a713' into feat/5-brique3-chemins
1876fb1 test(brique3): instance de référence, cas limites et méthode naïve
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

### Réponse de l'agent (14:54:39 UTC)

L'approche A (Dijkstra avec un tas, sur une carte en tableaux compacts) est écrite, commitée et poussée. `npm run verifier` passe : lint, types, et 64 tests sur 64, dont ceux de la brique 3. Je n'ai pas modifié le test.

## 1. Commits et fichiers

```
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts   (auteur Alexandre Duro, Closes #5)
5152fcc Merge commit '5f1a713' into feat/5-brique3-chemins
1876fb1 test(brique3): instance de référence, cas limites et méthode naïve
```

Le commit `test:` vient bien avant le commit de code. Les crochets git ont tourné normalement, et la branche `feat/5-brique3-chemins` est poussée.

Fichiers touchés, rien d'autre :
- `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts` (nouveau)
- `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/index.ts` : il branche `creerChercheurDijkstra` sous le nom `creerChercheurDeChemin` et n'importe plus `aImplementer`.

## 2. Tests

Sortie de `npm run verifier` :
- tests : 64, réussis 64, échecs 0 ;
- couverture de `dijkstra.ts` : 98,45 % des lignes, 95,89 % des branches, 100 % des fonctions ;
- couverture totale : 99,69 % des lignes, 97,60 % des branches, 100 % des fonctions.

Les tests ne passent pas par deux endroits :
- **Lignes 38-39** : la `TypeError` pour une dimension qui n'est pas un nombre. Le test ne la vérifie pas. Je l'ai essayée à part : elle donne bien « Brique 3 : la largeur de la carte doit être un nombre ».
- **Lignes 292-294** : le cas où le numéro de recherche fait le tour. On ne peut pas le tester sans faire 4 milliards de recherches.

## 3. Les fonctions

Ici, V est le nombre de cases et E le nombre d'arêtes, avec E ≤ 4 V.

- **`verifierDimension(nom, valeur)`** vérifie la largeur ou la hauteur. Si ce n'est pas un nombre, elle lève une `TypeError`. Si c'est un nombre non permis (0, -1, 1,5, NaN, Infinity), elle lève une `RangeError`. O(1).
- **`rangerCarte(carte)`** valide la carte dans l'ordre : l'objet, puis la largeur, la hauteur et les lignes. Elle range ensuite la carte dans un `Uint8Array`, un octet de coût d'entrée par case, 0 pour une case infranchissable. Elle utilise `Object.hasOwn`, si bien que « constructor » est bien refusé. Une carte qui est un tableau est refusée comme mal formée. O(V).
- **`verifierCase(c, V)`** contrôle une case demandée, avec les erreurs du contrat au caractère près. O(1).
- **`creerChercheurDijkstra(carte)`** est la fabrique. Elle alloue une seule fois les tableaux de travail : `meilleur` (Float64Array), `precedente` (Int32Array), `tampons` (Uint32Array), et le tas en deux tableaux de 4 V + 1 places. O(V) en temps et en mémoire, une fois par partie.
  - **Les tampons** évitent toute remise à zéro de la carte. Une valeur ne compte que si son tampon porte le numéro de la recherche en cours ; on change de numéro au lieu d'effacer.
  - **Quand le numéro fait le tour** (2³² − 1 recherches, environ 1 200 jours à 2 000 recherches par tour), on remet une seule fois les tampons à 0 et on repart du numéro 1. Sinon, un vieux tampon pourrait prendre le numéro en cours.
- **`pousser`** et **`retirerSommet`** gèrent le tas binaire. Une case peut y entrer plusieurs fois ; les entrées périmées sont ignorées quand elles sortent. Une case n'y entre que si son coût baisse, donc au plus 4 fois : c'est ce qui borne le tas à 4 V + 1. O(log V) chacune.
- **`relacher(u, coutU, v)`** regarde la voisine v. Le coût est celui de la case où l'on entre, et une case à 0 n'est jamais entrée. O(log V).
- **`reconstruire`** retrouve le chemin en remontant les cases précédentes, puis le remet dans l'ordre. O(longueur du chemin).
- **`chercher(depart, arrivee)`** valide le départ puis l'arrivée. Elle rend `{cout: 0, cases: [depart]}` si les deux cases sont la même. Elle rend `null` tout de suite si l'arrivée est infranchissable. Sinon, elle fait Dijkstra et s'arrête quand le joueur **sort** du tas.
  - **Pourquoi à la sortie :** à ce moment c'est la case la moins chère du tas, et chaque pas coûte au moins 1. Tout autre chemin passe donc par une case du tas et coûte au moins autant.
  - **Un joueur inatteignable** se voit quand le tas est vide, et la fonction rend `null`. Il a fallu parcourir toute la région du monstre pour le savoir.
  - **Complexité :** O((V + E) log V) au pire, soit O(V log V). C'est bien moins quand le joueur est proche.

## 4. Choix au-delà de la consigne, et écarts

- **Départ égal à l'arrivée, sur une case infranchissable :** j'ai suivi ta consigne, coût 0 et `[depart]`. Le test évite volontairement ce cas, il ne le contredit donc pas.
- **Dimension qui n'est pas un nombre :** j'ai suivi ta consigne, une `TypeError`. Le test vérifie seulement les `RangeError` des nombres non permis, et ils passent.
- **Ajout de ma part :** une arrivée infranchissable rend `null` en O(1), sans parcourir la carte. Cela ne change aucun résultat.
- **Les messages que le contrat n'impose pas en entier** commencent tous par « Brique 3 : » et nomment la valeur fautive.
- **Un essai rapide** sur une carte de 2048 × 2048, avec un joueur à 7 cases, répond en environ 0,2 ms. Ce n'est pas une mesure officielle : il n'y a pas de CSV.

## 5. Proposition de ligne pour `JOURNAL_IA.md`

> 2026-12-02, brique 3, agent de code : demandé Dijkstra avec tas sur tableaux compacts (octet de coût par case, voisins calculés, numéros de recherche au lieu de remise à zéro) ; gardé le tas qui accepte une case plusieurs fois et la sortie immédiate sur une arrivée infranchissable ; rejeté une liste d'adjacence et le remplissage de `meilleur` à chaque recherche ; erreur trouvée : une faute de type TypeScript sur la lecture d'une ligne (`string | undefined`), corrigée avant le commit.

## Message reçu (15:02:30 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #19 (brique 3) demande des changements : l'agent de tests vient d'ajouter trois tests rouges (`git pull` dans ton worktree, commit `a3be4c9`), à toi de les faire passer sans les modifier. Vise 5 minutes.

Dans `src/brique3-chemins/dijkstra.ts` :
1. **Valider toutes les lignes avant de créer le moindre tableau.** `{ largeur: 2**52, hauteur: 2, lignes: ["P", "P"] }` doit lever une erreur de la brique (« Brique 3 : … »), pas l'erreur native « Invalid typed array length », et une largeur de 500 millions ne doit pas réserver 500 Mo avant d'être refusée.
2. **Un tableau `lignes` à trous** lève « Brique 3 : la carte est mal formée » : parcours les lignes avec une boucle `for` sur les indices, `every` saute les trous.
3. **`-0`** : `chercher(-0, 0)` rend la case `0`, pas `-0`.
4. **Un commentaire faux, à corriger** (vers les lignes 264-270) : il dit que la ligne droite par le marais entre la première dans le tas et que le détour gagne ensuite. Le relecteur a montré que c'est impossible ici : le coût d'un pas ne dépend que de la case où l'on entre, et Dijkstra sort les cases par coût croissant ; la première voisine qui sort est donc la moins chère, et la première fois qu'une case entre dans le tas, son coût est déjà le bon. Une case n'entre donc qu'une fois dans le tas. Vérifie ce raisonnement toi-même, puis tires-en les conséquences honnêtement : le tas n'a besoin que de V + 1 places (à la grande échelle, 4 V + 1 places pèsent environ 200 Mo sur 273), et le saut des entrées périmées n'est jamais pris. Garde ce qui est nécessaire à Dijkstra, retire ce qui est mort, et dis en commentaire pourquoi une case n'entre qu'une fois (c'est un bel argument pour le jury) et ce qui changera avec A*, où l'ordre de sortie ne suit plus le coût seul. Si tu trouves un contre-exemple, garde le mécanisme et montre-le-moi.

`npm run verifier` doit passer, test de propriété compris. Commit `fix(brique3): cartes mal formées extrêmes, zéro négatif, tas à la bonne taille`, même auteur qu'avant (`--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`), même ligne `Co-Authored-By`, puis push. Rends-moi le `git log --oneline -3`, la sortie verte, la couverture de `dijkstra.ts`, et ce que tu as décidé pour le point 4.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git pull -q && git log --oneline -3 && git show a3be4c9 --stat && git show a3be4c9 -- tests/ | head -120
```

Résultat :

```
a3be4c9 test(brique3): cartes mal formées extrêmes et zéro négatif
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts
5152fcc Merge commit '5f1a713' into feat/5-brique3-chemins
commit a3be4c96eb77bfe2bf3c8afe4d07f326609e7b10
Author: Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>
Date:   Wed Dec 2 16:01:42 2026 +0100

    test(brique3): cartes mal formées extrêmes et zéro négatif
    
    Demandés par la relecture de la PR #19 : dimensions énormes que les
    lignes ne suivent pas (erreur de la brique, pas l'erreur native, sans
    réserver de mémoire), tableau de lignes à trous (« carte mal formée »),
    case -0 rendue comme 0.
    
    Rouges sur l'implémentation actuelle : les trois nouveaux tests.
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

 tests/brique3.test.ts | 36 ++++++++++++++++++++++++++++++++++++
 1 file changed, 36 insertions(+)
commit a3be4c96eb77bfe2bf3c8afe4d07f326609e7b10
Author: Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>
Date:   Wed Dec 2 16:01:42 2026 +0100

    test(brique3): cartes mal formées extrêmes et zéro négatif
    
    Demandés par la relecture de la PR #19 : dimensions énormes que les
    lignes ne suivent pas (erreur de la brique, pas l'erreur native, sans
    réserver de mémoire), tableau de lignes à trous (« carte mal formée »),
    case -0 rendue comme 0.
    
    Rouges sur l'implémentation actuelle : les trois nouveaux tests.
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

diff --git a/tests/brique3.test.ts b/tests/brique3.test.ts
index e7aebcb..ee6d9ad 100644
--- a/tests/brique3.test.ts
+++ b/tests/brique3.test.ts
@@ -428,6 +428,42 @@ describe("une carte mal formée (erreurs du contrat)", () => {
     }
     assert.throws(() => fabriquer({ largeur: 11, hauteur: 1, lignes: ["constructor"] }), erreur);
   });
+
+  test("des dimensions énormes que les lignes ne suivent pas lèvent l'erreur de la brique", () => {
+    // Les lignes disent 2 cases de large et 1 ou 2 de haut, les dimensions
+    // annoncent des milliards de cases. La brique doit voir le désaccord avant
+    // d'allouer ses tableaux de travail : sinon elle lève l'erreur native de
+    // JavaScript (« Invalid typed array length ») ou réserve des centaines de
+    // mégaoctets pour rien.
+    const erreur = { name: "RangeError", message: /^Brique 3 : / };
+    const avant = process.memoryUsage().arrayBuffers;
+    assert.throws(() => fabriquer({ largeur: 2 ** 52, hauteur: 2, lignes: ["P", "P"] }), erreur);
+    assert.throws(() => fabriquer({ largeur: 500_000_000, hauteur: 1, lignes: ["P"] }), erreur);
+    const reserve = process.memoryUsage().arrayBuffers - avant;
+    assert.ok(reserve < 64 * 1024 * 1024, `la brique a réservé ${reserve} octets avant de refuser`);
+  });
+
+  test("un tableau de lignes à trous lève l'erreur « carte mal formée »", () => {
+    // Un tableau de 2 cases dont la première n'a jamais été remplie : sa
+    // longueur est bonne, 
[… 993 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Résultat :

```
44	}
45	
46	/**
47	 * Valide la carte et la range dans un tableau d'un octet par case : le coût
48	 * pour ENTRER dans la case (1, 3, 5 ou 8), ou 0 si elle est infranchissable
49	 * (eau, montagne). Le tableau est rangé par indice : case (x, y) en y * largeur + x.
50	 *
51	 * Elle existe pour faire tout le travail lent une seule fois, hors du tour : la
52	 * recherche n'a plus qu'à lire un octet, sans chaîne ni dictionnaire.
53	 *
54	 * Ordre des vérifications (règle du contrat : la première faute donne l'erreur) :
55	 * l'objet, la largeur, la hauteur, puis les lignes.
56	 *
57	 * @param carte la carte reçue, jamais modifiée
58	 * @returns les coûts d'entrée, un octet par case
59	 * Complexité : O(V), on lit chaque lettre une fois.
60	 */
61	function rangerCarte(carte: Carte): { largeur: number; couts: Uint8Array } {
62	  if (typeof carte !== "object" || carte === null || Array.isArray(carte)) {
63	    throw new TypeError("Brique 3 : la carte est mal formée");
64	  }
65	  const largeur = verifierDimension("largeur", carte.largeur);
66	  const hauteur = verifierDimension("hauteur", carte.hauteur);
67	  const lignes: unknown = carte.lignes;
68	  if (!Array.isArray(lignes) || !lignes.every((ligne) => typeof ligne === "string")) {
69	    throw new TypeError("Brique 3 : la carte est mal formée");
70	  }
71	  if (lignes.length !== hauteur) {
72	    throw new RangeError(
73	      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
74	    );
75	  }
76	  const couts = new Uint8Array(largeur * hauteur);
77	  for (let y = 0; y < hauteur; y++) {
78	    const ligne = lignes[y] as string;
79	    if (ligne.length !== largeur) {
80	      throw new RangeError(
81	        `Brique 3 : la ligne ${y} a ${ligne.length} lettres au lieu de ${largeur} (la largeur)`,
82	      );
83	    }
84	    for (let x = 0; x < largeur; x++) {
85	      const lettre = ligne[x] as string;
86	      // Object.hasOwn et non COUT_ENTREE[lettre] !== undefined : « constructor »
87	      // existe sur tout objet (piège signalé dans le contrat).
88	      if (!Object.hasOwn(COUT_ENTREE, lettre)) {
89	        throw new RangeError(`Brique 3 : la lettre « ${lettre} » en (${x}, ${y}) est inconnue`);
90	      }
91	      couts[y * largeur + x] = COUT_ENTREE[lettre as keyof typeof COUT_ENTREE] ?? 0;
92	    }
93	  }
94	  return { largeur, couts };
95	}
96	
97	/**
98	 * Vérifie une case demandée (départ ou arrivée) avec les erreurs exactes du
99	 * contrat. Deux comparaisons : rien de coûteux, on peut l'appeler à chaque recherche.
100	 *
101	 * @param c la case reçue
102	 * @param nombreDeCases V, le nombre de cases de la carte
103	 * Complexité : O(1).
104	 */
105	function verifierCase(c: unknown, nombreDeCases: number): asserts c is number {
106	  if (typeof c !== "number") {
107	    throw new TypeError("Brique 3 : une case doit être un nombre");
108	  }
109	  if (!Number.isInteger(c) || c < 0 || c >= nombreDeCases) {
110	    throw new RangeError(`Brique 3 : la case ${c}
[… 2389 caractères coupés à l'export]
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
 * Ordre des vérifications (règle du contrat : la première faute donne l'erreur) :
 * l'objet, la largeur, la hauteur, puis les lignes.
 *
 * @param carte la carte reçue, jamais modifiée
 * @returns les coûts d'entrée, un octet par case
 * Complexité : O(V), on lit chaque lettre une fois.
 */
function rangerCarte(carte: Carte): { largeur: number; couts: Uint8Array } {
  if (typeof carte !== "object" || carte === null || Array.isArray(carte)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  const largeur = verifierDimension("largeur", carte.largeur);
  const hauteur = verifierDimension("hauteur", carte.hauteur);
  const lignes: unknown = carte.lignes;
  if (!Array.isArray(lignes) || !lignes.every((ligne) => typeof ligne === "string")) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  if (lignes.length !== hauteur) {
    throw new RangeError(
      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
    );
  }
  const couts = new Uint8Array(largeur * hauteur);
  for (let y = 0; y < hauteur; y++) {
    const ligne = lignes[y] as string;
    if (ligne.length !== largeur) {
      throw new RangeError(
        `Brique 3 : la ligne ${y} a ${ligne.length} lettres au lieu de ${largeur} (la largeur)`,
      );
    }
    for (let x = 0; x < largeur; x++) {
      const lettre = ligne[x] as string;
      // Object.hasOwn et non COUT_ENTREE[lettre] !== undefined : « constructor »
      // existe sur tout objet (piège signalé dans le contrat).
      if (!Object.hasOwn(COUT_ENTREE, lettre)) {
        throw new RangeError(`Brique 3 : la lettre « ${lettre} » en (${x}, ${y}) est inconnue`);
      }
      couts[y * largeur + x] = COUT_ENTREE[lettre as keyof typeof COUT_ENTREE] ?? 0;
    }
  }
  return { largeur, couts };
}
```

Par :
```
 * Ordre des vérifications (règle du contrat : la première faute donne l'erreur) :
 * l'objet, la largeur, la hauteur, le type de chaque ligne, le nombre de
 * lignes, puis la longueur et les lettres de chaque ligne.
 *
 * Toutes les lignes sont vérifiées AVANT de créer le moindre tableau. Ainsi,
 * des dimensions énormes que les lignes ne suivent pas (largeur 2^52, ou 500
 * millions pour une ligne d'une lettre) sont refusées par une erreur de la
 * brique, sans réserver de mémoire. Une fois les lignes vérifiées,
 * largeur * hauteur est le nombre de lettres réellement reçues : l'allocation
 * ne peut pas dépasser la taille de la carte elle-même.
 *
 * Les lignes se parcourent avec une boucle sur les indices, pas avec `every` :
 * `every` saute les trous d'un tableau (new Array(2) n'a aucune case remplie),
 * alors que la boucle lit undefined et refuse la carte.
 *
 * @param carte la carte reçue, jamais modifiée
 * @returns les coûts d'entrée, un octet par case
 * Complexité : O(V), on lit chaque lettre deux fois (vérification, puis rangement).
 */
function rangerCarte(carte: Carte): { largeur: number; couts: Uint8Array } {
  if (typeof carte !== "object" || carte === null || Array.isArray(carte)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  const largeur = verifierDimension("largeur", carte.largeur);
  const hauteur = verifierDimension("hauteur", carte.hauteur);
  const lignes: unknown = carte.lignes;
  if (!Array.isArray(lignes)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  for (let y = 0; y < lignes.length; y++) {
    if (typeof lignes[y] !== "string") {
      throw new TypeError("Brique 3 : la carte est mal formée");
    }
  }
  if (lignes.length !== hauteur) {
    throw new RangeError(
      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
    );
  }
  for (let y = 0; y < hauteur; y++) {
    const ligne = lignes[y] as string;
    if (ligne.length !== largeur) {
      throw new RangeError(
        `Brique 3 : la ligne ${y} a ${ligne.length} lettres au lieu de ${largeur} (la largeur)`,
      );
    }
    for (let x = 0; x < largeur; x++) {
      const lettre = ligne[x] as string;
      // Object.hasOwn et non COUT_ENTREE[lettre] !== undefined : « constructor »
      // existe sur tout objet (piège signalé dans le contrat).
      if (!Object.hasOwn(COUT_ENTREE, lettre)) {
        throw new RangeError(`Brique 3 : la lettre « ${lettre} » en (${x}, ${y}) est inconnue`);
      }
    }
  }

  // La carte est valide : on peut allouer et ranger.
  const couts = new Uint8Array(largeur * hauteur);
  for (let y = 0; y < hauteur; y++) {
    const ligne = lignes[y] as string;
    for (let x = 0; x < largeur; x++) {
      couts[y * largeur + x] = COUT_ENTREE[ligne[x] as keyof typeof COUT_ENTREE] ?? 0;
    }
  }
  return { largeur, couts };
}
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Résultat :

```
170	export function creerChercheurDijkstra(carte: Carte): ChercheurDeChemin {
171	  const { largeur, couts } = rangerCarte(carte);
172	  const nombreDeCases = couts.length;
173	
174	  const meilleur = new Float64Array(nombreDeCases);
175	  const precedente = new Int32Array(nombreDeCases);
176	  const tampons = new Uint32Array(nombreDeCases);
177	  let numero = 0;
178	
179	  // Le tas peut contenir plusieurs fois la même case : quand on trouve mieux
180	  // pour une case déjà dans le tas, on la remet avec son nouveau coût au lieu de
181	  // chercher l'ancienne pour la modifier (plus simple). L'ancienne, périmée,
182	  // sera ignorée quand elle sortira. Une case n'entre dans le tas que si son
183	  // coût baisse, et seule une voisine qui sort du tas peut le faire baisser :
184	  // au plus 4 entrées par case, plus le départ. 4 V + 1 places suffisent.
185	  const tailleMaxTas = 4 * nombreDeCases + 1;
186	  const tasCases = new Int32Array(tailleMaxTas);
187	  const tasCouts = new Float64Array(tailleMaxTas);
188	  let tailleTas = 0;
189	
190	  /**
191	   * Ajoute la case `c` au tas avec le coût `cout`. On la pose au bout, puis on
192	   * la fait remonter tant que son parent (indice (k - 1) / 2) coûte plus cher.
193	   * Complexité : O(log V).
194	   */
195	  function pousser(c: number, cout: number): void {
196	    let k = tailleTas;
197	    tailleTas++;
198	    while (k > 0) {
199	      const parent = (k - 1) >> 1;
200	      if ((tasCouts[parent] as number) <= cout) break;
201	      tasCases[k] = tasCases[parent] as number;
202	      tasCouts[k] = tasCouts[parent] as number;
203	      k = parent;
204	    }
205	    tasCases[k] = c;
206	    tasCouts[k] = cout;
207	  }
208	
209	  /**
210	   * Retire le sommet du tas (la case la moins chère) : le dernier élément prend
211	   * sa place puis redescend vers le plus petit de ses deux enfants (indices
212	   * 2k + 1 et 2k + 2) tant qu'il coûte plus cher. Le tas ne doit pas être vide.
213	   * Complexité : O(log V).
214	   */
215	  function retirerSommet(): void {
216	    tailleTas--;
217	    const c = tasCases[tailleTas] as number;
218	    const cout = tasCouts[tailleTas] as number;
219	    let k = 0;
220	    while (true) {
221	      let enfant = 2 * k + 1;
222	      if (enfant >= tailleTas) break;
223	      if (
224	        enfant + 1 < tailleTas &&
225	        (tasCouts[enfant + 1] as number) < (tasCouts[enfant] as number)
226	      ) {
227	        enfant++;
228	      }
229	      if ((tasCouts[enfant] as number) >= cout) break;
230	      tasCases[k] = tasCases[enfant] as number;
231	      tasCouts[k] = tasCouts[enfant] as number;
232	      k = enfant;
233	    }
234	    tasCases[k] = c;
235	    tasCouts[k] = cout;
236	  }
237	
238	  /**
239	   * Regarde la voisine `v` de la case `u` (atteinte au coût `coutU`) : si entrer
240	   * dans v depuis u coûte moins que tout ce qu'on connaît pour v dans cette
241	   * recherche, on retient ce coût, on note u comme précédente et on met v dans
242	   * le tas. U
[… 4787 caractères coupés à l'export]
```

### Réponse de l'agent (15:03:42 UTC)

Raisonnement du point 4 vérifié (voir rapport). J'applique les changements au tas et à la recherche.

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
  const meilleur = new Float64Array(nombreDeCases);
  const precedente = new Int32Array(nombreDeCases);
  const tampons = new Uint32Array(nombreDeCases);
  let numero = 0;

  // Le tas peut contenir plusieurs fois la même case : quand on trouve mieux
  // pour une case déjà dans le tas, on la remet avec son nouveau coût au lieu de
  // chercher l'ancienne pour la modifier (plus simple). L'ancienne, périmée,
  // sera ignorée quand elle sortira. Une case n'entre dans le tas que si son
  // coût baisse, et seule une voisine qui sort du tas peut le faire baisser :
  // au plus 4 entrées par case, plus le départ. 4 V + 1 places suffisent.
  const tailleMaxTas = 4 * nombreDeCases + 1;
  const tasCases = new Int32Array(tailleMaxTas);
  const tasCouts = new Float64Array(tailleMaxTas);
  let tailleTas = 0;
```

Par :
```
  const precedente = new Int32Array(nombreDeCases);
  const tampons = new Uint32Array(nombreDeCases);
  let numero = 0;

  // Une case n'entre qu'UNE fois dans le tas, et la première fois avec son
  // coût définitif. Pourquoi : le coût d'un pas ne dépend que de la case où
  // l'on entre. Pour une case v, tous les chemins qui y entrent paient le même
  // dernier pas, coût(v) ; le meilleur vient donc de la voisine u la moins
  // chère. Or Dijkstra sort les cases par coût croissant : la première voisine
  // de v qui sort du tas est justement la moins chère, et c'est elle qui fait
  // entrer v dans le tas. Aucune voisine sortie plus tard ne peut faire mieux.
  // Conséquences : le tas n'a jamais plus de V cases, et il n'y a jamais
  // d'entrée périmée à sauter. Il suffit de savoir si une case a déjà été vue
  // dans cette recherche (son tampon), sans tableau de meilleur coût : le coût
  // d'une case voyage avec elle dans le tas.
  //
  // Avec A* (autre fichier, autre séance), ce ne sera plus vrai : le tas sort
  // les cases par coût + estimation, pas par coût seul. Une voisine moins chère
  // mais plus loin du joueur peut sortir après une autre plus chère, et trouver
  // mieux pour une case déjà dans le tas. A* aura besoin d'un tableau du
  // meilleur coût connu, de remettre une case dans le tas quand son coût baisse
  // (au plus 4 fois, 4 V + 1 places) et de sauter les entrées périmées.
  const tasCases = new Int32Array(nombreDeCases);
  const tasCouts = new Float64Array(nombreDeCases);
  let tailleTas = 0;
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
  /**
   * Regarde la voisine `v` de la case `u` (atteinte au coût `coutU`) : si entrer
   * dans v depuis u coûte moins que tout ce qu'on connaît pour v dans cette
   * recherche, on retient ce coût, on note u comme précédente et on met v dans
   * le tas. Une case infranchissable (octet 0) n'est jamais entrée.
   * Complexité : O(log V).
   */
  function relacher(u: number, coutU: number, v: number): void {
    const entree = couts[v] as number;
    if (entree === 0) return;
    const parU = coutU + entree;
    if (tampons[v] === numero && (meilleur[v] as number) <= parU) return;
    tampons[v] = numero;
    meilleur[v] = parU;
    precedente[v] = u;
    pousser(v, parU);
  }

  /**
   * Remonte les cases précédentes depuis l'arrivée jusqu'au départ, puis
   * retourne la liste pour qu'elle aille du départ à l'arrivée.
   * Complexité : O(L), L le nombre de cases du chemin.
   */
  function reconstruire(depart: number, arrivee: number): Chemin {
    const cases: number[] = [];
    let c = arrivee;
    while (c !== depart) {
      cases.push(c);
      c = precedente[c] as number;
    }
    cases.push(depart);
    cases.reverse();
    return { cout: meilleur[arrivee] as number, cases };
  }
```

Par :
```
  /**
   * Regarde la voisine `v` de la case `u` (sortie du tas au coût `coutU`) : si v
   * est franchissable et pas encore vue dans cette recherche, on la marque vue,
   * on note u comme précédente et on la met dans le tas au coût coutU + coût
   * d'entrée de v. Ce coût est déjà le bon (voir la fabrique) : une case déjà
   * vue n'a jamais besoin d'être revue.
   * Complexité : O(log V).
   */
  function relacher(u: number, coutU: number, v: number): void {
    const entree = couts[v] as number;
    if (entree === 0 || tampons[v] === numero) return;
    tampons[v] = numero;
    precedente[v] = u;
    pousser(v, coutU + entree);
  }

  /**
   * Remonte les cases précédentes depuis l'arrivée jusqu'au départ, puis
   * retourne la liste pour qu'elle aille du départ à l'arrivée.
   * @param cout le coût de l'arrivée, lu quand elle est sortie du tas
   * Complexité : O(L), L le nombre de cases du chemin.
   */
  function reconstruire(depart: number, arrivee: number, cout: number): Chemin {
    const cases: number[] = [];
    let c = arrivee;
    while (c !== depart) {
      cases.push(c);
      c = precedente[c] as number;
    }
    cases.push(depart);
    cases.reverse();
    return { cout, cases };
  }
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
 * @param c la case reçue
 * @param nombreDeCases V, le nombre de cases de la carte
 * Complexité : O(1).
 */
function verifierCase(c: unknown, nombreDeCases: number): asserts c is number {
  if (typeof c !== "number") {
    throw new TypeError("Brique 3 : une case doit être un nombre");
  }
  if (!Number.isInteger(c) || c < 0 || c >= nombreDeCases) {
    throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }
}
```

Par :
```
 * Elle rend la case à utiliser : la même, sauf -0. Pour JavaScript, -0 est un
 * entier qui vaut 0 (-0 === 0), donc c'est la case 0 ; mais Object.is et
 * assert.deepEqual le distinguent de 0, et le chemin rendu doit contenir 0.
 * Ajouter 0 suffit : -0 + 0 donne 0, et tout autre nombre reste inchangé.
 *
 * @param c la case reçue
 * @param nombreDeCases V, le nombre de cases de la carte
 * @returns la case, -0 changé en 0
 * Complexité : O(1).
 */
function lireCase(c: unknown, nombreDeCases: number): number {
  if (typeof c !== "number") {
    throw new TypeError("Brique 3 : une case doit être un nombre");
  }
  if (!Number.isInteger(c) || c < 0 || c >= nombreDeCases) {
    throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }
  return c + 0;
}
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
   * Pourquoi s'arrêter quand le joueur SORT du tas, et pas quand il y entre :
   * quand une case entre dans le tas, on connaît un chemin vers elle, pas
   * forcément le meilleur ; un détour encore en attente peut faire moins cher
   * (la ligne droite par le marais entre la première, le détour par la plaine
   * gagne ensuite). Quand elle sort, c'est la moins chère de tout le tas ; comme
   * aucun pas ne coûte moins de 1, tout autre chemin passe par une case du tas
   * et coûte au moins autant : son coût est définitif.
```

Par :
```
   * Quand s'arrêter : quand le joueur SORT du tas. C'est la règle générale de
   * Dijkstra : une case qui sort est la moins chère de tout le tas, et comme
   * aucun pas ne coûte moins de 1, tout autre chemin vers elle passe par une
   * case encore dans le tas et coûte au moins autant ; son coût est définitif.
   * Ici, grâce au coût porté par la case d'arrivée, il est même déjà juste
   * quand elle entre (voir la fabrique) ; on garde pourtant l'arrêt à la
   * sortie, qui reste juste quelle que soit la règle de coût et qui sera celui
   * d'A*. Il ne coûte que les cases moins chères que le joueur, encore en attente.
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
  function chercher(depart: number, arrivee: number): Chemin | null {
    verifierCase(depart, nombreDeCases);
    verifierCase(arrivee, nombreDeCases);
    if (depart === arrivee) return { cout: 0, cases: [depart] };
    if (couts[arrivee] === 0) return null;
```

Par :
```
  function chercher(caseDepart: number, caseArrivee: number): Chemin | null {
    const depart = lireCase(caseDepart, nombreDeCases);
    const arrivee = lireCase(caseArrivee, nombreDeCases);
    if (depart === arrivee) return { cout: 0, cases: [depart] };
    if (couts[arrivee] === 0) return null;
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
    tampons[depart] = numero;
    meilleur[depart] = 0;
    precedente[depart] = -1;
    pousser(depart, 0);

    while (tailleTas > 0) {
      const u = tasCases[0] as number;
      const coutU = tasCouts[0] as number;
      retirerSommet();
      // Entrée périmée : on a trouvé mieux pour u depuis qu'elle a été poussée.
      if (coutU > (meilleur[u] as number)) continue;
      if (u === arrivee) return reconstruire(depart, arrivee);
```

Par :
```
    tampons[depart] = numero;
    precedente[depart] = -1;
    pousser(depart, 0);

    while (tailleTas > 0) {
      const u = tasCases[0] as number;
      const coutU = tasCouts[0] as number;
      retirerSommet();
      if (u === arrivee) return reconstruire(depart, arrivee, coutU);
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Réponse de l'agent (15:04:22 UTC)

Now the fabrique's doc comment still mentions `meilleur` and the tampons wording; I update it.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && grep -n "meilleur\|4 V\|E <= 4\|O((V" src/brique3-chemins/dijkstra.ts
```

Résultat :

```
15:// voisines, donc E <= 4 V.
151: * - `meilleur[i]` : le meilleur coût connu pour aller du départ à la case i ;
154: * - `tampons[i]` : le numéro de la recherche qui a écrit meilleur[i] et
158: * Pourquoi des tampons : sans eux, chaque recherche devrait remettre meilleur à
161: * chaque recherche prend un nouveau numéro. Une valeur de meilleur[i] ne compte
188:  // dernier pas, coût(v) ; le meilleur vient donc de la voisine u la moins
194:  // dans cette recherche (son tampon), sans tableau de meilleur coût : le coût
201:  // meilleur coût connu, de remettre une case dans le tas quand son coût baisse
202:  // (au plus 4 fois, 4 V + 1 places) et de sauter les entrées périmées.
321:   * Complexité : O((V + E) log V) au pire, soit O(V log V) puisque E <= 4 V ;
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Résultat :

```
146	 * Fabrique de l'approche A : valide la carte une fois, la range en tableaux
147	 * compacts et alloue une seule fois les tableaux de travail. Elle rend l'objet
148	 * dont la méthode `chercher` fait un Dijkstra à chaque demande.
149	 *
150	 * Les tableaux de travail (V cases) :
151	 * - `meilleur[i]` : le meilleur coût connu pour aller du départ à la case i ;
152	 * - `precedente[i]` : la case d'où l'on vient pour atteindre i à ce coût, pour
153	 *   retrouver le chemin à la fin ;
154	 * - `tampons[i]` : le numéro de la recherche qui a écrit meilleur[i] et
155	 *   precedente[i] (voir plus bas).
156	 * Et le tas, rangé dans deux tableaux parallèles `tasCases` et `tasCouts`.
157	 *
158	 * Pourquoi des tampons : sans eux, chaque recherche devrait remettre meilleur à
159	 * « infini » sur toute la carte, soit 4 millions de cases à la grande échelle,
160	 * même si le joueur est à trois pas (piège noté dans CLAUDE.md). À la place,
161	 * chaque recherche prend un nouveau numéro. Une valeur de meilleur[i] ne compte
162	 * que si tampons[i] vaut le numéro de la recherche en cours ; sinon elle date
163	 * d'une recherche passée et la case est « jamais vue », comme si elle valait
164	 * l'infini. Changer de numéro efface tout d'un coup, en O(1).
165	 *
166	 * Quand le numéro fait le tour : les tampons sont des entiers de 32 bits, donc
167	 * après 4 294 967 295 recherches le numéro suivant n'existe plus. On remet
168	 * alors, une seule fois, tous les tampons à 0 (O(V)) et on repart du numéro 1.
169	 * Sans cette remise, un vieux tampon pourrait reprendre le numéro en cours et
170	 * faire croire qu'une case a déjà un coût. À 2 000 recherches par tour et 20
171	 * tours par seconde, cela arrive au bout d'environ 1 200 jours de partie.
172	 *
173	 * @param carte la carte, validée ici (erreurs du contrat), jamais modifiée
174	 * @returns le chercheur de chemin
175	 * Complexité : O(V) en temps et en mémoire, une seule fois par partie.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts`

Remplacer :
```
 * Les tableaux de travail (V cases) :
 * - `meilleur[i]` : le meilleur coût connu pour aller du départ à la case i ;
 * - `precedente[i]` : la case d'où l'on vient pour atteindre i à ce coût, pour
 *   retrouver le chemin à la fin ;
 * - `tampons[i]` : le numéro de la recherche qui a écrit meilleur[i] et
 *   precedente[i] (voir plus bas).
 * Et le tas, rangé dans deux tableaux parallèles `tasCases` et `tasCouts`.
 *
 * Pourquoi des tampons : sans eux, chaque recherche devrait remettre meilleur à
 * « infini » sur toute la carte, soit 4 millions de cases à la grande échelle,
 * même si le joueur est à trois pas (piège noté dans CLAUDE.md). À la place,
 * chaque recherche prend un nouveau numéro. Une valeur de meilleur[i] ne compte
 * que si tampons[i] vaut le numéro de la recherche en cours ; sinon elle date
 * d'une recherche passée et la case est « jamais vue », comme si elle valait
 * l'infini. Changer de numéro efface tout d'un coup, en O(1).
```

Par :
```
 * Les tableaux de travail (V cases chacun) :
 * - `precedente[i]` : la case d'où l'on vient pour atteindre i au meilleur
 *   coût, pour retrouver le chemin à la fin ;
 * - `tampons[i]` : le numéro de la dernière recherche qui a vu la case i
 *   (voir plus bas) ;
 * - le tas, rangé dans deux tableaux parallèles `tasCases` et `tasCouts`.
 *
 * Pourquoi des tampons : sans eux, chaque recherche devrait effacer les marques
 * « déjà vue » de toute la carte, soit 4 millions de cases à la grande échelle,
 * même si le joueur est à trois pas (piège noté dans CLAUDE.md). À la place,
 * chaque recherche prend un nouveau numéro. Une case n'est « vue » que si
 * tampons[i] vaut le numéro de la recherche en cours ; sinon la marque date
 * d'une recherche passée et ne compte pas, et precedente[i] non plus. Changer
 * de numéro efface tout d'un coup, en O(1).
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/src/brique3-chemins/dijkstra.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && npm run format >/dev/null 2>&1; npm run verifier 2>&1 | grep -E "✖|error|ℹ (tests|pass|fail)|dijkstra|all files|Found" | head -30
```

Résultat :

```
ℹ tests 67
ℹ pass 67
ℹ fail 0
ℹ   dijkstra.ts        |  98.61 |    97.30 |  100.00 | 38-39 332-334
ℹ all files            |  99.70 |    98.41 |  100.00 |
```

### Réponse de l'agent (15:04:43 UTC)

Les typed arrays ignorent silencieusement une écriture hors bornes : je vérifie empiriquement, sur une copie jetable, qu'aucune case n'entre deux fois dans le tas.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && S=<tmp-session>/scratchpad && sed -e "s#\"../contrat.ts\"#\"$PWD/src/contrat.ts\"#" -e 's#^  function pousser(c: number, cout: number): void {#&\n    if (tailleTas >= nombreDeCases) throw new Error("tas plein");#' src/brique3-chemins/dijkstra.ts > $S/dij-copie.ts && grep -c "tas plein" $S/dij-copie.ts && cat > $S/essai-tas.ts <<EOF
import { creerChercheurDijkstra as f } from "./dij-copie.ts";
import { creerAlea } from "$PWD/bench/generateur/alea.ts";
const a = creerAlea(2026, "essai"); const L = ["P","F","C","M","M","P","E"];
let n = 0;
for (let k = 0; k < 300; k++) {
  const w = a.entier(1, 60), h = a.entier(1, 60);
  const lignes = Array.from({length:h}, () => Array.from({length:w}, () => a.choisir(L)).join(""));
  const c = f({largeur:w,hauteur:h,lignes});
  for (let d = 0; d < 30; d++) { c.chercher(a.entier(0,w*h-1), a.entier(0,w*h-1)); n++; }
}
console.log("ok", n, "recherches sans dépasser V places");
const r = f({largeur:1,hauteur:1,lignes:["P"]}).chercher(-0,-0); console.log(Object.is(r?.cases[0],0));
EOF
node $S/essai-tas.ts
```

Résultat :

```
1
ok 9000 recherches sans dépasser V places
true
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git add src/brique3-chemins/dijkstra.ts && git status --short && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
fix(brique3): cartes mal formées extrêmes, zéro négatif, tas à la bonne taille

Toutes les lignes sont vérifiées avant d'allouer, avec une boucle sur les
indices (les trous sont refusés). La case -0 devient 0. Le coût étant
celui de la case d'arrivée, une case n'entre qu'une fois dans le tas :
tas de V places, plus d'entrée périmée ni de tableau du meilleur coût.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -q 2>&1 | tail -2; git log --oneline -3
```

Résultat :

```
M  src/brique3-chemins/dijkstra.ts
fd6c5e2 fix(brique3): cartes mal formées extrêmes, zéro négatif, tas à la bonne taille
a3be4c9 test(brique3): cartes mal formées extrêmes et zéro négatif
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts
```

### Réponse de l'agent (15:05:16 UTC)

Les trois tests rouges passent maintenant. Je n'ai pas touché au test, seul `src/brique3-chemins/dijkstra.ts` a changé. Le commit est poussé avec l'auteur Alexandre Duro.

## `git log --oneline -3`

```
fd6c5e2 fix(brique3): cartes mal formées extrêmes, zéro négatif, tas à la bonne taille
a3be4c9 test(brique3): cartes mal formées extrêmes et zéro négatif
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts
```

## `npm run verifier`

- Lint et types passent.
- 67 tests, 67 réussis, 0 échec, test de propriété compris.
- Couverture de `dijkstra.ts` : 98,61 % des lignes, 97,30 % des branches, 100 % des fonctions.
- Deux endroits restent sans test, comme avant :
  - lignes 38-39 : la `TypeError` pour une dimension qui n'est pas un nombre ;
  - lignes 332-334 : le cas où le numéro de recherche fait le tour.
- Couverture totale : 99,70 % des lignes, 98,41 % des branches, 100 % des fonctions.

## Points 1 à 3

1. **Dimensions énormes :** toutes les lignes sont vérifiées avant toute allocation (type, nombre, longueur, lettres), puis on alloue et on range. Une fois les lignes acceptées, largeur × hauteur est le nombre de lettres vraiment reçues. La mémoire réservée ne peut donc pas dépasser la taille de la carte. En contrepartie, chaque lettre est lue deux fois, ce qui reste O(V) et se fait une seule fois par partie.
2. **Lignes à trous :** une boucle `for` sur les indices remplace `every`, et le commentaire dit pourquoi.
3. **`-0` :** `verifierCase` devient `lireCase` et rend `c + 0`, car `-0 + 0` vaut `0`. Le départ et l'arrivée passent tous les deux par là. C'était aussi nécessaire dans la remontée du chemin, qui ajoutait le départ tel quel.

## Point 4 : ce que j'ai décidé

**J'ai vérifié le raisonnement : il est juste, et je n'ai pas trouvé de contre-exemple.**
- Pour une case v, tout chemin qui y entre paie le même dernier pas, coût(v). Le meilleur coût de v vient donc de la voisine la moins chère.
- Dijkstra sort les cases dans l'ordre de leur coût définitif. La première voisine de v qui sort est donc la moins chère, et c'est elle qui fait entrer v dans le tas.
- Une voisine de même coût sortie plus tard ne change rien, et le départ n'est jamais revu.
- J'ai aussi fait un essai jetable sur une copie du fichier : une erreur levée si le tas dépassait V places, 9 000 recherches sur 300 cartes au hasard jusqu'à 60 × 60, aucun dépassement. Cet essai était utile parce qu'un typed array ignore sans rien dire une écriture hors de ses bornes.

**Ce que j'en ai tiré :**
- **Le tas a V places, pas V + 1.** Chacune des V cases, départ compris, y entre au plus une fois. Le « + 1 » de l'ancien calcul comptait le départ à part.
- **Le saut des entrées périmées est retiré**, puisqu'il n'était jamais pris.
- **Le tableau `meilleur` est retiré lui aussi, au-delà de ta consigne.** Il ne servait plus qu'à cette comparaison et au coût final, et le coût de chaque case voyage déjà avec elle dans le tas. Cela économise encore 8 octets par case, environ 32 Mo à la grande échelle.
- `relacher` devient « franchissable et pas encore vue dans cette recherche, sinon rien », avec le tampon comme marque « vue ».
- **Ce que j'ai gardé :**
  - les tampons, qui servent maintenant de marque « vue » ;
  - `precedente` ;
  - l'arrêt quand le joueur sort du tas. Il reste juste quelle que soit la règle de coût et ce sera celui d'A*. Le commentaire précise qu'ici le coût est déjà le bon dès l'entrée dans le tas.
- **Le commentaire faux sur le marais est remplacé.** L'argument « une case n'entre qu'une fois » est écrit au-dessus du tas, pour le jury.
- **Ce qui changera avec A*, écrit en commentaire :** le tas sort les cases par coût plus estimation, plus par coût seul. Deux voisines d'une même case ont des estimations de Manhattan qui diffèrent de 0 ou de 2. Une voisine moins chère mais plus loin du joueur peut donc sortir après une autre plus chère, et trouver mieux pour une case déjà dans le tas. A* aura besoin à nouveau d'un tableau du meilleur coût, de remettre une case dans le tas quand son coût baisse (4 V + 1 places) et de sauter les entrées périmées.

## Ligne proposée pour `JOURNAL_IA.md`

> 2026-12-02, brique 3, agent de code (relecture PR #19) : demandé de valider la carte avant d'allouer, de refuser les lignes à trous, de normaliser -0 et de corriger un commentaire faux ; gardé l'argument du relecteur après vérification (coût porté par la case d'arrivée, donc une seule entrée par case dans le tas : tas de V places, plus d'entrées périmées ni de tableau du meilleur coût) ; rejeté rien ; erreur trouvée : mon commentaire disait que la ligne droite par le marais entrait la première dans le tas, c'était impossible.
