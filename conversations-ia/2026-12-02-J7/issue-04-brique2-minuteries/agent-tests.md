# Conversation IA - agent de tests (Claude Opus 5.5)

- Agent : agent de tests (Claude Opus 5.5)
- Effort : high
- Issue : #4 - Brique 2 : instance de référence, puis tas binaire
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:46:17 UTC)

Tu es l'**agent de tests** de l'issue #4 (brique 2, déclencher les minuteries à l'heure) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de tests et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4` (chemin avec espaces : guillemets). Branche `feat/4-brique2-minuteries`, qui part de la branche du contrat, pas encore fusionnée dans `main` : c'est voulu. Lance `npm ci`. Auteur des commits : l'identité par défaut du dépôt.

## Ta mission

`gh issue view 4 -R RaptorZ99/nuit-blanche-studio`, puis dans `src/contrat.ts` tout ce qui touche la brique 2 (`Minuteries`, `CreerMinuteries`, `TAILLE_ROUE`, les types des minuteries et des événements) et la fonction vide `src/brique2-minuteries/index.ts`. Tu écris un seul fichier : `tests/brique2.test.ts`.

1. **L'instance de référence** de la fiche de cadrage (§4, brique 2) : 8 minuteries sur 6 tours. Elle contient : deux minuteries à la même échéance (l'ordre d'armement départage), une reportée, une annulée puis réarmée, une reportée au tour en cours, une remise à zéro quotidienne dont l'échéance dépasse la roue de 12 000 tours (elle ne se déclenche donc pas pendant les 6 tours, et le test le vérifie). Dans un tour, les événements s'appliquent d'abord, le déclenchement ensuite ; le rang d'armement est gardé lors d'un report, renouvelé par un réarmement après annulation (c'est le contrat).
2. **L'ordre de déclenchement attendu, écrit à la main**, tour par tour : en commentaire, un tableau « tour, événements du tour, minuteries en cours avec leur échéance et leur rang, déclenchées dans l'ordre », avec la raison de chaque départage. Un étudiant doit pouvoir le refaire au tableau.
3. **Les cas limites** de l'issue : le report d'une minuterie déjà déclenchée (rend `false`, rien ne se redéclenche jamais), l'annulation d'une minuterie inconnue, armer une minuterie déjà en cours, une échéance déjà passée, un tour qui recule, un tour sans rien à déclencher, un saut de plusieurs tours, des identifiants et des échéances mal formés (non entiers, négatifs, `NaN`, mauvais type). Suis à la lettre les erreurs que le contrat annonce.
4. **Un test de propriété à graine fixe** : avec `creerAlea(2026, "test-brique2")` de `bench/generateur/alea.ts`, quelques centaines d'opérations mêlées (armer, reporter, annuler, déclencher) appliquées à la brique et à un modèle naïf écrit dans le test (une simple liste triée à chaque tour) : mêmes déclenchements, même ordre, aucun identifiant déclenché deux fois sans réarmement.
5. Les tests doivent échouer parce que la fonction vide lève « Brique 2 : à implémenter (issue #4) ». `npm run lint` et `npm run types` passent. Commit `test(brique2): instance de référence, cas limites et modèle naïf`, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && git status && git log --oneline -5 && ls tests src src/brique2-minuteries bench bench/generateur && gh issue view 4 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
On branch feat/4-brique2-minuteries
nothing to commit, working tree clean
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
acaa147 Fusion de la PR #13 : socle TypeScript, npm test, règles de contribution et CI (#1)
00e804a docs(conversations): export des agents de l'issue #1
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

src/brique2-minuteries:
index.ts

tests:
a-implementer.test.ts
alea.test.ts
depot.test.ts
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


[… 1018 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && cat src/contrat.ts && cat src/brique2-minuteries/index.ts src/a-implementer.ts && cat bench/generateur/alea.ts && cat tests/a-implementer.test.ts && cat package.json
```

Résultat :

```
<persisted-output>
Output too large (48.4KB). Full output saved to: ~/.claude/projects/-Users-Workingplace-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/biofj30bk.txt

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && grep -n -i "brique 2\|minuter\|TAILLE_ROUE\|Brique2\|^// ====" src/contrat.ts | head -80
```

Résultat :

```
22://   armer une minuterie déjà en cours). Le message est en français et commence
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
32:// =============================================================================
34:// =============================================================================
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
57:  minuteries: number;
69:  minuteries: 5,
77:// =============================================================================
79:// =============================================================================
113:  /** Minuteries en cours au tour 0 (brique 2). */
114:  minuteries: number;
139:    minuteries: 50_000,
149:// =============================================================================
151:// =============================================================================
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
427:// =============================================================================
429:// =============================================================================
497:// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------
500: * L'objet des minuteries, qui garde toutes les minuteries en cours.
502: * Il se souvient du dernier tour déclenché (aucun au départ). Une minuterie est
505: * vie de l'objet. Le rang départage deux minuteries de même échéance (la
510: * annuler), puis déclenche le tour : une minuterie armée ou reportée au tour en
515: *   « Brique 2 : l'identifiant doit être un nombre » (ou « l'échéance », « le tour ») ;
517: *   « Brique 2 : l'identifiant doit être un entier positif ou nul » (de même) ;
519: *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
521:export interface Minuteries {
523:   *
[… 1825 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && sed -n 195,250p src/contrat.ts && sed -n 490,565p src/contrat.ts && sed -n 865,895p src/contrat.ts && cat src/brique2-minuteries/index.ts src/a-implementer.ts && cat tests/a-implementer.test.ts && grep -n "export" bench/generateur/alea.ts && cat package.json
```

Résultat :

```
  /** Exacte, avec une faute ou introuvable. */
  nature: NatureSaisie;
  /** L'identifiant du compte que le joueur cherchait ; null si introuvable. */
  compteVise: number | null;
}

// --- Brique 2 : les minuteries ----------------------------------------------

/** La sorte d'une minuterie : à quoi elle sert dans le jeu. */
export type SorteMinuterie = "recharge" | "effet" | "reapparition" | "recolte" | "remise-a-zero";

/** Toutes les sortes, pour les tirer au hasard ou les valider. */
export const SORTES_MINUTERIE: readonly SorteMinuterie[] = [
  "recharge",
  "effet",
  "reapparition",
  "recolte",
  "remise-a-zero",
];

/** Une minuterie en cours au tour 0, avant le premier tour rejoué. */
export interface MinuterieDepart {
  /** Identifiant, entier d'au moins 0, unique parmi les minuteries en cours. */
  id: number;
  /** Identifiant du compte du joueur concerné. */
  joueur: number;
  /** À quoi elle sert : la brique ne s'en sert pas, la donnée rend le jeu lisible. */
  sorte: SorteMinuterie;
  /** Tour où elle doit se déclencher, entier d'au moins 0. */
  echeance: number;
}

/** Ce qu'un joueur fait à une minuterie : la lancer, changer son échéance, la retirer. */
export type ActionMinuterie = "armer" | "reporter" | "annuler";

/** Les trois actions, pour les tirer au hasard ou les valider. */
export const ACTIONS_MINUTERIE: readonly ActionMinuterie[] = ["armer", "reporter", "annuler"];

/** Un événement de minuterie pendant un tour. */
export interface EvenementMinuterie {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Armer, reporter ou annuler. */
  action: ActionMinuterie;
  /** Identifiant de la minuterie. */
  id: number;
  /** Identifiant du compte du joueur concerné. */
  joueur: number;
  /** Nouveau tour d'échéance pour armer et reporter ; null pour annuler. */
  echeance: number | null;
}

/** Taille de la roue de la file à seaux : 12 000 tours, soit 10 minutes. */
export const TAILLE_ROUE = 12_000;

// --- Brique 3 : la carte et les demandes de chemin ---------------------------
 *   la forme FORME_PSEUDO), avec un message qui commence par
 *   « Brique 1 : le compte d'indice <i> ».
 * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
 * jamais deux pseudos se confondaient, l'identifiant départagerait.
 */
export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;

// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------

/**
 * L'objet des minuteries, qui garde toutes les minuteries en cours.
 *
 * Il se souvient du dernier tour déclenché (aucun au départ). Une minuterie est
 * « en cours » de son armement jusqu'à son déclenchement ou son annulation.
 * Chaque armement reçoit un rang : 0 pour le premier, puis 1, 2... sur toute la
 * vie de l'objet. Le rang départage deux minuteries de même échéance (la
 * première armée sort la première) ; un report le garde, annuler puis réarmer
 * en donne un nouveau.
 *
 * Dans un tou
[… 8365 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && grep -n "interface Alea" -A 25 src/contrat.ts; sed -n 80,130p bench/generateur/alea.ts; grep -n -i "minuter\|brique 2" FICHE_DE_CADRAGE.md README.md CAHIER_DES_CHARGES.md | head -60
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
   * `t + Math.imul(...)` peut dépasser 32 bits : elle reste exacte (moins de
   * 2^33) et le ou exclusif la ramène à 32 bits, le même partout.
   *
   * @returns un réel dans [0, 1) : l'entier de 32
[… 6307 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && cat biome.json; sed -n 1,30p tests/alea.test.ts; ls node_modules >/dev/null 2>&1 && echo NM_OK
```

Résultat :

```
Exit code 1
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
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && npm ci 2>&1 | tail -3
```

Résultat :

```
npm warn install-scripts   fsevents@2.3.3 (install: (install scripts present))
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts`

```
// Tests de la brique 2 : déclencher les minuteries à l'heure (issue #4).
//
// Ce qu'on protège : le critère du cahier des charges, « aucune minuterie ne se
// déclenche en avance, en retard ou deux fois », et l'ordre du contrat (par
// échéance, puis par rang d'armement). Trois étages :
// 1. l'instance de référence de la fiche de cadrage (§4, brique 2), avec son
//    ordre de déclenchement calculé à la main, tour par tour ;
// 2. les cas limites de l'issue et les erreurs annoncées par src/contrat.ts ;
// 3. un test de propriété à graine fixe : la brique et un modèle naïf (une
//    simple liste triée à chaque tour) doivent rendre exactement la même chose.
//
// Rappels du contrat (interface Minuteries) utilisés partout ci-dessous :
// - chaque armement reçoit un rang : 0, 1, 2... sur toute la vie de l'objet ;
// - un report garde le rang, annuler puis réarmer en donne un nouveau ;
// - dans un tour, les événements s'appliquent d'abord, le déclenchement ensuite ;
// - declencherTour(t) rend les minuteries d'échéance <= t, triées par
//   échéance puis par rang ; elles ne sont plus en cours ensuite.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
import { TAILLE_ROUE } from "../src/contrat.ts";

/**
 * La même interface que Minuteries, mais qui accepte n'importe quoi en
 * argument : de quoi passer une chaîne ou null là où le contrat attend un
 * nombre, pour vérifier que la brique refuse au lieu de planter plus loin.
 */
interface MinuteriesBrutes {
  armer(id: unknown, echeance: unknown): void;
  reporter(id: unknown, echeance: unknown): boolean;
  annuler(id: unknown): boolean;
  declencherTour(tour: unknown): number[];
}

/** Une journée de jeu en tours : 24 h × 3 600 s × 20 tours par seconde. */
const UN_JOUR_EN_TOURS = 24 * 3_600 * 20;

// =============================================================================
// 1. L'instance de référence : 8 minuteries sur 6 tours (tours 0 à 5)
// =============================================================================
//
// Les identifiants sont choisis exprès pour que l'ordre des identifiants ne
// soit jamais l'ordre attendu : une brique qui trierait par identifiant au lieu
// du rang échouerait à chaque départage.
//
// Armement de départ, avant le tour 0, dans l'ordre du fichier (le rang suit) :
//
// | rang | id | sorte         | échéance  | son rôle dans l'instance                      |
// | ---- | -- | ------------- | --------- | --------------------------------------------- |
// | 0    | 7  | recharge      | 2         | même échéance que 3, armée avant lui          |
// | 1    | 3  | recharge      | 2         | même échéance que 7, armée après lui          |
// | 2    | 6  | effet         | 1         | reportée au tour 0 vers 4 (garde le rang 2)   |
// | 3    | 2  | effet         | 4         | même échéance que 6 après son report          |
// | 4    | 4  | réapparition  | 5         | annulée au tour 1, réarmée au tour 3 (rang 8) |
// | 5    | 5  | réapparition  | 5         | même échéance que 4                           |
// | 6    | 1  | récolte       | 5         | reportée au tour 3 vers le tour en cours, 3   |
// | 7    | 0  | remise à zéro | 1 728 000 | un jour plus tard, bien au-delà de la roue    |
//
// Événements, dans l'ordre où la boucle les applique :
// - tour 0 : reporter(6, 4) ;
// - tour 1 : annuler(4) ;
// - tour 3 : armer(4, 5), puis reporter(1, 3) ;
// - tour 4 : reporter(7, 6), alors que 7 s'est déjà déclenchée au tour 2.
//
// Le calcul à la main. Notation « id:échéance/rang » pour les minuteries en
// cours après les événements du tour, juste avant le déclenchement.
//
// | tour | événements du tour         | en cours avant le déclenchement            | déclenchées |
// | ---- | -------------------------- | ------------------------------------------ | ----------- |
// | 0    | reporter(6, 4) -> true     | 7:2/0 3:2/1 6:4/2 2:4/3 4:5/4 5:5/5 1:5/6  | []          |
// |      |                            | 0:1728000/7                                |             |
// | 1    | annuler(4) -> true         | 7:2/0 3:2/1 6:4/2 2:4/3 5:5/5 1:5/6 0:…/7  | []          |
// | 2    | aucun                      | 7:2/0 3:2/1 6:4/2 2:4/3 5:5/5 1:5/6 0:…/7  | [7, 3]      |
// | 3    | armer(4, 5) : rang 8 ;     | 6:4/2 2:4/3 5:5/5 1:3/6 0:…/7 4:5/8        | [1]         |
// |      | reporter(1, 3) -> true     |                                            |             |
// | 4    | reporter(7, 6) -> false    | 6:4/2 2:4/3 5:5/5 0:…/7 4:5/8              | [6, 2]      |
// | 5    | aucun                      | 5:5/5 0:…/7 4:5/8                          | [5, 4]      |
//
// Les raisons, tour par tour :
// - tour 0 : rien n'a une échéance <= 0. Le report de 6 (de 1 vers 4) garde son
//   rang 2.
// - tour 1 : 6 avait l'échéance 1 au départ, mais elle a été reportée : rien ne
//   sort. Une brique qui oublierait l'ancienne entrée de 6 la sortirait ici
//   (déclenchement en avance). 4 est annulée : elle n'est plus en cours.
// - tour 2 : 7 et 3 ont toutes deux l'échéance 2. Le rang départage : 7 (rang
//   0) avant 3 (rang 1), alors que 3 < 7 en identifiant.
// - tour 3 : 4 est réarmée et reçoit le rang suivant, 8 (les rangs 0 à 7 sont
//   pris par le départ). 1 est reportée au tour en cours (3) : les événements
//   passent avant le déclenchement, donc elle sort dans ce même tour.
// - tour 4 : 7 est déjà déclenchée, son report rend false et ne change rien.
//   6 et 2 ont l'échéance 4 : 6 (rang 2, gardé par le report) avant 2 (rang 3).
//   Une brique qui donnerait un nouveau rang au report sortirait [2, 6].
// - tour 5 : 5 et 4 ont l'échéance 5 : 5 (rang 5) avant 4 (rang 8, renouvelé
//   par le réarmement). Une brique qui garderait l'ancien rang 4 de 4 sortirait
//   [4, 5].
// - la remise à zéro 0 (échéance 1 728 000 > 12 000, la taille de la roue) ne
//   sort à aucun des 6 tours. Elle reste en cours : elle sort au tour
//   1 728 000, ni avant (tour 1 727 999), ni après.
//
// Bilan : 7, 3, 1, 6, 2, 5, 4 sortent pendant les 6 tours, chacune une fois ;
// 0 reste en cours.

/** Les minuteries de départ de l'instance de référence, dans l'ordre du fichier. */
const DEPART_REFERENCE: readonly { id: number; echeance: number }[] = [
  { id: 7, echeance: 2 },
  { id: 3, echeance: 2 },
  { id: 6, echeance: 1 },
  { id: 2, echeance: 4 },
  { id: 4, echeance: 5 },
  { id: 5, echeance: 5 },
  { id: 1, echeance: 5 },
  { id: 0, echeance: UN_JOUR_EN_TOURS },
];

describe("brique 2 : l'instance de référence (8 minuteries sur 6 tours)", () => {
  test("la remise à zéro quotidienne tombe bien au-delà de la roue", () => {
    // Vérification des données de l'instance, pas de la brique : sans cela, le
    // cas « au-delà de la roue » ne serait pas couvert.
    assert.equal(UN_JOUR_EN_TOURS, 1_728_000);
    assert.ok(UN_JOUR_EN_TOURS > TAILLE_ROUE);
  });

  test("l'ordre de déclenchement tour par tour est celui calculé à la main", () => {
    const minuteries = creerMinuteries();
    for (const { id, echeance } of DEPART_REFERENCE) minuteries.armer(id, echeance);

    // Tour 0
    assert.equal(minuteries.reporter(6, 4), true);
    assert.deepEqual(minuteries.declencherTour(0), []);

    // Tour 1
    assert.equal(minuteries.annuler(4), true);
    assert.deepEqual(minuteries.declencherTour(1), []);

    // Tour 2
    assert.deepEqual(minuteries.declencherTour(2), [7, 3]);

    // Tour 3
    minuteries.armer(4, 5);
    assert.equal(minuteries.reporter(1, 3), true);
    assert.deepEqual(minuteries.declencherTour(3), [1]);

    // Tour 4
    assert.equal(minuteries.reporter(7, 6), false);
    assert.deepEqual(minuteries.declencherTour(4), [6, 2]);

    // Tour 5
    assert.deepEqual(minuteries.declencherTour(5), [5, 4]);

    // Après les 6 tours : la remise à zéro est toujours en cours et sort à
    // son échéance exacte, ni avant ni après.
    assert.deepEqual(minuteries.declencherTour(UN_JOUR_EN_TOURS - 1), []);
    assert.deepEqual(minuteries.declencherTour(UN_JOUR_EN_TOURS), [0]);
    assert.deepEqual(minuteries.declencherTour(UN_JOUR_EN_TOURS + 1), []);
  });
});

// =============================================================================
// 2. Les cas limites
// =============================================================================

describe("brique 2 : le report et l'annulation", () => {
  test("reporter une minuterie déjà déclenchée rend false et rien ne se redéclenche", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.deepEqual(minuteries.declencherTour(2), [1]);
    assert.equal(minuteries.reporter(1, 4), false);
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.deepEqual(minuteries.declencherTour(4), []);
    assert.deepEqual(minuteries.declencherTour(1_000_000), []);
  });

  test("annuler une minuterie déjà déclenchée rend false", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 0);
    assert.deepEqual(minuteries.declencherTour(0), [1]);
    assert.equal(minuteries.annuler(1), false);
  });

  test("annuler ou reporter une minuterie inconnue rend false sans rien changer", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 3);
    assert.equal(minuteries.annuler(99), false);
    assert.equal(minuteries.reporter(98, 2), false);
    // 98 n'a pas été armée par le report : rien ne sort au tour 2.
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(3), [1]);
  });

  test("annuler deux fois : true puis false, et la minuterie ne sort jamais", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.equal(minuteries.annuler(1), true);
    assert.equal(minuteries.annuler(1), false);
    assert.equal(minuteries.reporter(1, 3), false);
    assert.deepEqual(minuteries.declencherTour(10), []);
  });

  test("reporter plusieurs fois : seule la dernière échéance compte", () => {
    // Chaque report laisse une ancienne échéance derrière lui ; aucune ne doit
    // faire sortir la minuterie, ni la faire sortir deux fois.
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.equal(minuteries.reporter(1, 5), true);
    assert.equal(minuteries.reporter(1, 3), true);
    assert.equal(minuteries.reporter(1, 7), true);
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.deepEqual(minuteries.declencherTour(5), []);
    assert.deepEqual(minuteries.declencherTour(7), [1]);
    assert.deepEqual(minuteries.declencherTour(100), []);
  });

  test("annuler puis réarmer : sort une seule fois, à la nouvelle échéance", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 2);
    assert.equal(minuteries.annuler(1), true);
    minuteries.armer(1, 4);
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(4), [1]);
    assert.deepEqual(minuteries.declencherTour(10), []);
  });

  test("réarmer une minuterie déjà déclenchée est permis et lui donne un nouveau rang", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 0); // rang 0
    minuteries.armer(2, 3); // rang 1
    assert.deepEqual(minuteries.declencherTour(0), [1]);
    minuteries.armer(1, 3); // rang 2 : sort après 2 à échéance égale
    assert.deepEqual(minuteries.declencherTour(3), [2, 1]);
  });
});

