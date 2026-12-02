# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : high
- Issue : #9 - Générateur, petite échelle : coffres et demandes de transfert
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:06:10 UTC)

Tu es l'**agent relecteur** de la pull request #20 (issue #9, le générateur de données de la brique 4 : coffres de banque et demandes de transfert) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion. Le temps est compté : vise 7 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur que l'auteur a reçues (règles, prototypes, paramètres de la brique 4) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où regarder

Worktree de la branche `feat/9-generateur-coffres-transferts` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-9` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt. Vérifie d'abord avec `gh pr view 20 -R RaptorZ99/nuit-blanche-studio` que la pull request #20 est bien celle de cette branche ; sinon cherche-la avec `gh pr list -R RaptorZ99/nuit-blanche-studio`.

La branche part de celle du contrat (issue #2, pas encore fusionnée) : **tu ne relis que `bench/generateur/brique4.ts` et `tests/generateur-brique4.test.ts`** (commits `46bb8be` et `cd1042b`).

## Ce que tu fais

1. `gh issue view 9 -R RaptorZ99/nuit-blanche-studio` (critères), `CAHIER_DES_CHARGES.md` (« Les mots d'abord », « Les volumes », « Les données », règle R9), `README.md` (« Les données », « Les cas limites »), la partie brique 4 et générateur de `src/contrat.ts`.
2. **Génère les données toi-même** (un petit script jetable qui appelle `genererBrique4(creerAlea(2026, "brique4"), VOLUMES.petite)`) et mesure, sans te fier au rapport de l'auteur : nombre de demandes et de coffres ; tours ; objets par coffre ; fourchette des poids ; parts des raretés et des montures (sont-elles compatibles avec 60/28/10/2 et 30/35/25/10 pour ce nombre de tirages ? fais le calcul d'écart type) ; **aucune valeur égale au poids, dans aucune ville** ; valeurs entières d'au moins 1 ; la capacité est celle de la monture ; la ville d'arrivée n'est jamais celle du coffre ; les valeurs suivent le poids et la rareté. Retrouve chacun des quatre cas limites du README et dis où il est. Génère avec cinq autres graines : les cas limites sont-ils toujours là, les invariants tiennent-ils ?
3. **Reproductibilité** : deux appels, même JSON à l'octet près ; l'ordre des tirages dépend-il d'autre chose que de l'aléa reçu (parcours d'objet, `Set`, tri instable, nombre à virgule) ? Le fichier lit-il une horloge ou `Math.random` ?
4. **Le générateur ne contient-il que des données ?** Aucun algorithme de choix, aucune réponse de la brique glissée dans les données (un champ en trop, des objets déjà triés par ratio).
5. **Les données sont-elles honnêtes pour la brique 4 ?** Le tirage par ville entre 90 % et 110 % avec des coefficients 1, 3, 8, 20 donne-t-il des coffres où le glouton peut se tromper (c'est la prédiction de la fiche : « un objet légendaire lourd qui ne rentre plus après les petits objets le piège ») ? Dis ce que tu observes sans rien changer : c'est une information pour l'équipe, pas un défaut du générateur.
6. **Cherche à le casser** : volumes à 0, négatifs, à virgule, énormes ; bornes inversées ; rythme à 0 ; aléa `null`. L'auteur a ajouté deux exigences que le cadrage ne fixe pas (au moins 2 objets par coffre, au moins 4 demandes) : sont-elles raisonnables, bien signalées, sans effet sur la petite échelle ? Le temps de génération à cent fois le volume reste-t-il linéaire ?
7. Les critères d'acceptation un par un, les constantes nommées et commentées avec leur source, les commentaires pédagogiques, l'ordre des commits, l'auteur (Maxime Caville), le périmètre des fichiers, `npm run verifier`.

Publie ton verdict dans la pull request et rends-moi le verdict, les problèmes bloquants avec fichier et ligne, les améliorations, tes mesures, et ce que tu n'as pas pu vérifier.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && gh pr view 20 -R RaptorZ99/nuit-blanche-studio && gh issue view 9 -R RaptorZ99/nuit-blanche-studio && git log --format='%h %an <%ae> %s' -8 && git status --short
```

Résultat :

```
title:	feat(generateur): coffres et demandes de transfert
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	
assignees:	
reviewers:	
projects:	
milestone:	
number:	20
url:	https://github.com/RaptorZ99/nuit-blanche-studio/pull/20
additions:	3872
deletions:	1
auto-merge:	disabled
--
## Description

Le générateur de la brique 4 à la petite échelle : 200 demandes de transfert (une tous les 2 tours) et les 200 coffres qu'elles désignent (5 732 objets avec la graine 2026).

- Poids, raretés et coefficients repris du prototype du 29 novembre (communs 60 %, rares 28 %, épiques 10 %, légendaires 2 % ; coefficients 1, 3, 8, 20), valeur tirée à part pour chacune des cinq villes.
- Règle R9 : la valeur n'est jamais égale au poids (une pièce de plus quand l'arrondi retombe dessus).
- Les quatre cas limites du README sont posés exprès, aux quatre premières demandes : coffre vide, enclume de 60 kg dans le coffre d'un joueur à pied, inventaire qui emporte tout, deux objets au même ratio.
- Même graine, même JSON à l'octet près.

Le test est venu d'abord (`46bb8be`, rouge sur « Générateur brique 4 : à implémenter (issue #9) »), le code ensuite (`cd1042b`). Commits au nom de Maxime Caville.

La branche part de celle du contrat (issue #2) : tant que celle-ci n'est pas fusionnée, ses commits apparaissent aussi dans cette pull request. Seuls `bench/generateur/brique4.ts` et `tests/generateur-brique4.test.ts` sont à relire ici.

Closes #9

## Définition de fini

- [x] critères d'acceptation remplis
- [x] tests écrits avant le code (un commit `test:` précède le commit de code) et verts
- [x] chaque fonction porte son commentaire pédagogique
- [x] entrées validées, erreurs explicites
- [ ] CI verte : `qualite`, `tests`, `securite`
- [ ] conversations des agents exportées dans `conversations-ia/`
- [x] documentation à jour
- [x] RACI renseigné (issue #9)
- [ ] relecture par un agent différent de l'auteur, verdict écrit dans la pull request

🤖 Generated with [Claude Code](https://claude.com/claude-code)

title:	Générateur, petite échelle : coffres et demandes de transfert
state:	OPEN
author:	RaptorZ99 (Louisscrf)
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

- `bench/generateur/brique4.ts` : 200 demandes de transfert (une tous les 2 tours sur 400 tours : numéro du tour, joueur, coffre de départ, ville d'arrivée, monture, capacité en hectogrammes) et les coffres qu'elles désignent (identifiant, joue
[… 3241 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && git diff --stat 7199291..HEAD && cat -n bench/generateur/brique4.ts
```

Résultat :

```
 bench/generateur/brique4.ts      | 513 ++++++++++++++++++++++++++++++++-
 tests/generateur-brique4.test.ts | 592 +++++++++++++++++++++++++++++++++++++++
 2 files changed, 1097 insertions(+), 8 deletions(-)
     1	// Générateur de la brique 4 : les coffres de banque et les demandes de transfert. Responsable : Maxime Caville.
     2	//
     3	// Il reçoit son flux d'aléa (creerAlea(graine, "brique4")) et les volumes de
     4	// l'échelle, et rend les coffres et les demandes ; bench/generer.ts les écrit
     5	// dans data/<échelle>/. Il n'écrit aucun fichier, ne lit aucune horloge, et ne
     6	// résout aucun transfert : il fabrique des données, pas la réponse de la brique.
     7	//
     8	// Une demande de transfert = un joueur, son coffre dans une ville, une ville
     9	// d'arrivée différente, une monture (donc une capacité). Un coffre par demande :
    10	// la demande numéro i désigne le coffre numéro i.
    11	//
    12	// Les cas limites du README sont posés exprès sur les quatre premières demandes
    13	// (voir CAS_LIMITES plus bas). À la petite échelle (une demande tous les
    14	// 2 tours) :
    15	//   - tour 0, coffre 0 : le coffre vide ;
    16	//   - tour 2, coffre 1 : l'enclume de 60 kg chez un joueur à pied (sac, 50 kg) ;
    17	//   - tour 4, coffre 2 : l'inventaire (bœuf) qui emporte tout le coffre ;
    18	//   - tour 6, coffre 3 : deux objets au même ratio valeur / poids.
    19	
    20	import {
    21	  type Alea,
    22	  CAPACITE_MONTURE,
    23	  type Coffre,
    24	  type DemandeTransfert,
    25	  type DonneesBrique4,
    26	  type GenererBrique4,
    27	  MONTURES,
    28	  type Monture,
    29	  NOMBRE_TOURS,
    30	  type Objet,
    31	  RARETES,
    32	  type Rarete,
    33	  type Volumes,
    34	} from "../../src/contrat.ts";
    35	
    36	// =============================================================================
    37	// Les paramètres
    38	// =============================================================================
    39	
    40	/**
    41	 * Les cinq villes de l'estuaire, aux noms inventés. Choix du jour : le cadrage
    42	 * dit « plusieurs villes », sans nombre ni noms ; cinq suffit pour que la ville
    43	 * d'arrivée ait quatre possibilités. L'ordre compte : c'est l'ordre des tirages
    44	 * de valeur dans fabriquerObjet.
    45	 */
    46	const VILLES: readonly string[] = [
    47	  "Port-Vasière",
    48	  "Sablerive",
    49	  "Brumecale",
    50	  "Hautgrève",
    51	  "Anse-aux-Hérons",
    52	];
    53	
    54	/**
    55	 * Les parts des raretés, en pour cent, dans l'ordre de RARETES (contrat) :
    56	 * 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires (README, « Les données »).
    57	 */
    58	const PARTS_RARETES: readonly number[] = [60, 28, 10, 2];
    59	
    60	/**
    61	 * Le coefficient de chaque rareté : la valeur d'un objet vaut à peu près son
    62	 * poids multiplié par ce coefficient. Repris du prototype du 29 novembre
    63	 * (sonde6-transfert.ts : 1,
[… 20579 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && grep -n -i -E "brique ?4|Objet|Coffre|Demande|MONTURE|RARETE|VOLUMES|Volumes|Rythme|NOMBRE_TOURS|objetsParCoffre|transferts|comptes|Alea|choisir|entier" src/contrat.ts | head -120
```

