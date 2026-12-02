# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #9 - Générateur, petite échelle : coffres et demandes de transfert
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:02:15 UTC)

Tu es l'**agent de code** de l'issue #9 (le générateur de données de la brique 4 : les coffres de banque et les demandes de transfert) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 8 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur (règles, prototypes du 29 novembre, paramètres de la brique 4) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-9` (chemin avec espaces : guillemets). Branche `feat/9-generateur-coffres-transferts`. `node_modules/` est déjà là.

**Auteur des commits** (le responsable de la brique 4) : ajoute à chaque `git commit` l'option `--author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>"`.

## Ta mission

`gh issue view 9 -R RaptorZ99/nuit-blanche-studio`, la partie de `src/contrat.ts` qui touche la brique 4 et le générateur (`Volumes`, `VOLUMES`, `Objet`, `Coffre`, `DemandeTransfert`, `RARETES`, `MONTURES`, `CAPACITE_MONTURE`, `Alea`, `GenererBrique4`, `DonneesBrique4`), puis `tests/generateur-brique4.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `bench/generateur/brique4.ts` est vide. Tu ne modifies pas ce test.

Écris `bench/generateur/brique4.ts` (un seul fichier) :
- les constantes en tête, nommées et commentées, avec d'où elles viennent (README, prototype du 29 novembre, ou choix du jour) : les cinq villes de l'estuaire, les parts et les coefficients des raretés, les tranches de poids, la fourchette du tirage par ville, les parts des montures ;
- une fonction par étape, chacune avec son commentaire pédagogique : fabriquer un objet (nom, poids, rareté, valeur dans chaque ville), écarter une valeur égale au poids (règle R9 : dis comment et pourquoi, de la façon la plus simple), fabriquer un coffre, fabriquer une demande, poser chaque cas limite à un endroit connu (le coffre vide, l'enclume plus lourde que l'inventaire d'un joueur à pied, l'inventaire qui emporte tout le coffre, les deux objets au même ratio), valider les volumes reçus ;
- tous les tirages passent par l'aléa reçu, dans un ordre fixe ; aucun nombre à virgule dans les données ; aucun volume en dur ; le générateur ne contient aucun algorithme de choix (il ne résout pas le transfert) ;
- les cas limites sont fabriqués exprès, pas laissés au hasard, et tu dis en commentaire où ils sont (quel tour, quel coffre) ;
- les erreurs sur des arguments mal formés suivent ce que le test attend (`TypeError` pour un mauvais type, `RangeError` pour une valeur hors bornes, message qui commence par « Générateur brique 4 : »).

`npm run verifier` doit passer (lint, types, tests, couverture). Vérifie aussi à la main que deux appels avec la graine 2026 donnent exactement le même JSON, et donne dans ton rapport quelques chiffres sur les données produites (nombre de coffres, d'objets, parts observées des raretés et des montures, où sont les cas limites). Commit `feat(generateur): coffres et demandes de transfert` avec `Closes #9` en pied de message, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && git status && git log --oneline -5 && gh issue view 9 -R RaptorZ99/nuit-blanche-studio && cat tests/generateur-brique4.test.ts && ls bench/generateur && cat bench/generateur/brique4.ts
```

Résultat :

```
On branch feat/9-generateur-coffres-transferts
Your branch is up to date with 'origin/feat/9-generateur-coffres-transferts'.

nothing to commit, working tree clean
46bb8be test(generateur): coffres et demandes de transfert
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
title:	Générateur, petite échelle : coffres et demandes de transfert
state:	OPEN
author:	RaptorZ99 ([nom affiché])
labels:	brique 4
comments:	0
assignees:	ForgeOfficial (ForgeOff)
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	9
--
## Contexte

Ticket du sprint 1 (`FICHE_DE_CADRAGE.md` §5) : « Le générateur, échelle petite : les coffres de banque et les demandes de transfert », fini quand « deux lancements donnent la même empreinte `shasum` ». J7 (critère 2 de ce soir) : « Le générateur produit la petite échelle, avec sa graine. »

## Objectif

Les données de la brique 4 à la petite échelle : les coffres de banque et les demandes de transfert.

## Critères d'acceptation