describe("brique 2 : armer", () => {
  test("armer une minuterie déjà en cours lève une RangeError et ne change rien", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(3, 5);
    assert.throws(() => minuteries.armer(3, 2), {
      name: "RangeError",
      message: "Brique 2 : la minuterie 3 est déjà en cours",
    });
    // L'échéance 5 est gardée : rien au tour 2, une seule sortie au tour 5.
    assert.deepEqual(minuteries.declencherTour(2), []);
    assert.deepEqual(minuteries.declencherTour(5), [3]);
  });

  test("une minuterie reportée reste en cours : l'armer lève une RangeError", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(3, 5);
    minuteries.reporter(3, 8);
    assert.throws(() => minuteries.armer(3, 9), {
      name: "RangeError",
      message: "Brique 2 : la minuterie 3 est déjà en cours",
    });
  });

  test("avant le premier tour, l'échéance 0 est permise", () => {
    // Aucun tour n'est encore déclenché : aucune échéance n'est passée.
    const minuteries = creerMinuteries();
    minuteries.armer(4, 0);
    assert.deepEqual(minuteries.declencherTour(0), [4]);
  });

  test("armer au tour en cours (dernier tour + 1) fait sortir dans ce tour", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(4), []);
    minuteries.armer(1, 5);
    assert.deepEqual(minuteries.declencherTour(5), [1]);
  });
});