Résultat :

```
15:// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
19://   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
24://   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
30:// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
40:export const NOMBRE_TOURS = 400;
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53: * entre villes (brique 4).
59:  transferts: number;
71:  transferts: 5,
78:// Les échelles et leurs volumes
88: * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
90: * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
94:export interface Rythme {
95:  /** Combien de demandes à chaque fois, entier d'au moins 1. */
97:  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
102: * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
106:export interface Volumes {
109:  /** Comptes inscrits (brique 1). */
110:  comptes: number;
111:  /** Rythme des recherches de pseudo (brique 1). */
112:  recherches: Rythme;
119:  /** Rythme des demandes de chemin (brique 3). */
120:  chemins: Rythme;
121:  /** Rythme des demandes de transfert (brique 4). */
122:  transferts: Rythme;
123:  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124:  objetsParCoffreMin: number;
125:  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
126:  objetsParCoffreMax: number;
130: * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
137:    comptes: 50_000,
143:    transferts: { nombre: 1, tousLesTours: 2 },
144:    objetsParCoffreMin: 10,
145:    objetsParCoffreMax: 50,
153:// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
154:// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
157:// --- Brique 1 : les comptes et les recherches -------------------------------
171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
176:  /** Identifiant, entier d'au moins 0, unique. */
191:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
217:  /** Identifiant, entier d'au moins 0, unique parmi les minuteries en cours. */
223:  /** Tour où elle doit se déclencher, entier d'au moins 0. */
235:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
250:// --- Brique 3 : la carte et les demandes de chemin ---------------------------
274: * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
291: * Partout ailleurs, une case se désigne par un seul entier, son indice :
298:  /** Nombre de colonnes, entier d'au moins 1. */
300:  /** Nombre de lignes, entier d'au moins 1. */
306:/** Une demande de chemin : un monstre en chasse veut rejoindre son joueur. */
307:export interface DemandeChemin {
308:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
[… 4340 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && sed -n 10,35p src/contrat.ts; sed -n 318,400p src/contrat.ts; sed -n 640,760p src/contrat.ts | grep -n -i -B3 -A25 "genererBrique4\|Générateur"; cat bench/generateur/alea.ts | head -120
```

Résultat :

```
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

// --- Brique 4 : les coffres et les demandes de transfert ---------------------

/** La rareté d'un objet. */
export type Rarete = "commun" | "rare" | "epique" | "legendaire";

/** Toutes les raretés, de la plus courante à la plus rare. */
export const RARETES: readonly Rarete[] = ["commun", "rare", "epique", "legendaire"];

/** La monture du joueur, qui fixe la capacité de son inventaire. */
export type Monture = "sac" | "cheval" | "mule" | "boeuf";

/** Toutes les montures, de la plus petite à la plus grande. */
export const MONTURES: readonly Monture[] = ["sac", "cheval", "mule", "boeuf"];

/**
 * La capacité de l'inventaire selon la monture, en hectogrammes (1 hg = 100 g) :
 * 50 kg avec le sac seul, 200 kg avec un cheval, 450 kg avec une mule, 1 550 kg
 * avec un bœuf de trait.
 */
export const CAPACITE_MONTURE: Readonly<Record<Monture, number>> = {
  sac: 500,
  cheval: 2_000,
  mule: 4_500,
  boeuf: 15_500,
};

/**
 * La plus grande capacité permise, en hectogrammes : celle du bœuf de trait.
 * Au-delà, la brique 4 refuse la demande : une table de programmation dynamique
 * de plusieurs milliards de cases ne doit pas pouvoir être demandée par erreur.
 */
export const CAPACITE_MAX = 15_500;

/** Un objet rangé dans un coffre de banque. */
export interface Objet {
  /** Nom lisible (« Épée du Kraken ») ; la brique ne s'en sert pas. */
  nom: string;
  /** Poids en hectogrammes, entier d'au
[… 9876 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && cat -n tests/generateur-brique4.test.ts
```

Résultat :

```
     1	// Tests du générateur de la brique 4 : les coffres de banque et les demandes de
     2	// transfert (bench/generateur/brique4.ts, issue #9).
     3	//
     4	// Ce qu'on protège : des données conformes au cadrage (README, « Les données » ;
     5	// CAHIER_DES_CHARGES.md, « Les volumes » et règle R9) et au contrat
     6	// (src/contrat.ts : Coffre, Objet, DemandeTransfert, CAPACITE_MONTURE), avec
     7	// les quatre cas limites du README présents dès la petite échelle.
     8	//
     9	// Les données de la graine 2026 sont générées une seule fois (fonction donnees)
    10	// et partagées par les tests. Tout est à graine fixe : chaque test rend le même
    11	// verdict à chaque lancement. Le test ne connaît pas les identifiants des cas
    12	// limites : il les retrouve dans les données, comme le ferait un relecteur.
    13	
    14	import assert from "node:assert/strict";
    15	import { describe, test } from "node:test";
    16	import { creerAlea } from "../bench/generateur/alea.ts";
    17	import { genererBrique4 } from "../bench/generateur/brique4.ts";
    18	import {
    19	  CAPACITE_MONTURE,
    20	  type Coffre,
    21	  type DemandeTransfert,
    22	  type DonneesBrique4,
    23	  GRAINE,
    24	  MONTURES,
    25	  type Monture,
    26	  NOMBRE_TOURS,
    27	  type Objet,
    28	  RARETES,
    29	  type Rarete,
    30	  VOLUMES,
    31	  type Volumes,
    32	} from "../src/contrat.ts";
    33	
    34	const PETITE = VOLUMES.petite as Volumes;
    35	
    36	/** Poids le plus grand d'un objet ordinaire : 35 kg, soit 350 hg (README). */
    37	const POIDS_MAX_HG = 350;
    38	
    39	/** Parts des montures annoncées par le README, en pour cent. */
    40	const PARTS_MONTURES: Readonly<Record<Monture, number>> = {
    41	  sac: 30,
    42	  cheval: 35,
    43	  mule: 25,
    44	  boeuf: 10,
    45	};
    46	
    47	/** Parts des raretés annoncées par le README, en pour cent. */
    48	const PARTS_RARETES: Readonly<Record<Rarete, number>> = {
    49	  commun: 60,
    50	  rare: 28,
    51	  epique: 10,
    52	  legendaire: 2,
    53	};
    54	
    55	/**
    56	 * Gèle un objet et tout ce qu'il contient. On passe au générateur des volumes
    57	 * gelés : s'il essayait de les modifier (le contrat l'interdit), le mode strict
    58	 * des modules lèverait une erreur et le test tomberait.
    59	 */
    60	function gelerProfond<T>(valeur: T): T {
    61	  if (typeof valeur === "object" && valeur !== null) {
    62	    for (const cle of Object.keys(valeur)) {
    63	      gelerProfond((valeur as Record<string, unknown>)[cle]);
    64	    }
    65	    Object.freeze(valeur);
    66	  }
    67	  return valeur;
    68	}
    69	
    70	/** Une copie gelée des volumes de la petite échelle. */
    71	function petiteGelee(): Volumes {
    72	  return gelerProfond(structuredClone(PETITE));
    73	}
    74	
    75	/** Génère les données d'une graine, flux « brique4 », petite échelle. */
    76	function generer(graine: number, volumes: Volumes 
[… 24593 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && ls node_modules/.bin/tsx 2>&1; cat package.json | grep -A15 '"scripts"'; grep -n -i -A12 "Les cas limites" README.md | head -40; grep -n -i -B2 -A8 "R9" CAHIER_DES_CHARGES.md | head -40
```

