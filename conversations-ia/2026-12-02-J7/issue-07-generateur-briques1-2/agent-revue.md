# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : high
- Issue : #7 - Générateur, petite échelle : comptes, recherches, minuteries
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:12:46 UTC)

Tu es l'**agent relecteur** de la pull request #22 (issue #7, le générateur de données des briques 1 et 2 : comptes, recherches, minuteries, événements) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion. Le temps est compté : vise 8 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur que l'auteur a reçues (règles, prototypes, paramètres des briques 1 et 2) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où regarder

Worktree de la branche `feat/7-generateur-comptes-minuteries` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt. Vérifie d'abord avec `gh pr view 22 -R RaptorZ99/nuit-blanche-studio` que la pull request #22 est bien celle de cette branche ; sinon cherche-la avec `gh pr list -R RaptorZ99/nuit-blanche-studio`.

La branche part de celle du contrat (issue #2, pas encore fusionnée) : **tu ne relis que `bench/generateur/brique1.ts`, `bench/generateur/brique2.ts` et leurs deux fichiers de test** (commits `1b8d771` et `e8b7ee1`).

## Ce que tu fais

1. `gh issue view 7 -R RaptorZ99/nuit-blanche-studio` (critères), `CAHIER_DES_CHARGES.md` (« Les mots d'abord », « Les volumes », « Les données »), `README.md` (« Les données », « Les cas limites »), et dans `src/contrat.ts` les briques 1 et 2 (en particulier `Minuteries` : ce qu'un événement a le droit de faire) et le générateur.
2. **Génère les données toi-même** (un script jetable qui appelle `genererBrique1(creerAlea(2026, "brique1"), VOLUMES.petite)` et `genererBrique2(creerAlea(2026, "brique2"), VOLUMES.petite)`) et mesure, sans te fier au rapport de l'auteur.
   - Brique 1 : 50 000 comptes ; chaque pseudo de 3 à 16 caractères dans l'alphabet permis ; unicité sans tenir compte de la casse ; parts des décorations ; 80 recherches, une tous les 5 tours ; 56 avec faute, 16 exactes, 8 introuvables ; chaque saisie avec faute est bien à une faute du pseudo visé et n'est le pseudo d'aucun autre compte ; chaque saisie introuvable n'est le pseudo d'aucun compte (casse ignorée) ; les trois cas limites du README. Affiche vingt pseudos et dix saisies : ressemblent-ils à des pseudos de joueurs ?
   - Brique 2 : 50 000 minuteries de départ ; parts des sortes et durées (20 tours par seconde : recharges de 2 à 30 secondes, effets de 30 secondes à 5 minutes, réapparitions de 1 à 10 minutes) ; **rejoue toute l'histoire avec un modèle naïf à toi** (dans un tour : les événements d'abord, dans l'ordre du fichier, puis le déclenchement) et vérifie qu'aucun événement ne viole le contrat de la brique 2 (armer une minuterie en cours, échéance déjà passée, tour qui recule), que le seul report « dans le vide » est le cas limite voulu, et mesure les taux : part des minuteries déclenchées qui sont réarmées (README : 60 %), reports par tour rapportés au nombre de minuteries en cours (une sur 1 000), annulations (une sur 5 000), nombre de minuteries en cours au fil des 400 tours, nombre de déclenchements par tour (moyenne, maximum). Les quatre cas limites du README sont-ils là ?
3. Génère avec cinq autres graines : les invariants tiennent-ils, les cas limites sont-ils toujours là ?
4. **Reproductibilité** : deux appels, même JSON à l'octet près ; l'ordre des tirages ne dépend-il que de l'aléa reçu ? L'auteur utilise `Math.log` pour la loi géométrique : le résultat est arrondi à un entier, mais dis si tu vois un risque réel qu'un autre poste (autre système, même version de Node) donne un tour différent, et s'il existe une façon simple de s'en passer. Le fichier lit-il une horloge ou `Math.random` ?
5. **Le générateur ne contient-il que des données ?** L'ensemble des pseudos en minuscules sert à l'unicité : est-ce acceptable au regard de la règle « aucun index, aucune structure de recherche » ? Le générateur de la brique 2 simule-t-il une file de minuteries (ce serait la réponse de la brique) ou écrit-il bien une histoire par minuterie ?
6. **La loi géométrique** : la formule est-elle juste (espérance 1/p, premier tirage possible dès le tour suivant) ? Le taux de report mesuré est-il bien d'une minuterie en cours sur 1 000 par tour ?
7. **Cherche à le casser** : volumes à 0, à 1, négatifs, à virgule, énormes ; rythme à 0 ; aléa `null`. Temps de génération à dix et cent fois le volume. L'auteur signale que les pseudos nus saturent (66,5 % de décorés à la petite échelle, 99,5 % à la grande) : confirme la mesure et dis si c'est bloquant pour la petite échelle (la seule demandée aujourd'hui).
8. Les critères d'acceptation un par un, les constantes nommées et commentées avec leur source, les commentaires pédagogiques, l'ordre des commits, le périmètre des fichiers, `npm run verifier`.

Publie ton verdict dans la pull request et rends-moi le verdict, les problèmes bloquants avec fichier et ligne, les améliorations, tes mesures, et ce que tu n'as pas pu vérifier.

### Outil : Bash

```bash
D=<tmp-session>/scratchpad/briefs; cat $D/regles-communes-agents.md; echo ======; cat $D/generateur.md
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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && gh pr view 22 -R RaptorZ99/nuit-blanche-studio && git log --oneline -8 && git status --short && gh issue view 7 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
title:	feat(generateur): comptes, recherches, minuteries et événements
state:	OPEN
author:	RaptorZ99 ([nom affiché])
labels:	
assignees:	
reviewers:	
projects:	
milestone:	
number:	22
url:	https://github.com/RaptorZ99/nuit-blanche-studio/pull/22
additions:	4572
deletions:	1
auto-merge:	disabled
--
## Description

Le générateur des briques 1 et 2 à la petite échelle : 50 000 comptes et 80 recherches ; 50 000 minuteries en cours au tour 0 et 63 514 événements sur 400 tours (avec la graine 2026).

- **Brique 1.** Pseudos faits des syllabes du prototype du 29 novembre, souvent décorés, de 3 à 16 caractères, uniques sans tenir compte de la casse. Saisies : 56 avec une faute (cinq sortes à parts égales), 16 exactes, 8 introuvables. Cas limites : la paire « Brumelame » et « Brumelane » (comptes 0 et 1), une saisie d'une seule lettre, une saisie introuvable.
- **Brique 2.** La moitié de recharges, un tiers d'effets, le reste en réapparitions, récoltes et quelques remises à zéro quotidiennes. Chaque minuterie écrit sa propre histoire (tirage par loi géométrique), sans simuler la brique : 60 % des déclenchées sont réarmées, une en cours sur 1 000 est reportée à chaque tour, une sur 5 000 annulée. Le nombre de minuteries en cours reste entre 49 835 et 50 000. Cas limites aux minuteries 0 à 4 : même échéance, échéance au-delà de la roue, report d'une minuterie déjà déclenchée, annulation puis réarmement.
- Même graine, même JSON à l'octet près.

À savoir : avec les syllabes du prototype et l'unicité sans casse, les pseudos nus saturent (66,5 % de décorés à la petite échelle, 99,5 % à la grande). À traiter avant les trois échelles du sprint 2.

Le test est venu d'abord (`1b8d771`, rouge sur « Générateur brique 1 : à implémenter (issue #7) »), le code ensuite (`e8b7ee1`).

La branche part de celle du contrat (issue #2) : tant que celle-ci n'est pas fusionnée, ses commits apparaissent aussi dans cette pull request. Seuls `bench/generateur/brique1.ts`, `bench/generateur/brique2.ts` et leurs deux fichiers de test sont à relire ici.

Closes #7

## Définition de fini

- [x] critères d'acceptation remplis
- [x] tests écrits avant le code (un commit `test:` précède le commit de code) et verts
- [x] chaque fonction porte son commentaire pédagogique
- [x] entrées validées, erreurs explicites
- [ ] CI verte : `qualite`, `tests`, `securite`
- [ ] conversations des agents exportées dans `conversations-ia/`
- [x] documentation à jour
- [x] RACI renseigné (issue #7)
- [ ] relecture par un agent différent de l'auteur, verdict écrit dans la pull request

🤖 Generated with [Claude Code](https://claude.com/claude-code)

e8b7ee1 feat(generateur): comptes, recherches, minuteries et événements
1b8d771 test(generateur): comptes, recherches, minuteries et événements
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(so
[… 4181 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && git show --stat 1b8d771 e8b7ee1 | grep -E '^ |^commit|^Author' ; wc -l bench/generateur/*.ts tests/generateur-brique*.test.ts; ls node_modules >/dev/null 2>&1 && echo nm-ok
```

Résultat :

```
commit 1b8d7711e6990403ca3cc90b61e18c290114bf3d
Author: RaptorZ99 <[adresse masquée]>
    test(generateur): comptes, recherches, minuteries et événements
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
 tests/generateur-brique1.test.ts | 403 +++++++++++++++++++++++++++++++
 tests/generateur-brique2.test.ts | 497 +++++++++++++++++++++++++++++++++++++++
 2 files changed, 900 insertions(+)
commit e8b7ee10556f01fca9f6ddae6d686b729a776709
Author: RaptorZ99 <[adresse masquée]>
    feat(generateur): comptes, recherches, minuteries et événements
    
    Closes #7
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
 bench/generateur/brique1.ts | 480 +++++++++++++++++++++++++++++++++++++++++++-
 bench/generateur/brique2.ts | 445 +++++++++++++++++++++++++++++++++++++++-
 2 files changed, 907 insertions(+), 18 deletions(-)
     246 bench/generateur/alea.ts
     476 bench/generateur/brique1.ts
     441 bench/generateur/brique2.ts
      14 bench/generateur/brique3.ts
      14 bench/generateur/brique4.ts
     403 tests/generateur-brique1.test.ts
     497 tests/generateur-brique2.test.ts
    2091 total
nm-ok
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && grep -n -i -E 'brique 1|brique 2|minuter|compte|recherche|pseudo|saisie|Evenement|VOLUMES|Alea|generer' src/contrat.ts | head -120
```

Résultat :

```
17:// - Les indices et les tours se comptent à partir de 0.
22://   armer une minuterie déjà en cours). Le message est en français et commence
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
51: * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
56:  recherches: number;
57:  minuteries: number;
68:  recherches: 5,
69:  minuteries: 5,
78:// Les échelles et leurs volumes
90: * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
102: * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
106:export interface Volumes {
109:  /** Comptes inscrits (brique 1). */
110:  comptes: number;
111:  /** Rythme des recherches de pseudo (brique 1). */
112:  recherches: Rythme;
113:  /** Minuteries en cours au tour 0 (brique 2). */
114:  minuteries: number;
130: * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
137:    comptes: 50_000,
138:    recherches: { nombre: 1, tousLesTours: 5 },
139:    minuteries: 50_000,
157:// --- Brique 1 : les comptes et les recherches -------------------------------
159:/** Longueur minimale d'un pseudo, en caractères. */
160:export const PSEUDO_MIN = 3;
162:/** Longueur maximale d'un pseudo, en caractères. */
163:export const PSEUDO_MAX = 16;
165:/** Forme d'un pseudo : de 3 à 16 lettres sans accent, chiffres ou tirets bas. */
166:export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;
169: * Un compte : un joueur inscrit.
171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
172: * des autres fichiers renvoie à ces identifiants. Les pseudos sont uniques sans
173: * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
175:export interface Compte {
178:  /** Le pseudo, de la forme FORME_PSEUDO. */
179:  pseudo: string;
183: * La nature d'une saisie : exacte, avec une faute de frappe, ou introuvable.
184: * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
185: * seulement (CLAUDE.md, pièges de la brique 1). La brique ne la voit jamais.
187:export type NatureSaisie = "exacte" | "faute" | "introuvable";
189:/** Une recherche de pseudo : ce qu'un joueur a tapé pendant un tour. */
190:export interface RecherchePseudo {
194:  saisie: string;
196:  nature: NatureSaisie;
197:  /** L'identifiant du compte que le joueur cherchait ; null si introuvable. */
198:  compteVise: number | null;
201:// --- Brique 2 : les minuteries ----------------------------------------------
203:/** La sorte d'une minuterie : à quoi elle sert dans le jeu. */
204:export type SorteMinuterie = "recharge" | "effet" | "reapparition" | "recolte" | "remise-a-zero";
207:export const SORTES_MINUTERIE: readonly SorteMinuterie[] = [
215:/** Une minuterie en cours au tour 0, avant le premier tour rejoué. */
216:export i
[… 4218 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 40,160p src/contrat.ts; sed -n 200,260p src/contrat.ts; sed -n 395,430p src/contrat.ts; sed -n 497,600p src/contrat.ts; grep -n -i 'generer\|Generateur' src/contrat.ts
```

Résultat :

```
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
 * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
 * budget. Les quatre briques ensemble ont 35 ms.
 */
export const BUDGET_MS: Readonly<ParBrique> = {
  recherches: 5,
  minuteries: 5,
  chemins: 20,
  transferts: 5,
};

/** Les 15 ms restantes du tour (réseau, combats, sauvegardes) : hors projet. */
export const BUDGET_HORS_PROJET_MS = 15;

// =============================================================================
// Les échelles et leurs volumes
// =============================================================================

/** Les trois échelles du cahier des charges. */
export type Echelle = "petite" | "moyenne" | "grande";

/** Les échelles dans l'ordre, pour valider un argument de la ligne de commande. */
export const ECHELLES: readonly Echelle[] = ["petite", "moyenne", "grande"];

/**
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
  /** Nombre d'objets d'un coffre de banque, au moins (bri
[… 9869 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 655,740p src/contrat.ts; grep -n -A40 '^## Les données' README.md | head -80; grep -n -A30 'Les cas limites' README.md | head -50
```

Résultat :

```
  capacite: number,
) => ChoixTransfert;

// =============================================================================
// Les pièces communes
// =============================================================================

// --- L'aléa à graine (bench/generateur/alea.ts, issue #2) --------------------

/**
 * Un flux de nombres pseudo-aléatoires à graine : la seule source d'aléa permise.
 * Même graine et même nom de flux, même suite de tirages, sur toute machine.
 * Chaque appel consomme des tirages : changer l'ordre des appels change la suite.
 */
export interface Alea {
  /** Un réel dans [0, 1). Consomme un tirage. */
  reel(): number;
  /** Un entier de min à max, bornes comprises. Consomme un tirage. */
  entier(min: number, max: number): number;
  /** Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage. */
  chance(probabilite: number): boolean;
  /** Un élément de la liste, chacun avec la même chance. Consomme un tirage. */
  choisir<T>(liste: readonly T[]): T;
  /** Une copie mélangée de la liste ; la liste reçue n'est pas modifiée. */
  melanger<T>(liste: readonly T[]): T[];
  /**
   * Une valeur tirée selon son poids : choisirPondere(RARETES, [60, 28, 10, 2])
   * rend « commun » 60 fois sur 100. Un poids par valeur, nombre fini d'au moins
   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Longueurs
   * différentes, poids négatif ou somme nulle : RangeError. Consomme un tirage.
   */
  choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T;
}

// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
//
// Chaque module reçoit son propre flux d'aléa (creerAlea(graine, "brique1")...)
// et les volumes de l'échelle, et rend les objets à écrire. Il n'écrit aucun
// fichier lui-même : bench/generer.ts écrit chaque tableau dans FICHIERS[...].
// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
// présents dès la petite échelle.

/** Ce que rend le générateur de la brique 1. */
export interface DonneesBrique1 {
  comptes: Compte[];
  recherches: RecherchePseudo[];
}

/** Générateur de la brique 1 (issue #7) : les comptes et les recherches. */
export type GenererBrique1 = (alea: Alea, volumes: Volumes) => DonneesBrique1;

/** Ce que rend le générateur de la brique 2. */
export interface DonneesBrique2 {
  minuteriesDepart: MinuterieDepart[];
  evenementsMinuterie: EvenementMinuterie[];
}

/**
 * Générateur de la brique 2 (issue #7) : les minuteries de départ et leurs
 * événements. Les événements respectent le contrat de la brique 2 : on n'arme
 * pas une minuterie en cours, on ne donne pas d'échéance déjà passée.
 */
export type GenererBrique2 = (alea: Alea, volumes: Volumes) => DonneesBrique2;

/** Ce que rend le générateur de la brique 3. */
export interface DonneesBrique3 {
  carte: Carte;
  demandesChemin: DemandeChemin[];
}

/** Générateur de la brique 3 (issue #8) : la carte et les demandes de chemin. */
export type GenererBrique3 
[… 4284 caractères coupés à l'export]
```

### Réponse de l'agent (15:13:05 UTC)

Now the two source files.

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique1.ts`

Résultat :

```
1	// Générateur de la brique 1 : les comptes et les recherches de pseudo (issue #7).
2	// Responsable : Louis Scarfone.
3	//
4	// Il reçoit son flux d'aléa (creerAlea(graine, "brique1")) et les volumes de
5	// l'échelle, et rend deux tableaux : les comptes (identifiant, pseudo) et les
6	// recherches (tour, texte tapé, nature, compte visé). bench/generer.ts les écrit
7	// dans data/<échelle>/. Il n'écrit aucun fichier et ne lit aucune horloge.
8	//
9	// Ce qu'il ne fait pas : chercher un pseudo. Il ne calcule aucune distance et ne
10	// construit aucun index ; il sait quel compte chaque saisie visait parce qu'il a
11	// fabriqué la saisie à partir de ce compte.
12	//
13	// Les cas limites du README, posés exprès à des endroits connus :
14	// - deux pseudos à une lettre près : les comptes 0 et 1, « Brumelame » et
15	//   « Brumelane » (en plus des milliers de paires que le hasard produit) ;
16	// - une saisie d'une seule lettre : la première recherche introuvable (dans
17	//   l'ordre des tours) ; un pseudo a au moins 3 caractères, elle est donc
18	//   forcément introuvable ;
19	// - des saisies introuvables : 10 % des recherches.
20	
21	import {
22	  type Alea,
23	  type Compte,
24	  type DonneesBrique1,
25	  FORME_PSEUDO,
26	  type GenererBrique1,
27	  type NatureSaisie,
28	  NOMBRE_TOURS,
29	  type RecherchePseudo,
30	  type Volumes,
31	} from "../../src/contrat.ts";
32	
33	// =============================================================================
34	// Les constantes
35	// =============================================================================
36	
37	/** Le début de chaque message d'erreur (règle commune du contrat). */
38	const PIECE = "Générateur brique 1";
39	
40	/**
41	 * Débuts, milieux et fins des pseudos : les syllabes de jeu du prototype du
42	 * 29 novembre (sonde1-pseudos.ts). Un pseudo nu est un début, un milieu et une
43	 * fin collés. Le milieu vide revient trois fois sur vingt et la fin vide deux
44	 * fois sur vingt-neuf, comme dans le prototype : ce sont des pondérations.
45	 */
46	// biome-ignore format: une liste de syllabes se lit mieux en tableau, dix par ligne
47	const DEBUTS = [
48	  "dark", "shadow", "draco", "drako", "lune", "brume", "kro", "zel", "mira", "nox",
49	  "sky", "fire", "ice", "lord", "kill", "pro", "noob", "wolf", "loup", "ange",
50	  "demon", "neko", "kaze", "ryu", "gob", "orc", "elfe", "mage", "rogue", "tank",
51	  "heal", "pixel", "garou", "vamp", "zero", "alpha", "omega", "storm", "black", "red",
52	  "blue", "king", "queen", "sir", "dame", "petit", "grand", "super", "mega", "ultra",
53	];
54	// biome-ignore format: idem
55	const MILIEUX = [
56	  "", "", "", "a", "o", "i", "y", "ou", "ax", "ix",
57	  "or", "an", "el", "us", "ka", "ra", "ta", "mo", "ne", "li",
58	];
59	// biome-ignore format: idem
60	const FINS = [
61	  "fire", "feu", "slayer", "hunter", "killer", "master", "lord", "sama", "kun", "chan",
62	  "man", "boy", "girl", "star", "blade", "lame", "heart", "coeur", "soul", "ame",
63	
[… 18467 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique2.ts`

Résultat :

```
1	// Générateur de la brique 2 : les minuteries de départ et leurs événements (issue #7).
2	// Responsable : Louis Scarfone.
3	//
4	// Il reçoit son flux d'aléa (creerAlea(graine, "brique2")) et les volumes de
5	// l'échelle, et rend deux tableaux : les minuteries en cours au tour 0 et les
6	// événements des 400 tours rejoués (armer, reporter, annuler). bench/generer.ts
7	// les écrit dans data/<échelle>/. Il n'écrit aucun fichier et ne lit aucune horloge.
8	//
9	// L'idée : chaque minuterie écrit sa propre histoire, l'une après l'autre. Le
10	// générateur ne simule pas la brique (pas de tas, pas de roue, aucune structure
11	// qui retrouve « la prochaine minuterie à déclencher ») : pour une minuterie
12	// armée au tour a avec l'échéance e, il tire directement le tour de son
13	// prochain report et de sa prochaine annulation. Si l'un tombe avant e, il
14	// l'écrit et continue ; sinon la minuterie se déclenche au tour e, et il tire
15	// ce qui la suit au tour e + 1 : réarmée (même identifiant) ou remplacée par une
16	// minuterie neuve (nouvel identifiant). Quand toutes les histoires sont
17	// écrites, les événements sont rangés par tour, puis par ordre de création.
18	//
19	// Les événements respectent le contrat de la brique 2 : dans un tour, les
20	// événements passent avant le déclenchement ; on n'arme jamais une minuterie
21	// encore en cours (le réarmement vient au tour qui suit le déclenchement) ;
22	// aucune échéance n'est déjà passée (toujours au moins le tour de l'événement).
23	//
24	// Les cas limites du README, posés exprès à des identifiants connus (leur
25	// histoire est écrite à la main, sans report ni annulation au hasard, pour
26	// qu'aucun tirage ne les défasse) :
27	// - minuteries 0 et 1 : deux recharges à la même échéance, le tour 20 ; elles
28	//   se déclenchent ensemble, la 0 avant la 1 (ordre d'armement) ;
29	// - minuterie 2 : une remise à zéro quotidienne, échéance 1 728 000 (24 heures),
30	//   bien au-delà de la roue de 12 000 tours ;
31	// - minuterie 3 : déclenchée au tour 30, remplacée par une neuve au tour 31,
32	//   puis reportée au tour 40 : c'est le seul événement volontairement « dans le
33	//   vide » (la brique doit répondre false) ;
34	// - minuterie 4 : annulée au tour 50, puis réarmée (même identifiant) au tour 60.
35	
36	import {
37	  type Alea,
38	  type DonneesBrique2,
39	  type EvenementMinuterie,
40	  type GenererBrique2,
41	  type MinuterieDepart,
42	  NOMBRE_TOURS,
43	  SORTES_MINUTERIE,
44	  type SorteMinuterie,
45	  TOURS_PAR_SECONDE,
46	  type Volumes,
47	} from "../../src/contrat.ts";
48	
49	// =============================================================================
50	// Les constantes
51	// =============================================================================
52	
53	/** Le début de chaque message d'erreur (règle commune du contrat). */
54	const PIECE = "Générateur brique 2";
55	
56	/** Une minute et une heure, en tours (20 tours par seconde). */
57	const MINUTE = 60 
[… 17049 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 15,30p src/contrat.ts; grep -n "test(\|describe(\|it(\|TOLERANCE\|tolérance\|const [A-Z_]* =" tests/generateur-brique1.test.ts tests/generateur-brique2.test.ts | head -80; cat bench/generateur/alea.ts | sed -n 1,80p | grep -n "Math\.\|function\|export" 
```

Résultat :

```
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
tests/generateur-brique1.test.ts:14://   compter, donc les parts sont exactes, sans tolérance.
tests/generateur-brique1.test.ts:33:const PETITE = VOLUMES.petite as Volumes;
tests/generateur-brique1.test.ts:36:const PREFIXE_ERREUR = /^Générateur brique 1 : /;
tests/generateur-brique1.test.ts:165:describe("Générateur brique 1 : les comptes", () => {
tests/generateur-brique1.test.ts:166:  test("autant de comptes que le volume, numérotés de 0 à comptes - 1", () => {
tests/generateur-brique1.test.ts:174:  test("chaque pseudo a la forme du contrat : 3 à 16 lettres, chiffres ou tirets bas", () => {
tests/generateur-brique1.test.ts:180:  test("les pseudos sont uniques sans tenir compte de la casse", () => {
tests/generateur-brique1.test.ts:200:  test("une part visible des pseudos est décorée, avec chacune des trois décorations", () => {
tests/generateur-brique1.test.ts:207:      if (/[0-9_]/.test(pseudo)) decores++;
tests/generateur-brique1.test.ts:209:      else if (/_[0-9]+$/.test(pseudo)) tiretNombre++;
tests/generateur-brique1.test.ts:210:      else if (/[A-Za-z][0-9]+$/.test(pseudo)) nombreFinal++;
tests/generateur-brique1.test.ts:224:  test("beaucoup de pseudos ont un voisin à une lettre près (le cas limite compris)", () => {
tests/generateur-brique1.test.ts:232:describe("Générateur brique 1 : les recherches", () => {
tests/generateur-brique1.test.ts:233:  test("une recherche tous les 5 tours, triées par tour, aux tours 0, 5... 395", () => {
tests/generateur-brique1.test.ts:253:  test("parts exactes des natures : 56 avec faute, 16 exactes, 8 introuvables", () => {
tests/generateur-brique1.test.ts:259:  test("une saisie exacte est le pseudo du compte visé, casse comprise", () => {
tests/generateur-brique1.test.ts:275:  test("une saisie avec faute vise un compte, à une seule faute de son pseudo, et n'est aucun pseudo", () => 
[… 5163 caractères coupés à l'export]
```

### Outil : Bash

```bash
mkdir -p <tmp-session>/scratchpad/relecture22 && cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 80,246p bench/generateur/alea.ts | grep -v '^\s*\*\|^\s*/\*\*\|^\s*//' ; node --version; grep -n '"verifier"\|"test"' package.json
```

Résultat :

```
export function creerAlea(graine: number, flux: string): Alea {
  if (typeof graine !== "number") throw new TypeError("Aléa : la graine doit être un nombre");
  if (!Number.isInteger(graine) || graine < 0 || graine > GRAINE_MAX) {
    throw new RangeError("Aléa : la graine doit être un entier de 0 à 4294967295");
  }
  if (typeof flux !== "string") throw new TypeError("Aléa : le flux doit être une chaîne");
  if (flux.length === 0) throw new RangeError("Aléa : le flux doit avoir un nom");

  let etat = hacherFlux(graine, flux);

  function reel(): number {
    etat = (etat + PAS_MULBERRY) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / VALEURS_32_BITS;
  }

  function entier(min: number, max: number): number {
    verifierEntier(min, "la borne min");
    verifierEntier(max, "la borne max");
    if (min > max) throw new RangeError(`Aléa : bornes inversées (min ${min} > max ${max})`);
    const nombreDeValeurs = max - min + 1;
    if (nombreDeValeurs > VALEURS_32_BITS) {
      throw new RangeError("Aléa : l'intervalle dépasse 2^32 valeurs");
    }
    return min + Math.floor(reel() * nombreDeValeurs);
  }

  function chance(probabilite: number): boolean {
    if (typeof probabilite !== "number") {
      throw new TypeError("Aléa : la probabilité doit être un nombre");
    }
    if (!(probabilite >= 0 && probabilite <= 1)) {
      throw new RangeError("Aléa : la probabilité doit être entre 0 et 1");
    }
    return reel() < probabilite;
  }

  function choisir<T>(liste: readonly T[]): T {
    verifierListe(liste);
    if (liste.length === 0)
      throw new RangeError("Aléa : impossible de choisir dans une liste vide");
    return liste[entier(0, liste.length - 1)] as T;
  }

  function melanger<T>(liste: readonly T[]): T[] {
    verifierListe(liste);
    const copie = liste.slice();
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(reel() * (i + 1));
      const echange = copie[i] as T;
      copie[i] = copie[j] as T;
      copie[j] = echange;
    }
    return copie;
  }

  function choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T {
    verifierListe(valeurs);
    verifierListe(poids);
    if (valeurs.length !== poids.length) {
      throw new RangeError("Aléa : les valeurs et les poids n'ont pas la même longueur");
    }
    let somme = 0;
    let dernierNonNul = -1;
    for (let i = 0; i < poids.length; i++) {
      const p: unknown = poids[i];
      if (typeof p !== "number") throw new TypeError("Aléa : un poids doit être un nombre");
      if (!(p >= 0 && p < Number.POSITIVE_INFINITY)) {
        throw new RangeError(`Aléa : poids négatif ou infini (${p})`);
      }
      somme += p;
      if (p > 0) dernierNonNul = i;
    }
    if (!(somme > 0 && somme < Number.POSITIVE_INFINITY)) {
      throw new RangeError("Aléa : la somme des poids doit être positive et finie");
    }
    const point = reel(
[… 605 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && npm run verifier > <tmp-session>/scratchpad/relecture22/verifier.log 2>&1; echo "exit $?" >> <tmp-session>/scratchpad/relecture22/verifier.log
```

Résultat :

```
Command running in background with ID: bfngxh66y. Output is being written to: <tmp-session>/tasks/bfngxh66y.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio/.claude/worktrees/issue-6; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture22/mesure.ts`

```
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique1 } = await import(`${W}/bench/generateur/brique1.ts`);
const { genererBrique2 } = await import(`${W}/bench/generateur/brique2.ts`);
const { VOLUMES, FORME_PSEUDO } = await import(`${W}/src/contrat.ts`);

const graine = Number(process.argv[2] ?? 2026);
const bavard = process.argv[3] === "v";
const V = VOLUMES.petite;
let erreurs: string[] = [];
const err = (s: string) => { if (erreurs.length < 30) erreurs.push(s); else if (erreurs.length === 30) erreurs.push("..."); };

// ---- Brique 1
let t0 = performance.now();
const b1 = genererBrique1(creerAlea(graine, "brique1"), V);
const tb1 = performance.now() - t0;
const { comptes, recherches } = b1;
if (comptes.length !== 50000) err("nb comptes " + comptes.length);
const parMin = new Map<string, number>();
let deco = { nombre: 0, xX: 0, tiret: 0, nu: 0 };
comptes.forEach((c: any, i: number) => {
  if (c.id !== i) err("id " + i);
  if (!/^[A-Za-z0-9_]{3,16}$/.test(c.pseudo) || !FORME_PSEUDO.test(c.pseudo)) err("forme " + c.pseudo);
  const k = c.pseudo.toLowerCase();
  if (parMin.has(k)) err("doublon " + c.pseudo);
  parMin.set(k, c.id);
  if (/^xX_.*_Xx$/.test(c.pseudo)) deco.xX++;
  else if (/_[0-9]+$/.test(c.pseudo)) deco.tiret++;
  else if (/[0-9]+$/.test(c.pseudo)) deco.nombre++;
  else if (/^[A-Za-z]+$/.test(c.pseudo)) deco.nu++;
  else err("deco inconnue " + c.pseudo);
});
// Levenshtein naïf borné
function lev(a: string, b: string): number {
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
// Damerau (OSA) pour l'inversion
function osa(a: string, b: string): number {
  const m = a.length, n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
const nat = { faute: 0, exacte: 0, introuvable: 0 };
let uneLettre = 0, fauteCasseSeule = 0, fauteVersAutre = 0;
recherches.forEach((r: any, i: number) => {
  if (r.tour !== i * 5) err("tour recherche " + i + " " + r.tour);
  nat[r.nature as keyof typeof nat]++;
  const low = r.saisie.toLowerCase();
  if (r.nature === "exacte") { if (comptes[r.compteVise]?.pseudo !== r.saisie) err("exacte " + r.saisie); }
  else if (r.nature === "introuvable") {
    if (r.compteVise !== null) err("introuvable vise");
    if (parMin.has(low)) err("introuvable existe " + r.saisie);
    if (r.saisie.length === 1) uneLettre++;
  } else {
    const p = comptes[r.compteVise].pseudo;
    const dCasse = osa(r.saisie, p);
    if (dCasse !== 1) err(`faute pas à 1 : ${r.saisie} / ${p} (${dCasse})`);
    if (low === p.toLowerCase()) fauteCasseSeule++;
    else if (parMin.has(low)) { fauteVersAutre++; err("faute = autre pseudo " + r.saisie); }
    if (r.saisie === p) err("faute identique");
  }
});
// paire cas limite
const pairOk = lev(comptes[0].pseudo, comptes[1].pseudo) === 1;
console.log(`graine ${graine} | B1 ${tb1.toFixed(0)} ms | comptes ${comptes.length} | déco nombre ${deco.nombre} xX ${deco.xX} tiret ${deco.tiret} nu ${deco.nu} (décorés ${(100 * (1 - deco.nu / comptes.length)).toFixed(1)} %)`);
console.log(`  recherches ${recherches.length} | natures ${JSON.stringify(nat)} | une lettre ${uneLettre} | fautes de casse seule ${fauteCasseSeule} | paire ${comptes[0].pseudo}/${comptes[1].pseudo} lev1=${pairOk}`);
if (bavard) {
  const a = creerAlea(7, "x");
  console.log("  pseudos :", Array.from({ length: 20 }, () => comptes[a.entier(0, comptes.length - 1)].pseudo).join(" "));
  console.log("  saisies :", recherches.slice(0, 12).map((r: any) => `${r.saisie}[${r.nature[0]}${r.compteVise === null ? "" : ":" + comptes[r.compteVise].pseudo}]`).join(" "));
}

// ---- Brique 2
t0 = performance.now();
const b2 = genererBrique2(creerAlea(graine, "brique2"), V);
const tb2 = performance.now() - t0;
const { minuteriesDepart: dep, evenementsMinuterie: ev } = b2;
const DUR: Record<string, [number, number]> = { recharge: [40, 600], effet: [600, 6000], reapparition: [1200, 12000], recolte: [1200, 12000], "remise-a-zero": [1728000, 1728000] };
const sortes: Record<string, number> = {};
const enCours = new Map<number, number>(); // id -> échéance
const sorteDe = new Map<number, string>();
const joueurDe = new Map<number, number>();
for (const m of dep) {
  sortes[m.sorte] = (sortes[m.sorte] ?? 0) + 1;
  if (enCours.has(m.id)) err("id départ doublon");
  if (!(Number.isInteger(m.echeance) && m.echeance >= 1 && m.echeance <= DUR[m.sorte][1])) err("échéance départ " + m.id);
  if (!(m.joueur >= 0 && m.joueur < V.comptes)) err("joueur départ");
  enCours.set(m.id, m.echeance); sorteDe.set(m.id, m.sorte); joueurDe.set(m.id, m.joueur);
}
let dernier = -1, iev = 0, declTotal = 0, rearmes = 0, maxDecl = 0;
let reportsVides: any[] = [], annulVides: any[] = [];
let sommeReportsRatio = 0, sommeAnnulRatio = 0, nbReports = 0, nbAnnul = 0, nbArmer = 0;
let minEnCours = Infinity, maxEnCours = 0, sommeEnCoursDebut = 0;
const declencheesAuTour = new Map<number, number>(); // id -> tour de déclenchement
const annuleesAuTour = new Map<number, number>();
const annulPuisRearme: number[] = [];
const echeancesAuDela = new Set<number>();
let memeEcheanceDeclenchees = 0;
let dureesArmer: Record<string, number[]> = {};
let prevTour = -1;
for (let t = 0; t < 400; t++) {
  const nEnCoursAvant = enCours.size;
  sommeEnCoursDebut += nEnCoursAvant;
  let rep = 0, ann = 0;
  while (iev < ev.length && ev[iev].tour === t) {
    const e = ev[iev++];
    if (e.tour < prevTour) err("tour recule"); prevTour = e.tour;
    if (joueurDe.has(e.id) && joueurDe.get(e.id) !== e.joueur) err("joueur change " + e.id);
    if (e.action === "armer") {
      nbArmer++;
      if (enCours.has(e.id)) err(`armer en cours id ${e.id} t ${t}`);
      if (!(Number.isInteger(e.echeance) && e.echeance > dernier)) err("armer échéance passée");
      if (declencheesAuTour.has(e.id)) { if (declencheesAuTour.get(e.id) === t - 1) rearmes++; else err(`réarmement pas au tour suivant id ${e.id}`); declencheesAuTour.delete(e.id); }
      if (annuleesAuTour.has(e.id)) { annulPuisRearme.push(e.id); annuleesAuTour.delete(e.id); }
      if (e.echeance - t > 12000) echeancesAuDela.add(e.id);
      enCours.set(e.id, e.echeance); joueurDe.set(e.id, e.joueur);
    } else if (e.action === "reporter") {
      if (!(Number.isInteger(e.echeance) && e.echeance > dernier)) err("report échéance passée");
      if (!(e.echeance > t && e.echeance <= t + 600)) err("report hors 1..600");
      if (!enCours.has(e.id)) reportsVides.push({ ...e, declencheeAu: declencheesAuTour.get(e.id) });
      else { enCours.set(e.id, e.echeance); rep++; }
    } else {
      if (e.echeance !== null) err("annuler avec échéance");
      if (!enCours.has(e.id)) annulVides.push(e);
      else { enCours.delete(e.id); annuleesAuTour.set(e.id, t); ann++; }
    }
  }
  if (iev < ev.length && ev[iev].tour < t) err("événements non triés");
  sommeReportsRatio += rep; sommeAnnulRatio += ann; nbReports += rep; nbAnnul += ann;
  // déclenchement naïf : parcours de toutes les minuteries
  const decl: [number, number][] = [];
  for (const [id, e] of enCours) if (e <= t) decl.push([id, e]);
  const parEch = new Map<number, number>();
  for (const [id, e] of decl) { enCours.delete(id); declencheesAuTour.set(id, t); parEch.set(e, (parEch.get(e) ?? 0) + 1); }
  for (const n of parEch.values()) if (n > 1) memeEcheanceDeclenchees++;
  declTotal += decl.length; maxDecl = Math.max(maxDecl, decl.length);
  dernier = t;
  minEnCours = Math.min(minEnCours, enCours.size); maxEnCours = Math.max(maxEnCours, enCours.size);
}
if (iev !== ev.length) err("événements après 399");
for (const m of dep) if (m.echeance > 12000) echeancesAuDela.add(m.id);
// les déclenchées des tours 0..398 ont une suite rejouée
const tauxRearm = rearmes / declTotal;
console.log(`  B2 ${tb2.toFixed(0)} ms | départ ${dep.length} | sortes ${JSON.stringify(sortes)} | événements ${ev.length} (armer ${nbArmer})`);
console.log(`  déclenchées ${declTotal}, réarmées au tour suivant ${rearmes} (${(100 * tauxRearm).toFixed(1)} %) | décl./tour moy ${(declTotal / 400).toFixed(1)} max ${maxDecl}`);
console.log(`  reports ${nbReports} → par tour pour 1000 en cours ${(1000 * nbReports / sommeEnCoursDebut).toFixed(3)} | annulations ${nbAnnul} → pour 5000 en cours ${(5000 * nbAnnul / sommeEnCoursDebut).toFixed(3)}`);
console.log(`  en cours (après déclenchement) min ${minEnCours} max ${maxEnCours} | reports vides ${JSON.stringify(reportsVides)} | annulations vides ${annulVides.length}`);
console.log(`  cas limites : même échéance déclenchées ensemble ${memeEcheanceDeclenchees} fois (ids 0,1 éch. ${dep[0].echeance},${dep[1].echeance}) | au-delà roue ${echeancesAuDela.size} (id2 éch ${dep[2].echeance}) | annul→réarme ids ${annulPuisRearme.slice(0, 5)} (${annulPuisRearme.length})`);
console.log(`  erreurs : ${erreurs.length ? erreurs.join(" ; ") : "aucune"}`);

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture22/mesure.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/relecture22; tail -40 $S/verifier.log | grep -E "brique1.ts|brique2.ts|all files|^# (tests|pass|fail)|ℹ (tests|pass|fail)|exit|Checked|error" ; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && npx tsx $S/mesure.ts 2026 v
```

Résultat :

```
Exit code 1
ℹ tests 109
ℹ pass 109
ℹ fail 0
ℹ   brique1.ts         |  98.53 |    93.51 |  100.00 | 188-191 323 455-456
ℹ   brique2.ts         | 100.00 |    97.67 |  100.00 | 
ℹ all files            |  98.90 |    96.40 |  100.00 | 
exit 0
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

Error: Transform failed with 4 errors:
<tmp-session>/scratchpad/relecture22/mesure.ts:2:22: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture22/mesure.ts:3:27: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture22/mesure.ts:4:27: ERROR: Top-level await is currently not supported with the "cjs" output format
<tmp-session>/scratchpad/relecture22/mesure.ts:5:34: ERROR: Top-level await is currently not supported with the "cjs" output format
    at failureErrorWithLog (<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/node_modules/esbuild/lib/main.js:1752:15)
    at <cours>/nuit-blanche-studio/.claude/worktrees/issue-7/node_modules/esbuild/lib/main.js:1019:50
    at responseCallbacks.<computed> (<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/node_modules/esbuild/lib/main.js:886:9)
    at handleIncomingPacket (<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/node_modules/esbuild/lib/main.js:941:12)
    at Socket.readFromStdout (<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/node_modules/esbuild/lib/main.js:864:7)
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
S=<tmp-session>/scratchpad/relecture22; mv $S/mesure.ts $S/mesure.mts; node $S/mesure.mts 2026 v 2>&1 | grep -v ExperimentalWarning
```

Résultat :

```
graine 2026 | B1 33 ms | comptes 50000 | déco nombre 22702 xX 3954 tiret 6603 nu 16741 (décorés 66.5 %)
  recherches 80 | natures {"faute":56,"exacte":16,"introuvable":8} | une lettre 1 | fautes de casse seule 11 | paire Brumelame/Brumelane lev1=true
  pseudos : noobelBlade Noobheart4419 Redouchan_82 Supermaster Omegaixbane redaX ultraelBlade alphaixsoul tanksoul4893 loupiAme_33 queen3355 Vampkakiller9523 siryMaster4737 LordmoAile Iceormaster OmegaelZ stormelLord_96 ZelmoSoul5012 firetakiller6015 xX_Dracota_Xx
  saisies : GarouoFeu141[f:GarouoFeu1491] xX_AngeoCroc_Xox[f:xX_AngeoCroc_Xx] Killorbirl[f:KillorGirl] zelanCouer[f:zelanCoeur] Drakoablade[f:DrakoaBlade] BlacktaBoy456[f:BlacktaBoy4516] FoireBlade[f:FireBlade] loupneLord5y89[f:loupneLord5489] xX_pixelaman_Xx[e:xX_pixelaman_Xx] koroKiller8462[f:krooKiller8462] BlUeouSlayer3268[f:BlueouSlayer3268] wolfoukille3657[f:wolfoukiller3657]
  B2 25 ms | départ 50000 | sortes {"recharge":25009,"remise-a-zero":87,"effet":16525,"reapparition":4207,"recolte":4172} | événements 63514 (armer 39597)
  déclenchées 35761, réarmées au tour suivant 21408 (59.9 %) | décl./tour moy 89.4 max 165
  reports 20012 → par tour pour 1000 en cours 1.002 | annulations 3904 → pour 5000 en cours 0.978
  en cours (après déclenchement) min 49835 max 50000 | reports vides [{"tour":40,"action":"reporter","id":3,"joueur":29121,"echeance":633,"declencheeAu":30}] | annulations vides 0
  cas limites : même échéance déclenchées ensemble 399 fois (ids 0,1 éch. 20,20) | au-delà roue 114 (id2 éch 1728000) | annul→réarme ids 4 (1)
  erreurs : aucune
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/relecture22; for g in 1 42 777 123456 4294967295; do node $S/mesure.mts $g 2>&1 | grep -v -i experimental; done
```

Résultat :

```
graine 1 | B1 33 ms | comptes 50000 | déco nombre 22531 xX 4016 tiret 6616 nu 16837 (décorés 66.3 %)
  recherches 80 | natures {"faute":56,"exacte":16,"introuvable":8} | une lettre 1 | fautes de casse seule 11 | paire Brumelame/Brumelane lev1=true
  B2 25 ms | départ 50000 | sortes {"recharge":25093,"remise-a-zero":85,"effet":16686,"recolte":4060,"reapparition":4076} | événements 63839 (armer 39582)
  déclenchées 35718, réarmées au tour suivant 21305 (59.6 %) | décl./tour moy 89.3 max 161
  reports 20307 → par tour pour 1000 en cours 1.017 | annulations 3949 → pour 5000 en cours 0.989
  en cours (après déclenchement) min 49839 max 50000 | reports vides [{"tour":40,"action":"reporter","id":3,"joueur":12326,"echeance":321,"declencheeAu":30}] | annulations vides 0
  cas limites : même échéance déclenchées ensemble 399 fois (ids 0,1 éch. 20,20) | au-delà roue 114 (id2 éch 1728000) | annul→réarme ids 4 (1)
  erreurs : aucune
graine 42 | B1 33 ms | comptes 50000 | déco nombre 22757 xX 4066 tiret 6503 nu 16674 (décorés 66.7 %)
  recherches 80 | natures {"faute":56,"exacte":16,"introuvable":8} | une lettre 1 | fautes de casse seule 11 | paire Brumelame/Brumelane lev1=true
  B2 27 ms | départ 50000 | sortes {"recharge":24988,"remise-a-zero":88,"effet":16683,"recolte":4143,"reapparition":4098} | événements 63263 (armer 39376)
  déclenchées 35503, réarmées au tour suivant 21173 (59.6 %) | décl./tour moy 88.8 max 148
  reports 19918 → par tour pour 1000 en cours 0.998 | annulations 3968 → pour 5000 en cours 0.994
  en cours (après déclenchement) min 49852 max 50000 | reports vides [{"tour":40,"action":"reporter","id":3,"joueur":6464,"echeance":193,"declencheeAu":30}] | annulations vides 0
  cas limites : même échéance déclenchées ensemble 399 fois (ids 0,1 éch. 20,20) | au-delà roue 124 (id2 éch 1728000) | annul→réarme ids 4 (1)
  erreurs : aucune
graine 777 | B1 33 ms | comptes 50000 | déco nombre 22592 xX 4060 tiret 6514 nu 16834 (décorés 66.3 %)
  recherches 80 | natures {"faute":56,"exacte":16,"introuvable":8} | une lettre 1 | fautes de casse seule 11 | paire Brumelame/Brumelane lev1=true
  B2 26 ms | départ 50000 | sortes {"recharge":24860,"remise-a-zero":80,"effet":16722,"recolte":4141,"reapparition":4197} | événements 63585 (armer 39448)
  déclenchées 35498, réarmées au tour suivant 21462 (60.5 %) | décl./tour moy 88.7 max 156
  reports 20124 → par tour pour 1000 en cours 1.008 | annulations 4012 → pour 5000 en cours 1.005
  en cours (après déclenchement) min 49844 max 50000 | reports vides [{"tour":40,"action":"reporter","id":3,"joueur":10904,"echeance":456,"declencheeAu":30}] | annulations vides 0
  cas limites : même échéance déclenchées ensemble 399 fois (ids 0,1 éch. 20,20) | au-delà roue 114 (id2 éch 1728000) | annul→réarme ids 4 (1)
  erreurs : aucune
graine 123456 | B1 32 ms | comptes 50000 | déco nombre 22711 xX 4019 tiret 6642 nu 16628 (décorés 66.7 %)
  recherches 80 | natures {"faute":56,"exacte":16,"introuvable":8} | une lettre 1 | fautes
[… 1685 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture22/casser.mts`

```
import { createHash } from "node:crypto";
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7";
const { creerAlea } = await import(`${W}/bench/generateur/alea.ts`);
const { genererBrique1 } = await import(`${W}/bench/generateur/brique1.ts`);
const { genererBrique2 } = await import(`${W}/bench/generateur/brique2.ts`);
const { VOLUMES } = await import(`${W}/src/contrat.ts`);
const V = VOLUMES.petite;
const h = (o: unknown) => createHash("sha256").update(JSON.stringify(o)).digest("hex").slice(0, 16);

// Reproductibilité
const a1 = h(genererBrique1(creerAlea(2026, "brique1"), V)), a2 = h(genererBrique1(creerAlea(2026, "brique1"), V));
const b1 = h(genererBrique2(creerAlea(2026, "brique2"), V)), b2 = h(genererBrique2(creerAlea(2026, "brique2"), V));
console.log("repro B1", a1, a2, a1 === a2, "| B2", b1, b2, b1 === b2, "| autre graine B1", h(genererBrique1(creerAlea(2027, "brique1"), V)) !== a1);

function essai(nom: string, f: () => unknown) {
  try {
    const r: any = f();
    console.log(`OK   ${nom} →`, r && typeof r === "object" ? Object.fromEntries(Object.entries(r).map(([k, v]: any) => [k, Array.isArray(v) ? v.length : v])) : r);
  } catch (e: any) {
    console.log(`ERR  ${nom} → ${e.constructor.name}: ${e.message}`);
  }
}
const g1 = (vol: any, alea: any = creerAlea(2026, "brique1")) => genererBrique1(alea, vol);
const g2 = (vol: any, alea: any = creerAlea(2026, "brique2")) => genererBrique2(alea, vol);
for (const [nom, v] of [
  ["comptes 0", { ...V, comptes: 0 }], ["comptes 1", { ...V, comptes: 1 }], ["comptes 2", { ...V, comptes: 2 }], ["comptes 3", { ...V, comptes: 3 }],
  ["comptes -5", { ...V, comptes: -5 }], ["comptes 2.5", { ...V, comptes: 2.5 }], ["comptes NaN", { ...V, comptes: Number.NaN }], ["comptes '10'", { ...V, comptes: "10" }],
  ["comptes Infinity", { ...V, comptes: Infinity }], ["rythme 0", { ...V, recherches: { nombre: 1, tousLesTours: 0 } }], ["nombre 0", { ...V, recherches: { nombre: 0, tousLesTours: 5 } }],
  ["rythme 1/1", { ...V, recherches: { nombre: 1, tousLesTours: 1 } }], ["rythme 1/400", { ...V, recherches: { nombre: 1, tousLesTours: 400 } }], ["rythme 1/1000", { ...V, recherches: { nombre: 1, tousLesTours: 1000 } }],
  ["rythme 3/1", { ...V, recherches: { nombre: 3, tousLesTours: 1 } }], ["rythme null", { ...V, recherches: null }], ["volumes null", null], ["volumes []", []],
  ["comptes 30000 nus saturés? 200000", { ...V, comptes: 200_000 }],
] as [string, any][]) essai("B1 " + nom, () => g1(v));
essai("B1 alea null", () => g1(V, null));
essai("B1 alea {}", () => g1(V, {}));
// comptes=2 avec recherches : exactes/fautes ne peuvent viser que 0 ou 1
essai("B1 comptes 2 détail", () => { const r = g1({ ...V, comptes: 2 }); return { n: r.recherches.length, ex: r.recherches.slice(0, 3).map((x: any) => x.saisie).join(",") }; });

for (const [nom, v] of [
  ["minuteries 0", { ...V, minuteries: 0 }], ["minuteries 4", { ...V, minuteries: 4 }], ["minuteries 5", { ...V, minuteries: 5 }], ["minuteries 6", { ...V, minuteries: 6 }],
  ["minuteries -1", { ...V, minuteries: -1 }], ["minuteries 1.5", { ...V, minuteries: 1.5 }], ["comptes 0", { ...V, comptes: 0 }], ["comptes 1", { ...V, comptes: 1 }],
  ["minuteries '5'", { ...V, minuteries: "5" }], ["volumes null", null],
] as [string, any][]) essai("B2 " + nom, () => g2(v));
essai("B2 alea null", () => g2(V, null));

// Temps à 10x et 100x
for (const k of [10, 100]) {
  let t = performance.now();
  try { const r = g1({ ...V, comptes: V.comptes * k }); const nu = r.comptes.filter((c: any) => /^[A-Za-z]+$/.test(c.pseudo)).length; console.log(`B1 x${k}: ${(performance.now() - t).toFixed(0)} ms, nus ${(100 * nu / r.comptes.length).toFixed(1)} %`); }
  catch (e: any) { console.log(`B1 x${k}: ERR ${e.message} après ${(performance.now() - t).toFixed(0)} ms`); }
  t = performance.now();
  try { const r = g2({ ...V, minuteries: V.minuteries * k, comptes: V.comptes * k }); console.log(`B2 x${k}: ${(performance.now() - t).toFixed(0)} ms, ${r.evenementsMinuterie.length} événements`); }
  catch (e: any) { console.log(`B2 x${k}: ERR ${e.message}`); }
}

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture22/casser.mts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/relecture22; node --max-old-space-size=8192 $S/casser.mts 2>&1 | grep -v -i experimental
```

Résultat :

```
repro B1 f855f5e5fff4faff f855f5e5fff4faff true | B2 7775564d59823b07 7775564d59823b07 true | autre graine B1 true
ERR  B1 comptes 0 → RangeError: Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu 0)
ERR  B1 comptes 1 → RangeError: Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu 1)
OK   B1 comptes 2 → { comptes: 2, recherches: 80 }
OK   B1 comptes 3 → { comptes: 3, recherches: 80 }
ERR  B1 comptes -5 → RangeError: Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu -5)
ERR  B1 comptes 2.5 → RangeError: Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu 2.5)
ERR  B1 comptes NaN → RangeError: Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu NaN)
ERR  B1 comptes '10' → TypeError: Générateur brique 1 : le nombre de comptes doit être un nombre
ERR  B1 comptes Infinity → RangeError: Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu Infinity)
ERR  B1 rythme 0 → RangeError: Générateur brique 1 : l'intervalle des recherches doit être un entier d'au moins 1 (reçu 0)
ERR  B1 nombre 0 → RangeError: Générateur brique 1 : le nombre de recherches doit être un entier d'au moins 1 (reçu 0)
OK   B1 rythme 1/1 → { comptes: 50000, recherches: 400 }
OK   B1 rythme 1/400 → { comptes: 50000, recherches: 1 }
OK   B1 rythme 1/1000 → { comptes: 50000, recherches: 1 }
OK   B1 rythme 3/1 → { comptes: 50000, recherches: 1200 }
ERR  B1 rythme null → TypeError: Générateur brique 1 : le rythme des recherches doit être un objet
ERR  B1 volumes null → TypeError: Générateur brique 1 : les volumes doivent être un objet
ERR  B1 volumes [] → TypeError: Générateur brique 1 : le nombre de comptes doit être un nombre
OK   B1 comptes 30000 nus saturés? 200000 → { comptes: 200000, recherches: 80 }
ERR  B1 alea null → TypeError: Cannot read properties of null (reading 'choisir')
ERR  B1 alea {} → TypeError: alea.choisir is not a function
OK   B1 comptes 2 détail → { n: 80, ex: 'Brumelne,Brrumelane,Brumelaae' }
ERR  B2 minuteries 0 → RangeError: Générateur brique 2 : le nombre de minuteries doit être un entier d'au moins 5 (reçu 0)
ERR  B2 minuteries 4 → RangeError: Générateur brique 2 : le nombre de minuteries doit être un entier d'au moins 5 (reçu 4)
OK   B2 minuteries 5 → { minuteriesDepart: 5, evenementsMinuterie: 12 }
OK   B2 minuteries 6 → { minuteriesDepart: 6, evenementsMinuterie: 15 }
ERR  B2 minuteries -1 → RangeError: Générateur brique 2 : le nombre de minuteries doit être un entier d'au moins 5 (reçu -1)
ERR  B2 minuteries 1.5 → RangeError: Générateur brique 2 : le nombre de minuteries doit être un entier d'au moins 5 (reçu 1.5)
ERR  B2 comptes 0 → RangeError: Générateur brique 2 : le nombre de comptes doit être un entier d'au moins 1 (reçu 0)
OK   B2 comptes 1 → { minuteriesDepart: 50000, evenementsMinuterie: 63514 }
ERR  B2 minuteries '5' → TypeError: Générateur brique 2 : le nombre de mi
[… 332 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 1,32p tests/generateur-brique1.test.ts; sed -n 195,231p tests/generateur-brique1.test.ts; sed -n 1,38p tests/generateur-brique2.test.ts; sed -n 66,227p tests/generateur-brique2.test.ts | grep -v '^\s*$' | head -120
```

Résultat :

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
  // comptes, soit 500 : c'est la paire fabriquée exprès,
[… 7326 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 406,452p tests/generateur-brique2.test.ts; git diff --stat 7199291 HEAD; grep -rn "Math.random\|Date\|performance\|hrtime" bench/generateur/brique1.ts bench/generateur/brique2.ts
```

Résultat :

```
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

 bench/generateur/brique1.ts      | 480 ++++++++++++++++++++++++++++++++++++-
 bench/generateur/brique2.ts      | 445 ++++++++++++++++++++++++++++++++++-
 tests/generateur-brique1.test.ts | 403 +++++++++++++++++++++++++++++++
 tests/generateur-brique2.test.ts | 497 +++++++++++++++++++++++++++++++++++++++
 4 files changed, 1807 insertions(+), 18 deletions(-)
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/relecture22; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-7"; rm -rf $S/rouge && mkdir $S/rouge && cd "$W" && git archive 1b8d771 | tar -x -C $S/rouge && ln -s "$W/node_modules" $S/rouge/node_modules && cd $S/rouge && node --test tests/generateur-brique1.test.ts tests/generateur-brique2.test.ts 2>&1 | grep -E "à implémenter|^ℹ (pass|fail)" | sort | uniq -c | head
```

Résultat :

```
   3       message: 'Générateur brique 1 : à implémenter (issue #7)',
   2       message: 'Générateur brique 2 : à implémenter (issue #7)',
   3     actual: Error: Générateur brique 1 : à implémenter (issue #7)
   2     actual: Error: Générateur brique 2 : à implémenter (issue #7)
  15   Error: Générateur brique 1 : à implémenter (issue #7)
  18   Error: Générateur brique 2 : à implémenter (issue #7)
   1 ℹ fail 38
   1 ℹ pass 0
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture22/verdict.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Périmètre relu : `bench/generateur/brique1.ts`, `bench/generateur/brique2.ts`, `tests/generateur-brique1.test.ts`, `tests/generateur-brique2.test.ts` (commits `1b8d771` puis `e8b7ee1`). `git diff --stat 7199291 HEAD` ne montre que ces quatre fichiers. Toutes les mesures ci-dessous viennent de scripts jetables écrits hors du dépôt, avec un modèle naïf à moi (dans un tour : les événements dans l'ordre du fichier, puis le déclenchement par un parcours de toute la table). Je n'ai pas repris les chiffres du rapport de l'auteur.

## Critères d'acceptation

| Critère | Preuve |
| --- | --- |
| 50 000 comptes (id, pseudo), identifiants de 0 à 49 999 | mesuré, graine 2026 et cinq autres graines (1, 42, 777, 123456, 4294967295) |
| Pseudos de 3 à 16 caractères `[A-Za-z0-9_]`, uniques sans tenir compte de la casse | 0 violation sur les 6 graines (`FORME_PSEUDO` et doublons en minuscules) |
| Syllabes de jeu, souvent décorés | graine 2026 : 22 702 finis par un nombre, 3 954 en xX_…_Xx, 6 603 en _nombre, 16 741 nus, soit **66,5 % de pseudos décorés**. Exemples : `noobelBlade Noobheart4419 Redouchan_82 Supermaster Omegaixbane redaX alphaixsoul LordmoAile xX_Dracota_Xx`. Ils ressemblent bien à des pseudos de joueurs. |
| Beaucoup de pseudos à une lettre près, et la paire du cas limite | comptes 0 et 1, `Brumelame` et `Brumelane` (distance 1, vérifiée) ; le test en compte plus de 500 |
| 80 recherches, une tous les 5 tours (0, 5… 395) | mesuré |
| 56 avec faute, 16 exactes, 8 introuvables (parts exactes) | mesuré sur les 6 graines |
| Chaque saisie avec faute est à une faute du pseudo visé et n'est le pseudo d'aucun autre compte | distance de Damerau (inversion comprise) = 1 pour les 56 ; aucune ne retombe sur un autre compte |
| Saisies introuvables : aucun compte visé, aucun pseudo existant (casse ignorée) | 8/8 sur les 6 graines |
| Saisie d'une seule lettre | 1 sur chaque graine, rangée parmi les introuvables |
| 50 000 minuteries de départ, de 1 à la durée de leur sorte | graine 2026 : recharge 25 009, effet 16 525, réapparition 4 207, récolte 4 172, remise à zéro 87 (parts de 3 000, 2 000, 495, 495 et 10 sur 6 000) |
| Durées (20 tours par seconde) | constantes `DUREES` : 40 à 600 tours, 600 à 6 000, 1 200 à 12 000, 1 728 000 ; tous les armements rejoués sont dans les fourchettes |
| 60 % des déclenchées réarmées | 21 408 sur 35 761, **59,9 %** (de 59,5 à 60,5 % selon la graine). Le réarmement tombe toujours au tour qui suit. |
| 1 report par tour pour 1 000 minuteries en cours | **1,002** pour 1 000 (de 0,988 à 1,017 selon la graine) |
| 1 annulation par tour pour 5 000 minuteries en cours | **0,978** pour 5 000 (de 0,978 à 1,014) |
| Événements conformes au contrat | 0 armement d'une minuterie en cours, 0 échéance passée, 0 tour qui recule, 0 annulation dans le vide, sur les 6 graines |
| Un seul report « dans le vide », celui du cas limite | graine 2026 : `{tour 40, reporter, id 3}`, la minuterie 3 s'est déclenchée au tour 30 ; c'est le seul sur chacune des 6 graines |
| Cas limites de la brique 2 | les minuteries 0 et 1 se déclenchent ensemble au tour 20 ; la 2 a une échéance de 1 728 000, et 106 à 124 autres échéances dépassent 12 000 tours ; le report dans le vide de la 3 ; la 4 annulée au tour 50 puis réarmée au tour 60. Tous présents sur les 6 graines. |
| Minuteries en cours au fil des 400 tours | entre 49 835 et 50 000 (après le déclenchement de chaque tour) |
| Déclenchements par tour | 89,4 en moyenne, 165 au plus (graine 2026) |
| Même graine, même JSON à l'octet près ; autre graine, autres données | sha256 identique sur deux appels (B1 `f855f5e5…`, B2 `7775564d…`) ; la graine 2027 donne autre chose |
| Aucun algorithme des briques, aucun index | voir « Données seulement » plus bas |
| Constantes nommées et commentées, avec leur source | syllabes, décorations et CHANCE_MAJUSCULE viennent du prototype ; PARTS_SORTES (le « quelques » des remises à zéro chiffré à 10 sur 6 000 et justifié) ; CHANCE_* et REPORT_MAX citent le README ou le prototype ; ESSAIS_MAX est justifié |
| Tests d'abord | `1b8d771` seul : 38 tests en échec sur « Générateur brique N : à implémenter (issue #7) », 0 en succès. Le code arrive dans `e8b7ee1`. |
| `npm run verifier` | vert : 109 tests passent ; couverture de brique1.ts 98,5 % des lignes et 93,5 % des branches, de brique2.ts 100 % et 97,7 % |

## Données seulement, reproductibilité

- **L'ensemble `pris` (pseudos en minuscules)** : acceptable. Il ne sert qu'à répondre « déjà pris ? » en appartenance exacte, comme un registre des inscriptions. Il ne donne aucune réponse de la brique 1, qui cherche des pseudos proches et non identiques. Il n'est jamais parcouru, donc l'ordre de ses éléments n'influe sur aucun tirage.
- **Brique 2** : chaque minuterie écrit bien sa propre histoire (`suivre`). Le générateur n'a ni tas ni roue, et ne demande jamais « quelle est la prochaine minuterie à déclencher ». Les casiers `parTour` ne servent qu'à ranger la sortie par tour, puis par ordre de création (un tri par casiers), et ne sont jamais interrogés.
- Aucun `Math.random`, aucune horloge (`Date`, `performance`, `hrtime`) dans les deux fichiers. Aucun `Set`, aucune `Map` ni aucun objet n'est parcouru : l'ordre des tirages ne dépend que de l'aléa reçu.
- **`Math.log` dans `tirerAttente`** (brique2.ts:134) : le risque réel est négligeable. V8 calcule `Math.log` avec sa propre copie de fdlibm (`ieee754::log`), pas avec la bibliothèque mathématique du système : même version de Node, même résultat sur macOS, Linux ou Windows. Même si un dernier chiffre différait d'une machine à l'autre, `Math.floor` ne changerait de valeur que si le quotient tombait à moins de 1e-13 d'un entier, soit environ une chance sur 10^8 pour une génération entière. Il existe une façon simple de s'en passer : précalculer `survie[k] = (1 - p)^k` par multiplications successives pour k de 1 à NOMBRE_TOURS (+1), puis rendre le premier k tel que `survie[k] <= u`, ou « au-delà ». Il n'y a alors que des opérations IEEE de base, exactes à l'octet près partout. Cette façon est facultative.
- **Loi géométrique** : la formule est juste. Avec u dans (0, 1], P(k > n) = P(u <= (1 - p)^n) = (1 - p)^n : on obtient la loi géométrique de support {1, 2, …} et d'espérance 1/p. Le premier événement possible tombe au tour qui suit l'armement (au tour 0 pour une minuterie de départ, armée en « -1 »). u = 1 - reel() vaut au moins 2^-32 : jamais log(0). Le taux de report mesuré (1,002 pour 1 000) le confirme.

## Essais pour casser

| Entrée | Résultat |
| --- | --- |
| B1 : comptes 0, 1, -5, 2,5, NaN, Infinity | RangeError « Générateur brique 1 : le nombre de comptes doit être un entier d'au moins 2 (reçu …) » |
| B1 : comptes « 10 » (chaîne), volumes `[]` | TypeError avec préfixe |
| B1 : comptes 2 et 3 | fonctionne (80 recherches, fautes faites sur la paire) |
| B1 : rythme 0 ou nombre 0 ; rythme `null` ; volumes `null` | RangeError, TypeError, TypeError, avec préfixe |
| B1 : rythmes 1/1, 3/1, 1/400, 1/1000 | 400, 1 200, 1 et 1 recherches |
| B2 : minuteries 0, 4, -1, 1,5 ; comptes 0 | RangeError avec préfixe (il faut au moins 5 minuteries pour les cas limites) |
| B2 : minuteries 5 et 6 ; comptes 1 | fonctionne |
| B1 et B2 : aléa `null` ou `{}` | TypeError **sans préfixe** (« Cannot read properties of null ») : voir les améliorations |
| Temps, petite échelle | B1 33 ms, B2 25 ms |
| Temps, ×10 | B1 523 ms, B2 167 ms |
| Temps, ×100 | B1 8,2 s, B2 2,1 s (6,36 millions d'événements) |
| Pseudos nus | 33,5 % à la petite échelle, 5,0 % à ×10, 0,5 % à ×100 : la saturation signalée par l'auteur est confirmée |

## Problèmes

### Bloquant

Aucun.

### À améliorer plus tard

1. **Les pseudos nus saturent** (brique1.ts:47-73). Il y a environ 25 000 combinaisons nues distinctes sans tenir compte de la casse (50 débuts × 18 milieux × 28 fins), alors que 45 % de 50 000 en demanderaient 22 500. On mesure 33,5 % de nus au lieu de 45 % à la petite échelle, et 0,5 % à ×100. Ce n'est **pas bloquant pour la petite échelle** : « souvent décorés » reste vrai, le test se contente de 40 à 70 %, et le cadrage ne fixe aucune part exacte (c'est le prototype qui donne 45 %). En revanche, à la moyenne et à la grande échelle, le test sortira de sa fourchette et le jeu de données sera presque entièrement décoré. Décision d'équipe avant le sprint 2 : allonger les listes de syllabes, ou accepter et documenter.
2. **Les fautes de majuscule** (11 sur 56) retombent sur le pseudo visé dès qu'on ignore la casse (brique1.ts:301-320, voulu et commenté). La brique 1 normalise la casse : ces saisies sont donc à distance 0, de vraies saisies exactes, et elles gonfleront le rappel « sur les saisies avec faute » (piège de CLAUDE.md). C'est conforme au README, qui cite la majuscule parmi les fautes, mais à signaler à l'équipe : il faudrait compter le rappel sur les 45 autres, ou le dire dans l'ADR de la brique 1.
3. **L'aléa n'est pas validé** (brique1.ts:471, brique2.ts:416). `genererBrique1(null, …)` lève une TypeError brute sans le préfixe « Générateur brique N : ». Ce n'est pas grave : l'aléa vient toujours de `generer.ts`. Mais le contrat demande de vérifier les arguments dans l'ordre et d'écrire des messages en français. Il suffirait de vérifier que c'est un objet doté de `entier`, puis de lever une TypeError avec le préfixe.
4. La minuterie 4 n'est pas remplacée entre son annulation (tour 50) et son réarmement (tour 60) : il y a une minuterie en cours de moins pendant 10 tours. C'est sans effet mesurable, mais on pourrait le dire en une ligne dans l'en-tête.
5. Le commentaire du test (generateur-brique2.test.ts, vers la ligne 436) dit que les annulations « font au plus 8 % du volume » : or chaque annulation ordinaire est remplacée au même tour, donc la baisse réelle vient presque seulement des déclenchées du tour (au plus 165). La fourchette de 85 à 105 % reste juste ; seul le raisonnement est à corriger.

## Ce que je n'ai pas vérifié

- Je n'ai pas branché ces données sur une vraie brique 2 (elle n'existe pas encore) : seulement sur mon modèle naïf et sur celui du test.
- L'empreinte `shasum` des fichiers écrits par `bench/generer.ts` sur disque : hors du périmètre de la PR. J'ai vérifié la reproductibilité sur le JSON en mémoire.
- La reproductibilité sur un autre système (Linux ou Windows) : je n'ai pu tester que macOS avec Node 24.22.1. Le raisonnement sur fdlibm se trouve plus haut.
- La CI GitHub (`qualite`, `tests`, `securite`) : seul `npm run verifier` a tourné, en local.

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture22/verdict.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh pr review 22 -R RaptorZ99/nuit-blanche-studio --comment --body-file <tmp-session>/scratchpad/relecture22/verdict.md && gh pr view 22 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1] | .state + " " + (.body|.[0:60])'
```

Résultat :

```
COMMENTED **Verdict de l'agent relecteur : APPROUVÉ**

Périmètre relu
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && git status --short | head
```

Résultat :

```
(Bash completed with no output)
```

### Réponse de l'agent (15:18:06 UTC)

**Verdict : APPROUVÉ.** Aucun problème bloquant. Le verdict est publié dans la pull request #22 (relecture en commentaire). Je n'ai modifié aucun fichier suivi, et le worktree est propre.

**Vérifications préalables.** La pull request #22 est bien celle de la branche `feat/7-generateur-comptes-minuteries`. La comparaison avec `7199291` ne touche que les quatre fichiers du ticket. Le commit de test `1b8d771`, rejoué seul, donne 38 tests en échec pour la bonne raison (« à implémenter (issue #7) »). `npm run verifier` est vert : 109 tests, couverture de 98,5 % des lignes et 93,5 % des branches pour `brique1.ts`, 100 % et 97,7 % pour `brique2.ts`.

## Mesures (graine 2026 ; mêmes invariants avec les graines 1, 42, 777, 123456 et 4294967295)

**Brique 1**
- **Comptes :** 50 000 comptes. Aucun pseudo hors forme, aucun doublon en ignorant la casse.
- **Décorations :** 66,5 % de pseudos décorés : 22 702 finis par un nombre, 3 954 en xX_…_Xx, 6 603 en _nombre, 16 741 nus.
- **Vraisemblance :** les pseudos ressemblent à des pseudos de joueurs (`Noobheart4419`, `Redouchan_82`, `xX_Dracota_Xx`, `LordmoAile`).
- **Recherches :** 80, aux tours 0, 5… 395 : 56 avec faute, 16 exactes, 8 introuvables, exactement.
- **Saisies avec faute :** chacune est à une faute du pseudo visé (inversion comprise), et aucune n'est le pseudo d'un autre compte.
- **Saisies introuvables :** aucune ne correspond à un pseudo existant.
- **Cas limites :** les trois sont présents, sur toutes les graines : la paire `Brumelame`/`Brumelane` (comptes 0 et 1), une saisie d'une seule lettre, des saisies introuvables.

**Brique 2**, rejouée avec mon propre modèle naïf :
- **Contrat respecté :** aucun armement d'une minuterie en cours, aucune échéance passée, aucun tour qui recule, aucune annulation dans le vide.
- **Report dans le vide :** un seul, celui du cas limite (minuterie 3 : déclenchée au tour 30, reportée au tour 40).
- **Taux :**

| Mesure | Résultat | Écart sur les six graines |
| --- | --- | --- |
| Déclenchées réarmées (attendu 60 %) | 59,9 % | 59,5 à 60,5 % |
| Reports par tour pour 1 000 minuteries en cours | 1,002 | 0,988 à 1,017 |
| Annulations par tour pour 5 000 minuteries en cours | 0,978 | 0,978 à 1,014 |

- **Minuteries en cours :** entre 49 835 et 50 000 au fil des 400 tours.
- **Déclenchements par tour :** 89,4 en moyenne, 165 au plus.
- **Sortes :** 25 009 recharges, 16 525 effets, 4 207 réapparitions, 4 172 récoltes, 87 remises à zéro.
- **Cas limites :** les quatre sont présents sur toutes les graines : minuteries 0 et 1 à la même échéance (tour 20), minuterie 2 à 1 728 000 tours (et une centaine d'autres échéances au-delà de 12 000), le report dans le vide de la 3, la 4 annulée au tour 50 puis réarmée au tour 60.

**Reproductibilité.** Deux appels donnent le même JSON à l'octet près (même sha256), et une autre graine donne d'autres données. Aucun `Math.random`, aucune horloge. Les `Set` et `Map` ne servent qu'à tester une appartenance, jamais à un parcours : l'ordre des tirages ne dépend que de l'aléa.

**`Math.log` :** le risque est négligeable. V8 a sa propre copie de la bibliothèque mathématique (fdlibm) et ne passe pas par celle du système : même version de Node, même résultat sur toute machine. L'arrondi ne pourrait changer que si le quotient tombait à moins de 1e-13 d'un entier. Pour s'en passer simplement, on peut précalculer une table de (1 − p)^k par multiplications successives, pour k jusqu'à 400, et prendre le premier k tel que la table descend sous u.

**Loi géométrique :** la formule est juste. L'espérance vaut 1/p, et le premier événement peut tomber dès le tour qui suit l'armement.

**Données seulement :** l'ensemble `pris` (pseudos en minuscules) est acceptable. Il ne répond que « déjà pris ? » sur un pseudo identique, alors que la brique 1 cherche des pseudos proches. Le générateur de la brique 2 écrit bien une histoire par minuterie : ni tas ni roue, et les casiers par tour ne servent qu'à ranger la sortie.

**Essais pour casser :**
- Volumes à 0, négatifs, à virgule, NaN, Infinity, de mauvais type, `null` ; rythme à 0 : `TypeError` ou `RangeError`, avec un message en français qui commence par le nom de la pièce.
- Petits volumes (2 comptes, 5 minuteries) : la génération fonctionne.
- Temps de génération (brique 1 / brique 2) :

| Volume | Brique 1 | Brique 2 |
| --- | --- | --- |
| Petite échelle | 33 ms | 25 ms |
| × 10 | 523 ms | 167 ms |
| × 100 | 8,2 s | 2,1 s (6,4 millions d'événements) |

## À améliorer plus tard (non bloquant)

1. **Saturation des pseudos nus** (`bench/generateur/brique1.ts`, lignes 47 à 73) : confirmée. Il y a environ 25 000 combinaisons nues distinctes, pour 22 500 demandées. On mesure 33,5 % de nus au lieu de 45 % à la petite échelle, 5 % à ×10 et 0,5 % à ×100. Ce n'est pas bloquant pour la petite échelle : « souvent décorés » reste vrai, et le test accepte de 40 à 70 % de décorés. Il faut une décision d'équipe avant le sprint 2 : à la moyenne et à la grande échelle, le test échouera.
2. **Fautes de majuscule** (`brique1.ts`, lignes 301 à 320) : 11 des 56 saisies avec faute ne diffèrent que par la casse. Une fois la casse normalisée, ce sont des saisies exactes, et elles gonfleront le rappel compté sur les saisies avec faute (piège de CLAUDE.md). C'est conforme au README, mais à dire à l'équipe et dans l'ADR de la brique 1.
3. **Aléa non validé** (`brique1.ts:471`, `brique2.ts:416`) : un aléa `null` lève une `TypeError` brute, sans le préfixe « Générateur brique N : ». Sans conséquence aujourd'hui, puisque l'aléa vient toujours du générateur.
4. **Minuterie 4** : elle n'est pas remplacée entre le tour 50 et le tour 60, donc une minuterie en cours de moins pendant 10 tours. Effet négligeable ; une ligne dans l'en-tête suffirait.
5. **Commentaire de test faux** (`tests/generateur-brique2.test.ts`, vers la ligne 436) : il dit que les annulations font baisser le nombre en cours jusqu'à 8 %. Or chaque annulation est remplacée au même tour. La fourchette testée reste juste, seul le raisonnement est à corriger.

## Ce que je n'ai pas pu vérifier

- Les données n'ont pas été branchées sur une vraie brique 2, qui n'existe pas encore.
- Je n'ai pas vérifié l'empreinte `shasum` des fichiers écrits sur disque par `bench/generer.ts` : c'est hors du périmètre de la pull request. La reproductibilité a été vérifiée sur le JSON en mémoire.
- Je n'ai testé que macOS avec Node 24.22.1, pas d'autre système.
- La CI GitHub (`qualite`, `tests`, `securite`) n'a pas été regardée.

Tout est dans `<tmp-session>/scratchpad/relecture22/` :
- `verdict.md` : le texte publié ;
- `mesure.mts` : les mesures des deux briques ;
- `casser.mts` : la reproductibilité, les essais pour casser et les temps.