describe("brique 2 : l'échéance déjà passée", () => {
  test("armer à une échéance égale ou inférieure au dernier tour lève une RangeError", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(5), []);
    assert.throws(() => minuteries.armer(9, 5), {
      name: "RangeError",
      message: "Brique 2 : l'échéance 5 est déjà passée",
    });
    assert.throws(() => minuteries.armer(9, 3), {
      name: "RangeError",
      message: "Brique 2 : l'échéance 3 est déjà passée",
    });
    // Le refus n'a rien armé : 9 peut être armée normalement ensuite.
    minuteries.armer(9, 6);
    assert.deepEqual(minuteries.declencherTour(6), [9]);
  });

  test("reporter une minuterie en cours vers une échéance passée lève une RangeError", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 10);
    assert.deepEqual(minuteries.declencherTour(5), []);
    assert.throws(() => minuteries.reporter(1, 4), {
      name: "RangeError",
      message: "Brique 2 : l'échéance 4 est déjà passée",
    });
    // Le refus n'a pas touché l'échéance 10.
    assert.deepEqual(minuteries.declencherTour(9), []);
    assert.deepEqual(minuteries.declencherTour(10), [1]);
  });
});

describe("brique 2 : le tour", () => {
  test("un tour sans rien à déclencher rend un tableau vide", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(0), []);
    minuteries.armer(1, 10);
    assert.deepEqual(minuteries.declencherTour(1), []);
  });

  test("un tour qui recule lève une RangeError", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.throws(() => minuteries.declencherTour(2), {
      name: "RangeError",
      message: "Brique 2 : le tour 2 n'avance pas",
    });
  });

  test("un tour répété lève une RangeError", () => {
    const minuteries = creerMinuteries();
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.throws(() => minuteries.declencherTour(3), {
      name: "RangeError",
      message: "Brique 2 : le tour 3 n'avance pas",
    });
  });

  test("un tour refusé ne fait rien sortir : les minuteries attendent le bon tour", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 4);
    assert.deepEqual(minuteries.declencherTour(3), []);
    assert.throws(() => minuteries.declencherTour(1), RangeError);
    assert.deepEqual(minuteries.declencherTour(4), [1]);
  });

  test("un saut de plusieurs tours ne perd rien et garde l'ordre échéance puis rang", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(9, 7); // rang 0
    minuteries.armer(8, 2); // rang 1
    minuteries.armer(7, 7); // rang 2
    minuteries.armer(6, 2); // rang 3
    minuteries.armer(5, 11); // rang 4, au-delà du saut
    // Échéance 2 : 8 (rang 1) puis 6 (rang 3) ; échéance 7 : 9 (rang 0) puis 7 (rang 2).
    assert.deepEqual(minuteries.declencherTour(10), [8, 6, 9, 7]);
    assert.deepEqual(minuteries.declencherTour(11), [5]);
  });

  test("un saut au-delà de la roue de 12 000 tours ne perd rien", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, TAILLE_ROUE + 5);
    minuteries.armer(2, 3);
    minuteries.armer(3, TAILLE_ROUE - 1);
    minuteries.armer(4, 3 * TAILLE_ROUE);
    assert.deepEqual(minuteries.declencherTour(2 * TAILLE_ROUE), [2, 3, 1]);
    assert.deepEqual(minuteries.declencherTour(3 * TAILLE_ROUE - 1), []);
    assert.deepEqual(minuteries.declencherTour(3 * TAILLE_ROUE), [4]);
  });

  test("les grands identifiants sont gardés tels quels", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(Number.MAX_SAFE_INTEGER, 1);
    minuteries.armer(0, 1);
    assert.deepEqual(minuteries.declencherTour(1), [Number.MAX_SAFE_INTEGER, 0]);
  });
});

