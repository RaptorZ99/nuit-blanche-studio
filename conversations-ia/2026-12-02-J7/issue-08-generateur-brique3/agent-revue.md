# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : high
- Issue : #8 - Générateur, petite échelle : carte et demandes de chemin
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:08:11 UTC)

Tu es l'**agent relecteur** de la pull request #21 (issue #8, le générateur de données de la brique 3 : la carte et les demandes de chemin) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion. Le temps est compté : vise 7 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur que l'auteur a reçues (règles, prototypes, paramètres de la brique 3) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où regarder

Worktree de la branche `feat/8-generateur-carte-chemins` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt. Vérifie d'abord avec `gh pr view 21 -R RaptorZ99/nuit-blanche-studio` que la pull request #21 est bien celle de cette branche ; sinon cherche-la avec `gh pr list -R RaptorZ99/nuit-blanche-studio`.

La branche part de celle du contrat (issue #2, pas encore fusionnée) : **tu ne relis que `bench/generateur/brique3.ts` et `tests/generateur-brique3.test.ts`** (commits `f5510d2` et `1645401`).

## Ce que tu fais

1. `gh issue view 8 -R RaptorZ99/nuit-blanche-studio` (critères), `CAHIER_DES_CHARGES.md` (« Les mots d'abord » : la carte, le coût d'un pas ; « Les volumes » ; « Les données »), `README.md` (« Les données », « Les cas limites »), `JOURNAL_IA.md` (l'erreur déjà trouvée sur la part de cases infranchissables), la partie brique 3 et générateur de `src/contrat.ts`.
2. **Génère la carte toi-même** (un petit script jetable qui appelle `genererBrique3(creerAlea(2026, "brique3"), VOLUMES.petite)`) et mesure, sans te fier au rapport de l'auteur : dimensions ; part de chaque terrain ; part de cases infranchissables (le README dit « environ un tiers ») ; les marais sont-ils au bord de l'eau ; les terrains forment-ils des régions ; affiche un coin de la carte et dis si elle ressemble à une carte. Retrouve les îles (un remplissage de proche en proche, écrit par toi), le motif du détour (calcule à la main le coût de la ligne droite et du détour), et les trois cas limites dans les demandes. Pour toutes les demandes : cases franchissables, distance de Manhattan strictement inférieure à 30, 20 par tour, tours de 0 à 399. Combien de demandes sont inatteignables en tout (remplissage de proche en proche depuis le monstre) ? C'est une information utile à l'équipe.
3. Génère avec cinq autres graines, et avec une carte de 512 x 512 si le contrat permet de passer d'autres volumes : les parts tiennent-elles, les cas limites sont-ils toujours là, une île ou le motif peuvent-ils tomber sur un bord, se recouvrir, ou être effacés l'un par l'autre ? Le tirage d'un couple peut-il échouer (carte presque toute infranchissable) et que se passe-t-il alors ?
4. **Reproductibilité** : deux appels, même JSON à l'octet près ; le calcul du bruit est-il vraiment en entiers et sans fonction qui dépende de la plate-forme ; les produits restent-ils sous 2^53 à la grande échelle (2 048 x 2 048) ; le tri est-il départagé de façon déterministe ; l'ordre des tirages ne dépend-il que de l'aléa reçu ?
5. **Le générateur ne contient-il que des données ?** Aucun calcul de chemin, aucun parcours de la carte pour savoir ce qui est atteignable, aucune réponse glissée dans les données.
6. **Cherche à le casser** : dimensions à 0, négatives, à virgule, énormes, carte non carrée (128 x 16) ; rythme à 0 ; aléa `null`. L'auteur a ajouté deux exigences que le cadrage ne fixe pas (carte d'au moins 16 x 16, au moins 3 demandes) : sont-elles raisonnables, bien signalées, sans effet sur la petite échelle ? Le temps de génération à la grande échelle reste-t-il raisonnable ?
7. Les critères d'acceptation un par un, les constantes nommées et commentées avec leur source, les commentaires pédagogiques (le bruit, l'interpolation, les quantiles : un étudiant doit pouvoir les expliquer), l'ordre des commits, l'auteur (Alexandre Duro), le périmètre des fichiers, `npm run verifier`.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && gh pr view 21 -R RaptorZ99/nuit-blanche-studio && gh issue view 8 -R RaptorZ99/nuit-blanche-studio && git log --format='%h %an <%ae> %s' -8 && git status --short
```

Résultat :

```
title:	feat(generateur): carte et demandes de chemin
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	
assignees:	
reviewers:	
projects:	
milestone:	
number:	21
url:	https://github.com/RaptorZ99/nuit-blanche-studio/pull/21
additions:	3899
deletions:	1
auto-merge:	disabled
--
## Description

Le générateur de la brique 3 à la petite échelle : une carte de 128 x 128 cases et 8 000 demandes de chemin (20 par tour).

- La carte vient d'un bruit de valeur à deux niveaux (comme le prototype du 29 novembre), calculé en entiers, puis coupé aux quantiles : les parts de terrain sont exactes à toutes les échelles. Avec la graine 2026 : 32,99 % de cases infranchissables (eau 20 %, montagne 13 %), 8 % de marais au bord de l'eau. Le prototype, avec des seuils fixes, ne donnait que 22 % à cette taille.
- Trois îles et un motif de détour sont posés exprès, à des endroits connus.
- Le joueur est à moins de 30 pas de son monstre (distance de Manhattan), comme le dit le README ; le prototype tirait dans un carré, jusqu'à 60 pas.
- Les trois cas limites du README sont les trois premières demandes : joueur sur une île inatteignable, monstre déjà sur la case du joueur, chemin le plus court en cases qui n'est pas le moins coûteux (25 contre 6).
- Même graine, même JSON à l'octet près. Aucun calcul de chemin dans le générateur.

Le test est venu d'abord (`f5510d2`, rouge sur « Générateur brique 3 : à implémenter (issue #8) »), le code ensuite (`1645401`). Commits au nom d'Alexandre Duro.