- `bench/generateur/brique4.ts` : 200 demandes de transfert (une tous les 2 tours sur 400 tours : numéro du tour, joueur, coffre de départ, ville d'arrivée, monture, capacité en hectogrammes) et les coffres qu'elles désignent (identifiant, joueur, ville, liste d'objets ; chaque objet a un nom, un poids en hectogrammes, une rareté et sa valeur de revente dans chaque ville).
  - Coffres de 10 à 50 objets ; objets de 0,1 à 35 kg ; 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires.
  - La valeur de revente vaut le poids multiplié par un coefficient de rareté et par un tirage à part pour chaque ville : elle n'est jamais égale au poids.
  - Montures : 30 % sac seul (500 hg), 35 % cheval (2 000 hg), 25 % mule (4 500 hg), 10 % bœuf de trait (15 500 hg). La ville d'arrivée n'est jamais la ville du coffre.
  - Cas limites présents : un objet plus lourd que l'inventaire, un coffre vide, un inventaire qui emporte tout le coffre, deux objets au même ratio.
- Même graine, mêmes fichiers, à l'octet près ; une autre graine donne d'autres fichiers.
- Le générateur n'écrit que des données : aucun algorithme de choix.
- Les paramètres que le cadrage ne fixe pas (les villes, les coefficients de rareté, la fourchette du tirage par ville) sont des constantes nommées et commentées en tête de module.
- Tests d'abord : volumes, fourchettes, parts des raretés et des montures, valeur jamais égale au poids, poids entiers, présence de chaque cas limite, reproductibilité.

## Fichiers

`bench/generateur/brique4.ts`, `tests/generateur-brique4.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Maxime Caville |
| A (approuve) | Louis Scarfone |
| C (consulté) | ag
[… 25082 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && cat src/contrat.ts | grep -n "" | sed -n '1,400p' | grep -n -i -E "volume|objet|coffre|transfert|rarete|monture|capacite|alea|brique4|rythme|ville|comptes" | head -80; cat bench/generateur/alea.ts; ls <tmp-session>/scratchpad/prototypes/
```

Résultat :

```
19:19://   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
30:30:// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
52:52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53:53: * entre villes (brique 4).
59:59:  transferts: number;
71:71:  transferts: 5,
78:78:// Les échelles et leurs volumes
88:88: * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
94:94:export interface Rythme {
102:102: * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
103:103: * Les générateurs les reçoivent en paramètre : aucun volume n'est écrit en dur
106:106:export interface Volumes {
109:109:  /** Comptes inscrits (brique 1). */
110:110:  comptes: number;
111:111:  /** Rythme des recherches de pseudo (brique 1). */
112:112:  recherches: Rythme;
119:119:  /** Rythme des demandes de chemin (brique 3). */
120:120:  chemins: Rythme;
121:121:  /** Rythme des demandes de transfert (brique 4). */
122:122:  transferts: Rythme;
123:123:  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124:124:  objetsParCoffreMin: number;
125:125:  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
126:126:  objetsParCoffreMax: number;
130:130: * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
134:134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
137:137:    comptes: 50_000,
143:143:    transferts: { nombre: 1, tousLesTours: 2 },
144:144:    objetsParCoffreMin: 10,
145:145:    objetsParCoffreMax: 50,
153:153:// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
154:154:// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
157:157:// --- Brique 1 : les comptes et les recherches -------------------------------
171:171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
274:274: * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
318:318:// --- Brique 4 : les coffres et les demandes de transfert ---------------------
320:320:/** La rareté d'un objet. */
321:321:export type Rarete = "commun" | "rare" | "epique" | "legendaire";
324:324:export const RARETES: readonly Rarete[] = ["commun", "rare", "epique", "legendaire"];
326:326:/** La monture du joueur, qui fixe la capacité de son inventaire. */
327:327:export type Monture = "sac" | "cheval" | "mule" | "boeuf";
329:329:/** Toutes les montures, de la plus petite à la plus grande. */
330:330:export const MONTURES: readonly Monture[] = ["sac", "cheval", "mule", "boeuf"];
333:333: * La capacité de l'inventaire selon la monture, en hectogrammes (1 hg = 100 g) :
337:337:export const CAPACITE_MONTURE: Readonly<Record<Monture, number>> = {
349:349:export const CAPACITE_MAX = 15_500;
351:351:/** Un objet rangé dans un coffre de banque. */
352:352:export interface Objet {
358:358:  rarete: Rarete;
360:360:   * La valeur de revente dans chaque ville, en 
[… 11439 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && sed -n 1,160p src/contrat.ts && sed -n 318,460p src/contrat.ts && cat <tmp-session>/scratchpad/prototypes/sonde6-transfert.ts && cat bench/generateur/brique2.ts | head -80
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
 * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
 * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
 * entre villes (brique 4).
 */
export interface ParBrique {
  recherches: number;
  minuteries: number;
  chemins: number;
  transferts: number;
}

/**
 * Le budget de chaque brique dans un tour, en millisecondes, fixé par le client.
 * Le critère se lit sur 
[… 13143 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && grep -n -B3 -A25 "export interface Alea\b\|export interface Alea " src/contrat.ts | head -60; grep -n -B12 -A6 "GenererBrique4\|DonneesBrique4" src/contrat.ts | sed -n 1,80p; grep -n -A12 "Les données" README.md | head -60; grep -n "R9" CAHIER_DES_CHARGES.md
```

Résultat :

```
666- * Même graine et même nom de flux, même suite de tirages, sur toute machine.
667- * Chaque appel consomme des tirages : changer l'ordre des appels change la suite.
668- */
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
680-  /**
681-   * Une valeur tirée selon son poids : choisirPondere(RARETES, [60, 28, 10, 2])
682-   * rend « commun » 60 fois sur 100. Un poids par valeur, nombre fini d'au moins
683-   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Longueurs
684-   * différentes, poids négatif ou somme nulle : RangeError. Consomme un tirage.
685-   */
686-  choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T;
687-}
688-
689-// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
690-//
691-// Chaque module reçoit son propre flux d'aléa (creerAlea(graine, "brique1")...)
692-// et les volumes de l'échelle, et rend les objets à écrire. Il n'écrit aucun
693-// fichier lui-même : bench/generer.ts écrit chaque tableau dans FICHIERS[...].
694-// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
717-export type GenererBrique2 = (alea: Alea, volumes: Volumes) => DonneesBrique2;
718-
719-/** Ce que rend le générateur de la brique 3. */
720-export interface DonneesBrique3 {
721-  carte: Carte;
722-  demandesChemin: DemandeChemin[];
723-}
724-
725-/** Générateur de la brique 3 (issue #8) : la carte et les demandes de chemin. */
726-export type GenererBrique3 = (alea: Alea, volumes: Volumes) => DonneesBrique3;
727-
728-/** Ce que rend le générateur de la brique 4. */
729:export interface DonneesBrique4 {
730-  coffres: Coffre[];
731-  demandesTransfert: DemandeTransfert[];
732-}
733-
734-/** Générateur de la brique 4 (issue #9) : les coffres et les demandes de transfert. */
735:export type GenererBrique4 = (alea: Alea, volumes: Volumes) => DonneesBrique4;
736-
737-// --- Le harness (bench/harness.ts, issue #10) --------------------------------
738-
739-/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
740-export interface OptionsMesure {
741-  /** Appels non mesurés avant la mesure, entier d'au moins 0 : le moteur compile le code. */
42:## Les données
43-
44-Toutes les données sont générées par `bench/generer.ts` avec une graine fixe : aucune donnée ouverte, aucune donnée réelle. Les fichiers vont dans `data/<échelle>/`, qui n'est pas commité. Deux lancements avec la même graine donnent le
[… 1488 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && grep -n "\"scripts\"" -A16 package.json; cat src/a-implementer.ts | head -30
```

Résultat :

```
10:  "scripts": {
11-    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
12-    "generer": "tsx bench/generer.ts",
13-    "bench": "node --expose-gc --import tsx bench/harness.ts",
14-    "tout": "node --expose-gc --import tsx bench/tout.ts",
15-    "lint": "biome check .",
16-    "format": "biome check --write .",
17-    "types": "tsc --noEmit",
18-    "verifier": "npm run lint && npm run types && npm test"
19-  },
20-  "devDependencies": {
21-    "@biomejs/biome": "2.6.9",
22-    "@types/node": "24.19.4",
23-    "tsx": "4.23.15",
24-    "typescript": "7.0.2"
25-  }
26-}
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

### Réponse de l'agent (15:03:37 UTC)

Now I'll write the module.

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-9/bench/generateur/brique4.ts`

```
// Générateur de la brique 4 : les coffres de banque et les demandes de transfert. Responsable : Maxime Caville.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique4")) et les volumes de
// l'échelle, et rend les coffres et les demandes ; bench/generer.ts les écrit
// dans data/<échelle>/. Il n'écrit aucun fichier, ne lit aucune horloge, et ne
// résout aucun transfert : il fabrique des données, pas la réponse de la brique.
//
// Une demande de transfert = un joueur, son coffre dans une ville, une ville
// d'arrivée différente, une monture (donc une capacité). Un coffre par demande :
// la demande numéro i désigne le coffre numéro i.
//
// Les cas limites du README sont posés exprès sur les quatre premières demandes
// (voir CAS_LIMITES plus bas). À la petite échelle (une demande tous les
// 2 tours) :
//   - tour 0, coffre 0 : le coffre vide ;
//   - tour 2, coffre 1 : l'enclume de 60 kg chez un joueur à pied (sac, 50 kg) ;
//   - tour 4, coffre 2 : l'inventaire (bœuf) qui emporte tout le coffre ;
//   - tour 6, coffre 3 : deux objets au même ratio valeur / poids.

import {
  type Alea,
  CAPACITE_MONTURE,
  type Coffre,
  type DemandeTransfert,
  type DonneesBrique4,
  type GenererBrique4,
  MONTURES,
  type Monture,
  NOMBRE_TOURS,
  type Objet,
  RARETES,
  type Rarete,
  type Volumes,
} from "../../src/contrat.ts";

// =============================================================================
// Les paramètres
// =============================================================================

/**
 * Les cinq villes de l'estuaire, aux noms inventés. Choix du jour : le cadrage
 * dit « plusieurs villes », sans nombre ni noms ; cinq suffit pour que la ville
 * d'arrivée ait quatre possibilités. L'ordre compte : c'est l'ordre des tirages
 * de valeur dans fabriquerObjet.
 */
const VILLES: readonly string[] = [
  "Port-Vasière",
  "Sablerive",
  "Brumecale",
  "Hautgrève",
  "Anse-aux-Hérons",
];

/**
 * Les parts des raretés, en pour cent, dans l'ordre de RARETES (contrat) :
 * 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires (README, « Les données »).
 */
const PARTS_RARETES: readonly number[] = [60, 28, 10, 2];

/**
 * Le coefficient de chaque rareté : la valeur d'un objet vaut à peu près son
 * poids multiplié par ce coefficient. Repris du prototype du 29 novembre
 * (sonde6-transfert.ts : 1, 3, 8, 20) ; le cadrage ne fixe pas ces nombres.
 */
const COEFFICIENT_RARETE: Readonly<Record<Rarete, number>> = {
  commun: 1,
  rare: 3,
  epique: 8,
  legendaire: 20,
};

/** Une tranche de poids : sa part en pour cent et ses bornes en hectogrammes. */
interface TranchePoids {
  part: number;
  min: number;
  max: number;
}

/**
 * Les tranches de poids, en hectogrammes (1 hg = 100 g). Reprises du prototype
 * du 29 novembre : la moitié des objets sont légers (0,1 à 2 kg), 35 % moyens
 * (2 à 9,9 kg), 15 % lourds (10 à 35 kg). Le prototype s'arrêtait à 349 hg ; on
 * va jusqu'à 350 hg, les 35 kg du README.
 */
const TRANCHES_POIDS: readonly TranchePoids[] = [
  { part: 50, min: 1, max: 20 },
  { part: 35, min: 20, max: 99 },
  { part: 15, min: 100, max: 350 },
];

/** La tranche légère : celle des cas limites qui veulent des objets légers. */
const TRANCHE_LEGERE = TRANCHES_POIDS[0] as TranchePoids;

/**
 * Le tirage à part pour chaque ville, en pour cent : la valeur dans une ville
 * vaut de 90 % à 110 % de poids x coefficient. Repris du prototype (0,9 à 1,1),
 * mais tiré en pour cent entiers : aucun nombre à virgule n'entre dans le calcul
 * avant l'arrondi final.
 */
const POURCENT_VILLE_MIN = 90;
const POURCENT_VILLE_MAX = 110;

/**
 * Les parts des montures, en pour cent, dans l'ordre de MONTURES (contrat) :
 * 30 % sac seul, 35 % cheval, 25 % mule, 10 % bœuf de trait (README).
 */
const PARTS_MONTURES: readonly number[] = [30, 35, 25, 10];

/**
 * Les noms de base des objets ; la rareté y ajoute un complément. Choix du
 * jour : le nom ne sert qu'à lire les données, la brique ne s'en sert pas.
 */
const NOMS_OBJETS: readonly string[] = [
  "Épée",
  "Bouclier",
  "Casque",
  "Hache",
  "Arc",
  "Amulette",
  "Anneau",
  "Potion",
  "Grimoire",
  "Lingot",
  "Peau de loup",
  "Filet de pêche",
];

/** Le complément de nom de chaque rareté (« Hache du Kraken »). Choix du jour. */
const COMPLEMENT_RARETE: Readonly<Record<Rarete, string>> = {
  commun: "",
  rare: " de l'estuaire",
  epique: " du Kraken",
  legendaire: " des Anciens",
};

/**
 * Le poids de l'enclume du cas limite : 600 hg, soit 60 kg (consigne du jour).
 * C'est le seul objet hors de la fourchette de 1 à 350 hg, exprès : il dépasse
 * le sac seul (500 hg), si bien que le joueur à pied ne peut jamais l'emporter.
 */
const POIDS_ENCLUME = 600;

/**
 * Où sont les cas limites : le numéro de la demande (et donc du coffre) qui
 * porte chacun. Les quatre premières, pour qu'on les trouve sans chercher.
 */
const CAS_LIMITES = {
  coffreVide: 0,
  enclume: 1,
  toutEmporter: 2,
  memeRatio: 3,
} as const;

/** Nombre de cas limites : il faut au moins autant de demandes. */
const NOMBRE_CAS_LIMITES = 4;

/**
 * Le plus petit nombre d'objets permis par coffre : 2, parce que le coffre du
 * cas « même ratio » doit contenir une paire d'objets, et le coffre de
 * l'enclume l'enclume plus au moins un objet ordinaire.
 */
const OBJETS_PAR_COFFRE_PLANCHER = 2;

// =============================================================================
// La validation des volumes reçus
// =============================================================================

/**
 * Vérifie qu'un volume est un entier d'au moins `min`, sinon lève l'erreur du
 * contrat. On le fait à l'entrée, une fois, jamais dans les boucles.
 *
 * @param valeur ce qu'on a reçu (il peut venir d'un JSON, d'où unknown)
 * @param nom son nom, pour le message
 * @param min la plus petite valeur permise
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas
 * entier (NaN compris) ou plus petit que min
 * Complexité : O(1).
 */
function verifierEntier(valeur: unknown, nom: string, min: number): asserts valeur is number {
  if (typeof valeur !== "number") {
    throw new TypeError(`Générateur brique 4 : ${nom} doit être un nombre (reçu ${typeof valeur})`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(`Générateur brique 4 : ${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
  }
}

/**
 * Vérifie les arguments du générateur, dans l'ordre des paramètres : d'abord
 * l'aléa, puis les volumes dont la brique 4 se sert (comptes, rythme des
 * transferts, bornes des coffres).
 *
 * Pourquoi « au moins 4 demandes » : les quatre cas limites sont posés sur les
 * quatre premières demandes ; avec moins, l'un d'eux manquerait sans bruit.
 *
 * @param alea l'aléa reçu
 * @param volumes les volumes reçus
 * @throws TypeError si l'aléa, les volumes ou le rythme ne sont pas des objets,
 * ou si un volume n'est pas un nombre ; RangeError si un volume est hors bornes
 * Complexité : O(1).
 */
function validerArguments(alea: unknown, volumes: unknown): asserts volumes is Volumes {
  if (typeof alea !== "object" || alea === null) {
    throw new TypeError("Générateur brique 4 : l'aléa doit être un objet Alea");
  }
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError("Générateur brique 4 : les volumes doivent être un objet");
  }
  const v = volumes as Record<string, unknown>;
  verifierEntier(v.comptes, "comptes", 1);
  const transferts = v.transferts;
  if (typeof transferts !== "object" || transferts === null) {
    throw new TypeError("Générateur brique 4 : transferts doit être un objet Rythme");
  }
  const rythme = transferts as Record<string, unknown>;
  verifierEntier(rythme.nombre, "transferts.nombre", 1);
  verifierEntier(rythme.tousLesTours, "transferts.tousLesTours", 1);
  verifierEntier(v.objetsParCoffreMin, "objetsParCoffreMin", OBJETS_PAR_COFFRE_PLANCHER);
  verifierEntier(v.objetsParCoffreMax, "objetsParCoffreMax", OBJETS_PAR_COFFRE_PLANCHER);
  if (v.objetsParCoffreMin > v.objetsParCoffreMax) {
    throw new RangeError(
      `Générateur brique 4 : objetsParCoffreMin (${v.objetsParCoffreMin}) dépasse objetsParCoffreMax (${v.objetsParCoffreMax})`,
    );
  }
  const total = rythme.nombre * Math.ceil(NOMBRE_TOURS / rythme.tousLesTours);
  if (total < NOMBRE_CAS_LIMITES) {
    throw new RangeError(
      `Générateur brique 4 : ${total} demande(s) seulement, il en faut au moins ${NOMBRE_CAS_LIMITES} pour les cas limites`,
    );
  }
}