Résultat :

```
node_modules/.bin/tsx
  "scripts": {
    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
    "generer": "tsx bench/generer.ts",
    "bench": "node --expose-gc --import tsx bench/harness.ts",
    "tout": "node --expose-gc --import tsx bench/tout.ts",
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
53:Les cas limites, présents dès la petite échelle :
54-
55-- Brique 1 : une saisie introuvable, deux pseudos à une lettre près, une saisie d'une seule lettre.
56-- Brique 2 : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée, une échéance au-delà de 10 minutes, une annulation suivie d'un réarmement.
57-- Brique 3 : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
58-- Brique 4 : un objet plus lourd que l'inventaire, un coffre vide, un inventaire qui emporte tout le coffre, deux objets au même ratio.
59-
60-## Le dépôt
61-
62-- `src/` : une brique par dossier (`brique1-recherche`, `brique2-minuteries`, `brique3-chemins`, `brique4-transfert`) et `serveur/`, la boucle des tours qui assemble les quatre briques.
63-- `bench/` : le générateur, le harness, les CSV et les courbes.
64-- `tests/` : l'instance de référence de chaque brique et les cas extrêmes.
65-- `adr/` : un ADR par brique.
86-| R7 | OK | Un serveur de jeu en ligne n'est ni une livraison, ni une marketplace, ni une billetterie, ni un rapprochement d'offres et de candidats. |
87-| R8 | OK | Comptes, minuteries, carte, coffres et demandes se génèrent avec une graine fixe, sans données ouvertes. |
88:| R9 | OK | La valeur de revente d'un objet dépend de sa rareté, de la ville et d'un tirage à part : elle n'est jamais égale à son poids. |
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && sed -n 30,52p README.md; grep -n -i -E "coffre|transfert|objet" CAHIER_DES_CHARGES.md | head -30; grep -n -i -E "glouton|piège|légendaire" FICHE_DE_CADRAGE.md | head
```

Résultat :

