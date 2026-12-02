# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #7 - Générateur, petite échelle : comptes, recherches, minuteries
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:04:05 UTC)

Tu es l'**agent de code** de l'issue #7 (le générateur de données des briques 1 et 2 : comptes, recherches, minuteries, événements) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 12 minutes.

Lis d'abord en entier, dans cet ordre :
1. les règles communes : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`
2. les consignes du générateur (règles, prototypes du 29 novembre, paramètres des briques 1 et 2) : `<tmp-session>/scratchpad/briefs/generateur.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7` (chemin avec espaces : guillemets). Branche `feat/7-generateur-comptes-minuteries`. `node_modules/` est déjà là. Auteur des commits : l'identité par défaut du dépôt.

## Ta mission

`gh issue view 7 -R RaptorZ99/nuit-blanche-studio`, la partie de `src/contrat.ts` qui touche les briques 1 et 2 et le générateur (`Volumes`, `VOLUMES`, `Compte`, `RecherchePseudo`, `NatureSaisie`, `FORME_PSEUDO`, `MinuterieDepart`, `EvenementMinuterie`, `SORTES_MINUTERIE`, `TAILLE_ROUE`, `Alea`, `GenererBrique1`, `GenererBrique2`, et la description de la brique 2, `Minuteries`, qui dit ce qu'un événement a le droit de faire), puis `tests/generateur-brique1.test.ts` et `tests/generateur-brique2.test.ts` : un autre agent les a écrits et commités, ils échouent parce que `bench/generateur/brique1.ts` et `brique2.ts` sont vides. Tu ne modifies pas ces tests. Lis leurs commentaires : ils donnent les tolérances et leur justification. L'agent de tests n'a pas pu les essayer contre une vraie génération : si une tolérance te semble impossible à tenir avec un générateur honnête qui suit le cadrage, ne tords pas le générateur pour passer et ne touche pas au test : arrête-toi et explique-moi, chiffres à l'appui.

Écris deux fichiers, et rien d'autre :

**`bench/generateur/brique1.ts`** : les comptes et les recherches.
- Constantes en tête, nommées et commentées, avec d'où elles viennent : les listes de syllabes et les parts des décorations (prototype `sonde1-pseudos.ts`), les parts des saisies (README), les sortes de faute.
- Une fonction par étape, chacune avec son commentaire pédagogique : fabriquer un pseudo (début, milieu, fin, décoration), le refuser s'il ne respecte pas la forme du contrat ou s'il existe déjà à la casse près (un `Set` des pseudos en minuscules sert à l'unicité : ce n'est pas un index de recherche, dis-le), poser la paire de pseudos à une lettre près fabriquée exprès, fabriquer une faute de chaque sorte, fabriquer une saisie exacte, avec faute, introuvable, poser la saisie d'une seule lettre, valider les volumes.
- Les parts des natures sont exactes (56, 16 et 8 sur 80 à la petite échelle, calculées à partir des volumes, jamais écrites en dur) ; l'ordre des natures dans les tours est mélangé avec l'aléa.
- Le tirage d'un pseudo unique ne boucle pas sans fin : au-delà d'un nombre d'essais borné, une erreur claire.

**`bench/generateur/brique2.ts`** : les minuteries de départ et leurs événements.
- Constantes en tête : durées par sorte en tours, parts des sortes, taux de réarmement, de report et d'annulation, fenêtre d'un report.
- Chaque minuterie écrit sa propre histoire, sans structure de recherche et sans simuler la brique (voir les consignes du générateur) : pour une minuterie armée à un tour avec une échéance, tire le tour de son prochain report et de sa prochaine annulation (loi géométrique : écris la petite fonction qui la tire et explique-la) ; écris les événements qui tombent avant l'échéance ; sinon elle se déclenche, et on tire si elle est réarmée (même identifiant) ou remplacée par une minuterie neuve (nouvel identifiant), au tour suivant. Une minuterie annulée est remplacée par une neuve, pour que le nombre de minuteries en cours reste proche du volume. L'histoire s'arrête au dernier tour rejoué. Tous les événements sont triés à la fin par tour, puis par ordre de création.
- Les événements respectent le contrat de la brique 2 : dans un tour, les événements passent avant le déclenchement ; on n'arme jamais une minuterie encore en cours ; aucune échéance n'est déjà passée.
- Les cas limites sont posés exprès, à des identifiants connus que tu donnes en commentaire : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée (le seul événement volontairement « dans le vide »), une échéance au-delà de 12 000 tours, une annulation suivie d'un réarmement du même identifiant.

Pour les deux : tous les tirages passent par l'aléa reçu, dans un ordre fixe ; aucun nombre à virgule dans les données ; aucun volume en dur ; pas d'algorithme quadratique (la grande échelle a 5 millions de comptes et de minuteries) ; les erreurs sur des arguments mal formés suivent ce que les tests attendent.

`npm run verifier` doit passer (lint, types, tests, couverture). Vérifie aussi à la main que deux appels avec la graine 2026 donnent exactement le même JSON, mesure le temps de génération de la petite échelle, et donne dans ton rapport les chiffres observés (parts des décorations, des natures, des sortes de faute ; parts des sortes de minuterie ; nombre d'événements par action ; taux de réarmement, de report, d'annulation ; nombre de minuteries en cours au début et à la fin ; où sont les cas limites). Commit `feat(generateur): comptes, recherches, minuteries et événements` avec `Closes #7` en pied de message, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && git status && git log --oneline -5 && gh issue view 7 -R RaptorZ99/nuit-blanche-studio && ls bench bench/generateur tests && cat bench/generateur/brique1.ts bench/generateur/brique2.ts bench/generateur/alea.ts
```

Résultat :

```
On branch feat/7-generateur-comptes-minuteries
Your branch is up to date with 'origin/feat/7-generateur-comptes-minuteries'.