// =============================================================================
// Les objets
// =============================================================================

/**
 * Tire un poids ordinaire : d'abord la tranche (légère, moyenne, lourde) selon
 * sa part, puis un poids entier dans la tranche, chacun avec la même chance.
 *
 * @param alea le flux d'aléa ; consomme deux tirages
 * @returns un poids entier de 1 à 350 hg
 * Complexité : O(1).
 */
function tirerPoids(alea: Alea): number {
  const parts = TRANCHES_POIDS.map((tranche) => tranche.part);
  const tranche = alea.choisirPondere(TRANCHES_POIDS, parts);
  return alea.entier(tranche.min, tranche.max);
}

/**
 * Écarte une valeur égale au poids (règle R9 du cahier des charges).
 *
 * Pourquoi : un commun (coefficient 1) de 5 hg tiré à 98 % vaut 4,9, arrondi
 * à 5 : sa valeur retombe sur son poids. Or le cadrage veut que la valeur ne
 * soit jamais égale au poids, pour qu'une brique qui confondrait les deux
 * champs donne un résultat visiblement faux.
 *
 * Comment, de la façon la plus simple : si la valeur égale le poids, on ajoute
 * une pièce. On ajoute plutôt qu'on retire, pour ne jamais tomber à 0 (un objet
 * de 1 hg vaudrait 0). Un écart d'une pièce ne change rien à l'ordre de
 * grandeur : un commun vaut toujours à peu près son poids.
 *
 * @param valeur la valeur arrondie, entier d'au moins 1
 * @param poids le poids de l'objet, en hectogrammes
 * @returns la valeur, ou valeur + 1 si elle égalait le poids
 * Complexité : O(1).
 */