describe("brique 2 : les entrées mal formées", () => {
  // Valeurs qui ne sont pas des nombres : TypeError.
  const PAS_DES_NOMBRES: readonly unknown[] = ["3", null, undefined, true, {}, [1], 3n];
  // Nombres qui ne sont pas des entiers d'au moins 0 : RangeError.
  const NOMBRES_INTERDITS: readonly number[] = [
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ];

  const ID_TYPE = { name: "TypeError", message: "Brique 2 : l'identifiant doit être un nombre" };
  const ID_VALEUR = {
    name: "RangeError",
    message: "Brique 2 : l'identifiant doit être un entier positif ou nul",
  };
  const ECHEANCE_TYPE = { name: "TypeError", message: "Brique 2 : l'échéance doit être un nombre" };
  const ECHEANCE_VALEUR = {
    name: "RangeError",
    message: "Brique 2 : l'échéance doit être un entier positif ou nul",
  };
  const TOUR_TYPE = { name: "TypeError", message: "Brique 2 : le tour doit être un nombre" };
  const TOUR_VALEUR = {
    name: "RangeError",
    message: "Brique 2 : le tour doit être un entier positif ou nul",
  };

  test("un identifiant qui n'est pas un nombre lève une TypeError, dans les trois opérations", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    for (const id of PAS_DES_NOMBRES) {
      assert.throws(() => minuteries.armer(id, 5), ID_TYPE, `armer(${String(id)})`);
      assert.throws(() => minuteries.reporter(id, 5), ID_TYPE, `reporter(${String(id)})`);
      assert.throws(() => minuteries.annuler(id), ID_TYPE, `annuler(${String(id)})`);
    }
  });

  test("un identifiant non entier, négatif, NaN ou trop grand lève une RangeError", () => {
    const minuteries = creerMinuteries();
    for (const id of NOMBRES_INTERDITS) {
      assert.throws(() => minuteries.armer(id, 5), ID_VALEUR, `armer(${id})`);
      assert.throws(() => minuteries.reporter(id, 5), ID_VALEUR, `reporter(${id})`);
      assert.throws(() => minuteries.annuler(id), ID_VALEUR, `annuler(${id})`);
    }
  });

  test("une échéance qui n'est pas un nombre lève une TypeError", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    minuteries.armer(1, 10); // pour que le report vise une minuterie en cours
    for (const echeance of PAS_DES_NOMBRES) {
      assert.throws(() => minuteries.armer(2, echeance), ECHEANCE_TYPE, `armer(2, ${String(echeance)})`);
      assert.throws(
        () => minuteries.reporter(1, echeance),
        ECHEANCE_TYPE,
        `reporter(1, ${String(echeance)})`,
      );
    }
  });

  test("une échéance non entière, négative, NaN ou trop grande lève une RangeError", () => {
    const minuteries = creerMinuteries();
    minuteries.armer(1, 10);
    for (const echeance of NOMBRES_INTERDITS) {
      assert.throws(() => minuteries.armer(2, echeance), ECHEANCE_VALEUR, `armer(2, ${echeance})`);
      assert.throws(
        () => minuteries.reporter(1, echeance),
        ECHEANCE_VALEUR,
        `reporter(1, ${echeance})`,
      );
    }
  });

  test("un tour qui n'est pas un nombre lève une TypeError", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    for (const tour of PAS_DES_NOMBRES) {
      assert.throws(() => minuteries.declencherTour(tour), TOUR_TYPE, `tour ${String(tour)}`);
    }
  });

  test("un tour non entier, négatif, NaN ou trop grand lève une RangeError", () => {
    const minuteries = creerMinuteries();
    for (const tour of NOMBRES_INTERDITS) {
      assert.throws(() => minuteries.declencherTour(tour), TOUR_VALEUR, `tour ${tour}`);
    }
  });

  test("l'identifiant se vérifie avant l'échéance : la première faute donne l'erreur", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    assert.throws(() => minuteries.armer("1", "5"), ID_TYPE);
    assert.throws(() => minuteries.armer(-1, "5"), ID_VALEUR);
    assert.throws(() => minuteries.reporter(1.5, Number.NaN), ID_VALEUR);
  });

  test("une entrée refusée ne laisse aucune trace", () => {
    const minuteries = creerMinuteries() as unknown as MinuteriesBrutes;
    assert.throws(() => minuteries.armer(1, -3), ECHEANCE_VALEUR);
    assert.throws(() => minuteries.armer(1, "3"), ECHEANCE_TYPE);
    assert.throws(() => minuteries.declencherTour(Number.NaN), TOUR_VALEUR);
    // 1 n'est pas en cours (l'armer marche) et aucun tour n'est passé (0 est permis).
    minuteries.armer(1, 0);
    assert.deepEqual(minuteries.declencherTour(0), [1]);
  });
});

