# Conversation IA - agent de code (Claude Opus 5.5)

- Agent : agent de code (Claude Opus 5.5)
- Effort : high
- Issue : #6 - Brique 4 : instance de référence, puis glouton par ratio
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:50:55 UTC)

Tu es l'**agent de code** de l'issue #6 (brique 4, préparer un transfert entre deux villes) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 8 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de code et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6` (chemin avec espaces : guillemets). Branche `feat/6-brique4-transfert`. `node_modules/` est déjà là.

**Auteur des commits** (le responsable de la brique 4) : ajoute à chaque `git commit` l'option `--author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>"`.

## Ta mission

`gh issue view 6 -R RaptorZ99/nuit-blanche-studio`, la partie brique 4 de `src/contrat.ts`, puis `tests/brique4.test.ts` : un autre agent l'a écrit et commité, il échoue parce que `src/brique4-transfert/index.ts` est vide. Tu ne modifies pas ce test.

Écris l'approche A de la fiche de cadrage (§4, brique 4) : **le glouton par ratio**, la valeur divisée par le poids.
- `src/brique4-transfert/glouton.ts` porte l'algorithme (une fonction du type `ChoisirObjets` du contrat, nommée d'après sa méthode) ; `src/brique4-transfert/index.ts` branche cette approche sous le nom que le contrat et le test attendent. Les approches B et C (programmation dynamique, backtracking) viendront dans d'autres fichiers du même dossier, à d'autres séances : ne les écris pas.
- Tri par ratio décroissant, ratios comparés sans division (produits en croix sur des entiers) ; à ratio égal, la plus grande valeur d'abord, puis le plus petit indice ; un seul passage : un objet qui rentre est pris, sinon il est laissé. Le coffre reçu n'est jamais modifié. Les indices rendus sont dans l'ordre que dit le contrat.
- Validation à la frontière, erreurs et messages exactement ceux du contrat. Là où le contrat ne tranche pas l'ordre de deux vérifications, vérifie d'abord la forme de tout le coffre, puis la ville, et dis-le en commentaire et dans ton rapport.
- Chaque fonction dit sa complexité (le tri en O(n log n), le passage en O(n)) et pourquoi le glouton peut se tromper (l'exemple de l'instance de référence : 410 pièces d'or au lieu de 550).

`npm run verifier` doit passer (lint, types, tests, couverture). Commit `feat(brique4): glouton par ratio` avec `Closes #6` en pied de message, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git status && git log --oneline -5 && gh issue view 6 -R RaptorZ99/nuit-blanche-studio && ls src/brique4-transfert && cat src/brique4-transfert/index.ts && cat package.json
```

Résultat :

```
On branch feat/6-brique4-transfert
Your branch is ahead of 'origin/feat/6-brique4-transfert' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
275b7cb Merge commit '5f1a713' into feat/6-brique4-transfert
495d31b test(brique4): instance de référence, cas limites et force brute
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
title:	Brique 4 : instance de référence, puis glouton par ratio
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
number:	6
--
## Contexte

Brique 4, « Préparer un transfert entre deux villes » (`FICHE_DE_CADRAGE.md` §4). Ticket du sprint 1 : « L'instance de référence de la brique 4 et son test », fini quand « le meilleur choix est vérifié par force brute ». J7 (critère 4 de ce soir) : « Le test de la brique 4 tourne sur votre instance de référence », et une approche branchée.

## Objectif

L'instance de référence et son test d'abord, puis l'approche A de la fiche : le glouton par ratio, la valeur divisée par le poids.

## Critères d'acceptation

- `tests/brique4.test.ts` porte l'instance de référence de la fiche : un coffre de 6 objets et deux transferts. Le premier a un inventaire de 10 kg (100 hg) où une épée légendaire lourde piège le glouton ; le second a une mule (4 500 hg) qui emporte tout le coffre. Deux objets ont le même ratio, un objet est plus lourd que l'inventaire de 10 kg, la valeur n'est jamais égale au poids.
- Pour chaque transfert, le choix du glouton et le meilleur choix sont calculés à la main, avec le calcul écrit en commentaire. Le meilleur choix est en plus vérifié dans le test par force brute sur les 64 combinaisons. Le relecteur recalcule sans regarder les résultats de l'auteur.
- Le test échoue tant que la brique est vide (preuve dans le commit `test:`).
- Cas limites testés : un coffre vide, une capacité nulle, un objet plus lourd que l'inventaire, un inventaire qui emporte tout, deux objets au même ratio (l'ordre du contrat départage), une ville inconnue, une capacité négative ou non entière.
- Un test de propriété à graine fixe sur de petits coffres : le glouton ne dépasse jamais la capacité ni la valeur de la force brute.
- L'approche A est dans `src/brique4-transfert/` et respecte `src/contrat.ts` sans le modifier. Les ratios se comparent sans division. Les poids restent en hectogrammes entiers.
- Chaque fonction dit sa complexité.

## Fichiers

`src/brique4-transfert/` et `tests/brique4.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Maxime Caville |
| A (approuve) | Louis Scarfone |
| C (consulté) | agent relect
[… 2315 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && grep -n "" src/contrat.ts | sed -n '1,400p' | grep -n -i -A0 "" | head -0; wc -l src/contrat.ts tests/brique4.test.ts; cat src/a-implementer.ts
```

Résultat :

```
head: illegal line count -- 0
     898 src/contrat.ts
     541 tests/brique4.test.ts
    1439 total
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

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && grep -n -i "brique 4\|transfert\|ChoisirObjets\|Objet\|coffre\|ville\|monture\|capacite" src/contrat.ts | head -80
```

Résultat :

```
19://   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
30:// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
52: * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53: * entre villes (brique 4).
59:  transferts: number;
71:  transferts: 5,
121:  /** Rythme des demandes de transfert (brique 4). */
122:  transferts: Rythme;
123:  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124:  objetsParCoffreMin: number;
125:  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
126:  objetsParCoffreMax: number;
143:    transferts: { nombre: 1, tousLesTours: 2 },
144:    objetsParCoffreMin: 10,
145:    objetsParCoffreMax: 50,
153:// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
154:// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
274: * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
318:// --- Brique 4 : les coffres et les demandes de transfert ---------------------
320:/** La rareté d'un objet. */
326:/** La monture du joueur, qui fixe la capacité de son inventaire. */
327:export type Monture = "sac" | "cheval" | "mule" | "boeuf";
329:/** Toutes les montures, de la plus petite à la plus grande. */
330:export const MONTURES: readonly Monture[] = ["sac", "cheval", "mule", "boeuf"];
333: * La capacité de l'inventaire selon la monture, en hectogrammes (1 hg = 100 g) :
337:export const CAPACITE_MONTURE: Readonly<Record<Monture, number>> = {
346: * Au-delà, la brique 4 refuse la demande : une table de programmation dynamique
349:export const CAPACITE_MAX = 15_500;
351:/** Un objet rangé dans un coffre de banque. */
352:export interface Objet {
360:   * La valeur de revente dans chaque ville, en pièces d'or entières d'au moins 0 :
361:   * le nom de la ville donne la valeur. Elle n'est jamais égale au poids.
366:/** Le coffre d'un joueur à la banque d'une ville. */
367:export interface Coffre {
372:  /** La ville de la banque (la ville A du transfert). */
373:  ville: string;
374:  /** Les objets rangés, peut-être aucun ; une proposition les désigne par leur indice ici. */
375:  objets: Objet[];
378:/** Une demande de transfert : un joueur part de la ville du coffre vers une autre. */
379:export interface DemandeTransfert {
384:  /** Identifiant du coffre de départ (dans le fichier des coffres). */
385:  coffre: number;
386:  /** La ville d'arrivée B, jamais celle du coffre. */
387:  villeArrivee: string;
388:  /** La monture du joueur. */
389:  monture: Monture;
390:  /** Capacité de l'inventaire en hectogrammes : CAPACITE_MONTURE[monture]. */
391:  capacite: number;
407:  coffres: Coffre[];
408:  demandesTransfert: DemandeTransfert[];
423:  coffres: "coffres.json",
424:  demandesTransfert: "demandes-transfert.json",
453:/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
483: * index peut s'y construire), et rend l'objet de recherche.
488: 
[… 1904 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/contrat.ts`