function ecarterValeurEgalePoids(valeur: number, poids: number): number {
  return valeur === poids ? valeur + 1 : valeur;
}

/**
 * Calcule la valeur d'un objet dans une ville : poids x coefficient de rareté
 * x pourcentage de la ville / 100, arrondi à l'entier, au moins 1, puis écartée
 * du poids (R9).
 *
 * Le produit poids x coefficient x pourcentage est un entier exact (au plus
 * 600 x 20 x 110) : seule la division par 100 donne une virgule, que l'arrondi
 * efface aussitôt. Math.round donne le même résultat sur toute machine.
 *
 * @param poids en hectogrammes, entier d'au moins 1
 * @param rarete la rareté de l'objet
 * @param pourcent le tirage de la ville, entier de 90 à 110
 * @returns la valeur de revente, entier d'au moins 1, jamais égal au poids
 * Complexité : O(1).
 */
function valeurDansUneVille(poids: number, rarete: Rarete, pourcent: number): number {
  const arrondie = Math.max(1, Math.round((poids * COEFFICIENT_RARETE[rarete] * pourcent) / 100));
  return ecarterValeurEgalePoids(arrondie, poids);
}

/**
 * Fabrique un objet d'un poids donné : tire sa rareté, son nom, puis un
 * pourcentage pour chaque ville, dans l'ordre de VILLES, et en déduit sa valeur
 * dans chaque ville.
 *
 * Pourquoi le poids vient de l'appelant : les objets ordinaires le tirent avec
 * tirerPoids, mais les cas limites ont besoin d'objets légers ou d'une enclume ;
 * la même fonction sert à tous.
 *
 * @param alea le flux d'aléa ; consomme 2 + nombre de villes tirages
 * @param poids en hectogrammes, entier d'au moins 1
 * @param nomImpose un nom à la place du nom tiré (l'enclume), ou undefined
 * @param rareteImposee une rareté à la place de la rareté tirée, ou undefined
 * @returns un nouvel objet, conforme au contrat
 * Complexité : O(nombre de villes).
 */
