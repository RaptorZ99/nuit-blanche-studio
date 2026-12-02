# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #8 - Générateur, petite échelle : carte et demandes de chemin
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:02:50 UTC)

Tu es l'**agent de code** de l'issue #8 (le générateur de données de la brique 3 : la carte et les demandes de chemin) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur (règles, prototypes du 29 novembre, paramètres de la brique 3) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8` (chemin avec espaces : guillemets). Branche `feat/8-generateur-carte-chemins`. `node_modules/` est déjà là.

**Auteur des commits** (le responsable de la brique 3) : ajoute à chaque `git commit` l'option `--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`.

## Ta mission

`gh issue view 8 -R RaptorZ99/nuit-blanche-studio`, la partie de `src/contrat.ts` qui touche la brique 3 et le générateur (`Volumes`, `VOLUMES`, `Carte`, `LETTRE_TERRAIN`, `COUT_ENTREE`, `DemandeChemin`, `Alea`, `GenererBrique3`, `DonneesBrique3`), puis `tests/generateur-brique3.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `bench/generateur/brique3.ts` est vide. Tu ne modifies pas ce test. Lis ses commentaires : ils disent les tolérances (cases infranchissables : un tiers à 3 points près ; au moins 60 % des marais à 2 pas de l'eau au plus, ce qui demande une bande de marais fine, 8 % environ ; au moins 90 % des cases avec une voisine du même terrain) et la forme exacte du motif du détour qu'il sait reconnaître.

Écris `bench/generateur/brique3.ts` (un seul fichier) :
- les constantes en tête, nommées et commentées, avec d'où elles viennent : les parts de chaque terrain (eau et montagne font ensemble un tiers environ), les deux échelles du bruit et leurs poids (prototype), la distance maximale monstre-joueur ;
- une fonction par étape, chacune avec son commentaire pédagogique : le bruit de valeur à deux niveaux (interpolation bilinéaire, comme le prototype `sonde3-carte.ts`), la coupe aux quantiles (trier une copie des hauteurs pour trouver les seuils : dis pourquoi des quantiles plutôt que des seuils fixes, c'est l'erreur déjà notée deux fois dans le journal de l'équipe), la pose des îles (un petit carré de plaine entouré d'un anneau d'eau, à des endroits connus), la pose du motif du détour (une ligne droite de marais entre deux cases, avec un détour de plaine plus long mais moins cher), le tirage des demandes (monstre et joueur sur des cases franchissables, distance de Manhattan strictement inférieure à 30), la pose des cas limites dans les demandes (joueur sur une île, monstre sur la case du joueur, demande à travers le motif), la validation des arguments ;
- pour placer un joueur inatteignable, le générateur se sert de l'île qu'il vient de poser : il sait où elle est, il ne calcule aucun chemin et ne fait aucun parcours de la carte ;
- tous les tirages passent par l'aléa reçu, dans un ordre fixe ; arithmétique qui donne le même résultat partout (pas de `Math.sin`, pas de fonction dont le résultat dépend de la plate-forme ; des multiplications et des additions suffisent pour l'interpolation ; si deux hauteurs sont égales, le tri les départage par l'indice de la case) ; aucun nombre à virgule dans les données rendues ; aucun volume en dur ;
- le tirage d'un couple monstre-joueur ne boucle pas sans fin : si aucune case franchissable n'est trouvée après un nombre d'essais borné, l'erreur le dit ;
- les erreurs sur des arguments mal formés suivent ce que le test attend.

`npm run verifier` doit passer (lint, types, tests, couverture). Vérifie aussi à la main que deux appels avec la graine 2026 donnent exactement le même JSON, et donne dans ton rapport les chiffres de la carte produite (part de chaque terrain, part de cases infranchissables, où sont les îles et le motif, combien de demandes de chaque cas limite). Commit `feat(generateur): carte et demandes de chemin` avec `Closes #8` en pied de message, push.

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/briefs && cat regles-communes-agents.md && echo ======= && cat generateur.md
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
[… 11586 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git status && git log --oneline -5 && gh issue view 8 -R RaptorZ99/nuit-blanche-studio && ls bench bench/generateur && cat bench/generateur/brique3.ts && cat bench/generateur/alea.ts
```

Résultat :

```
On branch feat/8-generateur-carte-chemins
Your branch is up to date with 'origin/feat/8-generateur-carte-chemins'.

nothing to commit, working tree clean
f5510d2 test(generateur): carte et demandes de chemin
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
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

## Critères d'acceptation

- `bench/generateur/brique3.ts` : une carte de 128 x 128 cases (largeur, hauteur, terrain de chaque case) et 8 000 demandes de chemin (20 par tour sur 400 tours : numéro du tour, identifiant du monstre, case du monstre, case du joueur poursuivi).
  - Environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles, des terrains en régions et non en bruit case par case.
  - Le joueur poursuivi est à moins de 30 cases de son monstre ; monstre et joueur sont sur des cases franchissables.
  - Cas limites présents : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
- Même graine, mêmes fichiers, à l'octet près ; une autre graine donne d'autres fichiers.
- Le générateur n'écrit que des données : aucun algorithme de chemin. Pour placer le joueur inatteignable, la carte se construit de façon à connaître ses îles, sans calcul de plus court chemin.
- Les paramètres que le cadrage ne fixe pas (parts de plaine, forêt, colline, marais) sont des constantes nommées et commentées en tête de module.
- Tests d'abord : dimensions, part de cases infranchissables, marais au bord de l'eau, distance monstre-joueur, cases franchissables, présence de chaque cas limite, reproductibilité.

## Fichiers

`bench/generateur/brique3.ts`, `tests/generateur-brique3.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Alexandre Duro |
| A (approuve) | Maxime Caville |
| C (consulté) | agent relecteur Opus 5.5, effort high |
| I (informé) | Louis Scarfone |

Cadrage : `CAHIER_DES_CHARGES.md` (« Les mots d'abord », « Les volumes », « Les données »), `README.md` (« Les données »), `JOURNAL_IA.md` 
[… 11877 caractères coupés à l'export]
```

### Outil : Bash

```bash
cat <tmp-session>/scratchpad/prototypes/sonde3-carte.ts
```

Résultat :

```
import { graine, p95, med } from "./alea.ts";
// Carte en cases, terrain par bruit de valeur à graine ; coût d'un pas = coût de la case où l'on entre ; 4 voisins.
const COTE = Number(process.argv[2] ?? 512); const V = COTE * COTE; const r = graine(42);
function bruit(echelle: number) { const g = Math.ceil(COTE / echelle) + 2; const grille = new Float64Array(g * g).map(() => r());
  const out = new Float64Array(V); for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) { const gx = x / echelle, gy = y / echelle, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const a = grille[y0 * g + x0], b = grille[y0 * g + x0 + 1], c = grille[(y0 + 1) * g + x0], d = grille[(y0 + 1) * g + x0 + 1]; out[y * COTE + x] = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy; } return out; }
const b1 = bruit(32), b2 = bruit(8); const cout = new Uint8Array(V); // 0 = infranchissable
for (let i = 0; i < V; i++) { const h = 0.7 * b1[i] + 0.3 * b2[i]; cout[i] = h < 0.36 ? 0 : h < 0.42 ? 8 : h < 0.55 ? 1 : h < 0.62 ? 3 : h < 0.66 ? 5 : 0; }
let mur = 0; for (let i = 0; i < V; i++) if (cout[i] === 0) mur++;
// tas binaire de (priorité, noeud)
let hp = new Float64Array(1 << 16), hn = new Int32Array(1 << 16), hs = 0;
function push(p: number, v: number) { if (hs === hp.length) { const a = new Float64Array(hs * 2); a.set(hp); hp = a; const b = new Int32Array(hs * 2); b.set(hn); hn = b; }
  let i = hs++; while (i > 0) { const q = (i - 1) >> 1; if (hp[q] <= p) break; hp[i] = hp[q]; hn[i] = hn[q]; i = q; } hp[i] = p; hn[i] = v; }
function pop(): number { const v = hn[0]; hs--; const p = hp[hs], n = hn[hs]; let i = 0; while (2 * i + 1 < hs) { let c = 2 * i + 1; if (c + 1 < hs && hp[c + 1] < hp[c]) c++; if (hp[c] >= p) break; hp[i] = hp[c]; hn[i] = hn[c]; i = c; } hp[i] = p; hn[i] = n; return v; }
const dist = new Float64Array(V); const tampon = new Uint32Array(V); let generation = 0;
function chemin(dep: number, arr: number, aEtoile: boolean, reinitNaive: boolean): [number, number] {
  generation++; if (reinitNaive) dist.fill(Infinity); hs = 0; const ax = arr % COTE, ay = (arr / COTE) | 0;
  const h = (v: number) => aEtoile ? Math.abs(v % COTE - ax) + Math.abs(((v / COTE) | 0) - ay) : 0;
  const get = (v: number) => reinitNaive ? dist[v] : (tampon[v] === generation ? dist[v] : Infinity);
  const set = (v: number, d: number) => { dist[v] = d; tampon[v] = generation; };
  set(dep, 0); push(h(dep), dep); let vus = 0;
  while (hs > 0) { const pr = hp[0]; const u = pop(); const du = get(u); if (pr - h(u) > du) continue; vus++; if (u === arr) return [du, vus];
    const x = u % COTE; const vs = [x > 0 ? u - 1 : -1, x < COTE - 1 ? u + 1 : -1, u >= COTE ? u - COTE : -1, u + COTE < V ? u + COTE : -1];
    for (const v of vs) { if (v < 0 || cout[v] === 0) continue; const d = du + cout[v]; if (d < get(v)) { set(v, d); push(d + h(v), v); } } }
  return [Infinity, vus];
}
// requêtes : un monstre et un joueur à moins de R cases (distance de Manhatta
[… 1311 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && cat tests/generateur-brique3.test.ts && grep -n "" src/contrat.ts | sed -n '1,40p' && grep -nE "Volumes|VOLUMES|Carte|LETTRE_TERRAIN|COUT_ENTREE|DemandeChemin|Alea|GenererBrique3|DonneesBrique3|Terrain" src/contrat.ts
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
[… 23711 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && sed -n '100,160p;250,320p;660,740p' src/contrat.ts && cat bench/generateur/brique1.ts | head -80 && ls src && grep -n "erreur\|Erreur\|TypeError" bench/generateur/brique*.ts | head; grep -rn "validation\|verifierVolumes" bench src --include=*.ts | head
```

Résultat :

```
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
// =============================================================================
//
// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
// à tour égal, l'ordre du fichier est l'ordre où la boucle des tours les traite.

// --- Brique 1 : les comptes et les recherches -------------------------------

/** Longueur minimale d'un pseudo, en caractères. */
export const PSEUDO_MIN = 3;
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
 * revenir coûte 1. Le réseau des ca
[… 6007 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && grep -n "Rythme" -A8 src/contrat.ts | head -30; grep -n -i "monstre\|île\|marais\|tiers\|cas limite" README.md CAHIER_DES_CHARGES.md | head -40; grep -n "verifier\|\"test\"\|lint\|types" package.json; grep -n -A3 -i "tiers\|infranchiss" JOURNAL_IA.md | head -20
```

Résultat :

```
94:export interface Rythme {
95-  /** Combien de demandes à chaque fois, entier d'au moins 1. */
96-  nombre: number;
97-  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
98-  tousLesTours: number;
99-}
100-
101-/**
102- * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
--
111:  /** Rythme des recherches de pseudo (brique 1). */
112:  recherches: Rythme;
113-  /** Minuteries en cours au tour 0 (brique 2). */
114-  minuteries: number;
115-  /** Largeur de la carte, en cases (brique 3). */
116-  largeurCarte: number;
117-  /** Hauteur de la carte, en cases (brique 3). */
118-  hauteurCarte: number;
119:  /** Rythme des demandes de chemin (brique 3). */
120:  chemins: Rythme;
121:  /** Rythme des demandes de transfert (brique 4). */
122:  transferts: Rythme;
123-  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124-  objetsParCoffreMin: number;
125-  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
126-  objetsParCoffreMax: number;
127-}
128-
129-/**
130- * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
README.md:49:- Les minuteries : la moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. À chaque tour, 60 % des minuteries déclenchées sont réarmées, une minuterie sur 1 000 est reportée et une sur 5 000 est annulée.
README.md:50:- La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre.
README.md:53:Les cas limites, présents dès la petite échelle :
README.md:57:- Brique 3 : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
CAHIER_DES_CHARGES.md:6:Le vendredi soir, des tours dépassent déjà ce budget. À la sortie de la dernière extension, 120 000 joueurs se sont connectés et les tours sont montés à 300 ms : monstres figés, potions qui ne s'arrêtaient plus, recherche d'amis qui ne trouvait pas « Brumelame » tapé « Brumlame ».
CAHIER_DES_CHARGES.md:19:- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour les transferts, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
CAHIER_DES_CHARGES.md:21:- Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, une récolte qui repousse, la remise à zéro quotidienne. Son échéance est le tour où elle se déclenche.
CAHIER_DES_CHARGES.md:23:- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
CAHIER_DES_CHARGES.md:24:- Le coût d'un pas est le coût de la case où l'on entre : plaine 1, fo
[… 1751 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && cat src/a-implementer.ts | head -30; grep -rn "Générateur brique\|genererBrique3" bench/generer.ts bench/tout.ts | head
```

Résultat :

```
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
bench/generer.ts:29:import { genererBrique3 } from "./generateur/brique3.ts";
bench/generer.ts:74:  brique3: genererBrique3,
bench/generer.ts:81: * Pourquoi : la personne qui lance la commande veut lire « Générateur brique 1 :
```

### Réponse de l'agent (15:04:47 UTC)

Now I write the module.

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts`

```
// Générateur de la brique 3 : la carte et les demandes de chemin. Responsable : Alexandre Duro.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique3")) et les volumes de
// l'échelle, et rend la carte et les demandes ; bench/generer.ts les écrit dans
// data/<échelle>/. Voir GenererBrique3 dans src/contrat.ts.
//
// Les étapes, dans l'ordre où les tirages sont faits :
// 1. un relief : un bruit de valeur à deux niveaux (grandes régions + détails) ;
// 2. les terrains : on coupe le relief aux quantiles, du plus bas au plus haut :
//    eau, marais, plaine, forêt, colline, montagne ;
// 3. les îles : de petits carrés de plaine entourés d'un anneau d'eau, posés à
//    des endroits connus (aucun tirage) ;
// 4. le motif du détour : une ligne droite de marais doublée d'un détour de
//    plaine, à un endroit connu (aucun tirage) ;
// 5. les demandes : d'abord les trois cas limites, puis les demandes ordinaires.
//
// Le générateur ne calcule aucun chemin : il sait où sont ses îles et son
// motif parce qu'il les a posés lui-même.

import type {
  Alea,
  Carte,
  DemandeChemin,
  DonneesBrique3,
  GenererBrique3,
  LettreTerrain,
  Volumes,
} from "../../src/contrat.ts";
import { COUT_ENTREE, LETTRE_TERRAIN, NOMBRE_TOURS } from "../../src/contrat.ts";

// =============================================================================
// Les paramètres (le cadrage ne les fixe pas tous : d'où vient chacun)
// =============================================================================

/**
 * Les terrains, du plus bas au plus haut du relief, et leur part de la carte
 * en pourcentage (la somme fait 100).
 *
 * D'où viennent les parts : le README dit « environ un tiers de cases
 * infranchissables » ; eau (20) + montagne (13) = 33 %. Le marais est la bande
 * juste au-dessus de l'eau, donc « au bord de l'eau » ; 8 % le garde fin (sur le
 * bruit du prototype, une bande de 8 % reste à 2 pas de l'eau dans 71 à 81 % des
 * cas). Plaine, forêt et colline se partagent le reste, la plaine en premier :
 * c'est le terrain le plus courant d'une carte de jeu. Ces parts sont un choix
 * de l'équipe, pas du cahier des charges.
 */
const BANDES: readonly { lettre: LettreTerrain; pourcent: number }[] = [
  { lettre: LETTRE_TERRAIN.eau, pourcent: 20 },
  { lettre: LETTRE_TERRAIN.marais, pourcent: 8 },
  { lettre: LETTRE_TERRAIN.plaine, pourcent: 27 },
  { lettre: LETTRE_TERRAIN.foret, pourcent: 20 },
  { lettre: LETTRE_TERRAIN.colline, pourcent: 12 },
  { lettre: LETTRE_TERRAIN.montagne, pourcent: 13 },
];

/** Échelle du bruit des grandes régions, en cases (prototype sonde3-carte.ts : 32). */
const ECHELLE_GROSSE = 32;

/** Poids des grandes régions, en dixièmes (prototype : 0,7). */
const POIDS_GROSSE = 7;

/** Échelle du bruit des détails, en cases (prototype : 8). */
const ECHELLE_FINE = 8;

/** Poids des détails, en dixièmes (prototype : 0,3). */
const POIDS_FINE = 3;

/**
 * Plus grande valeur d'un point de la grille du bruit. Le prototype tirait des
 * réels dans [0, 1) ; on tire des entiers de 0 à 65 535 pour que tout le calcul
 * du relief reste en entiers, exact sur toutes les machines.
 */
const VALEUR_MAX_GRILLE = 65_535;

/** Distance de Manhattan monstre-joueur, exclue : « moins de 30 cases » (README). */
const DISTANCE_MAX_EXCLUE = 30;

/**
 * Nombre d'essais pour tirer une case avant d'abandonner. Un essai réussit
 * environ une fois sur trois (deux tiers de cases franchissables, et la case
 * du joueur peut sortir de la carte) : 1 000 échecs de suite n'arrivent pas sur
 * une vraie carte, mais la boucle ne peut pas tourner sans fin.
 */
const ESSAIS_MAX = 1_000;

/** Côté du carré de plaine d'une île, en cases. L'anneau d'eau fait une case de large. */
const COTE_ILE = 3;

/**
 * Les centres des îles, en quarts de la carte : [1, 1] veut dire au quart de
 * la largeur et au quart de la hauteur. Trois îles : « quelques îles » (README),
 * loin les unes des autres et loin du motif du détour.
 */
const ILES_EN_QUARTS: readonly (readonly [number, number])[] = [
  [1, 1],
  [3, 1],
  [1, 3],
];

/** Le centre du motif du détour, en quarts de la carte : en bas à droite, seul. */
const MOTIF_EN_QUARTS: readonly [number, number] = [3, 3];

/** Nombre de cases de marais en ligne droite dans le motif du détour. */
const MARAIS_DU_MOTIF = 3;

/**
 * Plus petit côté de carte accepté. En dessous, les îles et le motif ne
 * tiennent pas sans se toucher ou toucher le bord : à 16 cases, les quarts sont
 * en 4 et 12, chaque île occupe 5 x 5 cases et le motif 5 x 2.
 */
const COTE_MIN = 16;

/** Nombre de cas limites posés en tête des demandes (île, même case, détour). */
const NOMBRE_CAS_LIMITES = 3;

/** Préfixe des messages d'erreur (contrat : le nom de la pièce d'abord). */
const PIECE = "Générateur brique 3 : ";

// =============================================================================
// La validation des arguments
// =============================================================================

/** Ce qu'on garde des volumes, une fois vérifiés. */
interface Parametres {
  largeur: number;
  hauteur: number;
  nombre: number;
  tousLesTours: number;
}

/**
 * Vérifie qu'un champ est un entier d'au moins `min`.
 *
 * @param valeur le champ reçu, de type inconnu (les volumes peuvent venir d'un JSON)
 * @param nom son nom, pour le message
 * @param min la plus petite valeur permise
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas un
 * entier ou s'il est plus petit que min (NaN et Infinity compris)
 */
function verifierEntier(valeur: unknown, nom: string, min: number): number {
  if (typeof valeur !== "number") throw new TypeError(`${PIECE}${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(`${PIECE}${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
  }
  return valeur;
}

/**
 * Vérifie les arguments à la frontière, dans l'ordre des paramètres (contrat) :
 * l'aléa, puis les dimensions de la carte, puis le rythme des demandes.
 *
 * Pourquoi un côté minimal : les cas limites sont posés à des endroits fixés
 * en quarts de la carte ; sur une carte de quelques cases, ils se
 * chevaucheraient ou sortiraient de la carte. On refuse plutôt que de rendre
 * des données sans leurs cas limites.
 *
 * @returns les dimensions et le rythme, vérifiés
 * @throws TypeError pour un mauvais type ; RangeError pour une valeur interdite
 * Complexité : O(1).
 */
function verifierArguments(alea: unknown, volumes: unknown): Parametres {
  if (typeof alea !== "object" || alea === null) {
    throw new TypeError(`${PIECE}l'aléa doit être un objet`);
  }
  if (typeof (alea as Alea).entier !== "function") {
    throw new TypeError(`${PIECE}l'aléa doit avoir une méthode entier`);
  }
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError(`${PIECE}les volumes doivent être un objet`);
  }
  const v = volumes as Volumes;
  const largeur = verifierEntier(v.largeurCarte, "la largeur de la carte", 1);
  const hauteur = verifierEntier(v.hauteurCarte, "la hauteur de la carte", 1);
  if (largeur < COTE_MIN || hauteur < COTE_MIN) {
    throw new RangeError(
      `${PIECE}la carte doit faire au moins ${COTE_MIN} x ${COTE_MIN} cases pour poser ses cas limites (reçu ${largeur} x ${hauteur})`,
    );
  }
  const chemins: unknown = v.chemins;
  if (typeof chemins !== "object" || chemins === null) {
    throw new TypeError(`${PIECE}le rythme des chemins doit être un objet`);
  }
  const rythme = chemins as Volumes["chemins"];
  const nombre = verifierEntier(rythme.nombre, "le nombre de demandes de chemin", 1);
  const tousLesTours = verifierEntier(rythme.tousLesTours, "le rythme des demandes de chemin", 1);
  return { largeur, hauteur, nombre, tousLesTours };
}

// =============================================================================
// Le relief : un bruit de valeur à deux niveaux
// =============================================================================

/**
 * Un bruit de valeur à une échelle : une grille de points tirés au hasard,
 * espacés de `echelle` cases, et entre les points une moyenne pondérée des
 * quatre coins (interpolation bilinéaire), comme le prototype sonde3-carte.ts.
 *
 * Pourquoi c'est un relief et pas du bruit : deux cases voisines sont
 * entourées des mêmes quatre points de grille, avec des poids presque égaux ;
 * leurs hauteurs sont donc proches. Les terrains forment des régions.
 *
 * Pourquoi tout en entiers : la case (x, y) est à fx = x mod echelle cases du
 * coin gauche ; au lieu de diviser par l'échelle, on garde les poids entiers
 * (echelle - fx) et fx. Le résultat vaut echelle² fois la moyenne, sans aucune
 * virgule : il est le même sur toutes les machines. Le plus grand résultat est
 * VALEUR_MAX_GRILLE x echelle², loin de la limite des entiers exacts (2^53).
 *
 * @param alea le flux d'aléa ; on tire les points ligne par ligne, toujours dans cet ordre
 * @param largeur nombre de colonnes de la carte
 * @param hauteur nombre de lignes de la carte
 * @param echelle écart entre deux points de la grille, en cases
 * @returns la hauteur de chaque case, rangée à l'indice y * largeur + x, de 0 à VALEUR_MAX_GRILLE x echelle²
 * Complexité : O(largeur x hauteur) ; (largeur / echelle + 2) x (hauteur / echelle + 2) tirages.
 */
function bruitDeValeur(alea: Alea, largeur: number, hauteur: number, echelle: number): number[] {
  // Assez de points pour que la case la plus à droite ait encore un coin à sa droite.
  const pointsX = Math.floor((largeur - 1) / echelle) + 2;
  const pointsY = Math.floor((hauteur - 1) / echelle) + 2;
  const grille: number[] = [];
  for (let i = 0; i < pointsX * pointsY; i++) grille.push(alea.entier(0, VALEUR_MAX_GRILLE));

  const hauteurs: number[] = [];
  for (let y = 0; y < hauteur; y++) {
    const gy = Math.floor(y / echelle);
    const fy = y - gy * echelle;
    for (let x = 0; x < largeur; x++) {
      const gx = Math.floor(x / echelle);
      const fx = x - gx * echelle;
      // Les quatre coins : en haut à gauche, en haut à droite, en bas à gauche, en bas à droite.
      const a = grille[gy * pointsX + gx] as number;
      const b = grille[gy * pointsX + gx + 1] as number;
      const c = grille[(gy + 1) * pointsX + gx] as number;
      const d = grille[(gy + 1) * pointsX + gx + 1] as number;
      hauteurs.push(
        a * (echelle - fx) * (echelle - fy) +
          b * fx * (echelle - fy) +
          c * (echelle - fx) * fy +
          d * fx * fy,
      );
    }
  }
  return hauteurs;
}

/**
 * Le relief : 7 dixièmes de grandes régions (échelle 32) et 3 dixièmes de
 * détails (échelle 8), comme le prototype.
 *
 * Pourquoi deux niveaux : les grandes régions font des lacs et des massifs,
 * les détails découpent leurs bords pour que la carte ne soit pas faite de
 * grosses taches lisses.
 *
 * Les deux bruits n'ont pas la même unité (ils valent echelle² fois leur
 * moyenne) : on multiplie chacun par l'echelle² de l'autre pour les ramener à
 * la même, puis on les pondère. Plus grande valeur : 10 x 65 535 x 32² x 8²,
 * environ 4 x 10^10, toujours un entier exact.
 *
 * @returns la hauteur de chaque case, un entier, à l'indice y * largeur + x
 * Complexité : O(largeur x hauteur).
 */
function relief(alea: Alea, largeur: number, hauteur: number): number[] {
  const grosse = bruitDeValeur(alea, largeur, hauteur, ECHELLE_GROSSE);
  const fine = bruitDeValeur(alea, largeur, hauteur, ECHELLE_FINE);
  const hauteurs: number[] = [];
  for (let i = 0; i < grosse.length; i++) {
    hauteurs.push(
      POIDS_GROSSE * (grosse[i] as number) * ECHELLE_FINE * ECHELLE_FINE +
        POIDS_FINE * (fine[i] as number) * ECHELLE_GROSSE * ECHELLE_GROSSE,
    );
  }
  return hauteurs;
}

// =============================================================================
// Les terrains : la coupe aux quantiles
// =============================================================================

/**
 * Donne un terrain à chaque case en coupant le relief aux quantiles : les 20 %
 * de cases les plus basses sont de l'eau, les 8 % suivantes du marais, et
 * ainsi de suite jusqu'aux 13 % les plus hautes, la montagne.
 *
 * Pourquoi des quantiles et pas des seuils fixes : un seuil fixe (« eau sous
 * 0,36 ») donne une part qui dépend du hasard et de la taille de la carte. Le
 * prototype en est la preuve : 22 % de cases infranchissables en 128 x 128 au
 * lieu d'un tiers, et le journal de l'équipe note déjà une première carte à 1
 * à 4 %. En classant les cases de la plus basse à la plus haute, on compte
 * exactement : les parts sont justes à toutes les échelles et pour toute graine.
 *
 * Comment : on trie les numéros des cases par hauteur (on ne touche pas au
 * tableau des hauteurs). Deux cases de même hauteur sont départagées par leur
 * numéro, pour que l'ordre ne dépende pas de la façon dont le tri est écrit.
 * La bande k s'arrête au rang total x (somme des parts jusqu'à k) / 100.
 *
 * @param hauteurs la hauteur de chaque case
 * @returns la lettre de terrain de chaque case, au même indice
 * Complexité : O(n log n) pour le tri, n = nombre de cases ; O(n) en mémoire.
 */
function couperAuxQuantiles(hauteurs: readonly number[]): LettreTerrain[] {
  const total = hauteurs.length;
  const ordre: number[] = [];
  for (let i = 0; i < total; i++) ordre.push(i);
  ordre.sort((i, j) => (hauteurs[i] as number) - (hauteurs[j] as number) || i - j);

  const terrains = new Array<LettreTerrain>(total);
  let rang = 0;
  let cumul = 0;
  for (const bande of BANDES) {
    cumul += bande.pourcent;
    const fin = Math.floor((total * cumul) / 100);
    for (; rang < fin; rang++) terrains[ordre[rang] as number] = bande.lettre;
  }
  return terrains;
}

// =============================================================================
// Les cas limites posés sur la carte
// =============================================================================

/**
 * Le point de la carte situé à (qx quarts de la largeur, qy quarts de la hauteur).
 *
 * @returns l'indice de la case, y * largeur + x
 */
function caseEnQuarts(largeur: number, hauteur: number, qx: number, qy: number): number {
  return Math.floor((hauteur * qy) / 4) * largeur + Math.floor((largeur * qx) / 4);
}

/**
 * Pose les îles : pour chaque centre, un carré de plaine de COTE_ILE cases
 * entouré d'un anneau d'eau d'une case.
 *
 * Pourquoi : le README veut un joueur inatteignable. Une case de plaine de
 * l'île ne touche que la plaine de l'île ou l'eau de l'anneau ; aucun monstre
 * hors de l'île ne peut donc y entrer. On le sait par construction, sans
 * calculer de chemin ni parcourir la carte.
 *
 * On écrase ce que le relief avait mis là : c'est voulu, une île est un cas
 * limite fabriqué exprès. Le motif déplace quelques dizaines de cases, sans
 * effet notable sur les parts de terrain.
 *
 * @param terrains les terrains, modifiés sur place
 * @returns les indices des centres des îles, dans l'ordre de ILES_EN_QUARTS
 * Complexité : O(nombre d'îles x (COTE_ILE + 2)²).
 */
function poserIles(terrains: LettreTerrain[], largeur: number, hauteur: number): number[] {
  const rayonPlaine = Math.floor(COTE_ILE / 2);
  const rayonAnneau = rayonPlaine + 1;
  const centres: number[] = [];
  for (const [qx, qy] of ILES_EN_QUARTS) {
    const centre = caseEnQuarts(largeur, hauteur, qx, qy);
    const cx = centre % largeur;
    const cy = Math.floor(centre / largeur);
    for (let dy = -rayonAnneau; dy <= rayonAnneau; dy++) {
      for (let dx = -rayonAnneau; dx <= rayonAnneau; dx++) {
        const dansLaPlaine = Math.abs(dx) <= rayonPlaine && Math.abs(dy) <= rayonPlaine;
        terrains[(cy + dy) * largeur + cx + dx] = dansLaPlaine
          ? LETTRE_TERRAIN.plaine
          : LETTRE_TERRAIN.eau;
      }
    }
    centres.push(centre);
  }
  return centres;
}

/**
 * Pose le motif du détour : sur une ligne, une case de plaine a, MARAIS_DU_MOTIF
 * cases de marais, une case de plaine b ; et sur la ligne du dessus, de la
 * plaine tout le long, de l'aplomb de a à l'aplomb de b.
 *
 *   P P P P P      <- le détour : plus long, mais 1 par pas
 *   a M M M b      <- la ligne droite : la plus courte, mais 8 par marais
 *
 * Calcul : la ligne droite fait 4 pas et coûte 8 + 8 + 8 + 1 = 25 ; le détour
 * (monter, longer, redescendre sur b) fait 6 pas et coûte 6. C'est le cas
 * limite du README : le chemin le plus court en cases n'est pas le moins
 * coûteux. Un algorithme qui compterait les pas au lieu des coûts se trompe.
 *
 * @param terrains les terrains, modifiés sur place
 * @returns les cases a (départ du monstre) et b (le joueur)
 * Complexité : O(MARAIS_DU_MOTIF).
 */
function poserMotifDetour(
  terrains: LettreTerrain[],
  largeur: number,
  hauteur: number,
): { a: number; b: number } {
  const centre = caseEnQuarts(largeur, hauteur, MOTIF_EN_QUARTS[0], MOTIF_EN_QUARTS[1]);
  const demi = Math.floor((MARAIS_DU_MOTIF + 1) / 2);
  const a = centre - demi;
  const b = a + MARAIS_DU_MOTIF + 1;
  for (let c = a; c <= b; c++) {
    terrains[c] = c === a || c === b ? LETTRE_TERRAIN.plaine : LETTRE_TERRAIN.marais;
    terrains[c - largeur] = LETTRE_TERRAIN.plaine;
  }
  return { a, b };
}

// =============================================================================
// Les demandes de chemin
// =============================================================================

/** Vrai si la case se traverse (coût non nul dans COUT_ENTREE). */
function franchissable(terrains: readonly LettreTerrain[], indice: number): boolean {
  return COUT_ENTREE[terrains[indice] as LettreTerrain] !== null;
}

/**
 * Tire une case à moins de DISTANCE_MAX_EXCLUE pas (distance de Manhattan) d'un
 * centre : un écart dx, puis un écart dy dans ce qu'il reste de pas. Elle peut
 * tomber hors de la carte : on rend alors -1 et l'appelant recommence.
 *
 * Pourquoi tirer ainsi : le prototype tirait dans un carré de 61 cases de côté,
 * jusqu'à 60 pas, alors que le README dit « moins de 30 cases ». Ici la
 * distance |dx| + |dy| est au plus 29 par construction.
 *
 * @returns l'indice de la case tirée, ou -1 si elle sort de la carte
 * Complexité : O(1) ; deux tirages, toujours.
 */
function tirerCaseProche(alea: Alea, largeur: number, hauteur: number, centre: number): number {
  const pasMax = DISTANCE_MAX_EXCLUE - 1;
  const dx = alea.entier(-pasMax, pasMax);
  const reste = pasMax - Math.abs(dx);
  const dy = alea.entier(-reste, reste);
  const x = (centre % largeur) + dx;
  const y = Math.floor(centre / largeur) + dy;
  if (x < 0 || y < 0 || x >= largeur || y >= hauteur) return -1;
  return y * largeur + x;
}

/** L'erreur levée quand ESSAIS_MAX tirages de suite ont échoué. */
function erreurEssais(quoi: string): Error {
  return new Error(`${PIECE}aucune case franchissable trouvée pour ${quoi} en ${ESSAIS_MAX} essais`);
}

/**
 * Tire un couple ordinaire monstre-joueur : deux cases franchissables
 * différentes, à moins de 30 pas l'une de l'autre.
 *
 * Chaque essai fait toujours les mêmes trois tirages (case du monstre, dx, dy),
 * qu'il réussisse ou non : l'ordre des tirages ne dépend que de la graine.
 *
 * @returns [case du monstre, case du joueur]
 * @throws Error si ESSAIS_MAX essais échouent de suite
 * Complexité : O(1) en moyenne, O(ESSAIS_MAX) au pire.
 */
function tirerCouple(
  alea: Alea,
  terrains: readonly LettreTerrain[],
  largeur: number,
  hauteur: number,
): [number, number] {
  for (let essai = 0; essai < ESSAIS_MAX; essai++) {
    const monstre = alea.entier(0, terrains.length - 1);
    const joueur = tirerCaseProche(alea, largeur, hauteur, monstre);
    if (joueur === -1 || joueur === monstre) continue;
    if (franchissable(terrains, monstre) && franchissable(terrains, joueur)) {
      return [monstre, joueur];
    }
  }
  throw erreurEssais("un couple monstre-joueur");
}

/**
 * Prépare les trois cas limites du README, dans un ordre fixe :
 * 1. un joueur au centre de la première île, et son monstre sur une case
 *    franchissable hors de l'île, à moins de 30 pas : il ne peut pas l'atteindre ;
 * 2. un monstre déjà sur la case de son joueur (chemin de longueur 0) ;
 * 3. le monstre en a et le joueur en b du motif du détour.
 *
 * Pour le cas 1, « hors de l'île » se lit sur la position : à plus de
 * rayonAnneau cases du centre en x ou en y, on est hors du carré de l'île et
 * de son anneau. Aucun chemin n'est calculé.
 *
 * Ces demandes sortent des fourchettes ordinaires (distance 0 pour le cas 2,
 * joueur inatteignable pour le cas 1) : c'est ce qui en fait des cas limites.
 *
 * @returns trois couples [case du monstre, case du joueur]
 * @throws Error si aucun monstre n'est trouvé près de l'île en ESSAIS_MAX essais
 * Complexité : O(1) en moyenne.
 */
function preparerCasLimites(
  alea: Alea,
  terrains: readonly LettreTerrain[],
  largeur: number,
  hauteur: number,
  iles: readonly number[],
  motif: { a: number; b: number },
): [number, number][] {
  const rayonAnneau = Math.floor(COTE_ILE / 2) + 1;
  const joueurIle = iles[0] as number;
  let monstreIle = -1;
  for (let essai = 0; essai < ESSAIS_MAX && monstreIle === -1; essai++) {
    const c = tirerCaseProche(alea, largeur, hauteur, joueurIle);
    if (c === -1 || !franchissable(terrains, c)) continue;
    const horsX = Math.abs((c % largeur) - (joueurIle % largeur)) > rayonAnneau;
    const horsY = Math.abs(Math.floor(c / largeur) - Math.floor(joueurIle / largeur)) > rayonAnneau;
    if (horsX || horsY) monstreIle = c;
  }
  if (monstreIle === -1) throw erreurEssais("le monstre du joueur sur l'île");

  const [surPlace] = tirerCouple(alea, terrains, largeur, hauteur);
  return [
    [monstreIle, joueurIle],
    [surPlace, surPlace],
    [motif.a, motif.b],
  ];
}

/**
 * Écrit les demandes de chemin, triées par tour : `nombre` demandes à chaque
 * tour multiple de `tousLesTours`, de 0 à NOMBRE_TOURS - 1. À la petite
 * échelle : 20 demandes à chacun des 400 tours, 8 000 en tout.
 *
 * Les trois premières demandes (tour 0 à la petite échelle) sont les cas
 * limites, à un endroit connu ; les autres sont des couples ordinaires.
 * Chaque demande a son propre monstre : l'identifiant est son numéro dans la
 * liste (un monstre par demande, le plus simple qui respecte le contrat).
 *
 * @returns les demandes, dans l'ordre où la boucle des tours les traite
 * @throws RangeError s'il y a moins de demandes que de cas limites
 * Complexité : O(nombre de demandes).
 */
function ecrireDemandes(
  alea: Alea,
  terrains: readonly LettreTerrain[],
  p: Parametres,
  iles: readonly number[],
  motif: { a: number; b: number },
): DemandeChemin[] {
  const toursAvecDemandes = Math.floor((NOMBRE_TOURS - 1) / p.tousLesTours) + 1;
  if (toursAvecDemandes * p.nombre < NOMBRE_CAS_LIMITES) {
    throw new RangeError(
      `${PIECE}il faut au moins ${NOMBRE_CAS_LIMITES} demandes de chemin pour poser les cas limites (reçu ${toursAvecDemandes * p.nombre})`,
    );
  }
  const casLimites = preparerCasLimites(alea, terrains, p.largeur, p.hauteur, iles, motif);
  const demandes: DemandeChemin[] = [];
  for (let tour = 0; tour < NOMBRE_TOURS; tour += p.tousLesTours) {
    for (let k = 0; k < p.nombre; k++) {
      const numero = demandes.length;
      const [caseMonstre, caseJoueur] =
        casLimites[numero] ?? tirerCouple(alea, terrains, p.largeur, p.hauteur);
      demandes.push({ tour, monstre: numero, caseMonstre, caseJoueur });
    }
  }
  return demandes;
}

// =============================================================================
// L'entrée du module
// =============================================================================

/**
 * Produit la carte et les demandes de chemin d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique3") et des volumes de l'échelle.
 *
 * Ordre des tirages, toujours le même : la grille du bruit à l'échelle 32, puis
 * celle de l'échelle 8, puis le monstre du joueur sur l'île, le monstre déjà
 * sur place, et enfin les demandes ordinaires une par une. Même graine, même
 * JSON, à l'octet près ; ni horloge, ni Math.random, ni nombre à virgule rendu.
 *
 * @param alea le flux d'aléa de la brique 3
 * @param volumes les volumes de l'échelle (largeurCarte, hauteurCarte, chemins) ; non modifiés
 * @returns la carte (une chaîne par ligne) et les demandes triées par tour
 * @throws TypeError pour un argument du mauvais type ; RangeError pour une
 * valeur interdite (dimension non entière ou sous 16, rythme non entier ou nul)
 * Complexité : O(n log n), n = nombre de cases (le tri de la coupe aux
 * quantiles), plus O(nombre de demandes).
 */
export const genererBrique3: GenererBrique3 = (alea, volumes) => {
  const p = verifierArguments(alea, volumes);
  const terrains = couperAuxQuantiles(relief(alea, p.largeur, p.hauteur));
  const iles = poserIles(terrains, p.largeur, p.hauteur);
  const motif = poserMotifDetour(terrains, p.largeur, p.hauteur);
  const demandesChemin = ecrireDemandes(alea, terrains, p, iles, motif);

  const lignes: string[] = [];
  for (let y = 0; y < p.hauteur; y++) {
    lignes.push(terrains.slice(y * p.largeur, (y + 1) * p.largeur).join(""));
  }
  const carte: Carte = { largeur: p.largeur, hauteur: p.hauteur, lignes };
  const donnees: DonneesBrique3 = { carte, demandesChemin };
  return donnees;
};

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts`

Remplacer :
```
  const largeur = verifierEntier(v.largeurCarte, "la largeur de la carte", 1);
  const hauteur = verifierEntier(v.hauteurCarte, "la hauteur de la carte", 1);
  if (largeur < COTE_MIN || hauteur < COTE_MIN) {
    throw new RangeError(
      `${PIECE}la carte doit faire au moins ${COTE_MIN} x ${COTE_MIN} cases pour poser ses cas limites (reçu ${largeur} x ${hauteur})`,
    );
  }
  const chemins
```

Par :
```
  const largeur = verifierEntier(v.largeurCarte, "la largeur de la carte", COTE_MIN);
  const hauteur = verifierEntier(v.hauteurCarte, "la hauteur de la carte", COTE_MIN);
  const chemins
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && npx biome check --write bench/generateur/brique3.ts; npm run verifier 2>&1 | tail -60
```

Résultat :

```
Checked 1 file in 39ms. Fixed 1 file.
ℹ ---------------------------------------------------------------------------------
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ ---------------------------------------------------------------------------------
ℹ bench                |        |          |         | 
ℹ  generateur          |        |          |         | 
ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
ℹ   brique1.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique2.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique3.ts         |  97.94 |    91.67 |   93.75 | 166-167 428-432 459 531-534
ℹ   brique4.ts         | 100.00 |   100.00 |  100.00 | 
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
ℹ ---------------------------------------------------------------------------------
ℹ all files            |  98.56 |    95.57 |   98.08 | 
ℹ ---------------------------------------------------------------------------------
ℹ end of coverage report

✖ failing tests:

test at tests/depot.test.ts:222:3
✖ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (4.905791ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  
  + [
  +   'bench/generateur/brique3.ts:559 aléa : Math random'
  + ]
  - []
  
      at TestContext.<anonymous> (file://~/Desktop/M2%20EFREI/Algorithmie%20comparative/nuit-blanche-studio/.claude/worktrees/issue-8/tests/depot.test.ts:226:12)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.start (node:internal/test_runner/test:1262:17)
      at node:internal/test_runner/test:1903:71
      at node:internal/per_context/primordials:504:82
      at new Promise (<anonymous>)
      at new SafePromise (node:internal/per_context/primordials:478:3)
      at node:internal/per_context/primordials:504:9
      at Array.map (<anonymous>) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ 'bench/generateur/brique3.ts:559 aléa : Math random' ],
    expected: [],
    operator: 'deepStrictEqual',
    diff: 'simple'
  
[… 122 caractères coupés à l'export]
```

### Réponse de l'agent (15:06:30 UTC)

The comment mentioning the forbidden function trips the repository scan; rewording it.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && sed -n '555,562p' bench/generateur/brique3.ts
```

Résultat :

```
 *
 * Ordre des tirages, toujours le même : la grille du bruit à l'échelle 32, puis
 * celle de l'échelle 8, puis le monstre du joueur sur l'île, le monstre déjà
 * sur place, et enfin les demandes ordinaires une par une. Même graine, même
 * JSON, à l'octet près ; ni horloge, ni Math.random, ni nombre à virgule rendu.
 *
 * @param alea le flux d'aléa de la brique 3
 * @param volumes les volumes de l'échelle (largeurCarte, hauteurCarte, chemins) ; non modifiés
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts`

Résultat :

```
555	 *
556	 * Ordre des tirages, toujours le même : la grille du bruit à l'échelle 32, puis
557	 * celle de l'échelle 8, puis le monstre du joueur sur l'île, le monstre déjà
558	 * sur place, et enfin les demandes ordinaires une par une. Même graine, même
559	 * JSON, à l'octet près ; ni horloge, ni Math.random, ni nombre à virgule rendu.
560	 *
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts`

Remplacer :
```
ni horloge, ni Math.random, ni nombre
```

Par :
```
ni horloge, ni tirage sans graine, ni nombre
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && npm run verifier 2>&1 | grep -E "^ℹ (tests|pass|fail)|brique3|✖|all files" ; cat > <tmp-session>/scratchpad/stats3.ts <<'EOF'
import { createHash } from "node:crypto";
import { creerAlea } from "../../../../../..<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/alea.ts";
import { genererBrique3 } from "../../../../../..<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/brique3.ts";
import { VOLUMES, type Volumes } from "../../../../../..<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/src/contrat.ts";
const P = VOLUMES.petite as Volumes;
const t0 = performance.now();
const a = JSON.stringify(genererBrique3(creerAlea(2026, "brique3"), P));
const t1 = performance.now();
const b = JSON.stringify(genererBrique3(creerAlea(2026, "brique3"), P));
const c = JSON.stringify(genererBrique3(creerAlea(2027, "brique3"), P));
const h = (s: string) => createHash("sha1").update(s).digest("hex");
console.log("identiques", a === b, h(a), h(b), "autre graine", h(c), "ms", (t1 - t0).toFixed(0));
const d = JSON.parse(a);
const n = d.carte.largeur * d.carte.hauteur; const cpt: Record<string, number> = {};
for (const l of d.carte.lignes) for (const ch of l) cpt[ch] = (cpt[ch] ?? 0) + 1;
for (const k of Object.keys(cpt)) console.log(k, cpt[k], (100 * cpt[k] / n).toFixed(2) + " %");
console.log("infranchissable", (100 * ((cpt.E ?? 0) + (cpt.R ?? 0)) / n).toFixed(2) + " %");
console.log("3 premières demandes", d.demandesChemin.slice(0, 3));
const meme = d.demandesChemin.filter((x: any) => x.caseMonstre === x.caseJoueur).length;
console.log("même case", meme);
const W = 128; const grand = { ...P, largeurCarte: 1280, hauteurCarte: 1280 };
const t2 = performance.now(); genererBrique3(creerAlea(2026, "brique3"), grand); console.log("1280x1280 ms", (performance.now() - t2).toFixed(0));
void W;
EOF
npx tsx <tmp-session>/scratchpad/stats3.ts
```

Résultat :

```
ℹ tests 95
ℹ pass 95
ℹ fail 0
ℹ   brique3.ts         |  97.94 |    91.67 |   93.75 | 166-167 428-432 459 531-534
ℹ  brique3-chemins     |        |          |         | 
ℹ all files            |  98.56 |    95.57 |   98.08 | 
identiques true d362be21cb05c77ed195b38fb6c7e61532a51ce8 d362be21cb05c77ed195b38fb6c7e61532a51ce8 autre graine 9935595418c2221892edcc91488e2a1c439f731f ms 10
F 3268 19.95 %
P 4434 27.06 %
C 1965 11.99 %
R 2130 13.00 %
M 1312 8.01 %
E 3275 19.99 %
infranchissable 32.99 %
3 premières demandes [
  { tour: 0, monstre: 0, caseMonstre: 2959, caseJoueur: 4128 },
  { tour: 0, monstre: 1, caseMonstre: 10552, caseJoueur: 10552 },
  { tour: 0, monstre: 2, caseMonstre: 12382, caseJoueur: 12386 }
]
même case 1
1280x1280 ms 560
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && npm run generer -- 2026 petite 2>&1 | tail -3; ls data/petite; shasum data/petite/*carte* data/petite/*chemin*; npm run generer -- 2026 petite >/dev/null 2>&1; shasum data/petite/*carte* data/petite/*chemin*; git status --short
```

Résultat :

```
> tsx bench/generer.ts 2026 petite

génération arrêtée : Générateur brique 1 : à implémenter (issue #7)
ls: data/petite: No such file or directory
(eval):1: no matches found: data/petite/*carte*
(eval):1: no matches found: data/petite/*carte*
 M bench/generateur/brique3.ts
```

### Réponse de l'agent (15:06:56 UTC)

The full entry point stops at brique 1 (still empty, issue #7), so the in-memory SHA check stands as the reproducibility proof. Committing and pushing.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git add bench/generateur/brique3.ts && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -F - <<'EOF'
feat(generateur): carte et demandes de chemin

Relief en bruit de valeur à deux niveaux (entiers), coupe aux quantiles
(33 % d'eau et de montagne), trois îles et le motif du détour posés à des
endroits connus, 20 demandes par tour dont les trois cas limites au tour 0.

Closes #8

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -q -u origin feat/8-generateur-carte-chemins 2>&1 | tail -2; git log --oneline -3
```

Résultat :

```
1645401 feat(generateur): carte et demandes de chemin
f5510d2 test(generateur): carte et demandes de chemin
7199291 feat(commande): commande unique npm run tout et scripts
```

### Réponse de l'agent (15:07:27 UTC)

J'ai écrit `bench/generateur/brique3.ts`. `npm run verifier` passe : lint, types, 95 tests sur 95, et une couverture de 97,9 % des lignes, 91,7 % des branches et 93,8 % des fonctions pour `brique3.ts`. Le commit `1645401 feat(generateur): carte et demandes de chemin` (avec `Closes #8`) est poussé sur `feat/8-generateur-carte-chemins`, au-dessus du commit de test `f5510d2`. C'est le seul fichier touché, et je n'ai pas modifié le test.

Deux appels avec la graine 2026 donnent le même JSON au caractère près (même SHA-1 `d362be21…`), et la graine 2027 en donne un autre. Je l'ai vérifié en mémoire seulement : `npm run generer -- 2026 petite` s'arrête encore sur « Générateur brique 1 : à implémenter (issue #7) », donc la comparaison des fichiers avec `shasum` attend l'issue #7.

## Les chiffres de la carte (graine 2026, 128 x 128)

| Terrain | Cases | Part |
|---|---|---|
| Eau (E) | 3 275 | 19,99 % |
| Marais (M) | 1 312 | 8,01 % |
| Plaine (P) | 4 434 | 27,06 % |
| Forêt (F) | 3 268 | 19,95 % |
| Colline (C) | 1 965 | 11,99 % |
| Montagne (R) | 2 130 | 13,00 % |

- **Cases infranchissables :** 32,99 %.
- **Les îles :** il y en a trois. Leurs centres sont (32, 32), (96, 32) et (32, 96), soit les cases 4128, 4192 et 12320. Chacune est un carré de plaine de 3 x 3 dans un anneau d'eau d'une case.
- **Le motif du détour :** sur la ligne 96, la plaine en x = 94 (case 12382), trois marais de x = 95 à 97, puis la plaine en x = 98 (case 12386). La ligne 95, de x = 94 à 98, est toute en plaine. La ligne droite fait 4 pas et coûte 25 ; le détour fait 6 pas et coûte 6.
- **Les demandes :** il y en a 8 000, 20 par tour. Les trois cas limites sont les trois premières, au tour 0, et chacun n'apparaît qu'une fois :
  - demande 0 : joueur sur l'île 4128, monstre en 2959, à 26 pas ;
  - demande 1 : monstre déjà sur la case du joueur (10552) ;
  - demande 2 : du début à la fin du motif du détour (12382 vers 12386).
- **Temps :** environ 10 ms pour la petite échelle, environ 0,6 s pour une carte de 1280 x 1280.

## Les fonctions

- **`verifierArguments` / `verifierEntier`** vérifient l'aléa (un objet avec une méthode `entier`), puis la largeur, la hauteur et le rythme, dans cet ordre. Le message commence par « Générateur brique 3 : ». Une mauvaise sorte de valeur lève une `TypeError`, une valeur interdite une `RangeError`. Complexité O(1).
- **`bruitDeValeur`** fabrique le relief à une échelle. Il tire une grille de valeurs de 0 à 65 535, puis fait la moyenne pondérée des quatre coins (interpolation bilinéaire). Le calcul reste en entiers : les poids sont `(échelle - fx)` et `fx`, sans division, donc le résultat est le même sur toutes les machines. Complexité O(n).
- **`relief`** mélange les deux échelles du prototype : échelle 32 de poids 7 dixièmes et échelle 8 de poids 3 dixièmes. Pour les ramener à la même unité, chaque bruit est multiplié par le carré de l'échelle de l'autre. Le plus grand résultat est d'environ 4 x 10^10, un entier encore exact.
- **`couperAuxQuantiles`** trie les numéros des cases par hauteur ; à hauteur égale, le numéro de case départage. Il donne ensuite les terrains par rang : les 20 % les plus basses en eau, puis 8 % de marais, et ainsi de suite. On prend des quantiles plutôt que des seuils fixes parce que les parts deviennent exactes à toutes les échelles. C'est l'erreur des 22 % du prototype, déjà notée dans le journal. Complexité O(n log n).
- **`poserIles`** et **`poserMotifDetour`** écrivent ces formes par-dessus le relief, aux positions données en quarts de la carte. Ils ne font aucun tirage.
- **`tirerCaseProche`** tire un écart dx de -29 à 29, puis dy dans les pas qui restent : la distance reste sous 30 par construction. Il rend -1 si la case sort de la carte.
- **`tirerCouple`** tire un couple ordinaire monstre-joueur : deux cases franchissables et différentes. Chaque essai fait toujours trois tirages, et après 1 000 essais ratés il lève une `Error`.
- **`preparerCasLimites`** prépare les trois cas limites. Pour l'île, le monstre est tiré à plus de 2 cases du centre en x ou en y, donc hors de l'île et de son anneau : aucun chemin n'est calculé.
- **`ecrireDemandes`** donne `nombre` demandes à chaque tour multiple de `tousLesTours`. Les trois premières sont les cas limites.

## Choix au-delà de la consigne, à valider par l'équipe

1. **Taille minimale de la carte : 16 x 16.** En dessous, c'est une `RangeError`, parce que les îles et le motif ne tiendraient pas sans se toucher. Le contrat permet une carte dès 1 x 1.
2. **Au moins 3 demandes en tout**, sinon `RangeError`, pour que les cas limites tiennent.
3. **Un monstre par demande :** l'identifiant est le numéro de la demande, de 0 à 7 999. Le cadrage ne dit rien sur ce point.
4. **Les parts de terrain :** eau 20, marais 8, plaine 27, forêt 20, colline 12, montagne 13. Seul « eau + montagne ≈ un tiers » vient du cadrage, le reste est mon choix.
5. **Rien ne plafonne des volumes énormes** (par exemple `nombre` à 1e9, ou une carte immense) : le testeur pourrait faire manquer de mémoire au générateur.
6. **Les seuils sont des rangs dans le tri,** pas des valeurs de hauteur tirées d'une copie triée comme le disait la consigne. Le résultat est le même et les comptes sont exacts même avec des hauteurs égales.
7. **Le scan des tirages sans graine de `tests/depot.test.ts`** refuse le mot « Math.random » même dans un commentaire. J'ai reformulé le commentaire.

**Ligne proposée pour `JOURNAL_IA.md` :** « 2 déc., brique 3, générateur de la carte (issue #8). Demandé : la carte en bruit de valeur coupée aux quantiles, les îles, le motif du détour, les demandes. Gardé : le relief entièrement en entiers, les quantiles (33,0 % de cases infranchissables), les cas limites aux trois premières demandes. Rejeté : les seuils fixes et le tirage dans un carré de 61 cases du prototype. Erreur trouvée : un commentaire qui citait le tirage sans graine faisait échouer le scan du dépôt. »
