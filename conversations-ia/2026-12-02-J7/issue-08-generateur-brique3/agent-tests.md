# Conversation IA - agent de tests (Claude Opus 5.5)

- Agent : agent de tests (Claude Opus 5.5)
- Effort : high
- Issue : #8 - Générateur, petite échelle : carte et demandes de chemin
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:57:23 UTC)

Tu es l'**agent de tests** de l'issue #8 (le générateur de données de la brique 3 : la carte et les demandes de chemin) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur (règles, prototypes du 29 novembre, paramètres de la brique 3) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8` (chemin avec espaces : guillemets). Branche `feat/8-generateur-carte-chemins`, qui part de la branche du contrat, pas encore fusionnée dans `main` : c'est voulu. Lance `npm ci`.

**Auteur des commits** (le responsable de la brique 3) : ajoute à chaque `git commit` l'option `--author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>"`.

## Ta mission

`gh issue view 8 -R RaptorZ99/nuit-blanche-studio`, puis dans `src/contrat.ts` : `Volumes`, `VOLUMES`, `Carte`, `LETTRE_TERRAIN`, `COUT_ENTREE`, `DemandeChemin`, `Alea`, `GenererBrique3`, `DonneesBrique3`. Regarde la fonction vide `bench/generateur/brique3.ts` et l'aléa `bench/generateur/alea.ts`. Lis `README.md` (« Les données », « Les cas limites ») et, dans `JOURNAL_IA.md`, l'erreur déjà trouvée sur la part de cases infranchissables.

Tu écris un seul fichier : `tests/generateur-brique3.test.ts`. Le test appelle le module avec `creerAlea(2026, "brique3")` et `VOLUMES.petite`, une seule fois quand c'est possible.