```
Apple M2 Pro, 16 Go de mémoire, macOS 26 (Darwin 25.6.0), Node v24.22.1, sur secteur pendant les mesures.

## Les trois échelles

| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Minuteries | Carte | Chemins par tour | Transferts par tour, objets dans le coffre |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Petite | le serveur de test | 5 000 | 50 000 | 50 000 | 128 x 128 | 20 | un tous les 2 tours, 10 à 50 objets |
| Moyenne | le pic d'aujourd'hui | 50 000 | 500 000 | 500 000 | 512 x 512 | 200 | 5 par tour, 50 à 200 objets |
| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 5 000 000 | 2 048 x 2 048 | 2 000 | 50 par tour, 200 à 1 000 objets |

Recherches de pseudo : une tous les 5 tours, 2 par tour, 20 par tour. Chaque échelle rejoue 400 tours (20 secondes au pic).

## Les données

Toutes les données sont générées par `bench/generer.ts` avec une graine fixe : aucune donnée ouverte, aucune donnée réelle. Les fichiers vont dans `data/<échelle>/`, qui n'est pas commité. Deux lancements avec la même graine donnent les mêmes empreintes (`shasum data/petite/*.json`).

Ce qui rend les données réalistes :

- Les pseudos sont faits de syllabes de jeu, souvent décorés (chiffres, tirets bas, xX_..._Xx), et beaucoup se ressemblent à une lettre près. Les saisies : 70 % avec une faute (lettre oubliée, en trop, remplacée, deux lettres inversées, majuscule), 20 % exactes, 10 % introuvables.
- Les minuteries : la moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. À chaque tour, 60 % des minuteries déclenchées sont réarmées, une minuterie sur 1 000 est reportée et une sur 5 000 est annulée.
- La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre.
- Les coffres de banque : des objets de 0,1 à 35 kg ; 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires. La valeur de revente vaut le poids multiplié par un coefficient de rareté et par un tirage à part pour chaque ville : elle n'est donc jamais égale au poids. Les montures : 30 % sac seul (50 kg), 35 % cheval (200 kg), 25 % mule (450 kg), 10 % bœuf de trait (1 550 kg).

19:- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour les transferts, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
26:- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-dire le nombre d'objets rangés, varie d'un joueur à l'autre.
27:- Un objet a un poids, une rareté (commun, rare, épique, légendaire) et une valeur de revente, qui change d'une ville à l'autre.
28:- Un transfert, c'est un joueur qui pr
[… 3416 caractères coupés à l'export]
```

### Outil : Bash

```bash
mkdir -p "<tmp-session>/scratchpad/relecture-pr20" && cat > "<tmp-session>/scratchpad/relecture-pr20/analyse.ts" <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique4 } = await import(`${W}/bench/generateur/brique4.ts`);
const C = await import(`${W}/src/contrat.ts`);
const V = C.VOLUMES.petite;
const gen = (g: number) => genererBrique4(creerAlea(g, "brique4"), V);

function invariants(d: any, label: string) {
  const err: string[] = [];
  const objets = d.coffres.flatMap((c: any) => c.objets);
  const rar: Record<string, number> = {}; const mont: Record<string, number> = {};
  let pmin = 1e9, pmax = 0, hors = 0;
  for (const o of objets) {
    rar[o.rarete] = (rar[o.rarete] ?? 0) + 1;
    if (o.poids > 350) hors++; else { pmin = Math.min(pmin, o.poids); pmax = Math.max(pmax, o.poids); }
    if (!Number.isSafeInteger(o.poids) || o.poids < 1) err.push("poids " + o.poids);
    const coef = ({commun:1,rare:3,epique:8,legendaire:20} as any)[o.rarete];
    for (const [v, val] of Object.entries(o.valeurs) as [string, number][]) {
      if (val === o.poids) err.push(`R9 ${o.nom} ${v}`);
      if (!Number.isSafeInteger(val) || val < 1) err.push(`val ${val}`);
      const r = val / (o.poids * coef);
      if (!o.nom.startsWith("Lot") && (r < 0.89 || r > 1.11) && !(coef === 1 && val === o.poids + 1) && !(val===1)) err.push(`ratio ${o.nom} p=${o.poids} v=${val} r=${r.toFixed(3)}`);
    }
  }
  const tours = new Set<number>();
  d.demandesTransfert.forEach((q: any, i: number) => {
    mont[q.monture] = (mont[q.monture] ?? 0) + 1; tours.add(q.tour);
    const c = d.coffres[q.coffre];
    if (c.id !== q.coffre) err.push("id");
    if (q.capacite !== C.CAPACITE_MONTURE[q.monture]) err.push("cap");
    if (q.villeArrivee === c.ville) err.push("ville " + i);
    if (q.joueur !== c.joueur) err.push("joueur");
  });
  const sizes = d.coffres.map((c: any) => c.objets.length);
  // cas limites
  const vide = d.coffres.findIndex((c: any) => c.objets.length === 0);
  const enclume = d.demandesTransfert.findIndex((q: any) => d.coffres[q.coffre].objets.some((o: any) => o.poids > q.capacite));
  const tout = d.demandesTransfert.findIndex((q: any) => { const c = d.coffres[q.coffre]; return c.objets.length > 0 && c.objets.reduce((s: number, o: any) => s + o.poids, 0) <= q.capacite; });
  const memeRatio: number[] = [];
  d.demandesTransfert.forEach((q: any, i: number) => { const os = d.coffres[q.coffre].objets; outer: for (let a = 0; a < os.length; a++) for (let b = a + 1; b < os.length; b++) if (os[a].valeurs[q.villeArrivee] * os[b].poids === os[b].valeurs[q.villeArrivee] * os[a].poids) { memeRatio.push(i); break outer; } });
  console.log(`[${label}] demandes=${d.demandesTransfert.length} coffres=${d.coffres.length} objets=${objets.length} tours=${tours.size} [${Math.min(...tours)}..${Math.max(...tours)}] taille coffres min(non vide)=${Math.min(...sizes.filter((s: number) => s > 0))} max=${Math.max(...sizes)} poids ordinaires [${pmin},${pmax}] hors fourchette=${hors}`);
  console.log(`   raretés`, rar, `montures`, mont);
  console.log(`   cas limites: vide=${vide} enclume(demande)=${enclume} toutEmporter(premier)=${tout} memeRatio(demandes)=${memeRatio.slice(0,8)}${memeRatio.length>8?"...":""} (n=${memeRatio.length}) erreurs=${err.length} ${err.slice(0,5)}`);
  return { objets, rar, mont };
}

const d = gen(2026);
const { objets, rar, mont } = invariants(d, "2026");
const n = objets.length;
for (const [k, p] of [["commun", .6], ["rare", .28], ["epique", .1], ["legendaire", .02]] as const) {
  const sd = Math.sqrt(n * p * (1 - p)); console.log(`   ${k}: ${rar[k]} attendu ${(n*p).toFixed(1)} sd ${sd.toFixed(1)} z=${((rar[k]-n*p)/sd).toFixed(2)}`);
}
for (const [k, p] of [["sac", .3], ["cheval", .35], ["mule", .25], ["boeuf", .1]] as const) {
  const m = 200; const sd = Math.sqrt(m * p * (1 - p)); console.log(`   ${k}: ${mont[k]} attendu ${m*p} sd ${sd.toFixed(1)} z=${((mont[k]-m*p)/sd).toFixed(2)}`);
}
console.log("   4 premières demandes:", d.demandesTransfert.slice(0, 4).map((q: any) => `${q.tour}/${q.monture}/${d.coffres[q.coffre].objets.length}obj/${d.coffres[q.coffre].ville}->${q.villeArrivee}`));
const c1 = d.coffres[1]; console.log("   enclume:", JSON.stringify(c1.objets.at(-1)));
const c2 = d.coffres[2]; console.log("   coffre 2 total poids:", c2.objets.reduce((s: number, o: any) => s + o.poids, 0));
const c3 = d.coffres[3]; console.log("   paire:", JSON.stringify(c3.objets.slice(-2)), "arrivée", d.demandesTransfert[3].villeArrivee);
// tri par ratio? vérifier que les objets ne sont pas triés
let tries = 0; for (const c of d.coffres) { const q = d.demandesTransfert[c.id]; const r = c.objets.map((o: any) => o.valeurs[q.villeArrivee] / o.poids); if (r.length > 2 && r.every((x: number, i: number) => i === 0 || r[i-1] >= x)) tries++; }
console.log("   coffres déjà triés par ratio décroissant:", tries);
// R9 : combien de corrections +1 ?
let corr = 0, tot = 0; for (const o of objets) for (const v of Object.values(o.valeurs) as number[]) { tot++; if (o.rarete === "commun" && v === o.poids + 1) corr++; }
console.log(`   valeurs commun = poids+1 (dont corrections R9): ${corr}/${tot}`);

// reproductibilité
console.log("repro:", JSON.stringify(gen(2026)) === JSON.stringify(gen(2026)), "autre graine diff:", JSON.stringify(gen(2027)) !== JSON.stringify(d));
for (const g of [1, 7, 42, 999, 123456789]) invariants(gen(g), "graine " + g);

// glouton vs exact (DP) sur la petite échelle
function exact(os: any[], ville: string, cap: number) { const t = new Float64Array(cap + 1); for (const o of os) { const v = o.valeurs[ville]; for (let w = cap; w >= o.poids; w--) { const c = t[w - o.poids] + v; if (c > t[w]) t[w] = c; } } return t[cap]; }
function glouton(os: any[], ville: string, cap: number) { const idx = os.map((_: any, i: number) => i).sort((a: number, b: number) => os[b].valeurs[ville] / os[b].poids - os[a].valeurs[ville] / os[a].poids || os[b].poids - os[a].poids); let w = 0, v = 0; for (const i of idx) if (w + os[i].poids <= cap) { w += os[i].poids; v += os[i].valeurs[ville]; } return v; }
const stats: Record<string, number[]> = {}; let sous95 = 0, nonOpt = 0, compte = 0; let pire = 1;
for (const q of d.demandesTransfert) { const os = d.coffres[q.coffre].objets; if (!os.length) continue; const e = exact(os, q.villeArrivee, q.capacite); const g = glouton(os, q.villeArrivee, q.capacite); const r = e === 0 ? 1 : g / e; compte++; if (r < 0.95) sous95++; if (g < e) nonOpt++; pire = Math.min(pire, r); (stats[q.monture] ??= []).push(r); const tot = os.reduce((s: number, o: any) => s + o.poids, 0); if (tot <= q.capacite) (stats["toutRentre"] ??= []).push(1); }
console.log(`glouton/exact: ${compte} coffres non vides, glouton non optimal ${nonOpt}, sous 95 % ${sous95}, pire ${(pire*100).toFixed(2)} %`);
for (const [k, a] of Object.entries(stats)) console.log(`   ${k}: n=${a.length} moyenne ${(a.reduce((s, x) => s + x, 0) / a.length * 100).toFixed(2)} % min ${(Math.min(...a) * 100).toFixed(2)} %`);
EOF
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && node --import tsx "<tmp-session>/scratchpad/relecture-pr20/analyse.ts"
```

Résultat :

```
Exit code 1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

Error: Transform failed with 3 errors:
<tmp-session>/scratchpad/relecture-pr20/analyse.ts:2:22: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture-pr20/analyse.ts:3:27: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture-pr20/analyse.ts:4:10: ERROR: Top-level await is currently not supported with the "cjs" output format
    at failureErrorWithLog (<cours>/nuit-blanche-studio/.claude/worktrees/issue-9/node_modules/esbuild/lib/main.js:1752:15)
    at <cours>/nuit-blanche-studio/.claude/worktrees/issue-9/node_modules/esbuild/lib/main.js:1019:50
    at responseCallbacks.<computed> (<cours>/nuit-blanche-studio/.claude/worktrees/issue-9/node_modules/esbuild/lib/main.js:886:9)
    at handleIncomingPacket (<cours>/nuit-blanche-studio/.claude/worktrees/issue-9/node_modules/esbuild/lib/main.js:941:12)
    at Socket.readFromStdout (<cours>/nuit-blanche-studio/.claude/worktrees/issue-9/node_modules/esbuild/lib/main.js:864:7)
    at Socket.emit (node:events:514:28)
    at addChunk (node:internal/streams/readable:569:12)
    at readableAddChunkPushByteMode (node:internal/streams/readable:520:3)
    at Readable.push (node:internal/streams/readable:400:5)
    at Pipe.onStreamRead (node:internal/stream_base_commons:194:23) {
  name: 'TransformError'
}

Node.js v24.22.1
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture-pr20"; mv "$S/analyse.ts" "$S/analyse.mts" && cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && node --import tsx "$S/analyse.mts"
```

Résultat :

```
[2026] demandes=200 coffres=200 objets=5732 tours=200 [0..398] taille coffres min(non vide)=10 max=50 poids ordinaires [1,350] hors fourchette=1
   raretés { rare: 1584, commun: 3516, epique: 531, legendaire: 101 } montures { mule: 54, sac: 56, boeuf: 28, cheval: 62 }
   cas limites: vide=0 enclume(demande)=1 toutEmporter(premier)=2 memeRatio(demandes)=3,4,5,6,7,8,10,11... (n=156) erreurs=769 ratio Arc p=9 v=8 r=0.889,ratio Épée p=16 v=14 r=0.875,ratio Filet de pêche p=8 v=7 r=0.875,ratio Filet de pêche p=8 v=7 r=0.875,ratio Grimoire p=26 v=29 r=1.115
   commun: 3516 attendu 3439.2 sd 37.1 z=2.07
   rare: 1584 attendu 1605.0 sd 34.0 z=-0.62
   epique: 531 attendu 573.2 sd 22.7 z=-1.86
   legendaire: 101 attendu 114.6 sd 10.6 z=-1.29
   sac: 56 attendu 60 sd 6.5 z=-0.62
   cheval: 62 attendu 70 sd 6.7 z=-1.19
   mule: 54 attendu 50 sd 6.1 z=0.65
   boeuf: 28 attendu 20 sd 4.2 z=1.89
   4 premières demandes: [
  '0/mule/0obj/Brumecale->Anse-aux-Hérons',
  '2/sac/44obj/Anse-aux-Hérons->Brumecale',
  '4/boeuf/10obj/Anse-aux-Hérons->Sablerive',
  '6/sac/28obj/Sablerive->Port-Vasière'
]
   enclume: {"nom":"Enclume de forgeron","poids":600,"rarete":"commun","valeurs":{"Port-Vasière":576,"Sablerive":654,"Brumecale":564,"Hautgrève":558,"Anse-aux-Hérons":546}}
   coffre 2 total poids: 68
   paire: [{"nom":"Potion de l'estuaire","poids":14,"rarete":"rare","valeurs":{"Port-Vasière":45,"Sablerive":39,"Brumecale":45,"Hautgrève":43,"Anse-aux-Hérons":42}},{"nom":"Lot de deux : Potion de l'estuaire","poids":28,"rarete":"rare","valeurs":{"Port-Vasière":90,"Sablerive":78,"Brumecale":90,"Hautgrève":86,"Anse-aux-Hérons":84}}] arrivée Port-Vasière
   coffres déjà triés par ratio décroissant: 0
   valeurs commun = poids+1 (dont corrections R9): 7952/28660
repro: true autre graine diff: true
[graine 1] demandes=200 coffres=200 objets=5832 tours=200 [0..398] taille coffres min(non vide)=10 max=50 poids ordinaires [1,350] hors fourchette=1
   raretés { rare: 1675, commun: 3478, epique: 560, legendaire: 119 } montures { sac: 61, boeuf: 23, cheval: 68, mule: 48 }
   cas limites: vide=0 enclume(demande)=1 toutEmporter(premier)=2 memeRatio(demandes)=1,2,3,6,7,8,9,10... (n=161) erreurs=865 ratio Arc p=9 v=8 r=0.889,ratio Arc p=9 v=8 r=0.889,ratio Épée p=7 v=6 r=0.857,ratio Lingot p=8 v=7 r=0.875,ratio Hache p=9 v=8 r=0.889
[graine 7] demandes=200 coffres=200 objets=5913 tours=200 [0..398] taille coffres min(non vide)=10 max=50 poids ordinaires [1,350] hors fourchette=1
   raretés { commun: 3570, rare: 1651, epique: 582, legendaire: 110 } montures { sac: 61, boeuf: 27, cheval: 58, mule: 54 }
   cas limites: vide=0 enclume(demande)=1 toutEmporter(premier)=2 memeRatio(demandes)=1,2,3,5,6,7,8,9... (n=162) erreurs=874 ratio Hache p=18 v=20 r=1.111,ratio Filet de pêche p=7 v=6 r=0.857,ratio Anneau p=7 v=6 r=0.857,ratio Potion p=18 v=16 r=0.889,ratio Potion p=18 v=16 r=0.889
[graine 42] demandes=200 coffres=200 objets=5909 tours=200 [0..398] taille coffres min(non vide)=10 max=50 poi
[… 1948 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && for c in 46bb8be cd1042b; do git show --stat --format='--- %h %an <%ae> | %cn%n%B' $c; done; grep -n -E "Math\.random|Date|performance|process\.|hrtime|new Set|\.sort\(|console" bench/generateur/brique4.ts; git diff 7199291 HEAD -- bench/generateur/brique4.ts | head -30; git ls-remote origin feat/9-generateur-coffres-transferts; git rev-parse HEAD
```

Résultat :

```
--- 46bb8be Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> | RaptorZ99
test(generateur): coffres et demandes de transfert

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>


 tests/generateur-brique4.test.ts | 592 +++++++++++++++++++++++++++++++++++++++
 1 file changed, 592 insertions(+)
--- cd1042b Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> | RaptorZ99
feat(generateur): coffres et demandes de transfert

Closes #9

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>


 bench/generateur/brique4.ts | 513 +++++++++++++++++++++++++++++++++++++++++++-
 1 file changed, 505 insertions(+), 8 deletions(-)
diff --git a/bench/generateur/brique4.ts b/bench/generateur/brique4.ts
index 8ee8101..4db5a89 100644
--- a/bench/generateur/brique4.ts
+++ b/bench/generateur/brique4.ts
@@ -1,14 +1,511 @@
 // Générateur de la brique 4 : les coffres de banque et les demandes de transfert. Responsable : Maxime Caville.
 //
-// Vide pour l'instant : l'issue #9 l'écrit. Il reçoit son flux d'aléa et
-// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
-// écrit dans data/<échelle>/. Voir GenererBrique4 dans src/contrat.ts.
+// Il reçoit son flux d'aléa (creerAlea(graine, "brique4")) et les volumes de
+// l'échelle, et rend les coffres et les demandes ; bench/generer.ts les écrit
+// dans data/<échelle>/. Il n'écrit aucun fichier, ne lit aucune horloge, et ne
+// résout aucun transfert : il fabrique des données, pas la réponse de la brique.
+//
+// Une demande de transfert = un joueur, son coffre dans une ville, une ville
+// d'arrivée différente, une monture (donc une capacité). Un coffre par demande :
+// la demande numéro i désigne le coffre numéro i.
+//
+// Les cas limites du README sont posés exprès sur les quatre premières demandes
+// (voir CAS_LIMITES plus bas). À la petite échelle (une demande tous les
+// 2 tours) :
+//   - tour 0, coffre 0 : le coffre vide ;
+//   - tour 2, coffre 1 : l'enclume de 60 kg chez un joueur à pied (sac, 50 kg) ;
+//   - tour 4, coffre 2 : l'inventaire (bœuf) qui emporte tout le coffre ;
+//   - tour 6, coffre 3 : deux objets au même ratio valeur / poids.
+
+import {
+  type Alea,
+  CAPACITE_MONTURE,
cd1042b1e6751415f0216704e4075f2d25a07b4a	refs/heads/feat/9-generateur-coffres-transferts
cd1042b1e6751415f0216704e4075f2d25a07b4a
```

### Réponse de l'agent (15:07:58 UTC)

Now the break tests, timing, and the verifier, in parallel.

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture-pr20"; cat > "$S/casser.mts" <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique4 } = await import(`${W}/bench/generateur/brique4.ts`);
const C = await import(`${W}/src/contrat.ts`);
const P = C.VOLUMES.petite;
const a = () => creerAlea(2026, "brique4");
const essai = (nom: string, al: any, v: any) => { try { const d = genererBrique4(al, v); console.log(`OK   ${nom}: ${d.demandesTransfert.length} demandes, ${d.coffres.reduce((s: number, c: any) => s + c.objets.length, 0)} objets`); } catch (e: any) { console.log(`${e.constructor.name.padEnd(10)} ${nom}: ${e.message}`); } };
const avec = (x: any) => ({ ...structuredClone(P), ...x });
essai("aléa null", null, P);
essai("aléa {}", {}, P);
essai("volumes undefined", a(), undefined);
essai("comptes 0", a(), avec({ comptes: 0 }));
essai("comptes -5", a(), avec({ comptes: -5 }));
essai("comptes 1", a(), avec({ comptes: 1 }));
essai("comptes '50000'", a(), avec({ comptes: "50000" }));
essai("comptes Infinity", a(), avec({ comptes: Infinity }));
essai("transferts absent", a(), avec({ transferts: undefined }));
essai("nombre 0", a(), avec({ transferts: { nombre: 0, tousLesTours: 2 } }));
essai("nombre -1", a(), avec({ transferts: { nombre: -1, tousLesTours: 2 } }));
essai("tousLesTours 0", a(), avec({ transferts: { nombre: 1, tousLesTours: 0 } }));
essai("tousLesTours 2.5", a(), avec({ transferts: { nombre: 1, tousLesTours: 2.5 } }));
essai("tousLesTours 200 (2 demandes)", a(), avec({ transferts: { nombre: 1, tousLesTours: 200 } }));
essai("tousLesTours 100 (4 demandes)", a(), avec({ transferts: { nombre: 1, tousLesTours: 100 } }));
essai("tousLesTours 1000", a(), avec({ transferts: { nombre: 4, tousLesTours: 1000 } }));
essai("min 0", a(), avec({ objetsParCoffreMin: 0 }));
essai("min 1", a(), avec({ objetsParCoffreMin: 1 }));
essai("min 2 max 2", a(), avec({ objetsParCoffreMin: 2, objetsParCoffreMax: 2 }));
essai("min 50 max 10", a(), avec({ objetsParCoffreMin: 50, objetsParCoffreMax: 10 }));
essai("max '50'", a(), avec({ objetsParCoffreMax: "50" }));
essai("min 2^53", a(), avec({ objetsParCoffreMin: 2 ** 53, objetsParCoffreMax: 2 ** 53 }));
essai("nombre 2^53-1 (pas lancé: total check)", a(), avec({ transferts: { nombre: 1, tousLesTours: 2 }, objetsParCoffreMin: 49, objetsParCoffreMax: 50 }));
// gel profond
const g = structuredClone(P); Object.freeze(g); Object.freeze(g.transferts); essai("volumes gelés", a(), g);
// linéarité
for (const k of [1, 10, 100]) {
  const v = avec({ transferts: { nombre: k, tousLesTours: 2 } });
  const t0 = process.hrtime.bigint(); const d = genererBrique4(a(), v); const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const n = d.coffres.reduce((s: number, c: any) => s + c.objets.length, 0);
  console.log(`x${k}: ${d.demandesTransfert.length} demandes, ${n} objets, ${ms.toFixed(0)} ms, ${(ms / n * 1e3).toFixed(2)} µs/objet`);
}
{ const v = avec({ transferts: { nombre: 50, tousLesTours: 1 }, objetsParCoffreMin: 200, objetsParCoffreMax: 1000 });
  const t0 = process.hrtime.bigint(); try { const d = genererBrique4(a(), v); const ms = Number(process.hrtime.bigint() - t0) / 1e6; const n = d.coffres.reduce((s: number, c: any) => s + c.objets.length, 0); console.log(`grande (README): ${d.demandesTransfert.length} demandes, ${n} objets, ${ms.toFixed(0)} ms`); } catch (e: any) { console.log("grande:", e.message); } }
EOF
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && node --max-old-space-size=8192 --import tsx "$S/casser.mts" 2>&1 | tail -40
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && npm run verifier 2>&1 | grep -v "^# Subtest\|^\s*$" | grep -E "brique4|generateur-brique4|✖|fail|pass|tests|lines|branch|funcs|error|Error|Checked|Found|all files|ℹ" | head -40; git status --short
```

Résultat :

```
TypeError  aléa null: Générateur brique 4 : l'aléa doit être un objet Alea
TypeError  aléa {}: alea.entier is not a function
TypeError  volumes undefined: Générateur brique 4 : les volumes doivent être un objet
RangeError comptes 0: Générateur brique 4 : comptes doit être un entier d'au moins 1 (reçu 0)
RangeError comptes -5: Générateur brique 4 : comptes doit être un entier d'au moins 1 (reçu -5)
OK   comptes 1: 200 demandes, 5732 objets
TypeError  comptes '50000': Générateur brique 4 : comptes doit être un nombre (reçu string)
RangeError comptes Infinity: Générateur brique 4 : comptes doit être un entier d'au moins 1 (reçu Infinity)
TypeError  transferts absent: Générateur brique 4 : transferts doit être un objet Rythme
RangeError nombre 0: Générateur brique 4 : transferts.nombre doit être un entier d'au moins 1 (reçu 0)
RangeError nombre -1: Générateur brique 4 : transferts.nombre doit être un entier d'au moins 1 (reçu -1)
RangeError tousLesTours 0: Générateur brique 4 : transferts.tousLesTours doit être un entier d'au moins 1 (reçu 0)
RangeError tousLesTours 2.5: Générateur brique 4 : transferts.tousLesTours doit être un entier d'au moins 1 (reçu 2.5)
RangeError tousLesTours 200 (2 demandes): Générateur brique 4 : 2 demande(s) seulement, il en faut au moins 4 pour les cas limites
OK   tousLesTours 100 (4 demandes): 4 demandes, 82 objets
OK   tousLesTours 1000: 4 demandes, 82 objets
RangeError min 0: Générateur brique 4 : objetsParCoffreMin doit être un entier d'au moins 2 (reçu 0)
RangeError min 1: Générateur brique 4 : objetsParCoffreMin doit être un entier d'au moins 2 (reçu 1)
OK   min 2 max 2: 200 demandes, 398 objets
RangeError min 50 max 10: Générateur brique 4 : objetsParCoffreMin (50) dépasse objetsParCoffreMax (10)
TypeError  max '50': Générateur brique 4 : objetsParCoffreMax doit être un nombre (reçu string)
RangeError min 2^53: Générateur brique 4 : objetsParCoffreMin doit être un entier d'au moins 2 (reçu 9007199254740992)
OK   nombre 2^53-1 (pas lancé: total check): 200 demandes, 9845 objets
OK   volumes gelés: 200 demandes, 5732 objets
x1: 200 demandes, 5732 objets, 2 ms, 0.38 µs/objet
x10: 2000 demandes, 59344 objets, 27 ms, 0.46 µs/objet
x100: 20000 demandes, 598258 objets, 307 ms, 0.51 µs/objet
grande (README): 20000 demandes, 12051111 objets, 5378 ms
```

Résultat :

```
Checked 24 files in 31ms. No fixes applied.
> node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts"
  ✔ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (5.813834ms)
  ✔ un aléa qui n'est pas un objet : TypeError (0.411084ms)
  ✔ des volumes qui ne sont pas un objet : TypeError (0.100167ms)
  ✔ un rythme des transferts qui n'est pas un objet : TypeError (0.085292ms)
  ✔ des bornes de coffre ou un rythme hors des valeurs permises : RangeError (0.233042ms)
  ✔ une erreur qui n'est pas une Error s'affiche aussi (0.07925ms)
  ✔ lance les étapes dans l'ordre et rend 0 si toutes passent (1.067084ms)
  ✔ une erreur qui n'est pas une Error s'affiche aussi (0.068958ms)
  ✔ quatre étapes : génération, tests, mesures, CSV (0.198ms)
  ✔ enchaîne génération, tests, mesures et CSV avec la graine 2026 (0.481417ms)
  ✔ des tests rouges arrêtent la commande avant les mesures (0.162084ms)
ℹ tests 102
ℹ suites 27
ℹ pass 102
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 200.867125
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
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture-pr20"; cat > "$S/valeurs.mts" <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique4 } = await import(`${W}/bench/generateur/brique4.ts`);
const C = await import(`${W}/src/contrat.ts`);
const coef: any = { commun: 1, rare: 3, epique: 8, legendaire: 20 };
for (const g of [2026, 1, 7, 42, 999, 123456789]) {
  const d = genererBrique4(creerAlea(g, "brique4"), C.VOLUMES.petite);
  let hors = 0, r9 = 0, communs = 0, communsSup = 0, communsInf = 0, legers = 0, legersSup = 0;
  for (const c of d.coffres) for (const o of c.objets) for (const v of Object.values(o.valeurs) as number[]) {
    const base = o.poids * coef[o.rarete];
    const lo = Math.max(1, Math.round(base * 0.9)), hi = Math.round(base * 1.1);
    const lot = o.nom.startsWith("Lot");
    const ok = lot ? true : (v >= lo && v <= hi) || (v === o.poids + 1 && Math.round(o.poids * 1.1) <= o.poids) || (v === o.poids + 1);
    if (!ok) hors++;
    if (!lot && o.rarete === "commun" && v === o.poids + 1 && v > hi) r9++;
    if (o.rarete === "commun") { communs++; if (v > o.poids) communsSup++; else communsInf++; if (o.poids <= 20) { legers++; if (v > o.poids) legersSup++; } }
  }
  console.log(`graine ${g}: hors fourchette (avec R9) ${hors}; corrections R9 visibles (hors fourchette naturelle) ${r9}; communs valeur>poids ${communsSup}/${communs} (${(100*communsSup/communs).toFixed(1)} %), communs légers (<=20 hg) valeur>poids ${legersSup}/${legers} (${(100*legersSup/legers).toFixed(1)} %)`);
}
EOF
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && node --import tsx "$S/valeurs.mts"
```

Résultat :

```
graine 2026: hors fourchette (avec R9) 0; corrections R9 visibles (hors fourchette naturelle) 1745; communs valeur>poids 11579/17580 (65.9 %), communs légers (<=20 hg) valeur>poids 6999/9035 (77.5 %)
graine 1: hors fourchette (avec R9) 0; corrections R9 visibles (hors fourchette naturelle) 1815; communs valeur>poids 11514/17390 (66.2 %), communs légers (<=20 hg) valeur>poids 7049/9025 (78.1 %)
graine 7: hors fourchette (avec R9) 0; corrections R9 visibles (hors fourchette naturelle) 1625; communs valeur>poids 11633/17850 (65.2 %), communs légers (<=20 hg) valeur>poids 6857/8855 (77.4 %)
graine 42: hors fourchette (avec R9) 0; corrections R9 visibles (hors fourchette naturelle) 1720; communs valeur>poids 11817/17910 (66.0 %), communs légers (<=20 hg) valeur>poids 7168/9170 (78.2 %)
graine 999: hors fourchette (avec R9) 0; corrections R9 visibles (hors fourchette naturelle) 1795; communs valeur>poids 11616/17635 (65.9 %), communs légers (<=20 hg) valeur>poids 6879/8875 (77.5 %)
graine 123456789: hors fourchette (avec R9) 0; corrections R9 visibles (hors fourchette naturelle) 1705; communs valeur>poids 11839/18190 (65.1 %), communs légers (<=20 hg) valeur>poids 6988/8940 (78.2 %)
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture-pr20"; cat > "$S/doublons.mts" <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique4 } = await import(`${W}/bench/generateur/brique4.ts`);
const C = await import(`${W}/src/contrat.ts`);
for (const g of [2026, 1, 7, 42, 999]) {
  const d = genererBrique4(creerAlea(g, "brique4"), C.VOLUMES.petite);
  const j = new Map<number, number>(), jv = new Set<string>(); let dj = 0, djv = 0;
  for (const c of d.coffres) { if (j.has(c.joueur)) dj++; j.set(c.joueur, 1); const k = c.joueur + "|" + c.ville; if (jv.has(k)) djv++; jv.add(k); }
  // ratios identiques hors paire fabriquée (coffre 3)
  console.log(`graine ${g}: joueurs avec 2 coffres ${dj}, même joueur et même ville ${djv}`);
}
const d = genererBrique4(creerAlea(2026, "brique4"), C.VOLUMES.petite);
const sous = d.demandesTransfert.filter((q: any) => q.monture === "sac").length;
console.log("sac:", sous, "coffre 3 monture:", d.demandesTransfert[3].monture);
EOF
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && node --import tsx "$S/doublons.mts"
```

Résultat :

```
graine 2026: joueurs avec 2 coffres 0, même joueur et même ville 0
graine 1: joueurs avec 2 coffres 0, même joueur et même ville 0
graine 7: joueurs avec 2 coffres 0, même joueur et même ville 0
graine 42: joueurs avec 2 coffres 0, même joueur et même ville 0
graine 999: joueurs avec 2 coffres 0, même joueur et même ville 0
sac: 56 coffre 3 monture: sac
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture-pr20/verdict.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Relecture limitée à `bench/generateur/brique4.ts` et `tests/generateur-brique4.test.ts` (commits `46bb8be` puis `cd1042b`). J'ai généré les données moi-même avec des scripts jetables, hors du dépôt, sans partir du rapport de l'auteur.

## Les critères d'acceptation

| Critère | Verdict | Preuve |
| --- | --- | --- |
| 200 demandes, une tous les 2 tours, avec les champs du contrat | OK | graine 2026 : 200 demandes, 200 tours distincts de 0 à 398, champs `tour, joueur, coffre, villeArrivee, monture, capacite`, rien en plus |
| Coffres (identifiant, joueur, ville, objets) ; objets (nom, poids hg, rareté, valeur par ville) | OK | 200 coffres, 5 732 objets, champs exacts, 5 villes sur chaque objet |
| Coffres de 10 à 50 objets | OK | non vides de 10 à 50 ; un seul vide (le cas limite) |
| Objets de 0,1 à 35 kg | OK | poids ordinaires de 1 à 350 hg, entiers ; un seul objet au-delà : l'enclume (600 hg), voulue |
| Raretés 60/28/10/2 | OK | 3 516 / 1 584 / 531 / 101 sur 5 732 ; écarts à l'attendu de +2,07, -0,62, -1,86 et -1,29 écarts types (σ = √(n p (1-p)) : 37,1 / 34,0 / 22,7 / 10,6) |
| Montures 30/35/25/10 | OK | 56 / 62 / 54 / 28 sur 200 ; écarts de -0,62, -1,19, +0,65 et +1,89 σ (σ = 6,5 / 6,7 / 6,1 / 4,2), dont 2 montures imposées par les cas limites (un sac, un bœuf) |
| Capacité égale à celle de la monture | OK | 200 / 200 |
| Ville d'arrivée jamais celle du coffre | OK | 0 cas sur 200, et sur les cinq autres graines (le tirage se fait parmi les quatre autres villes, `brique4.ts:454`) |
| Valeur = poids x coefficient x tirage par ville, jamais égale au poids | OK | 0 valeur égale au poids sur 28 660 (5 732 x 5 villes) ; toutes les valeurs sont entières, au moins 1, et dans [arrondi(0,9 p c), arrondi(1,1 p c)], sauf le +1 de R9 et le lot de deux |
| Les quatre cas limites | OK | demande 0 / coffre 0 : coffre vide ; demande 1 : enclume de 600 hg, sac (500 hg) ; demande 2 : bœuf, 10 objets, 68 hg en tout ; demande 3 : « Potion de l'estuaire » 14 hg / 45 pièces et son lot 28 hg / 90 pièces à Port-Vasière, la ville d'arrivée |
| Même graine, mêmes fichiers ; autre graine, autres fichiers | OK | deux appels donnent le même `JSON.stringify` à l'octet près ; 2027 donne autre chose |
| Aucun algorithme de choix | OK | aucun tri, aucun index, aucun champ en trop ; 0 coffre trié par ratio décroissant |
| Constantes nommées et commentées avec leur source | OK | `VILLES`, `COEFFICIENT_RARETE` (sonde6), `POURCENT_VILLE_MIN/MAX` (sonde6, en pour cent entiers), `TRANCHES_POIDS`, `POIDS_ENCLUME`, `CAS_LIMITES` |
| Tests d'abord | OK | `46bb8be` (test seul) précède `cd1042b` (code seul, `Closes #9`) ; les deux au nom de Maxime Caville, avec la seule ligne `Co-Authored-By` |
| Périmètre | OK | `git diff --stat 7199291..HEAD` : les deux fichiers de l'issue, rien d'autre |
| `npm run verifier` | OK | lint et types passent, 102 tests verts ; `brique4.ts` couvert à 98,8 % des lignes, 95,9 % des branches, 100 % des fonctions |

## Reproductibilité

Tous les tirages passent par l'aléa reçu, dans un ordre fixe. `fabriquerObjet` fait toujours ses deux tirages, même quand il impose la rareté ou le nom. Les villes viennent d'un tableau : l'ordre d'insertion des clés est donc fixe. Le fichier n'utilise ni `Set`, ni tri, ni `Math.random`, ni horloge. Le seul calcul à virgule est `n / 100` sur un entier exact, puis `Math.round` : la division IEEE 754 est arrondie correctement, donc on obtient le même résultat sur toutes les machines.

## Cinq autres graines (1, 7, 42, 999, 123456789)

Les invariants tiennent avec chaque graine : 200 demandes, coffres de 10 à 50 objets, poids de 1 à 350 hg plus l'enclume, aucune valeur égale au poids, aucune ville d'arrivée égale à celle du coffre, capacité juste. Les quatre cas limites sont toujours aux demandes 0, 1, 2 et 3. Aucun joueur n'a deux coffres.

## Essais pour casser

- Aléa `null`, volumes absents, `comptes` en chaîne, `transferts` absent : `TypeError` avec le préfixe « Générateur brique 4 : ».
- `comptes` à 0, -5 ou `Infinity` ; `nombre` à 0 ou -1 ; `tousLesTours` à 0 ou 2,5 ; bornes inversées (50 > 10) ; `objetsParCoffreMin` à 2^53 : `RangeError`, avec la valeur fautive dans le message.
- `tousLesTours` à 200 (2 demandes) : `RangeError`, « il en faut au moins 4 ». À 100 ou 1 000 : 4 demandes, les cas limites sont tous là.
- Des volumes gelés en profondeur : rien n'est modifié.
- Linéarité : x1 donne 5 732 objets en 2 ms ; x10, 59 344 objets en 27 ms ; x100, 598 258 objets en 307 ms. Le coût reste à peu près constant par objet (0,4 à 0,5 µs). Avec les volumes de la grande échelle du README (50 demandes par tour, 200 à 1 000 objets), on obtient 12 millions d'objets en 5,4 s.

Les deux exigences en plus (au moins 2 objets par coffre, au moins 4 demandes) sont raisonnables : sans elles, un cas limite disparaîtrait sans erreur. Elles sont dites dans le code (`OBJETS_PAR_COFFRE_PLANCHER` et le commentaire de `validerArguments`). Elles n'ont aucun effet sur la petite échelle (10 à 50 objets, 200 demandes), ni sur les volumes du README pour la moyenne et la grande.

## Problèmes

### Bloquant

Aucun.

### À améliorer plus tard

1. `brique4.ts:205` : un aléa qui est un objet sans méthodes (`{}`) passe la validation, puis plante avec `TypeError: alea.entier is not a function`, sans le préfixe de la pièce. Il suffirait de vérifier que `alea.entier` est une fonction. Le risque est faible, car l'aléa vient toujours de `creerAlea`.
2. Couverture : les lignes 181-182 (un volume qui n'est pas un nombre) et 229-232 (moins de 4 demandes) ne sont couvertes par aucun test. Il manque deux cas dans « les arguments mal formés ».
3. Les tests des cas « tout emporter » et « même ratio » ne protègent pas les coffres fabriqués exprès. Avec la graine 2026, 123 coffres sur 199 tiennent en entier dans l'inventaire, et 156 coffres ont déjà une paire au même ratio sans rien fabriquer. Si on supprimait `objetsLegers` ou `objetsAvecMemeRatio`, ces deux tests resteraient verts. Le coffre vide et l'enclume, eux, sont bien protégés : le test compte un seul objet de ce genre.
4. `brique4.ts:248` : `tirerPoids` reconstruit le tableau des parts à chaque objet. Une constante suffirait. Le coût est négligeable (0,5 µs par objet).
5. Le +1 de R9 penche toujours vers le haut : 66 % des communs valent plus que leur poids, et 78 % des communs légers (au plus 20 hg). Un commun de 1 hg vaut toujours 2, soit un ratio de 2 partout. Ce choix est conforme et expliqué en commentaire. L'ADR de la brique 4 peut le citer, car ces petits communs passent en tête du tri du glouton.
6. La description de la pull request ne cite pas les deux exigences ajoutées (au moins 2 objets, au moins 4 demandes). Elles ne figurent que dans le code.

## Pour l'équipe : ce que les données disent de la brique 4 (constat, pas un défaut)

J'ai comparé dans un script jetable un glouton par ratio (à ratio égal, le plus lourd d'abord) au résultat exact, obtenu par programmation dynamique, sur les 199 coffres non vides de la graine 2026 :

- Le glouton n'est pas optimal sur 57 transferts. Il passe sous 95 % sur 5 transferts, tous avec le sac seul, et tombe au pire à 71,5 %.
- Sur les coffres, il fait en moyenne 98,0 % de l'exact avec le sac, 99,9 % avec le cheval (96,95 % au pire), et 100 % avec la mule et le bœuf.
- 123 coffres sur 199 tiennent en entier dans l'inventaire : toutes les mules, tous les bœufs et la plupart des chevaux. Un coffre moyen pèse environ 30 x 60 hg, soit 1 800 hg, moins que les 2 000 hg du cheval. À la petite échelle, le problème du sac à dos ne se pose vraiment qu'avec le sac seul, soit 30 % des demandes.

La prédiction de la fiche (« il passera sous les 95 % sur quelques transferts ») est donc confirmée. Mais avec ces données, le glouton respecte le critère de qualité du cahier des charges : 194 transferts sur 199 sont à 95 % ou plus. Les données sont honnêtes, puisque le piège existe. Il est seulement rare, parce que les grosses montures emportent tout. C'est une information pour l'ADR et pour la prédiction de la programmation dynamique (« elle casse à la moyenne à cause des grosses montures »), pas une raison de changer le générateur sans décision de l'équipe.

## Ce que je n'ai pas vérifié

La CI GitHub (`qualite`, `tests`, `securite`) ; l'écriture des fichiers par `bench/generer.ts` et les empreintes `shasum` sur disque, qui relèvent d'un autre ticket (j'ai comparé le JSON en mémoire) ; l'export des conversations dans `conversations-ia/`.

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture-pr20/verdict.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh pr review 20 -R RaptorZ99/nuit-blanche-studio --comment --body-file "<tmp-session>/scratchpad/relecture-pr20/verdict.md" && gh pr view 20 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1] | .state + " " + .submittedAt'; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-9" && git status --short
```

Résultat :

```
COMMENTED 2026-12-02T15:09:42Z
```

### Réponse de l'agent (15:10:06 UTC)

**Verdict : APPROUVÉ, aucun problème bloquant.** Je l'ai publié dans la pull request #20 comme relecture « comment ». La PR #20 est bien celle de la branche `feat/9-generateur-coffres-transferts` (tête `cd1042b`, poussée). Je n'ai modifié aucun fichier suivi et le worktree est propre.

**Mesures (graine 2026, petite échelle, données générées par moi)**
- **Volumes :** 200 demandes sur 200 tours (de 0 à 398) et 200 coffres, soit 5 732 objets. Les coffres non vides ont de 10 à 50 objets, et il y a un seul coffre vide.
- **Poids :** les objets ordinaires pèsent de 1 à 350 hg, en entiers. Un seul objet sort de cette fourchette, l'enclume de 600 hg, qui est voulue.
- **Raretés :** 3 516 / 1 584 / 531 / 101 sur 5 732, pour 60/28/10/2 attendus. L'écart type vaut √(n p (1-p)) : 37,1 / 34,0 / 22,7 / 10,6. Les écarts sont de +2,07, -0,62, -1,86 et -1,29 écarts types, donc compatibles avec le hasard.
- **Montures :** 56 / 62 / 54 / 28 sur 200, pour 30/35/25/10 attendus. Écarts types de 6,5 / 6,7 / 6,1 / 4,2, écarts de -0,62, -1,19, +0,65 et +1,89 écarts types. Deux montures sont imposées par les cas limites (un sac, un bœuf).
- **Valeurs :** aucune valeur égale au poids, sur les 28 660 valeurs (5 villes par objet). Toutes sont entières, au moins 1, et dans la fourchette poids x coefficient x 0,9 à 1,1 (sauf le +1 de R9 et le lot de deux).
- **Demandes :** la capacité est toujours celle de la monture, et la ville d'arrivée n'est jamais celle du coffre.
- **Cas limites, aux demandes 0 à 3 :** demande 0, coffre vide ; demande 1, enclume de 600 hg avec un sac (500 hg) ; demande 2, bœuf, 10 objets, 68 hg en tout ; demande 3, une potion de 14 hg à 45 pièces et son « lot de deux » de 28 hg à 90 pièces dans la ville d'arrivée.
- **Cinq autres graines (1, 7, 42, 999, 123456789) :** les invariants tiennent et les quatre cas limites sont toujours aux mêmes demandes.
- **Reproductibilité :** deux appels donnent le même JSON à l'octet près. Il n'y a ni `Set`, ni tri, ni `Math.random`, ni horloge. Le seul calcul à virgule est `entier / 100` suivi d'un arrondi, ce qui donne le même résultat sur toutes les machines.
- **Pas de réponse glissée dans les données :** aucun champ en trop, aucun coffre trié par ratio.
- **Entrées mal formées :** toutes donnent une `TypeError` ou une `RangeError` avec la valeur fautive, sauf `{}` (voir le point 1 plus bas). Un rythme à 0 n'entraîne pas de boucle infinie.
- **Linéarité :** à 1, 10 et 100 fois le volume, il faut 2 ms, 27 ms et 307 ms, soit environ 0,5 µs par objet. Les volumes de la grande échelle du README donnent 12 millions d'objets en 5,4 s.
- **Les deux exigences ajoutées par l'auteur** (au moins 2 objets par coffre, au moins 4 demandes) : elles sont raisonnables et expliquées dans le code, sans effet sur les volumes du README.
- **Processus :** le commit de test `46bb8be` précède celui du code `cd1042b`. Les deux sont au nom de Maxime Caville et ne portent que la ligne `Co-Authored-By`. Seuls les deux fichiers de l'issue changent.
- **`npm run verifier` passe :** 102 tests verts. `brique4.ts` est couvert à 98,8 % des lignes, 95,9 % des branches et 100 % des fonctions.

**À améliorer plus tard**
1. `bench/generateur/brique4.ts:205` : un aléa `{}` passe la validation, puis plante avec `alea.entier is not a function`, sans le préfixe « Générateur brique 4 : ».
2. Aucun test ne couvre les lignes 181-182 (un volume qui n'est pas un nombre) ni 229-232 (moins de 4 demandes).
3. Les tests « tout emporter » et « même ratio » ne protègent pas les coffres fabriqués exprès : 123 coffres sur 199 tiennent déjà en entier dans l'inventaire, et 156 ont déjà une paire au même ratio. Supprimer le code de ces deux cas laisserait les tests verts. Le coffre vide et l'enclume, eux, sont bien protégés.
4. `bench/generateur/brique4.ts:248` : le tableau des parts est reconstruit à chaque objet. Une constante suffirait ; le coût est négligeable.
5. Le +1 de R9 penche toujours vers le haut : 66 % des communs valent plus que leur poids (78 % des communs légers), et un commun de 1 hg vaut toujours 2. C'est conforme et expliqué ; l'ADR peut le citer.
6. La description de la PR ne mentionne pas les deux exigences ajoutées.

**Pour l'équipe (un constat, pas un défaut du générateur)**

J'ai comparé dans un script jetable un glouton par ratio au résultat exact, sur les 199 coffres non vides :
- le glouton n'est pas optimal sur 57 transferts ;
- il passe sous 95 % sur 5 transferts seulement, tous avec le sac seul, et tombe au pire à 71,5 % ;
- avec la mule et le bœuf, il fait 100 %.

Le piège prédit par la fiche existe donc, mais il est rare : le glouton respecte le critère « 95 transferts sur 100 » (194 sur 199). À la petite échelle, le problème du sac à dos ne se pose vraiment qu'avec le sac seul (30 % des demandes), car un coffre moyen pèse environ 1 800 hg, moins que les 2 000 hg du cheval. C'est utile pour l'ADR de la brique 4 et pour la prédiction sur la programmation dynamique.

**Non vérifié :** la CI GitHub ; les fichiers sur disque et `shasum` via `bench/generer.ts`, qui relèvent d'un autre ticket (j'ai comparé le JSON en mémoire) ; l'export des conversations.

Le verdict publié et les scripts d'essai sont dans `<tmp-session>/scratchpad/relecture-pr20/` (verdict dans `verdict.md`).

Ligne proposée pour `JOURNAL_IA.md` : « Relecture PR #20 (générateur brique 4) par un agent : demandé une vérification indépendante des données ; gardé APPROUVÉ, sans bloquant ; trouvé que le glouton ne passe sous 95 % que sur 5 transferts sur 199, tous avec le sac, car les grosses montures emportent tout le coffre ; à améliorer : deux cas limites que les tests ne protègent pas, et un aléa `{}` non validé. »