// =============================================================================
// 3. Le test de propriété : la brique contre un modèle naïf
// =============================================================================
//
// Le modèle garde les minuteries en cours dans une simple liste. À chaque tour,
// il prend celles dont l'échéance est atteinte et les trie par échéance puis
// par rang : O(n log n) par tour, trop lent pour le serveur, mais si simple
// qu'on peut le vérifier à l'œil. La brique doit rendre exactement la même
// chose, opération par opération.

/** Une minuterie en cours dans le modèle naïf. */
interface MinuterieModele {
  id: number;
  echeance: number;
  rang: number;
}

/**
 * Le modèle naïf des minuteries : une liste, triée seulement au déclenchement.
 * Il suppose des entrées valides ; c'est le test qui les fabrique.
 */
class ModeleNaif {
  enCours: MinuterieModele[] = [];
  prochainRang = 0;
  dernierTour = -1;

  /** Vrai si la minuterie est en cours. O(n). */
  estEnCours(id: number): boolean {
    return this.enCours.some((m) => m.id === id);
  }

  /** Arme une minuterie qui n'est pas en cours, avec le rang suivant. O(1). */
  armer(id: number, echeance: number): void {
    this.enCours.push({ id, echeance, rang: this.prochainRang });
    this.prochainRang++;
  }

  /** Change l'échéance, garde le rang ; false si la minuterie n'est pas en cours. O(n). */
  reporter(id: number, echeance: number): boolean {
    const minuterie = this.enCours.find((m) => m.id === id);
    if (minuterie === undefined) return false;
    minuterie.echeance = echeance;
    return true;
  }

  /** Retire la minuterie ; false si elle n'est pas en cours. O(n). */
  annuler(id: number): boolean {
    const avant = this.enCours.length;
    this.enCours = this.enCours.filter((m) => m.id !== id);
    return this.enCours.length < avant;
  }

  /** Sort les minuteries d'échéance <= tour, par échéance puis rang. O(n log n). */
  declencherTour(tour: number): number[] {
    const sorties = this.enCours.filter((m) => m.echeance <= tour);
    this.enCours = this.enCours.filter((m) => m.echeance > tour);
    sorties.sort((a, b) => a.echeance - b.echeance || a.rang - b.rang);
    this.dernierTour = tour;
    return sorties.map((m) => m.id);
  }
}