La branche part de celle du contrat (issue #2) : tant que celle-ci n'est pas fusionnée, ses commits apparaissent aussi dans cette pull request. Seuls `bench/generateur/brique3.ts` et `tests/generateur-brique3.test.ts` sont à relire ici.

Closes #8

## Définition de fini

- [x] critères d'acceptation remplis
- [x] tests écrits avant le code (un commit `test:` précède le commit de code) et verts
- [x] chaque fonction porte son commentaire pédagogique
- [x] entrées validées, erreurs explicites
- [ ] CI verte : `qualite`, `tests`, `securite`
- [ ] conversations des agents exportées dans `conversations-ia/`
- [x] documentation à jour
- [x] RACI renseigné (issue #8)
- [ ] relecture par un agent différent de l'auteur, verdict écrit dans la pull request

🤖 Generated with [Claude Code](https://claude.com/claude-code)

title:	Générateur, petite échelle : carte et demandes de chemin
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
number:	8
--
## Contexte

Ticket du sprint 1 (`FICHE_DE_CADRAGE.md` §5) : « Le générateur, échelle petite : la carte et les demandes de chemin », fini quand « deux lancements donnent la même empreinte `shasum` ». J7 (critère 2 de ce soir) : « Le générateur produit la petite échelle, avec sa graine. »

## Objectif

Les données de la brique 3 à la petite échelle : la carte et les demandes de chemin.

## Cr
[… 3407 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && cat -n bench/generateur/brique3.ts
```

Résultat :

```
     1	// Générateur de la brique 3 : la carte et les demandes de chemin. Responsable : Alexandre Duro.
     2	//
     3	// Il reçoit son flux d'aléa (creerAlea(graine, "brique3")) et les volumes de
     4	// l'échelle, et rend la carte et les demandes ; bench/generer.ts les écrit dans
     5	// data/<échelle>/. Voir GenererBrique3 dans src/contrat.ts.
     6	//
     7	// Les étapes, dans l'ordre où les tirages sont faits :
     8	// 1. un relief : un bruit de valeur à deux niveaux (grandes régions + détails) ;
     9	// 2. les terrains : on coupe le relief aux quantiles, du plus bas au plus haut :
    10	//    eau, marais, plaine, forêt, colline, montagne ;
    11	// 3. les îles : de petits carrés de plaine entourés d'un anneau d'eau, posés à
    12	//    des endroits connus (aucun tirage) ;
    13	// 4. le motif du détour : une ligne droite de marais doublée d'un détour de
    14	//    plaine, à un endroit connu (aucun tirage) ;
    15	// 5. les demandes : d'abord les trois cas limites, puis les demandes ordinaires.
    16	//
    17	// Le générateur ne calcule aucun chemin : il sait où sont ses îles et son
    18	// motif parce qu'il les a posés lui-même.
    19	
    20	import type {
    21	  Alea,
    22	  Carte,
    23	  DemandeChemin,
    24	  DonneesBrique3,
    25	  GenererBrique3,
    26	  LettreTerrain,
    27	  Volumes,
    28	} from "../../src/contrat.ts";
    29	import { COUT_ENTREE, LETTRE_TERRAIN, NOMBRE_TOURS } from "../../src/contrat.ts";
    30	
    31	// =============================================================================
    32	// Les paramètres (le cadrage ne les fixe pas tous : d'où vient chacun)
    33	// =============================================================================
    34	
    35	/**
    36	 * Les terrains, du plus bas au plus haut du relief, et leur part de la carte
    37	 * en pourcentage (la somme fait 100).
    38	 *
    39	 * D'où viennent les parts : le README dit « environ un tiers de cases
    40	 * infranchissables » ; eau (20) + montagne (13) = 33 %. Le marais est la bande
    41	 * juste au-dessus de l'eau, donc « au bord de l'eau » ; 8 % le garde fin (sur le
    42	 * bruit du prototype, une bande de 8 % reste à 2 pas de l'eau dans 71 à 81 % des
    43	 * cas). Plaine, forêt et colline se partagent le reste, la plaine en premier :
    44	 * c'est le terrain le plus courant d'une carte de jeu. Ces parts sont un choix
    45	 * de l'équipe, pas du cahier des charges.
    46	 */
    47	const BANDES: readonly { lettre: LettreTerrain; pourcent: number }[] = [
    48	  { lettre: LETTRE_TERRAIN.eau, pourcent: 20 },
    49	  { lettre: LETTRE_TERRAIN.marais, pourcent: 8 },
    50	  { lettre: LETTRE_TERRAIN.plaine, pourcent: 27 },
    51	  { lettre: LETTRE_TERRAIN.foret, pourcent: 20 },
    52	  { lettre: LETTRE_TERRAIN.colline, pourcent: 12 },
    53	  { lettre: LETTRE_TERRAIN.montagne, pourcent: 13 },
    54	];
    55	
    56	/** Échelle du bruit des grandes régions, en cases (prototype sonde3-
[… 26155 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git show --stat --format='%h %an %s%n%b' f5510d2 1645401 && grep -n -i -A3 "brique 3\|Brique3\|Carte\|Demande\|VOLUMES\|Terrain\|COUT\|franchiss\|genererBrique" src/contrat.ts | head -250
```

Résultat :

```
f5510d2 Alexandre Duro test(generateur): carte et demandes de chemin
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>


 tests/generateur-brique3.test.ts | 547 +++++++++++++++++++++++++++++++++++++++
 1 file changed, 547 insertions(+)
1645401 Alexandre Duro feat(generateur): carte et demandes de chemin
Relief en bruit de valeur à deux niveaux (entiers), coupe aux quantiles
(33 % d'eau et de montagne), trois îles et le motif du détour posés à des
endroits connus, 20 demandes par tour dont les trois cas limites au tour 0.

Closes #8

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>


 bench/generateur/brique3.ts | 581 +++++++++++++++++++++++++++++++++++++++++++-
 1 file changed, 575 insertions(+), 6 deletions(-)
21://   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
22-//   armer une minuterie déjà en cours). Le message est en français et commence
23-//   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24-//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
--
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53- * entre villes (brique 4).
54- */
55-export interface ParBrique {
--
78:// Les échelles et leurs volumes
79-// =============================================================================
80-
81-/** Les trois échelles du cahier des charges. */
--
88: * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
89- *
90- * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
91- * 5 tours » donnerait 0,2, un nombre à virgule ; avec { nombre: 1, tousLesTours: 5 }
--
95:  /** Combien de demandes à chaque fois, entier d'au moins 1. */
96-  nombre: number;
97-  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
98-  tousLesTours: number;
--
102: * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
103- * Les générateurs les reçoivent en paramètre : aucun volume n'est écrit en dur
104- * dans leur code, si bien que la même fonction sert aux trois échelles.
105- */
106:export interface Volumes {
107-  /** Joueurs connectés en même temps : le nombre que le client veut connaître. */
108-  joueursConnectes: number;
109-  /** Comptes inscrits (brique 1). */
--
115:  /** Largeur de la carte, en cases (brique 3). */
116:  largeurCarte: number;
117:  /** Hauteur de la carte, en cases (brique 3). */
118:  hauteurCarte: number;
119:  /** Rythme des demandes de chemin (brique 3). */
120-  chemins: Rythme;
121:  /** Rythme des demandes de transfert (brique 4). */
122-  transferts: Rythme;
123-  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124-  objetsParCoffreMin: number;
--
130: * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
131- * la grande sont un ticket du sprint 2 ; tant qu'elles manquent ici, la
132- * commande unique les refuse (« prévues au sprint 2 »).
133- */
134:export const VOLUMES:
[… 7448 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && sed -n 1,140p tests/generateur-brique3.test.ts; grep -n "test(\|it(\|describe(" tests/generateur-brique3.test.ts; grep -n -i "infranchiss\|tiers\|île\|marais\|30 cases\|inatteignable" README.md CAHIER_DES_CHARGES.md JOURNAL_IA.md | head -40; cat bench/generateur/alea.ts | head -80
```

Résultat :

```
// Tests du générateur de la brique 3 : la carte et les demandes de chemin (issue #8).
//
// Ce qu'on protège : des données qui ressemblent à ce que le cadrage décrit
// (README, « Les données » et « Les cas limites »), et qui sont les mêmes à
// chaque lancement. Une carte trop facile fausse toutes les mesures de la
// brique 3 : c'est l'erreur déjà notée dans JOURNAL_IA.md (une première carte
// de prototype à 1 à 4 % de cases infranchissables, puis 22 % dans le
// prototype du 29 novembre, au lieu d'environ un tiers).
//
// Le générateur est appelé une seule fois avec creerAlea(2026, "brique3") et
// les volumes de la petite échelle ; chaque test relit ce même résultat. Les
// vérifications n'utilisent aucun algorithme de plus court chemin : seulement
// des comptages, un remplissage de proche en proche (pour savoir quelles cases
// se touchent) et des trajets écrits à la main.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique3 } from "../bench/generateur/brique3.ts";
import {
  type Alea,
  type Carte,
  COUT_ENTREE,
  type DonneesBrique3,
  LETTRE_TERRAIN,
  type LettreTerrain,
  NOMBRE_TOURS,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

/** La graine du projet (CLAUDE.md). */
const GRAINE = 2026;

/** Les volumes de la petite échelle : 128 x 128 cases, 20 demandes par tour. */
const PETITE = VOLUMES.petite as Volumes;

/** Copie des volumes prise avant tout appel, pour vérifier qu'ils ne sont pas modifiés. */
const PETITE_AVANT = structuredClone(PETITE);

/** Distance de Manhattan maximale, exclue : « le joueur est à moins de 30 cases ». */
const DISTANCE_MAX_EXCLUE = 30;

let resultat: DonneesBrique3 | undefined;

/**
 * Rend les données de la graine 2026, en n'appelant le générateur qu'une fois.
 *
 * Pourquoi un appel paresseux plutôt qu'un appel en tête de fichier : tant que
 * le module est vide, chaque test échoue alors sur « à implémenter », un par un,
 * au lieu d'un seul plantage au chargement du fichier.
 */
function donnees(): DonneesBrique3 {
  if (resultat === undefined) resultat = genererBrique3(creerAlea(GRAINE, "brique3"), PETITE);
  return resultat;
}

/** Le terrain de la case (x, y) ; on suppose la case dans la carte. */
function terrain(carte: Carte, x: number, y: number): LettreTerrain {
  return (carte.lignes[y] as string)[x] as LettreTerrain;
}

/** Le terrain de la case d'indice donné (indice = y * largeur + x, contrat). */
function terrainDeCase(carte: Carte, indice: number): LettreTerrain {
  return terrain(carte, indice % carte.largeur, Math.floor(indice / carte.largeur));
}

/** Vrai si le terrain se traverse (coût non nul dans COUT_ENTREE). */
function franchissable(lettre: LettreTerrain): boolean {
  return COUT_ENTREE[lettre] !== null;
}

/** Les indices des voisines d'une case (haut, bas, gauche, droite), sans sortir de la carte. */
function voisines(carte: Carte, indice: number): num
[… 9853 caractères coupés à l'export]
```

### Outil : Bash

```bash
mkdir -p "<tmp-session>/scratchpad/relecture21"; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && ls node_modules/.bin/tsx && grep -n "entier\b\|entier(" bench/generateur/alea.ts | head; sed -n 80,160p bench/generateur/alea.ts | grep -n "entier" 
```

Résultat :

```
node_modules/.bin/tsx
44: * @param graine entier de 0 à 2^32 - 1, déjà vérifié
46: * @returns un entier de 0 à 2^32 - 1
58: * Vérifie qu'un argument est un entier et lève l'erreur du contrat sinon.
62: * @throws TypeError si ce n'est pas un nombre, RangeError s'il n'est pas entier
66:  if (!Number.isSafeInteger(valeur)) throw new RangeError(`Aléa : ${nom} doit être un entier`);
86: * @param graine entier de 0 à 4 294 967 295 (2^32 - 1) ; le projet utilise GRAINE, 2026
90: * RangeError si la graine n'est pas un entier de 0 à 2^32 - 1 ou si le flux est vide
96:    throw new RangeError("Aléa : la graine doit être un entier de 0 à 4294967295");
112:   * @returns un réel dans [0, 1) : l'entier de 32 bits obtenu, divisé par 2^32
124:   * Un entier de min à max, bornes comprises, chaque valeur avec la même chance.
7: * @param graine entier de 0 à 4 294 967 295 (2^32 - 1) ; le projet utilise GRAINE, 2026
11: * RangeError si la graine n'est pas un entier de 0 à 2^32 - 1 ou si le flux est vide
17:    throw new RangeError("Aléa : la graine doit être un entier de 0 à 4294967295");
33:   * @returns un réel dans [0, 1) : l'entier de 32 bits obtenu, divisé par 2^32
45:   * Un entier de min à max, bornes comprises, chaque valeur avec la même chance.
55:  function entier(min: number, max: number): number {
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture21/mesure.ts`

```
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique3 } = await import(`${W}/bench/generateur/brique3.ts`);
const { VOLUMES, COUT_ENTREE } = await import(`${W}/src/contrat.ts`);

type C = { largeur: number; hauteur: number; lignes: string[] };
const P = VOLUMES.petite;

function analyse(graine: number, vol: any, verbose: boolean) {
  const t0 = performance.now();
  const d = genererBrique3(creerAlea(graine, "brique3"), vol);
  const ms = performance.now() - t0;
  const c: C = d.carte;
  const L = c.largeur, H = c.hauteur, N = L * H;
  const t = c.lignes.join("");
  const ok = (i: number) => COUT_ENTREE[t[i]] !== null;
  const cnt: Record<string, number> = {};
  for (const ch of t) cnt[ch] = (cnt[ch] ?? 0) + 1;
  const parts = Object.fromEntries(Object.entries(cnt).map(([k, v]) => [k, +(100 * v / N).toFixed(2)]));
  const infr = 100 * ((cnt.E ?? 0) + (cnt.R ?? 0)) / N;
  const vois = (i: number) => { const x = i % L, y = (i / L) | 0, r: number[] = []; if (y > 0) r.push(i - L); if (y < H - 1) r.push(i + L); if (x > 0) r.push(i - 1); if (x < L - 1) r.push(i + 1); return r; };
  // marais : distance (BFS sur la grille, tous terrains) à l'eau la plus proche
  const dE = new Int32Array(N).fill(-1); const q: number[] = [];
  for (let i = 0; i < N; i++) if (t[i] === "E") { dE[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) for (const v of vois(q[h])) if (dE[v] === -1) { dE[v] = dE[q[h]] + 1; q.push(v); }
  const md: Record<number, number> = {}; let nm = 0;
  for (let i = 0; i < N; i++) if (t[i] === "M") { nm++; const k = Math.min(dE[i], 6); md[k] = (md[k] ?? 0) + 1; }
  // régions : part de voisins de même terrain
  let same = 0, pairs = 0;
  for (let i = 0; i < N; i++) for (const v of vois(i)) if (v > i) { pairs++; if (t[v] === t[i]) same++; }
  // composantes franchissables
  const g = new Int32Array(N).fill(-1); let ng = 0; const taille: number[] = [];
  for (let s = 0; s < N; s++) { if (g[s] !== -1 || !ok(s)) continue; const pile = [s]; g[s] = ng; let n = 1;
    while (pile.length) { const u = pile.pop()!; for (const v of vois(u)) if (g[v] === -1 && ok(v)) { g[v] = ng; n++; pile.push(v); } }
    taille.push(n); ng++; }
  const plusGrand = Math.max(...taille);
  // îles : composantes sans bord dont tous les voisins hors groupe sont de l'eau
  const ileOK = new Array(ng).fill(true);
  for (let i = 0; i < N; i++) { if (g[i] < 0) continue; const x = i % L, y = (i / L) | 0;
    if (x === 0 || y === 0 || x === L - 1 || y === H - 1) ileOK[g[i]] = false;
    for (const v of vois(i)) if (g[v] !== g[i] && t[v] !== "E") ileOK[g[i]] = false; }
  const iles = ileOK.map((b, k) => b ? taille[k] : 0).filter((x) => x > 0);
  // demandes
  const D = d.demandesChemin; let bad = 0, inatt = 0, meme = 0, maxMan = 0; const parTour = new Map<number, number>();
  let trie = true;
  for (let k = 0; k < D.length; k++) { const r = D[k];
    if (k && D[k - 1].tour > r.tour) trie = false;
    parTour.set(r.tour, (parTour.get(r.tour) ?? 0) + 1);
    const m = Math.abs(r.caseMonstre % L - r.caseJoueur % L) + Math.abs(((r.caseMonstre / L) | 0) - ((r.caseJoueur / L) | 0));
    maxMan = Math.max(maxMan, m);
    if (!ok(r.caseMonstre) || !ok(r.caseJoueur) || m >= 30 || !Number.isInteger(r.tour) || r.tour < 0 || r.tour > 399) bad++;
    if (r.caseMonstre === r.caseJoueur) meme++;
    else if (g[r.caseMonstre] !== g[r.caseJoueur]) inatt++; }
  const tours = [...parTour.values()];
  const res = { graine, L, H, ms: +ms.toFixed(0), parts, infr: +infr.toFixed(2), maraisDistEau: md, nm, voisinsMemeTerrain: +(100 * same / pairs).toFixed(1),
    composantes: ng, plusGrandeComp: +(100 * plusGrand / N).toFixed(1), iles, nDem: D.length, trie, tours: parTour.size, minParTour: Math.min(...tours), maxParTour: Math.max(...tours),
    bad, maxMan, memeCase: meme, inatteignables: inatt, cas: D.slice(0, 3) };
  console.log(JSON.stringify(res));
  if (verbose) {
    for (let y = 0; y < 40; y++) console.log(c.lignes[y].slice(0, 80));
    const show = (centre: number, r: number) => { const cx = centre % L, cy = (centre / L) | 0; for (let y = cy - r; y <= cy + r; y++) console.log(c.lignes[y].slice(cx - r, cx + r + 1)); };
    console.log("île 1 autour du joueur", D[0].caseJoueur); show(D[0].caseJoueur, 4);
    console.log("motif autour de a", D[2].caseMonstre, "b", D[2].caseJoueur); show(D[2].caseMonstre + 2, 4);
    const a = D[2].caseMonstre, b = D[2].caseJoueur; let ligne = 0; for (let i = a + 1; i <= b; i++) ligne += COUT_ENTREE[t[i]];
    let det = COUT_ENTREE[t[a - L]]; for (let i = a - L + 1; i <= b - L; i++) det += COUT_ENTREE[t[i]]; det += COUT_ENTREE[t[b]];
    console.log("ligne droite", b - a, "pas coût", ligne, "| détour", b - a + 2, "pas coût", det);
  }
  return d;
}

const arg = process.argv[2] ?? "petite";
if (arg === "petite") {
  const d1 = analyse(2026, P, true);
  const d2 = genererBrique3(creerAlea(2026, "brique3"), P);
  console.log("octet près:", JSON.stringify(d1) === JSON.stringify(d2));
} else if (arg === "graines") {
  for (const s of [1, 7, 42, 999, 123456, 4294967295]) analyse(s, P, false);
} else if (arg === "taille") {
  const [l, h] = process.argv.slice(3).map(Number);
  analyse(2026, { ...P, largeurCarte: l, hauteurCarte: h }, false);
}

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture21/mesure.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture21"; T="<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/.bin/tsx"; cd "$S" && "$T" mesure.ts petite && "$T" mesure.ts graines
```

Résultat :

```
Exit code 1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

Error: Transform failed with 3 errors:
<tmp-session>/scratchpad/relecture21/mesure.ts:2:22: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture21/mesure.ts:3:27: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture21/mesure.ts:4:33: ERROR: Top-level await is currently not supported with the "cjs" output format
    at failureErrorWithLog (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/esbuild/lib/main.js:1752:15)
    at <cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/esbuild/lib/main.js:1019:50
    at responseCallbacks.<computed> (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/esbuild/lib/main.js:886:9)
    at handleIncomingPacket (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/esbuild/lib/main.js:941:12)
    at Socket.readFromStdout (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/esbuild/lib/main.js:864:7)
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
S="<tmp-session>/scratchpad/relecture21"; T="<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/.bin/tsx"; cd "$S" && mv mesure.ts mesure.mts && "$T" mesure.mts petite && "$T" mesure.mts graines
```

Résultat :

```
{"graine":2026,"L":128,"H":128,"ms":9,"parts":{"F":19.95,"P":27.06,"C":11.99,"R":13,"M":8.01,"E":19.99},"infr":32.99,"maraisDistEau":{"1":654,"2":403,"3":124,"4":39,"5":16,"6":76},"nm":1312,"voisinsMemeTerrain":86.4,"composantes":4,"plusGrandeComp":66.8,"iles":[9,9,9],"nDem":8000,"trie":true,"tours":400,"minParTour":20,"maxParTour":20,"bad":0,"maxMan":29,"memeCase":1,"inatteignables":37,"cas":[{"tour":0,"monstre":0,"caseMonstre":2959,"caseJoueur":4128},{"tour":0,"monstre":1,"caseMonstre":10552,"caseJoueur":10552},{"tour":0,"monstre":2,"caseMonstre":12382,"caseJoueur":12386}]}
FFFFPPPPPPPFFFFFCFFFFPPPPPPPPFFFFFFFFFFFFFCCRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCCCCFF
FFFFPPPPPPPFFFFFFFFFPPPPPPPPPPFFFFFFFFFFFFFCCRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCCFFF
FFFFPPPPPPPPFFFFFFFFPPPPMPPPPPFFFFFFFFFFFFFFCCRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCCFFF
FFFFFPPPPPPPFFFFFFFPPPPPMPPPPPFFFFFFFFFPPFFFFCCRRRRRRRRCCRRRRRRRRRRRRRRRRRCCFFFF
FFFFFPPPPPPPFFFFFFFPPPPMMMPPPPFFFFFFFFPPPPFFFFCCCCCCCCCCCCCRRRRRRRRRRRRRRRCCFFFP
FFFFFPPPPPPPFFFFFFPPPPPMEMPPPPFFFFFFFPPPPPPFFFFFCCCCCCCCCCCCRRRRRRRRRRRRRRCCFFFP
FFFFFPPPPPPPPFFFFFPPPPMMEMPPPPFFFFFFPPPPPPPPPFFFFFFFFFFFFFCCCRRRRRRRRRRRRRCCFFPP
FFFFFFPPPPPPPPFFFPPPPPMEEEMPPPFFFFFFPPPPPPPPPPPFFFFFFFFFFFFCCCRRRRRRRRRRRRCCFFPP
FFFFFFPPPPPPPPPPFPPPPMMEEEMPPPFFFFFPPPPPMPPPPPPPPPPFFFFFFFFFCCCRRRRRRRRRRRCCFFPP
FFFFFPPPPPPPPPPPPPPPMMEEEEMMPPPFFFPPPPPPMMPPPPPPPFFFFFFFFFFFCCCRRRRRRRRRRRCCFFPP
FFFPPPPPPPPPPPPPPPPPMEEEEEEMPPPPPPPPPPPMMMPPPPPPFFFFFFFFFFFFCCCRRRRRRRRRRRCCFFPP
PPPPPPPPPPPPPPPPPPMMMEEEEEEMMPPPPPPPPPMMEMPPPPPPFFFFFFFFFFFFCCCRRRRRRRRRRRCCFFFP
PPPPPPPPPPPPPPPPPMMEEEEEEEEEMMPPPPPPMMMEEMMPPPPPFFFFFFFPPFFFCCCRRRRRRRRRRCCCFFFP
PPPPPPPPPPPPPMMMMEEEEEEEEEEEEEMMPMMMMEEEEEMPPPPPFFFFFFFPPFFFCCCRRRRRRRRRCCCCFFFF
PPPPPPPPPPPMMMMEEEEEEEEEEEEEEEEEMMEEEEEEEEMPPPPFFFFFFFPPPFFFCCRRRRRRRRRCCCCCFFFF
MMPPPPPPPPMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMPPPPFFFFFFFPPPFFFCCRRRRRRRRCCCCCCFFFF
MMMMMMPPPMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMPPPFFFFFFFPPPFFFCCRRRRRRRCCCCCCCFFFF
PPPPPPPPPPMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMPPPPPFFFFFFPPPFFFFCCCRRCCCCCCFFFFFFFF
PPPPPPPPPPMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMMPPPPPFFFFFPPPPFFFFFCCCCCCCCFFFFFFFFFF
PPPPPPPPPPPPMMMMEEEEEEEEEEEEEEEEEEEEEEMMMMPPPPPPPPPPPPPPPFFFFFFFFFFFFFFFFFFFFFFF
PPPPPPPPPPPPPMMMMMEEEEEEEEEEEEEEEEEMMMMMMPPPPPPPPPPPPPPFFFFFFFFFFFFFFFFFFFFFFFFP
FFFPPPPPPPPPPPPPPMMEEEEEEEEEEEEEMMMMMMPPPPPPPPPPPPPPPPPFFFFFFPPPPPFFFFFFFFFFFPPP
FFFFPPPPPPPPPPPPPPMMEEEEEEEEEEEEMMMPPPPPPPPPPPPPPPPPPPPFFFPPPPPPPPPPPPFFFFFPPPPP
CFFFFPPPPPPPPPPPPPPMEEEEEEEEEEEMMMPPPPPPPPPPPPPPPPPPPPFFFFPPPPPPPPPPPPPPFPPPPPPP
CCFFFFPPPPPPPPPPPPPMMEEEEEEEEEMMPPPPPPPPPPPPPPPPPPPPPPFFFFPPPPPMEMMPPPPPPPPPPPPP
CFFFFPPPPPPPPPPPPPMMEEEEEEEEEEEMMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMEMMPPPPPPPPPPPPM
FFFFFPPPPPPPPPPPPMMEEEEEEEEEEEEMMMMMMMMPPMMMMMMMMMMPPPPPPPPPPPMMMMMMPPPPPPPPPMMM
FFFFPPPPPPPPPPMMMMEEEEEEEEEEEEEMMMMMMMMEEEEEEEEEEEMMMPPPPPPPPPMMMMMMMMMMMMMMMMEE
FFFPPPPPPPPPMMMMEEEEEEEEEEEEEEEEMMEEEEEEEEEEEEEEEEEEEMMMPPPMMMMMMMMMMMMEEEEEEEEE
FPPPPPPPPPPMMEEEEEEEEEEEEEEEEEEEMEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMPPMMM
[… 4650 caractères coupés à l'export]
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture21"; T="<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/.bin/tsx"; cd "$S" && for d in "16 16" "17 16" "128 16" "16 128" "512 512"; do "$T" mesure.mts taille $d | cut -c1-600; done; cat > casser.mts <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique3 } = await import(`${W}/bench/generateur/brique3.ts`);
const { VOLUMES } = await import(`${W}/src/contrat.ts`);
const P = VOLUMES.petite;
const essais: [string, any, any][] = [
  ["alea null", null, P], ["alea {}", {}, P], ["volumes null", creerAlea(2026,"brique3"), null],
  ["largeur 0", undefined, { ...P, largeurCarte: 0 }], ["largeur -5", undefined, { ...P, largeurCarte: -5 }],
  ["largeur 12.5", undefined, { ...P, largeurCarte: 12.5 }], ["largeur NaN", undefined, { ...P, largeurCarte: NaN }],
  ["largeur Infinity", undefined, { ...P, largeurCarte: Infinity }], ["largeur '128'", undefined, { ...P, largeurCarte: "128" }],
  ["largeur 15", undefined, { ...P, largeurCarte: 15 }], ["largeur 1e300", undefined, { ...P, largeurCarte: 1e300 }],
  ["chemins null", undefined, { ...P, chemins: null }], ["nombre 0", undefined, { ...P, chemins: { nombre: 0, tousLesTours: 1 } }],
  ["tousLesTours 0", undefined, { ...P, chemins: { nombre: 20, tousLesTours: 0 } }],
  ["1 tous les 400 (1 demande)", undefined, { ...P, chemins: { nombre: 1, tousLesTours: 400 } }],
  ["1 tous les 200 (2 demandes)", undefined, { ...P, chemins: { nombre: 1, tousLesTours: 200 } }],
  ["1 tous les 133 (4 demandes)", undefined, { ...P, chemins: { nombre: 1, tousLesTours: 133 } }],
  ["3 tous les 1000", undefined, { ...P, chemins: { nombre: 3, tousLesTours: 1000 } }],
];
for (const [nom, a, v] of essais) {
  try { const d = genererBrique3(a === undefined ? creerAlea(2026, "brique3") : a, v);
    console.log(nom, "-> OK", d.demandesChemin.length, "demandes", JSON.stringify(d.demandesChemin.slice(0,4).map((x:any)=>x.tour)));
  } catch (e: any) { console.log(nom, "->", e.constructor.name, e.message); }
}
EOF
"$T" casser.mts
```

Résultat :

```
<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143
    throw new RangeError(`${PIECE}${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
          ^

RangeError: Générateur brique 3 : la largeur de la carte doit être un entier d'au moins 16 (reçu NaN)
    at verifierEntier (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143:11)
    at verifierArguments (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:172:19)
    at genererBrique3 (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:570:13)
    at analyse (<tmp-session>/scratchpad/relecture21/mesure.mts:11:13)
    at <anonymous> (<tmp-session>/scratchpad/relecture21/mesure.mts:80:3)

Node.js v24.22.1
<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143
    throw new RangeError(`${PIECE}${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
          ^

RangeError: Générateur brique 3 : la largeur de la carte doit être un entier d'au moins 16 (reçu NaN)
    at verifierEntier (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143:11)
    at verifierArguments (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:172:19)
    at genererBrique3 (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:570:13)
    at analyse (<tmp-session>/scratchpad/relecture21/mesure.mts:11:13)
    at <anonymous> (<tmp-session>/scratchpad/relecture21/mesure.mts:80:3)

Node.js v24.22.1
<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143
    throw new RangeError(`${PIECE}${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
          ^

RangeError: Générateur brique 3 : la largeur de la carte doit être un entier d'au moins 16 (reçu NaN)
    at verifierEntier (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143:11)
    at verifierArguments (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:172:19)
    at genererBrique3 (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:570:13)
    at analyse (<tmp-session>/scratchpad/relecture21/mesure.mts:11:13)
    at <anonymous> (<tmp-session>/scratchpad/relecture21/mesure.mts:80:3)

Node.js v24.22.1
<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143
    throw new RangeError(`${PIECE}${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
          ^

RangeError: Générateur brique 3 : la largeur de la carte doit être un entier d'au moins 16 (reçu NaN)
    at verifierEntier (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:143:11)
    at verifierArguments (<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts:172:19)
    at genererBrique3 (<cours>/nuit-blanche-studio/.clau
[… 2881 caractères coupés à l'export]
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture21"; T="<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/.bin/tsx"; cd "$S" && for d in "16 16" "17 16" "128 16" "16 128" "512 512" "2048 2048"; do set -- ${=d}; "$T" mesure.mts taille $1 $2 | cut -c1-700; done
```

Résultat :

```
{"graine":2026,"L":16,"H":16,"ms":13,"parts":{"C":8.59,"F":10.94,"P":32.42,"M":8.98,"E":28.91,"R":10.16},"infr":39.06,"maraisDistEau":{"1":16,"2":4,"5":1,"6":2},"nm":23,"voisinsMemeTerrain":64.8,"composantes":4,"plusGrandeComp":50.4,"iles":[9,9,9],"nDem":8000,"trie":true,"tours":400,"minParTour":20,"maxParTour":20,"bad":0,"maxMan":28,"memeCase":1,"inatteignables":2423,"cas":[{"tour":0,"monstre":0,"caseMonstre":24,"caseJoueur":68},{"tour":0,"monstre":1,"caseMonstre":48,"caseJoueur":48},{"tour":0,"monstre":2,"caseMonstre":202,"caseJoueur":206}]}
{"graine":2026,"L":17,"H":16,"ms":13,"parts":{"C":7.72,"F":15.44,"P":28.31,"E":31.99,"M":7.72,"R":8.82},"infr":40.81,"maraisDistEau":{"1":12,"2":5,"3":1,"5":1,"6":2},"nm":21,"voisinsMemeTerrain":63.6,"composantes":4,"plusGrandeComp":49.3,"iles":[9,9,9],"nDem":8000,"trie":true,"tours":400,"minParTour":20,"maxParTour":20,"bad":0,"maxMan":29,"memeCase":1,"inatteignables":2399,"cas":[{"tour":0,"monstre":0,"caseMonstre":149,"caseJoueur":72},{"tour":0,"monstre":1,"caseMonstre":51,"caseJoueur":51},{"tour":0,"monstre":2,"caseMonstre":214,"caseJoueur":218}]}
{"graine":2026,"L":128,"H":16,"ms":6,"parts":{"P":27.64,"F":19.14,"C":11.96,"R":13.04,"M":7.86,"E":20.36},"infr":33.4,"maraisDistEau":{"1":102,"2":54,"3":4,"6":1},"nm":161,"voisinsMemeTerrain":81.3,"composantes":5,"plusGrandeComp":53.9,"iles":[9,9,9],"nDem":8000,"trie":true,"tours":400,"minParTour":20,"maxParTour":20,"bad":0,"maxMan":29,"memeCase":1,"inatteignables":1171,"cas":[{"tour":0,"monstre":0,"caseMonstre":261,"caseJoueur":544},{"tour":0,"monstre":1,"caseMonstre":436,"caseJoueur":436},{"tour":0,"monstre":2,"caseMonstre":1630,"caseJoueur":1634}]}
{"graine":2026,"L":16,"H":128,"ms":7,"parts":{"P":28.66,"F":18.6,"C":10.94,"R":13.04,"E":20.75,"M":8.01},"infr":33.79,"maraisDistEau":{"1":63,"2":52,"3":28,"4":10,"5":7,"6":4},"nm":164,"voisinsMemeTerrain":87.4,"composantes":10,"plusGrandeComp":39.7,"iles":[9,9,9,10],"nDem":8000,"trie":true,"tours":400,"minParTour":20,"maxParTour":20,"bad":0,"maxMan":29,"memeCase":1,"inatteignables":1614,"cas":[{"tour":0,"monstre":0,"caseMonstre":413,"caseJoueur":516},{"tour":0,"monstre":1,"caseMonstre":1224,"caseJoueur":1224},{"tour":0,"monstre":2,"caseMonstre":1546,"caseJoueur":1550}]}
{"graine":2026,"L":512,"H":512,"ms":76,"parts":{"E":20.02,"M":8,"P":27,"F":20,"C":11.99,"R":12.99},"infr":33.01,"maraisDistEau":{"1":8106,"2":6218,"3":2853,"4":1380,"5":718,"6":1700},"nm":20975,"voisinsMemeTerrain":88.3,"composantes":57,"plusGrandeComp":66.5,"iles":[9,1,1,6,13,9,9,25,149,3,77,12,1,31,15,4,14,21,105,1,1,49,6,8,25,9,17,28,7,3,48,9,1,17,3],"nDem":8000,"trie":true,"tours":400,"minParTour":20,"maxParTour":20,"bad":0,"maxMan":29,"memeCase":1,"inatteignables":65,"cas":[{"tour":0,"monstre":0,"caseMonstre":67175,"caseJoueur":65664},{"tour":0,"monstre":1,"caseMonstre":248371,"caseJoueur":248371},{"tour":0,"monstre":2,"caseMonstre":196990,"caseJoueur":196994}]}
{"graine":2026,"L":2048,"H":2048,"ms":1417,"parts":{"M":8,"P":27,"F":20,"C":12,"R
[… 619 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && sed -n 140,282p tests/generateur-brique3.test.ts | grep -v "^\s*$" | head -150; sed -n 312,392p tests/generateur-brique3.test.ts; sed -n 441,547p tests/generateur-brique3.test.ts
```

Résultat :

```
    const g = groupe[c] as number;
    if (g === -1) continue;
    vus.add(g);
    const x = c % carte.largeur;
    const y = Math.floor(c / carte.largeur);
    if (x === 0 || y === 0 || x === carte.largeur - 1 || y === carte.hauteur - 1) pasIle.add(g);
    for (const v of voisines(carte, c)) {
      if (groupe[v] !== g && terrainDeCase(carte, v) !== LETTRE_TERRAIN.eau) pasIle.add(g);
    }
  }
  const resultatIles = new Set<number>();
  for (const g of vus) if (!pasIle.has(g)) resultatIles.add(g);
  return resultatIles;
}
/**
 * Coût d'un trajet donné case par case : la somme des coûts d'entrée de chaque
 * case après la première (contrat : un pas coûte le terrain de la case d'arrivée).
 */
function coutTrajet(carte: Carte, trajet: number[]): number {
  let cout = 0;
  for (let i = 1; i < trajet.length; i++) {
    cout += COUT_ENTREE[terrainDeCase(carte, trajet[i] as number)] as number;
  }
  return cout;
}
/**
 * Le trajet en ligne droite de a à b, quand elles sont sur la même ligne ou la
 * même colonne : toutes les cases de a à b, bornes comprises. C'est un plus
 * court chemin en nombre de cases (autant de pas que la distance de Manhattan).
 */
function ligneDroite(carte: Carte, a: number, b: number): number[] {
  const pas = Math.floor(a / carte.largeur) === Math.floor(b / carte.largeur) ? 1 : carte.largeur;
  const sens = b > a ? pas : -pas;
  const trajet: number[] = [];
  for (let c = a; c !== b; c += sens) trajet.push(c);
  trajet.push(b);
  return trajet;
}
/**
 * Le détour « en U » à côté d'une ligne droite de a à b : on s'écarte de
 * `ecart` cases sur le côté, on longe la ligne droite, puis on revient sur b.
 * Il a 2 x ecart pas de plus que la ligne droite.
 *
 * Exemple, a et b sur la même ligne, ecart 1 vers le haut :
 *   . P P P P .
 *   . a M M b .
 * trajet : a, la case au-dessus de a, les P, la case au-dessus de b, b.
 *
 * @param cote +1 ou -1 : de quel côté de la ligne droite passe le détour
 * @returns les cases du trajet, ou null s'il sort de la carte
 */
function detourEnU(
  carte: Carte,
  a: number,
  b: number,
  ecart: number,
  cote: number,
): number[] | null {
  const ax = a % carte.largeur;
  const ay = Math.floor(a / carte.largeur);
  const bx = b % carte.largeur;
  const by = Math.floor(b / carte.largeur);
  const memeLigne = ay === by;
  // Le décalage sur le côté : en y si la ligne droite est horizontale, en x sinon.
  const ox = memeLigne ? 0 : cote * ecart;
  const oy = memeLigne ? cote * ecart : 0;
  const coins = [
    [ax + ox, ay + oy],
    [bx + ox, by + oy],
  ];
  for (const [x, y] of coins) {
    if ((x as number) < 0 || (y as number) < 0) return null;
    if ((x as number) >= carte.largeur || (y as number) >= carte.hauteur) return null;
  }
  const coinA = ay * carte.largeur + ax + oy * carte.largeur + ox;
  const coinB = by * carte.largeur + bx + oy * carte.largeur + ox;
  const trajet = ligneDroite(carte, a, coinA);
  trajet.push(...ligneDroite(carte, coinA, coinB).slice(1));
  trajet.push(...l
[… 11239 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && npm run verifier 2>&1 | grep -v "^# \|^ok \|^    ok\|^  ok" | grep -i -E "brique3|fail|error|erreur|all files|lines|branches|functions|✖|not ok|pass |tests |> " | head -40; git diff --stat 7199291 HEAD; git status --short
```

Résultat :

```
> nuit-blanche-studio@1.0.0 verifier
> npm run lint && npm run types && npm test
> nuit-blanche-studio@1.0.0 lint
> biome check .
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
> nuit-blanche-studio@1.0.0 test
> node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts"
  ✔ l'appeler lève une erreur qui nomme la pièce et son issue (1.471542ms)
▶ les erreurs explicites
✔ les erreurs explicites (3.25625ms)
  ✔ un aléa qui n'est pas un objet : TypeError (0.496ms)
  ✔ des volumes qui ne sont pas un objet : TypeError (0.171875ms)
  ✔ une dimension de carte qui n'est pas un nombre : TypeError (0.115167ms)
  ✔ une dimension de carte qui n'est pas un entier d'au moins 1 : RangeError (0.202166ms)
  ✔ un rythme de demandes mal formé : TypeError ou RangeError (0.1415ms)
  ✔ une erreur d'usage donne le message, l'usage et le code 2 (0.116584ms)
  ✔ une erreur qui n'est pas une Error s'affiche aussi (0.076542ms)
  ✔ une erreur qui n'est pas une Error s'affiche aussi (0.075583ms)
  ✔ des tests rouges arrêtent la commande avant les mesures (0.997375ms)
  ✔ une commande introuvable lève une erreur (4.860375ms)
ℹ tests 95
ℹ pass 95
ℹ fail 0
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ   brique3.ts         |  97.94 |    91.67 |   93.75 | 166-167 428-432 459 531-534
ℹ  brique3-chemins     |        |          |         | 
ℹ all files            |  98.56 |    95.57 |   98.08 | 
 bench/generateur/brique3.ts      | 581 ++++++++++++++++++++++++++++++++++++++-
 tests/generateur-brique3.test.ts | 547 ++++++++++++++++++++++++++++++++++++
 2 files changed, 1122 insertions(+), 6 deletions(-)
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/relecture21"; T="<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/node_modules/.bin/tsx"; cd "$S" && cat > sha.mts <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique3 } = await import(`${W}/bench/generateur/brique3.ts`);
const { VOLUMES } = await import(`${W}/src/contrat.ts`);
const { createHash } = await import("node:crypto");
const g = Number(process.argv[2]);
const d = genererBrique3(creerAlea(g, "brique3"), VOLUMES.petite);
console.log(g, createHash("sha256").update(JSON.stringify(d.carte)).digest("hex").slice(0,16), createHash("sha256").update(JSON.stringify(d.demandesChemin)).digest("hex").slice(0,16));
EOF
"$T" sha.mts 2026; "$T" sha.mts 2026; "$T" sha.mts 2027; grep -n "Math\.\(random\|sin\|cos\|pow\|sqrt\|exp\|log\)\|Date\|performance\|Set\b\|Map\b\|for (const .* in " "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts" || echo "aucune fonction flottante/horloge/Set"
```

Résultat :

```
2026 0840cc665a838eef dcfbf798177bff3d
2026 0840cc665a838eef dcfbf798177bff3d
2027 98a7daf6d09fd9fb 38576ea68f472842
aucune fonction flottante/horloge/Set
```

### Outil : Bash

```bash
gh pr checks 21 -R RaptorZ99/nuit-blanche-studio 2>&1 | head
```

Résultat :

```
qualite	pass	11s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46910840560/job/143565500325	
securite	pass	10s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46910840560/job/143565499733	
tests	pass	9s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46910840560/job/143565500616
```

### Réponse de l'agent (15:11:03 UTC)

Now I'll write the verdict and post it.

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture21/verdict.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Relecture limitée à `bench/generateur/brique3.ts` et `tests/generateur-brique3.test.ts` (commits `f5510d2` puis `1645401`). Toutes les mesures ci-dessous viennent de scripts jetables écrits par le relecteur, hors du dépôt, qui appellent `genererBrique3(creerAlea(graine, "brique3"), volumes)`. Aucun chiffre n'est repris du rapport de l'auteur.

## Les critères d'acceptation

| Critère | Preuve (mesure du relecteur) |
| --- | --- |
| Carte de 128 x 128 | 128 lignes de 128 lettres, uniquement des lettres du contrat |
| 8 000 demandes, 20 par tour, tours de 0 à 399, triées | 8 000 demandes, 400 tours distincts, 20 dans chacun, ordre croissant ; numéro du tour, monstre, case du monstre, case du joueur |
| Environ un tiers d'infranchissables | graine 2026 : eau 19,99 %, montagne 13,00 %, soit **32,99 %**. Autres parts : plaine 27,06, forêt 19,95, colline 11,99, marais 8,01 |
| Marais au bord de l'eau | 2026 : 49,8 % des marais touchent l'eau, **80,6 %** en sont à 2 pas au plus (seuil du test : 60 %) ; la forêt est nettement plus loin de l'eau |
| Terrains en régions | 86,4 % des paires de cases voisines ont le même terrain. Un coin de la carte ressemble bien à une carte : lacs bordés de marais, massif de montagnes entouré de collines, forêts et plaines |
| Quelques îles | Mon remplissage de proche en proche trouve exactement 3 îles de 9 cases (carré de plaine de 3 x 3 avec un anneau d'eau) aux quarts (32, 32), (96, 32) et (32, 96) |
| Joueur à moins de 30 cases, cases franchissables | 0 demande fautive sur 8 000 ; distance de Manhattan maximale : 29 |
| Cas limite : joueur sur une île inatteignable | demande 0 : joueur en 4128 (32, 32), au centre de l'île 1 ; monstre en 2959, franchissable, dans un autre groupe |
| Cas limite : monstre déjà sur la case du joueur | demande 1 : 10552 → 10552 |
| Cas limite : chemin le plus court en cases qui n'est pas le moins coûteux | demande 2 : 12382 → 12386 (ligne 96, x de 94 à 98). Mon calcul à la main : la ligne droite fait 4 pas et coûte 8 + 8 + 8 + 1 = **25** ; le détour par la ligne 95 (P P P P P) fait 6 pas et coûte **6**. C'est le seul chemin de 4 pas, donc le plus court en cases n'est pas le moins coûteux |
| Même graine, mêmes données à l'octet près ; autre graine, autres données | même JSON dans le même processus et dans deux processus séparés (sha256 de la carte `0840cc66…`, des demandes `dcfbf798…`) ; la graine 2027 donne d'autres empreintes |
| Aucun algorithme de chemin dans le générateur | aucun parcours, aucune file, aucun coût cumulé. Les îles et le motif sont connus parce que le générateur les a posés lui-même ; le monstre du cas 1 est « hors de l'île » d'après sa seule position (écart de plus de 2 en x ou en y) |
| Paramètres non fixés par le cadrage, nommés et commentés | `BANDES`, `ECHELLE_*`, `POIDS_*`, `VALEUR_MAX_GRILLE`, `ESSAIS_MAX`, `COTE_ILE`, `ILES_EN_QUARTS`, `MOTIF_EN_QUARTS`, `MARAIS_DU_MOTIF`, `COTE_MIN`, chacun avec sa source (README, prototype, choix de l'équipe). Aucun volume en dur : `NOMBRE_TOURS` et les dimensions viennent du contrat |
| Tests d'abord | `f5510d2` (`test:`) précède `1645401` (`feat:`), auteur Alexandre Duro pour les deux, uniquement la ligne Co-Authored-By, aucune mention de session |
| Périmètre | `git diff --stat 7199291 HEAD` : seulement les deux fichiers de l'issue |
| `npm run verifier` | lint, types, 95 tests sur 95 ; couverture de brique3.ts : 97,9 % des lignes, 91,7 % des branches, 93,8 % des fonctions. CI `qualite`, `tests` et `securite` : vertes |

## La reproductibilité, vérifiée dans le code

- Le relief se calcule entièrement en entiers. La plus grande valeur vaut 10 x 65 535 x 32² x 8², soit environ 4,3 x 10^10, et elle ne dépend pas de la taille de la carte : on reste loin de 2^53, même à 2 048 x 2 048. Les indices de case montent au plus à 4,2 millions.
- Aucun `Math.random`, aucune horloge, aucun `Set` ni `Map`, aucune fonction flottante qui dépende de la plate-forme (seulement `Math.floor` et `Math.abs`).
- Le tri des quantiles est départagé par le numéro de la case : l'ordre est total, donc le résultat ne dépend pas de la façon dont le tri est écrit.
- Un essai coûte toujours le même nombre de tirages (3 pour un couple, 2 pour le monstre de l'île), qu'il réussisse ou non. L'ordre des tirages ne dépend donc que de l'aléa reçu.

## Les essais pour le casser

- Cinq autres graines (1, 7, 42, 999, 123456) plus 2^32 - 1 : infranchissables entre 32,87 et 33,14 %, les trois cas limites toujours présents, 0 demande fautive.
- 512 x 512 : 33,01 %, 76 ms. 2 048 x 2 048 : 33,00 %, **1,4 s**. 16 x 16, 17 x 16, 128 x 16 et 16 x 128 : les îles et le motif tiennent sans toucher le bord et sans se recouvrir. Avec `COTE_MIN` = 16, les quarts sont au moins à 4 cases du bord, alors qu'une île ne s'étend qu'à 2 cases de son centre.
- Les mauvaises entrées lèvent toutes l'erreur attendue avec un message clair : aléa `null` ou `{}`, volumes `null`, `chemins: null` donnent une TypeError ; largeur 0, -5, 12,5, NaN, Infinity, 1e300 ou 15 donnent une RangeError ; une largeur `"128"` donne une TypeError ; nombre ou rythme à 0, RangeError ; moins de 3 demandes en tout, RangeError.
- Échec du tirage d'un couple : la coupe aux quantiles garantit 67 % de cases franchissables, donc 1 000 échecs de suite n'arrivent pas en pratique. Si cela arrivait, on aurait une `Error` explicite, pas une boucle sans fin.

**Information pour l'équipe (brique 3)** : demandes dont le joueur est inatteignable (le monstre n'est pas dans le même groupe franchissable) : **37 sur 8 000 (0,46 %)** avec la graine 2026, cas limite compris. Avec les autres graines, on en compte entre 69 et 225 ; en 512 x 512, 65. Le chercheur de chemin doit détecter ces cas vite, sinon chacun lui fait parcourir toute une région (piège déjà noté dans CLAUDE.md).

## Problèmes

### Bloquants

Aucun.

### À améliorer plus tard

1. `bench/generateur/brique3.ts:41-43` et le commentaire du test (`tests/generateur-brique3.test.ts`, test « a ses marais au bord de l'eau ») annoncent « 71 à 81 % des marais à 2 pas de l'eau selon la graine ». J'ai mesuré sur le générateur réel : 80,6 % (2026), 73,1 % (1), 72,0 % (7), **57,2 % (42)**, 71,8 % (999), 68,4 % (123456), 69,3 % (2 048 x 2 048). Avec la graine 42, on passerait donc sous le seuil de 60 % du test. Le test tient avec la graine du projet, mais le chiffre du commentaire est faux pour d'autres graines : il faut le corriger (par exemple « 57 à 81 % selon la graine »). Il faut aussi savoir qu'un changement dans l'ordre des tirages peut faire tomber ce test sans qu'il y ait de bug. Autre point : quelques marais sont loin de toute eau (76 cases à 6 pas ou plus avec la graine 2026), c'est inhérent à une coupe par bandes.
2. Les deux exigences ajoutées par l'auteur sont raisonnables et sans effet sur la petite échelle (128 cases de côté, 8 000 demandes). Il s'agit d'un côté d'au moins 16 cases (`brique3.ts:111`) et d'au moins 3 demandes (`brique3.ts:530-534`). Mais elles vont plus loin que le contrat, qui demande seulement des dimensions et un rythme d'au moins 1. Elles ne sont pas citées dans la description de la pull request. Le test `tests/generateur-brique3.test.ts:524` s'appelle « … d'au moins 1 » alors que le seuil réel est 16. Aucun test ne vérifie les frontières (15 refusé, 16 accepté ; 2 demandes refusées, 3 acceptées) : les lignes 531-534 ne sont pas couvertes. À signaler à l'équipe et à couvrir par un test.
3. `brique3.ts:142` : aucune borne haute sur les dimensions. Une carte de 100 000 x 100 000 (des entiers sûrs) serait acceptée et saturerait la mémoire avant d'échouer. Le risque est faible, puisque les volumes viennent de `VOLUMES` et non d'une saisie, mais un testeur qui cherche à casser le code le trouvera. Constat fait à la lecture, pas en exécution.
4. `brique3.ts:333-335` : dans le commentaire de `poserIles`, on lit « Le motif déplace quelques dizaines de cases » alors qu'il s'agit des îles (75 cases en tout). C'est une coquille.
5. Un monstre par demande (identifiants de 0 à 7 999) : c'est conforme au contrat, mais aucun monstre ne poursuit son joueur d'un tour à l'autre. Ce n'est pas exigé par le cadrage ; à garder en tête pour l'ADR de la brique 3.

## Ce que je n'ai pas pu vérifier

- La moyenne et la grande échelle avec les vrais volumes, qui n'existent pas encore dans `VOLUMES`. J'ai seulement testé 512 x 512 et 2 048 x 2 048 en passant mes propres volumes.
- Le comportement sur une carte énorme, non exécuté pour ne pas saturer la machine.
- L'identité des octets sur une autre machine ou un autre système. Je l'ai seulement déduite du code, qui ne fait que des calculs entiers.

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture21/verdict.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh pr review 21 -R RaptorZ99/nuit-blanche-studio --comment --body-file "<tmp-session>/scratchpad/relecture21/verdict.md" && gh pr view 21 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1] | .state + " " + (.body|.[0:60])'; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git status --short
```

Résultat :

```
COMMENTED **Verdict de l'agent relecteur : APPROUVÉ**

Relecture limit
```

### Réponse de l'agent (15:12:08 UTC)

**Verdict : APPROUVÉ.** Il n'y a aucun problème bloquant. Le verdict est publié dans la PR #21 : c'est bien la PR de `feat/8-generateur-carte-chemins`, et elle ferme #8. Je n'ai modifié aucun fichier suivi, et le worktree est propre.

Toutes les mesures viennent de mes propres scripts, pas du rapport de l'auteur.

## Mesures (graine 2026, petite échelle)

- **Carte :** 128 x 128. Elle compte 19,99 % d'eau et 13,00 % de montagne, soit **32,99 % de cases infranchissables**. Le reste se répartit en plaine 27,06 %, forêt 19,95 %, colline 11,99 % et marais 8,01 %.
- **Marais :** 49,8 % touchent l'eau et 80,6 % sont à 2 pas d'eau au plus (le seuil du test est 60 %).
- **Régions :** 86,4 % des paires de cases voisines ont le même terrain. Un coin de carte affiché ressemble bien à une carte : lacs bordés de marais, massif de montagnes entouré de collines.
- **Îles :** mon remplissage de proche en proche trouve exactement 3 îles de 9 cases, aux points (32, 32), (96, 32) et (32, 96).
- **Motif du détour :** demande 2, de la case 12382 à 12386. La ligne droite fait 4 pas et coûte 8 + 8 + 8 + 1 = 25. Le détour fait 6 pas et coûte 6. C'est le seul chemin de 4 pas, donc le plus court en cases n'est pas le moins coûteux.
- **Cas limites :** ce sont les demandes 0 (joueur sur l'île, monstre hors de l'île), 1 (monstre déjà sur la case du joueur) et 2 (le motif).
- **Demandes :** 8 000, soit 20 sur chacun des 400 tours, triées par tour. Aucune n'est fautive : les deux cases sont franchissables et la distance de Manhattan va au plus jusqu'à 29.
- **Inatteignables (utile pour la brique 3) :** 37 demandes sur 8 000 (0,46 %), cas limite compris. Les autres graines en donnent de 69 à 225, et la carte de 512 x 512 en donne 65.
- **Autres graines (1, 7, 42, 999, 123456, 2^32-1) :** entre 32,87 et 33,14 % de cases infranchissables, avec toujours les trois cas limites.
- **Autres tailles :** 512 x 512 se génère en 76 ms et 2 048 x 2 048 en 1,4 s. Aux tailles 16 x 16, 17 x 16, 128 x 16 et 16 x 128, les îles et le motif ne touchent jamais le bord et ne se recouvrent pas.
- **Reproductibilité :**
  - Le JSON est identique à l'octet près, dans le même processus comme dans deux processus séparés. La graine 2027 donne d'autres données.
  - Tout est calculé en entiers. Le relief monte au plus vers 4,3 x 10^10, quelle que soit la taille de la carte, donc reste sous 2^53.
  - Le tri est départagé par le numéro de case, ce qui rend l'ordre déterministe.
  - Chaque essai fait toujours le même nombre de tirages : l'ordre des tirages ne dépend que de l'aléa.
  - Pas de `Math.random`, pas d'horloge, pas de `Set` ni de `Map`.
- **Aucun calcul de chemin :** le générateur sait où sont les îles et le motif parce qu'il les a posés lui-même.
- **Entrées mal formées :** toutes donnent la bonne erreur avec un message clair. TypeError pour un aléa `null` ou `{}`, des volumes `null`, `chemins: null`, une largeur `"128"`. RangeError pour une largeur de 0, -5, 12,5, NaN, Infinity, 1e300 ou 15, un nombre ou un rythme à 0, ou moins de 3 demandes en tout.
- **Commits et vérifications :** le commit de test `f5510d2` précède le commit de code `1645401`, tous deux au nom d'Alexandre Duro. Seuls les deux fichiers de l'issue sont touchés. `npm run verifier` passe : 95 tests sur 95, couverture de brique3.ts à 97,9 % des lignes et 91,7 % des branches. La CI est verte.

## À améliorer plus tard

1. **Chiffre faux sur les marais.** Le commentaire de `bench/generateur/brique3.ts:41-43`, repris dans le test « a ses marais au bord de l'eau », annonce « 71 à 81 % des marais à 2 pas de l'eau ». Avec la graine 42, je mesure **57,2 %**, sous le seuil de 60 % du test. Le test passe avec 2026, mais il est fragile : un simple changement dans l'ordre des tirages peut le faire échouer sans qu'il y ait de bug.
2. **Deux exigences ajoutées par l'auteur.** Un côté de carte d'au moins 16 cases (`brique3.ts:111`) et au moins 3 demandes (`brique3.ts:530-534`). Elles sont raisonnables et sans effet sur la petite échelle, mais vont plus loin que le contrat, qui ne demande qu'au moins 1. Elles ne sont pas citées dans la description de la PR. Le test `tests/generateur-brique3.test.ts:524` s'appelle encore « … d'au moins 1 », et aucun test ne vérifie les frontières (15 et 16, 2 et 3 demandes) : les lignes 531-534 ne sont pas couvertes.
3. **Pas de taille maximale.** `brique3.ts:142` accepterait une carte de 100 000 x 100 000 et saturerait la mémoire. Je l'ai vu en lisant le code, sans l'exécuter.
4. **Coquille.** `brique3.ts:333-335` dit « Le motif déplace… » alors qu'il s'agit des îles.
5. **Un monstre par demande.** Les identifiants vont de 0 à 7 999, donc aucun monstre ne poursuit son joueur d'un tour à l'autre. C'est conforme au contrat ; à garder en tête pour l'ADR de la brique 3.

## Ce que je n'ai pas pu vérifier

- La moyenne et la grande échelle avec les vrais volumes, qui ne sont pas encore dans `VOLUMES`. J'ai seulement testé 512 x 512 et 2 048 x 2 048 avec mes propres volumes.
- Le comportement réel sur une carte énorme, que je n'ai pas lancé pour ne pas saturer la machine.
- L'identité des octets sur une autre machine : je l'ai seulement déduite du fait que le calcul est entièrement en entiers.

Tous les fichiers sont dans `<tmp-session>/scratchpad/relecture21/` :
- verdict.md
- mesure.mts
- casser.mts
- sha.mts