Ce que le test vérifie :
- **La carte** : largeur et hauteur des volumes (128 x 128 à la petite échelle) ; autant de lignes que la hauteur, chacune de la bonne longueur ; seulement les lettres du contrat ; les six terrains présents ; la part de cases infranchissables (eau et montagne) vaut environ un tiers, à une tolérance que tu justifies (c'est l'erreur déjà notée dans le journal : 1 à 4 %, puis 22 % dans le prototype) ; des marais au bord de l'eau (une forte part des marais touche l'eau par un côté, ou est à deux cases de l'eau : fixe le critère et dis pourquoi) ; les terrains forment des régions, pas un bruit case par case (une part élevée de cases a au moins un voisin du même terrain).
- **Les îles** : il existe au moins une île fabriquée exprès, c'est-à-dire un groupe de cases franchissables entièrement entouré d'eau. Le test a le droit de la chercher par un simple remplissage de proche en proche écrit dans le test (ce n'est pas un calcul de plus court chemin).
- **Les demandes** : 20 par tour, soit 8 000 sur 400 tours, triées par tour, tours dans [0, 400) ; cases dans la carte ; monstre et joueur sur des cases franchissables ; distance de Manhattan entre eux strictement inférieure à 30 ; identifiants de monstre entiers.
- **Les cas limites du README**, que le test retrouve dans les données : un joueur sur une île inatteignable (le remplissage de proche en proche depuis le monstre n'atteint pas le joueur), un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux (le motif posé exprès : entre les deux cases de la demande, la ligne droite ne traverse que des marais, et un détour de plaine existe ; le test compare la somme des coûts des deux trajets qu'il construit lui-même à la main, sans algorithme de chemin). Si le module doit dire où sont ces cas pour que le test les retrouve, regarde ce que le contrat prévoit ; sinon le test les cherche dans les demandes.
- **Reproductibilité** : même graine et même flux donnent des données identiques ; une autre graine donne une autre carte ; aucun nombre à virgule.
- Arguments mal formés selon ce que dit le contrat.

Les tests doivent échouer parce que la fonction vide lève « Générateur brique 3 : à implémenter (issue #8) ». `npm run lint` et `npm run types` passent. Commit `test(generateur): carte et demandes de chemin`, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git status && git log --oneline -5 && ls tests bench bench/generateur && gh issue view 8 -R RaptorZ99/nuit-blanche-studio && cat bench/generateur/brique3.ts bench/generateur/alea.ts
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && cat src/contrat.ts
```

Résultat :

```
On branch feat/8-generateur-carte-chemins
Your branch is up to date with 'origin/feat/2-contrat-briques-vides'.

nothing to commit, working tree clean
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
bench:
generateur
generer.ts
harness.ts
resultats
tout.ts

bench/generateur:
alea.ts
brique1.ts
brique2.ts
brique3.ts
brique4.ts

tests:
a-implementer.test.ts
alea.test.ts
depot.test.ts
generer.test.ts
tout.test.ts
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
| A (approuve) | Maxi
[… 11991 caractères coupés à l'export]
```

Résultat :

```
<persisted-output>
Output too large (36.1KB). Full output saved to: ~/.claude/projects/-Users-Workingplace-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/b1c30s7w9.txt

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && grep -n -i -E "Volumes|VOLUMES|Carte|LETTRE_TERRAIN|COUT_ENTREE|DemandeChemin|Alea\b|GenererBrique3|DonneesBrique3|Générateur|generat|Terrain|TOURS|DEMANDES" src/contrat.ts | head -80
```

Résultat :

```
4:// générateur écrit, la signature de chaque brique, celles du générateur, du
5:// harness et de la boucle des tours, et les constantes du cadrage. Il ne
17:// - Les indices et les tours se comptent à partir de 0.
21://   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
39:/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
40:export const NOMBRE_TOURS = 400;
43:export const TOURS_PAR_SECONDE = 20;
64: * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
78:// Les échelles et leurs volumes
88: * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
91: * 5 tours » donnerait 0,2, un nombre à virgule ; avec { nombre: 1, tousLesTours: 5 }
95:  /** Combien de demandes à chaque fois, entier d'au moins 1. */
97:  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
98:  tousLesTours: number;
102: * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
103: * Les générateurs les reçoivent en paramètre : aucun volume n'est écrit en dur
106:export interface Volumes {
115:  /** Largeur de la carte, en cases (brique 3). */
116:  largeurCarte: number;
117:  /** Hauteur de la carte, en cases (brique 3). */
118:  hauteurCarte: number;
119:  /** Rythme des demandes de chemin (brique 3). */
121:  /** Rythme des demandes de transfert (brique 4). */
130: * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
138:    recherches: { nombre: 1, tousLesTours: 5 },
140:    largeurCarte: 128,
141:    hauteurCarte: 128,
142:    chemins: { nombre: 20, tousLesTours: 1 },
143:    transferts: { nombre: 1, tousLesTours: 2 },
153:// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
155:// à tour égal, l'ordre du fichier est l'ordre où la boucle des tours les traite.
171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
191:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
235:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
247:/** Taille de la roue de la file à seaux : 12 000 tours, soit 10 minutes. */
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
289: * dans un éditeur, le 
[… 2083 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/src/contrat.ts`

Résultat :

```
76	
77	// =============================================================================
78	// Les échelles et leurs volumes
79	// =============================================================================
80	
81	/** Les trois échelles du cahier des charges. */
82	export type Echelle = "petite" | "moyenne" | "grande";
83	
84	/** Les échelles dans l'ordre, pour valider un argument de la ligne de commande. */
85	export const ECHELLES: readonly Echelle[] = ["petite", "moyenne", "grande"];
86	
87	/**
88	 * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
89	 *
90	 * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
91	 * 5 tours » donnerait 0,2, un nombre à virgule ; avec { nombre: 1, tousLesTours: 5 }
92	 * le texte du cahier des charges se lit tel quel et reste exact.
93	 */
94	export interface Rythme {
95	  /** Combien de demandes à chaque fois, entier d'au moins 1. */
96	  nombre: number;
97	  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
98	  tousLesTours: number;
99	}
100	
101	/**
102	 * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
103	 * Les générateurs les reçoivent en paramètre : aucun volume n'est écrit en dur
104	 * dans leur code, si bien que la même fonction sert aux trois échelles.
105	 */
106	export interface Volumes {
107	  /** Joueurs connectés en même temps : le nombre que le client veut connaître. */
108	  joueursConnectes: number;
109	  /** Comptes inscrits (brique 1). */
110	  comptes: number;
111	  /** Rythme des recherches de pseudo (brique 1). */
112	  recherches: Rythme;
113	  /** Minuteries en cours au tour 0 (brique 2). */
114	  minuteries: number;
115	  /** Largeur de la carte, en cases (brique 3). */
116	  largeurCarte: number;
117	  /** Hauteur de la carte, en cases (brique 3). */
118	  hauteurCarte: number;
119	  /** Rythme des demandes de chemin (brique 3). */
120	  chemins: Rythme;
121	  /** Rythme des demandes de transfert (brique 4). */
122	  transferts: Rythme;
123	  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124	  objetsParCoffreMin: number;
125	  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
126	  objetsParCoffreMax: number;
127	}
128	
129	/**
130	 * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
131	 * la grande sont un ticket du sprint 2 ; tant qu'elles manquent ici, la
132	 * commande unique les refuse (« prévues au sprint 2 »).
133	 */
134	export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
135	  petite: {
136	    joueursConnectes: 5_000,
137	    comptes: 50_000,
138	    recherches: { nombre: 1, tousLesTours: 5 },
139	    minuteries: 50_000,
140	    largeurCarte: 128,
141	    hauteurCarte: 128,
142	    chemins: { nombre: 20, tousLesTours: 1 },
143	    transferts: { nombre: 1, tousLesTours: 2 },
144	    objetsParCoffreMin: 10,
145	    objetsParCoffreMax: 50,
146	  },
147	};
148	
149	// ===============================
[… 833 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/src/contrat.ts`

Résultat :

```
248	export const TAILLE_ROUE = 12_000;
249	
250	// --- Brique 3 : la carte et les demandes de chemin ---------------------------
251	
252	/**
253	 * La lettre de chaque terrain sur la carte.
254	 * La montagne est « R » (comme roc) parce que « M » est déjà le marais.
255	 */
256	export const LETTRE_TERRAIN = {
257	  plaine: "P",
258	  foret: "F",
259	  colline: "C",
260	  marais: "M",
261	  eau: "E",
262	  montagne: "R",
263	} as const;
264	
265	/** Une lettre de terrain : P, F, C, M, E ou R. */
266	export type LettreTerrain = "P" | "F" | "C" | "M" | "E" | "R";
267	
268	/**
269	 * Le coût d'un pas qui entre dans une case de ce terrain ; null : infranchissable.
270	 *
271	 * Le coût est celui de la case d'arrivée : aller de la plaine au marais coûte 8,
272	 * revenir coûte 1. Le réseau des cases est donc orienté. Pour savoir si un
273	 * caractère est une lettre de terrain, utiliser Object.hasOwn(COUT_ENTREE, c),
274	 * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
275	 */
276	export const COUT_ENTREE: Readonly<Record<LettreTerrain, number | null>> = {
277	  P: 1,
278	  F: 3,
279	  C: 5,
280	  M: 8,
281	  E: null,
282	  R: null,
283	};
284	
285	/**
286	 * La carte : un rectangle de cases, un caractère de terrain par case.
287	 *
288	 * `lignes[y][x]` est le terrain de la case de colonne x et de ligne y. Ouvert
289	 * dans un éditeur, le fichier montre la carte telle quelle, une ligne par ligne.
290	 *
291	 * Partout ailleurs, une case se désigne par un seul entier, son indice :
292	 * `y * largeur + x`, de 0 à largeur * hauteur - 1. On retrouve x = indice % largeur
293	 * et y = Math.floor(indice / largeur). Une case a au plus quatre voisines (haut,
294	 * bas, gauche, droite) ; la carte ne boucle pas : à droite de x = largeur - 1 il
295	 * n'y a rien, même si l'indice + 1 existe (c'est la ligne suivante).
296	 */
297	export interface Carte {
298	  /** Nombre de colonnes, entier d'au moins 1. */
299	  largeur: number;
300	  /** Nombre de lignes, entier d'au moins 1. */
301	  hauteur: number;
302	  /** `hauteur` chaînes de `largeur` lettres de terrain chacune. */
303	  lignes: string[];
304	}
305	
306	/** Une demande de chemin : un monstre en chasse veut rejoindre son joueur. */
307	export interface DemandeChemin {
308	  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
309	  tour: number;
310	  /** Identifiant du monstre, entier d'au moins 0. */
311	  monstre: number;
312	  /** Indice de la case du monstre (le départ). */
313	  caseMonstre: number;
314	  /** Indice de la case du joueur poursuivi (l'arrivée). */
315	  caseJoueur: number;
316	}
317	
318	// --- Brique 4 : les coffres et les demandes de transfert ---------------------
319	
320	/** La rareté d'un objet. */
321	export type Rarete = "commun" | "rare" | "epique" | "legendaire";
322	
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/src/contrat.ts`

Résultat :

```
575	}
576	
577	/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
578	export interface ChercheurDeChemin {
579	  /**
580	   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
581	   *
582	   * Plusieurs chemins peuvent avoir le même coût : n'importe lequel convient.
583	   * Deux recherches de suite ne se polluent pas (même réponse, quel que soit
584	   * l'ordre des demandes).
585	   *
586	   * Erreurs :
587	   * - case qui n'est pas un nombre : TypeError « Brique 3 : une case doit être un nombre » ;
588	   * - case qui n'est pas un entier de 0 à largeur * hauteur - 1 : RangeError
589	   *   « Brique 3 : la case <c> est hors de la carte ».
590	   *
591	   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
592	   * ou case d'arrivée infranchissable)
593	   */
594	  chercher(depart: number, arrivee: number): Chemin | null;
595	}
596	
597	/**
598	 * Fabrique de la brique 3 : reçoit la carte une fois, hors du tour. Les
599	 * tableaux de travail s'allouent ici, une seule fois : aucune recherche ne
600	 * remet à zéro un tableau de toute la carte.
601	 *
602	 * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
603	 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; dimensions qui
604	 * ne sont pas des entiers d'au moins 1, nombre ou longueur de lignes faux, lettre
605	 * inconnue : RangeError, message qui commence par « Brique 3 : ».
606	 */
607	export type CreerChercheurDeChemin = (carte: Carte) => ChercheurDeChemin;
608	
609	// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------
610	
611	/** Le choix d'objets d'un transfert. */
612	export interface ChoixTransfert {
613	  /** Indices des objets choisis dans `coffre.objets`, en ordre croissant, sans doublon. */
614	  indices: number[];
615	  /** Somme de leurs poids, en hectogrammes ; jamais plus que la capacité. */
616	  poidsTotal: number;
617	  /** Somme de leurs valeurs dans la ville d'arrivée, en pièces d'or. */
618	  valeurTotale: number;
619	}
620	
621	/**
622	 * La brique 4 : choisit les objets du coffre à emporter vers la ville
623	 * d'arrivée sans dépasser la capacité, pour la plus grande valeur de revente.
624	 *
625	 * - Un coffre vide ou une capacité nulle : aucun objet, poids 0, valeur 0.
626	 * - Le glouton, à ratio valeur / poids égal, prend d'abord l'objet de plus
627	 *   grande valeur, puis celui de plus petit indice.
628	 * - Seuls le poids et la valeur dans la ville d'arrivée comptent : le nom et
629	 *   la rareté ne sont pas lus.
630	 *
631	 * Erreurs, dans cet ordre :
632	 * - coffre qui n'est pas un objet avec un tableau `objets` : TypeError
633	 *   « Brique 4 : le coffre est mal formé » ;
634	 * - ville d'arrivée qui n'est pas une chaîne : TypeError
635	 *   « Brique 4 : la ville d'arrivée doit être une chaîne » ;
636	 * - capacité qui n'est pas un nombre : TypeError
637	 *   « Brique 4 : la capacité doit être un nombre » ;

[… 5033 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && grep -n -i -E "carte|chemin|île|ile |marais|tiers|cas limite" README.md | head -40; echo ====; grep -n -i -E "infranchiss|tiers|22 %|carte" JOURNAL_IA.md; echo ===; cat package.json | head -40; ls ..; ls ../issue-7/tests ../issue-9/tests 2>/dev/null
```

Résultat :

```
34:| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Minuteries | Carte | Chemins par tour | Transferts par tour, objets dans le coffre |
49:- Les minuteries : la moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. À chaque tour, 60 % des minuteries déclenchées sont réarmées, une minuterie sur 1 000 est reportée et une sur 5 000 est annulée.
50:- La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre.
53:Les cas limites, présents dès la petite échelle :
57:- Brique 3 : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
62:- `src/` : une brique par dossier (`brique1-recherche`, `brique2-minuteries`, `brique3-chemins`, `brique4-transfert`) et `serveur/`, la boucle des tours qui assemble les quatre briques.
====
10:- Une erreur de l'IA trouvée : sa première carte de prototype n'avait que 1 à 4 % de cases infranchissables, ce qui rendait les chemins trop faciles ; corrigée à environ un tiers.
===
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
}
issue-1
issue-10
issue-11
issue-2
issue-3
issue-4
issue-5
issue-6
issue-7
issue-8
issue-9
../issue-7/tests:
a-implementer.test.ts
alea.test.ts
depot.test.ts
generer.test.ts
tout.test.ts

../issue-9/tests:
a-implementer.test.ts
alea.test.ts
depot.test.ts
generer.test.ts
tout.test.ts
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && sed -n 1,80p tests/generer.test.ts; echo ====; cat src/a-implementer.ts; echo ===; grep -n -i "brique3\|volumes\|alea" bench/generer.ts | head -30; echo; cat "<tmp-session>/scratchpad/prototypes/sonde3-carte.ts"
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

====
// L'aide des fonctions vides (issue #2).
//
// Règle de l
[… 6951 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && (npm ci --silent >/dev/null 2>&1; echo ci=$?) && mkdir -p "<tmp-session>/scratchpad/b3" && cat > "<tmp-session>/scratchpad/b3/calib.ts" <<'EOF'
import { creerAlea } from "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/bench/generateur/alea.ts";
for (const graine of [2026, 1, 7, 99, 12345]) {
const alea = creerAlea(graine, "brique3");
const L = 128, H = 128, V = L * H;
function bruit(e: number) { const g = Math.ceil(L / e) + 2; const gr: number[] = []; for (let i = 0; i < g * g; i++) gr.push(alea.reel());
  const out = new Float64Array(V); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const gx = x / e, gy = y / e, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  const a = gr[y0*g+x0]!, b = gr[y0*g+x0+1]!, c = gr[(y0+1)*g+x0]!, d = gr[(y0+1)*g+x0+1]!; out[y*L+x] = (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy; } return out; }
const b1 = bruit(32), b2 = bruit(8); const h = new Float64Array(V); for (let i = 0; i < V; i++) h[i] = 0.7*b1[i]! + 0.3*b2[i]!;
const ordre = Array.from({length: V}, (_, i) => i).sort((a, b) => h[a]! - h[b]!);
const parts: [string, number][] = [["E", 0.20], ["M", 0.08], ["P", 0.30], ["F", 0.20], ["C", 0.09], ["R", 0.13]];
const t = new Array<string>(V); let k = 0; for (const [l, p] of parts) { const n = Math.round(p * V); for (let j = 0; j < n && k < V; j++) t[ordre[k++]!] = l; } while (k < V) t[ordre[k++]!] = "R";
const at = (x: number, y: number) => (x < 0 || y < 0 || x >= L || y >= H) ? "" : t[y*L+x]!;
let m = 0, m1 = 0, m2 = 0, m3 = 0, same = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const c = at(x, y);
  if (at(x-1,y)===c||at(x+1,y)===c||at(x,y-1)===c||at(x,y+1)===c) same++;
  if (c !== "M") continue; m++; let d = 99;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx)+Math.abs(dy) <= 3 && at(x+dx,y+dy)==="E") d = Math.min(d, Math.abs(dx)+Math.abs(dy));
  if (d<=1) m1++; if (d<=2) m2++; if (d<=3) m3++; }
console.log(graine, "marais", m, "d1", (m1/m).toFixed(3), "d2", (m2/m).toFixed(3), "d3", (m3/m).toFixed(3), "regions", (same/V).toFixed(4));
}
EOF
node "<tmp-session>/scratchpad/b3/calib.ts"
```

Résultat :

```
ci=0
2026 marais 1311 d1 0.445 d2 0.730 d3 0.845 regions 0.9992
1 marais 1311 d1 0.488 d2 0.809 d3 0.903 regions 0.9988
7 marais 1311 d1 0.423 d2 0.706 d3 0.826 regions 0.9990
99 marais 1311 d1 0.446 d2 0.780 d3 0.910 regions 0.9988
12345 marais 1311 d1 0.463 d2 0.748 d3 0.876 regions 0.9991
```

### Outil : Bash

```bash
cd "<tmp-session>/scratchpad/b3" && python3 - <<'EOF'
s=open('calib.ts').read()
s=s.replace('["E", 0.20], ["M", 0.08], ["P", 0.30]','["E", PE], ["M", PM], ["P", 0.58-PE-PM]')
s=s.replace('for (const graine of [2026, 1, 7, 99, 12345]) {','for (const [PE,PM] of [[0.2,0.06],[0.2,0.10],[0.15,0.12],[0.25,0.08]]) for (const graine of [2026, 7]) {')
s=s.replace('if (c !== "M") continue;','if (c === "F") { let n=false; for (let dy=-2;dy<=2;dy++) for (let dx=-2;dx<=2;dx++) if (Math.abs(dx)+Math.abs(dy)<=2 && at(x+dx,y+dy)==="E") n=true; if(n) fn++; ft++; }\n  if (c !== "M") continue;')
s=s.replace('let m = 0,','let fn=0, ft=0; let m = 0,')
s=s.replace('console.log(graine,','console.log(PE,PM,graine,"foret d2",(fn/ft).toFixed(3),')
open('calib2.ts','w').write(s)
EOF
node calib2.ts
```

Résultat :

```
0.2 0.06 2026 foret d2 0.000 marais 983 d1 0.572 d2 0.815 d3 0.893 regions 0.9977
0.2 0.06 7 foret d2 0.000 marais 983 d1 0.553 d2 0.808 d3 0.891 regions 0.9976
0.2 0.1 2026 foret d2 0.000 marais 1638 d1 0.357 d2 0.643 d3 0.778 regions 0.9995
0.2 0.1 7 foret d2 0.000 marais 1638 d1 0.338 d2 0.616 d3 0.759 regions 0.9993
0.15 0.12 2026 foret d2 0.000 marais 1966 d1 0.267 d2 0.525 d3 0.685 regions 0.9998
0.15 0.12 7 foret d2 0.000 marais 1966 d1 0.250 d2 0.494 d3 0.669 regions 0.9997
0.25 0.08 2026 foret d2 0.000 marais 1311 d1 0.490 d2 0.786 d3 0.920 regions 0.9990
0.25 0.08 7 foret d2 0.000 marais 1311 d1 0.473 d2 0.744 d3 0.858 regions 0.9984
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && cat biome.json && sed -n 1,40p tests/alea.test.ts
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
// Tests de l'aléa à graine (bench/generateur/alea.ts, issue #2).
//
// Ce qu'on protège : « même graine, mêmes empreintes » (CLAUDE.md). Si l'aléa
// change d'une machine à l'autre, ou si le générateur d'une brique décale les
// tirages d'une autre, les fichiers de données changent et les mesures ne se
// comparent plus. Chaque test tire ses nombres avec une graine fixe : il donne
// le même verdict à chaque lancement, il ne peut pas « clignoter ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";

/** Tire n réels d'un aléa : de quoi comparer deux suites d'un coup d'œil. */
function tirerReels(alea: { reel(): number }, n: number): number[] {
  const suite: number[] = [];
  for (let i = 0; i < n; i++) suite.push(alea.reel());
  return suite;
}

describe("la reproductibilité", () => {
  test("même graine et même flux donnent la même suite", () => {
    assert.deepEqual(
      tirerReels(creerAlea(2026, "brique1"), 1000),
      tirerReels(creerAlea(2026, "brique1"), 1000),
    );
  });

  test("deux graines voisines donnent des suites différentes", () => {
    assert.notDeepEqual(
      tirerReels(creerAlea(2026, "brique1"), 20),
      tirerReels(creerAlea(2027, "brique1"), 20),
    );
  });

  test("les premiers tirages sont figés, sur toute machine", () => {
    // Valeurs relevées sur la première version de l'aléa. Si ce test casse,
    // l'aléa a changé : toutes les données générées changent avec lui, et les
    // mesures déjà faites ne se comparent plus. C'est une décision d'équipe.
    const alea = creerAlea(2026, "brique1");
    assert.deepEqual(
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/tests/generateur-brique3.test.ts`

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
  COUT_ENTREE,
  type Carte,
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
function voisines(carte: Carte, indice: number): number[] {
  const x = indice % carte.largeur;
  const y = Math.floor(indice / carte.largeur);
  const liste: number[] = [];
  if (y > 0) liste.push(indice - carte.largeur);
  if (y < carte.hauteur - 1) liste.push(indice + carte.largeur);
  if (x > 0) liste.push(indice - 1);
  if (x < carte.largeur - 1) liste.push(indice + 1);
  return liste;
}

/** Distance de Manhattan entre deux cases : |dx| + |dy|, le nombre minimal de pas. */
function manhattan(carte: Carte, a: number, b: number): number {
  const dx = Math.abs((a % carte.largeur) - (b % carte.largeur));
  const dy = Math.abs(Math.floor(a / carte.largeur) - Math.floor(b / carte.largeur));
  return dx + dy;
}

/**
 * Les groupes de cases franchissables qui se touchent, par remplissage de
 * proche en proche (une pile, comme le pot de peinture d'un logiciel de dessin).
 *
 * Ce n'est pas un plus court chemin : on ne regarde aucun coût, seulement
 * « on peut passer d'une case à sa voisine ». Comme toute case franchissable
 * se traverse dans les deux sens, deux cases du même groupe se rejoignent, deux
 * cases de groupes différents jamais.
 *
 * @returns pour chaque case, le numéro de son groupe, ou -1 si elle est infranchissable
 * Complexité : O(largeur x hauteur), chaque case entre une fois dans la pile.
 */
function groupes(carte: Carte): Int32Array {
  const total = carte.largeur * carte.hauteur;
  const groupe = new Int32Array(total).fill(-1);
  let numero = 0;
  for (let depart = 0; depart < total; depart++) {
    if (groupe[depart] !== -1 || !franchissable(terrainDeCase(carte, depart))) continue;
    const pile = [depart];
    groupe[depart] = numero;
    while (pile.length > 0) {
      const c = pile.pop() as number;
      for (const v of voisines(carte, c)) {
        if (groupe[v] === -1 && franchissable(terrainDeCase(carte, v))) {
          groupe[v] = numero;
          pile.push(v);
        }
      }
    }
    numero++;
  }
  return groupe;
}

/**
 * Les groupes qui sont des îles : aucune case au bord de la carte, et toute
 * case voisine qui n'est pas du groupe est de l'eau (« entièrement entouré d'eau »).
 *
 * Pourquoi exclure le bord : au-delà du bord il n'y a rien, pas de l'eau ; un
 * groupe collé au bord n'est pas une île au sens du README.
 *
 * @returns l'ensemble des numéros de groupe qui sont des îles
 * Complexité : O(largeur x hauteur).
 */
function iles(carte: Carte, groupe: Int32Array): Set<number> {
  const pasIle = new Set<number>();
  const vus = new Set<number>();
  for (let c = 0; c < groupe.length; c++) {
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
function detourEnU(carte: Carte, a: number, b: number, ecart: number, cote: number): number[] | null {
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
  trajet.push(...ligneDroite(carte, coinB, b).slice(1));
  return trajet;
}

/**
 * Cherche dans les demandes le motif « le plus court en cases n'est pas le
 * moins coûteux » : monstre et joueur sur la même ligne ou la même colonne, à
 * au moins 2 cases ; toutes les cases entre eux sont des marais ; et un détour
 * en U (écart de 1 à 3 cases, d'un côté ou de l'autre) dont toutes les cases
 * intérieures sont de la plaine coûte moins cher que la ligne droite.
 *
 * Calcul type, motif de longueur 4 (a, M, M, M, b avec b en plaine), écart 1 :
 * ligne droite : 8 + 8 + 8 + 1 = 25 ; détour : 1 (monter) + 4 x 1 (longer)
 * + 1 (descendre sur b) = 6. Le détour a 6 pas contre 4, mais coûte 6 contre 25.
 *
 * @returns la demande trouvée et les coûts des deux trajets, ou null
 */
function trouverMotifDetour(
  carte: Carte,
  demandes: DonneesBrique3["demandesChemin"],
): { coutDroit: number; coutDetour: number; pasDroit: number; pasDetour: number } | null {
  for (const d of demandes) {
    const a = d.caseMonstre;
    const b = d.caseJoueur;
    const memeLigne = Math.floor(a / carte.largeur) === Math.floor(b / carte.largeur);
    const memeColonne = a % carte.largeur === b % carte.largeur;
    if ((!memeLigne && !memeColonne) || manhattan(carte, a, b) < 2) continue;
    const droit = ligneDroite(carte, a, b);
    const entre = droit.slice(1, -1);
    if (!entre.every((c) => terrainDeCase(carte, c) === LETTRE_TERRAIN.marais)) continue;
    for (let ecart = 1; ecart <= 3; ecart++) {
      for (const cote of [1, -1]) {
        const detour = detourEnU(carte, a, b, ecart, cote);
        if (detour === null) continue;
        const interieur = detour.slice(1, -1);
        if (!interieur.every((c) => terrainDeCase(carte, c) === LETTRE_TERRAIN.plaine)) continue;
        const coutDroit = coutTrajet(carte, droit);
        const coutDetour = coutTrajet(carte, detour);
        if (coutDetour < coutDroit) {
          return { coutDroit, coutDetour, pasDroit: droit.length - 1, pasDetour: detour.length - 1 };
        }
      }
    }
  }
  return null;
}

/** Vrai si toute valeur numérique de l'objet, à toute profondeur, est un entier. */
function queDesEntiers(valeur: unknown): boolean {
  if (typeof valeur === "number") return Number.isSafeInteger(valeur);
  if (Array.isArray(valeur)) return valeur.every(queDesEntiers);
  if (typeof valeur === "object" && valeur !== null) {
    return Object.values(valeur).every(queDesEntiers);
  }
  return true;
}

describe("la carte", () => {
  test("a les dimensions des volumes : 128 x 128 à la petite échelle", () => {
    const { carte } = donnees();
    assert.equal(carte.largeur, PETITE.largeurCarte);
    assert.equal(carte.hauteur, PETITE.hauteurCarte);
    assert.equal(carte.largeur, 128);
    assert.equal(carte.hauteur, 128);
  });

  test("a autant de lignes que sa hauteur, chacune de la largeur de la carte", () => {
    const { carte } = donnees();
    assert.equal(carte.lignes.length, carte.hauteur);
    for (const ligne of carte.lignes) assert.equal(ligne.length, carte.largeur);
  });

  test("n'a que des lettres du contrat, et les six terrains y sont", () => {
    const { carte } = donnees();
    const comptes = new Map<string, number>();
    for (const ligne of carte.lignes) {
      for (const c of ligne) {
        assert.ok(Object.hasOwn(COUT_ENTREE, c), `lettre inconnue « ${c} »`);
        comptes.set(c, (comptes.get(c) ?? 0) + 1);
      }
    }
    for (const lettre of Object.values(LETTRE_TERRAIN)) {
      assert.ok((comptes.get(lettre) ?? 0) > 0, `le terrain ${lettre} manque`);
    }
  });

  test("a environ un tiers de cases infranchissables (eau et montagne)", () => {
    // Tolérance : 1/3 à 3 points près, soit de 30,3 % à 36,3 % (491 cases sur
    // 16 384). Les parts de terrain sont coupées aux quantiles du bruit, donc
    // exactes ; seules les îles et le motif du détour, posés ensuite, déplacent
    // quelques dizaines de cases. 3 points laissent de la marge à ces motifs
    // et rejettent net les deux erreurs connues (1 à 4 %, puis 22 %).
    const { carte } = donnees();
    let infranchissables = 0;
    for (const ligne of carte.lignes) {
      for (const c of ligne) if (!franchissable(c as LettreTerrain)) infranchissables++;
    }
    const part = infranchissables / (carte.largeur * carte.hauteur);
    assert.ok(Math.abs(part - 1 / 3) <= 0.03, `part infranchissable ${part}, attendu 1/3 ± 0,03`);
  });

  test("a ses marais au bord de l'eau", () => {
    // Critère : un marais est « au bord de l'eau » s'il y a de l'eau à 2 pas au
    // plus (distance de Manhattan 1 ou 2 : il touche l'eau par un côté, ou une
    // seule case l'en sépare). Il en faut au moins 60 %.
    //
    // Pourquoi 2 pas et 60 % : coupé aux quantiles, le marais est la bande juste
    // au-dessus de l'eau, mais une bande, pas un liseré d'une case ; là où le
    // relief est plat, elle s'élargit. Sur le bruit du prototype (128 x 128,
    // 8 % de marais, 20 % d'eau), 42 à 49 % des marais touchent l'eau, 71 à 81 %
    // sont à 2 pas au plus, selon la graine. 60 % laisse cette marge et refuse
    // un marais rangé ailleurs dans l'ordre des bandes.
    //
    // Et pour refuser un tirage case par case (où tout terrain finit près de
    // l'eau), on compare avec la forêt, deux bandes plus haut : elle doit être
    // nettement moins souvent près de l'eau que le marais.
    const { carte } = donnees();
    const prochesDeLEau = (lettre: LettreTerrain): number => {
      let total = 0;
      let proches = 0;
      for (let y = 0; y < carte.hauteur; y++) {
        for (let x = 0; x < carte.largeur; x++) {
          if (terrain(carte, x, y) !== lettre) continue;
          total++;
          let eau = false;
          for (let dy = -2; dy <= 2 && !eau; dy++) {
            for (let dx = -2; dx <= 2 && !eau; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              if (nx < 0 || ny < 0 || nx >= carte.largeur || ny >= carte.hauteur) continue;
              if (terrain(carte, nx, ny) === LETTRE_TERRAIN.eau) eau = true;
            }
          }
          if (eau) proches++;
        }
      }
      return proches / total;
    };
    const marais = prochesDeLEau(LETTRE_TERRAIN.marais);
    const foret = prochesDeLEau(LETTRE_TERRAIN.foret);
    assert.ok(marais >= 0.6, `${marais} des marais à 2 pas de l'eau, attendu au moins 0,6`);
    assert.ok(foret <= marais / 2, `forêt près de l'eau ${foret}, marais ${marais}`);
  });

  test("forme des régions, pas un bruit case par case", () => {
    // Si chaque case était tirée seule, une case aurait une voisine du même
    // terrain avec une chance d'environ 1 - (5/6)^4 ≈ 52 % (six terrains à parts
    // égales, quatre voisines). Avec des régions, presque toutes en ont une
    // (99,8 % et plus sur le bruit du prototype). On exige 90 %.
    const { carte } = donnees();
    let avecVoisineSemblable = 0;
    const total = carte.largeur * carte.hauteur;
    for (let c = 0; c < total; c++) {
      const t = terrainDeCase(carte, c);
      if (voisines(carte, c).some((v) => terrainDeCase(carte, v) === t)) avecVoisineSemblable++;
    }
    const part = avecVoisineSemblable / total;
    assert.ok(part >= 0.9, `${part} des cases ont une voisine du même terrain, attendu 0,9`);
  });

  test("a au moins une île : un groupe franchissable entièrement entouré d'eau", () => {
    const { carte } = donnees();
    assert.ok(iles(carte, groupes(carte)).size >= 1, "aucune île sur la carte");
  });
});

describe("les demandes de chemin", () => {
  test("20 par tour sur 400 tours : 8 000, triées par tour", () => {
    // NOMBRE_TOURS x nombre / tousLesTours = 400 x 20 / 1 = 8 000.
    const { demandesChemin } = donnees();
    const parTour = PETITE.chemins.nombre / PETITE.chemins.tousLesTours;
    assert.equal(demandesChemin.length, (NOMBRE_TOURS * PETITE.chemins.nombre) / PETITE.chemins.tousLesTours);
    assert.equal(demandesChemin.length, 8_000);
    const compte = new Array<number>(NOMBRE_TOURS).fill(0);
    let precedent = 0;
    for (const d of demandesChemin) {
      assert.ok(Number.isSafeInteger(d.tour), `tour ${d.tour} non entier`);
      assert.ok(d.tour >= 0 && d.tour < NOMBRE_TOURS, `tour ${d.tour} hors de [0, 400)`);
      assert.ok(d.tour >= precedent, `tour ${d.tour} après le tour ${precedent} : pas trié`);
      precedent = d.tour;
      compte[d.tour] = (compte[d.tour] as number) + 1;
    }
    for (let t = 0; t < NOMBRE_TOURS; t++) assert.equal(compte[t], parTour, `tour ${t}`);
  });

  test("monstre et joueur sur des cases franchissables de la carte", () => {
    const { carte, demandesChemin } = donnees();
    const total = carte.largeur * carte.hauteur;
    for (const d of demandesChemin) {
      for (const c of [d.caseMonstre, d.caseJoueur]) {
        assert.ok(Number.isSafeInteger(c) && c >= 0 && c < total, `case ${c} hors de la carte`);
        assert.ok(franchissable(terrainDeCase(carte, c)), `case ${c} infranchissable`);
      }
    }
  });

  test("le joueur est à moins de 30 cases de son monstre (Manhattan < 30)", () => {
    const { carte, demandesChemin } = donnees();
    for (const d of demandesChemin) {
      const distance = manhattan(carte, d.caseMonstre, d.caseJoueur);
      assert.ok(distance < DISTANCE_MAX_EXCLUE, `distance ${distance} au tour ${d.tour}`);
    }
  });

  test("les identifiants de monstre sont des entiers d'au moins 0", () => {
    for (const d of donnees().demandesChemin) {
      assert.ok(Number.isSafeInteger(d.monstre) && d.monstre >= 0, `monstre ${d.monstre}`);
    }
  });
});

describe("les cas limites du README", () => {
  test("un joueur sur une île inatteignable depuis son monstre", () => {
    // Le remplissage de proche en proche part de la case du monstre ; s'il
    // n'atteint pas la case du joueur, et que le groupe du joueur est une île,
    // c'est le cas cherché.
    const { carte, demandesChemin } = donnees();
    const groupe = groupes(carte);
    const lesIles = iles(carte, groupe);
    const trouve = demandesChemin.some((d) => {
      const gJoueur = groupe[d.caseJoueur] as number;
      return groupe[d.caseMonstre] !== gJoueur && lesIles.has(gJoueur);
    });
    assert.ok(trouve, "aucune demande vers un joueur sur une île inatteignable");
  });

  test("un monstre déjà sur la case du joueur", () => {
    const trouve = donnees().demandesChemin.some((d) => d.caseMonstre === d.caseJoueur);
    assert.ok(trouve, "aucune demande où le monstre est déjà sur la case du joueur");
  });

  test("un chemin le plus court en cases qui n'est pas le moins coûteux", () => {
    const { carte, demandesChemin } = donnees();
    const motif = trouverMotifDetour(carte, demandesChemin);
    assert.ok(motif !== null, "aucune ligne droite de marais doublée d'un détour de plaine");
    assert.ok(motif.pasDetour > motif.pasDroit, "le détour doit avoir plus de pas");
    assert.ok(motif.coutDetour < motif.coutDroit, "le détour doit coûter moins cher");
  });
});

describe("la reproductibilité", () => {
  test("même graine et même flux donnent des données identiques", () => {
    const deuxieme = genererBrique3(creerAlea(GRAINE, "brique3"), PETITE);
    assert.deepEqual(deuxieme, donnees());
    assert.equal(JSON.stringify(deuxieme), JSON.stringify(donnees()));
  });

  test("une autre graine donne une autre carte", () => {
    const autre = genererBrique3(creerAlea(GRAINE + 1, "brique3"), PETITE);
    assert.notDeepEqual(autre.carte.lignes, donnees().carte.lignes);
  });

  test("aucun nombre à virgule dans les données", () => {
    assert.ok(queDesEntiers(donnees()));
  });

  test("les volumes reçus ne sont pas modifiés", () => {
    donnees();
    assert.deepEqual(PETITE, PETITE_AVANT);
  });
});

describe("les arguments mal formés", () => {
  // Le contrat (règles communes) : TypeError pour un mauvais type, RangeError
  // pour une valeur interdite, message qui commence par le nom de la pièce ;
  // les arguments se vérifient dans l'ordre des paramètres.
  const typeError = { name: "TypeError", message: /^Générateur brique 3 : / };
  const rangeError = { name: "RangeError", message: /^Générateur brique 3 : / };
  const alea = (): Alea => creerAlea(GRAINE, "brique3");
  const avec = (changement: Record<string, unknown>): Volumes =>
    ({ ...PETITE, ...changement }) as unknown as Volumes;

  test("un aléa qui n'est pas un objet : TypeError", () => {
    assert.throws(() => genererBrique3(null as unknown as Alea, PETITE), typeError);
    assert.throws(() => genererBrique3(2026 as unknown as Alea, PETITE), typeError);
  });

  test("des volumes qui ne sont pas un objet : TypeError", () => {
    assert.throws(() => genererBrique3(alea(), null as unknown as Volumes), typeError);
    assert.throws(() => genererBrique3(alea(), "petite" as unknown as Volumes), typeError);
  });

  test("l'aléa se vérifie avant les volumes", () => {
    assert.throws(
      () => genererBrique3(undefined as unknown as Alea, null as unknown as Volumes),
      typeError,
    );
  });

  test("une dimension de carte qui n'est pas un nombre : TypeError", () => {
    assert.throws(() => genererBrique3(alea(), avec({ largeurCarte: "128" })), typeError);
    assert.throws(() => genererBrique3(alea(), avec({ hauteurCarte: undefined })), typeError);
  });

  test("une dimension de carte qui n'est pas un entier d'au moins 1 : RangeError", () => {
    for (const mauvaise of [0, -128, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => genererBrique3(alea(), avec({ largeurCarte: mauvaise })), rangeError);
      assert.throws(() => genererBrique3(alea(), avec({ hauteurCarte: mauvaise })), rangeError);
    }
  });

  test("un rythme de demandes mal formé : TypeError ou RangeError", () => {
    assert.throws(() => genererBrique3(alea(), avec({ chemins: null })), typeError);
    assert.throws(() => genererBrique3(alea(), avec({ chemins: 20 })), typeError);
    assert.throws(
      () => genererBrique3(alea(), avec({ chemins: { nombre: 0, tousLesTours: 1 } })),
      rangeError,
    );
    assert.throws(
      () => genererBrique3(alea(), avec({ chemins: { nombre: 20, tousLesTours: 0 } })),
      rangeError,
    );
    assert.throws(
      () => genererBrique3(alea(), avec({ chemins: { nombre: 2.5, tousLesTours: 1 } })),
      rangeError,
    );
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-8/tests/generateur-brique3.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/b3"; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-8"
cat > "$S/ref.ts" <<EOF
import type { Alea, Volumes, DonneesBrique3, DemandeChemin } from "$W/src/contrat.ts";
import { NOMBRE_TOURS } from "$W/src/contrat.ts";
function entierPos(v: unknown, n: string) { if (typeof v !== "number") throw new TypeError("Générateur brique 3 : " + n); if (!Number.isSafeInteger(v) || v < 1) throw new RangeError("Générateur brique 3 : " + n); }
export function genererBrique3(alea: Alea, volumes: Volumes): DonneesBrique3 {
  if (typeof alea !== "object" || alea === null) throw new TypeError("Générateur brique 3 : alea");
  if (typeof volumes !== "object" || volumes === null) throw new TypeError("Générateur brique 3 : volumes");
  entierPos(volumes.largeurCarte, "l"); entierPos(volumes.hauteurCarte, "h");
  if (typeof volumes.chemins !== "object" || volumes.chemins === null) throw new TypeError("Générateur brique 3 : chemins");
  entierPos(volumes.chemins.nombre, "n"); entierPos(volumes.chemins.tousLesTours, "t");
  const L = volumes.largeurCarte, H = volumes.hauteurCarte, V = L * H;
  function bruit(e: number) { const g = Math.ceil(Math.max(L,H) / e) + 2; const gr: number[] = []; for (let i = 0; i < g * g; i++) gr.push(alea.reel());
    const out = new Float64Array(V); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const gx = x / e, gy = y / e, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const a = gr[y0*g+x0]!, b = gr[y0*g+x0+1]!, c = gr[(y0+1)*g+x0]!, d = gr[(y0+1)*g+x0+1]!; out[y*L+x] = (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy; } return out; }
  const b1 = bruit(32), b2 = bruit(8); const h = new Float64Array(V); for (let i = 0; i < V; i++) h[i] = 0.7*b1[i]! + 0.3*b2[i]!;
  const ordre = Array.from({length: V}, (_, i) => i).sort((a, b) => h[a]! - h[b]! || a - b);
  const parts: [string, number][] = [["E", 0.20], ["M", 0.08], ["P", 0.30], ["F", 0.20], ["C", 0.09], ["R", 0.13]];
  const t = new Array<string>(V); let k = 0; for (const [l, p] of parts) { const n = Math.round(p * V); for (let j = 0; j < n && k < V; j++) t[ordre[k++]!] = l; } while (k < V) t[ordre[k++]!] = "R";
  const set = (x: number, y: number, c: string) => { t[y*L+x] = c; };
  // île en (10,10) : anneau 5x5, plaine 3x3
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) set(10+x, 10+y, (x===0||y===0||x===4||y===4) ? "E" : "P");
  // monstre accès en (8,12) : plaine
  set(8, 12, "P");
  // motif en (40,40): P M M M P, rangée au-dessus de plaine
  for (let x = 0; x < 5; x++) { set(40+x, 40, x===0||x===4 ? "P" : "M"); set(40+x, 39, "P"); }
  const d: DemandeChemin[] = []; const parTour = volumes.chemins.nombre;
  for (let tour = 0; tour < NOMBRE_TOURS; tour += volumes.chemins.tousLesTours) for (let i = 0; i < parTour; i++) {
    let a = 0, b = 0;
    for (;;) { a = alea.entier(0, V-1); if (t[a]==="E"||t[a]==="R") continue; const ax=a%L, ay=Math.floor(a/L); const dx=alea.entier(-29,29); const r=29-Math.abs(dx); const dy=alea.entier(-r,r); const x=ax+dx,y=ay+dy; if (x<0||y<0||x>=L||y>=H) continue; b=y*L+x; if (t[b]==="E"||t[b]==="R") continue; break; }
    d.push({ tour, monstre: alea.entier(0, 4999), caseMonstre: a, caseJoueur: b });
  }
  d[0] = { tour: 0, monstre: 1, caseMonstre: 12*L+8, caseJoueur: 12*L+12 };
  d[1] = { tour: 0, monstre: 2, caseMonstre: 500, caseJoueur: 500 };
  d[2] = { tour: 0, monstre: 3, caseMonstre: 40*L+40, caseJoueur: 40*L+44 };
  if (t[500]==="E"||t[500]==="R") d[1] = { tour: 0, monstre: 2, caseMonstre: 40*L+40, caseJoueur: 40*L+40 };
  const lignes: string[] = []; for (let y = 0; y < H; y++) lignes.push(t.slice(y*L, (y+1)*L).join(""));
  return { carte: { largeur: L, hauteur: H, lignes }, demandesChemin: d };
}
EOF
sed -e "s#\"../bench/generateur/brique3.ts\"#\"$S/ref.ts\"#" -e "s#\"../bench/generateur/alea.ts\"#\"$W/bench/generateur/alea.ts\"#" -e "s#\"../src/contrat.ts\"#\"$W/src/contrat.ts\"#" "$W/tests/generateur-brique3.test.ts" > "$S/essai.test.ts"
cd "$S" && node --test --test-reporter=dot essai.test.ts 2>&1 | tail -30
```

Résultat :

```
....................
.........
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && npm run format >/dev/null 2>&1; git diff --stat; npm run lint 2>&1 | tail -15; npm run types 2>&1 | tail -15
```

Résultat :

```
> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 24 files in 9ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 1 file you've previously read: ../issue-8/tests/generateur-brique3.test.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git status --short && node --test --test-reporter=spec tests/generateur-brique3.test.ts 2>&1 | grep -E "^ *(✖|✔|ℹ)|à implémenter" | sort | uniq -c | sort -rn | head -20; npm test 2>&1 | grep -E "^ℹ (tests|pass|fail)"
```

Résultat :

```
?? tests/generateur-brique3.test.ts
  18   Error: Générateur brique 3 : à implémenter (issue #8)
   6     actual: Error: Générateur brique 3 : à implémenter (issue #8)
   6       message: 'Générateur brique 3 : à implémenter (issue #8)',
   1 ✖ une dimension de carte qui n'est pas un nombre : TypeError (0.136833ms)
   1 ✖ une dimension de carte qui n'est pas un entier d'au moins 1 : RangeError (0.131375ms)
   1 ✖ une autre graine donne une autre carte (0.052166ms)
   1 ✖ un rythme de demandes mal formé : TypeError ou RangeError (0.111459ms)
   1 ✖ un monstre déjà sur la case du joueur (0.043958ms)
   1 ✖ un joueur sur une île inatteignable depuis son monstre (0.064417ms)
   1 ✖ un chemin le plus court en cases qui n'est pas le moins coûteux (0.068084ms)
   1 ✖ un aléa qui n'est pas un objet : TypeError (0.985458ms)
   1 ℹ todo 0
   1 ℹ tests 24
   1 ℹ suites 5
   1 ℹ skipped 0
   1 ℹ pass 0
   1 ✖ n'a que des lettres du contrat, et les six terrains y sont (0.074291ms)
   1 ✖ monstre et joueur sur des cases franchissables de la carte (0.0775ms)
   1 ✖ même graine et même flux donnent des données identiques (0.073875ms)
   1 ✖ les volumes reçus ne sont pas modifiés (0.046667ms)
ℹ tests 95
ℹ pass 71
ℹ fail 24
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-8" && git add tests/generateur-brique3.test.ts && git commit -q --author="Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>" -m "test(generateur): carte et demandes de chemin" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push -q -u origin feat/8-generateur-carte-chemins 2>&1 | tail -3; git log --oneline -3; git log -1 --format='%an <%ae>%n%B'
```

Résultat :

```
remote: Create a pull request for 'feat/8-generateur-carte-chemins' on GitHub by visiting:        
remote:      https://github.com/RaptorZ99/nuit-blanche-studio/pull/new/feat/8-generateur-carte-chemins        
remote: 
f5510d2 test(generateur): carte et demandes de chemin
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
Alexandre Duro <146704127+AlexandreDuro@users.noreply.github.com>
test(generateur): carte et demandes de chemin

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

### Réponse de l'agent (15:01:57 UTC)

J'ai écrit les tests du générateur de la brique 3. Les 24 échouent tous pour la bonne raison : la fonction vide lève « Générateur brique 3 : à implémenter (issue #8) ». `npm run lint` et `npm run types` passent. Le commit est fait et la branche est poussée.

## 1. Branche et fichier

```
f5510d2 test(generateur): carte et demandes de chemin   (auteur : Alexandre Duro)
7199291 feat(commande): commande unique npm run tout et scripts
```
Un seul fichier touché : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-8/tests/generateur-brique3.test.ts`, poussé sur `feat/8-generateur-carte-chemins`.

## 2. Sortie des tests (rouge, comme attendu)

`npm test` : 95 tests, 71 passent, 24 échouent. Ces 24 sont exactement ceux du nouveau fichier, et chaque échec vient de « Générateur brique 3 : à implémenter (issue #8) ».

J'ai aussi essayé le fichier contre une implémentation jetable rangée dans le scratchpad, écrite d'après les consignes : bruit coupé aux quantiles, une île, le motif, les demandes. Les 24 tests passent. Ils ne sont donc ni faux ni impossibles à satisfaire.

## 3. Ce que vérifie le test

Le générateur est appelé une seule fois, avec `creerAlea(2026, "brique3")` et `VOLUMES.petite`. L'appel se fait au premier test qui en a besoin, et le résultat est gardé : tant que la fonction est vide, chaque test échoue séparément, au lieu d'un seul plantage au chargement du fichier.

**La carte**
- 128 x 128, avec 128 lignes de 128 lettres.
- Seulement les lettres du contrat (vérifiées avec `Object.hasOwn(COUT_ENTREE, c)`), et les six terrains présents.
- **Cases infranchissables : 1/3 ± 3 points** (de 30,3 % à 36,3 %, soit 491 cases d'écart permis). Les parts coupées aux quantiles sont exactes, et seuls les îles et le motif déplacent quelques dizaines de cases. Cette tolérance rejette nettement les deux erreurs du journal (1 à 4 %, puis 22 %).
- **Marais au bord de l'eau : au moins 60 % des marais ont de l'eau à 2 pas au plus** (distance de Manhattan). J'ai calé ce seuil sur le bruit du prototype : avec 8 % de marais, 71 à 81 % des marais sont à 2 pas de l'eau selon la graine, et seulement 42 à 49 % la touchent. D'où le choix de 2 pas.
- **Contre une carte tirée case par case**, où tout terrain finit près de l'eau : la part de forêts près de l'eau doit rester au plus la moitié de celle des marais. Sur le prototype, elle vaut 0.
- **Régions : au moins 90 % des cases ont une voisine du même terrain.** Un tirage case par case donne environ 52 %, le prototype 99,8 %.
- **Île :** au moins un groupe de cases franchissables entièrement entouré d'eau, sans case au bord de la carte. Le test le trouve par un simple remplissage de proche en proche.

**Les demandes**
- 8 000 au total (400 × 20 / 1), exactement 20 à chaque tour.
- Triées par tour, tours entiers dans [0, 400).
- Cases dans la carte et franchissables.
- Distance de Manhattan entre monstre et joueur strictement inférieure à 30, pour toutes les demandes, cas limites compris.
- Identifiants de monstre entiers, d'au moins 0.

**Les cas limites**
- **Joueur sur une île inatteignable :** le groupe du monstre est différent de celui du joueur, et le groupe du joueur est une île.
- **Monstre déjà sur la case du joueur :** une demande avec `caseMonstre === caseJoueur`.
- **Plus court en cases mais pas moins coûteux :** monstre et joueur sur la même ligne ou la même colonne, à au moins 2 cases, avec uniquement des marais entre eux. Il faut aussi un détour en U, avec un écart de 1 à 3 cases d'un côté ou de l'autre, fait de plaine et moins coûteux. Le calcul est écrit en commentaire : pour a, M, M, M, b, la ligne droite coûte 8+8+8+1 = 25 en 4 pas, le détour coûte 6 en 6 pas.

**Reproductibilité**
- Même graine : données identiques, vérifiées objet par objet et en JSON.
- Graine 2027 : une autre carte.
- Aucun nombre à virgule, à aucun niveau des données.
- `VOLUMES.petite` n'est pas modifié.

**Arguments mal formés**
- `TypeError` pour un aléa ou des volumes qui ne sont pas des objets, et pour une dimension ou un rythme qui ne sont pas des nombres ou des objets.
- `RangeError` pour une dimension égale à 0, -128, 1,5, NaN ou Infinity, et pour un rythme `nombre` à 0 ou 2,5, ou `tousLesTours` à 0.
- L'aléa se vérifie avant les volumes.
- Le message doit commencer par « Générateur brique 3 : ».

## 4. Choix au-delà de la consigne et doutes

- **Le contrat ne dit rien des erreurs du générateur.** J'ai appliqué ses règles communes (`TypeError` pour un mauvais type, `RangeError` pour une valeur interdite, vérification dans l'ordre des paramètres). J'ai pris « Générateur brique 3 : » comme nom de la pièce, d'après la fonction vide. **À valider par l'équipe**, et à harmoniser avec les issues #7 et #9.
- **Le contrat ne fixe pas de taille minimale de carte** pour poser les îles et le motif. Je ne l'ai pas testée.
- **Le contrat ne prévoit aucun champ pour situer les cas limites.** Le test les cherche donc dans les demandes.
- **Le critère des marais limite en pratique leur part à environ 10 % au plus.** Avec 12 % de marais, on n'en a plus que 49 à 52 % à 2 pas de l'eau. Cette part n'est pas fixée par le cadrage, mais l'agent de code devra la garder fine, comme le veut l'expression « au bord de l'eau ».
- **Le motif du détour exige des cases de plaine**, comme le dit la consigne. Un détour fait de forêt ne serait pas reconnu.

## 5. Ligne proposée pour `JOURNAL_IA.md`

> 2 déc., brique 3, générateur (tests) : demandé à l'IA les tests du générateur (carte et demandes de chemin). Gardé : les tolérances justifiées par une mesure sur le bruit du prototype (infranchissable 1/3 ± 3 points, marais à 2 pas de l'eau au moins 60 %, régions au moins 90 %), les îles trouvées par remplissage de proche en proche, le motif du détour vérifié par deux trajets construits à la main. Rejeté : tester une taille minimale de carte, que le contrat ne fixe pas. Erreur évitée : la distance monstre-joueur du prototype (jusqu'à 60 pas) contredisait le README ; le test impose une distance de Manhattan inférieure à 30.