describe("brique 2 : le test de propriété contre le modèle naïf", () => {
  test("le modèle naïf refait l'instance de référence", () => {
    // On vérifie le modèle avant de s'en servir comme juge.
    const modele = new ModeleNaif();
    for (const { id, echeance } of DEPART_REFERENCE) modele.armer(id, echeance);
    const sorties: number[][] = [];
    modele.reporter(6, 4);
    sorties.push(modele.declencherTour(0));
    modele.annuler(4);
    sorties.push(modele.declencherTour(1));
    sorties.push(modele.declencherTour(2));
    modele.armer(4, 5);
    modele.reporter(1, 3);
    sorties.push(modele.declencherTour(3));
    assert.equal(modele.reporter(7, 6), false);
    sorties.push(modele.declencherTour(4));
    sorties.push(modele.declencherTour(5));
    assert.deepEqual(sorties, [[], [], [7, 3], [1], [6, 2], [5, 4]]);
  });

  test("600 opérations mêlées à graine fixe : mêmes déclenchements, même ordre, aucun doublon", () => {
    const alea = creerAlea(2026, "test-brique2");
    const minuteries = creerMinuteries();
    const modele = new ModeleNaif();
    // Peu d'identifiants et des échéances proches : beaucoup d'égalités
    // d'échéance, de reports et de réarmements du même identifiant.
    const NOMBRE_IDS = 20;
    let declenchements = 0;

    for (let pas = 0; pas < 600; pas++) {
      const id = alea.entier(0, NOMBRE_IDS - 1);
      const echeance = modele.dernierTour + alea.entier(1, 8);
      const tirage = alea.reel();
      const trace = `pas ${pas}`;

      if (tirage < 0.35) {
        if (modele.estEnCours(id)) {
          assert.throws(() => minuteries.armer(id, echeance), RangeError, trace);
        } else {
          minuteries.armer(id, echeance);
          modele.armer(id, echeance);
        }
      } else if (tirage < 0.55) {
        assert.equal(minuteries.reporter(id, echeance), modele.reporter(id, echeance), trace);
      } else if (tirage < 0.65) {
        assert.equal(minuteries.annuler(id), modele.annuler(id), trace);
      } else {
        const tour = modele.dernierTour + alea.entier(1, 3);
        const attendu = modele.declencherTour(tour);
        const obtenu = minuteries.declencherTour(tour);
        assert.deepEqual(obtenu, attendu, `${trace}, tour ${tour}`);
        assert.equal(new Set(obtenu).size, obtenu.length, `${trace} : doublon`);
        declenchements += obtenu.length;
      }
    }

    // On vide tout ce qui reste, d'un seul saut.
    const fin = modele.dernierTour + 100;
    assert.deepEqual(minuteries.declencherTour(fin), modele.declencherTour(fin));
    // Le test a bien exercé la brique (garde-fou contre un tirage dégénéré).
    assert.ok(declenchements > 50, `seulement ${declenchements} déclenchements`);
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts`

Remplacer :
```
    const NOMBRE_IDS = 20;
    let declenchements = 0;
```

Par :
```
    const NOMBRE_IDS = 20;
    let declenchements = 0;
    // Tenu à part du modèle : les identifiants armés et pas encore sortis ni
    // annulés. Une sortie doit en faire partie, puis le quitte : un identifiant
    // ne peut donc pas sortir deux fois sans avoir été réarmé entre-temps.
    const armesPasSortis = new Set<number>();
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts`

Remplacer :
```
          minuteries.armer(id, echeance);
          modele.armer(id, echeance);
        }
      } else if (tirage < 0.55) {
        assert.equal(minuteries.reporter(id, echeance), modele.reporter(id, echeance), trace);
      } else if (tirage < 0.65) {
        assert.equal(minuteries.annuler(id), modele.annuler(id), trace);
      } else {
        const tour = modele.dernierTour + alea.entier(1, 3);
        const attendu = modele.declencherTour(tour);
        const obtenu = minuteries.declencherTour(tour);
        assert.deepEqual(obtenu, attendu, `${trace}, tour ${tour}`);
        assert.equal(new Set(obtenu).size, obtenu.length, `${trace} : doublon`);
        declenchements += obtenu.length;
      }
```

Par :
```
          minuteries.armer(id, echeance);
          modele.armer(id, echeance);
          armesPasSortis.add(id);
        }
      } else if (tirage < 0.55) {
        assert.equal(minuteries.reporter(id, echeance), modele.reporter(id, echeance), trace);
      } else if (tirage < 0.65) {
        assert.equal(minuteries.annuler(id), modele.annuler(id), trace);
        armesPasSortis.delete(id);
      } else {
        const tour = modele.dernierTour + alea.entier(1, 3);
        const attendu = modele.declencherTour(tour);
        const obtenu = minuteries.declencherTour(tour);
        assert.deepEqual(obtenu, attendu, `${trace}, tour ${tour}`);
        for (const sorti of obtenu) {
          assert.ok(armesPasSortis.has(sorti), `${trace} : ${sorti} sort sans être armée`);
          armesPasSortis.delete(sorti);
        }
        declenchements += obtenu.length;
      }
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/b2check; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-4"; mkdir -p $S && cat > $S/impl.ts <<'EOF'
function v(x: unknown, nom: string): number {
  if (typeof x !== "number") throw new TypeError(`Brique 2 : ${nom} doit être un nombre`);
  if (!Number.isSafeInteger(x) || x < 0) throw new RangeError(`Brique 2 : ${nom} doit être un entier positif ou nul`);
  return x;
}
export function creerMinuteries() {
  let l: { id: number; e: number; r: number }[] = [];
  let rang = 0; let dernier = -1;
  const passe = (e: number) => { if (e <= dernier) throw new RangeError(`Brique 2 : l'échéance ${e} est déjà passée`); };
  return {
    armer(id: number, e: number) { v(id, "l'identifiant"); v(e, "l'échéance"); passe(e);
      if (l.some((m) => m.id === id)) throw new RangeError(`Brique 2 : la minuterie ${id} est déjà en cours`);
      l.push({ id, e, r: rang++ }); },
    reporter(id: number, e: number) { v(id, "l'identifiant"); v(e, "l'échéance"); passe(e);
      const m = l.find((x) => x.id === id); if (!m) return false; m.e = e; return true; },
    annuler(id: number) { v(id, "l'identifiant"); const n = l.length; l = l.filter((m) => m.id !== id); return l.length < n; },
    declencherTour(t: number) { v(t, "le tour"); if (t <= dernier) throw new RangeError(`Brique 2 : le tour ${t} n'avance pas`);
      dernier = t; const s = l.filter((m) => m.e <= t).sort((a, b) => a.e - b.e || a.r - b.r); l = l.filter((m) => m.e > t); return s.map((m) => m.id); },
  };
}
EOF
sed -e "s#\"../src/brique2-minuteries/index.ts\"#\"$S/impl.ts\"#" -e "s#\"../bench/#\"$W/bench/#" -e "s#\"../src/contrat.ts\"#\"$W/src/contrat.ts\"#" "$W/tests/brique2.test.ts" > $S/b2.test.ts && cd "$W" && node --import tsx --test --test-reporter=spec $S/b2.test.ts 2>&1 | tail -25
```

Résultat :

```
  ✔ un saut au-delà de la roue de 12 000 tours ne perd rien (0.03925ms)
  ✔ les grands identifiants sont gardés tels quels (0.044334ms)
