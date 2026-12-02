# Conversation IA - agent de tests (Claude Opus 5.5)

- Agent : agent de tests (Claude Opus 5.5)
- Effort : high
- Issue : #5 - Brique 3 : instance de référence, puis Dijkstra avec tas
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:46:32 UTC)

Tu es l'**agent de tests** de l'issue #5 (brique 3, faire poursuivre les joueurs par les monstres) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de tests et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5` (chemin avec espaces : guillemets). Branche `feat/5-brique3-chemins`, qui part de la branche du contrat, pas encore fusionnée dans `main` : c'est voulu. Lance `npm ci`.

**Auteur des commits** (le responsable de la brique 3) : ajoute à chaque `git commit` l'option `--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`.

## Ta mission

`gh issue view 5 -R RaptorZ99/nuit-blanche-studio`, puis dans `src/contrat.ts` tout ce qui touche la brique 3 (`Carte`, `LETTRE_TERRAIN`, `COUT_ENTREE`, `Chemin`, `ChercheurDeChemin`, `CreerChercheurDeChemin`, `DemandeChemin`) et la fonction vide `src/brique3-chemins/index.ts`. Tu écris un seul fichier : `tests/brique3.test.ts`.

1. **L'instance de référence** de la fiche de cadrage (§4, brique 3) : une carte de 6 x 6 cases et 3 demandes. Première demande : la ligne droite traverse un marais (8 par case) alors qu'un détour par la plaine coûte moins. Deuxième : le joueur est sur une île (entourée d'eau), inatteignable. Troisième : le monstre est déjà sur la case du joueur. Dessine la carte en commentaire avec les lettres du contrat et les coordonnées.
2. **Les coûts attendus, calculés à la main** : pour la première demande, écris le coût de la ligne droite, le coût du détour, et pourquoi aucun autre chemin ne fait mieux (le coût d'un pas est celui de la case où l'on entre ; la case de départ ne coûte rien). Un étudiant doit pouvoir le refaire au tableau.
3. **Le chemin rendu est vérifié, pas imposé** : une aide du test contrôle que les cases se suivent (voisines par un côté), qu'elles sont franchissables, que la première est le départ, la dernière l'arrivée, et que la somme des coûts d'entrée vaut le coût annoncé. Le test n'impose pas un chemin parmi plusieurs de même coût.
4. **Les cas limites** de l'issue : le réseau orienté (de la plaine au marais 8, retour 1 : deux recherches en sens inverse donnent deux coûts différents), une case hors de la carte, une arrivée infranchissable, deux recherches de suite sur le même objet qui ne se polluent pas (dont une inatteignable entre deux atteignables), une carte d'une seule case, une carte mal formée si le contrat le prévoit. Suis à la lettre les erreurs que le contrat annonce.
5. **Un test de propriété à graine fixe** : avec `creerAlea(2026, "test-brique3")` de `bench/generateur/alea.ts`, de petites cartes tirées au hasard (jusqu'à 8 x 8, avec des cases infranchissables) ; pour des couples départ-arrivée tirés au hasard, le coût de la brique est comparé à celui d'une méthode naïve écrite dans le test (relâcher toutes les cases jusqu'à ce que plus rien ne change), y compris le verdict « inatteignable ».
6. Les tests doivent échouer parce que la fonction vide lève « Brique 3 : à implémenter (issue #5) ». `npm run lint` et `npm run types` passent. Commit `test(brique3): instance de référence, cas limites et méthode naïve`, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git status && git log --oneline -3 && ls tests src src/brique3-chemins bench bench/generateur && gh issue view 5 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
On branch feat/5-brique3-chemins
nothing to commit, working tree clean
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
bench:
generateur
harness.ts
resultats

bench/generateur:
alea.ts
brique1.ts
brique2.ts
brique3.ts
brique4.ts

src:
a-implementer.ts
brique1-recherche
brique2-minuteries
brique3-chemins
brique4-transfert
contrat.ts
serveur

src/brique3-chemins:
index.ts

tests:
a-implementer.test.ts
alea.test.ts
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

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) |
[… 965 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && (npm ci >/dev/null 2>&1 &) ; cat src/contrat.ts; echo ----; cat src/brique3-chemins/index.ts src/a-implementer.ts; echo ----; cat bench/generateur/alea.ts; echo ---; cat tests/a-implementer.test.ts | head -60; cat package.json
```

Résultat :

```
<persisted-output>
Output too large (48.5KB). Full output saved to: ~/.claude/projects/-Users-Workingplace-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/b061vsev2.txt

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

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && grep -n -i "brique 3\|Carte\|TERRAIN\|COUT_ENTREE\|Chemin\|DemandeChemin" src/contrat.ts | head -80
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
265:/** Une lettre de terrain : P, F, C, M, E ou R. */
266:export type LettreTerrain = "P" | "F" | "C" | "M" | "E" | "R";
269: * Le coût d'un pas qui entre dans une case de ce terrain ; null : infranchissable.
273: * caractère est une lettre de terrain, utiliser Object.hasOwn(COUT_ENTREE, c),
274: * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
276:export const COUT_ENTREE: Readonly<Record<LettreTerrain, number | null>> = {
286: * La carte : un rectangle de cases, un caractère de terrain par case.
288: * `lignes[y][x]` est le terrain de la case de colonne x et de ligne y. Ouvert
289: * dans un éditeur, le fichier montre la carte telle quelle, une ligne par ligne.
294: * bas, gauche, droite) ; la carte ne boucle pas : à droite de x = largeur - 1 il
297:export interface Carte {
302:  /** `hauteur` chaînes de `largeur` lettres de terrain chacune. */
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
602: * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tablea
[… 812 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && sed -n 1,50p src/contrat.ts | tail -20; sed -n 245,320p src/contrat.ts; sed -n 560,610p src/contrat.ts; echo -----; cat src/brique3-chemins/index.ts src/a-implementer.ts; echo ----; cat bench/generateur/alea.ts | grep -n "export\|^ \*\|//" | head -40; grep -n "brique3\|Brique 3" tests/*.ts | head; cat package.json | grep -A15 scripts
```

Résultat :

```
// =============================================================================
// Les constantes du cadrage
// =============================================================================

/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
export const GRAINE = 2026;

/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
export const NOMBRE_TOURS = 400;

/** Le serveur recalcule le monde vingt fois par seconde. */
export const TOURS_PAR_SECONDE = 20;

/** Durée d'un tour, en millisecondes : 1 000 / 20. */
export const DUREE_TOUR_MS = 50;

/**
 * Une valeur par brique : un temps, un budget, une somme de contrôle...
 *
}

/** Taille de la roue de la file à seaux : 12 000 tours, soit 10 minutes. */
export const TAILLE_ROUE = 12_000;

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
  monstre: number;
  /** Indice de la case du monstre (le départ). */
  caseMo
[… 7087 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && grep -n "interface Alea" -A25 src/contrat.ts; sed -n 75,140p bench/generateur/alea.ts; grep -n -i "brique 3" -A30 FICHE_DE_CADRAGE.md | sed -n 1,80p | grep -i -n "référence\|6 x 6\|île\|marais\|instance" ; head -30 tests/alea.test.ts
```

Résultat :

```
669:export interface Alea {
670-  /** Un réel dans [0, 1). Consomme un tirage. */
671-  reel(): number;
672-  /** Un entier de min à max, bornes comprises. Consomme un tirage. */
673-  entier(min: number, max: number): number;
674-  /** Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage. */
675-  chance(probabilite: number): boolean;
676-  /** Un élément de la liste, chacun avec la même chance. Consomme un tirage. */
677-  choisir<T>(liste: readonly T[]): T;
678-  /** Une copie mélangée de la liste ; la liste reçue n'est pas modifiée. */
679-  melanger<T>(liste: readonly T[]): T[];
680-}
681-
682-// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
683-//
684-// Chaque module reçoit son propre flux d'aléa (creerAlea(graine, "brique1")...)
685-// et les volumes de l'échelle, et rend les objets à écrire. Il n'écrit aucun
686-// fichier lui-même : bench/generer.ts écrit chaque tableau dans FICHIERS[...].
687-// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
688-// présents dès la petite échelle.
689-
690-/** Ce que rend le générateur de la brique 1. */
691-export interface DonneesBrique1 {
692-  comptes: Compte[];
693-  recherches: RecherchePseudo[];
694-}
  if (!Array.isArray(liste)) throw new TypeError("Aléa : la liste doit être un tableau");
}

/**
 * Crée un flux de nombres pseudo-aléatoires (contrat : Alea).
 *
 * Pourquoi une graine bornée à 32 bits : l'état de mulberry32 tient sur 32 bits ;
 * une graine plus grande serait tronquée en silence, et deux graines
 * différentes donneraient les mêmes fichiers. On préfère refuser.
 *
 * @param graine entier de 0 à 4 294 967 295 (2^32 - 1) ; le projet utilise GRAINE, 2026
 * @param flux le nom du flux, non vide : « brique1 », « brique2 »...
 * @returns un objet Alea dont chaque méthode consomme des tirages du flux
 * @throws TypeError si la graine n'est pas un nombre ou le flux pas une chaîne ;
 * RangeError si la graine n'est pas un entier de 0 à 2^32 - 1 ou si le flux est vide
 * Complexité : O(longueur du nom) pour créer, puis O(1) par tirage.
 */
export function creerAlea(graine: number, flux: string): Alea {
  if (typeof graine !== "number") throw new TypeError("Aléa : la graine doit être un nombre");
  if (!Number.isInteger(graine) || graine < 0 || graine > GRAINE_MAX) {
    throw new RangeError("Aléa : la graine doit être un entier de 0 à 4294967295");
  }
  if (typeof flux !== "string") throw new TypeError("Aléa : le flux doit être une chaîne");
  if (flux.length === 0) throw new RangeError("Aléa : le flux doit avoir un nom");

  let etat = hacherFlux(graine, flux);

  /**
   * Un tirage de mulberry32 : avance l'état d'un pas, puis le mélange.
   *
   * L'état avance d'un pas fixe et impair : il parcourt les 2^32 valeurs avant
   * de revenir au départ. Les multiplications et les décalages mélangent ses
   * bits pour que deux états voisins donnent des nombres sans rapport. La somme
   * `t + Math.imul(...)` peut dépasser 
[… 3540 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && grep -n -i "brique 3\|marais\|île\|inatteignable" README.md CAHIER_DES_CHARGES.md | head -20; ls node_modules | head -3
```

Résultat :

```
README.md:50:- La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre.
README.md:57:- Brique 3 : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
CAHIER_DES_CHARGES.md:23:- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
CAHIER_DES_CHARGES.md:24:- Le coût d'un pas est le coût de la case où l'on entre : plaine 1, forêt 3, colline 5, marais 8 ; l'eau et la montagne sont infranchissables. Un monstre se déplace vers les quatre cases voisines. Aller de la plaine au marais coûte 8 et revenir coûte 1 : le réseau des cases est orienté.
CAHIER_DES_CHARGES.md:39:| 3. Faire poursuivre les joueurs par les monstres | Trouver le chemin le moins coûteux d'un monstre jusqu'au joueur qu'il poursuit, sur la carte en cases. Critère : pour 95 tours sur 100, tous les chemins demandés pendant le tour tiennent en 20 ms, et chaque chemin rendu est le moins coûteux possible ; un joueur inatteignable est signalé comme tel. | Parcourir un réseau | matrice, listes d'adjacence ou tableaux compacts ; Dijkstra simple, Dijkstra avec tas, A* |
CAHIER_DES_CHARGES.md:69:- Brique 3 : une carte de 6 x 6 cases et 3 demandes de chemin.
@biomejs
@esbuild
@types
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && cat biome.json; sed -n 1,40p tests/depot.test.ts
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
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

```
// Tests de la brique 3 : faire poursuivre les joueurs par les monstres (issue #5).
//
// Ce qu'on protège : la brique rend, pour chaque demande, le chemin le moins
// coûteux du monstre jusqu'à son joueur, ou null si le joueur est inatteignable
// (contrat : CreerChercheurDeChemin et ChercheurDeChemin dans src/contrat.ts).
//
// Trois familles de tests :
// 1. l'instance de référence de la fiche de cadrage (§4, brique 3), dont les
//    coûts sont calculés à la main ci-dessous ;
// 2. les cas limites de l'issue et du contrat (réseau orienté, case hors de la
//    carte, arrivée infranchissable, recherches de suite, carte d'une case,
//    carte mal formée) ;
// 3. un test de propriété à graine fixe : sur de petites cartes tirées au
//    hasard, le coût de la brique est comparé à celui d'une méthode naïve.
//
// Le chemin rendu est vérifié, pas imposé : quand plusieurs chemins ont le même
// coût, n'importe lequel convient (contrat). L'aide verifierChemin contrôle que
// c'est un vrai chemin de la carte et que ses coûts d'entrée font le total.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
import {
  COUT_ENTREE,
  type Carte,
  type Chemin,
  LETTRE_TERRAIN,
  type LettreTerrain,
} from "../src/contrat.ts";

// =============================================================================
// Les aides du test
// =============================================================================

/**
 * Le coût d'entrée de la case d'indice `indice`, ou null si elle est
 * infranchissable (eau, montagne). Lit la lettre dans `carte.lignes`.
 */
function coutCase(carte: Carte, indice: number): number | null {
  const x = indice % carte.largeur;
  const y = Math.floor(indice / carte.largeur);
  return COUT_ENTREE[carte.lignes[y][x] as LettreTerrain];
}

/**
 * Vrai si les cases a et b se touchent par un côté. La carte ne boucle pas :
 * les indices 5 et 6 d'une carte de largeur 6 se suivent, mais l'un est au bout
 * d'une ligne et l'autre au début de la suivante, ils ne sont pas voisins.
 */
function sontVoisines(carte: Carte, a: number, b: number): boolean {
  const xa = a % carte.largeur;
  const ya = Math.floor(a / carte.largeur);
  const xb = b % carte.largeur;
  const yb = Math.floor(b / carte.largeur);
  return Math.abs(xa - xb) + Math.abs(ya - yb) === 1;
}

/**
 * Vérifie que `chemin` est un vrai chemin de `depart` à `arrivee` sur la carte :
 * la première case est le départ, la dernière l'arrivée, chaque case est un
 * indice de la carte, voisine de la précédente et franchissable (le départ
 * excepté : on en sort toujours), et la somme des coûts d'entrée des cases,
 * départ exclu, vaut le coût annoncé.
 *
 * Elle ne regarde pas si le chemin est le moins coûteux : chaque test compare
 * `chemin.cout` à la valeur attendue à part.
 */
function verifierChemin(carte: Carte, depart: number, arrivee: number, chemin: Chemin): void {
  const nombreDeCases = carte.largeur * carte.hauteur;
  assert.ok(Array.isArray(chemin.cases), "les cases du chemin doivent être un tableau");
  assert.ok(chemin.cases.length >= 1, "un chemin a au moins une case, le départ");
  assert.equal(chemin.cases[0], depart, "la première case doit être le départ");
  assert.equal(chemin.cases[chemin.cases.length - 1], arrivee, "la dernière case doit être l'arrivée");
  let somme = 0;
  for (let i = 0; i < chemin.cases.length; i++) {
    const indice = chemin.cases[i];
    assert.ok(
      Number.isInteger(indice) && indice >= 0 && indice < nombreDeCases,
      `la case ${indice} du chemin n'est pas sur la carte`,
    );
    if (i === 0) continue;
    const precedente = chemin.cases[i - 1];
    assert.ok(
      sontVoisines(carte, precedente, indice),
      `les cases ${precedente} et ${indice} du chemin ne sont pas voisines`,
    );
    const cout = coutCase(carte, indice);
    assert.notEqual(cout, null, `la case ${indice} du chemin est infranchissable`);
    somme += cout ?? 0;
  }
  assert.equal(chemin.cout, somme, "le coût annoncé doit être la somme des coûts d'entrée");
}

/**
 * Cherche un chemin et vérifie qu'il existe, qu'il est valide et qu'il coûte
 * `coutAttendu`. Rend le chemin pour les tests qui veulent le regarder de plus près.
 */
function attendreChemin(
  carte: Carte,
  chercheur: { chercher(depart: number, arrivee: number): Chemin | null },
  depart: number,
  arrivee: number,
  coutAttendu: number,
): Chemin {
  const chemin = chercheur.chercher(depart, arrivee);
  assert.notEqual(chemin, null, `un chemin de ${depart} à ${arrivee} était attendu`);
  if (chemin === null) throw new Error("inaccessible : assert.notEqual a déjà levé");
  verifierChemin(carte, depart, arrivee, chemin);
  assert.equal(chemin.cout, coutAttendu, `coût du chemin de ${depart} à ${arrivee}`);
  return chemin;
}

/**
 * Gèle la carte et son tableau de lignes : si la brique essayait de modifier ce
 * qu'on lui passe (interdit par le contrat), l'écriture lèverait une TypeError.
 */
function geler(carte: Carte): Carte {
  Object.freeze(carte.lignes);
  return Object.freeze(carte);
}

/**
 * Appelle la fabrique avec une valeur de n'importe quel type, pour tester les
 * cartes mal formées sans que TypeScript refuse la compilation.
 */
function fabriquer(valeur: unknown): void {
  creerChercheurDeChemin(valeur as Carte);
}

// =============================================================================
// L'instance de référence (FICHE_DE_CADRAGE.md §4, brique 3)
// =============================================================================
//
// La carte, 6 x 6 cases. Lettres du contrat : P plaine (1), F forêt (3),
// C colline (5), M marais (8), E eau (infranchissable), R montagne
// (infranchissable). Le nombre entre parenthèses est le coût d'un pas qui
// ENTRE dans la case ; la case de départ ne coûte rien.
//
//            x = 0   1   2   3   4   5
//   y = 0       P   P   P   P   P   P      indices  0 à  5
//   y = 1       P   M   M   M   M   P      indices  6 à 11
//   y = 2       P   P   P   P   P   P      indices 12 à 17
//   y = 3       F   C   P   P   E   P      indices 18 à 23
//   y = 4       P   P   P   R   P   E      indices 24 à 29
//   y = 5       M   F   P   P   E   E      indices 30 à 35
//
// Indice d'une case : y * 6 + x. Exemple : (5, 1) a l'indice 1 * 6 + 5 = 11.
//
// Demande 1 : le monstre est en (0, 1), indice 6 ; le joueur en (5, 1), indice 11.
//   - La ligne droite : 6 -> 7 -> 8 -> 9 -> 10 -> 11. On entre dans quatre
//     marais (7, 8, 9, 10) puis dans une plaine (11) : 8 + 8 + 8 + 8 + 1 = 33.
//     C'est le plus court en nombre de cases (5 pas), mais pas le moins coûteux.
//   - Le détour par le haut : 6 -> 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 11. Sept pas,
//     tous dans la plaine : 7 x 1 = 7. Le détour par le bas
//     (6 -> 12 -> 13 -> 14 -> 15 -> 16 -> 17 -> 11) coûte aussi 7 : deux chemins
//     de même coût, le test accepte l'un comme l'autre.
//   - Pourquoi rien ne fait mieux que 7. Chaque pas change x + y de 1 : on part
//     de x + y = 1 et on arrive à x + y = 6, donc tout chemin fait un nombre
//     impair de pas, et au moins 5 (la distance |5 - 0| + |1 - 1| = 5). Un chemin
//     de 5 pas ne peut faire que des pas vers la droite sur la ligne y = 1 :
//     c'est la ligne droite, 33. Tout autre chemin fait donc au moins 7 pas, et
//     chaque pas coûte au moins 1 (la plaine) : au moins 7. Le détour atteint 7.
//   Coût attendu : 7.
//
// Demande 2 : le monstre est en (0, 0), indice 0 ; le joueur en (4, 4), indice 28.
//   La case 28 est une île : ses quatre voisines sont infranchissables,
//   en haut (4, 3) = 22 eau, à gauche (3, 4) = 27 montagne, à droite (5, 4) = 29
//   eau, en bas (4, 5) = 34 eau. On ne peut jamais y entrer.
//   Résultat attendu : null (inatteignable).
//
// Demande 3 : le monstre et le joueur sont tous les deux en (2, 3), indice 20.
//   Le monstre est déjà sur la case du joueur : aucun pas.
//   Résultat attendu : { cout: 0, cases: [20] } (contrat).

/** Fabrique une copie neuve et gelée de la carte de référence. */
function carteDeReference(): Carte {
  return geler({
    largeur: 6,
    hauteur: 6,
    lignes: ["PPPPPP", "PMMMMP", "PPPPPP", "FCPPEP", "PPPRPE", "MFPPEE"],
  });
}

describe("l'instance de référence (fiche de cadrage, brique 3)", () => {
  test("les lettres de la carte sont celles du contrat", () => {
    // Garde-fou du test lui-même : si le contrat changeait ses lettres ou ses
    // coûts, les calculs à la main ci-dessus seraient faux.
    assert.equal(LETTRE_TERRAIN.plaine, "P");
    assert.equal(LETTRE_TERRAIN.marais, "M");
    assert.equal(LETTRE_TERRAIN.eau, "E");
    assert.equal(LETTRE_TERRAIN.montagne, "R");
    assert.equal(COUT_ENTREE.P, 1);
    assert.equal(COUT_ENTREE.M, 8);
    assert.equal(COUT_ENTREE.E, null);
    assert.equal(COUT_ENTREE.R, null);
  });

  test("demande 1 : le détour par la plaine (7) bat la ligne droite par le marais (33)", () => {
    const carte = carteDeReference();
    const chemin = attendreChemin(carte, creerChercheurDeChemin(carte), 6, 11, 7);
    // Le chemin rendu n'entre dans aucun marais (sinon il coûterait au moins 8).
    for (const indice of chemin.cases) {
      assert.ok(![7, 8, 9, 10].includes(indice), `le chemin passe par le marais ${indice}`);
    }
  });

  test("demande 2 : le joueur sur une île est inatteignable", () => {
    const carte = carteDeReference();
    assert.equal(creerChercheurDeChemin(carte).chercher(0, 28), null);
  });

  test("demande 3 : le monstre déjà sur la case du joueur rend [départ] et coûte 0", () => {
    const carte = carteDeReference();
    assert.deepEqual(creerChercheurDeChemin(carte).chercher(20, 20), { cout: 0, cases: [20] });
  });

  test("les trois demandes de suite sur le même chercheur", () => {
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    attendreChemin(carte, chercheur, 6, 11, 7);
    assert.equal(chercheur.chercher(0, 28), null);
    assert.deepEqual(chercheur.chercher(20, 20), { cout: 0, cases: [20] });
  });
});

// =============================================================================
// Les cas limites
// =============================================================================

describe("le réseau orienté : le coût d'un pas est celui de la case d'arrivée", () => {
  test("sur une carte de deux cases P M : aller coûte 8, revenir coûte 1", () => {
    const carte = geler({ largeur: 2, hauteur: 1, lignes: ["PM"] });
    const chercheur = creerChercheurDeChemin(carte);
    assert.deepEqual(chercheur.chercher(0, 1), { cout: 8, cases: [0, 1] });
    assert.deepEqual(chercheur.chercher(1, 0), { cout: 1, cases: [1, 0] });
  });

  test("sur la carte de référence : de la plaine 24 au marais 30 coûte 8, retour 1", () => {
    // 24 = (0, 4) plaine, 30 = (0, 5) marais. Tout chemin vers 30 finit par
    // entrer dans 30, qui coûte 8 : au moins 8, et le pas direct fait 8.
    // Au retour, tout chemin vers 24 finit par entrer dans 24, qui coûte 1 :
    // au moins 1, et le pas direct fait 1.
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    attendreChemin(carte, chercheur, 24, 30, 8);
    attendreChemin(carte, chercheur, 30, 24, 1);
  });

  test("la carte ne boucle pas : les indices 5 et 6 ne sont pas voisins", () => {
    // 5 = (5, 0) au bout de la première ligne, 6 = (0, 1) au début de la
    // deuxième. Distance |5 - 0| + |0 - 1| = 6 pas d'au moins 1 chacun : au
    // moins 6 ; la première ligne puis un pas vers le bas
    // (5 -> 4 -> 3 -> 2 -> 1 -> 0 -> 6) fait 6 pas de plaine : 6. Une brique qui
    // prendrait l'indice + 1 pour la voisine de droite trouverait 1.
    const carte = carteDeReference();
    attendreChemin(carte, creerChercheurDeChemin(carte), 5, 6, 6);
  });
});

describe("les arrivées et départs infranchissables", () => {
  test("une arrivée dans l'eau ou la montagne est inatteignable", () => {
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    assert.equal(chercheur.chercher(21, 22), null, "22 est de l'eau, voisine de 21");
    assert.equal(chercheur.chercher(26, 27), null, "27 est une montagne, voisine de 26");
  });

  test("un départ dans l'eau : le monstre en sort quand même (contrat)", () => {
    // 22 = (4, 3) eau ; sa voisine de droite 23 = (5, 3) est une plaine : 1.
    const carte = carteDeReference();
    attendreChemin(carte, creerChercheurDeChemin(carte), 22, 23, 1);
  });
});

describe("une case hors de la carte (erreurs du contrat)", () => {
  const carte = carteDeReference();
  const chercheur = creerChercheurDeChemin(carte);

  /** L'erreur exacte du contrat pour une case c hors de la carte. */
  function horsDeLaCarte(c: number): RangeError {
    return new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }

  for (const c of [-1, 36, 1000, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    test(`la case ${c} au départ ou à l'arrivée lève une RangeError`, () => {
      assert.throws(() => chercheur.chercher(c, 0), horsDeLaCarte(c));
      assert.throws(() => chercheur.chercher(0, c), horsDeLaCarte(c));
    });
  }

  test("une case qui n'est pas un nombre lève une TypeError", () => {
    const erreur = new TypeError("Brique 3 : une case doit être un nombre");
    for (const valeur of ["3", null, undefined, 3n, {}]) {
      assert.throws(() => chercheur.chercher(valeur as number, 0), erreur);
      assert.throws(() => chercheur.chercher(0, valeur as number), erreur);
    }
  });

  test("le départ se vérifie avant l'arrivée : la première faute donne l'erreur", () => {
    assert.throws(() => chercheur.chercher(-1, "3" as unknown as number), horsDeLaCarte(-1));
    assert.throws(
      () => chercheur.chercher("3" as unknown as number, -1),
      new TypeError("Brique 3 : une case doit être un nombre"),
    );
  });
});

describe("deux recherches de suite ne se polluent pas", () => {
  test("une recherche inatteignable entre deux atteignables ne change rien", () => {
    const carte = carteDeReference();
    const chercheur = creerChercheurDeChemin(carte);
    attendreChemin(carte, chercheur, 6, 11, 7);
    assert.equal(chercheur.chercher(0, 28), null);
    attendreChemin(carte, chercheur, 6, 11, 7);
    assert.equal(chercheur.chercher(0, 28), null);
  });

  test("même réponse quel que soit l'ordre des demandes", () => {
    // Coûts attendus : 6 -> 11 = 7 (demande 1), 24 -> 30 = 8 et 30 -> 24 = 1
    // (réseau orienté), 5 -> 6 = 6 (la carte ne boucle pas), 22 -> 23 = 1
    // (départ dans l'eau), 20 -> 20 = 0 ; 0 -> 28 et 21 -> 22 inatteignables.
    const demandes: [number, number, number | null][] = [
      [6, 11, 7],
      [0, 28, null],
      [24, 30, 8],
      [21, 22, null],
      [30, 24, 1],
      [20, 20, 0],
      [5, 6, 6],
      [22, 23, 1],
    ];
    const carte = carteDeReference();
    const dansLOrdre = creerChercheurDeChemin(carte);
    const aLEnvers = creerChercheurDeChemin(carte);
    const verifier = (
      chercheur: ReturnType<typeof creerChercheurDeChemin>,
      [depart, arrivee, cout]: [number, number, number | null],
    ): void => {
      if (cout === null) assert.equal(chercheur.chercher(depart, arrivee), null);
      else attendreChemin(carte, chercheur, depart, arrivee, cout);
    };
    for (const demande of demandes) verifier(dansLOrdre, demande);
    for (const demande of [...demandes].reverse()) verifier(aLEnvers, demande);
    // Et chaque demande deux fois de suite sur le même chercheur.
    for (const demande of demandes) {
      verifier(dansLOrdre, demande);
      verifier(dansLOrdre, demande);
    }
  });
});

describe("une carte d'une seule case", () => {
  test("le monstre est forcément sur la case du joueur : coût 0", () => {
    const carte = geler({ largeur: 1, hauteur: 1, lignes: ["P"] });
    const chercheur = creerChercheurDeChemin(carte);
    assert.deepEqual(chercheur.chercher(0, 0), { cout: 0, cases: [0] });
    assert.throws(
      () => chercheur.chercher(0, 1),
      new RangeError("Brique 3 : la case 1 est hors de la carte"),
    );
  });

  test("une carte d'une seule ligne ou d'une seule colonne", () => {
    // Ligne P F C : de 0 à 2, on entre dans F (3) puis C (5) : 8 ; retour :
    // F (3) puis P (1) : 4. Colonne P / M : aller 8, retour 1.
    const ligne = geler({ largeur: 3, hauteur: 1, lignes: ["PFC"] });
    const chercheurLigne = creerChercheurDeChemin(ligne);
    attendreChemin(ligne, chercheurLigne, 0, 2, 8);
    attendreChemin(ligne, chercheurLigne, 2, 0, 4);
    const colonne = geler({ largeur: 1, hauteur: 2, lignes: ["P", "M"] });
    const chercheurColonne = creerChercheurDeChemin(colonne);
    attendreChemin(colonne, chercheurColonne, 0, 1, 8);
    attendreChemin(colonne, chercheurColonne, 1, 0, 1);
  });
});

describe("une carte mal formée (erreurs du contrat)", () => {
  test("une carte qui n'est pas un objet lève une TypeError", () => {
    const erreur = new TypeError("Brique 3 : la carte est mal formée");
    for (const valeur of [null, undefined, 42, "PPP"]) {
      assert.throws(() => fabriquer(valeur), erreur);
    }
  });

  test("des lignes qui ne sont pas un tableau de chaînes lèvent une TypeError", () => {
    const erreur = new TypeError("Brique 3 : la carte est mal formée");
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1 }), erreur);
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1, lignes: "P" }), erreur);
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1, lignes: [1] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP", null] }), erreur);
  });

  test("des dimensions qui ne sont pas des entiers d'au moins 1 lèvent une RangeError", () => {
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    for (const mauvaise of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => fabriquer({ largeur: mauvaise, hauteur: 1, lignes: ["P"] }), erreur);
      assert.throws(() => fabriquer({ largeur: 1, hauteur: mauvaise, lignes: ["P"] }), erreur);
    }
  });

  test("un nombre ou une longueur de lignes faux lève une RangeError", () => {
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 1, lignes: ["PP", "PP"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP", "P"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 2, hauteur: 2, lignes: ["PP", "PPP"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 1, hauteur: 1, lignes: [""] }), erreur);
  });

  test("une lettre inconnue lève une RangeError", () => {
    // « p » minuscule n'est pas une lettre du contrat ; « constructor » non plus,
    // même si COUT_ENTREE en hérite (piège signalé dans le contrat).
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    for (const ligne of ["PX", "Pp", "P ", "P?"]) {
      assert.throws(() => fabriquer({ largeur: 2, hauteur: 1, lignes: [ligne] }), erreur);
    }
    assert.throws(
      () => fabriquer({ largeur: 11, hauteur: 1, lignes: ["constructor"] }),
      erreur,
    );
  });
});

// =============================================================================
// Le test de propriété : la brique contre une méthode naïve
// =============================================================================

/**
 * La méthode naïve : le coût le moins cher de `depart` à `arrivee`, ou null.
 *
 * On part d'un tableau de coûts tous infinis sauf le départ (0). Puis on relâche
 * toutes les cases, encore et encore : pour chaque case franchissable v et
 * chacune de ses voisines u, si passer par u puis entrer dans v coûte moins que
 * ce qu'on connaît pour v, on garde ce coût. On s'arrête quand un tour entier
 * ne change plus rien. C'est lent (jusqu'à n tours de n cases), mais si simple
 * qu'on peut le croire sur parole, et sans aucun lien avec le code de la brique.
 *
 * Une arrivée infranchissable n'est jamais relâchée : elle reste infinie, donc null.
 */
function coutNaif(carte: Carte, depart: number, arrivee: number): number | null {
  const n = carte.largeur * carte.hauteur;
  const cout: number[] = new Array(n).fill(Number.POSITIVE_INFINITY);
  cout[depart] = 0;
  let change = true;
  while (change) {
    change = false;
    for (let v = 0; v < n; v++) {
      const entree = coutCase(carte, v);
      if (entree === null) continue;
      for (let u = 0; u < n; u++) {
        if (!sontVoisines(carte, u, v)) continue;
        if (cout[u] + entree < cout[v]) {
          cout[v] = cout[u] + entree;
          change = true;
        }
      }
    }
  }
  return cout[arrivee] === Number.POSITIVE_INFINITY ? null : cout[arrivee];
}

describe("propriété : même coût que la méthode naïve sur des cartes tirées au hasard", () => {
  test("200 cartes jusqu'à 8 x 8, 10 demandes chacune, graine 2026", () => {
    const alea = creerAlea(2026, "test-brique3");
    // La plaine deux fois : environ 2 cases sur 7 sont infranchissables, assez
    // pour couper la carte en morceaux et produire des joueurs inatteignables.
    const lettres: LettreTerrain[] = ["P", "P", "F", "C", "M", "E", "R"];
    let atteignables = 0;
    let inatteignables = 0;
    for (let k = 0; k < 200; k++) {
      const largeur = alea.entier(1, 8);
      const hauteur = alea.entier(1, 8);
      const lignes: string[] = [];
      for (let y = 0; y < hauteur; y++) {
        let ligne = "";
        for (let x = 0; x < largeur; x++) ligne += alea.choisir(lettres);
        lignes.push(ligne);
      }
      const carte = geler({ largeur, hauteur, lignes });
      // Un seul chercheur pour toutes les demandes de la carte : le test
      // vérifie aussi que les recherches de suite ne se polluent pas.
      const chercheur = creerChercheurDeChemin(carte);
      for (let d = 0; d < 10; d++) {
        const depart = alea.entier(0, largeur * hauteur - 1);
        const arrivee = alea.entier(0, largeur * hauteur - 1);
        // Départ et arrivée sur la même case infranchissable : le contrat dit
        // à la fois [depart] coût 0 et null ; on ne tranche pas ici.
        if (depart === arrivee && coutCase(carte, arrivee) === null) continue;
        const attendu = coutNaif(carte, depart, arrivee);
        const contexte = `carte ${k} ${JSON.stringify(lignes)}, de ${depart} à ${arrivee}`;
        const chemin = chercheur.chercher(depart, arrivee);
        if (attendu === null) {
          assert.equal(chemin, null, `inatteignable attendu : ${contexte}`);
          inatteignables++;
        } else {
          assert.notEqual(chemin, null, `chemin attendu : ${contexte}`);
          if (chemin === null) throw new Error("inaccessible : assert.notEqual a déjà levé");
          verifierChemin(carte, depart, arrivee, chemin);
          assert.equal(chemin.cout, attendu, `coût : ${contexte}`);
          atteignables++;
        }
      }
    }
    // Garde-fou du test lui-même : les tirages couvrent bien les deux verdicts.
    assert.ok(atteignables > 100, `trop peu de demandes atteignables (${atteignables})`);
    assert.ok(inatteignables > 50, `trop peu de demandes inatteignables (${inatteignables})`);
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && python3 - <<'EOF'
import re
p='tests/brique3.test.ts'
s=open(p).read()
s=s.replace('''describe("une case hors de la carte (erreurs du contrat)", () => {
  const carte = carteDeReference();
  const chercheur = creerChercheurDeChemin(carte);
''','''describe("une case hors de la carte (erreurs du contrat)", () => {
  /** Un chercheur neuf sur la carte de référence (36 cases, de 0 à 35). */
  const chercheurDeReference = () => creerChercheurDeChemin(carteDeReference());
''')
s=s.replace('''      assert.throws(() => chercheur.chercher(c, 0), horsDeLaCarte(c));''','''      const chercheur = chercheurDeReference();
      assert.throws(() => chercheur.chercher(c, 0), horsDeLaCarte(c));''')
s=s.replace('''    const erreur = new TypeError("Brique 3 : une case doit être un nombre");
    for (const valeur''','''    const chercheur = chercheurDeReference();
    const erreur = new TypeError("Brique 3 : une case doit être un nombre");
    for (const valeur''')
s=s.replace('''  test("le départ se vérifie avant l'arrivée : la première faute donne l'erreur", () => {
''','''  test("le départ se vérifie avant l'arrivée : la première faute donne l'erreur", () => {
    const chercheur = chercheurDeReference();
''')
open(p,'w').write(s)
EOF
grep -n "chercheurDeReference\|const chercheur = " tests/brique3.test.ts | head -30
```

Résultat :

```
220:    const chercheur = creerChercheurDeChemin(carte);
234:    const chercheur = creerChercheurDeChemin(carte);
245:    const chercheur = creerChercheurDeChemin(carte);
264:    const chercheur = creerChercheurDeChemin(carte);
278:  const chercheurDeReference = () => creerChercheurDeChemin(carteDeReference());
287:      const chercheur = chercheurDeReference();
294:    const chercheur = chercheurDeReference();
303:    const chercheur = chercheurDeReference();
315:    const chercheur = creerChercheurDeChemin(carte);
359:    const chercheur = creerChercheurDeChemin(carte);
486:      const chercheur = creerChercheurDeChemin(carte);
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-5"; S=<tmp-session>/scratchpad/b3; mkdir -p $S; cat > $S/faux.ts <<'EOF'
const C: Record<string, number | null> = { P: 1, F: 3, C: 5, M: 8, E: null, R: null };
export function creerChercheurDeChemin(carte: any) {
  if (typeof carte !== "object" || carte === null || !Array.isArray(carte.lignes) || carte.lignes.some((l: unknown) => typeof l !== "string")) throw new TypeError("Brique 3 : la carte est mal formée");
  const { largeur: L, hauteur: H, lignes } = carte;
  if (!Number.isSafeInteger(L) || L < 1 || !Number.isSafeInteger(H) || H < 1) throw new RangeError("Brique 3 : dim");
  if (lignes.length !== H) throw new RangeError("Brique 3 : nb");
  for (const l of lignes) { if (l.length !== L) throw new RangeError("Brique 3 : len"); for (const c of l) if (!Object.hasOwn(C, c)) throw new RangeError("Brique 3 : lettre"); }
  const n = L * H; const cout = (i: number) => C[lignes[Math.floor(i / L)][i % L]];
  const v = (c: unknown) => { if (typeof c !== "number") throw new TypeError("Brique 3 : une case doit être un nombre"); if (!Number.isInteger(c) || c < 0 || c >= n) throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`); };
  return { chercher(d: number, a: number) {
    v(d); v(a); if (d === a) return { cout: 0, cases: [d] };
    if (cout(a) === null) return null;
    const dist = new Array(n).fill(Infinity), par = new Array(n).fill(-1), vu = new Array(n).fill(false); dist[d] = 0;
    for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!vu[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0) break; vu[u] = true;
      const x = u % L, y = Math.floor(u / L); const vs = []; if (x > 0) vs.push(u - 1); if (x < L - 1) vs.push(u + 1); if (y > 0) vs.push(u - L); if (y < H - 1) vs.push(u + L);
      for (const w of vs) { const c = cout(w); if (c === null) continue; if (dist[u] + c < dist[w]) { dist[w] = dist[u] + c; par[w] = u; } } }
    if (dist[a] === Infinity) return null; const cases = [a]; while (cases[0] !== d) cases.unshift(par[cases[0]]); return { cout: dist[a], cases };
  } };
}
EOF
sed -e "s#\"../src/brique3-chemins/index.ts\"#\"$S/faux.ts\"#" -e "s#\"../bench/#\"$W/bench/#" -e "s#\"../src/contrat.ts\"#\"$W/src/contrat.ts\"#" "$W/tests/brique3.test.ts" > $S/copie.test.ts
cd "$W" && node --import tsx --test --test-reporter=dot $S/copie.test.ts 2>&1 | tail -30
```

Résultat :

```
....................
................
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && npx biome check --write tests/brique3.test.ts; npm run lint 2>&1 | tail -15; npm run types 2>&1 | tail -15
```

Résultat :

```
Checked 1 file in 17ms. Fixed 1 file.

> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 20 files in 8ms. No fixes applied.
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

tests/brique3.test.ts(43,22): error TS2532: Object is possibly 'undefined'.
tests/brique3.test.ts(83,35): error TS18048: 'indice' is possibly 'undefined'.
tests/brique3.test.ts(83,50): error TS18048: 'indice' is possibly 'undefined'.
tests/brique3.test.ts(89,27): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.
tests/brique3.test.ts(92,34): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.
tests/brique3.test.ts(457,13): error TS2532: Object is possibly 'undefined'.
tests/brique3.test.ts(457,32): error TS2532: Object is possibly 'undefined'.
tests/brique3.test.ts(458,21): error TS2532: Object is possibly 'undefined'.
tests/brique3.test.ts(464,62): error TS2322: Type 'number | undefined' is not assignable to type 'number | null'.
  Type 'undefined' is not assignable to type 'number | null'.
[This command modified 1 file you've previously read: ../issue-5/tests/brique3.test.ts. Call Read before editing.]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Résultat :

```
36	/**
37	 * Le coût d'entrée de la case d'indice `indice`, ou null si elle est
38	 * infranchissable (eau, montagne). Lit la lettre dans `carte.lignes`.
39	 */
40	function coutCase(carte: Carte, indice: number): number | null {
41	  const x = indice % carte.largeur;
42	  const y = Math.floor(indice / carte.largeur);
43	  return COUT_ENTREE[carte.lignes[y][x] as LettreTerrain];
44	}
45	
46	/**
47	 * Vrai si les cases a et b se touchent par un côté. La carte ne boucle pas :
48	 * les indices 5 et 6 d'une carte de largeur 6 se suivent, mais l'un est au bout
49	 * d'une ligne et l'autre au début de la suivante, ils ne sont pas voisins.
50	 */
51	function sontVoisines(carte: Carte, a: number, b: number): boolean {
52	  const xa = a % carte.largeur;
53	  const ya = Math.floor(a / carte.largeur);
54	  const xb = b % carte.largeur;
55	  const yb = Math.floor(b / carte.largeur);
56	  return Math.abs(xa - xb) + Math.abs(ya - yb) === 1;
57	}
58	
59	/**
60	 * Vérifie que `chemin` est un vrai chemin de `depart` à `arrivee` sur la carte :
61	 * la première case est le départ, la dernière l'arrivée, chaque case est un
62	 * indice de la carte, voisine de la précédente et franchissable (le départ
63	 * excepté : on en sort toujours), et la somme des coûts d'entrée des cases,
64	 * départ exclu, vaut le coût annoncé.
65	 *
66	 * Elle ne regarde pas si le chemin est le moins coûteux : chaque test compare
67	 * `chemin.cout` à la valeur attendue à part.
68	 */
69	function verifierChemin(carte: Carte, depart: number, arrivee: number, chemin: Chemin): void {
70	  const nombreDeCases = carte.largeur * carte.hauteur;
71	  assert.ok(Array.isArray(chemin.cases), "les cases du chemin doivent être un tableau");
72	  assert.ok(chemin.cases.length >= 1, "un chemin a au moins une case, le départ");
73	  assert.equal(chemin.cases[0], depart, "la première case doit être le départ");
74	  assert.equal(
75	    chemin.cases[chemin.cases.length - 1],
76	    arrivee,
77	    "la dernière case doit être l'arrivée",
78	  );
79	  let somme = 0;
80	  for (let i = 0; i < chemin.cases.length; i++) {
81	    const indice = chemin.cases[i];
82	    assert.ok(
83	      Number.isInteger(indice) && indice >= 0 && indice < nombreDeCases,
84	      `la case ${indice} du chemin n'est pas sur la carte`,
85	    );
86	    if (i === 0) continue;
87	    const precedente = chemin.cases[i - 1];
88	    assert.ok(
89	      sontVoisines(carte, precedente, indice),
90	      `les cases ${precedente} et ${indice} du chemin ne sont pas voisines`,
91	    );
92	    const cout = coutCase(carte, indice);
93	    assert.notEqual(cout, null, `la case ${indice} du chemin est infranchissable`);
94	    somme += cout ?? 0;
95	  }
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Résultat :

```
440	 * ne change plus rien. C'est lent (jusqu'à n tours de n cases), mais si simple
441	 * qu'on peut le croire sur parole, et sans aucun lien avec le code de la brique.
442	 *
443	 * Une arrivée infranchissable n'est jamais relâchée : elle reste infinie, donc null.
444	 */
445	function coutNaif(carte: Carte, depart: number, arrivee: number): number | null {
446	  const n = carte.largeur * carte.hauteur;
447	  const cout: number[] = new Array(n).fill(Number.POSITIVE_INFINITY);
448	  cout[depart] = 0;
449	  let change = true;
450	  while (change) {
451	    change = false;
452	    for (let v = 0; v < n; v++) {
453	      const entree = coutCase(carte, v);
454	      if (entree === null) continue;
455	      for (let u = 0; u < n; u++) {
456	        if (!sontVoisines(carte, u, v)) continue;
457	        if (cout[u] + entree < cout[v]) {
458	          cout[v] = cout[u] + entree;
459	          change = true;
460	        }
461	      }
462	    }
463	  }
464	  return cout[arrivee] === Number.POSITIVE_INFINITY ? null : cout[arrivee];
465	}
466	
467	describe("propriété : même coût que la méthode naïve sur des cartes tirées au hasard", () => {
468	  test("200 cartes jusqu'à 8 x 8, 10 demandes chacune, graine 2026", () => {
469	    const alea = creerAlea(2026, "test-brique3");
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Remplacer :
```
  return COUT_ENTREE[carte.lignes[y][x] as LettreTerrain];
}
```

Par :
```
  const lettre = carte.lignes[y]?.[x] ?? "";
  assert.ok(Object.hasOwn(COUT_ENTREE, lettre), `la case ${indice} n'a pas de terrain connu`);
  return COUT_ENTREE[lettre as LettreTerrain];
}
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Remplacer :
```
  let somme = 0;
  for (let i = 0; i < chemin.cases.length; i++) {
    const indice = chemin.cases[i];
    assert.ok(
      Number.isInteger(indice) && indice >= 0 && indice < nombreDeCases,
      `la case ${indice} du chemin n'est pas sur la carte`,
    );
    if (i === 0) continue;
    const precedente = chemin.cases[i - 1];
    assert.ok(
      sontVoisines(carte, precedente, indice),
      `les cases ${precedente} et ${indice} du chemin ne sont pas voisines`,
    );
    const cout = coutCase(carte, indice);
    assert.notEqual(cout, null, `la case ${indice} du chemin est infranchissable`);
    somme += cout ?? 0;
  }
```

Par :
```
  let somme = 0;
  let precedente: number | null = null;
  for (const indice of chemin.cases) {
    assert.ok(
      Number.isInteger(indice) && indice >= 0 && indice < nombreDeCases,
      `la case ${indice} du chemin n'est pas sur la carte`,
    );
    // Le départ (première case) ne coûte rien et peut être infranchissable.
    if (precedente !== null) {
      assert.ok(
        sontVoisines(carte, precedente, indice),
        `les cases ${precedente} et ${indice} du chemin ne sont pas voisines`,
      );
      const cout = coutCase(carte, indice);
      assert.notEqual(cout, null, `la case ${indice} du chemin est infranchissable`);
      somme += cout ?? 0;
    }
    precedente = indice;
  }
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Remplacer :
```
      for (let u = 0; u < n; u++) {
        if (!sontVoisines(carte, u, v)) continue;
        if (cout[u] + entree < cout[v]) {
          cout[v] = cout[u] + entree;
          change = true;
        }
      }
    }
  }
  return cout[arrivee] === Number.POSITIVE_INFINITY ? null : cout[arrivee];
```

Par :
```
      for (let u = 0; u < n; u++) {
        if (!sontVoisines(carte, u, v)) continue;
        const parU = (cout[u] ?? Number.POSITIVE_INFINITY) + entree;
        if (parU < (cout[v] ?? Number.POSITIVE_INFINITY)) {
          cout[v] = parU;
          change = true;
        }
      }
    }
  }
  const fin = cout[arrivee] ?? Number.POSITIVE_INFINITY;
  return fin === Number.POSITIVE_INFINITY ? null : fin;
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts has been updated successfully.
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-5"; S=<tmp-session>/scratchpad/b3; cd "$W" && npx biome check --write tests/brique3.test.ts >/dev/null; npm run lint 2>&1 | tail -3; npm run types 2>&1 | tail -5; sed -e "s#\"../src/brique3-chemins/index.ts\"#\"$S/faux.ts\"#" -e "s#\"../bench/#\"$W/bench/#" -e "s#\"../src/contrat.ts\"#\"$W/src/contrat.ts\"#" tests/brique3.test.ts > $S/copie.test.ts; node --import tsx --test --test-reporter=dot $S/copie.test.ts 2>&1 | tail -5; echo; npm test 2>&1 | grep -E "^ℹ|✖|Brique 3 : à implémenter" | sort | uniq -c | head -30
```

Résultat :

```
Checked 1 file in 40ms. No fixes applied.
> biome check .

Checked 20 files in 9ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

....................
................

   3       message: 'Brique 3 : à implémenter (issue #5)',
   5     actual: Error: Brique 3 : à implémenter (issue #5)
   1   ✖ 200 cartes jusqu'à 8 x 8, 10 demandes chacune, graine 2026 (0.259375ms)
   1 ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
   1 ℹ   brique1.ts         | 100.00 |   100.00 |  100.00 | 
   1 ℹ   brique2.ts         | 100.00 |   100.00 |  100.00 | 
   1 ℹ   brique3.ts         | 100.00 |   100.00 |  100.00 | 
   1 ℹ   brique4.ts         | 100.00 |   100.00 |  100.00 | 
   1   ✖ demande 1 : le détour par la plaine (7) bat la ligne droite par le marais (33) (0.139625ms)
   1   ✖ demande 2 : le joueur sur une île est inatteignable (0.044041ms)
   1   ✖ demande 3 : le monstre déjà sur la case du joueur rend [départ] et coûte 0 (0.037958ms)
   1   ✖ des dimensions qui ne sont pas des entiers d'au moins 1 lèvent une RangeError (0.188417ms)
   1   ✖ des lignes qui ne sont pas un tableau de chaînes lèvent une TypeError (0.234291ms)
   5 ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
   1   ✖ la carte ne boucle pas : les indices 5 et 6 ne sont pas voisins (0.037208ms)
   1   ✖ la case -1 au départ ou à l'arrivée lève une RangeError (0.101833ms)
   1   ✖ la case 1.5 au départ ou à l'arrivée lève une RangeError (0.021125ms)
   1   ✖ la case 1000 au départ ou à l'arrivée lève une RangeError (0.021208ms)
   1   ✖ la case 36 au départ ou à l'arrivée lève une RangeError (0.023166ms)
   1   ✖ la case Infinity au départ ou à l'arrivée lève une RangeError (0.027666ms)
   1   ✖ la case NaN au départ ou à l'arrivée lève une RangeError (0.021ms)
   1   ✖ le départ se vérifie avant l'arrivée : la première faute donne l'erreur (0.059125ms)
   1   ✖ le monstre est forcément sur la case du joueur : coût 0 (0.056334ms)
   1   ✖ les trois demandes de suite sur le même chercheur (0.0385ms)
   1   ✖ même réponse quel que soit l'ordre des demandes (0.076833ms)
   1   ✖ sur la carte de référence : de la plaine 24 au marais 30 coûte 8, retour 1 (0.0405ms)
   1   ✖ sur une carte de deux cases P M : aller coûte 8, revenir coûte 1 (0.07675ms)
   1   ✖ un départ dans l'eau : le monstre en sort quand même (contrat) (0.03225ms)
   1   ✖ un nombre ou une longueur de lignes faux lève une RangeError (0.164958ms)
   1   ✖ une arrivée dans l'eau ou la montagne est inatteignable (0.059625ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && npm test > <tmp-session>/scratchpad/b3/sortie.txt 2>&1; F=<tmp-session>/scratchpad/b3/sortie.txt; grep -E "^ℹ (tests|pass|fail|suites)" $F; grep -c "à implémenter (issue #5)" $F; grep -E "^\s+(error|name|code):" $F | sort | uniq -c; grep -n "TypeError\|AssertionError" $F | grep -v "expected\|Brique 3 : la\|Brique 3 : une" | head
```

Résultat :

```
ℹ tests 64
ℹ suites 18
ℹ pass 37
ℹ fail 27
32
   5     code: 'ERR_ASSERTION',
69:  ✖ une case qui n'est pas un nombre lève une TypeError (0.066333ms)
81:  ✖ une carte qui n'est pas un objet lève une TypeError (2.918417ms)
82:  ✖ des lignes qui ne sont pas un tableau de chaînes lèvent une TypeError (0.20825ms)
344:✖ une case qui n'est pas un nombre lève une TypeError (0.066333ms)
426:✖ une carte qui n'est pas un objet lève une TypeError (2.918417ms)
427:  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
434:  -   name: 'TypeError'
476:✖ des lignes qui ne sont pas un tableau de chaînes lèvent une TypeError (0.20825ms)
477:  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
484:  -   name: 'TypeError'
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git status --short && git add tests/brique3.test.ts && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
test(brique3): instance de référence, cas limites et méthode naïve

Carte de 6 x 6 et 3 demandes de la fiche de cadrage, coûts calculés à
la main en commentaire (détour 7 contre ligne droite 33, île
inatteignable, monstre sur la case du joueur). Chemin vérifié, pas
imposé. Cas limites : réseau orienté, carte qui ne boucle pas, case
hors de la carte, arrivée infranchissable, recherches de suite, carte
d'une case, carte mal formée. Propriété à graine fixe contre une
méthode naïve sur 200 cartes jusqu'à 8 x 8.

Les tests échouent : la brique lève « Brique 3 : à implémenter
(issue #5) » (27 échecs, tous pour cette raison).

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/5-brique3-chemins 2>&1 | tail -2; git log --oneline -3
```

Résultat :

```
?? tests/brique3.test.ts
 * [new branch]      feat/5-brique3-chemins -> feat/5-brique3-chemins
branch 'feat/5-brique3-chemins' set up to track 'origin/feat/5-brique3-chemins'.
1876fb1 test(brique3): instance de référence, cas limites et méthode naïve
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
```

### Réponse de l'agent (14:50:43 UTC)

J'ai écrit les tests de la brique 3, je les ai commités sous le nom d'Alexandre Duro et poussés sur `feat/5-brique3-chemins`. Ils échouent tous parce que la brique est vide, sauf un garde-fou qui doit passer. `npm run lint` et `npm run types` passent.

## 1. Branche et fichiers
```
1876fb1 test(brique3): instance de référence, cas limites et méthode naïve
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
```
J'ai touché un seul fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`.

## 2. `npm test` (rouge)
```
ℹ tests 64   ℹ pass 37   ℹ fail 27
```
- **Les 27 échecs sont tous dans `brique3.test.ts`** et viennent tous de « Brique 3 : à implémenter (issue #5) ». Pour les 5 tests de carte mal formée, `assert.throws` reçoit cette erreur-là au lieu de la `TypeError` ou de la `RangeError` attendue.
- **Le seul test de brique 3 qui passe** vérifie que les lettres et les coûts du contrat n'ont pas changé, car les calculs à la main en dépendent.
- **Vérification hors du dépôt :** j'ai lancé une copie du fichier contre un petit Dijkstra jetable écrit dans le scratchpad. Les 28 tests de la brique 3 passent, et les seuils du test de propriété sont atteints (plus de 100 demandes atteignables, plus de 50 inatteignables).

## 3. L'instance de référence
```
        x = 0 1 2 3 4 5
 y = 0      P P P P P P    (0 à 5)
 y = 1      P M M M M P    (6 à 11)
 y = 2      P P P P P P    (12 à 17)
 y = 3      F C P P E P    (18 à 23)
 y = 4      P P P R P E    (24 à 29)
 y = 5      M F P P E E    (30 à 35)
```
- **Demande 1, de 6 à 11 : coût 7.**
  - La ligne droite entre dans 4 marais puis 1 plaine : 4 × 8 + 1 = 33.
  - Le détour par la ligne du haut fait 7 pas de plaine, donc 7. Celui par la ligne du bas coûte aussi 7, et le test accepte l'un ou l'autre.
  - Pourquoi rien ne fait mieux : chaque pas change x + y de 1, et on va de x + y = 1 à x + y = 6. Tout chemin fait donc un nombre impair de pas, au moins 5. Le seul chemin de 5 pas est la ligne droite (33). Tous les autres font au moins 7 pas d'au moins 1 chacun, donc coûtent au moins 7.
- **Demande 2, de 0 à 28 : `null`.** La case 28 est une île : ses voisines sont 22 (eau), 27 (montagne), 29 (eau) et 34 (eau).
- **Demande 3, de 20 à 20 :** `{ cout: 0, cases: [20] }`.

Les cas limites testés :
- **Réseau orienté :** sur la carte `PM`, aller coûte 8 et revenir coûte 1. Sur la carte de référence, de 24 à 30 coûte 8 et de 30 à 24 coûte 1.
- **La carte ne boucle pas :** de 5 à 6 coûte 6, pas 1.
- **Arrivée infranchissable :** de 21 à 22 (eau) et de 26 à 27 (montagne) rendent `null`.
- **Départ dans l'eau :** de 22 à 23 coûte 1.
- **Cases hors de la carte :** -1, 36, 1000, 1.5, NaN et Infinity, au départ comme à l'arrivée, donnent le message exact du contrat.
- **Case qui n'est pas un nombre :** donne la `TypeError` exacte. Le départ est vérifié avant l'arrivée.
- **Recherches de suite :** une recherche inatteignable placée entre deux atteignables ne change rien. Huit demandes rendent la même réponse dans l'ordre, à l'envers et en double.
- **Cartes minuscules :** une seule case, une seule ligne `PFC` (aller 8, retour 4), une seule colonne `P` puis `M`.
- **Carte mal formée :** `TypeError` exacte pour une carte qui n'est pas un objet ou des lignes qui ne sont pas des chaînes. `RangeError` commençant par « Brique 3 : » pour de mauvaises dimensions, un mauvais nombre ou une mauvaise longueur de lignes, ou une lettre inconnue (`X`, `p` minuscule, espace, et le piège `"constructor"`).
- **Test de propriété :** `creerAlea(2026, "test-brique3")` tire 200 cartes jusqu'à 8 x 8 avec 10 demandes chacune. Chaque coût est comparé à la méthode naïve écrite dans le test (on relâche toutes les cases jusqu'à ce que plus rien ne change), verdict « inatteignable » compris. Le chemin rendu est vérifié à chaque fois.

## 4. Choix au-delà de la consigne et doutes
- **Ambiguïté du contrat :** quand le départ et l'arrivée sont la même case infranchissable, le contrat dit à la fois « `[depart]`, coût 0 » et « `null` si l'arrivée est infranchissable ». Je n'ai pas testé ce cas, et le test de propriété saute ces tirages. L'équipe doit trancher.
- **Dimension qui n'est pas un nombre** (`largeur: "6"`) : la clause de la brique 3 annonce une `RangeError`, mais la règle générale annonce une `TypeError` pour un mauvais type. Je n'ai pas testé ce cas.
- **Ordre des vérifications dans la carte :** le contrat ne dit pas dans quel ordre vérifier la carte elle-même. Chaque test de carte mal formée ne contient donc qu'une seule faute.
- **Ajouts hors consigne :**
  - Les cartes sont gelées avec `Object.freeze`, pour vérifier que la brique ne modifie pas ce qu'on lui passe.
  - Le test « départ dans l'eau » repose sur la phrase du contrat « le départ excepté : on en sort toujours ».
  - Le chemin de la demande 1 ne doit passer par aucun marais.

## 5. Ligne proposée pour `JOURNAL_IA.md`
> 2026-12-02, brique 3, agent de tests (Opus 5.5) : demandé l'instance de référence 6 x 6, les cas limites et un test de propriété contre une méthode naïve ; gardé la carte et les calculs à la main (détour 7 contre ligne droite 33, île, monstre sur la case du joueur), la vérification du chemin sans en imposer un, 200 cartes tirées à graine fixe ; rejeté le test du cas « départ égal à l'arrivée sur une case infranchissable », que le contrat laisse ambigu ; erreur trouvée : le contrat se contredit sur ce cas, et sur le type d'erreur pour une dimension qui n'est pas un nombre (à trancher par l'équipe).

## Message reçu (15:01:10 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #19 (brique 3) demande des changements : ajoute les tests qui manquent dans `tests/brique3.test.ts`, même worktree, même branche. Vise 4 minutes. L'agent de code a écrit `src/brique3-chemins/dijkstra.ts` entre-temps (`git pull` d'abord) : tu ne le modifies pas, je lui passerai la main après toi.

Tests à ajouter, tous dans la partie « carte mal formée » :
1. **Dimensions énormes avec des lignes qui ne suivent pas** : `{ largeur: 2**52, hauteur: 2, lignes: ["P", "P"] }` et `{ largeur: 500_000_000, hauteur: 1, lignes: ["P"] }` doivent lever une erreur de la brique (son message commence par « Brique 3 : »), pas l'erreur native « Invalid typed array length », et sans réserver des centaines de mégaoctets. Rouge aujourd'hui pour le premier cas.
2. **Un tableau `lignes` à trous** (`[, "P"]` avec la bonne longueur de tableau) doit lever l'erreur « carte mal formée » du contrat, pas « Cannot read properties of undefined ». Rouge aujourd'hui.
3. **`-0`** : `chercher(-0, 0)` sur une carte d'une case rend des cases égales à `[0]` pour une comparaison stricte (`Object.is(cases[0], 0)`). Rouge aujourd'hui.

`npm run lint` et `npm run types` passent ; `npm test` doit être rouge seulement sur ces cas. Commit `test(brique3): cartes mal formées extrêmes et zéro négatif`, même auteur qu'avant (`--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`), même ligne `Co-Authored-By`, puis push. Rends-moi la liste des tests rouges.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git pull -q && git log --oneline -4 && ls src/brique3-chemins && grep -n "une lettre inconnue lève" -A16 tests/brique3.test.ts && grep -n "une carte d'une seule case" -A12 tests/brique3.test.ts
```

Résultat :

```
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts
5152fcc Merge commit '5f1a713' into feat/5-brique3-chemins
1876fb1 test(brique3): instance de référence, cas limites et méthode naïve
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
dijkstra.ts
index.ts
422:  test("une lettre inconnue lève une RangeError", () => {
423-    // « p » minuscule n'est pas une lettre du contrat ; « constructor » non plus,
424-    // même si COUT_ENTREE en hérite (piège signalé dans le contrat).
425-    const erreur = { name: "RangeError", message: /^Brique 3 : / };
426-    for (const ligne of ["PX", "Pp", "P ", "P?"]) {
427-      assert.throws(() => fabriquer({ largeur: 2, hauteur: 1, lignes: [ligne] }), erreur);
428-    }
429-    assert.throws(() => fabriquer({ largeur: 11, hauteur: 1, lignes: ["constructor"] }), erreur);
430-  });
431-});
432-
433-// =============================================================================
434-// Le test de propriété : la brique contre une méthode naïve
435-// =============================================================================
436-
437-/**
438- * La méthode naïve : le coût le moins cher de `depart` à `arrivee`, ou null.
364:describe("une carte d'une seule case", () => {
365-  test("le monstre est forcément sur la case du joueur : coût 0", () => {
366-    const carte = geler({ largeur: 1, hauteur: 1, lignes: ["P"] });
367-    const chercheur = creerChercheurDeChemin(carte);
368-    assert.deepEqual(chercheur.chercher(0, 0), { cout: 0, cases: [0] });
369-    assert.throws(
370-      () => chercheur.chercher(0, 1),
371-      new RangeError("Brique 3 : la case 1 est hors de la carte"),
372-    );
373-  });
374-
375-  test("une carte d'une seule ligne ou d'une seule colonne", () => {
376-    // Ligne P F C : de 0 à 2, on entre dans F (3) puis C (5) : 8 ; retour :
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`

Remplacer :
```
    assert.throws(() => fabriquer({ largeur: 11, hauteur: 1, lignes: ["constructor"] }), erreur);
  });
});
```

Par :
```
    assert.throws(() => fabriquer({ largeur: 11, hauteur: 1, lignes: ["constructor"] }), erreur);
  });

  test("des dimensions énormes que les lignes ne suivent pas lèvent l'erreur de la brique", () => {
    // Les lignes disent 2 cases de large et 1 ou 2 de haut, les dimensions
    // annoncent des milliards de cases. La brique doit voir le désaccord avant
    // d'allouer ses tableaux de travail : sinon elle lève l'erreur native de
    // JavaScript (« Invalid typed array length ») ou réserve des centaines de
    // mégaoctets pour rien.
    const erreur = { name: "RangeError", message: /^Brique 3 : / };
    const avant = process.memoryUsage().arrayBuffers;
    assert.throws(() => fabriquer({ largeur: 2 ** 52, hauteur: 2, lignes: ["P", "P"] }), erreur);
    assert.throws(() => fabriquer({ largeur: 500_000_000, hauteur: 1, lignes: ["P"] }), erreur);
    const reserve = process.memoryUsage().arrayBuffers - avant;
    assert.ok(reserve < 64 * 1024 * 1024, `la brique a réservé ${reserve} octets avant de refuser`);
  });

  test("un tableau de lignes à trous lève l'erreur « carte mal formée »", () => {
    // Un tableau de 2 cases dont la première n'a jamais été remplie : sa
    // longueur est bonne, mais lignes[0] vaut undefined, pas une chaîne.
    const lignes = new Array<string>(2);
    lignes[1] = "P";
    assert.throws(
      () => fabriquer({ largeur: 1, hauteur: 2, lignes }),
      new TypeError("Brique 3 : la carte est mal formée"),
    );
  });

  test("la case -0 se lit comme la case 0 et le chemin rend 0, pas -0", () => {
    // -0 est un entier pour JavaScript (Number.isInteger(-0) est vrai) : c'est
    // la case 0. Mais assert.deepEqual et Object.is distinguent -0 de 0 : la
    // brique doit rendre l'indice 0 lui-même, pas recopier le -0 reçu.
    const carte = geler({ largeur: 1, hauteur: 1, lignes: ["P"] });
    const chemin = creerChercheurDeChemin(carte).chercher(-0, 0);
    assert.notEqual(chemin, null);
    assert.ok(Object.is(chemin?.cases[0], 0), "la première case doit être 0, pas -0");
    assert.deepEqual(chemin, { cout: 0, cases: [0] });
  });
});
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && npx biome check --write tests/brique3.test.ts; npm run lint 2>&1 | tail -2; npm run types 2>&1 | tail -3; npm test 2>&1 | grep -E "^ℹ (tests|pass|fail)|^✖|^  [A-Za-z]*Error|Invalid typed|Cannot read" | head -30
```

Résultat :

```
Checked 1 file in 38ms. No fixes applied.

Checked 21 files in 10ms. No fixes applied.
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

✖ une carte mal formée (erreurs du contrat) (2.573708ms)
ℹ tests 67
ℹ pass 64
ℹ fail 3
✖ failing tests:
✖ des dimensions énormes que les lignes ne suivent pas lèvent l'erreur de la brique (1.402292ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  +   message: 'Invalid typed array length: 9007199254740992',
    actual: RangeError: Invalid typed array length: 9007199254740992
✖ un tableau de lignes à trous lève l'erreur « carte mal formée » (0.2265ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  +   message: "Cannot read properties of undefined (reading 'length')",
    actual: TypeError: Cannot read properties of undefined (reading 'length')
✖ la case -0 se lit comme la case 0 et le chemin rend 0, pas -0 (0.115458ms)
  AssertionError [ERR_ASSERTION]: la première case doit être 0, pas -0
```

### Réponse de l'agent (15:01:39 UTC)

Exactly the three expected reds. Commit and push.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git status --short && git add tests/brique3.test.ts && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
test(brique3): cartes mal formées extrêmes et zéro négatif

Demandés par la relecture de la PR #19 : dimensions énormes que les
lignes ne suivent pas (erreur de la brique, pas l'erreur native, sans
réserver de mémoire), tableau de lignes à trous (« carte mal formée »),
case -0 rendue comme 0.

Rouges sur l'implémentation actuelle : les trois nouveaux tests.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -q 2>&1 | tail -2; git log --oneline -3
```

Résultat :

```
 M tests/brique3.test.ts
a3be4c9 test(brique3): cartes mal formées extrêmes et zéro négatif
37b2105 feat(brique3): Dijkstra avec tas sur tableaux compacts
5152fcc Merge commit '5f1a713' into feat/5-brique3-chemins
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-5" && git status -sb | head -1
```

Résultat :

```
## feat/5-brique3-chemins...origin/feat/5-brique3-chemins
```

### Réponse de l'agent (15:01:55 UTC)

J'ai ajouté les trois tests demandés par le relecteur de la PR #19. Ils échouent sur le code actuel pour la raison prévue, et ce sont les seuls rouges. Le commit `a3be4c9 test(brique3): cartes mal formées extrêmes et zéro négatif` est poussé sur `feat/5-brique3-chemins`, avec l'auteur et la ligne `Co-Authored-By` demandés.

J'ai fait `git pull` avant de commencer, je n'ai pas touché `dijkstra.ts`, et j'ai modifié seulement `<cours>/nuit-blanche-studio/.claude/worktrees/issue-5/tests/brique3.test.ts`. `npm run lint` et `npm run types` passent.

**`npm test` : 67 tests, 64 verts, 3 rouges.**
1. **« des dimensions énormes que les lignes ne suivent pas lèvent l'erreur de la brique »** : rouge parce que la brique laisse passer l'erreur native `RangeError: Invalid typed array length: 9007199254740992` au lieu d'une erreur qui commence par « Brique 3 : ». Le test couvre aussi le cas 500 000 000 x 1. Il vérifie enfin que la mémoire réservée par des tableaux (`process.memoryUsage().arrayBuffers`) augmente de moins de 64 Mo pendant les deux appels.
2. **« un tableau de lignes à trous lève l'erreur « carte mal formée » »** : rouge parce que la brique lève `TypeError: Cannot read properties of undefined (reading 'length')` au lieu de « Brique 3 : la carte est mal formée ».
3. **« la case -0 se lit comme la case 0 et le chemin rend 0, pas -0 »** : rouge parce que la brique renvoie la case `-0` telle qu'elle l'a reçue, au lieu de `0`.

**Deux écarts mineurs :**
- J'ai mis le test du `-0` dans la partie « carte mal formée » comme demandé, alors qu'il porte sur `chercher` et non sur la carte. On peut le déplacer dans « une carte d'une seule case » si tu préfères.
- J'ai créé le tableau à trous avec `new Array<string>(2)` puis `lignes[1] = "P"` plutôt qu'en écrivant `[, "P"]`. C'est le même tableau, mais la forme littérale risque d'être refusée par le lint.