function fabriquerObjet(
  alea: Alea,
  poids: number,
  nomImpose?: string,
  rareteImposee?: Rarete,
): Objet {
  // Les deux tirages ont toujours lieu, même quand on impose : l'ordre des
  // tirages reste le même quel que soit l'objet, ce qui le rend facile à suivre.
  const rareteTiree = alea.choisirPondere(RARETES, PARTS_RARETES);
  const nomTire = alea.choisir(NOMS_OBJETS);
  const rarete = rareteImposee ?? rareteTiree;
  const nom = nomImpose ?? nomTire + COMPLEMENT_RARETE[rarete];
  const valeurs: Record<string, number> = {};
  for (const ville of VILLES) {
    const pourcent = alea.entier(POURCENT_VILLE_MIN, POURCENT_VILLE_MAX);
    valeurs[ville] = valeurDansUneVille(poids, rarete, pourcent);
  }
  return { nom, poids, rarete, valeurs };
}

/**
 * Fabrique une liste d'objets ordinaires (poids tiré par tirerPoids).
 *
 * @param alea le flux d'aléa
 * @param nombre combien d'objets, entier d'au moins 0
 * @returns un nouveau tableau de `nombre` objets
 * Complexité : O(nombre x nombre de villes).
 */
function fabriquerObjets(alea: Alea, nombre: number): Objet[] {
  const objets: Objet[] = [];
  for (let i = 0; i < nombre; i++) objets.push(fabriquerObjet(alea, tirerPoids(alea)));
  return objets;
}

// =============================================================================
// Les coffres, ordinaires et cas limites
// =============================================================================

/**
 * Les objets d'un coffre ordinaire : un nombre tiré entre les bornes des
 * volumes, puis autant d'objets ordinaires.
 *
 * @param alea le flux d'aléa
 * @param volumes les volumes, déjà validés
 * @returns de objetsParCoffreMin à objetsParCoffreMax objets
 * Complexité : O(objets x villes).
 */
function objetsOrdinaires(alea: Alea, volumes: Volumes): Objet[] {
  const nombre = alea.entier(volumes.objetsParCoffreMin, volumes.objetsParCoffreMax);
  return fabriquerObjets(alea, nombre);
}

/**
 * Cas limite « objet plus lourd que l'inventaire » : un coffre ordinaire dont
 * le dernier objet est une enclume de 60 kg (POIDS_ENCLUME). La demande qui le
 * désigne a la monture sac (500 hg) : l'enclume ne peut jamais partir.
 * Le nombre d'objets reste dans les bornes : l'enclume prend la place d'un
 * objet ordinaire.
 *
 * @returns les objets du coffre, l'enclume en dernier
 * Complexité : O(objets x villes).
 */
function objetsAvecEnclume(alea: Alea, volumes: Volumes): Objet[] {
  const nombre = alea.entier(volumes.objetsParCoffreMin, volumes.objetsParCoffreMax);
  const objets = fabriquerObjets(alea, nombre - 1);
  objets.push(fabriquerObjet(alea, POIDS_ENCLUME, "Enclume de forgeron", "commun"));
  return objets;
}

/**
 * Cas limite « l'inventaire emporte tout le coffre » : objetsParCoffreMin
 * objets, tous de la tranche légère (au plus 20 hg). La demande qui le désigne
 * a la monture bœuf (15 500 hg). La somme des poids est donc au plus
 * objetsParCoffreMin x 20 hg, soit 200 hg à la petite échelle : tout tient, et
 * on le sait sans rien calculer, tant que objetsParCoffreMin reste sous 775.
 *
 * @returns les objets du coffre
 * Complexité : O(objets x villes).
 */