✔ brique 2 : le tour (0.395208ms)
▶ brique 2 : les entrées mal formées
  ✔ un identifiant qui n'est pas un nombre lève une TypeError, dans les trois opérations (0.23125ms)
  ✔ un identifiant non entier, négatif, NaN ou trop grand lève une RangeError (0.204084ms)
  ✔ une échéance qui n'est pas un nombre lève une TypeError (0.171375ms)
  ✔ une échéance non entière, négative, NaN ou trop grande lève une RangeError (0.15075ms)
  ✔ un tour qui n'est pas un nombre lève une TypeError (0.103208ms)
  ✔ un tour non entier, négatif, NaN ou trop grand lève une RangeError (0.094375ms)
  ✔ l'identifiant se vérifie avant l'échéance : la première faute donne l'erreur (0.065875ms)
  ✔ une entrée refusée ne laisse aucune trace (0.075916ms)
✔ brique 2 : les entrées mal formées (1.191708ms)
▶ brique 2 : le test de propriété contre le modèle naïf
  ✔ le modèle naïf refait l'instance de référence (0.142583ms)
  ✔ 600 opérations mêlées à graine fixe : mêmes déclenchements, même ordre, aucun doublon (1.149333ms)
✔ brique 2 : le test de propriété contre le modèle naïf (1.331ms)
ℹ tests 32
ℹ suites 7
ℹ pass 32
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 165.258417
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/b2check; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-4"; cd "$W"; cp $S/impl.ts $S/impl.orig.ts
sed -i '' 's/a.r - b.r/a.id - b.id/' $S/impl.ts; node --import tsx --test $S/b2.test.ts 2>&1 | grep -E "^ℹ (pass|fail)"
cp $S/impl.orig.ts $S/impl.ts; sed -i '' 's/m.e = e; return true;/m.e = e; m.r = rang++; return true;/' $S/impl.ts; node --import tsx --test $S/b2.test.ts 2>&1 | grep -E "^ℹ (pass|fail)"
cp $S/impl.orig.ts $S/impl.ts
```

Résultat :

```
ℹ pass 27
ℹ fail 5
ℹ pass 30
ℹ fail 2
```

### Réponse de l'agent (14:49:38 UTC)

Both mutations caught. Now lint, types, and the real test run.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && npm run format >/dev/null 2>&1; git diff --stat; npm run lint 2>&1 | tail -3; npm run types 2>&1 | tail -3; npm test 2>&1 | grep -E "✖|✔ brique|ℹ (tests|pass|fail)|à implémenter" | head -50
```

Résultat :

```
> biome check .

Checked 20 files in 8ms. No fixes applied.
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

  ✖ l'ordre de déclenchement tour par tour est celui calculé à la main (0.133541ms)
✖ brique 2 : l'instance de référence (8 minuteries sur 6 tours) (1.233292ms)
  ✖ reporter une minuterie déjà déclenchée rend false et rien ne se redéclenche (0.10175ms)
  ✖ annuler une minuterie déjà déclenchée rend false (0.04925ms)
  ✖ annuler ou reporter une minuterie inconnue rend false sans rien changer (0.038792ms)
  ✖ annuler deux fois : true puis false, et la minuterie ne sort jamais (0.040042ms)
  ✖ reporter plusieurs fois : seule la dernière échéance compte (0.144125ms)
  ✖ annuler puis réarmer : sort une seule fois, à la nouvelle échéance (0.07875ms)
  ✖ réarmer une minuterie déjà déclenchée est permis et lui donne un nouveau rang (0.052959ms)
✖ brique 2 : le report et l'annulation (0.673417ms)
  ✖ armer une minuterie déjà en cours lève une RangeError et ne change rien (0.094708ms)
  ✖ une minuterie reportée reste en cours : l'armer lève une RangeError (0.035583ms)
  ✖ avant le premier tour, l'échéance 0 est permise (0.032416ms)
  ✖ armer au tour en cours (dernier tour + 1) fait sortir dans ce tour (0.031084ms)
✖ brique 2 : armer (0.272541ms)
  ✖ armer à une échéance égale ou inférieure au dernier tour lève une RangeError (0.088417ms)
  ✖ reporter une minuterie en cours vers une échéance passée lève une RangeError (0.067166ms)
✖ brique 2 : l'échéance déjà passée (0.2175ms)
  ✖ un tour sans rien à déclencher rend un tableau vide (0.088875ms)
  ✖ un tour qui recule lève une RangeError (0.055333ms)
  ✖ un tour répété lève une RangeError (0.058ms)
  ✖ un tour refusé ne fait rien sortir : les minuteries attendent le bon tour (0.068667ms)
  ✖ un saut de plusieurs tours ne perd rien et garde l'ordre échéance puis rang (0.054167ms)
  ✖ un saut au-delà de la roue de 12 000 tours ne perd rien (0.054666ms)
  ✖ les grands identifiants sont gardés tels quels (0.049708ms)
✖ brique 2 : le tour (0.538ms)
  ✖ un identifiant qui n'est pas un nombre lève une TypeError, dans les trois opérations (0.097667ms)
  ✖ un identifiant non entier, négatif, NaN ou trop grand lève une RangeError (0.057209ms)
  ✖ une échéance qui n'est pas un nombre lève une TypeError (0.059875ms)
  ✖ une échéance non entière, négative, NaN ou trop grande lève une RangeError (0.055666ms)
  ✖ un tour qui n'est pas un nombre lève une TypeError (0.0525ms)
  ✖ un tour non entier, négatif, NaN ou trop grand lève une RangeError (0.052ms)
  ✖ l'identifiant se vérifie avant l'échéance : la première faute donne l'erreur (0.053625ms)
  ✖ une entrée refusée ne laisse aucune trace (0.066708ms)
✖ brique 2 : les entrées mal formées (0.607083ms)
  ✖ 600 opérations mêlées à graine fixe : mêmes déclenchements, même ordre, aucun doublon (0.186209ms)
✖ brique 2 : le test de propriété contre le modèle naïf (0.939416ms)
ℹ tests 68
ℹ pass 38
ℹ fail 30
✖ failing tests:
✖ l'ordre de déclenchement tour par tour est ce
[… 652 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && npm test 2>&1 | grep -E "^  (Error|TypeError|RangeError|AssertionError)" | sort | uniq -c; git status --short
```