nothing to commit, working tree clean
1b8d771 test(generateur): comptes, recherches, minuteries et événements
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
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
- Le générateur n'écrit que des données : aucun algorithme des briques, auc
[… 13484 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && grep -n "" src/contrat.ts | sed -n '1,400p' | grep -n -i -E "Volumes|VOLUMES|Compte|Recherche|NatureSaisie|FORME_PSEUDO|Minuterie|Evenement|SORTES|TAILLE_ROUE|Alea|GenererBrique|TOURS|GRAINE" | head -60; wc -l src/contrat.ts
```

Résultat :

```
5:5:// harness et de la boucle des tours, et les constantes du cadrage. Il ne
17:17:// - Les indices et les tours se comptent à partir de 0.
22:22://   armer une minuterie déjà en cours). Le message est en français et commence
36:36:/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
37:37:export const GRAINE = 2026;
39:39:/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
40:40:export const NOMBRE_TOURS = 400;
43:43:export const TOURS_PAR_SECONDE = 20;
51:51: * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
52:52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
56:56:  recherches: number;
57:57:  minuteries: number;
64:64: * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
68:68:  recherches: 5,
69:69:  minuteries: 5,
78:78:// Les échelles et leurs volumes
88:88: * Un rythme de demandes : « nombre demandes tous les tousLesTours tours ».
90:90: * Pourquoi deux entiers plutôt qu'un nombre par tour : « une recherche tous les
91:91: * 5 tours » donnerait 0,2, un nombre à virgule ; avec { nombre: 1, tousLesTours: 5 }
97:97:  /** Tous les combien de tours, entier d'au moins 1 (1 : à chaque tour). */
98:98:  tousLesTours: number;
102:102: * Les volumes d'une échelle (CAHIER_DES_CHARGES.md, « Les volumes »).
106:106:export interface Volumes {
109:109:  /** Comptes inscrits (brique 1). */
110:110:  comptes: number;
111:111:  /** Rythme des recherches de pseudo (brique 1). */
112:112:  recherches: Rythme;
113:113:  /** Minuteries en cours au tour 0 (brique 2). */
114:114:  minuteries: number;
130:130: * Les volumes connus aujourd'hui : la petite échelle seulement. La moyenne et
134:134:export const VOLUMES: Readonly<Partial<Record<Echelle, Volumes>>> = {
137:137:    comptes: 50_000,
138:138:    recherches: { nombre: 1, tousLesTours: 5 },
139:139:    minuteries: 50_000,
142:142:    chemins: { nombre: 20, tousLesTours: 1 },
143:143:    transferts: { nombre: 1, tousLesTours: 2 },
155:155:// à tour égal, l'ordre du fichier est l'ordre où la boucle des tours les traite.
157:157:// --- Brique 1 : les comptes et les recherches -------------------------------
166:166:export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;
169:169: * Un compte : un joueur inscrit.
171:171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
173:173: * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
175:175:export interface Compte {
178:178:  /** Le pseudo, de la forme FORME_PSEUDO. */
184:184: * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
187:187:export type NatureSaisie = "exacte" | "faute" | "introuvable";
189:189:/** Une recherche de pseudo : ce qu'un joueur a tapé pendant un tour. */
190:190:export interface RecherchePseudo {
191:191:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
196:196:  nature: NatureSaisie;
197:197:  /** L'identifiant du compte que
[… 728 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 1,35p src/contrat.ts && sed -n 100,300p src/contrat.ts; grep -n -E "Minuteries|GenererBrique|interface Alea|TAILLE_ROUE" src/contrat.ts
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
  /** Nombre d'objets d'un coffre de banq
[… 6990 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && grep -n -B2 -A60 "export interface Minuteries" src/contrat.ts | head -100
```

Résultat :

```
519- *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
520- */
521:export interface Minuteries {
522-  /**
523-   * Arme une minuterie : elle se déclenchera au tour `echeance`.
524-   * Réarmer une minuterie déjà déclenchée ou annulée est permis (nouveau rang).
525-   * Erreur en plus : minuterie déjà en cours, RangeError
526-   * « Brique 2 : la minuterie <id> est déjà en cours ».
527-   */
528-  armer(id: number, echeance: number): void;
529-
530-  /**
531-   * Change l'échéance d'une minuterie en cours ; elle garde son rang.
532-   * @returns true si la minuterie était en cours ; false, sans rien changer, si
533-   * elle est inconnue, déjà déclenchée ou annulée.
534-   */
535-  reporter(id: number, echeance: number): boolean;
536-
537-  /**
538-   * Retire une minuterie en cours : elle ne se déclenchera pas.
539-   * @returns true si la minuterie était en cours ; false, sans rien changer, si
540-   * elle est inconnue, déjà déclenchée ou annulée.
541-   */
542-  annuler(id: number): boolean;
543-
544-  /**
545-   * Déclenche le tour : rend les identifiants des minuteries en cours dont
546-   * l'échéance est inférieure ou égale à `tour`, triés par échéance puis par
547-   * rang. Elles ne sont plus en cours ensuite. Un tour sans rien : tableau vide.
548-   * Le tour doit avancer (sauter des tours est permis : rien ne se perd).
549-   * Erreur en plus : tour inférieur ou égal au dernier tour déclenché,
550-   * RangeError « Brique 2 : le tour <t> n'avance pas ».
551-   */
552-  declencherTour(tour: number): number[];
553-}
554-
555-/**
556- * Fabrique de la brique 2 : rend un objet des minuteries vide, sans aucun tour
557- * déclenché. La boucle y arme ensuite les minuteries de départ, dans l'ordre du
558- * fichier, avant le tour 0 et hors chronomètre. La sorte et le joueur ne sont
559- * pas donnés à la brique : ils ne changent pas l'ordre de déclenchement.
560- */
561-export type CreerMinuteries = () => Minuteries;
562-
563-// --- Brique 3 : faire poursuivre les joueurs par les monstres (issue #5) -----
564-
565-/** Un chemin trouvé par la brique 3. */
566-export interface Chemin {
567-  /** Somme des coûts d'entrée des cases du chemin, la case de départ exclue. */
568-  cout: number;
569-  /**
570-   * Les indices des cases, du départ à l'arrivée compris ; chacune est voisine
571-   * de la précédente et franchissable (le départ excepté : on en sort toujours).
572-   * Monstre déjà sur la case du joueur : [depart], coût 0.
573-   */
574-  cases: number[];
575-}
576-
577-/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
578-export interface ChercheurDeChemin {
579-  /**
580-   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
581-   *
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 495,520p src/contrat.ts && sed -n 660,740p src/contrat.ts
```

Résultat :

```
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
 * Dans un tour, la boucle applique d'abord les événements (armer, reporter,
 * annuler), puis déclenche le tour : une minuterie armée ou reportée au tour en
 * cours se déclenche donc dans ce tour.
 *
 * Erreurs communes aux quatre opérations :
 * - id, échéance ou tour qui n'est pas un nombre : TypeError
 *   « Brique 2 : l'identifiant doit être un nombre » (ou « l'échéance », « le tour ») ;
 * - id, échéance ou tour qui n'est pas un entier d'au moins 0 : RangeError
 *   « Brique 2 : l'identifiant doit être un entier positif ou nul » (de même) ;
 * - échéance déjà passée, c'est-à-dire inférieure ou égale au dernier tour
 *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
 */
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
// et les volumes de l'échelle, et rend les objets à écrire. Il n'écr
[… 1792 caractères coupés à l'export]
```

### Réponse de l'agent (15:04:28 UTC)

Now the tests.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && cat tests/generateur-brique1.test.ts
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
 * - même 
[… 14561 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && cat tests/generateur-brique2.test.ts
```

Résultat :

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
 * chaque test 
[… 18959 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<tmp-session>/scratchpad/prototypes/" && cat sonde1-pseudos.ts; echo =====; cat sonde2-minuteries.ts
```

Résultat :

```
import { graine, p95, med } from "./alea.ts";
const N = Number(process.argv[2] ?? 500000);
const r = graine(2026);
const debuts = ["dark","shadow","draco","drako","lune","brume","kro","zel","mira","nox","sky","fire","ice","lord","kill","pro","noob","wolf","loup","ange","demon","neko","kaze","ryu","gob","orc","elfe","mage","rogue","tank","heal","pixel","garou","vamp","zero","alpha","omega","storm","black","red","blue","king","queen","sir","dame","petit","grand","super","mega","ultra"];
const milieux = ["", "", "", "a","o","i","y","ou","ax","ix","or","an","el","us","ka","ra","ta","mo","ne","li"];
const fins = ["fire","feu","slayer","hunter","killer","master","lord","sama","kun","chan","man","boy","girl","star","blade","lame","heart","coeur","soul","ame","fang","croc","wing","aile","bane","x","z","",""];
const vus = new Set<string>(); const pseudos: string[] = [];
const cap = (s: string) => (s && r() < 0.5 ? s[0].toUpperCase() + s.slice(1) : s);
while (pseudos.length < N) {
  let p = cap(debuts[Math.floor(r() * debuts.length)]) + milieux[Math.floor(r() * milieux.length)] + cap(fins[Math.floor(r() * fins.length)]);
  const x = r();
  if (x < 0.35) p += String(Math.floor(r() * 10000));
  else if (x < 0.45) p = "xX_" + p + "_Xx";
  else if (x < 0.55) p = p + "_" + String(Math.floor(r() * 100));
  if (p.length < 3 || vus.has(p)) continue;
  vus.add(p); pseudos.push(p);
}
// fautes
function faute(s: string): string {
  const i = Math.floor(r() * s.length), k = r();
  if (k < 0.25 && s.length > 3) return s.slice(0, i) + s.slice(i + 1);
  if (k < 0.5) return s.slice(0, i) + "abcdefghijklmnopqrstuvwxyz"[Math.floor(r() * 26)] + s.slice(i);
  if (k < 0.75) return s.slice(0, i) + "abcdefghijklmnopqrstuvwxyz"[Math.floor(r() * 26)] + s.slice(i + 1);
  if (i < s.length - 1) return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);
  return s.toLowerCase();
}
const Q = 300; const cibles: number[] = []; const saisies: string[] = [];
for (let q = 0; q < Q; q++) { const c = Math.floor(r() * N); cibles.push(c); saisies.push(faute(pseudos[c])); }
const norm = (s: string) => s.toLowerCase();
// Levenshtein force brute
function lev(a: string, b: string, buf: Int32Array): number {
  const m = b.length; for (let j = 0; j <= m; j++) buf[j] = j;
  for (let i = 1; i <= a.length; i++) { let diag = buf[0]; buf[0] = i; const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= m; j++) { const tmp = buf[j]; buf[j] = Math.min(buf[j] + 1, buf[j - 1] + 1, diag + (ca === b.charCodeAt(j - 1) ? 0 : 1)); diag = tmp; } }
  return buf[m];
}
const low = pseudos.map(norm);
if (N <= 500000) {
  const buf = new Int32Array(64); const tb: number[] = []; let ok = 0;
  for (let q = 0; q < 20; q++) { const s = norm(saisies[q]); const t = performance.now(); let best = 1e9, bi = -1;
    for (let i = 0; i < N; i++) { const d = lev(s, low[i], buf); if (d < best) { best = d; bi = i; } }
    tb.push(performance.now() - t); if (bi === cibles[q] || low[bi] === low[cibles[q]]) ok++; }
  console.log(`brute N=$
[… 7365 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 84,100p src/contrat.ts; grep -n -i "brique1\|brique2\|a-implementer\|aImplementer" tests/generer.test.ts tests/tout.test.ts tests/a-implementer.test.ts bench/generer.ts | head -40; cat package.json | grep -A15 '"scripts"'; grep -n -A12 "Les données" README.md | head -60
```

Résultat :

```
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

tests/a-implementer.test.ts:10:import { aImplementer } from "../src/a-implementer.ts";
tests/a-implementer.test.ts:12:describe("aImplementer, l'aide des fonctions vides", () => {
tests/a-implementer.test.ts:14:    assert.equal(typeof aImplementer("Brique 1", 3), "function");
tests/a-implementer.test.ts:18:    const vide = aImplementer("Brique 1", 3);
tests/a-implementer.test.ts:28:    const vide = aImplementer("Brique 4", 6) as (...args: unknown[]) => never;
tests/a-implementer.test.ts:35:    const harness = aImplementer("Harness", 10);
tests/a-implementer.test.ts:36:    const boucle = aImplementer("Boucle des tours", 11);
tests/tout.test.ts:21:import { aImplementer } from "../src/a-implementer.ts";
tests/tout.test.ts:89:      creerChercheurDePseudo: aImplementer("Brique 1", 3),
tests/tout.test.ts:90:      creerMinuteries: aImplementer("Brique 2", 4),
tests/tout.test.ts:91:      creerChercheurDeChemin: aImplementer("Brique 3", 5),
tests/tout.test.ts:92:      choisirObjets: aImplementer("Brique 4", 6),
tests/tout.test.ts:137:    const etapes: Etape[] = [{ nom: "mesures", lancer: aImplementer("Boucle des tours", 11) }];
tests/generer.test.ts:27:import { aImplementer } from "../src/a-implementer.ts";
tests/generer.test.ts:48:    brique1: (alea, volumes) => {
tests/generer.test.ts:49:      recu.premierTirage.brique1 = alea.reel();
tests/generer.test.ts:56:    brique2: (alea, volumes) => {
tests/generer.test.ts:57:      recu.premierTirage.brique2 = alea.reel();
tests/generer.test.ts:137:    for (const flux of ["brique1", "brique2", "brique3", "brique4"]) {
tests/generer.test.ts:149:    const generateurs = { ...faux(), brique3: aImplementer("Générateur brique 3", 8) };
tests/generer.test.ts:247:      generateurs: { ...faux(), brique1: aImplementer("Générateur brique 1", 7) },
tests/generer.test.ts:264:        brique2: () => {
bench/generer.ts:4:// (bench/generateur/brique1.ts à brique4.ts), chacun avec son propre flux
bench/generer.ts:19:  type GenererBrique1,
bench/generer.ts:20:  type GenererBrique2,
bench/generer.ts:27:import { genererBrique1 } from "./generateur/brique1.ts";
bench/generer.ts:28:import { genererBrique2 } from "./generateur/brique2.ts";
bench/generer.ts:64:  brique1: GenererBrique1;
bench/generer.ts:65:  brique2: GenererBrique2;
bench/generer.ts:72:  b
[… 2953 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && cat biome.json | head -50; cat src/a-implementer.ts | head -30; sed -n 150,200p bench/generer.ts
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
export function analyserArguments(args: readonly string[]): { graine: number; echelle: Echelle } {
  if (args.length !== 2) {
    throw new ErreurUsage(
      `deux arguments attendus, la graine et l'échelle (reçu : ${args.length})`,
    );
  }
  // La longueur vient d'être vérifiée : les deux arguments existent.
  const [texteGraine, texteEchelle] = args as [string, string];
  return { graine: lireGraine(texteGraine), echelle: lireEchelle(texteEchelle) };
}

/**
 * Fabrique toutes les données d'une échelle en appelant les quatre modules.
 *
 * Chaque module reçoit son propre flux, creerAlea(graine, "brique1")... : ce
 * qu'il tire ne décale pas les tirages des autres. Les modules sont appelés
 * dans l'ordre des briques ; le premier qui lève arrête tout.
 *
 * @param graine la graine, déjà vérifiée
 * @param volumes les volumes de l'échelle
 * @pa
[… 1192 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique1.ts`

```
// Générateur de la brique 1 : les comptes et les recherches de pseudo (issue #7).
// Responsable : Louis Scarfone.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique1")) et les volumes de
// l'échelle, et rend deux tableaux : les comptes (identifiant, pseudo) et les
// recherches (tour, texte tapé, nature, compte visé). bench/generer.ts les écrit
// dans data/<échelle>/. Il n'écrit aucun fichier et ne lit aucune horloge.
//
// Ce qu'il ne fait pas : chercher un pseudo. Il ne calcule aucune distance et ne
// construit aucun index ; il sait quel compte chaque saisie visait parce qu'il a
// fabriqué la saisie à partir de ce compte.
//
// Les cas limites du README, posés exprès à des endroits connus :
// - deux pseudos à une lettre près : les comptes 0 et 1, « Brumelame » et
//   « Brumelane » (en plus des milliers de paires que le hasard produit) ;
// - une saisie d'une seule lettre : la première recherche introuvable (dans
//   l'ordre des tours) ; un pseudo a au moins 3 caractères, elle est donc
//   forcément introuvable ;
// - des saisies introuvables : 10 % des recherches.

import {
  type Alea,
  type Compte,
  type DonneesBrique1,
  FORME_PSEUDO,
  type GenererBrique1,
  NOMBRE_TOURS,
  type NatureSaisie,
  type RecherchePseudo,
  type Volumes,
} from "../../src/contrat.ts";

// =============================================================================
// Les constantes
// =============================================================================

/** Le début de chaque message d'erreur (règle commune du contrat). */
const PIECE = "Générateur brique 1";

/**
 * Débuts, milieux et fins des pseudos : les syllabes de jeu du prototype du
 * 29 novembre (sonde1-pseudos.ts). Un pseudo nu est un début, un milieu et une
 * fin collés. Le milieu vide revient trois fois sur vingt et la fin vide deux
 * fois sur vingt-neuf, comme dans le prototype : ce sont des pondérations.
 */
const DEBUTS = [
  "dark", "shadow", "draco", "drako", "lune", "brume", "kro", "zel", "mira", "nox",
  "sky", "fire", "ice", "lord", "kill", "pro", "noob", "wolf", "loup", "ange",
  "demon", "neko", "kaze", "ryu", "gob", "orc", "elfe", "mage", "rogue", "tank",
  "heal", "pixel", "garou", "vamp", "zero", "alpha", "omega", "storm", "black", "red",
  "blue", "king", "queen", "sir", "dame", "petit", "grand", "super", "mega", "ultra",
]; // biome-ignore format: une liste de syllabes se lit mieux en tableau
const MILIEUX = [
  "", "", "", "a", "o", "i", "y", "ou", "ax", "ix",
  "or", "an", "el", "us", "ka", "ra", "ta", "mo", "ne", "li",
]; // biome-ignore format: idem
const FINS = [
  "fire", "feu", "slayer", "hunter", "killer", "master", "lord", "sama", "kun", "chan",
  "man", "boy", "girl", "star", "blade", "lame", "heart", "coeur", "soul", "ame",
  "fang", "croc", "wing", "aile", "bane", "x", "z", "", "",
]; // biome-ignore format: idem

/** Chance qu'un début ou une fin prenne une majuscule (prototype : une sur deux). */
const CHANCE_MAJUSCULE = 0.5;

/** Les quatre décorations d'un pseudo, et leurs parts en % (prototype). */
type Decoration = "nombre" | "xX" | "tiret-nombre" | "nu";
const DECORATIONS: readonly Decoration[] = ["nombre", "xX", "tiret-nombre", "nu"];
/** 35 % un nombre à la fin, 10 % xX_..._Xx, 10 % un tiret bas et un nombre, 45 % nus. */
const PARTS_DECORATIONS = [35, 10, 10, 45];

/** Le nombre collé à la fin : de 0 à 9 999 (prototype). */
const NOMBRE_FINAL_MAX = 9_999;
/** Le nombre après le tiret bas : de 0 à 99 (prototype). */
const NOMBRE_TIRET_MAX = 99;

/**
 * Essais permis pour tirer un pseudo neuf, ou une saisie qui convient, avant
 * d'abandonner. Un tirage échoue quand le pseudo est trop long ou déjà pris ;
 * plus d'un tiers des tirages finissent par un nombre de 0 à 9 999 et sont
 * presque toujours neufs, donc mille échecs de suite ne se produisent que si
 * l'on demande plus de pseudos que les syllabes n'en permettent. On lève alors
 * une erreur claire plutôt que de boucler sans fin.
 */
const ESSAIS_MAX = 1_000;

/**
 * La paire de pseudos à une lettre près, fabriquée exprès (cas limite du
 * README) : comptes 0 et 1. Faits de syllabes de la liste (« brume » + « lame »),
 * ils ne diffèrent que par l'avant-dernière lettre, m ou n.
 */
const PAIRE_A_UNE_LETTRE = ["Brumelame", "Brumelane"];

/** Les parts des natures de saisie, en % (README, « Les données »). */
const PART_EXACTES = 20;
const PART_INTROUVABLES = 10;
// Le reste, 70 %, est fait de saisies avec une faute : on le déduit, pour que
// les trois parts fassent toujours le total.

/** Les cinq sortes de faute de frappe (README), à parts égales. */
type SorteFaute = "oubli" | "ajout" | "remplacement" | "inversion" | "majuscule";
const SORTES_FAUTE: readonly SorteFaute[] = [
  "oubli",
  "ajout",
  "remplacement",
  "inversion",
  "majuscule",
];

/** Les lettres qu'on tape par erreur (en trop ou à la place d'une autre). */
const LETTRES = "abcdefghijklmnopqrstuvwxyz";
/** Les lettres d'une saisie d'une seule lettre : minuscules et majuscules. */
const LETTRES_DEUX_CASSES = `${LETTRES}${LETTRES.toUpperCase()}`;

// =============================================================================
// Les pseudos
// =============================================================================

/**
 * Met une majuscule à la première lettre d'une syllabe, une fois sur deux.
 *
 * @param syllabe la syllabe, éventuellement vide (rien à changer alors, mais on
 * consomme quand même le tirage, pour garder un ordre de tirages fixe)
 * @returns la syllabe, avec ou sans majuscule
 * Complexité : O(longueur de la syllabe).
 */
function majusculeAuHasard(alea: Alea, syllabe: string): string {
  const avecMajuscule = alea.chance(CHANCE_MAJUSCULE);
  if (!avecMajuscule || syllabe.length === 0) return syllabe;
  return syllabe.charAt(0).toUpperCase() + syllabe.slice(1);
}

/**
 * Fabrique un pseudo candidat : un début, un milieu, une fin, puis une décoration.
 *
 * Le candidat peut être trop long (« xX_ShadowouSlayer_Xx ») ou déjà pris :
 * c'est tirerPseudoNeuf qui le refuse. On ne le raccourcit pas, pour que chaque
 * pseudo accepté ressemble exactement à ce que décrit le prototype.
 *
 * Les tirages, toujours dans cet ordre : début, sa majuscule, milieu, fin, sa
 * majuscule, la décoration, puis le nombre s'il y en a un.
 *
 * @returns un pseudo candidat, pas encore vérifié
 * Complexité : O(1) (une vingtaine de caractères au plus).
 */
function fabriquerPseudo(alea: Alea): string {
  const debut = majusculeAuHasard(alea, alea.choisir(DEBUTS));
  const milieu = alea.choisir(MILIEUX);
  const fin = majusculeAuHasard(alea, alea.choisir(FINS));
  const nu = debut + milieu + fin;
  const decoration = alea.choisirPondere(DECORATIONS, PARTS_DECORATIONS);
  if (decoration === "nombre") return nu + String(alea.entier(0, NOMBRE_FINAL_MAX));
  if (decoration === "xX") return `xX_${nu}_Xx`;
  if (decoration === "tiret-nombre") return `${nu}_${alea.entier(0, NOMBRE_TIRET_MAX)}`;
  return nu;
}

/**
 * Dit si un pseudo peut entrer : il a la forme du contrat (3 à 16 lettres,
 * chiffres ou tirets bas) et personne ne l'a déjà, casse ignorée.
 *
 * @param pris l'ensemble des pseudos déjà donnés, écrits en minuscules. Ce
 * n'est pas un index de recherche : il ne sert qu'à répondre « déjà pris ? »
 * pendant la génération, comme un registre des inscriptions.
 * Complexité : O(longueur du pseudo).
 */
function pseudoAcceptable(pseudo: string, pris: ReadonlySet<string>): boolean {
  return FORME_PSEUDO.test(pseudo) && !pris.has(pseudo.toLowerCase());
}

/**
 * Tire des candidats jusqu'à en trouver un acceptable.
 *
 * @param pris les pseudos déjà donnés, en minuscules (non modifié ici)
 * @returns un pseudo neuf, de la forme du contrat
 * @throws Error si ESSAIS_MAX candidats de suite sont refusés : les syllabes ne
 * suffisent plus pour le nombre de comptes demandé
 * Complexité : O(1) en moyenne (quelques essais), O(ESSAIS_MAX) au pire.
 */
function tirerPseudoNeuf(alea: Alea, pris: ReadonlySet<string>): string {
  for (let essai = 0; essai < ESSAIS_MAX; essai++) {
    const candidat = fabriquerPseudo(alea);
    if (pseudoAcceptable(candidat, pris)) return candidat;
  }
  throw new Error(
    `${PIECE} : ${ESSAIS_MAX} pseudos refusés de suite (${pris.size} déjà pris), ` +
      "les syllabes ne suffisent pas pour tant de comptes",
  );
}

/**
 * Crée tous les comptes : la paire fabriquée exprès aux identifiants 0 et 1,
 * puis des pseudos tirés au hasard, tous uniques sans tenir compte de la casse.
 *
 * @param nombre le nombre de comptes, au moins la taille de la paire (vérifié)
 * @returns les comptes, d'identifiants 0 à nombre - 1, et l'ensemble des
 * pseudos en minuscules (réutilisé pour vérifier les saisies)
 * Complexité : O(nombre) en moyenne, grâce à l'ensemble : jamais de
 * comparaison de toutes les paires.
 */
function creerComptes(alea: Alea, nombre: number): { comptes: Compte[]; pris: Set<string> } {
  const comptes: Compte[] = [];
  const pris = new Set<string>();
  for (const pseudo of PAIRE_A_UNE_LETTRE) {
    comptes.push({ id: comptes.length, pseudo });
    pris.add(pseudo.toLowerCase());
  }
  while (comptes.length < nombre) {
    const pseudo = tirerPseudoNeuf(alea, pris);
    comptes.push({ id: comptes.length, pseudo });
    pris.add(pseudo.toLowerCase());
  }
  return { comptes, pris };
}

// =============================================================================
// Les fautes de frappe
// =============================================================================

/**
 * Une lettre minuscule tirée au hasard, différente de `interdite` casse
 * ignorée : remplacer « m » par « M » serait une faute de majuscule, pas une
 * lettre remplacée.
 *
 * Complexité : O(1) en moyenne (une chance sur 26 de retirer).
 */
function lettreAuHasard(alea: Alea, interdite: string): string {
  let lettre = alea.choisir([...LETTRES]);
  while (lettre === interdite.toLowerCase()) lettre = alea.choisir([...LETTRES]);
  return lettre;
}

/**
 * Applique au pseudo une faute de la sorte demandée, à une place tirée au hasard.
 *
 * - oubli : on ôte un caractère ;
 * - ajout : on glisse une lettre en trop, à n'importe quelle place (fin comprise) ;
 * - remplacement : un caractère devient une autre lettre ;
 * - inversion : deux caractères voisins échangent leur place ;
 * - majuscule : une lettre change de casse.
 *
 * @returns la saisie fautive, ou null si cette faute ne change rien ici
 * (inversion de deux caractères égais, « ll » de « Killer ») : l'appelant
 * tire alors un autre essai
 * Complexité : O(longueur du pseudo).
 */
function appliquerFaute(alea: Alea, pseudo: string, sorte: SorteFaute): string | null {
  const n = pseudo.length;
  if (sorte === "oubli") {
    const i = alea.entier(0, n - 1);
    return pseudo.slice(0, i) + pseudo.slice(i + 1);
  }
  if (sorte === "ajout") {
    const i = alea.entier(0, n);
    return pseudo.slice(0, i) + lettreAuHasard(alea, "") + pseudo.slice(i);
  }
  if (sorte === "remplacement") {
    const i = alea.entier(0, n - 1);
    return pseudo.slice(0, i) + lettreAuHasard(alea, pseudo.charAt(i)) + pseudo.slice(i + 1);
  }
  if (sorte === "inversion") {
    const i = alea.entier(0, n - 2);
    const a = pseudo.charAt(i);
    const b = pseudo.charAt(i + 1);
    if (a === b) return null;
    return pseudo.slice(0, i) + b + a + pseudo.slice(i + 2);
  }
  // Majuscule : on ne choisit que parmi les lettres (un chiffre n'a pas de casse).
  // Un pseudo contient toujours une lettre : il commence par une syllabe ou par « xX_ ».
  const places: number[] = [];
  for (let i = 0; i < n; i++) if (/[A-Za-z]/.test(pseudo.charAt(i))) places.push(i);
  const i = alea.choisir(places);
  const c = pseudo.charAt(i);
  const autre = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
  return pseudo.slice(0, i) + autre + pseudo.slice(i + 1);
}

// =============================================================================
// Les saisies
// =============================================================================

/**
 * Une saisie exacte : le pseudo d'un compte tiré au hasard, tel quel.
 *
 * Complexité : O(1).
 */
function saisieExacte(alea: Alea, comptes: readonly Compte[]): RecherchePseudo {
  const vise = alea.choisir(comptes);
  return { tour: 0, saisie: vise.pseudo, nature: "exacte", compteVise: vise.id };
}

/**
 * Une saisie avec une faute de la sorte demandée, sur le pseudo d'un compte
 * tiré au hasard.
 *
 * La saisie ne doit être le pseudo d'aucun compte, casse ignorée : sinon la
 * bonne réponse serait cet autre compte, pas celui qu'on visait. Seule la faute
 * de majuscule retombe, casse ignorée, sur le compte visé, et c'est voulu : la
 * brique normalise la casse. Si l'essai ne convient pas, on retire un compte et
 * une place.
 *
 * @param pris les pseudos de tous les comptes, en minuscules
 * @throws Error après ESSAIS_MAX essais refusés (jamais avec des volumes réels)
 * Complexité : O(longueur d'un pseudo) en moyenne.
 */
function saisieAvecFaute(
  alea: Alea,
  comptes: readonly Compte[],
  pris: ReadonlySet<string>,
  sorte: SorteFaute,
): RecherchePseudo {
  for (let essai = 0; essai < ESSAIS_MAX; essai++) {
    const vise = alea.choisir(comptes);
    const saisie = appliquerFaute(alea, vise.pseudo, sorte);
    if (saisie === null) continue;
    const retombe = pris.has(saisie.toLowerCase());
    if (sorte === "majuscule" ? !retombe : retombe) continue;
    return { tour: 0, saisie, nature: "faute", compteVise: vise.id };
  }
  throw new Error(`${PIECE} : aucune saisie avec faute « ${sorte} » trouvée`);
}

/**
 * Une saisie introuvable : un pseudo plausible, fait des mêmes syllabes, que
 * personne ne porte (casse ignorée). C'est le joueur qui cherche un ami qui
 * n'est pas inscrit.
 *
 * Complexité : O(1) en moyenne.
 */
function saisieIntrouvable(alea: Alea, pris: ReadonlySet<string>): RecherchePseudo {
  return { tour: 0, saisie: tirerPseudoNeuf(alea, pris), nature: "introuvable", compteVise: null };
}

/**
 * La saisie d'une seule lettre (cas limite) : une lettre au hasard, minuscule
 * ou majuscule. Un pseudo a au moins 3 caractères : elle est introuvable.
 *
 * Complexité : O(1).
 */
function saisieUneLettre(alea: Alea): RecherchePseudo {
  const saisie = alea.choisir([...LETTRES_DEUX_CASSES]);
  return { tour: 0, saisie, nature: "introuvable", compteVise: null };
}

/**
 * Prépare la nature de chaque recherche, dans un ordre mélangé.
 *
 * Les parts sont exactes : on compte d'abord combien de saisies de chaque
 * nature (20 % exactes, 10 % introuvables, le reste avec faute ; à la petite
 * échelle 16, 8 et 56 sur 80), on les aligne, puis on mélange la liste avec
 * l'aléa pour que les natures ne se suivent pas par paquets. Il y a au moins une
 * introuvable, pour pouvoir poser la saisie d'une seule lettre.
 *
 * @param total le nombre de recherches, au moins 1
 * @returns un tableau de `total` natures
 * Complexité : O(total).
 */
function naturesMelangees(alea: Alea, total: number): NatureSaisie[] {
  const exactes = Math.round((total * PART_EXACTES) / 100);
  const introuvables = Math.max(1, Math.round((total * PART_INTROUVABLES) / 100));
  const fautes = total - exactes - introuvables;
  const natures: NatureSaisie[] = [];
  for (let i = 0; i < fautes; i++) natures.push("faute");
  for (let i = 0; i < exactes; i++) natures.push("exacte");
  for (let i = 0; i < introuvables; i++) natures.push("introuvable");
  return alea.melanger(natures);
}

/**
 * Crée toutes les recherches : `nombre` recherches tous les `tousLesTours`
 * tours, aux tours 0, tousLesTours, 2 x tousLesTours... jusqu'au dernier tour
 * rejoué.
 *
 * Les fautes prennent les cinq sortes à tour de rôle (oubli, ajout,
 * remplacement, inversion, majuscule, puis on recommence) : les parts sont
 * égales à une saisie près (12, 11, 11, 11, 11 sur 56). Comme l'ordre des
 * natures est mélangé, l'ordre des sortes dans les tours l'est aussi.
 *
 * @returns les recherches, triées par tour
 * Complexité : O(nombre de recherches) en moyenne.
 */
function creerRecherches(
  alea: Alea,
  volumes: Volumes,
  comptes: readonly Compte[],
  pris: ReadonlySet<string>,
): RecherchePseudo[] {
  const { nombre, tousLesTours } = volumes.recherches;
  const tours: number[] = [];
  for (let tour = 0; tour < NOMBRE_TOURS; tour += tousLesTours) {
    for (let k = 0; k < nombre; k++) tours.push(tour);
  }
  const natures = naturesMelangees(alea, tours.length);
  const recherches: RecherchePseudo[] = [];
  let fautesPosees = 0;
  let uneLettrePosee = false;
  for (let i = 0; i < tours.length; i++) {
    let recherche: RecherchePseudo;
    if (natures[i] === "exacte") {
      recherche = saisieExacte(alea, comptes);
    } else if (natures[i] === "faute") {
      const sorte = SORTES_FAUTE[fautesPosees % SORTES_FAUTE.length] as SorteFaute;
      fautesPosees++;
      recherche = saisieAvecFaute(alea, comptes, pris, sorte);
    } else if (!uneLettrePosee) {
      uneLettrePosee = true;
      recherche = saisieUneLettre(alea);
    } else {
      recherche = saisieIntrouvable(alea, pris);
    }
    recherche.tour = tours[i] as number;
    recherches.push(recherche);
  }
  return recherches;
}

// =============================================================================
// L'entrée du module
// =============================================================================

/**
 * Vérifie qu'un champ des volumes est un entier d'au moins `min`.
 *
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas
 * entier ou s'il est trop petit (NaN compris)
 */
function verifierEntier(valeur: unknown, nom: string, min: number): void {
  if (typeof valeur !== "number") throw new TypeError(`${PIECE} : ${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(`${PIECE} : ${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
  }
}

/**
 * Vérifie les volumes reçus, avant tout tirage.
 *
 * Il faut au moins deux comptes (la paire à une lettre près), et un rythme de
 * recherches fait de deux entiers d'au moins 1 (contrat, Rythme).
 *
 * @throws TypeError si les volumes ou le rythme ne sont pas des objets, ou si
 * un champ n'est pas un nombre ; RangeError si une valeur n'est pas permise
 */
function verifierVolumes(volumes: unknown): asserts volumes is Volumes {
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError(`${PIECE} : les volumes doivent être un objet`);
  }
  const { comptes, recherches } = volumes as Partial<Volumes>;
  verifierEntier(comptes, "le nombre de comptes", PAIRE_A_UNE_LETTRE.length);
  if (typeof recherches !== "object" || recherches === null) {
    throw new TypeError(`${PIECE} : le rythme des recherches doit être un objet`);
  }
  verifierEntier(recherches.nombre, "le nombre de recherches", 1);
  verifierEntier(recherches.tousLesTours, "l'intervalle des recherches", 1);
}

/**
 * Produit les comptes et les recherches de pseudo d'une échelle (contrat :
 * GenererBrique1).
 *
 * @param alea le flux creerAlea(graine, "brique1") ; tous les tirages passent par lui
 * @param volumes les volumes de l'échelle (non modifiés)
 * @returns les comptes, numérotés de 0 à comptes - 1, et les recherches triées par tour
 * @throws TypeError ou RangeError si les volumes sont mal formés
 * Complexité : O(comptes + recherches) en moyenne.
 */
export const genererBrique1: GenererBrique1 = (alea, volumes): DonneesBrique1 => {
  verifierVolumes(volumes);
  const { comptes, pris } = creerComptes(alea, volumes.comptes);
  const recherches = creerRecherches(alea, volumes, comptes, pris);
  return { comptes, recherches };
};

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique1.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && python3 - <<'EOF'
p="bench/generateur/brique1.ts"
s=open(p).read()
s=s.replace('const DEBUTS = [','// biome-ignore format: une liste de syllabes se lit mieux en tableau, dix par ligne\nconst DEBUTS = [')
s=s.replace('const MILIEUX = [','// biome-ignore format: idem\nconst MILIEUX = [')
s=s.replace('const FINS = [','// biome-ignore format: idem\nconst FINS = [')
s=s.replace(']; // biome-ignore format: une liste de syllabes se lit mieux en tableau\n','];\n')
s=s.replace(']; // biome-ignore format: idem\n','];\n')
s=s.replace('deux caractères égais','deux caractères égaux')
s=s.replace('const LETTRES = "abcdefghijklmnopqrstuvwxyz";','const LETTRES = [..."abcdefghijklmnopqrstuvwxyz"];')
s=s.replace('const LETTRES_DEUX_CASSES = `${LETTRES}${LETTRES.toUpperCase()}`;','const LETTRES_DEUX_CASSES = [...LETTRES, ...LETTRES.map((l) => l.toUpperCase())];')
s=s.replace('alea.choisir([...LETTRES])','alea.choisir(LETTRES)')
s=s.replace('alea.choisir([...LETTRES_DEUX_CASSES])','alea.choisir(LETTRES_DEUX_CASSES)')
open(p,"w").write(s)
EOF
grep -n "biome-ignore\|LETTRES" bench/generateur/brique1.ts
```

Résultat :

```
46:// biome-ignore format: une liste de syllabes se lit mieux en tableau, dix par ligne
54:// biome-ignore format: idem
59:// biome-ignore format: idem
114:const LETTRES = [..."abcdefghijklmnopqrstuvwxyz"];
116:const LETTRES_DEUX_CASSES = [...LETTRES, ...LETTRES.map((l) => l.toUpperCase())];
231:  let lettre = alea.choisir(LETTRES);
232:  while (lettre === interdite.toLowerCase()) lettre = alea.choisir(LETTRES);
344:  const saisie = alea.choisir(LETTRES_DEUX_CASSES);
```

### Réponse de l'agent (15:08:34 UTC)

Now a quick stats probe for brique 1 before writing brique 2.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && mkdir -p "<tmp-session>/scratchpad/i7" && cat > "<tmp-session>/scratchpad/i7/stats1.ts" <<'EOF'
import { creerAlea } from "../../../../../../../..<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/alea.ts";
EOF
cat > bench/_stats1.ts <<'EOF'
import { creerAlea } from "./generateur/alea.ts";
import { genererBrique1 } from "./generateur/brique1.ts";
import { VOLUMES, type Volumes } from "../src/contrat.ts";
const t = performance.now();
const d = genererBrique1(creerAlea(2026, "brique1"), VOLUMES.petite as Volumes);
const ms = performance.now() - t;
const d2 = genererBrique1(creerAlea(2026, "brique1"), VOLUMES.petite as Volumes);
console.log("ms", ms.toFixed(0), "identique", JSON.stringify(d) === JSON.stringify(d2));
let dec=0,xx=0,tn=0,nf=0;
for (const {pseudo} of d.comptes){ if(/[0-9_]/.test(pseudo))dec++; if(pseudo.startsWith("xX_")&&pseudo.endsWith("_Xx"))xx++; else if(/_[0-9]+$/.test(pseudo))tn++; else if(/[A-Za-z][0-9]+$/.test(pseudo))nf++; }
const n=d.comptes.length; console.log({n, dec:dec/n, xx:xx/n, tn:tn/n, nf:nf/n, nu:(n-dec)/n});
const nat: Record<string,number> = {}; for (const r of d.recherches) nat[r.nature]=(nat[r.nature]??0)+1; console.log(nat);
console.log(d.comptes.slice(0,6), d.recherches.slice(0,12));
console.log(d.recherches.filter(r=>r.saisie.length===1));
EOF
npx tsx bench/_stats1.ts
```

Résultat :

```
ms 28 identique true
{
  n: 50000,
  dec: 0.66518,
  xx: 0.07908,
  tn: 0.13206,
  nf: 0.45404,
  nu: 0.33482
}
{ faute: 56, exacte: 16, introuvable: 8 }
[
  { id: 0, pseudo: 'Brumelame' },
  { id: 1, pseudo: 'Brumelane' },
  { id: 2, pseudo: 'lordneFire3712' },
  { id: 3, pseudo: 'superixSlayer_72' },
  { id: 4, pseudo: 'TankraChan' },
  { id: 5, pseudo: 'ryuixSama' }
] [
  {
    tour: 0,
    saisie: 'GarouoFeu141',
    nature: 'faute',
    compteVise: 31924
  },
  {
    tour: 5,
    saisie: 'xX_AngeoCroc_Xox',
    nature: 'faute',
    compteVise: 12673
  },
  { tour: 10, saisie: 'Killorbirl', nature: 'faute', compteVise: 4331 },
  {
    tour: 15,
    saisie: 'zelanCouer',
    nature: 'faute',
    compteVise: 40116
  },
  {
    tour: 20,
    saisie: 'Drakoablade',
    nature: 'faute',
    compteVise: 10386
  },
  {
    tour: 25,
    saisie: 'BlacktaBoy456',
    nature: 'faute',
    compteVise: 29772
  },
  {
    tour: 30,
    saisie: 'FoireBlade',
    nature: 'faute',
    compteVise: 14660
  },
  {
    tour: 35,
    saisie: 'loupneLord5y89',
    nature: 'faute',
    compteVise: 41109
  },
  {
    tour: 40,
    saisie: 'xX_pixelaman_Xx',
    nature: 'exacte',
    compteVise: 30885
  },
  {
    tour: 45,
    saisie: 'koroKiller8462',
    nature: 'faute',
    compteVise: 12394
  },
  {
    tour: 50,
    saisie: 'BlUeouSlayer3268',
    nature: 'faute',
    compteVise: 38980
  },
  {
    tour: 55,
    saisie: 'wolfoukille3657',
    nature: 'faute',
    compteVise: 25836
  }
]
[ { tour: 60, saisie: 'r', nature: 'introuvable', compteVise: null } ]
```

### Outil : Bash

```bash
rm "<tmp-session>/scratchpad/i7/stats1.ts"; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && mv bench/_stats1.ts "<tmp-session>/scratchpad/i7/" && git status --short
```

Résultat :

```
 M bench/generateur/brique1.ts
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique2.ts`

```
// Générateur de la brique 2 : les minuteries de départ et leurs événements (issue #7).
// Responsable : Louis Scarfone.
//
// Il reçoit son flux d'aléa (creerAlea(graine, "brique2")) et les volumes de
// l'échelle, et rend deux tableaux : les minuteries en cours au tour 0 et les
// événements des 400 tours rejoués (armer, reporter, annuler). bench/generer.ts
// les écrit dans data/<échelle>/. Il n'écrit aucun fichier et ne lit aucune horloge.
//
// L'idée : chaque minuterie écrit sa propre histoire, l'une après l'autre. Le
// générateur ne simule pas la brique (pas de tas, pas de roue, aucune structure
// qui retrouve « la prochaine minuterie à déclencher ») : pour une minuterie
// armée au tour a avec l'échéance e, il tire directement le tour de son
// prochain report et de sa prochaine annulation. Si l'un tombe avant e, il
// l'écrit et continue ; sinon la minuterie se déclenche au tour e, et il tire
// ce qui la suit au tour e + 1 : réarmée (même identifiant) ou remplacée par une
// minuterie neuve (nouvel identifiant). Quand toutes les histoires sont
// écrites, les événements sont rangés par tour, puis par ordre de création.
//
// Les événements respectent le contrat de la brique 2 : dans un tour, les
// événements passent avant le déclenchement ; on n'arme jamais une minuterie
// encore en cours (le réarmement vient au tour qui suit le déclenchement) ;
// aucune échéance n'est déjà passée (toujours au moins le tour de l'événement).
//
// Les cas limites du README, posés exprès à des identifiants connus (leur
// histoire est écrite à la main, sans report ni annulation au hasard, pour
// qu'aucun tirage ne les défasse) :
// - minuteries 0 et 1 : deux recharges à la même échéance, le tour 20 ; elles
//   se déclenchent ensemble, la 0 avant la 1 (ordre d'armement) ;
// - minuterie 2 : une remise à zéro quotidienne, échéance 1 728 000 (24 heures),
//   bien au-delà de la roue de 12 000 tours ;
// - minuterie 3 : déclenchée au tour 30, remplacée par une neuve au tour 31,
//   puis reportée au tour 40 : c'est le seul événement volontairement « dans le
//   vide » (la brique doit répondre false) ;
// - minuterie 4 : annulée au tour 50, puis réarmée (même identifiant) au tour 60.

import {
  type Alea,
  type DonneesBrique2,
  type EvenementMinuterie,
  type GenererBrique2,
  type MinuterieDepart,
  NOMBRE_TOURS,
  SORTES_MINUTERIE,
  type SorteMinuterie,
  TOURS_PAR_SECONDE,
  type Volumes,
} from "../../src/contrat.ts";

// =============================================================================
// Les constantes
// =============================================================================

/** Le début de chaque message d'erreur (règle commune du contrat). */
const PIECE = "Générateur brique 2";

/** Une minute et une heure, en tours (20 tours par seconde). */
const MINUTE = 60 * TOURS_PAR_SECONDE;
const HEURE = 60 * MINUTE;

/**
 * La durée de chaque sorte, en tours (README, « Les données ») :
 * recharges de 2 à 30 secondes, effets de 30 secondes à 5 minutes,
 * réapparitions et récoltes de 1 à 10 minutes. Une remise à zéro quotidienne
 * dure exactement 24 heures (1 728 000 tours) : c'est elle qui dépasse la roue.
 */
const DUREES: Readonly<Record<SorteMinuterie, { min: number; max: number }>> = {
  recharge: { min: 2 * TOURS_PAR_SECONDE, max: 30 * TOURS_PAR_SECONDE },
  effet: { min: 30 * TOURS_PAR_SECONDE, max: 5 * MINUTE },
  reapparition: { min: MINUTE, max: 10 * MINUTE },
  recolte: { min: MINUTE, max: 10 * MINUTE },
  "remise-a-zero": { min: 24 * HEURE, max: 24 * HEURE },
};

/**
 * Les parts des sortes, sur 6 000, dans l'ordre de SORTES_MINUTERIE (README) :
 * la moitié de recharges (3 000), un tiers d'effets (2 000), le reste (un
 * sixième, 1 000) en réapparitions et récoltes à parts égales, moins
 * « quelques » remises à zéro. Le cadrage ne chiffre pas « quelques » : on prend
 * 10 sur 6 000 (environ 0,17 %, 83 minuteries à la petite échelle).
 */
const PARTS_SORTES = [3_000, 2_000, 495, 495, 10];

/** Part des minuteries déclenchées qui sont réarmées au tour suivant (README : 60 %). */
const CHANCE_REARMEMENT = 0.6;

/** Chance, à chaque tour, qu'une minuterie en cours soit reportée (README : 1 sur 1 000). */
const CHANCE_REPORT_PAR_TOUR = 1 / 1_000;

/** Chance, à chaque tour, qu'une minuterie en cours soit annulée (README : 1 sur 5 000). */
const CHANCE_ANNULATION_PAR_TOUR = 1 / 5_000;

/**
 * Un report donne une nouvelle échéance entre le tour suivant et 600 tours plus
 * tard (30 secondes ; prototype sonde2-minuteries.ts, repris par la consigne).
 */
const REPORT_MAX = 600;

/** Les identifiants et les tours des cas limites (voir l'en-tête). */
const ID_MEME_ECHEANCE_A = 0;
const ID_MEME_ECHEANCE_B = 1;
const ID_AU_DELA_DE_LA_ROUE = 2;
const ID_REPORT_DANS_LE_VIDE = 3;
const ID_ANNULE_PUIS_REARME = 4;
/** Il faut au moins cinq minuteries de départ pour poser les cas limites. */
const NOMBRE_CAS_LIMITES = 5;
const TOUR_MEME_ECHEANCE = 20;
const TOUR_DECLENCHEMENT_AVANT_REPORT = 30;
const TOUR_REPORT_DANS_LE_VIDE = 40;
const TOUR_ANNULATION = 50;
const TOUR_REARMEMENT_APRES_ANNULATION = 60;

// =============================================================================
// Les tirages
// =============================================================================

/**
 * Tire le nombre de tours à attendre avant qu'un événement de chance p par tour
 * arrive : 1 s'il arrive au premier tour, 2 au deuxième, etc. (loi géométrique).
 *
 * Pourquoi pas une pièce lancée à chaque tour : il faudrait 400 tirages par
 * minuterie et par sorte d'événement, 4 milliards à la grande échelle. On tire
 * la réponse en un seul coup. Le raisonnement : l'événement n'est pas encore
 * arrivé après k tours avec la chance (1 - p)^k. On tire u entre 0 et 1, et on
 * cherche le premier k tel que (1 - p)^k <= u, c'est-à-dire
 * k >= log(u) / log(1 - p). Comme u et 1 - u ont la même loi, on prend
 * u = 1 - reel(), qui n'est jamais nul (log(0) vaudrait moins l'infini).
 *
 * @param p la chance par tour, entre 0 et 1 exclus (une constante du module)
 * @returns un entier d'au moins 1 ; en moyenne 1 / p
 * Complexité : O(1), un tirage.
 */
function tirerAttente(alea: Alea, p: number): number {
  const u = 1 - alea.reel();
  return Math.floor(Math.log(u) / Math.log(1 - p)) + 1;
}

/**
 * Tire la sorte d'une minuterie selon PARTS_SORTES. Complexité : O(1), un tirage.
 */
function tirerSorte(alea: Alea): SorteMinuterie {
  return alea.choisirPondere(SORTES_MINUTERIE, PARTS_SORTES);
}

/**
 * Tire la durée d'une minuterie de cette sorte, en tours, dans DUREES.
 * Complexité : O(1), un tirage (même pour la remise à zéro, de durée fixe :
 * l'ordre des tirages ne dépend pas de la sorte).
 */
function tirerDuree(alea: Alea, sorte: SorteMinuterie): number {
  return alea.entier(DUREES[sorte].min, DUREES[sorte].max);
}

// =============================================================================
// Les minuteries de départ
// =============================================================================

/**
 * Crée les minuteries en cours au tour 0, d'identifiants 0 à volume - 1.
 *
 * Une minuterie en cours au tour 0 a déjà commencé : on tire sa durée, puis le
 * temps qu'il lui reste, entre 1 tour et toute sa durée. Les tirages, dans cet
 * ordre : sorte, durée, échéance, joueur. Les cinq premières sont ensuite
 * imposées pour poser les cas limites (voir l'en-tête), sans changer l'ordre
 * des tirages.
 *
 * @param volume le nombre de minuteries, au moins NOMBRE_CAS_LIMITES (vérifié)
 * @param comptes le nombre de comptes, au moins 1 : le joueur est l'un d'eux
 * Complexité : O(volume).
 */
function creerDepart(alea: Alea, volume: number, comptes: number): MinuterieDepart[] {
  const departs: MinuterieDepart[] = [];
  for (let id = 0; id < volume; id++) {
    const sorte = tirerSorte(alea);
    const echeance = alea.entier(1, tirerDuree(alea, sorte));
    departs.push({ id, joueur: alea.entier(0, comptes - 1), sorte, echeance });
  }
  imposer(departs, ID_MEME_ECHEANCE_A, "recharge", TOUR_MEME_ECHEANCE);
  imposer(departs, ID_MEME_ECHEANCE_B, "recharge", TOUR_MEME_ECHEANCE);
  imposer(departs, ID_AU_DELA_DE_LA_ROUE, "remise-a-zero", DUREES["remise-a-zero"].max);
  imposer(departs, ID_REPORT_DANS_LE_VIDE, "recharge", TOUR_DECLENCHEMENT_AVANT_REPORT);
  imposer(departs, ID_ANNULE_PUIS_REARME, "effet", DUREES.effet.max);
  return departs;
}

/**
 * Impose la sorte et l'échéance d'une minuterie de départ (cas limite). Les
 * valeurs imposées restent dans la fourchette de la sorte. Complexité : O(1).
 */
function imposer(
  departs: MinuterieDepart[],
  id: number,
  sorte: SorteMinuterie,
  echeance: number,
): void {
  const m = departs[id] as MinuterieDepart;
  m.sorte = sorte;
  m.echeance = echeance;
}

// =============================================================================
// Les histoires
// =============================================================================

/** Une minuterie dont on écrit l'histoire : armée au tour `arme`, échéance `echeance`. */
interface Suivie {
  id: number;
  joueur: number;
  sorte: SorteMinuterie;
  /** Tour de l'armement ou du dernier report ; -1 pour une minuterie de départ. */
  arme: number;
  echeance: number;
}

/** Ce que partagent toutes les histoires pendant la génération. */
interface Atelier {
  alea: Alea;
  comptes: number;
  /** Prochain identifiant libre pour une minuterie neuve. */
  prochainId: number;
  /** Les événements, rangés par tour : parTour[t] dans l'ordre de création. */
  parTour: EvenementMinuterie[][];
  /** Les minuteries neuves dont l'histoire reste à écrire, dans l'ordre de création. */
  aSuivre: Suivie[];
}

/**
 * Écrit un événement dans le casier de son tour.
 *
 * Pourquoi un casier par tour : à la fin, il suffit de mettre les casiers bout
 * à bout pour avoir les événements triés par tour, puis par ordre de création,
 * sans trier (O(n) au lieu de O(n log n)).
 *
 * Complexité : O(1).
 */
function ecrire(
  atelier: Atelier,
  tour: number,
  action: EvenementMinuterie["action"],
  m: Suivie,
  echeance: number | null,
): void {
  (atelier.parTour[tour] as EvenementMinuterie[]).push({
    tour,
    action,
    id: m.id,
    joueur: m.joueur,
    echeance,
  });
}

/**
 * Arme une minuterie neuve au tour donné : nouvel identifiant, joueur et sorte
 * tirés, échéance au bout d'une durée entière de sa sorte. Elle remplace une
 * minuterie déclenchée sans réarmement, ou annulée, pour que le nombre de
 * minuteries en cours reste proche du volume. Son histoire s'écrira plus tard,
 * dans l'ordre de création.
 *
 * Complexité : O(1), trois tirages (sorte, joueur, durée).
 */
function armerNeuve(atelier: Atelier, tour: number): void {
  const { alea } = atelier;
  const sorte = tirerSorte(alea);
  const joueur = alea.entier(0, atelier.comptes - 1);
  const m: Suivie = { id: atelier.prochainId++, joueur, sorte, arme: tour, echeance: 0 };
  m.echeance = tour + tirerDuree(alea, sorte);
  ecrire(atelier, tour, "armer", m, m.echeance);
  atelier.aSuivre.push(m);
}

/**
 * Ce qui suit le déclenchement de la minuterie à son échéance e : au tour
 * e + 1, elle est réarmée (60 %, même identifiant, durée de sa sorte) ou
 * remplacée par une minuterie neuve. Pas au tour e : le contrat interdit
 * d'armer une minuterie encore en cours, et dans un tour les événements passent
 * avant le déclenchement.
 *
 * @param m la minuterie, qui doit se déclencher avant le dernier tour rejoué
 * @returns true si elle est réarmée (son histoire continue), false sinon
 * Complexité : O(1).
 */
function apresDeclenchement(atelier: Atelier, m: Suivie): boolean {
  const tour = m.echeance + 1;
  if (!atelier.alea.chance(CHANCE_REARMEMENT)) {
    armerNeuve(atelier, tour);
    return false;
  }
  m.arme = tour;
  m.echeance = tour + tirerDuree(atelier.alea, m.sorte);
  ecrire(atelier, tour, "armer", m, m.echeance);
  return true;
}

/**
 * Écrit l'histoire d'une minuterie jusqu'au dernier tour rejoué.
 *
 * À chaque étape, la minuterie est en cours depuis le tour `arme` avec
 * l'échéance `echeance`. On tire le tour de son prochain report et celui de sa
 * prochaine annulation (tirerAttente) :
 * - si le premier des deux tombe au plus tard à l'échéance, et dans les tours
 *   rejoués, on l'écrit : une annulation finit l'histoire (une neuve la
 *   remplace au même tour) ; un report donne une nouvelle échéance et on
 *   recommence depuis ce tour (une chance par tour ne dépend pas du passé, on
 *   peut donc retirer les deux attentes) ;
 * - sinon elle se déclenche à son échéance ; si ce qui suit tombe encore dans
 *   les tours rejoués, on le tire (apresDeclenchement).
 * À égalité, l'annulation passe : la minuterie disparaît, il n'y a plus rien à reporter.
 *
 * Complexité : O(nombre d'événements de la minuterie), deux tirages par étape.
 */
function suivre(atelier: Atelier, m: Suivie): void {
  const { alea } = atelier;
  for (;;) {
    const report = m.arme + tirerAttente(alea, CHANCE_REPORT_PAR_TOUR);
    const annulation = m.arme + tirerAttente(alea, CHANCE_ANNULATION_PAR_TOUR);
    const prochain = Math.min(report, annulation);
    if (prochain <= m.echeance && prochain < NOMBRE_TOURS) {
      if (annulation <= report) {
        ecrire(atelier, annulation, "annuler", m, null);
        armerNeuve(atelier, annulation);
        return;
      }
      m.arme = report;
      m.echeance = report + alea.entier(1, REPORT_MAX);
      ecrire(atelier, report, "reporter", m, m.echeance);
      continue;
    }
    // Déclenchée au-delà des tours rejoués, ou au dernier : la suite n'est pas rejouée.
    if (m.echeance + 1 >= NOMBRE_TOURS) return;
    if (!apresDeclenchement(atelier, m)) return;
  }
}

/**
 * Écrit à la main l'histoire des cinq minuteries des cas limites (voir
 * l'en-tête), puis laisse le hasard reprendre là où c'est sans danger.
 *
 * Complexité : O(1) plus leurs histoires ordinaires.
 */
function poserCasLimites(atelier: Atelier, departs: readonly MinuterieDepart[]): void {
  const suivie = (id: number): Suivie => ({ ...(departs[id] as MinuterieDepart), arme: -1 });

  // 0 et 1 : rien avant le tour 20, où elles se déclenchent ensemble ; ensuite, le hasard.
  for (const id of [ID_MEME_ECHEANCE_A, ID_MEME_ECHEANCE_B]) {
    const m = suivie(id);
    if (apresDeclenchement(atelier, m)) suivre(atelier, m);
  }

  // 2 : échéance à 24 heures, rien pendant les 400 tours.

  // 3 : déclenchée au tour 30, remplacée par une neuve au tour 31, reportée au tour 40.
  const declenchee = suivie(ID_REPORT_DANS_LE_VIDE);
  armerNeuve(atelier, TOUR_DECLENCHEMENT_AVANT_REPORT + 1);
  const echeanceDansLeVide = TOUR_REPORT_DANS_LE_VIDE + atelier.alea.entier(1, REPORT_MAX);
  ecrire(atelier, TOUR_REPORT_DANS_LE_VIDE, "reporter", declenchee, echeanceDansLeVide);

  // 4 : annulée au tour 50, réarmée au tour 60 pour une durée d'effet ; ensuite, le hasard.
  const annulee = suivie(ID_ANNULE_PUIS_REARME);
  ecrire(atelier, TOUR_ANNULATION, "annuler", annulee, null);
  annulee.arme = TOUR_REARMEMENT_APRES_ANNULATION;
  annulee.echeance = annulee.arme + tirerDuree(atelier.alea, annulee.sorte);
  ecrire(atelier, annulee.arme, "armer", annulee, annulee.echeance);
  suivre(atelier, annulee);
}

// =============================================================================
// L'entrée du module
// =============================================================================

/**
 * Vérifie qu'un champ des volumes est un entier d'au moins `min`.
 *
 * @throws TypeError si ce n'est pas un nombre ; RangeError s'il n'est pas
 * entier ou s'il est trop petit (NaN compris)
 */
function verifierEntier(valeur: unknown, nom: string, min: number): void {
  if (typeof valeur !== "number") throw new TypeError(`${PIECE} : ${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(`${PIECE} : ${nom} doit être un entier d'au moins ${min} (reçu ${valeur})`);
  }
}

/**
 * Vérifie les volumes reçus, avant tout tirage, dans l'ordre de Volumes : il
 * faut au moins un compte (chaque minuterie appartient à un joueur) et au moins
 * cinq minuteries (les cas limites).
 *
 * @throws TypeError si les volumes ne sont pas un objet ou si un champ n'est pas
 * un nombre ; RangeError si une valeur n'est pas permise
 */
function verifierVolumes(volumes: unknown): asserts volumes is Volumes {
  if (typeof volumes !== "object" || volumes === null) {
    throw new TypeError(`${PIECE} : les volumes doivent être un objet`);
  }
  const { comptes, minuteries } = volumes as Partial<Volumes>;
  verifierEntier(comptes, "le nombre de comptes", 1);
  verifierEntier(minuteries, "le nombre de minuteries", NOMBRE_CAS_LIMITES);
}

/**
 * Produit les minuteries de départ et leurs événements d'une échelle (contrat :
 * GenererBrique2).
 *
 * Les histoires s'écrivent dans un ordre fixe : les cas limites, puis les
 * autres minuteries de départ par identifiant croissant, puis les minuteries
 * neuves dans leur ordre de création (une neuve peut en créer d'autres : on
 * avance dans la liste jusqu'à son bout).
 *
 * @param alea le flux creerAlea(graine, "brique2") ; tous les tirages passent par lui
 * @param volumes les volumes de l'échelle (non modifiés)
 * @returns les minuteries de départ et les événements triés par tour, puis par création
 * @throws TypeError ou RangeError si les volumes sont mal formés
 * Complexité : O(minuteries + événements).
 */
export const genererBrique2: GenererBrique2 = (alea, volumes): DonneesBrique2 => {
  verifierVolumes(volumes);
  const minuteriesDepart = creerDepart(alea, volumes.minuteries, volumes.comptes);
  const atelier: Atelier = {
    alea,
    comptes: volumes.comptes,
    prochainId: volumes.minuteries,
    parTour: [],
    aSuivre: [],
  };
  for (let tour = 0; tour < NOMBRE_TOURS; tour++) atelier.parTour.push([]);

  poserCasLimites(atelier, minuteriesDepart);
  for (let id = NOMBRE_CAS_LIMITES; id < minuteriesDepart.length; id++) {
    suivre(atelier, { ...(minuteriesDepart[id] as MinuterieDepart), arme: -1 });
  }
  for (let i = 0; i < atelier.aSuivre.length; i++) {
    suivre(atelier, atelier.aSuivre[i] as Suivie);
  }

  const evenementsMinuterie: EvenementMinuterie[] = [];
  for (const casier of atelier.parTour) evenementsMinuterie.push(...casier);
  return { minuteriesDepart, evenementsMinuterie };
};

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique2.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && python3 - <<'EOF'
p="bench/generateur/brique2.ts"
s=open(p).read()
s=s.replace("  for (const casier of atelier.parTour) evenementsMinuterie.push(...casier);","  for (const casier of atelier.parTour) {\n    for (const evenement of casier) evenementsMinuterie.push(evenement);\n  }")
open(p,"w").write(s)
EOF
npm run format >/dev/null 2>&1; npm run lint 2>&1 | tail -20; npm run types 2>&1 | tail -20
```

Résultat :

```
> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 25 files in 10ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 2 files you've previously read: ../issue-7/bench/generateur/brique1.ts, ../issue-7/bench/generateur/brique2.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && git diff --stat; node --test --test-reporter=dot tests/generateur-brique1.test.ts tests/generateur-brique2.test.ts 2>&1 | tail -40
```

Résultat :

```
 bench/generateur/brique1.ts | 480 +++++++++++++++++++++++++++++++++++++++++++-
 bench/generateur/brique2.ts | 445 +++++++++++++++++++++++++++++++++++++++-
 2 files changed, 907 insertions(+), 18 deletions(-)
....................
....................
.......
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && sed -n 44,66p bench/generateur/brique1.ts; npm run verifier 2>&1 | grep -E "^# (tests|pass|fail)|brique1.ts|brique2.ts|all files|Error" 
```

Résultat :

```
 * fois sur vingt-neuf, comme dans le prototype : ce sont des pondérations.
 */
// biome-ignore format: une liste de syllabes se lit mieux en tableau, dix par ligne
const DEBUTS = [
  "dark", "shadow", "draco", "drako", "lune", "brume", "kro", "zel", "mira", "nox",
  "sky", "fire", "ice", "lord", "kill", "pro", "noob", "wolf", "loup", "ange",
  "demon", "neko", "kaze", "ryu", "gob", "orc", "elfe", "mage", "rogue", "tank",
  "heal", "pixel", "garou", "vamp", "zero", "alpha", "omega", "storm", "black", "red",
  "blue", "king", "queen", "sir", "dame", "petit", "grand", "super", "mega", "ultra",
];
// biome-ignore format: idem
const MILIEUX = [
  "", "", "", "a", "o", "i", "y", "ou", "ax", "ix",
  "or", "an", "el", "us", "ka", "ra", "ta", "mo", "ne", "li",
];
// biome-ignore format: idem
const FINS = [
  "fire", "feu", "slayer", "hunter", "killer", "master", "lord", "sama", "kun", "chan",
  "man", "boy", "girl", "star", "blade", "lame", "heart", "coeur", "soul", "ame",
  "fang", "croc", "wing", "aile", "bane", "x", "z", "", "",
];

/** Chance qu'un début ou une fin prenne une majuscule (prototype : une sur deux). */
  ✔ volumes absents : TypeError (0.400125ms)
  ✔ nombre de comptes négatif ou non entier : RangeError (0.110083ms)
  ✔ rythme des recherches négatif ou nul : RangeError (0.072208ms)
  ✔ volumes absents : TypeError (0.496292ms)
  ✔ nombre de minuteries ou de comptes négatif ou non entier : RangeError (0.140916ms)
  ✔ une erreur qui n'est pas une Error s'affiche aussi (0.072333ms)
  ✔ une erreur qui n'est pas une Error s'affiche aussi (0.076208ms)
ℹ   brique1.ts         |  98.53 |    93.51 |  100.00 | 188-191 323 455-456
ℹ   brique2.ts         | 100.00 |    97.67 |  100.00 | 
ℹ all files            |  98.90 |    96.40 |  100.00 |
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && npm run verifier > /tmp/v.txt 2>&1; echo "exit $?"; grep -E "^ℹ (tests|pass|fail|suites)" /tmp/v.txt; rm /tmp/v.txt
```

Résultat :

```
exit 0
ℹ tests 109
ℹ suites 30
ℹ pass 109
ℹ fail 0
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/i7"; R="<cours>/nuit-blanche-studio/.claude/worktrees/issue-7"; cat > "$S/stats2.ts" <<EOF
import { creerAlea } from "$R/bench/generateur/alea.ts";
import { genererBrique1 } from "$R/bench/generateur/brique1.ts";
import { genererBrique2 } from "$R/bench/generateur/brique2.ts";
import { VOLUMES, type Volumes } from "$R/src/contrat.ts";
const V = VOLUMES.petite as Volumes;
let t = performance.now(); const b1 = genererBrique1(creerAlea(2026, "brique1"), V); const t1 = performance.now() - t;
t = performance.now(); const d = genererBrique2(creerAlea(2026, "brique2"), V); const t2 = performance.now() - t;
const b1b = genererBrique1(creerAlea(2026, "brique1"), V); const d2 = genererBrique2(creerAlea(2026, "brique2"), V);
console.log("temps ms", t1.toFixed(0), t2.toFixed(0), "identiques", JSON.stringify(b1) === JSON.stringify(b1b), JSON.stringify(d) === JSON.stringify(d2));
// sortes de faute
const pseudos = b1.comptes.map(c => c.pseudo); const f: Record<string, number> = {};
for (const r of b1.recherches) { if (r.nature !== "faute") continue; const p = pseudos[r.compteVise!]; const s = r.saisie;
  let k = s.length < p.length ? "oubli" : s.length > p.length ? "ajout" : "?";
  if (k === "?") { const pl = [...p].map((c, i) => c !== s[i] ? i : -1).filter(i => i >= 0); k = pl.length === 2 ? "inversion" : p[pl[0]].toLowerCase() === s[pl[0]].toLowerCase() ? "majuscule" : "remplacement"; }
  f[k] = (f[k] ?? 0) + 1; }
console.log("fautes", f);
const sortes: Record<string, number> = {}; for (const m of d.minuteriesDepart) sortes[m.sorte] = (sortes[m.sorte] ?? 0) + 1;
console.log("sortes", Object.fromEntries(Object.entries(sortes).map(([k, v]) => [k, v + " (" + (100 * v / V.minuteries).toFixed(2) + " %)"])));
const act: Record<string, number> = {}; for (const e of d.evenementsMinuterie) act[e.action] = (act[e.action] ?? 0) + 1; console.log("événements", d.evenementsMinuterie.length, act);
// rejeu naïf
const enCours = new Map<number, number>(); for (const m of d.minuteriesDepart) enCours.set(m.id, m.echeance);
const sortie = new Map<number, [string, number]>(); let i = 0, mt = 0, rep = 0, ann = 0, decl = 0, rearm = 0, vide: number[] = [], debut = enCours.size, fin = 0, min = 1e9, max = 0;
for (let tour = 0; tour < 400; tour++) { mt += enCours.size;
  while (i < d.evenementsMinuterie.length && d.evenementsMinuterie[i].tour === tour) { const e = d.evenementsMinuterie[i++];
    if (e.action === "armer") { const s = sortie.get(e.id); if (s && s[0] === "d" && s[1] === tour - 1) rearm++; enCours.set(e.id, e.echeance!); }
    else if (e.action === "reporter") { if (enCours.has(e.id)) { rep++; enCours.set(e.id, e.echeance!); } else vide.push(e.id); }
    else { ann++; enCours.delete(e.id); sortie.set(e.id, ["a", tour]); } }
  let n = 0; for (const [id, ec] of enCours) if (ec <= tour) { enCours.delete(id); sortie.set(id, ["d", tour]); n++; }
  if (tour < 399) decl += n; min = Math.min(min, enCours.size); max = Math.max(max, enCours.size); fin = enCours.size; }
console.log({ tauxReport: rep / mt * 1000, tauxAnnul: ann / mt * 5000, rearm: rearm / decl, decl, rearm, vide, debut, fin, min, max });
console.log("cas limites", d.minuteriesDepart.slice(0, 5), d.evenementsMinuterie.filter(e => e.id <= 4));
EOF
cd "$R" && npx tsx "$S/stats2.ts"
```

Résultat :

```
temps ms 31 33 identiques true true
fautes {
  oubli: 12,
  ajout: 11,
  remplacement: 11,
  inversion: 11,
  majuscule: 11
}
sortes {
  recharge: '25009 (50.02 %)',
  'remise-a-zero': '87 (0.17 %)',
  effet: '16525 (33.05 %)',
  reapparition: '4207 (8.41 %)',
  recolte: '4172 (8.34 %)'
}
événements 63514 { reporter: 20013, annuler: 3904, armer: 39597 }
{
  tauxReport: 1.0023894154650175,
  tauxAnnul: 0.9777454222405126,
  rearm: 21408,
  decl: 35693,
  vide: [ 3 ],
  debut: 50000,
  fin: 49932,
  min: 49835,
  max: 50000
}
cas limites [
  { id: 0, joueur: 26890, sorte: 'recharge', echeance: 20 },
  { id: 1, joueur: 151, sorte: 'recharge', echeance: 20 },
  { id: 2, joueur: 14150, sorte: 'remise-a-zero', echeance: 1728000 },
  { id: 3, joueur: 29121, sorte: 'recharge', echeance: 30 },
  { id: 4, joueur: 35487, sorte: 'effet', echeance: 6000 }
] [
  { tour: 21, action: 'armer', id: 0, joueur: 26890, echeance: 490 },
  { tour: 21, action: 'armer', id: 1, joueur: 151, echeance: 261 },
  { tour: 40, action: 'reporter', id: 3, joueur: 29121, echeance: 633 },
  { tour: 50, action: 'annuler', id: 4, joueur: 35487, echeance: null },
  { tour: 60, action: 'armer', id: 4, joueur: 35487, echeance: 1758 },
  { tour: 262, action: 'armer', id: 1, joueur: 151, echeance: 384 },
  { tour: 385, action: 'armer', id: 1, joueur: 151, echeance: 500 }
]
```

### Outil : Bash

```bash
S="<tmp-session>/scratchpad/i7"; R="<cours>/nuit-blanche-studio/.claude/worktrees/issue-7"; cat > "$S/grande.ts" <<EOF
import { creerAlea } from "$R/bench/generateur/alea.ts";
import { genererBrique1 } from "$R/bench/generateur/brique1.ts";
import { genererBrique2 } from "$R/bench/generateur/brique2.ts";
import { VOLUMES, type Volumes } from "$R/src/contrat.ts";
const V = { ...(VOLUMES.petite as Volumes), comptes: 5_000_000, minuteries: 5_000_000 };
let t = performance.now(); const b1 = genererBrique1(creerAlea(2026, "brique1"), V); console.log("b1", (performance.now() - t).toFixed(0), "ms", b1.comptes.length, "décorés", (b1.comptes.filter(c => /[0-9_]/.test(c.pseudo)).length / 5e6).toFixed(3));
t = performance.now(); const b2 = genererBrique2(creerAlea(2026, "brique2"), V); console.log("b2", (performance.now() - t).toFixed(0), "ms", b2.evenementsMinuterie.length);
EOF
cd "$R" && node --max-old-space-size=8000 --import tsx "$S/grande.ts"
```

Résultat :

```
b1 7445 ms 5000000 décorés 0.995
b2 1702 ms 6359581
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-7" && git add bench/generateur/brique1.ts bench/generateur/brique2.ts && git status --short && git commit -q -F - <<'EOF'
feat(generateur): comptes, recherches, minuteries et événements

Closes #7

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/7-generateur-comptes-minuteries 2>&1 | tail -3; git log --oneline -3
```

Résultat :

```
M  bench/generateur/brique1.ts
M  bench/generateur/brique2.ts
To https://github.com/RaptorZ99/nuit-blanche-studio.git
   1b8d771..e8b7ee1  feat/7-generateur-comptes-minuteries -> feat/7-generateur-comptes-minuteries
branch 'feat/7-generateur-comptes-minuteries' set up to track 'origin/feat/7-generateur-comptes-minuteries'.
e8b7ee1 feat(generateur): comptes, recherches, minuteries et événements
1b8d771 test(generateur): comptes, recherches, minuteries et événements
7199291 feat(commande): commande unique npm run tout et scripts
```

### Réponse de l'agent (15:11:58 UTC)

Les deux générateurs sont écrits, commités et poussés. `npm run verifier` passe (lint, types, 109 tests sur 109, couverture à 98,9 % des lignes). Je n'ai modifié aucun test et aucune tolérance n'a dû être forcée. Un point est à faire trancher par l'équipe : il passe à la petite échelle mais casserait à la grande (point 4).

## 1. Branche et fichiers
- `e8b7ee1 feat(generateur): comptes, recherches, minuteries et événements` (avec `Closes #7` en pied de message), qui vient après `1b8d771 test(generateur): …`.
- Fichiers touchés, et rien d'autre :
  - `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique1.ts`
  - `<cours>/nuit-blanche-studio/.claude/worktrees/issue-7/bench/generateur/brique2.ts`
- Le commit ne porte que la ligne `Co-Authored-By`, sans ligne `Claude-Session`. C'est la règle de `CLAUDE.md` et des règles communes.

## 2. Mesures (graine 2026, petite échelle)
- **Reproductibilité** : deux appels donnent exactement le même JSON, pour la brique 1 comme pour la brique 2.
- **Temps** : 31 ms pour la brique 1, 33 ms pour la brique 2. J'ai aussi essayé cent fois les volumes (5 millions de comptes et de minuteries) : 7,4 s et 1,7 s, sans erreur.

**Brique 1**
- Décorations : 66,5 % de pseudos décorés, 33,5 % nus.
  - 45,4 % finissent par un nombre ;
  - 13,2 % par un tiret bas et un nombre ;
  - 7,9 % en `xX_…_Xx`.
- Natures des saisies : 56 avec faute, 16 exactes, 8 introuvables. Ces nombres sont calculés à partir des volumes, et l'ordre est mélangé avec l'aléa.
- Sortes de faute : 12 oublis, 11 ajouts, 11 remplacements, 11 inversions, 11 majuscules. Les sortes tournent à tour de rôle, donc les parts sont égales à une saisie près.

**Brique 2**
- Sortes : 50,02 % de recharges, 33,05 % d'effets, 8,41 % de réapparitions, 8,34 % de récoltes, 0,17 % de remises à zéro (87 minuteries).
- 63 514 événements : 39 597 armements, 20 013 reports, 3 904 annulations.
- Taux mesurés en rejouant les événements :

| Taux | Mesuré | Visé |
| --- | --- | --- |
| Report | 1,002 pour 1 000 | 1 pour 1 000 |
| Annulation | 0,978 pour 5 000 | 1 pour 5 000 |
| Réarmement | 59,98 % (21 408 sur 35 693) | 60 % |

- Minuteries en cours : 50 000 au départ, 49 932 à la fin. Le nombre reste entre 49 835 et 50 000 sur tout le rejeu.
- Un seul report tombe « dans le vide » : celui de la minuterie 3, comme voulu.

**Où sont les cas limites**
- Brique 1 :
  - comptes 0 et 1, « Brumelame » et « Brumelane », la paire à une lettre près ;
  - la saisie d'une seule lettre est la première recherche introuvable : « r », au tour 60.
- Brique 2 :
  - minuteries 0 et 1 : même échéance, le tour 20 ;
  - minuterie 2 : remise à zéro à 1 728 000 tours, au-delà de la roue ;
  - minuterie 3 : déclenchée au tour 30, remplacée par une neuve au tour 31, reportée au tour 40 ;
  - minuterie 4 : annulée au tour 50, réarmée avec le même identifiant au tour 60.

  Leur histoire est écrite à la main, pour qu'aucun tirage ne les défasse. Ensuite le hasard reprend la main.

## 3. Ce que fait chaque fonction
**Brique 1**
- `fabriquerPseudo` : colle un début, un milieu et une fin, puis ajoute une décoration. O(1).
- `pseudoAcceptable` : vérifie la forme du contrat et l'unicité, casse ignorée. L'ensemble des pseudos en minuscules sert seulement de registre des pseudos déjà pris, ce n'est pas un index de recherche (c'est dit en commentaire).
- `tirerPseudoNeuf` : tire jusqu'à 1 000 candidats ; au-delà, une erreur claire.
- `creerComptes` : place la paire, puis tire les autres pseudos. O(n).
- `appliquerFaute` : applique l'une des cinq fautes.
  - Un remplacement prend toujours une autre lettre, casse ignorée.
  - Une inversion de deux caractères égaux est refusée, et on retente.
  - Une majuscule ne change que des lettres.
- `saisieExacte`, `saisieAvecFaute`, `saisieIntrouvable`, `saisieUneLettre` : fabriquent chaque nature de saisie.
  - Une saisie avec faute n'est le pseudo d'aucun autre compte, casse ignorée.
  - Une saisie introuvable est un pseudo plausible que personne ne porte.
- `naturesMelangees`, `creerRecherches` : comptent les parts, mélangent l'ordre, puis remplissent les tours.
- `verifierVolumes` : refuse les volumes mal formés.
  - Il faut au moins 2 comptes, pour poser la paire.
  - Le rythme doit être fait d'entiers d'au moins 1.

**Brique 2**
- `tirerAttente` : tire la loi géométrique, `floor(log(u) / log(1 − p)) + 1` avec `u = 1 − reel()`, qui n'est jamais nul. Un seul tirage au lieu d'un par tour. Elle est expliquée en commentaire.
- `creerDepart` : tire la sorte, la durée, l'échéance (entre 1 et la durée) et le joueur. Les cinq minuteries des cas limites sont imposées ensuite.
- `suivre` : écrit l'histoire d'une minuterie.
  - Elle tire le prochain report et la prochaine annulation.
  - Le premier des deux est écrit s'il tombe au plus tard à l'échéance et dans les 400 tours.
  - Une annulation est remplacée par une neuve au même tour.
  - Sinon la minuterie se déclenche, puis `apresDeclenchement` la réarme (60 %) ou la remplace par une neuve, au tour suivant.
- `armerNeuve` : arme une minuterie neuve et l'ajoute à la liste des histoires à écrire, dans l'ordre de création.
- `ecrire` : range chaque événement dans le casier de son tour. Mettre les casiers bout à bout donne directement le tri par tour puis par création, en O(n) sans trier.
- `poserCasLimites` : écrit à la main l'histoire des minuteries 0 à 4.
- `verifierVolumes` : demande au moins 1 compte et au moins 5 minuteries (pour les cas limites).

## 4. Mes choix et mes doutes
- **À faire décider par l'équipe : la part des pseudos décorés.** Avec les syllabes du prototype et l'unicité sans tenir compte de la casse, il n'existe qu'environ 25 000 pseudos nus différents. À la petite échelle, les nus saturent : on mesure 66,5 % de décorés, juste sous la borne de 70 % du test. Le prototype, lui, comparait les pseudos casse comprise. À la grande échelle, on monte à 99,5 % de décorés, et le test casserait s'il y tournait. Je n'ai rien tordu. Les pistes possibles : plus de syllabes, ou une tolérance qui dépend de l'échelle.
- **Remise à zéro** : je lui ai donné une durée fixe de 24 h (« quotidienne »). Au départ, son échéance est tirée entre 1 et 1 728 000.
- **« Quelques » remises à zéro** : j'ai pris 10 sur 6 000, soit environ 0,17 %. C'est une constante commentée.
- **`Math.log`** : il sert dans la loi géométrique. Le résultat est toujours arrondi à un entier, mais un `Math.log` qui donnerait un résultat différent selon la machine pourrait, très rarement, décaler un tour. Le risque est minime avec le même moteur Node.

## 5. Ligne proposée pour `JOURNAL_IA.md`
> 2 déc., issue #7, agent de code. Demandé : les générateurs des briques 1 et 2. Gardé : les syllabes et les décorations du prototype, des parts de saisies exactes, une histoire par minuterie tirée par loi géométrique, des cas limites posés à la main (comptes 0 et 1, minuteries 0 à 4). Rejeté : simuler une file de minuteries dans le générateur. Erreur trouvée : avec l'unicité sans casse, les syllabes du prototype ne suffisent pas pour les pseudos nus (66,5 % de décorés à la petite échelle, 99,5 % à la grande).