Résultat :

```
1	// Le contrat entre les briques (issue #2).
2	//
3	// Ce fichier dit ce que chaque pièce reçoit et rend : les données que le
4	// générateur écrit, la signature de chaque brique, celles du générateur, du
5	// harness et de la boucle des tours, et les constantes du cadrage. Il ne
6	// contient aucun algorithme : seulement des types et des constantes.
7	//
8	// Pourquoi un contrat écrit d'abord : huit personnes ou agents travaillent en
9	// même temps, chacun dans son dossier. Tant que chacun respecte ce fichier, les
10	// pièces s'assemblent sans que personne touche au code d'un autre. Le changer
11	// est une décision de l'équipe (propriétaire : Louis Scarfone, CONTRIBUTING.md).
12	//
13	// Règles communes à toutes les pièces
14	// -----------------------------------
15	// - « Entier » veut dire un nombre pour lequel Number.isSafeInteger rend vrai :
16	//   ni NaN, ni Infinity, ni 1.5, ni plus grand que 2^53 - 1.
17	// - Les indices et les tours se comptent à partir de 0.
18	// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
19	//   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
20	//   quand le type est bon mais la valeur n'est pas permise (non entière,
21	//   négative, trop grande, vide, hors de la carte, ou contraire à l'état, comme
22	//   armer une minuterie déjà en cours). Le message est en français et commence
23	//   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24	//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
25	//   pour les autres, seul le début est imposé.
26	// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
27	//   trouvée donne l'erreur.
28	// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
29	//   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
30	// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
31	
32	// =============================================================================
33	// Les constantes du cadrage
34	// =============================================================================
35	
36	/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
37	export const GRAINE = 2026;
38	
39	/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
40	export const NOMBRE_TOURS = 400;
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/contrat.ts`

Résultat :

```
318	// --- Brique 4 : les coffres et les demandes de transfert ---------------------
319	
320	/** La rareté d'un objet. */
321	export type Rarete = "commun" | "rare" | "epique" | "legendaire";
322	
323	/** Toutes les raretés, de la plus courante à la plus rare. */
324	export const RARETES: readonly Rarete[] = ["commun", "rare", "epique", "legendaire"];
325	
326	/** La monture du joueur, qui fixe la capacité de son inventaire. */
327	export type Monture = "sac" | "cheval" | "mule" | "boeuf";
328	
329	/** Toutes les montures, de la plus petite à la plus grande. */
330	export const MONTURES: readonly Monture[] = ["sac", "cheval", "mule", "boeuf"];
331	
332	/**
333	 * La capacité de l'inventaire selon la monture, en hectogrammes (1 hg = 100 g) :
334	 * 50 kg avec le sac seul, 200 kg avec un cheval, 450 kg avec une mule, 1 550 kg
335	 * avec un bœuf de trait.
336	 */
337	export const CAPACITE_MONTURE: Readonly<Record<Monture, number>> = {
338	  sac: 500,
339	  cheval: 2_000,
340	  mule: 4_500,
341	  boeuf: 15_500,
342	};
343	
344	/**
345	 * La plus grande capacité permise, en hectogrammes : celle du bœuf de trait.
346	 * Au-delà, la brique 4 refuse la demande : une table de programmation dynamique
347	 * de plusieurs milliards de cases ne doit pas pouvoir être demandée par erreur.
348	 */
349	export const CAPACITE_MAX = 15_500;
350	
351	/** Un objet rangé dans un coffre de banque. */
352	export interface Objet {
353	  /** Nom lisible (« Épée du Kraken ») ; la brique ne s'en sert pas. */
354	  nom: string;
355	  /** Poids en hectogrammes, entier d'au moins 1. */
356	  poids: number;
357	  /** Rareté ; la brique ne s'en sert pas, le générateur en tire la valeur. */
358	  rarete: Rarete;
359	  /**
360	   * La valeur de revente dans chaque ville, en pièces d'or entières d'au moins 0 :
361	   * le nom de la ville donne la valeur. Elle n'est jamais égale au poids.
362	   */
363	  valeurs: Record<string, number>;
364	}
365	
366	/** Le coffre d'un joueur à la banque d'une ville. */
367	export interface Coffre {
368	  /** Identifiant, entier d'au moins 0, unique. */
369	  id: number;
370	  /** Identifiant du compte du joueur. */
371	  joueur: number;
372	  /** La ville de la banque (la ville A du transfert). */
373	  ville: string;
374	  /** Les objets rangés, peut-être aucun ; une proposition les désigne par leur indice ici. */
375	  objets: Objet[];
376	}
377	
378	/** Une demande de transfert : un joueur part de la ville du coffre vers une autre. */
379	export interface DemandeTransfert {
380	  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
381	  tour: number;
382	  /** Identifiant du compte du joueur. */
383	  joueur: number;
384	  /** Identifiant du coffre de départ (dans le fichier des coffres). */
385	  coffre: number;
386	  /** La ville d'arrivée B, jamais celle du coffre. */
387	  villeArrivee: string;
388	  /** La monture du joueur. */
389	  monture: Monture;
390	  /** Capacité de l'inventaire en hectogrammes : CAPACITE_MONTURE[monture]. */
391	  cap
[… 560 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/contrat.ts`

Résultat :