Résultat :

```
  30   Error: Brique 2 : à implémenter (issue #4)
?? tests/brique2.test.ts
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-4" && git add tests/brique2.test.ts && git commit -q -F - <<'EOF'
test(brique2): instance de référence, cas limites et modèle naïf

Instance de la fiche (8 minuteries sur 6 tours) avec l'ordre attendu
calculé à la main, cas limites et erreurs du contrat, test de propriété
à graine fixe contre une liste triée. Rouge : 30 tests échouent sur
« Brique 2 : à implémenter (issue #4) ».

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/4-brique2-minuteries 2>&1 | tail -2; git log --oneline -3
```

Résultat :

```
 * [new branch]      feat/4-brique2-minuteries -> feat/4-brique2-minuteries
branch 'feat/4-brique2-minuteries' set up to track 'origin/feat/4-brique2-minuteries'.
f7e3758 test(brique2): instance de référence, cas limites et modèle naïf
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
```

### Réponse de l'agent (14:50:17 UTC)

Les tests de la brique 2 sont écrits, commités et poussés. Comme prévu, ils sont rouges : 30 échouent tous sur `Error: Brique 2 : à implémenter (issue #4)`, pour aucune autre raison.

## 1. Branche et fichier
```
f7e3758 test(brique2): instance de référence, cas limites et modèle naïf
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
```
Un seul fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-4/tests/brique2.test.ts`. La branche `feat/4-brique2-minuteries` est poussée.

## 2. Résultats
- `npm run lint` et `npm run types` passent.
- `npm test` : 68 tests, 38 passent, 30 échouent.
- Deux tests de brique2 passent déjà, et c'est normal : ils vérifient les données de l'instance (1 728 000 > `TAILLE_ROUE`) et le modèle naïf, pas la brique.

Avant de commiter, j'ai fait deux vérifications avec une copie jetable dans le scratchpad, hors du dépôt :
- **Mes valeurs attendues :** une implémentation naïve qui suit le contrat passe les 32 tests de brique2.
- **Les tests attrapent les erreurs typiques :** trier par identifiant au lieu du rang fait échouer 5 tests ; donner un nouveau rang lors d'un report en fait échouer 2.

## 3. L'instance de référence et l'ordre attendu
J'ai choisi les identifiants exprès pour que l'ordre des identifiants ne soit jamais l'ordre attendu. Une brique qui trierait par identifiant échouerait donc à chaque départage.

Minuteries armées avant le tour 0, dans cet ordre (rang 0 à 7) :

| rang | id | échéance |
| --- | --- | --- |
| 0 | 7 | 2 |
| 1 | 3 | 2 |
| 2 | 6 | 1 |
| 3 | 2 | 4 |
| 4 | 4 | 5 |
| 5 | 5 | 5 |
| 6 | 1 | 5 |
| 7 | 0 | 1 728 000 (remise à zéro, un jour) |

| tour | événements | déclenchées | raison |
| --- | --- | --- | --- |
| 0 | `reporter(6,4)` → true | [] | rien n'arrive à échéance ; 6 garde son rang 2 |
| 1 | `annuler(4)` → true | [] | l'ancienne échéance 1 de 6 ne compte plus |
| 2 | aucun | [7, 3] | même échéance : rang 0 avant rang 1 |
| 3 | `armer(4,5)` (rang 8), `reporter(1,3)` → true | [1] | reportée au tour en cours, et les événements passent avant le déclenchement |
| 4 | `reporter(7,6)` → false | [6, 2] | 7 est déjà déclenchée ; 6 (rang 2 gardé) avant 2 (rang 3) |
| 5 | aucun | [5, 4] | 5 (rang 5) avant 4 (rang 8, renouvelé par le réarmement) |

Après les 6 tours, la remise à zéro 0 est toujours en cours : rien au tour 1 727 999, [0] au tour 1 728 000, puis plus rien. Le tableau complet, avec le raisonnement de chaque tour, est en commentaire dans le test.

Autour de l'instance, le fichier contient :
- **Les cas limites de l'issue :** report ou annulation d'une minuterie déjà déclenchée ou inconnue, double annulation, reports successifs, réarmement, armer une minuterie déjà en cours, échéance déjà passée, tour qui recule ou qui se répète, sauts au-delà de la roue, et des identifiants, échéances ou tours mal formés (chaîne, null, undefined, booléen, objet, tableau, bigint, -1, 1.5, NaN, ±Infinity, 2^53). Les messages d'erreur sont repris au caractère près du contrat.
- **Le test de propriété :** `creerAlea(2026, "test-brique2")`, 600 opérations mêlées sur 20 identifiants, comparées au modèle naïf. Un ensemble tenu à part du modèle vérifie qu'aucune minuterie ne se déclenche deux fois sans réarmement.

## 4. Choix et doutes
- **Reporter une minuterie inconnue vers une échéance passée :** le contrat met l'erreur « échéance déjà passée » dans les erreurs communes aux quatre opérations. Mais faut-il lever l'erreur, ou rendre false parce que la minuterie est inconnue ? Ce n'est pas tranché. Je ne teste que le report d'une minuterie en cours vers une échéance passée, qui lève l'erreur sans ambiguïté. À trancher par l'équipe.
- **Ordre des vérifications :** une échéance négative donne « doit être un entier positif ou nul », jamais « déjà passée ». Je ne l'ai testé que sur un objet neuf, pour ne pas dépendre de l'ordre entre ces deux vérifications.
- **Données de l'instance :** la fiche ne donne pas les données détaillées. J'ai choisi les identifiants et les échéances. La remise à zéro vaut 1 728 000 tours, soit 24 h à 20 tours par seconde.
- **Pied du commit :** il ne contient que la ligne `Co-Authored-By`, comme le demandent les règles communes. J'ai écarté la ligne `Claude-Session` du rappel système.

## 5. Ligne proposée pour `JOURNAL_IA.md`
`2026-12-02 | Brique 2, issue #4 | Agent de tests (Opus 5.5) | Demandé : instance de référence (8 minuteries, 6 tours) avec ordre calculé à la main, cas limites, test de propriété contre un modèle naïf | Gardé : tests/brique2.test.ts, 30 tests rouges sur « à implémenter » | Rejeté : rien | Point trouvé : le contrat ne dit pas si reporter une minuterie inconnue vers une échéance passée lève l'erreur ou rend false, cas laissé hors des tests.`