function objetsLegers(alea: Alea, volumes: Volumes): Objet[] {
  const objets: Objet[] = [];
  for (let i = 0; i < volumes.objetsParCoffreMin; i++) {
    const poids = alea.entier(TRANCHE_LEGERE.min, TRANCHE_LEGERE.max);
    objets.push(fabriquerObjet(alea, poids));
  }
  return objets;
}

/**
 * Cas limite « deux objets au même ratio » : un coffre ordinaire dont les deux
 * derniers objets sont un objet léger et son « lot de deux », de poids double
 * et de valeur double dans chaque ville. Leur ratio valeur / poids est donc le
 * même partout, dans la ville d'arrivée comprise : (2v) / (2p) = v / p.
 *
 * Le lot de deux respecte R9 sans rien ajouter : 2v = 2p seulement si v = p,
 * ce que fabriquerObjet a déjà écarté. L'objet est pris dans la tranche légère
 * pour que le double reste sous 350 hg (au plus 40 hg).
 *
 * @returns les objets du coffre, la paire en dernier
 * Complexité : O(objets x villes).
 */
function objetsAvecMemeRatio(alea: Alea, volumes: Volumes): Objet[] {
  const nombre = alea.entier(volumes.objetsParCoffreMin, volumes.objetsParCoffreMax);
  const objets = fabriquerObjets(alea, nombre - 2);
  const seul = fabriquerObjet(alea, alea.entier(TRANCHE_LEGERE.min, TRANCHE_LEGERE.max));
  const valeursDoubles: Record<string, number> = {};
  for (const ville of VILLES) valeursDoubles[ville] = 2 * (seul.valeurs[ville] as number);
  const lot: Objet = {
    nom: `Lot de deux : ${seul.nom}`,
    poids: 2 * seul.poids,
    rarete: seul.rarete,
    valeurs: valeursDoubles,
  };
  objets.push(seul, lot);
  return objets;
}

// =============================================================================
// Les demandes
// =============================================================================

/**
 * Fabrique un coffre et la demande de transfert qui le désigne.
 *
 * Ordre des tirages, toujours le même : le joueur, la ville du coffre, la ville
 * d'arrivée, la monture, puis les objets. La ville d'arrivée se tire parmi les
 * villes autres que celle du coffre : elle n'est jamais la même.
 *
 * @param alea le flux d'aléa
 * @param volumes les volumes, déjà validés
 * @param numero le numéro de la demande, qui sert aussi d'identifiant au coffre
 * @param tour le tour de la demande
 * @returns le coffre et sa demande
 * Complexité : O(objets x villes).
 */
function fabriquerDemande(
  alea: Alea,
  volumes: Volumes,
  numero: number,
  tour: number,
): { coffre: Coffre; demande: DemandeTransfert } {
  const joueur = alea.entier(0, volumes.comptes - 1);
  const ville = alea.choisir(VILLES);
  const villeArrivee = alea.choisir(VILLES.filter((autre) => autre !== ville));
  let monture: Monture = alea.choisirPondere(MONTURES, PARTS_MONTURES);
  let objets: Objet[];
  if (numero === CAS_LIMITES.coffreVide) {
    objets = [];
  } else if (numero === CAS_LIMITES.enclume) {
    monture = "sac";
    objets = objetsAvecEnclume(alea, volumes);
  } else if (numero === CAS_LIMITES.toutEmporter) {
    monture = "boeuf";
    objets = objetsLegers(alea, volumes);
  } else if (numero === CAS_LIMITES.memeRatio) {
    objets = objetsAvecMemeRatio(alea, volumes);
  } else {
    objets = objetsOrdinaires(alea, volumes);
  }
  const coffre: Coffre = { id: numero, joueur, ville, objets };
  const demande: DemandeTransfert = {
    tour,
    joueur,
    coffre: numero,
    villeArrivee,
    monture,
    capacite: CAPACITE_MONTURE[monture],
  };
  return { coffre, demande };
}

/**
 * Produit les coffres de banque et les demandes de transfert d'une échelle, à
 * partir de l'aléa creerAlea(graine, "brique4") et des volumes de l'échelle.
 *
 * On parcourt les tours de 0 à NOMBRE_TOURS - 1 par pas de
 * transferts.tousLesTours, et on fabrique transferts.nombre demandes à chaque
 * fois : les demandes sortent déjà triées par tour. La demande numéro i désigne
 * le coffre numéro i ; les quatre premières portent les cas limites.
 *
 * @param alea le flux d'aléa du générateur
 * @param volumes les volumes de l'échelle ; jamais modifiés
 * @returns les coffres et les demandes, dans le même ordre
 * @throws TypeError / RangeError si les arguments sont mal formés (validerArguments)
 * Complexité : O(demandes x objets par coffre x villes), linéaire dans la
 * taille des données produites.
 */