```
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
638	 * - capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
639	 *   « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
640	 * - un objet sans valeur propre pour la ville d'arrivée (vérifier avec
641	 *   Object.hasOwn) : RangeError dont le message est exactement
642	 *   `Brique 4 : ville inconnue « ${villeArrivee} »` ;
643	 *   un coffre vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
644	 * - un objet mal formé (poids pas un entier d'au moins 1, valeur pas un entier
645	 *   d'au moins 0) : TypeError ou RangeError, message qui commence par
646	 *   « Brique 4 : l'objet d'indice <i> ».
647	 *
648	 * @param coffre le coffre du joueur dans la ville de départ
649	 * @param villeArrivee la ville où il revend
650	 * @param capacite la capacité de son inventaire, en hectogrammes
651	 */
652	export type ChoisirObjets = (
653	  coffre: Coffre,
654	  villeArrivee: string,
655	  capacite: number,
656	) => ChoixTransfert;
657	
658	// =============================================================================
659	// Les pièces communes
660	// =============================================================================
661	
662	// --- L'aléa à graine (bench/generateur/alea.ts, issue #2) --------------------
663	
664	/**
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

Résultat :

```
1	// Tests de la brique 4 : préparer un transfert entre deux villes (issue #6).
2	//
3	// Le problème : un joueur part de Brumeval vers Port-Salant. Dans son coffre
4	// de banque, il choisit les objets à emporter sans dépasser ce que porte sa
5	// monture (la capacité, en hectogrammes), pour que leur revente à Port-Salant
6	// rapporte le plus de pièces d'or. C'est le problème du sac à dos 0/1.
7	//
8	// Ce fichier contient, dans l'ordre :
9	// 1. l'instance de référence de la fiche de cadrage (§4, brique 4), avec les
10	//    résultats calculés à la main en commentaire ;
11	// 2. le meilleur choix vérifié par force brute (les 64 combinaisons) ;
12	// 3. les cas limites et les erreurs annoncées par le contrat (src/contrat.ts) ;
13	// 4. un test de propriété à graine fixe sur de petits coffres tirés au hasard.
14	//
15	// L'approche branchée est le glouton par ratio (approche A) : pour l'instance
16	// de référence, on attend donc le choix du glouton, pas le meilleur choix.
17	
18	import assert from "node:assert/strict";
19	import { describe, test } from "node:test";
20	import { creerAlea } from "../bench/generateur/alea.ts";
21	import { choisirObjets } from "../src/brique4-transfert/index.ts";
22	import {
23	  CAPACITE_MAX,
24	  CAPACITE_MONTURE,
25	  type ChoixTransfert,
26	  type Coffre,
27	  type Objet,
28	} from "../src/contrat.ts";
29	
30	// =============================================================================
31	// L'instance de référence
32	// =============================================================================
33	//
34	// Un coffre de 6 objets à la banque de Brumeval. Chaque objet a une valeur de
35	// revente dans deux villes ; seule compte celle de la ville d'arrivée,
36	// Port-Salant. Les deux transferts vont à Port-Salant.
37	//
38	// Les objets, avec leur valeur à Port-Salant (poids en hg, valeur en or) :
39	//
40	//   indice  objet                  poids  valeur  ratio valeur / poids
41	//   ------  ---------------------  -----  ------  --------------------
42	//     0     Épée du Kraken            60     300  300 / 60  = 5
43	//     1     Amulette de corail        10      70   70 / 10  = 7
44	//     2     Anneau d'argent           20     120  120 / 20  = 6
45	//     3     Grimoire des marées       30     180  180 / 30  = 6
46	//     4     Bouclier de la tour      120     480  480 / 120 = 4
47	//     5     Potion de brume            5      40   40 / 5   = 8
48	//                                    ---    ----
49	//                         total      245    1190
50	//
51	// Ce que l'instance contient, comme le demande la fiche :
52	// - l'épée légendaire lourde (60 hg) qui piège le glouton ;
53	// - deux objets au même ratio : l'anneau (2) et le grimoire (3), ratio 6 ;
54	// - un objet plus lourd que l'inventaire de 10 kg : le bouclier, 120 hg > 100 hg ;
55	// - aucune valeur égale au poids, ni à Port-Salant ni à Brumeval.
56	//
57	// L'ordre du glouton : du plus grand ratio au plus petit. À ratio égal, le
58	// co
[… 21356 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && cat biome.json && grep -n -i -B2 -A25 "brique 4" FICHE_DE_CADRAGE.md | sed -n '1,80p'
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
12-| Louis Scarfone | Brique 1, retrouver un joueur ; brique 2, les minuteries |
13-| Alexandre Duro | Brique 3, la poursuite des monstres |
14:| Maxime Caville | Brique 4, les transferts entre villes |
15-
16-## 2. Le sujet
17-
18-- Le sujet choisi : 1, le sujet libre.
19-- Le client : Nuit Blanche Studio, studio bordelais qui exploite Terres d'Estuaire, un jeu de rôle en ligne à monde unique (500 000 comptes, 50 000 joueurs connectés au pic).
20-- Sa question : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
21-- Ce que l'application vise à lui faire gagner : tenir les tours de 50 ms au pic d'aujourd'hui (50 000 joueurs), et lui dire, chiffre à l'appui, à partir de combien de joueurs il lui faudra un deuxième serveur avant l'extension Grande Marée.
22-
23-Notre cahier des charges est dans `CAHIER_DES_CHARGES.md`, à la racine du dépôt.
24-
25-## 3. Les données
26-
27-- D'où elles viennent : notre générateur, dans `bench/generer.ts`, écrit avec le prompt du sujet 1 (`PROMPT_GENERATEUR.md`) ; sa graine : 2026. Il produit les comptes et les recherches, les minuteries et leurs événements, la carte et les demandes de chemin, les coffres de banque et les demandes de transfert.
28-- Données ouvertes : aucune, tout est généré, carte comprise.
29-
30-| Échelle | Ce qu'elle représente | Les volumes |
31-| --- | --- | --- |
32-| Petite | le serveur de test du studio | 5 000 joueurs connectés, 50 000 comptes, carte de 128 x 128 cases |
33-| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 joueurs connectés, 500 000 comptes, carte de 512 x 512 cases |
34-| Grande | l'extension Grande Marée | 500 000 joueurs connectés, 5 000 000 de comptes, carte de 2 048 x 2 048 cases |
35-
36-Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic.
37-
38-## 4. Les quatre briques
39-
--
82-| Le ou la responsable | Alexandre Duro |
83-
84:### Brique 4 - Optimiser sous contrainte : préparer un transfert entre deux villes
85-
86-| | |
87-| --- | --- |
88-| Le besoin du client, en une phrase | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter sans dépasser ce que sa montu
[… 4426 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/valider.ts`

```
// Brique 4 : la vérification des entrées, commune à toutes les approches.
// Responsable : Maxime Caville.
//
// Pourquoi un fichier à part : le glouton (approche A), la programmation
// dynamique (B) et le backtracking (C) reçoivent les mêmes entrées et doivent
// lever les mêmes erreurs, celles de ChoisirObjets dans src/contrat.ts. On les
// écrit une seule fois ici, et chaque approche l'appelle avant de calculer.

import { CAPACITE_MAX, type Coffre } from "../contrat.ts";

/**
 * Vérifie les trois arguments de la brique 4 et lève l'erreur du contrat à la
 * première faute trouvée. Ne rend rien : si elle revient, tout est bon.
 *
 * Pourquoi elle existe : la brique est appelée avec des données lues dans un
 * JSON, qu'un testeur peut avoir abîmées. On vérifie tout ici, à la frontière,
 * une seule fois par appel, pour que la boucle de l'algorithme n'ait plus
 * aucun test à faire.
 *
 * L'ordre des vérifications (le contrat : « la première faute trouvée donne
 * l'erreur ») :
 * 1. le coffre est un objet avec un tableau `objets` (TypeError) ;
 * 2. la ville d'arrivée est une chaîne (TypeError) ;
 * 3. la capacité est un nombre (TypeError), puis un entier de 0 à CAPACITE_MAX
 *    (RangeError) ;
 * 4. la forme de chaque objet : un objet dont `valeurs` est un objet
 *    (TypeError). Le contrat ne dit pas où placer cette vérification ; on la
 *    fait avant la ville, sur tout le coffre, parce qu'on ne peut pas chercher
 *    la ville dans des `valeurs` qui n'existent pas ;
 * 5. chaque objet a une valeur propre pour la ville d'arrivée (RangeError
 *    « ville inconnue ») ; un coffre vide n'a aucun objet pour le dire ;
 * 6. chaque objet a un poids entier d'au moins 1 et une valeur entière d'au
 *    moins 0 (TypeError si ce n'est pas un nombre, RangeError sinon).
 * Les étapes 4, 5 et 6 parcourent chacune tout le coffre : ainsi une ville
 * inconnue sur l'objet 3 passe avant un poids faux sur l'objet 0, comme
 * l'ordre du contrat le demande.
 *
 * @param coffre le coffre reçu, de type inconnu tant qu'il n'est pas vérifié
 * @param villeArrivee la ville d'arrivée reçue
 * @param capacite la capacité reçue, en hectogrammes
 * Complexité : O(n) pour n objets (trois passages sur le coffre).
 */
export function validerDemande(coffre: Coffre, villeArrivee: string, capacite: number): void {
  // 1. Le coffre : un objet (pas null) avec un tableau `objets`.
  if (typeof coffre !== "object" || coffre === null || !Array.isArray(coffre.objets)) {
    throw new TypeError("Brique 4 : le coffre est mal formé");
  }
  // 2. La ville d'arrivée.
  if (typeof villeArrivee !== "string") {
    throw new TypeError("Brique 4 : la ville d'arrivée doit être une chaîne");
  }
  // 3. La capacité : d'abord le type, puis la valeur.
  if (typeof capacite !== "number") {
    throw new TypeError("Brique 4 : la capacité doit être un nombre");
  }
  if (!Number.isSafeInteger(capacite) || capacite < 0 || capacite > CAPACITE_MAX) {
    throw new RangeError(`Brique 4 : la capacité doit être un entier de 0 à ${CAPACITE_MAX} hg`);
  }

  const objets = coffre.objets;

  // 4. La forme de chaque objet, sur tout le coffre.
  for (let i = 0; i < objets.length; i++) {
    const objet = objets[i];
    if (typeof objet !== "object" || objet === null) {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} n'est pas un objet`);
    }
    if (typeof objet.valeurs !== "object" || objet.valeurs === null) {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} n'a pas de valeurs`);
    }
  }

  // 5. La ville : chaque objet doit avoir sa propre valeur pour elle.
  // Object.hasOwn et pas `in` : « toString » existe sur tout objet par héritage.
  for (let i = 0; i < objets.length; i++) {
    if (!Object.hasOwn((objets[i] as Coffre["objets"][number]).valeurs, villeArrivee)) {
      throw new RangeError(`Brique 4 : ville inconnue « ${villeArrivee} »`);
    }
  }

  // 6. Le poids et la valeur de chaque objet.
  for (let i = 0; i < objets.length; i++) {
    const objet = objets[i] as Coffre["objets"][number];
    const poids = objet.poids;
    const valeur = objet.valeurs[villeArrivee];
    if (typeof poids !== "number") {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} a un poids qui n'est pas un nombre`);
    }
    if (!Number.isSafeInteger(poids) || poids < 1) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit peser un nombre entier d'hectogrammes, au moins 1`,
      );
    }
    if (typeof valeur !== "number") {
      throw new TypeError(`Brique 4 : l'objet d'indice ${i} a une valeur qui n'est pas un nombre`);
    }
    if (!Number.isSafeInteger(valeur) || valeur < 0) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit valoir un nombre entier de pièces d'or, au moins 0`,
      );
    }
  }
}

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/valider.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert" && sed -i '' 's/Coffre\["objets"\]\[number\]/Objet/g; s/import { CAPACITE_MAX, type Coffre } from/import { CAPACITE_MAX, type Coffre, type Objet } from/' valider.ts && grep -n "Objet\b" valider.ts
```

Résultat :

```
9:import { CAPACITE_MAX, type Coffre, type Objet } from "../contrat.ts";
76:    if (!Object.hasOwn((objets[i] as Objet).valeurs, villeArrivee)) {
83:    const objet = objets[i] as Objet;
[This command modified 1 file you've previously read: ../issue-6/src/brique4-transfert/valider.ts. Call Read before editing.]
```

### Réponse de l'agent (14:52:23 UTC)

Now the glouton.

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/glouton.ts`

```
// Brique 4, approche A : le glouton par ratio (FICHE_DE_CADRAGE.md §4).
// Responsable : Maxime Caville.
//
// L'idée : on range les objets du plus rentable au moins rentable, la
// rentabilité étant la valeur divisée par le poids (des pièces d'or par
// hectogramme), puis on les prend dans cet ordre tant qu'il reste de la place.
//
// Pourquoi il peut se tromper : il ne revient jamais sur un choix. Dans
// l'instance de référence (tests/brique4.test.ts, inventaire de 100 hg), il
// prend d'abord les quatre petits objets au meilleur ratio (65 hg, 410 or) ;
// il ne reste que 35 hg et l'épée (60 hg, 300 or) ne rentre plus. Le meilleur
// choix laissait l'anneau et la potion pour garder l'épée : 550 or. Le glouton
// n'en a que 410, soit 74,5 %. C'est le piège que prédit la fiche de cadrage.

import type { ChoisirObjets, ChoixTransfert, Coffre, Objet } from "../contrat.ts";
import { validerDemande } from "./valider.ts";

/** Un objet du coffre tel que le glouton le range : son indice, son poids, sa valeur. */
interface Candidat {
  indice: number;
  poids: number;
  valeur: number;
}

/**
 * Compare deux candidats pour le tri du glouton : rend un nombre négatif si `a`
 * doit passer avant `b`, positif sinon.
 *
 * L'ordre : le plus grand ratio valeur / poids d'abord ; à ratio égal, la plus
 * grande valeur ; à valeur égale encore, le plus petit indice (le contrat).
 *
 * Pourquoi sans division : 120 / 20 et 180 / 30 valent 6 tous les deux, mais
 * d'autres ratios égaux, divisés en nombres à virgule, peuvent différer d'un
 * arrondi et casser l'égalité. On compare donc les produits en croix, qui
 * restent des entiers : va / pa > vb / pb revient à va × pb > vb × pa, puisque
 * les poids sont positifs. Limite : ces produits sont exacts tant qu'ils ne
 * dépassent pas 2^53 (environ 9 × 10^15), très loin des valeurs du jeu.
 *
 * @param a le premier candidat
 * @param b le second candidat
 * @returns négatif si `a` passe d'abord, positif si c'est `b` (jamais 0 : deux
 *   candidats ont toujours des indices différents)
 * Complexité : O(1).
 */
function comparerParRatio(a: Candidat, b: Candidat): number {
  const produitA = a.valeur * b.poids;
  const produitB = b.valeur * a.poids;
  if (produitA !== produitB) return produitA > produitB ? -1 : 1;
  if (a.valeur !== b.valeur) return a.valeur > b.valeur ? -1 : 1;
  return a.indice - b.indice;
}

/**
 * Range les objets du coffre dans l'ordre du glouton, sans toucher au coffre.
 *
 * Pourquoi une copie : le contrat interdit de modifier ce qu'on reçoit ; on
 * trie donc un nouveau tableau de candidats, et on y lit une fois pour toutes
 * la valeur dans la ville d'arrivée.
 *
 * @param objets les objets du coffre, déjà vérifiés
 * @param villeArrivee la ville dont on lit la valeur
 * @returns les candidats, du plus rentable au moins rentable
 * Complexité : O(n log n) pour n objets (le tri).
 */
function rangerParRatio(objets: Objet[], villeArrivee: string): Candidat[] {
  const candidats: Candidat[] = [];
  for (let i = 0; i < objets.length; i++) {
    const objet = objets[i] as Objet;
    candidats.push({ indice: i, poids: objet.poids, valeur: objet.valeurs[villeArrivee] as number });
  }
  candidats.sort(comparerParRatio);
  return candidats;
}

/**
 * Approche A de la brique 4 : choisit les objets à emporter par le glouton
 * par ratio. Respecte ChoisirObjets du contrat (src/contrat.ts).
 *
 * Comment : on vérifie les entrées, on range les objets par ratio décroissant,
 * puis un seul passage : un objet qui rentre dans la place restante est pris,
 * sinon il est laissé et on passe au suivant (un plus léger peut encore
 * rentrer). On ne revient jamais sur un objet pris : c'est ce qui rend le
 * glouton rapide, et ce qui le fait se tromper (voir l'épée, en tête du
 * fichier).
 *
 * Cas limites : un coffre vide ou une capacité nulle donnent un choix vide
 * (tout objet pèse au moins 1 hg) ; un objet plus lourd que l'inventaire n'est
 * jamais pris ; un objet qui pèse exactement la place restante est pris.
 *
 * @param coffre le coffre du joueur dans la ville de départ
 * @param villeArrivee la ville où il revend
 * @param capacite la capacité de son inventaire, en hectogrammes
 * @returns les indices pris en ordre croissant, leur poids total et leur valeur totale
 * Complexité : O(n log n) pour n objets : le tri domine ; la vérification, le
 * passage et la remise en ordre des indices sont en O(n).
 */
export const choisirParGlouton: ChoisirObjets = (
  coffre: Coffre,
  villeArrivee: string,
  capacite: number,
): ChoixTransfert => {
  validerDemande(coffre, villeArrivee, capacite);

  const candidats = rangerParRatio(coffre.objets, villeArrivee);

  // Le passage, en O(n) : on note chaque objet pris par son indice.
  const pris: boolean[] = new Array(coffre.objets.length).fill(false);
  let placeRestante = capacite;
  let valeurTotale = 0;
  for (const candidat of candidats) {
    if (candidat.poids <= placeRestante) {
      pris[candidat.indice] = true;
      placeRestante -= candidat.poids;
      valeurTotale += candidat.valeur;
    }
  }

  // Les indices en ordre croissant, comme le veut le contrat : on relit le
  // tableau `pris` dans l'ordre, en O(n), au lieu de trier à nouveau.
  const indices: number[] = [];
  for (let i = 0; i < pris.length; i++) {
    if (pris[i]) indices.push(i);
  }

  return { indices, poidsTotal: capacite - placeRestante, valeurTotale };
};

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/glouton.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/index.ts`

```
// Brique 4 : préparer un transfert entre deux villes. Responsable : Maxime Caville.
//
// Ce fichier branche l'approche que le reste du serveur appelle. Aujourd'hui :
// l'approche A, le glouton par ratio (glouton.ts). Les approches B
// (programmation dynamique) et C (backtracking) viendront dans d'autres
// fichiers de ce dossier ; pour en changer, il suffit de changer la ligne
// ci-dessous. Ce qu'elle reçoit et rend est fixé par ChoisirObjets dans
// src/contrat.ts.

import type { ChoisirObjets } from "../contrat.ts";
import { choisirParGlouton } from "./glouton.ts";

/**
 * La brique 4 : choisit les objets du coffre à emporter sans dépasser la
 * capacité de l'inventaire. Voir ChoisirObjets dans le contrat.
 * Complexité : celle de l'approche branchée, O(n log n) pour le glouton.
 */
export const choisirObjets: ChoisirObjets = choisirParGlouton;

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/index.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && npx biome check --write src/brique4-transfert && npm run verifier 2>&1 | tail -60
```

Résultat :

```
Checked 3 files in 51ms. Fixed 1 file.
  ✔ un objet mal formé : l'erreur nomme son indice (0.192583ms)
  ✔ les arguments se vérifient dans l'ordre : la première faute donne l'erreur (0.077209ms)
✔ les erreurs du contrat (1.151792ms)
▶ la propriété, sur de petits coffres tirés à graine fixe
  ✔ la brique ne dépasse jamais la capacité ni la valeur de la force brute (39.72975ms)
✔ la propriété, sur de petits coffres tirés à graine fixe (39.787958ms)
▶ la détection elle-même
  ✔ trouve un tirage aléatoire et donne sa ligne (1.636583ms)
  ✔ trouve Math random par crochets et par déstructuration (0.09275ms)
  ✔ trouve chaque aléa de crypto (0.079917ms)
  ✔ trouve chaque lecture d'horloge (0.20975ms)
  ✔ ne se déclenche pas sur un texte sain (0.072291ms)
  ✔ inspecte les extensions .ts, .mts, .js et .mjs (0.27925ms)
  ✔ un dossier absent donne une liste vide (0.061417ms)
  ✔ ce fichier est sain (0.358625ms)
✔ la détection elle-même (3.588875ms)
▶ le dépôt
  ✔ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (2.461542ms)
  ✔ aucune lecture d'horloge dans les briques ni dans le générateur (0.786834ms)
  ✔ chaque fichier .ts de src/ et bench/ se charge, pour la couverture (9.679167ms)
✔ le dépôt (13.041125ms)
ℹ tests 60
ℹ suites 14
ℹ pass 60
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 142.237625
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
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   glouton.ts         | 100.00 |    94.44 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   valider.ts         |  96.12 |    93.75 |  100.00 | 66-67 69-70
ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  serveur             |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ ---------------------------------------------------------------------
ℹ all files            |  99.74 |    97.06 |  100.00
[… 226 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && cat > <tmp-session>/scratchpad/essai4.ts <<EOF
import { choisirObjets } from "$PWD/src/brique4-transfert/index.ts";
const t = (f: () => unknown) => { try { console.log(JSON.stringify(f())); } catch (e) { console.log((e as Error).name, (e as Error).message); } };
t(() => choisirObjets({ objets: [null] } as never, "B", 10));
t(() => choisirObjets({ objets: [, ] } as never, "B", 10));
t(() => choisirObjets({ objets: [{ poids: 4 }] } as never, "B", 10));
t(() => choisirObjets({ objets: [{ poids: 0, valeurs: { B: 1 } }, { poids: 1, valeurs: { A: 1 } }] } as never, "B", 10));
t(() => choisirObjets([] as never, "B", 10));
t(() => choisirObjets({ objets: [{ poids: 3, valeurs: { B: 2 } }, { poids: 2, valeurs: { B: 1 } }, { poids: 15500, valeurs: { B: 9007199254740991 } }] } as never, "B", 15500));
EOF
node <tmp-session>/scratchpad/essai4.ts
```

Résultat :

```
TypeError Brique 4 : l'objet d'indice 0 n'est pas un objet
TypeError Brique 4 : l'objet d'indice 0 n'est pas un objet
TypeError Brique 4 : l'objet d'indice 0 n'a pas de valeurs
RangeError Brique 4 : ville inconnue « B »
TypeError Brique 4 : le coffre est mal formé
{"indices":[2],"poidsTotal":15500,"valeurTotale":9007199254740991}
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git status --short && git add src/brique4-transfert && git commit -q --author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>" -F - <<'EOF'
feat(brique4): glouton par ratio

Approche A de la brique 4 : tri par ratio valeur / poids décroissant
(produits en croix, sans division), à ratio égal la plus grande valeur
puis le plus petit indice, puis un seul passage. Vérification des
entrées commune aux approches dans valider.ts.

Closes #6

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push -u origin feat/6-brique4-transfert 2>&1 | tail -3 && git log --oneline -4
```

Résultat :

```
 M src/brique4-transfert/index.ts
?? src/brique4-transfert/glouton.ts
?? src/brique4-transfert/valider.ts
To https://github.com/RaptorZ99/nuit-blanche-studio.git
   495d31b..9fa074f  feat/6-brique4-transfert -> feat/6-brique4-transfert
branch 'feat/6-brique4-transfert' set up to track 'origin/feat/6-brique4-transfert'.
9fa074f feat(brique4): glouton par ratio
275b7cb Merge commit '5f1a713' into feat/6-brique4-transfert
495d31b test(brique4): instance de référence, cas limites et force brute
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

### Réponse de l'agent (14:53:26 UTC)

Le glouton par ratio est écrit, commité et poussé sur `feat/6-brique4-transfert`. `npm run verifier` passe (lint, types, 60 tests sur 60) et je n'ai pas touché au test.

## 1. Commits et fichiers

```
9fa074f feat(brique4): glouton par ratio            (auteur Maxime Caville, pied « Closes #6 »)
275b7cb Merge commit '5f1a713' into feat/6-brique4-transfert
495d31b test(brique4): instance de référence, cas limites et force brute
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

Fichiers touchés, tous dans `src/brique4-transfert/` :
- `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/glouton.ts` (nouveau)
- `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/valider.ts` (nouveau)
- `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/index.ts` (modifié)

## 2. Les tests

- **Commande :** `npm run verifier`.
- **Tests :** 60 passent, 0 échec.
- **Couverture d'ensemble :** 99,74 % des lignes, 97,06 % des branches, 100 % des fonctions.
- **Par fichier :** `glouton.ts` a 100 % des lignes et 94 % des branches, `valider.ts` 96 % des lignes. Les lignes 66 à 70 de `valider.ts` ne sont pas couvertes : ce sont les contrôles « l'objet n'est pas un objet » et « l'objet n'a pas de valeurs », que le test ne vise pas. Je les ai vérifiées à la main par un essai jetable hors du dépôt, et elles lèvent la bonne erreur.

## 3. Les fonctions

- **`choisirParGlouton`** (`glouton.ts`, du type `ChoisirObjets`) : elle vérifie les entrées, range les objets par ratio décroissant, puis fait un seul passage. Un objet qui rentre dans la place restante est pris, sinon il est laissé.
  - Pour rendre les indices en ordre croissant, elle relit un tableau de booléens en O(n), sans second tri.
  - Complexité : O(n log n), le tri domine.
  - Cas limites : un coffre vide ou une capacité nulle donnent un choix vide. Un objet plus lourd que l'inventaire n'est jamais pris. Un objet qui pèse exactement la place restante est pris.
  - Le commentaire en tête du fichier explique le piège : 410 pièces d'or au lieu de 550, soit 74,5 %.
- **`rangerParRatio`** : elle copie les objets dans un nouveau tableau (indice, poids, valeur dans la ville d'arrivée) et le trie. Le coffre reçu n'est jamais modifié. Complexité : O(n log n).
- **`comparerParRatio`** : elle compare `va × pb` et `vb × pa`, des produits d'entiers, sans division. À ratio égal, la plus grande valeur passe d'abord, puis le plus petit indice. Elle ne rend jamais 0, donc l'ordre est total. Complexité : O(1).
- **`validerDemande`** (`valider.ts`) : elle lève les erreurs du contrat dans l'ordre, avec les messages exacts. Complexité : O(n), en trois passages sur le coffre.
- **`index.ts`** : il branche `choisirObjets = choisirParGlouton`.

## 4. Choix au-delà de la consigne et doutes

- **Un fichier `valider.ts` à part.** Les approches B et C devront lever les mêmes erreurs. Les mettre dans un fichier commun leur évite de recopier la validation. Ce fichier reste dans le dossier de la brique.
- **L'ordre des vérifications.**
  1. Le coffre, puis la ville (son type), puis la capacité : c'est l'ordre du contrat.
  2. Ensuite la forme de chaque objet, sur tout le coffre : l'objet existe et ses `valeurs` sont un objet. Le contrat ne dit rien de ce cas. Je le place avant la ville, comme vous l'avez demandé, car on ne peut pas chercher une ville dans des `valeurs` absentes. C'est écrit en commentaire.
  3. Puis la ville inconnue, sur tout le coffre.
  4. Enfin le poids et la valeur.

  Chaque étape parcourt tout le coffre. Ainsi, une ville inconnue sur l'objet 1 passe avant un poids faux sur l'objet 0, comme le dit « Erreurs, dans cet ordre » du contrat. Je l'ai vérifié par un essai.
- **Messages que le contrat n'impose pas.** Pour un objet mal formé, le contrat ne fixe que le début, « Brique 4 : l'objet d'indice i ». J'ai choisi la fin : « n'est pas un objet », « n'a pas de valeurs », « a un poids qui n'est pas un nombre », « doit peser un nombre entier d'hectogrammes, au moins 1 », et les mêmes pour la valeur.
- **Une limite à signaler, sans la trancher.** Les produits en croix et la valeur totale restent exacts tant qu'ils ne dépassent pas 2^53. Le contrat accepte des valeurs jusqu'à 2^53 − 1, donc un testeur peut fausser l'ordre de deux objets presque à égalité de ratio. La capacité, elle, n'est jamais dépassée. Le seuil est écrit dans le commentaire de `comparerParRatio`. Plafonner les valeurs dans le contrat serait une décision de l'équipe.

## 5. Proposition de ligne pour `JOURNAL_IA.md`

> 2 décembre 2026, brique 4 (issue #6), agent de code Opus 5.5 : demandé le glouton par ratio (approche A) branché sous `choisirObjets`. Gardé : un tri par produits en croix sur des entiers (à ratio égal, la plus grande valeur puis le plus petit indice), un seul passage, et une validation commune aux approches dans `valider.ts`. Rejeté : diviser les ratios en nombres à virgule (deux ratios égaux pourraient différer d'un arrondi) et retrier les indices pris (on relit un tableau de booléens en O(n)). Erreur trouvée : aucune dans le test. Une limite est signalée : produits exacts seulement jusqu'à 2^53.

## Message reçu (15:14:28 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #15 (brique 4) demande des changements : le contrat a maintenant deux plafonds et l'agent de tests a ajouté les tests correspondants (`git pull` dans ton worktree : commit `fe9e426`, et la fusion du contrat corrigé). Quatre tests sont rouges, à toi de les faire passer sans les modifier. Vise 4 minutes.

1. **Les plafonds** : relis la partie brique 4 de `src/contrat.ts` (la liste des erreurs est numérotée de 1 à 7 ; `POIDS_MAX_OBJET` et `VALEUR_MAX_OBJET` sont au point 7). Ajoute dans `src/brique4-transfert/valider.ts` la vérification des deux plafonds, avec les constantes importées du contrat et les messages du contrat. Seule la valeur dans la ville d'arrivée est vérifiée, comme pour le reste.
2. **Le commentaire de `comparerParRatio`** (`glouton.ts`) parle encore d'une limite à 2^53 « très loin des valeurs du jeu » : dis à la place que les plafonds du contrat garantissent que les produits en croix (au plus 10^12) et les sommes restent des entiers exacts, et que la validation les a vérifiés avant le calcul.
3. Le contrat a retiré l'option TypeScript `noUncheckedIndexedAccess` : si tu avais écrit des conversions `as` ou des gardes `=== undefined` seulement pour elle dans `src/brique4-transfert/`, retire-les (garde celles qui protègent vraiment quelque chose).

`npm run verifier` doit passer. Commit `fix(brique4): plafonds de poids et de valeur du contrat`, même auteur qu'avant (`--author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>"`), même ligne `Co-Authored-By`, puis push. Rends-moi le `git log --oneline -3`, la sortie verte et la couverture de `src/brique4-transfert/`.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git pull 2>&1 | tail -3 && git log --oneline -5 && grep -n "POIDS_MAX_OBJET\|VALEUR_MAX_OBJET" -A4 src/contrat.ts | head -40 && sed -n '/Brique 4 : préparer un transfert/,/export type ChoisirObjets/p' src/contrat.ts && grep -n noUnchecked tsconfig.json
```

Résultat :

```
From https://github.com/RaptorZ99/nuit-blanche-studio
   acaa147..2a24d64  main       -> origin/main
Already up to date.
fe9e426 test(brique4): plafonds, ordre des vérifications, objets mal formés
6fe3f20 Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/6-brique4-transfert
b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
357: * Pourquoi un plafond, avec VALEUR_MAX_OBJET : le glouton compare deux ratios
358- * par un produit en croix (valeur de a x poids de b), et la programmation
359- * dynamique additionne des valeurs. Avec ces deux bornes, tout produit en croix
360- * vaut au plus 10^12 et toute somme d'un coffre au plus 2^32 objets x 10^6 :
361- * tout reste un entier exact, sous 2^53. Sans elles, des valeurs proches du plus
--
366:export const POIDS_MAX_OBJET = 1_000_000;
367-
368:/** La plus grande valeur permise pour un objet, en pièces d'or (voir POIDS_MAX_OBJET). */
369:export const VALEUR_MAX_OBJET = 1_000_000;
370-
371-/** Un objet rangé dans un coffre de banque. */
372-export interface Objet {
373-  /** Nom lisible (« Épée du Kraken ») ; la brique ne s'en sert pas. */
--
375:  /** Poids en hectogrammes, entier de 1 à POIDS_MAX_OBJET. */
376-  poids: number;
377-  /** Rareté ; la brique ne s'en sert pas, le générateur en tire la valeur. */
378-  rarete: Rarete;
379-  /**
--
381:   * VALEUR_MAX_OBJET : le nom de la ville donne la valeur. Elle n'est jamais
382-   * égale au poids.
383-   */
384-  valeurs: Record<string, number>;
385-}
--
687: * 7. un poids qui n'est pas un entier de 1 à POIDS_MAX_OBJET, ou une valeur
688: *    dans la ville d'arrivée qui n'est pas un entier de 0 à VALEUR_MAX_OBJET
689- *    (les autres villes ne sont pas lues) : TypeError si ce n'est pas un nombre,
690- *    RangeError sinon, message qui commence par « Brique 4 : l'objet d'indice <i> ».
691- *
692- * @param coffre le coffre du joueur dans la ville de départ
// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------

/** Le choix d'objets d'un transfert. */
export interface ChoixTransfert {
  /** Indices des objets choisis dans `coffre.objets`, en ordre croissant, sans doublon. */
  indices: number[];
  /** Somme de leurs poids, en hectogrammes ; jamais plus que la capacité. */
  poidsTotal: number;
  /** Somme de leurs valeurs dans la ville d'arrivée, en pièces d'or. */
  valeurTotale: number;
}

/**
 * La brique 4 : choisit les objets du coffre à emporter vers la ville
 * d'arrivée sans dépasser la capacité, pour la plus grande valeur de revente.
 *
 * - Un coffre vide ou une capacité nulle : aucun objet, poids 0, valeur 0.
 * - Le glouton, à ratio valeur / poids égal, prend d'abord l'objet de plus
 *   grande valeur, puis celui de plus petit indice.
 * - Seuls le poids et la valeur dans la ville d'arrivée comptent : le nom et
 *   la rareté ne sont 
[… 1628 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git status -sb | head -3 && git log --oneline --graph -8 && grep -n " as \|undefined" src/brique4-transfert/*.ts
```

Résultat :

```
## feat/6-brique4-transfert...origin/feat/6-brique4-transfert
* fe9e426 test(brique4): plafonds, ordre des vérifications, objets mal formés
*   6fe3f20 Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/6-brique4-transfert
|\  
| * b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
| * da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
| * 41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
| * 71d7947 docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés
| * 7199291 feat(commande): commande unique npm run tout et scripts
| * f029449 feat(generateur): choix pondéré et entrée du générateur
src/brique4-transfert/glouton.ts:68:    const objet = objets[i] as Objet;
src/brique4-transfert/glouton.ts:72:      valeur: objet.valeurs[villeArrivee] as number,
src/brique4-transfert/valider.ts:76:    if (!Object.hasOwn((objets[i] as Objet).valeurs, villeArrivee)) {
src/brique4-transfert/valider.ts:83:    const objet = objets[i] as Objet;
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert" && sed -i '' 's/const objet = objets\[i\] as Objet;/const objet = objets[i];/; s/valeur: objet.valeurs\[villeArrivee\] as number,/valeur: objet.valeurs[villeArrivee],/' glouton.ts && sed -i '' 's/(objets\[i\] as Objet).valeurs/objets[i].valeurs/; s/const objet = objets\[i\] as Objet;/const objet = objets[i];/' valider.ts && grep -n "Objet\b" glouton.ts valider.ts
```

Résultat :

```
valider.ts:9:import { CAPACITE_MAX, type Coffre, type Objet } from "../contrat.ts";
glouton.ts:15:import type { ChoisirObjets, ChoixTransfert, Coffre, Objet } from "../contrat.ts";
glouton.ts:65:function rangerParRatio(objets: Objet[], villeArrivee: string): Candidat[] {
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert/valider.ts`

Résultat :

```
1	// Brique 4 : la vérification des entrées, commune à toutes les approches.
2	// Responsable : Maxime Caville.
3	//
4	// Pourquoi un fichier à part : le glouton (approche A), la programmation
5	// dynamique (B) et le backtracking (C) reçoivent les mêmes entrées et doivent
6	// lever les mêmes erreurs, celles de ChoisirObjets dans src/contrat.ts. On les
7	// écrit une seule fois ici, et chaque approche l'appelle avant de calculer.
8	
9	import { CAPACITE_MAX, type Coffre, type Objet } from "../contrat.ts";
10	
11	/**
12	 * Vérifie les trois arguments de la brique 4 et lève l'erreur du contrat à la
13	 * première faute trouvée. Ne rend rien : si elle revient, tout est bon.
14	 *
15	 * Pourquoi elle existe : la brique est appelée avec des données lues dans un
16	 * JSON, qu'un testeur peut avoir abîmées. On vérifie tout ici, à la frontière,
17	 * une seule fois par appel, pour que la boucle de l'algorithme n'ait plus
18	 * aucun test à faire.
19	 *
20	 * L'ordre des vérifications (le contrat : « la première faute trouvée donne
21	 * l'erreur ») :
22	 * 1. le coffre est un objet avec un tableau `objets` (TypeError) ;
23	 * 2. la ville d'arrivée est une chaîne (TypeError) ;
24	 * 3. la capacité est un nombre (TypeError), puis un entier de 0 à CAPACITE_MAX
25	 *    (RangeError) ;
26	 * 4. la forme de chaque objet : un objet dont `valeurs` est un objet
27	 *    (TypeError). Le contrat ne dit pas où placer cette vérification ; on la
28	 *    fait avant la ville, sur tout le coffre, parce qu'on ne peut pas chercher
29	 *    la ville dans des `valeurs` qui n'existent pas ;
30	 * 5. chaque objet a une valeur propre pour la ville d'arrivée (RangeError
31	 *    « ville inconnue ») ; un coffre vide n'a aucun objet pour le dire ;
32	 * 6. chaque objet a un poids entier d'au moins 1 et une valeur entière d'au
33	 *    moins 0 (TypeError si ce n'est pas un nombre, RangeError sinon).
34	 * Les étapes 4, 5 et 6 parcourent chacune tout le coffre : ainsi une ville
35	 * inconnue sur l'objet 3 passe avant un poids faux sur l'objet 0, comme
36	 * l'ordre du contrat le demande.
37	 *
38	 * @param coffre le coffre reçu, de type inconnu tant qu'il n'est pas vérifié
39	 * @param villeArrivee la ville d'arrivée reçue
40	 * @param capacite la capacité reçue, en hectogrammes
41	 * Complexité : O(n) pour n objets (trois passages sur le coffre).
42	 */
43	export function validerDemande(coffre: Coffre, villeArrivee: string, capacite: number): void {
44	  // 1. Le coffre : un objet (pas null) avec un tableau `objets`.
45	  if (typeof coffre !== "object" || coffre === null || !Array.isArray(coffre.objets)) {
46	    throw new TypeError("Brique 4 : le coffre est mal formé");
47	  }
48	  // 2. La ville d'arrivée.
49	  if (typeof villeArrivee !== "string") {
50	    throw new TypeError("Brique 4 : la ville d'arrivée doit être une chaîne");
51	  }
52	  // 3. La capacité : d'abord le type, puis la valeur.
53	  if (typeof capacite !== "number") {
54	    throw new TypeError("Brique 4 : la 
[… 2072 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git show fe9e426 --stat && grep -n "MAX_OBJET\|plafond" tests/brique4.test.ts
```

Résultat :

```
commit fe9e42647467915953a86f2803645e09c6cc4eb5
Author: Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>
Date:   Wed Dec 2 16:13:02 2026 +0100

    test(brique4): plafonds, ordre des vérifications, objets mal formés
    
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

 tests/brique4.test.ts | 197 ++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 197 insertions(+)
28:  POIDS_MAX_OBJET,
29:  VALEUR_MAX_OBJET,
384:  test("un inventaire qui emporte tout, jusqu'au plafond du contrat (15 500 hg)", () => {
465:  test("une capacité négative, non entière ou au-delà du plafond : RangeError", () => {
546:// Les plafonds du contrat, la forme des objets et l'ordre des vérifications
568:describe("les plafonds de poids et de valeur", () => {
569:  // Pourquoi ces plafonds existent : un nombre JavaScript ne représente
575:  // POIDS_MAX_OBJET (10^6) et une valeur d'au plus VALEUR_MAX_OBJET (10^6),
578:  test("un objet au plafond exact est accepté", () => {
579:    // L'objet 0 pèse POIDS_MAX_OBJET (10^6 hg) : il ne rentre pas dans 15 500 hg.
580:    // L'objet 1 vaut VALEUR_MAX_OBJET (10^6 or) pour 3 hg : il est pris.
581:    const coffre = coffreDe([objet(POIDS_MAX_OBJET, 7), objet(3, VALEUR_MAX_OBJET)]);
585:      valeurTotale: VALEUR_MAX_OBJET,
589:  test("un poids d'une unité au-dessus du plafond : RangeError", () => {
590:    const coffre = coffreDe([objet(5, 9), objet(POIDS_MAX_OBJET + 1, 7)]);
594:  test("une valeur d'une unité au-dessus du plafond : RangeError", () => {
595:    const coffre = coffreDe([objet(5, 9), objet(3, VALEUR_MAX_OBJET + 1)]);
599:  test("une valeur au-dessus du plafond est refusée même avec une capacité nulle", () => {
602:      () => choisirObjets(coffreDe([objet(5, VALEUR_MAX_OBJET + 1)]), ARRIVEE, 0),
612:      valeurs: { [DEPART]: VALEUR_MAX_OBJET + 1, [ARRIVEE]: 9 },
628:    // Avec les plafonds, l'entrée est refusée : la valeur de l'objet 0 dépasse
629:    // VALEUR_MAX_OBJET, c'est la première faute trouvée (point 7 du contrat).
634:  test("près des plafonds, les produits en croix restent exacts et l'ordre est juste", () => {
```

### Réponse de l'agent (15:14:54 UTC)

Messages: start with the index prefix (contract imposes only the beginning). I'll embed the cap in the message.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/brique4-transfert" && python3 - <<'EOF'
p='valider.ts'
s=open(p,encoding='utf-8').read()
s=s.replace('import { CAPACITE_MAX, type Coffre, type Objet } from "../contrat.ts";',
 'import { CAPACITE_MAX, type Coffre, POIDS_MAX_OBJET, VALEUR_MAX_OBJET } from "../contrat.ts";')
s=s.replace(""" * 6. chaque objet a un poids entier d'au moins 1 et une valeur entière d'au
 *    moins 0 (TypeError si ce n'est pas un nombre, RangeError sinon).""",
""" * 6. chaque objet a un poids entier de 1 à POIDS_MAX_OBJET et une valeur
 *    entière de 0 à VALEUR_MAX_OBJET dans la ville d'arrivée, la seule lue
 *    (TypeError si ce n'est pas un nombre, RangeError sinon). Ces plafonds
 *    garantissent que les produits en croix du glouton (au plus 10^12) et les
 *    sommes restent des entiers exacts, sous 2^53.""")
s=s.replace("""    if (!Number.isSafeInteger(poids) || poids < 1) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit peser un nombre entier d'hectogrammes, au moins 1`,
      );""","""    if (!Number.isSafeInteger(poids) || poids < 1 || poids > POIDS_MAX_OBJET) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit peser un entier de 1 à ${POIDS_MAX_OBJET} hg`,
      );""")
s=s.replace("""    if (!Number.isSafeInteger(valeur) || valeur < 0) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit valoir un nombre entier de pièces d'or, au moins 0`,
      );""","""    if (!Number.isSafeInteger(valeur) || valeur < 0 || valeur > VALEUR_MAX_OBJET) {
      throw new RangeError(
        `Brique 4 : l'objet d'indice ${i} doit valoir un entier de 0 à ${VALEUR_MAX_OBJET} pièces d'or`,
      );""")
s=s.replace("  // 6. Le poids et la valeur de chaque objet.","  // 6. Le poids et la valeur de chaque objet, plafonds compris.")
open(p,'w',encoding='utf-8').write(s)
p='glouton.ts'
s=open(p,encoding='utf-8').read()
old=""" * les poids sont positifs. Limite : ces produits sont exacts tant qu'ils ne
 * dépassent pas 2^53 (environ 9 × 10^15), très loin des valeurs du jeu."""
assert old in s
s=s.replace(old,""" * les poids sont positifs. Les plafonds du contrat (POIDS_MAX_OBJET et
 * VALEUR_MAX_OBJET, 10^6 chacun) garantissent que ces produits (au plus 10^12)
 * et les sommes restent des entiers exacts, sous 2^53 ; validerDemande les a
 * vérifiés avant tout calcul.""")
open(p,'w',encoding='utf-8').write(s)
EOF
grep -n "POIDS_MAX\|VALEUR_MAX" valider.ts glouton.ts; cd ../.. && npx biome check --write src/brique4-transfert && npm run verifier 2>&1 | grep -E "✖|ℹ (tests|pass|fail)|brique4-transfert|glouton|index.ts  |valider|all files|error" 
```

Résultat :

```
glouton.ts:36: * les poids sont positifs. Les plafonds du contrat (POIDS_MAX_OBJET et
glouton.ts:37: * VALEUR_MAX_OBJET, 10^6 chacun) garantissent que ces produits (au plus 10^12)
valider.ts:9:import { CAPACITE_MAX, type Coffre, POIDS_MAX_OBJET, VALEUR_MAX_OBJET } from "../contrat.ts";
valider.ts:32: * 6. chaque objet a un poids entier de 1 à POIDS_MAX_OBJET et une valeur
valider.ts:33: *    entière de 0 à VALEUR_MAX_OBJET dans la ville d'arrivée, la seule lue
valider.ts:92:    if (!Number.isSafeInteger(poids) || poids < 1 || poids > POIDS_MAX_OBJET) {
valider.ts:94:        `Brique 4 : l'objet d'indice ${i} doit peser un entier de 1 à ${POIDS_MAX_OBJET} hg`,
valider.ts:100:    if (!Number.isSafeInteger(valeur) || valeur < 0 || valeur > VALEUR_MAX_OBJET) {
valider.ts:102:        `Brique 4 : l'objet d'indice ${i} doit valoir un entier de 0 à ${VALEUR_MAX_OBJET} pièces d'or`,
Checked 3 files in 3ms. No fixes applied.
  ✔ le glouton à 100 hg n'atteint que 74,5 % du meilleur choix : l'épée le piège (0.05825ms)
  ✔ premier transfert (10 kg) : la brique rend le choix du glouton (0.211375ms)
ℹ tests 108
ℹ pass 108
ℹ fail 0
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   glouton.ts         | 100.00 |    94.44 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   valider.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ all files            |  98.94 |    97.86 |  100.00 |
[This command modified 1 file you've previously read: src/brique4-transfert/valider.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git status --short && git add src/brique4-transfert && git commit -q --author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>" -F - <<'EOF'
fix(brique4): plafonds de poids et de valeur du contrat

Poids de 1 à POIDS_MAX_OBJET et valeur dans la ville d'arrivée de 0 à
VALEUR_MAX_OBJET, vérifiés à la frontière (point 7 du contrat). Les
conversions écrites pour noUncheckedIndexedAccess sont retirées.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push 2>&1 | tail -1 && git log --oneline -3
```

Résultat :

```
 M src/brique4-transfert/glouton.ts
 M src/brique4-transfert/valider.ts
   fe9e426..1eb0636  feat/6-brique4-transfert -> feat/6-brique4-transfert
1eb0636 fix(brique4): plafonds de poids et de valeur du contrat
fe9e426 test(brique4): plafonds, ordre des vérifications, objets mal formés
6fe3f20 Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/6-brique4-transfert
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git merge-base --is-ancestor 9fa074f HEAD && echo inclus
```

Résultat :

```
inclus
```

### Réponse de l'agent (15:15:25 UTC)

Les quatre tests rouges passent maintenant, sans que j'aie modifié le test. `npm run verifier` passe en entier, et le correctif est commité et poussé sur `feat/6-brique4-transfert`.

## `git log --oneline -3`

```
1eb0636 fix(brique4): plafonds de poids et de valeur du contrat
fe9e426 test(brique4): plafonds, ordre des vérifications, objets mal formés
6fe3f20 Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/6-brique4-transfert
```

Le commit est signé Maxime Caville et finit par la même ligne `Co-Authored-By` qu'avant. Mon premier commit, `9fa074f feat(brique4): glouton par ratio`, est toujours dans l'historique de la branche.

## La sortie verte

`npm run verifier` passe : lint, types, puis les tests (108 sur 108, aucun échec).

Couverture de `src/brique4-transfert/` :

| fichier | lignes | branches | fonctions |
| --- | --- | --- | --- |
| `glouton.ts` | 100 % | 94,44 % | 100 % |
| `index.ts` | 100 % | 100 % | 100 % |
| `valider.ts` | 100 % | 100 % | 100 % |

Sur tout le dépôt : 98,94 % des lignes, 97,86 % des branches, 100 % des fonctions.

## Ce qui a changé

1. **Les plafonds** (`valider.ts`) : `POIDS_MAX_OBJET` et `VALEUR_MAX_OBJET` sont importés du contrat. Le poids doit être un entier de 1 à 1 000 000, sinon `RangeError` « Brique 4 : l'objet d'indice i doit peser un entier de 1 à 1000000 hg ». La valeur dans la ville d'arrivée doit être un entier de 0 à 1 000 000, sinon « … doit valoir un entier de 0 à 1000000 pièces d'or ». Les autres villes ne sont pas lues. Les deux contrôles se font avant tout calcul, donc aussi avec une capacité nulle.
   - Le contrat n'impose que le début du message ; j'ai choisi la fin.
   - J'ai aussi mis à jour le commentaire de `validerDemande` (étape 6), qui annonce maintenant les plafonds.
2. **Le commentaire de `comparerParRatio`** (`glouton.ts`) : la phrase sur la limite à 2^53 a disparu. Il dit maintenant que les plafonds du contrat (10^6 chacun) gardent les produits en croix (au plus 10^12) et les sommes en entiers exacts sous 2^53, et que `validerDemande` les a vérifiés avant le calcul. Le doute que j'avais signalé sur ce point est donc levé par le contrat.
3. **`noUncheckedIndexedAccess`** : j'ai retiré les quatre conversions `as` écrites seulement pour cette option, deux dans `glouton.ts` et deux dans `valider.ts`. Je n'avais écrit aucune garde `=== undefined`. Les contrôles qui protègent vraiment quelque chose restent : un objet qui n'est pas un objet, des `valeurs` absentes, `Object.hasOwn`.