export const genererBrique4: GenererBrique4 = (alea, volumes): DonneesBrique4 => {
  validerArguments(alea, volumes);
  const coffres: Coffre[] = [];
  const demandesTransfert: DemandeTransfert[] = [];
  const { nombre, tousLesTours } = volumes.transferts;
  for (let tour = 0; tour < NOMBRE_TOURS; tour += tousLesTours) {
    for (let k = 0; k < nombre; k++) {
      const { coffre, demande } = fabriquerDemande(alea, volumes, coffres.length, tour);
      coffres.push(coffre);
      demandesTransfert.push(demande);
    }
  }
  return { coffres, demandesTransfert };
};

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-9/bench/generateur/brique4.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && npx biome check --write bench/generateur/brique4.ts >/dev/null; npm run verifier 2>&1 | grep -v "^  *✔" | tail -60
```

Résultat :

```
Checked 1 file in 39ms. Fixed 1 file.
✔ les arguments mal formés (0.825167ms)
▶ analyserArguments
✔ analyserArguments (7.35675ms)
▶ fabriquerDonnees
✔ fabriquerDonnees (0.655417ms)
▶ versJson
✔ versJson (0.267083ms)
▶ ecrireDonnees
✔ ecrireDonnees (12.202042ms)
▶ generer
✔ generer (1.091542ms)
▶ principal, la commande npm run generer
✔ principal, la commande npm run generer (1.582583ms)
▶ enchainer
✔ enchainer (2.104958ms)
▶ fabriquerEtapes
✔ fabriquerEtapes (0.537042ms)
▶ principal, la commande npm run tout
✔ principal, la commande npm run tout (0.917375ms)
▶ lancerCommande
✔ lancerCommande (83.92625ms)
ℹ tests 102
ℹ suites 27
ℹ pass 102
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 201.740333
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
ℹ   brique4.ts         |  98.83 |    95.92 |  100.00 | 181-182 229-232
ℹ  generer.ts          |  97.73 |    97.14 |  100.00 | 303-309
ℹ  harness.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  tout.ts             |  94.14 |    92.86 |  100.00 | 274-290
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
ℹ ---------------------------------------------------------------------
ℹ all files            |  98.77 |    97.22 |  100.00 | 
ℹ ---------------------------------------------------------------------
ℹ end of coverage report
[This command modified 1 file you've previously read: ../issue-9/bench/generateur/brique4.ts. Call Read before editing.]
```

### Réponse de l'agent (15:04:54 UTC)

All green. Now the manual reproducibility check and some figures.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && S=<tmp-session>/scratchpad/stats-b4.ts && cat > $S <<EOF
import { createHash } from "node:crypto";
import { creerAlea } from "$PWD/bench/generateur/alea.ts";
import { genererBrique4 } from "$PWD/bench/generateur/brique4.ts";
import { VOLUMES, type Volumes } from "$PWD/src/contrat.ts";
const v = VOLUMES.petite as Volumes;
const a = JSON.stringify(genererBrique4(creerAlea(2026, "brique4"), v));
const b = JSON.stringify(genererBrique4(creerAlea(2026, "brique4"), v));
const h = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);
console.log("identiques:", a === b, h(a), h(b), "octets", a.length);
const d = JSON.parse(a);
const objets = d.coffres.flatMap((c: any) => c.objets);
console.log("coffres", d.coffres.length, "demandes", d.demandesTransfert.length, "objets", objets.length);
const compte = (xs: string[]) => { const m: Record<string, number> = {}; for (const x of xs) m[x] = (m[x] ?? 0) + 1; return Object.fromEntries(Object.entries(m).map(([k, n]) => [k, n + " (" + (100 * n / xs.length).toFixed(1) + " %)"])); };
console.log("raretes", compte(objets.map((o: any) => o.rarete)));
console.log("montures", compte(d.demandesTransfert.map((x: any) => x.monture)));
let egaux = 0; for (const o of objets) for (const val of Object.values(o.valeurs)) if (val === o.poids) egaux++;
console.log("valeur = poids:", egaux, "poids max hors enclume", Math.max(...objets.filter((o: any) => o.poids <= 350).map((o: any) => o.poids)));
for (let i = 0; i < 4; i++) { const x = d.demandesTransfert[i]; const c = d.coffres[i]; const tot = c.objets.reduce((s: number, o: any) => s + o.poids, 0); console.log("demande", i, "tour", x.tour, "coffre", x.coffre, x.monture, x.capacite, "objets", c.objets.length, "poids total", tot, c.objets.slice(-2).map((o: any) => o.nom + " " + o.poids + "hg " + o.valeurs[x.villeArrivee])); }
const tailles = d.coffres.map((c: any) => c.objets.length); console.log("taille min/max", Math.min(...tailles.filter((n: number) => n > 0)), Math.max(...tailles));
EOF
npx tsx $S
```

Résultat :

```
identiques: true 0d57da55e7970384 0d57da55e7970384 octets 883794
coffres 200 demandes 200 objets 5732
raretes {
  rare: '1584 (27.6 %)',
  commun: '3516 (61.3 %)',
  epique: '531 (9.3 %)',
  legendaire: '101 (1.8 %)'
}
montures {
  mule: '54 (27.0 %)',
  sac: '56 (28.0 %)',
  boeuf: '28 (14.0 %)',
  cheval: '62 (31.0 %)'
}
valeur = poids: 0 poids max hors enclume 350
demande 0 tour 0 coffre 0 mule 4500 objets 0 poids total 0 []
demande 1 tour 2 coffre 1 sac 500 objets 44 poids total 3585 [ 'Épée 246hg 268', 'Enclume de forgeron 600hg 564' ]
demande 2 tour 4 coffre 2 boeuf 15500 objets 10 poids total 68 [ "Amulette de l'estuaire 11hg 32", 'Hache 6hg 7' ]
demande 3 tour 6 coffre 3 sac 500 objets 28 poids total 1568 [
  "Potion de l'estuaire 14hg 45",
  "Lot de deux : Potion de l'estuaire 28hg 90"
]
taille min/max 10 50
```

### Réponse de l'agent (15:05:06 UTC)

Reproducible and conforming. Committing and pushing.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && git status --short && git add bench/generateur/brique4.ts && git commit -q --author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>" -F - <<'EOF'
feat(generateur): coffres et demandes de transfert

Closes #9

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -3 && git push -q -u origin feat/9-generateur-coffres-transferts 2>&1 | tail -3; git status -sb | head -1
```

Résultat :

```
 M bench/generateur/brique4.ts
cd1042b feat(generateur): coffres et demandes de transfert
46bb8be test(generateur): coffres et demandes de transfert
7199291 feat(commande): commande unique npm run tout et scripts
## feat/9-generateur-coffres-transferts...origin/feat/9-generateur-coffres-transferts
```

### Réponse de l'agent (15:05:33 UTC)

Le générateur de la brique 4 est écrit et poussé. `npm run verifier` passe : lint, types, 102 tests sur 102. La couverture de `brique4.ts` est de 98,8 % en lignes, 95,9 % en branches et 100 % en fonctions. Je n'ai pas touché au test.

## 1. Branche et fichier
```
cd1042b feat(generateur): coffres et demandes de transfert   (auteur Maxime Caville, pied « Closes #9 »)
46bb8be test(generateur): coffres et demandes de transfert
```
Un seul fichier modifié : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-9/bench/generateur/brique4.ts`. Le commit est poussé sur `feat/9-generateur-coffres-transferts`.

## 2. Vérifications
- **Reproductibilité, à la main** : deux appels avec la graine 2026 donnent exactement le même JSON (même empreinte sha256 `0d57da55e7970384…`, 883 794 octets).
- **Les données** :

| | Observé | Visé |
|---|---|---|
| Coffres | 200 | 200 |
| Demandes | 200 | 200 |
| Objets | 5 732 | |
| Objets par coffre (hors coffre vide) | de 10 à 50 | de 10 à 50 |
| Communs | 61,3 % | 60 % |
| Rares | 27,6 % | 28 % |
| Épiques | 9,3 % | 10 % |
| Légendaires | 1,8 % | 2 % |
| Sac | 28 % | 30 % |
| Cheval | 31 % | 35 % |
| Mule | 27 % | 25 % |
| Bœuf | 14 % | 10 % |

  Aucune valeur n'est égale au poids. Hors enclume, le poids le plus lourd est de 350 hg.
- **Les cas limites, aux quatre premières demandes** (la demande numéro i désigne le coffre numéro i) :

| Tour | Coffre | Cas limite | Détail |
|---|---|---|---|
| 0 | 0 | coffre vide | |
| 2 | 1 | enclume de 600 hg | monture sac (500 hg), 44 objets |
| 4 | 2 | inventaire qui emporte tout | bœuf, 10 objets légers pour 68 hg au total |
| 6 | 3 | deux objets au même ratio | potion de 14 hg qui vaut 45, et son « Lot de deux » de 28 hg qui vaut 90, dans chaque ville |

## 3. Les fonctions
- **`verifierEntier`, `validerArguments`** : elles vérifient les arguments à l'entrée, une seule fois, en O(1), dans cet ordre : l'aléa, les volumes, `comptes`, `transferts`, les deux bornes des coffres, min ≤ max, puis au moins 4 demandes. Un mauvais type donne `TypeError`, une valeur hors bornes donne `RangeError`, et le message commence par « Générateur brique 4 : ».
- **`tirerPoids`** : tire d'abord la tranche (50 % de 1 à 20 hg, 35 % de 20 à 99, 15 % de 100 à 350), puis un poids entier dans la tranche. O(1).
- **`ecarterValeurEgalePoids`** (règle R9) : si la valeur égale le poids, on ajoute une pièce. On ajoute plutôt que retirer pour ne jamais tomber à 0. O(1).
- **`valeurDansUneVille`** : arrondi de poids × coefficient × pour cent / 100, au moins 1, puis R9. Le produit est un entier exact : seule la division par 100 donne une virgule, et l'arrondi l'efface aussitôt.
- **`fabriquerObjet`** : tire la rareté, le nom, puis un pour cent par ville dans l'ordre fixe des villes. Les deux premiers tirages ont lieu même quand le nom ou la rareté sont imposés (l'enclume), pour que l'ordre des tirages reste le même. O(nombre de villes).
- **`objetsOrdinaires`, `objetsAvecEnclume`, `objetsLegers`, `objetsAvecMemeRatio`** : un coffre ordinaire, puis un coffre par cas limite. Ils sont linéaires dans le nombre d'objets.
- **`fabriquerDemande`** : tire, toujours dans cet ordre, le joueur, la ville du coffre, la ville d'arrivée (parmi les autres villes), la monture, puis les objets. Les quatre premières demandes sont aiguillées vers leur cas limite.
- **`genererBrique4`** : parcourt les tours par pas de `tousLesTours`, avec `nombre` demandes à chaque fois. Les demandes sortent donc déjà triées par tour. Le coût est linéaire dans la taille des données, sans rien de quadratique.

## 4. Choix au-delà de la consigne, à faire valider
- **Constantes que le cadrage ne fixe pas** (choix du jour) :
  - les cinq villes : Port-Vasière, Sablerive, Brumecale, Hautgrève, Anse-aux-Hérons ;
  - les noms d'objets et le complément selon la rareté ;
  - le tirage par ville en pour cent entiers (de 90 à 110) au lieu d'un réel de 0,9 à 1,1.

  Les coefficients 1, 3, 8, 20 et les tranches de poids viennent du prototype du 29 novembre. J'ai monté la borne haute de 349 à 350 hg pour suivre les 35 kg du README.
- **Deux validations ajoutées, à confirmer par l'équipe** :
  - `objetsParCoffreMin` doit valoir au moins 2, à cause de la paire au même ratio et de l'enclume plus un objet ordinaire ;
  - il faut au moins 4 demandes en tout, une par cas limite.

  Le test ne fixait pas ces bornes. J'ai aussi ajouté le contrôle de `comptes` (un entier d'au moins 1).
- **Le cas « tout emporter » est sûr par construction**, sans aucun calcul : tant que `objetsParCoffreMin` reste sous 775, la somme des poids tient dans le bœuf. Si une échelle future dépasse ce seuil, il faudra revoir ce cas.
- **Le coffre vide garde une monture tirée au hasard**, une mule avec la graine 2026.

## 5. Proposition de ligne pour `JOURNAL_IA.md`
« 02/12, brique 4, générateur (#9) : demandé à l'agent de code d'écrire `bench/generateur/brique4.ts` pour faire passer le test déjà commité. Gardé : les cas limites posés aux tours 0, 2, 4 et 6 (coffres 0 à 3), la règle R9 traitée par "+1 pièce si la valeur égale le poids", le tirage par ville en pour cent entiers. À trancher : le plancher de 2 objets par coffre et le minimum de 4 demandes, ajoutés par l'agent. Erreur relevée : le prototype bornait le poids à 349 hg, le README dit 35 kg (350 hg). »
