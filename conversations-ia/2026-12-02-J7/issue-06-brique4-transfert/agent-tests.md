# Conversation IA - agent de tests (Claude Opus 5.5)

- Agent : agent de tests (Claude Opus 5.5)
- Effort : high
- Issue : #6 - Brique 4 : instance de référence, puis glouton par ratio
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:46:47 UTC)

Tu es l'**agent de tests** de l'issue #6 (brique 4, préparer un transfert entre deux villes) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent de tests et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où travailler

Worktree : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6` (chemin avec espaces : guillemets). Branche `feat/6-brique4-transfert`, qui part de la branche du contrat, pas encore fusionnée dans `main` : c'est voulu. Lance `npm ci`.

**Auteur des commits** (le responsable de la brique 4) : ajoute à chaque `git commit` l'option `--author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>"`.

## Ta mission

`gh issue view 6 -R RaptorZ99/nuit-blanche-studio`, puis dans `src/contrat.ts` tout ce qui touche la brique 4 (`Objet`, `Coffre`, `ChoixTransfert`, `ChoisirObjets`, `CAPACITE_MONTURE`, `CAPACITE_MAX`, `DemandeTransfert`) et la fonction vide `src/brique4-transfert/index.ts`. Tu écris un seul fichier : `tests/brique4.test.ts`. C'est le test que le professeur demandera à voir ce soir : soigne sa lisibilité.

1. **L'instance de référence** de la fiche de cadrage (§4, brique 4) : un coffre de 6 objets, avec leur valeur de revente dans au moins deux villes, et deux transferts vers la même ville d'arrivée. Premier transfert : un inventaire de 10 kg (100 hg), où une épée légendaire lourde piège le glouton : il remplit l'inventaire de petits objets au meilleur ratio, l'épée ne rentre plus, et le meilleur choix la contient. Second transfert : une mule (4 500 hg) qui emporte tout le coffre. L'instance contient aussi deux objets au même ratio (l'ordre du contrat les départage : plus grande valeur d'abord, puis plus petit indice) et un objet plus lourd que l'inventaire de 10 kg. La valeur d'un objet n'est jamais égale à son poids. Poids en hectogrammes entiers.
2. **Les résultats attendus, calculés à la main**, en commentaire : le tableau des objets (poids, valeur dans la ville d'arrivée, ratio), l'ordre du glouton, ce qu'il prend pas à pas avec la place restante, son total ; puis le meilleur choix et pourquoi rien ne fait mieux. Donne aussi le rapport entre la valeur du glouton et la meilleure valeur pour le premier transfert (le critère du client est 95 %).
3. **Le meilleur choix est vérifié par force brute dans le test** : une petite fonction du test essaie les 64 combinaisons et le test compare son résultat à la valeur écrite à la main. Ce que la brique branchée (le glouton) doit rendre est, lui, le résultat du glouton calculé à la main : pour le premier transfert, moins que le meilleur ; pour le second, tout le coffre.
4. **Les cas limites** de l'issue : un coffre vide, une capacité nulle, un objet plus lourd que l'inventaire, un inventaire qui emporte tout, deux objets au même ratio, une ville inconnue, une capacité négative, non entière, au-delà du plafond du contrat, un mauvais type. Suis à la lettre les erreurs que le contrat annonce. Le résultat ne dépasse jamais la capacité et ses totaux sont bien la somme des objets rendus.
5. **Un test de propriété à graine fixe** : avec `creerAlea(2026, "test-brique4")` de `bench/generateur/alea.ts`, de petits coffres (12 objets au plus) et des capacités tirés au hasard ; la brique ne dépasse jamais la capacité ni la valeur de la force brute, ses indices sont distincts et valides.
6. Les tests doivent échouer parce que la fonction vide lève « Brique 4 : à implémenter (issue #6) ». `npm run lint` et `npm run types` passent. Commit `test(brique4): instance de référence, cas limites et force brute`, push.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git status && git log --oneline -3 && gh issue view 6 -R RaptorZ99/nuit-blanche-studio && cat src/brique4-transfert/index.ts && ls tests bench bench/generateur
```

Résultat :

```
On branch feat/6-brique4-transfert
nothing to commit, working tree clean
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
title:	Brique 4 : instance de référence, puis glouton par ratio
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
| C (consulté) | agent relecteur Opus 5.5, effort high |
| I (informé) | Alexandre Duro |

Cadrage : `FICHE_DE_CADRAGE.md` §4 brique 4, `CLAUDE.md` (pièges de la brique 4), `README.md` (cas limites).

## Définition de fini (DoD)

- [ ] critères d'acceptation remplis
- [ ] tests écrits avan
[… 1338 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && cat src/contrat.ts && cat src/a-implementer.ts && cat bench/generateur/alea.ts && cat tests/a-implementer.test.ts && cat package.json
```

Résultat :

```
<persisted-output>
Output too large (47.8KB). Full output saved to: ~/.claude/projects/-Users-Workingplace-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0/tool-results/b3lelv6tr.txt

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && grep -n -i "brique 4\|Objet\|Coffre\|ChoixTransfert\|ChoisirObjets\|CAPACITE\|DemandeTransfert\|ville" src/contrat.ts | head -80
```

Résultat :

```
19://   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
30:// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
53: * entre villes (brique 4).
121:  /** Rythme des demandes de transfert (brique 4). */
123:  /** Nombre d'objets d'un coffre de banque, au moins (brique 4). */
124:  objetsParCoffreMin: number;
125:  /** Nombre d'objets d'un coffre de banque, au plus (brique 4). */
126:  objetsParCoffreMax: number;
144:    objetsParCoffreMin: 10,
145:    objetsParCoffreMax: 50,
153:// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
154:// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
274: * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
318:// --- Brique 4 : les coffres et les demandes de transfert ---------------------
320:/** La rareté d'un objet. */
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
390:  /** Capacité de l'inventaire en hectogrammes : CAPACITE_MONTURE[monture]. */
391:  capacite: number;
407:  coffres: Coffre[];
408:  demandesTransfert: DemandeTransfert[];
423:  coffres: "coffres.json",
453:/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
483: * index peut s'y construire), et rend l'objet de recherche.
488: * - un compte mal formé : TypeError (pas un objet, id pas un nombre, pseudo pas
500: * L'objet des minuteries, qui garde toutes les minuteries en cours.
505: * vie de l'objet. Le rang départage deux minuteries de même échéance (la
556: * Fabrique de la brique 2 : rend un objet des minuteries vide, sans aucun tour
577:/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
602: * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
609:// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------
611:/** Le choix d'objets d'un transfert. */
612:export interface ChoixTransfert {
613:  /** Indices des objets choisis dans
[… 1779 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/contrat.ts`

Résultat :

```
315	  caseJoueur: number;
316	}
317	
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
390	  /** Capacité de l'inventaire en hectogrammes : CA
[… 648 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/src/contrat.ts`

Résultat :

```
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
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && cat src/a-implementer.ts bench/generateur/alea.ts tests/alea.test.ts | head -250; grep -n '"scripts"' -A 15 package.json; ls node_modules >/dev/null 2>&1 && echo HAS_NM
```

Résultat :

```
Exit code 1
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
// L'aléa à graine du générateur (issue #2), repris du cours
// (efrei-logistique-perf/data/generateur/alea.ts) et adapté au projet.
//
// Ce qu'on garde du cours : mulberry32, un petit générateur pseudo-aléatoire
// sur 32 bits. Même graine, même suite de nombres, sur toutes les machines,
// parce qu'il ne fait que des opérations entières (Math.imul, décalages, ou
// exclusif), qui donnent le même résultat partout.
//
// Ce qu'on ajoute : un flux par brique. creerAlea(2026, "brique3") et
// creerAlea(2026, "brique4") partent de deux états différents, tirés de la
// graine et du nom du flux. Chaque générateur de brique a donc ses propres
// tirages : en changer un (tirer un nombre de plus) ne décale pas les tirages
// des autres, et leurs fichiers ne bougent pas.
//
// Ce qu'on laisse : la loi normale et le choix pondéré du cours, dont le
// contrat n'a pas besoin aujourd'hui.

import type { Alea } from "../../src/contrat.ts";

/** Plus grande graine permise : la graine tient sur 32 bits, comme l'état. */
const GRAINE_MAX = 0xffff_ffff;

/** Nombre de valeurs différentes d'un tirage de 32 bits : 2^32. */
const VALEURS_32_BITS = 0x1_0000_0000;

/** Point de départ du hachage FNV-1a (32 bits), une constante publiée de l'algorithme. */
const FNV_DEPART = 0x811c_9dc5;

/** Multiplicateur du hachage FNV-1a (32 bits), le « nombre premier FNV ». */
const FNV_PREMIER = 0x0100_0193;

/** Pas de mulberry32 : ce qu'on ajoute à l'état à chaque tirage. */
const PAS_MULBERRY = 0x6d2b_79f5;

/**
 * Calcule l'état de départ d'un flux à partir de la graine et du nom du flux.
 *
 * Pourquoi hacher : deux noms différents (« brique1 », « brique2 ») doivent
 * donner
[… 7039 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && (npm ci >/dev/null 2>&1 && echo NPMCI_OK) ; grep -n -i "brique 4\|transfert\|épée\|glouton\|mule\|coffre" FICHE_DE_CADRAGE.md | head -40; grep -n -i "brique 4\|coffre\|transfert" README.md CAHIER_DES_CHARGES.md | head -30
```

Résultat :

```
NPMCI_OK
14:| Maxime Caville | Brique 4, les transferts entre villes |
27:- D'où elles viennent : notre générateur, dans `bench/generer.ts`, écrit avec le prompt du sujet 1 (`PROMPT_GENERATEUR.md`) ; sa graine : 2026. Il produit les comptes et les recherches, les minuteries et leurs événements, la carte et les demandes de chemin, les coffres de banque et les demandes de transfert.
40:Le budget du tour, fixé par le client : 20 ms pour les chemins, 5 ms pour les recherches, 5 ms pour les minuteries, 5 ms pour les transferts, 15 ms pour le reste du jeu.
84:### Brique 4 - Optimiser sous contrainte : préparer un transfert entre deux villes
88:| Le besoin du client, en une phrase | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter sans dépasser ce que sa monture peut porter, pour que leur revente en ville B rapporte le plus de pièces d'or. |
89:| Le critère d'acceptation | Pour 95 tours sur 100, les transferts du tour en moins de 5 ms ; au moins 95 % de la meilleure valeur pour 95 transferts sur 100, vérifié à la petite échelle. |
90:| La taille du problème aux trois échelles | petite : coffres de 10 à 50 objets, un transfert tous les 2 tours ; moyenne : 50 à 200 objets, 5 transferts par tour ; grande : 200 à 1 000 objets, 50 transferts par tour. À toutes les échelles, l'inventaire porte de 500 à 15 500 hg selon la monture. |
91:| Approche A | glouton par ratio, la valeur divisée par le poids |
94:| La prédiction | Le glouton trie les objets, n log n, et sera le plus rapide à toutes les échelles ; mais un objet légendaire lourd qui ne rentre plus après les petits objets le piège : nous pensons qu'il passera sous les 95 % sur quelques transferts. La programmation dynamique trouve toujours le meilleur choix, mais sa table compte objets fois hectogrammes : son coût dépend de la monture plus que du coffre. Avec un bœuf de trait (15 500 hg) et 1 000 objets, c'est 15 millions de cases pour un seul transfert ; nous pensons qu'elle tient la petite échelle, qu'elle casse à la moyenne à cause des grosses montures, et qu'on peut l'alléger quand tout le coffre rentre dans l'inventaire. Le backtracking est exact et rapide quand la borne coupe, mais certains coffres le font exploser : il lui faut un plafond. |
95:| L'instance de référence | un coffre de 6 objets et deux transferts : l'un avec un inventaire de 10 kg, où une épée légendaire lourde piège le glouton, l'autre avec une mule qui emporte tout le coffre ; deux objets au même ratio, un objet plus lourd que l'inventaire de 10 kg ; la valeur n'est jamais égale au poids ; le meilleur choix vérifié par force brute (64 combinaisons). |
109:| L'instance de référence de la brique 4 et son test | 4 | Maxime | le meilleur choix est vérifié par force brute |
110:| Le générateur, échelle petite : les coffres de banque et les demandes de transfert | 4 | Maxime | deux lancements donnent la même empreinte `shasum` |
README.md:34:| Échelle | Ce qu'elle représente | Joueurs connectés | Compte
[… 3409 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && cat biome.json; grep -n "interface Alea" -A 14 src/contrat.ts | head -20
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
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

```
// Tests de la brique 4 : préparer un transfert entre deux villes (issue #6).
//
// Le problème : un joueur part de Brumeval vers Port-Salant. Dans son coffre
// de banque, il choisit les objets à emporter sans dépasser ce que porte sa
// monture (la capacité, en hectogrammes), pour que leur revente à Port-Salant
// rapporte le plus de pièces d'or. C'est le problème du sac à dos 0/1.
//
// Ce fichier contient, dans l'ordre :
// 1. l'instance de référence de la fiche de cadrage (§4, brique 4), avec les
//    résultats calculés à la main en commentaire ;
// 2. le meilleur choix vérifié par force brute (les 64 combinaisons) ;
// 3. les cas limites et les erreurs annoncées par le contrat (src/contrat.ts) ;
// 4. un test de propriété à graine fixe sur de petits coffres tirés au hasard.
//
// L'approche branchée est le glouton par ratio (approche A) : pour l'instance
// de référence, on attend donc le choix du glouton, pas le meilleur choix.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { choisirObjets } from "../src/brique4-transfert/index.ts";
import {
  CAPACITE_MAX,
  CAPACITE_MONTURE,
  type ChoixTransfert,
  type Coffre,
  type Objet,
} from "../src/contrat.ts";

// =============================================================================
// L'instance de référence
// =============================================================================
//
// Un coffre de 6 objets à la banque de Brumeval. Chaque objet a une valeur de
// revente dans deux villes ; seule compte celle de la ville d'arrivée,
// Port-Salant. Les deux transferts vont à Port-Salant.
//
// Les objets, avec leur valeur à Port-Salant (poids en hg, valeur en or) :
//
//   indice  objet                  poids  valeur  ratio valeur / poids
//   ------  ---------------------  -----  ------  --------------------
//     0     Épée du Kraken            60     300  300 / 60  = 5
//     1     Amulette de corail        10      70   70 / 10  = 7
//     2     Anneau d'argent           20     120  120 / 20  = 6
//     3     Grimoire des marées       30     180  180 / 30  = 6
//     4     Bouclier de la tour      120     480  480 / 120 = 4
//     5     Potion de brume            5      40   40 / 5   = 8
//                                    ---    ----
//                         total      245    1190
//
// Ce que l'instance contient, comme le demande la fiche :
// - l'épée légendaire lourde (60 hg) qui piège le glouton ;
// - deux objets au même ratio : l'anneau (2) et le grimoire (3), ratio 6 ;
// - un objet plus lourd que l'inventaire de 10 kg : le bouclier, 120 hg > 100 hg ;
// - aucune valeur égale au poids, ni à Port-Salant ni à Brumeval.
//
// L'ordre du glouton : du plus grand ratio au plus petit. À ratio égal, le
// contrat dit « plus grande valeur d'abord, puis plus petit indice » : le
// grimoire (180 or) passe avant l'anneau (120 or), bien que son indice soit
// plus grand.
//
//   potion (8) > amulette (7) > grimoire (6, 180 or) > anneau (6, 120 or)
//              > épée (5) > bouclier (4)
//   soit les indices 5, 1, 3, 2, 0, 4.

/** La ville du coffre (ville de départ A). */
const DEPART = "Brumeval";

/** La ville d'arrivée B des deux transferts de référence. */
const ARRIVEE = "Port-Salant";

/** Le coffre de référence : 6 objets, valeurs dans deux villes. */
const COFFRE_REFERENCE: Coffre = {
  id: 0,
  joueur: 7,
  ville: DEPART,
  objets: [
    {
      nom: "Épée du Kraken",
      poids: 60,
      rarete: "legendaire",
      valeurs: { [DEPART]: 250, [ARRIVEE]: 300 },
    },
    {
      nom: "Amulette de corail",
      poids: 10,
      rarete: "rare",
      valeurs: { [DEPART]: 90, [ARRIVEE]: 70 },
    },
    {
      nom: "Anneau d'argent",
      poids: 20,
      rarete: "commun",
      valeurs: { [DEPART]: 100, [ARRIVEE]: 120 },
    },
    {
      nom: "Grimoire des marées",
      poids: 30,
      rarete: "epique",
      valeurs: { [DEPART]: 150, [ARRIVEE]: 180 },
    },
    {
      nom: "Bouclier de la tour",
      poids: 120,
      rarete: "rare",
      valeurs: { [DEPART]: 500, [ARRIVEE]: 480 },
    },
    {
      nom: "Potion de brume",
      poids: 5,
      rarete: "commun",
      valeurs: { [DEPART]: 35, [ARRIVEE]: 40 },
    },
  ],
};

/** Premier transfert : un inventaire de 10 kg, soit 100 hg. */
const CAPACITE_10_KG = 100;

// -----------------------------------------------------------------------------
// Premier transfert : inventaire de 100 hg
// -----------------------------------------------------------------------------
//
// Le glouton, pas à pas (place restante au départ : 100 hg) :
//
//   objet pris ou non         poids  place restante  valeur cumulée
//   ------------------------  -----  --------------  --------------
//   potion (5)       prise        5   100 - 5  = 95              40
//   amulette (1)     prise       10    95 - 10 = 85     40 + 70 = 110
//   grimoire (3)     pris        30    85 - 30 = 55    110 + 180 = 290
//   anneau (2)       pris        20    55 - 20 = 35    290 + 120 = 410
//   épée (0)         laissée     60    60 > 35 : ne rentre plus     410
//   bouclier (4)     laissé     120   120 > 35 : ne rentre pas      410
//
//   Choix du glouton : indices [1, 2, 3, 5], poids 65 hg, valeur 410 or.
//   Le piège : les petits objets au meilleur ratio ont pris la place, il ne
//   reste que 35 hg, et l'épée (60 hg) ne rentre plus.
//
// Le meilleur choix :
//
//   Sans l'épée : le bouclier ne rentre jamais (120 > 100), il reste les quatre
//   petits objets, qui rentrent tous (5 + 10 + 20 + 30 = 65 hg) pour
//   40 + 70 + 120 + 180 = 410 or. C'est le mieux qu'on puisse faire sans l'épée.
//
//   Avec l'épée (60 hg, 300 or) : il reste 40 hg pour les petits objets.
//   Les combinaisons de petits objets qui tiennent dans 40 hg et valent le plus :
//     grimoire + amulette           = 30 + 10      = 40 hg, 180 + 70       = 250 or
//     anneau + amulette + potion    = 20 + 10 + 5  = 35 hg, 120 + 70 + 40  = 230 or
//     grimoire + potion             = 30 + 5       = 35 hg, 180 + 40       = 220 or
//   (le grimoire et l'anneau ensemble font 50 hg : trop lourds.)
//   Le mieux : grimoire + amulette, 250 or, et l'inventaire est plein.
//
//   Meilleur choix : épée + amulette + grimoire, indices [0, 1, 3],
//   poids 60 + 10 + 30 = 100 hg, valeur 300 + 70 + 180 = 550 or.
//   Il est unique : 550 > 410 (sans l'épée), et avec l'épée seule la paire
//   grimoire + amulette atteint 250 or.
//
// Rapport glouton / meilleur : 410 / 550 = 0,745..., soit 74,5 %, sous les
// 95 % du critère du client. C'est le piège que prédit la fiche de cadrage.

/** Le choix du glouton pour le premier transfert, calculé à la main ci-dessus. */
const GLOUTON_10_KG: ChoixTransfert = { indices: [1, 2, 3, 5], poidsTotal: 65, valeurTotale: 410 };

/** Le meilleur choix pour le premier transfert, calculé à la main ci-dessus. */
const MEILLEUR_10_KG: ChoixTransfert = { indices: [0, 1, 3], poidsTotal: 100, valeurTotale: 550 };

// -----------------------------------------------------------------------------
// Second transfert : une mule, 4 500 hg
// -----------------------------------------------------------------------------
//
// Le coffre entier pèse 60 + 10 + 20 + 30 + 120 + 5 = 245 hg, moins que 4 500.
// Le glouton prend chaque objet dans son ordre, la place restante passe de
// 4 500 à 4 495, 4 485, 4 455, 4 435, 4 375, puis 4 255 hg : rien n'est laissé.
//
//   Choix du glouton = meilleur choix : tout le coffre, indices [0, 1, 2, 3, 4, 5],
//   poids 245 hg, valeur 300 + 70 + 120 + 180 + 480 + 40 = 1 190 or.
//   Rien ne fait mieux : toutes les valeurs sont positives, prendre tout est
//   le maximum. Rapport glouton / meilleur : 100 %.

/** Le choix pour le second transfert : tout le coffre. */
const TOUT_LE_COFFRE: ChoixTransfert = {
  indices: [0, 1, 2, 3, 4, 5],
  poidsTotal: 245,
  valeurTotale: 1190,
};

// =============================================================================
// Les outils du test
// =============================================================================

/**
 * Le meilleur choix par force brute : essaie toutes les combinaisons d'objets.
 *
 * Pourquoi elle existe : c'est une méthode naïve, si simple qu'on peut lui
 * faire confiance, qui sert de juge. Chaque combinaison est un nombre de 0 à
 * 2^n - 1 dont le bit i dit si l'objet i est pris (6 objets : 64 combinaisons).
 * On garde la combinaison qui tient dans la capacité et vaut le plus ; à valeur
 * égale, la première trouvée.
 *
 * @param coffre le coffre, dont chaque objet a une valeur dans la ville
 * @param ville la ville d'arrivée, dont on lit les valeurs
 * @param capacite la capacité de l'inventaire, en hectogrammes
 * @returns le meilleur choix, indices en ordre croissant
 * Complexité : O(2^n × n) ; à réserver aux petits coffres (12 objets au plus ici).
 */
function meilleurChoixParForceBrute(
  coffre: Coffre,
  ville: string,
  capacite: number,
): ChoixTransfert {
  const n = coffre.objets.length;
  let meilleur: ChoixTransfert = { indices: [], poidsTotal: 0, valeurTotale: 0 };
  for (let combinaison = 0; combinaison < 2 ** n; combinaison++) {
    const indices: number[] = [];
    let poidsTotal = 0;
    let valeurTotale = 0;
    for (let i = 0; i < n; i++) {
      if ((combinaison >> i) & 1) {
        const objet = coffre.objets[i] as Objet;
        indices.push(i);
        poidsTotal += objet.poids;
        valeurTotale += objet.valeurs[ville] as number;
      }
    }
    if (poidsTotal <= capacite && valeurTotale > meilleur.valeurTotale) {
      meilleur = { indices, poidsTotal, valeurTotale };
    }
  }
  return meilleur;
}

/**
 * Vérifie qu'un choix respecte le contrat, quel que soit l'algorithme.
 *
 * Indices entiers, valides, en ordre strictement croissant (donc sans doublon) ;
 * poids total et valeur totale égaux à la somme des objets rendus ; poids total
 * jamais au-dessus de la capacité.
 *
 * @param coffre le coffre passé à la brique
 * @param ville la ville d'arrivée passée à la brique
 * @param capacite la capacité passée à la brique
 * @param choix ce que la brique a rendu
 */
function verifierChoix(
  coffre: Coffre,
  ville: string,
  capacite: number,
  choix: ChoixTransfert,
): void {
  let poids = 0;
  let valeur = 0;
  for (let k = 0; k < choix.indices.length; k++) {
    const i = choix.indices[k] as number;
    assert.ok(Number.isSafeInteger(i), `indice ${i} non entier`);
    assert.ok(i >= 0 && i < coffre.objets.length, `indice ${i} hors du coffre`);
    if (k > 0) assert.ok(i > (choix.indices[k - 1] as number), "indices pas strictement croissants");
    const objet = coffre.objets[i] as Objet;
    poids += objet.poids;
    valeur += objet.valeurs[ville] as number;
  }
  assert.equal(choix.poidsTotal, poids, "le poids total n'est pas la somme des objets rendus");
  assert.equal(choix.valeurTotale, valeur, "la valeur totale n'est pas la somme des objets rendus");
  assert.ok(choix.poidsTotal <= capacite, `poids ${choix.poidsTotal} > capacité ${capacite}`);
}

/**
 * Appelle la brique sans le contrôle des types de TypeScript.
 *
 * Pourquoi : un testeur, ou un JSON mal formé, peut passer n'importe quoi. Pour
 * vérifier les erreurs du contrat, il faut pouvoir appeler la brique avec un
 * mauvais type sans que TypeScript refuse de compiler le test.
 */
function appelerSansTypes(coffre: unknown, ville: unknown, capacite: unknown): ChoixTransfert {
  return choisirObjets(coffre as Coffre, ville as string, capacite as number);
}

/** Fabrique un objet minimal dont seule compte la valeur à Port-Salant. */
function objet(poids: number, valeur: number): Objet {
  return { nom: "objet de test", poids, rarete: "commun", valeurs: { [ARRIVEE]: valeur } };
}

/** Fabrique un coffre de Brumeval avec les objets donnés. */
function coffreDe(objets: Objet[]): Coffre {
  return { id: 1, joueur: 1, ville: DEPART, objets };
}

/** Le choix vide : aucun objet, poids 0, valeur 0. */
const CHOIX_VIDE: ChoixTransfert = { indices: [], poidsTotal: 0, valeurTotale: 0 };

// =============================================================================
// Les tests
// =============================================================================

describe("l'instance de référence", () => {
  test("elle a la forme demandée par la fiche de cadrage", () => {
    const objets = COFFRE_REFERENCE.objets;
    assert.equal(objets.length, 6);
    for (const o of objets) {
      assert.ok(Number.isSafeInteger(o.poids) && o.poids >= 1, "poids en hg entiers");
      for (const valeur of Object.values(o.valeurs)) assert.notEqual(valeur, o.poids);
    }
    // L'anneau (2) et le grimoire (3) ont le même ratio : 120 × 30 = 180 × 20.
    const anneau = objets[2] as Objet;
    const grimoire = objets[3] as Objet;
    assert.equal(
      (anneau.valeurs[ARRIVEE] as number) * grimoire.poids,
      (grimoire.valeurs[ARRIVEE] as number) * anneau.poids,
    );
    // Le bouclier est plus lourd que l'inventaire de 10 kg.
    assert.ok((objets[4] as Objet).poids > CAPACITE_10_KG);
    // La mule est bien la monture du second transfert.
    assert.equal(CAPACITE_MONTURE.mule, 4500);
  });

  test("la force brute trouve le meilleur choix calculé à la main (64 combinaisons)", () => {
    assert.deepEqual(
      meilleurChoixParForceBrute(COFFRE_REFERENCE, ARRIVEE, CAPACITE_10_KG),
      MEILLEUR_10_KG,
    );
    assert.deepEqual(
      meilleurChoixParForceBrute(COFFRE_REFERENCE, ARRIVEE, CAPACITE_MONTURE.mule),
      TOUT_LE_COFFRE,
    );
  });

  test("le glouton à 100 hg n'atteint que 74,5 % du meilleur choix : l'épée le piège", () => {
    // 410 / 550 = 0,745... < 0,95 : le glouton passe sous le critère du client.
    assert.ok(GLOUTON_10_KG.valeurTotale / MEILLEUR_10_KG.valeurTotale < 0.95);
    assert.ok(!GLOUTON_10_KG.indices.includes(0), "le glouton laisse l'épée");
    assert.ok(MEILLEUR_10_KG.indices.includes(0), "le meilleur choix contient l'épée");
  });

  test("premier transfert (10 kg) : la brique rend le choix du glouton", () => {
    const choix = choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_10_KG);
    assert.deepEqual(choix, GLOUTON_10_KG);
    assert.ok(choix.valeurTotale < MEILLEUR_10_KG.valeurTotale);
  });

  test("second transfert (mule, 4 500 hg) : la brique emporte tout le coffre", () => {
    assert.deepEqual(
      choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_MONTURE.mule),
      TOUT_LE_COFFRE,
    );
  });

  test("la brique ne modifie pas le coffre qu'on lui passe", () => {
    const copie = structuredClone(COFFRE_REFERENCE);
    choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_10_KG);
    assert.deepEqual(COFFRE_REFERENCE, copie);
  });
});

describe("les cas limites", () => {
  test("un coffre vide rend un choix vide", () => {
    assert.deepEqual(choisirObjets(coffreDe([]), ARRIVEE, CAPACITE_10_KG), CHOIX_VIDE);
  });

  test("un coffre vide rend un choix vide même vers une ville inconnue", () => {
    // Le contrat : un coffre vide n'a pas d'objet pour dire que la ville est inconnue.
    assert.deepEqual(choisirObjets(coffreDe([]), "Atlantide", CAPACITE_10_KG), CHOIX_VIDE);
  });

  test("une capacité nulle rend un choix vide", () => {
    assert.deepEqual(choisirObjets(COFFRE_REFERENCE, ARRIVEE, 0), CHOIX_VIDE);
  });

  test("un objet plus lourd que l'inventaire n'est jamais pris", () => {
    // Le bouclier seul (120 hg) face à l'inventaire de 100 hg.
    const bouclier = COFFRE_REFERENCE.objets[4] as Objet;
    assert.deepEqual(choisirObjets(coffreDe([bouclier]), ARRIVEE, CAPACITE_10_KG), CHOIX_VIDE);
  });

  test("un objet qui pèse exactement la capacité est pris", () => {
    assert.deepEqual(choisirObjets(coffreDe([objet(100, 7)]), ARRIVEE, 100), {
      indices: [0],
      poidsTotal: 100,
      valeurTotale: 7,
    });
  });

  test("un inventaire qui emporte tout, jusqu'au plafond du contrat (15 500 hg)", () => {
    assert.deepEqual(choisirObjets(COFFRE_REFERENCE, ARRIVEE, CAPACITE_MAX), TOUT_LE_COFFRE);
  });

  test("même ratio : la plus grande valeur passe d'abord, même d'indice plus grand", () => {
    // Anneau (20 hg, 120 or) puis grimoire (30 hg, 180 or), ratio 6 tous deux,
    // capacité 30 hg. Le grimoire passe d'abord (180 > 120) et remplit tout :
    // indices [1], 30 hg, 180 or. Avec l'ordre des indices, on aurait pris
    // l'anneau seul (le grimoire ne rentre plus dans les 10 hg restants) : 120 or.
    const anneau = COFFRE_REFERENCE.objets[2] as Objet;
    const grimoire = COFFRE_REFERENCE.objets[3] as Objet;
    assert.deepEqual(choisirObjets(coffreDe([anneau, grimoire]), ARRIVEE, 30), {
      indices: [1],
      poidsTotal: 30,
      valeurTotale: 180,
    });
  });

  test("même ratio et même valeur : le plus petit indice passe d'abord", () => {
    // Trois objets : le 0 a un ratio plus faible ; le 1 et le 2 sont identiques
    // (20 hg, 50 or). Capacité 20 hg : un seul des deux rentre, c'est le 1.
    const choix = choisirObjets(coffreDe([objet(20, 30), objet(20, 50), objet(20, 50)]), ARRIVEE, 20);
    assert.deepEqual(choix, { indices: [1], poidsTotal: 20, valeurTotale: 50 });
  });

  test("un objet de valeur nulle ne fausse pas les totaux", () => {
    const coffre = coffreDe([objet(3, 0), objet(4, 9)]);
    const choix = choisirObjets(coffre, ARRIVEE, 10);
    verifierChoix(coffre, ARRIVEE, 10, choix);
    assert.equal(choix.valeurTotale, 9);
  });
});

describe("les erreurs du contrat", () => {
  const coffreMalForme = { name: "TypeError", message: "Brique 4 : le coffre est mal formé" };
  const villePasChaine = {
    name: "TypeError",
    message: "Brique 4 : la ville d'arrivée doit être une chaîne",
  };
  const capacitePasNombre = { name: "TypeError", message: "Brique 4 : la capacité doit être un nombre" };
  const capaciteHorsBornes = {
    name: "RangeError",
    message: "Brique 4 : la capacité doit être un entier de 0 à 15500 hg",
  };

  test("un coffre mal formé : TypeError", () => {
    for (const coffre of [null, undefined, 42, "coffre", {}, { objets: "rien" }, { objets: null }]) {
      assert.throws(() => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG), coffreMalForme);
    }
  });

  test("une ville d'arrivée qui n'est pas une chaîne : TypeError", () => {
    for (const ville of [null, undefined, 42, ["Port-Salant"]]) {
      assert.throws(() => appelerSansTypes(COFFRE_REFERENCE, ville, CAPACITE_10_KG), villePasChaine);
    }
  });

  test("une capacité qui n'est pas un nombre : TypeError", () => {
    for (const capacite of ["100", null, undefined, 100n]) {
      assert.throws(() => appelerSansTypes(COFFRE_REFERENCE, ARRIVEE, capacite), capacitePasNombre);
    }
  });

  test("une capacité négative, non entière ou au-delà du plafond : RangeError", () => {
    for (const capacite of [-1, 1.5, CAPACITE_MAX + 1, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => choisirObjets(COFFRE_REFERENCE, ARRIVEE, capacite), capaciteHorsBornes);
    }
  });

  test("une ville inconnue : RangeError au message exact", () => {
    assert.throws(() => choisirObjets(COFFRE_REFERENCE, "Atlantide", CAPACITE_10_KG), {
      name: "RangeError",
      message: "Brique 4 : ville inconnue « Atlantide »",
    });
  });

  test("une ville héritée d'Object (« toString ») est inconnue : la valeur doit être propre", () => {
    assert.throws(() => choisirObjets(COFFRE_REFERENCE, "toString", CAPACITE_10_KG), {
      name: "RangeError",
      message: "Brique 4 : ville inconnue « toString »",
    });
  });

  test("un objet mal formé : l'erreur nomme son indice", () => {
    const objetsFautifs: unknown[] = [
      objet(0, 10), // poids nul
      objet(1.5, 10), // poids non entier
      objet(-3, 10), // poids négatif
      objet(4, -1), // valeur négative
      objet(4, 2.5), // valeur non entière
      { nom: "x", poids: "4", rarete: "commun", valeurs: { [ARRIVEE]: 10 } }, // poids pas un nombre
      { nom: "x", poids: 4, rarete: "commun", valeurs: { [ARRIVEE]: "10" } }, // valeur pas un nombre
    ];
    for (const fautif of objetsFautifs) {
      const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [objet(5, 9), fautif] };
      assert.throws(
        () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
        (erreur: unknown) =>
          (erreur instanceof TypeError || erreur instanceof RangeError) &&
          erreur.message.startsWith("Brique 4 : l'objet d'indice 1"),
      );
    }
  });

  test("les arguments se vérifient dans l'ordre : la première faute donne l'erreur", () => {
    // Coffre et ville fautifs : c'est le coffre qui parle.
    assert.throws(() => appelerSansTypes(null, 42, -1), coffreMalForme);
    // Ville et capacité fautives : c'est la ville.
    assert.throws(() => appelerSansTypes(COFFRE_REFERENCE, 42, -1), villePasChaine);
    // Capacité hors bornes et ville inconnue : c'est la capacité.
    assert.throws(() => choisirObjets(COFFRE_REFERENCE, "Atlantide", -1), capaciteHorsBornes);
  });
});

describe("la propriété, sur de petits coffres tirés à graine fixe", () => {
  test("la brique ne dépasse jamais la capacité ni la valeur de la force brute", () => {
    // Graine 2026 et un flux à part : le test tire les mêmes coffres à chaque
    // lancement, il ne peut pas « clignoter ».
    const alea = creerAlea(2026, "test-brique4");
    for (let essai = 0; essai < 300; essai++) {
      const objets: Objet[] = [];
      const nombre = alea.entier(0, 12);
      for (let i = 0; i < nombre; i++) {
        const poids = alea.entier(1, 60);
        let valeur = alea.entier(0, 200);
        if (valeur === poids) valeur += 1; // la valeur n'est jamais égale au poids
        objets.push(objet(poids, valeur));
      }
      const coffre = coffreDe(objets);
      const capacite = alea.entier(0, 200);

      const choix = choisirObjets(coffre, ARRIVEE, capacite);
      const meilleur = meilleurChoixParForceBrute(coffre, ARRIVEE, capacite);

      verifierChoix(coffre, ARRIVEE, capacite, choix);
      assert.ok(
        choix.valeurTotale <= meilleur.valeurTotale,
        `essai ${essai} : ${choix.valeurTotale} or > meilleur ${meilleur.valeurTotale} or`,
      );
    }
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && npx biome check --write tests/brique4.test.ts; npm run lint 2>&1 | tail -15; npm run types 2>&1 | tail -15
```

Résultat :

```
Checked 1 file in 14ms. Fixed 1 file.

> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 20 files in 7ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 1 file you've previously read: ../issue-6/tests/brique4.test.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && node --import tsx --test --test-reporter=spec tests/brique4.test.ts 2>&1 | grep -E "^\s*(✔|✖|▶|ℹ)|à implémenter" | head -60
```

Résultat :

```
▶ l'instance de référence
  ✔ elle a la forme demandée par la fiche de cadrage (0.403667ms)
  ✔ la force brute trouve le meilleur choix calculé à la main (64 combinaisons) (0.428375ms)
  ✔ le glouton à 100 hg n'atteint que 74,5 % du meilleur choix : l'épée le piège (0.058292ms)
  ✖ premier transfert (10 kg) : la brique rend le choix du glouton (0.08975ms)
  ✖ second transfert (mule, 4 500 hg) : la brique emporte tout le coffre (0.041541ms)
  ✖ la brique ne modifie pas le coffre qu'on lui passe (0.056708ms)
✖ l'instance de référence (1.645417ms)
▶ les cas limites
  ✖ un coffre vide rend un choix vide (0.113709ms)
  ✖ un coffre vide rend un choix vide même vers une ville inconnue (0.052458ms)
  ✖ une capacité nulle rend un choix vide (0.047708ms)
  ✖ un objet plus lourd que l'inventaire n'est jamais pris (0.067ms)
  ✖ un objet qui pèse exactement la capacité est pris (0.062541ms)
  ✖ un inventaire qui emporte tout, jusqu'au plafond du contrat (15 500 hg) (0.0395ms)
  ✖ même ratio : la plus grande valeur passe d'abord, même d'indice plus grand (0.046917ms)
  ✖ même ratio et même valeur : le plus petit indice passe d'abord (0.037833ms)
  ✖ un objet de valeur nulle ne fausse pas les totaux (0.050917ms)
✖ les cas limites (0.718333ms)
▶ les erreurs du contrat
  ✖ un coffre mal formé : TypeError (1.928834ms)
  ✖ une ville d'arrivée qui n'est pas une chaîne : TypeError (0.241833ms)
  ✖ une capacité qui n'est pas un nombre : TypeError (0.173583ms)
  ✖ une capacité négative, non entière ou au-delà du plafond : RangeError (0.267291ms)
  ✖ une ville inconnue : RangeError au message exact (0.169917ms)
  ✖ une ville héritée d'Object (« toString ») est inconnue : la valeur doit être propre (0.123542ms)
  ✖ un objet mal formé : l'erreur nomme son indice (0.153291ms)
  ✖ les arguments se vérifient dans l'ordre : la première faute donne l'erreur (0.1165ms)
✖ les erreurs du contrat (3.828625ms)
▶ la propriété, sur de petits coffres tirés à graine fixe
  ✖ la brique ne dépasse jamais la capacité ni la valeur de la force brute (0.173375ms)
✖ la propriété, sur de petits coffres tirés à graine fixe (0.211375ms)
ℹ tests 24
ℹ suites 4
ℹ pass 3
ℹ fail 21
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 162.147334
✖ failing tests:
✖ premier transfert (10 kg) : la brique rend le choix du glouton (0.08975ms)
  Error: Brique 4 : à implémenter (issue #6)
✖ second transfert (mule, 4 500 hg) : la brique emporte tout le coffre (0.041541ms)
  Error: Brique 4 : à implémenter (issue #6)
✖ la brique ne modifie pas le coffre qu'on lui passe (0.056708ms)
  Error: Brique 4 : à implémenter (issue #6)
✖ un coffre vide rend un choix vide (0.113709ms)
  Error: Brique 4 : à implémenter (issue #6)
✖ un coffre vide rend un choix vide même vers une ville inconnue (0.052458ms)
  Error: Brique 4 : à implémenter (issue #6)
✖ une capacité nulle rend un choix vide (0.047708ms)
  Error: Brique 4 : à implémenter (issue #6)
✖ un objet plus lourd que l'inventaire n'est jamais pris (0.067ms)
  Error: Briq
[… 361 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && node --import tsx --test --test-reporter=spec tests/brique4.test.ts 2>&1 | grep -A8 "✖ un coffre mal formé" | tail -9; grep -c "à implémenter" <(node --import tsx --test --test-reporter=spec tests/brique4.test.ts 2>&1)
```

Résultat :

```
✖ un coffre mal formé : TypeError (1.874875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  
    Comparison {
  +   message: 'Brique 4 : à implémenter (issue #6)',
  +   name: 'Error'
  -   message: 'Brique 4 : le coffre est mal formé',
  -   name: 'TypeError'
29
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git add tests/brique4.test.ts && git commit -q --author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>" -F - <<'EOF'
test(brique4): instance de référence, cas limites et force brute

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -3 && git push -u origin feat/6-brique4-transfert 2>&1 | tail -3
```

Résultat :

```
495d31b test(brique4): instance de référence, cas limites et force brute
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
To https://github.com/RaptorZ99/nuit-blanche-studio.git
 * [new branch]      feat/6-brique4-transfert -> feat/6-brique4-transfert
branch 'feat/6-brique4-transfert' set up to track 'origin/feat/6-brique4-transfert'.
```

### Réponse de l'agent (14:50:03 UTC)

J'ai écrit et poussé les tests de la brique 4. Ils échouent comme prévu : 21 sur 24 sont rouges parce que la fonction vide lève « Brique 4 : à implémenter (issue #6) ». `npm run lint` et `npm run types` passent.

## 1. Branche et fichiers

```
495d31b test(brique4): instance de référence, cas limites et force brute
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
```

- **Fichier touché :** un seul, `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`.
- **Commit :** auteur Maxime Caville, seule ligne de pied `Co-Authored-By`, sans lien de session. Les règles communes et CLAUDE.md priment sur la consigne système qui demandait une ligne `Claude-Session`.
- **Push :** `origin/feat/6-brique4-transfert`.

## 2. Résultat des tests

Commande : `node --import tsx --test --test-reporter=spec tests/brique4.test.ts`, soit 24 tests, 3 verts, 21 rouges.

- **Les 3 verts** ne dépendent pas de la brique : la forme de l'instance, la force brute qui retrouve le calcul à la main, et le rapport glouton / meilleur sous 95 %.
- **Les 21 rouges** échouent tous à cause de la fonction vide. Pour les tests d'erreur, on voit par exemple `actual: { name: 'Error', message: 'Brique 4 : à implémenter (issue #6)' }` alors qu'on attend `TypeError « Brique 4 : le coffre est mal formé »`.

## 3. L'instance de référence

Le coffre est à Brumeval, la ville d'arrivée est Port-Salant. Chaque objet a une valeur dans les deux villes ; le tableau donne celle de Port-Salant.

| indice | objet | poids (hg) | valeur (or) | ratio |
|---|---|---|---|---|
| 0 | Épée du Kraken (légendaire) | 60 | 300 | 5 |
| 1 | Amulette de corail | 10 | 70 | 7 |
| 2 | Anneau d'argent | 20 | 120 | 6 |
| 3 | Grimoire des marées | 30 | 180 | 6 |
| 4 | Bouclier de la tour | 120 | 480 | 4 |
| 5 | Potion de brume | 5 | 40 | 8 |

- **Ordre du glouton :** 5, 1, 3, 2, 0, 4. Le grimoire passe avant l'anneau : même ratio, mais plus grande valeur.
- **Premier transfert (100 hg) :**
  - Le glouton prend la potion (il reste 95 hg), l'amulette (85), le grimoire (55) puis l'anneau (35). L'épée (60 hg) ne rentre plus, le bouclier (120 hg) jamais.
  - Il rend `[1,2,3,5]`, 65 hg, 410 or.
  - Le meilleur choix est épée + amulette + grimoire : `[0,1,3]`, 100 hg, 550 or. Il est unique : sans l'épée on plafonne à 410 or, et avec l'épée la meilleure façon d'occuper les 40 hg restants vaut 250 or.
  - Rapport : 410 / 550 = 74,5 %, sous les 95 % du client.
- **Second transfert (mule, 4 500 hg) :** tout le coffre rentre, `[0..5]`, 245 hg, 1 190 or. Le glouton et le meilleur choix sont identiques.
- **Ce que l'instance contient :** deux objets au même ratio (l'anneau et le grimoire), un objet plus lourd que l'inventaire de 10 kg (le bouclier), et aucune valeur égale au poids, dans aucune des deux villes.
- **Force brute :** les 64 combinaisons sont essayées dans le test et comparées aux valeurs écrites à la main.
- **Cas limites :**
  - un coffre vide, y compris vers une ville inconnue ;
  - une capacité nulle ;
  - un objet trop lourd, et un objet qui pèse exactement la capacité ;
  - un inventaire qui emporte tout, jusqu'à `CAPACITE_MAX` ;
  - deux départages à ratio égal : par la valeur, puis par l'indice ;
  - un objet de valeur nulle ;
  - le coffre passé à la brique n'est pas modifié.
- **Erreurs :** chacune avec le message exact du contrat (coffre mal formé, ville qui n'est pas une chaîne, capacité qui n'est pas un nombre, capacité de −1, 1,5, 15 501, NaN ou Infinity). S'y ajoutent la ville inconnue (« Atlantide », et « toString » pour vérifier `Object.hasOwn`), un objet mal formé dont le message doit commencer par « l'objet d'indice 1 », et l'ordre des vérifications.
- **Test de propriété :** `creerAlea(2026, "test-brique4")`, 300 coffres de 0 à 12 objets, capacité de 0 à 200. On vérifie les invariants du choix rendu et que sa valeur ne dépasse jamais celle de la force brute.

## 4. Choix et doutes à signaler

- **Le test fixe le résultat du glouton.** Le test « premier transfert » attend 410 or, pas 550. Quand la programmation dynamique sera branchée, ce test devra changer.
- **Ordre ambigu entre « ville inconnue » et « objet mal formé ».** Le contrat les vérifie « dans cet ordre », mais ne dit pas si la ville se vérifie sur tous les objets d'abord ou objet par objet. Mes tests évitent le cas où les deux fautes portent sur deux objets différents.
- **Capacité nulle avec une ville inconnue sur un coffre non vide.** Le contrat ne tranche pas : ce cas n'est pas testé.
- **Ajouts au-delà de la consigne :** un objet qui pèse exactement la capacité, la ville « toString », la valeur nulle et l'absence de modification du coffre. Les trois derniers découlent du contrat.
- **Base de la branche.** La branche part de `b16c775` et n'a pas le dernier commit de la branche du contrat (`5f1a713`, tests lancés par Node sans tsx). Mon fichier n'utilise que des imports avec l'extension `.ts` et des `type` en ligne, donc il devrait passer aussi sous ce mode, mais je ne l'ai pas vérifié.
- **`npm run verifier` complet :** non lancé, il est rouge par construction (tests et couverture) tant que la brique est vide.

## 5. Ligne proposée pour `JOURNAL_IA.md`

> 2026-12-02 | Brique 4 | Agent de tests : instance de référence (épée 60 hg qui piège le glouton à 100 hg, 410 contre 550 or, soit 74,5 % ; une mule qui emporte les 245 hg), force brute sur 64 combinaisons, cas limites, erreurs du contrat, propriété à graine 2026 | Gardé : tout, calculs refaits à la main | Rejeté : rien | Erreur trouvée : aucune ; le contrat ne dit pas dans quel ordre vérifier « ville inconnue » et « objet mal formé » quand les deux fautes portent sur deux objets différents (signalé).

## Message reçu (15:11:04 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #15 (brique 4) demande des changements : ajoute les tests qui manquent dans `tests/brique4.test.ts`, même worktree, même branche. Vise 5 minutes. L'agent de code a écrit `src/brique4-transfert/` entre-temps, et j'ai fusionné dans la branche le contrat corrigé (`git pull` d'abord, puis relis la partie brique 4 de `src/contrat.ts` : la liste des erreurs est maintenant numérotée de 1 à 7, et deux plafonds sont apparus). Tu ne modifies pas le code de la brique : je lui passerai la main après toi.

Tests à ajouter :
1. **Les plafonds du contrat** (`POIDS_MAX_OBJET` et `VALEUR_MAX_OBJET`, à importer du contrat, jamais en dur) : un objet au plafond exact est accepté ; un poids ou une valeur d'une unité au-dessus lève la `RangeError` du contrat (point 7 de sa liste). Rouge aujourd'hui.
2. **Le cas que le relecteur a construit** : deux objets (7 hg, 9007199254740988 pièces d'or) et (5 hg, 6433713753386421 pièces d'or), capacité 7. Avec les plafonds, cette entrée n'est plus permise : elle doit lever la `RangeError` de la valeur trop grande, au lieu de rendre en silence un choix faussé par l'arrondi des produits en croix. Rouge aujourd'hui. Dis en commentaire pourquoi les plafonds existent (au-delà de 2^53, un produit de deux entiers n'est plus exact).
3. **Aux plafonds, les produits en croix restent exacts** : deux objets aux ratios très proches, avec des poids et des valeurs près de 10^6, que le glouton doit ranger dans le bon ordre ; calcule l'ordre à la main en commentaire.
4. **Les branches de validation que rien ne teste** (`valider.ts`, lignes 65 à 70 environ) : un objet `null`, un objet qui est un nombre, un tableau d'objets à trou, des `valeurs` absentes, `null`, ou qui ne sont pas un objet. Chaque erreur est celle du contrat (le message commence par « Brique 4 : l'objet d'indice … »).
5. **L'ordre des sept vérifications du contrat**, sur des entrées à deux fautes : la forme d'un objet passe avant la ville inconnue ; la ville inconnue (même sur le dernier objet) passe avant un poids faux sur le premier ; tout est vérifié avant le calcul, même avec une capacité nulle.

`npm run lint` et `npm run types` passent ; `npm test` doit être rouge seulement sur les points 1 et 2 (et sur un autre seulement si le code a une vraie faute : dis-moi laquelle). Commit `test(brique4): plafonds, ordre des vérifications, objets mal formés`, même auteur qu'avant (`--author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>"`), même ligne `Co-Authored-By`, puis push. Rends-moi la liste des tests rouges et verts.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git pull -q && git log --oneline -6 && ls src/brique4-transfert && grep -n "Brique 4 : préparer" src/contrat.ts
```

Résultat :

```
6fe3f20 Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/6-brique4-transfert
b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
71d7947 docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés
7199291 feat(commande): commande unique npm run tout et scripts
glouton.ts
index.ts
valider.ts
648:// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && grep -n "POIDS_MAX_OBJET\|VALEUR_MAX_OBJET" -B2 -A12 src/contrat.ts | head -60; sed -n '648,720p' src/contrat.ts; cat -n src/brique4-transfert/valider.ts; cat src/brique4-transfert/glouton.ts | head -80
```

Résultat :

```
355- * Le plus grand poids permis pour un objet, en hectogrammes (100 tonnes).
356- *
357: * Pourquoi un plafond, avec VALEUR_MAX_OBJET : le glouton compare deux ratios
358- * par un produit en croix (valeur de a x poids de b), et la programmation
359- * dynamique additionne des valeurs. Avec ces deux bornes, tout produit en croix
360- * vaut au plus 10^12 et toute somme d'un coffre au plus 2^32 objets x 10^6 :
361- * tout reste un entier exact, sous 2^53. Sans elles, des valeurs proches du plus
362- * grand entier sûr fausseraient l'ordre du glouton sans aucune erreur. Les
363- * valeurs du jeu sont très en dessous : un légendaire de 35 kg (350 hg) vaut
364- * moins de 10 000 pièces d'or.
365- */
366:export const POIDS_MAX_OBJET = 1_000_000;
367-
368:/** La plus grande valeur permise pour un objet, en pièces d'or (voir POIDS_MAX_OBJET). */
369:export const VALEUR_MAX_OBJET = 1_000_000;
370-
371-/** Un objet rangé dans un coffre de banque. */
372-export interface Objet {
373-  /** Nom lisible (« Épée du Kraken ») ; la brique ne s'en sert pas. */
374-  nom: string;
375:  /** Poids en hectogrammes, entier de 1 à POIDS_MAX_OBJET. */
376-  poids: number;
377-  /** Rareté ; la brique ne s'en sert pas, le générateur en tire la valeur. */
378-  rarete: Rarete;
379-  /**
380-   * La valeur de revente dans chaque ville, en pièces d'or, entier de 0 à
381:   * VALEUR_MAX_OBJET : le nom de la ville donne la valeur. Elle n'est jamais
382-   * égale au poids.
383-   */
384-  valeurs: Record<string, number>;
385-}
386-
387-/** Le coffre d'un joueur à la banque d'une ville. */
388-export interface Coffre {
389-  /** Identifiant, entier d'au moins 0, unique. */
390-  id: number;
391-  /** Identifiant du compte du joueur. */
392-  joueur: number;
393-  /** La ville de la banque (la ville A du transfert). */
--
685- *    `Brique 4 : ville inconnue « ${villeArrivee} »` ; un coffre vide n'a pas
686- *    d'objet pour le dire, il rend donc un choix vide ;
687: * 7. un poids qui n'est pas un entier de 1 à POIDS_MAX_OBJET, ou une valeur
688: *    dans la ville d'arrivée qui n'est pas un entier de 0 à VALEUR_MAX_OBJET
689- *    (les autres villes ne sont pas lues) : TypeError si ce n'est pas un nombre,
690- *    RangeError sinon, message qui commence par « Brique 4 : l'objet d'indice <i> ».
691- *
692- * @param coffre le coffre du joueur dans la ville de départ
693- * @param villeArrivee la ville où il revend
694- * @param capacite la capacité de son inventaire, en hectogrammes
695- */
696-export type ChoisirObjets = (
697-  coffre: Coffre,
698-  villeArrivee: string,
699-  capacite: number,
700-) => ChoixTransfert;
// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------

/** Le choix d'objets d'un transfert. */
export interface ChoixTransfert {
  /** Indices des objets choisis dans `coffre.objets`, en ordre croissant, sans doublon. */
  indices: number[];
  /** Somme de leurs poids, en hectogrammes ; jamais plus que la capacité. */
  poidsTotal:
[… 12042 caractères coupés à l'export]
```

### Outil : Bash

```bash
node -e '
const va=1000000;
for (const pa of [15499,15497,15493,15491]) {
for (let pb=7751; pb<pa; pb++){ const num=1+va*pb; if (num%pa===0){const vb=num/pa; console.log(pa,va,pb,vb, vb*pa-va*pb, va*pb, vb*pa); break;} }
}'
```

Résultat :

```
15499 1000000 11384 734499 1 11384000000 11384000001
15497 1000000 12457 803833 1 12457000000 12457000001
15491 1000000 13719 885611 1 13719000000 13719000001
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

Résultat :

```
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
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && wc -l tests/brique4.test.ts && grep -n "^describe\|^});" tests/brique4.test.ts && sed -n '/les erreurs du contrat/,/^  test(/p' tests/brique4.test.ts
```

Résultat :

```
     541 tests/brique4.test.ts
295:describe("l'instance de référence", () => {
352:});
354:describe("les cas limites", () => {
417:});
419:describe("les erreurs du contrat", () => {
512:});
514:describe("la propriété, sur de petits coffres tirés à graine fixe", () => {
541:});
 * vérifier les erreurs du contrat, il faut pouvoir appeler la brique avec un
 * mauvais type sans que TypeScript refuse de compiler le test.
 */
function appelerSansTypes(coffre: unknown, ville: unknown, capacite: unknown): ChoixTransfert {
  return choisirObjets(coffre as Coffre, ville as string, capacite as number);
}

/** Fabrique un objet minimal dont seule compte la valeur à Port-Salant. */
function objet(poids: number, valeur: number): Objet {
  return { nom: "objet de test", poids, rarete: "commun", valeurs: { [ARRIVEE]: valeur } };
}

/** Fabrique un coffre de Brumeval avec les objets donnés. */
function coffreDe(objets: Objet[]): Coffre {
  return { id: 1, joueur: 1, ville: DEPART, objets };
}

/** Le choix vide : aucun objet, poids 0, valeur 0. */
const CHOIX_VIDE: ChoixTransfert = { indices: [], poidsTotal: 0, valeurTotale: 0 };

// =============================================================================
// Les tests
// =============================================================================

describe("l'instance de référence", () => {
  test("elle a la forme demandée par la fiche de cadrage", () => {
describe("les erreurs du contrat", () => {
  const coffreMalForme = { name: "TypeError", message: "Brique 4 : le coffre est mal formé" };
  const villePasChaine = {
    name: "TypeError",
    message: "Brique 4 : la ville d'arrivée doit être une chaîne",
  };
  const capacitePasNombre = {
    name: "TypeError",
    message: "Brique 4 : la capacité doit être un nombre",
  };
  const capaciteHorsBornes = {
    name: "RangeError",
    message: "Brique 4 : la capacité doit être un entier de 0 à 15500 hg",
  };

  test("un coffre mal formé : TypeError", () => {
```

### Réponse de l'agent (15:11:56 UTC)

Now I add the imports and the new tests.

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

Remplacer :
```
  type ChoixTransfert,
  type Coffre,
  type Objet,
} from "../src/contrat.ts";
```

Par :
```
  type ChoixTransfert,
  type Coffre,
  type Objet,
  POIDS_MAX_OBJET,
  VALEUR_MAX_OBJET,
} from "../src/contrat.ts";
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && cat >> tests/brique4.test.ts <<'EOF'

// =============================================================================
// Les plafonds du contrat, la forme des objets et l'ordre des vérifications
// =============================================================================

/**
 * Vérifie qu'une erreur est celle du contrat pour un objet fautif : du bon type
 * (TypeError ou RangeError) et dont le message commence par
 * « Brique 4 : l'objet d'indice <i> ».
 *
 * @param type le type d'erreur attendu
 * @param indice l'indice de l'objet fautif
 * @returns une fonction de validation pour assert.throws
 */
function erreurObjet(
  type: typeof TypeError | typeof RangeError,
  indice: number,
): (erreur: unknown) => boolean {
  return (erreur) =>
    erreur instanceof type &&
    erreur.constructor === type &&
    erreur.message.startsWith(`Brique 4 : l'objet d'indice ${indice}`);
}

describe("les plafonds de poids et de valeur", () => {
  // Pourquoi ces plafonds existent : un nombre JavaScript ne représente
  // exactement les entiers que jusqu'à 2^53 - 1 (Number.MAX_SAFE_INTEGER,
  // environ 9 × 10^15). Le glouton compare deux ratios par un produit en croix
  // (valeur de a × poids de b) : avec des valeurs proches de 2^53, ce produit
  // dépasse 2^53, il est arrondi, et deux ratios différents peuvent sembler
  // égaux (ou s'inverser) sans aucune erreur. Avec un poids d'au plus
  // POIDS_MAX_OBJET (10^6) et une valeur d'au plus VALEUR_MAX_OBJET (10^6),
  // tout produit en croix vaut au plus 10^12 : il reste exact.

  test("un objet au plafond exact est accepté", () => {
    // L'objet 0 pèse POIDS_MAX_OBJET (10^6 hg) : il ne rentre pas dans 15 500 hg.
    // L'objet 1 vaut VALEUR_MAX_OBJET (10^6 or) pour 3 hg : il est pris.
    const coffre = coffreDe([objet(POIDS_MAX_OBJET, 7), objet(3, VALEUR_MAX_OBJET)]);
    assert.deepEqual(choisirObjets(coffre, ARRIVEE, CAPACITE_MAX), {
      indices: [1],
      poidsTotal: 3,
      valeurTotale: VALEUR_MAX_OBJET,
    });
  });

  test("un poids d'une unité au-dessus du plafond : RangeError", () => {
    const coffre = coffreDe([objet(5, 9), objet(POIDS_MAX_OBJET + 1, 7)]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, CAPACITE_10_KG), erreurObjet(RangeError, 1));
  });

  test("une valeur d'une unité au-dessus du plafond : RangeError", () => {
    const coffre = coffreDe([objet(5, 9), objet(3, VALEUR_MAX_OBJET + 1)]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, CAPACITE_10_KG), erreurObjet(RangeError, 1));
  });

  test("seule la valeur de la ville d'arrivée est bornée : les autres villes ne sont pas lues", () => {
    const precieux: Objet = {
      nom: "objet de test",
      poids: 4,
      rarete: "commun",
      valeurs: { [DEPART]: VALEUR_MAX_OBJET + 1, [ARRIVEE]: 9 },
    };
    assert.deepEqual(choisirObjets(coffreDe([precieux]), ARRIVEE, CAPACITE_10_KG), {
      indices: [0],
      poidsTotal: 4,
      valeurTotale: 9,
    });
  });

  test("le cas du relecteur : des valeurs proches de 2^53 sont refusées, pas arrondies", () => {
    // Deux objets, capacité 7 hg :
    //   objet 0 : 7 hg, 9 007 199 254 740 988 or (à 3 près de 2^53 - 1)
    //   objet 1 : 5 hg, 6 433 713 753 386 421 or
    // Produits en croix : 9 007 199 254 740 988 × 5 et 6 433 713 753 386 421 × 7
    // dépassent tous deux 2^53 : ils sont arrondis, et le glouton peut ranger
    // les objets dans le mauvais ordre et rendre en silence un choix faussé.
    // Avec les plafonds, l'entrée est refusée : la valeur de l'objet 0 dépasse
    // VALEUR_MAX_OBJET, c'est la première faute trouvée (point 7 du contrat).
    const coffre = coffreDe([objet(7, 9007199254740988), objet(5, 6433713753386421)]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, 7), erreurObjet(RangeError, 0));
  });

  test("près des plafonds, les produits en croix restent exacts et l'ordre est juste", () => {
    // Deux objets aux ratios presque égaux, capacité 15 500 hg (un seul rentre) :
    //
    //   indice  poids (hg)  valeur (or)  ratio
    //     0       15 499     1 000 000   1 000 000 / 15 499 = 64,52029163171...
    //     1       11 384       734 499     734 499 / 11 384 = 64,52029163738...
    //
    // Produits en croix (exacts, sous 10^12 donc sous 2^53) :
    //   valeur 0 × poids 1 = 1 000 000 × 11 384 = 11 384 000 000
    //   valeur 1 × poids 0 =   734 499 × 15 499 = 734 499 × 15 000 + 734 499 × 499
    //                                           = 11 017 485 000 + 366 515 001
    //                                           = 11 384 000 001
    // L'objet 1 a le meilleur ratio, d'une seule unité sur le produit en croix.
    // Ordre du glouton : 1 puis 0. Il prend l'objet 1 (11 384 hg, il reste
    // 4 116 hg), puis l'objet 0 (15 499 hg) ne rentre plus.
    // Un ordre faux (plus grande valeur d'abord, ou plus petit indice) prendrait
    // l'objet 0 : indices [0], 15 499 hg, 1 000 000 or.
    const coffre = coffreDe([objet(15_499, 1_000_000), objet(11_384, 734_499)]);
    assert.deepEqual(choisirObjets(coffre, ARRIVEE, CAPACITE_MAX), {
      indices: [1],
      poidsTotal: 11_384,
      valeurTotale: 734_499,
    });
  });
});

describe("les objets mal formés", () => {
  test("un objet null ou qui est un nombre : TypeError qui nomme son indice", () => {
    for (const fautif of [null, 42, "épée", undefined]) {
      const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [objet(5, 9), fautif] };
      assert.throws(
        () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
        erreurObjet(TypeError, 1),
      );
    }
  });

  test("un tableau d'objets à trou : la case vide est un objet mal formé", () => {
    const objets: Objet[] = [objet(5, 9), objet(6, 11), objet(7, 13)];
    delete objets[1]; // un trou à l'indice 1 : objets[1] vaut undefined
    assert.throws(
      () => choisirObjets(coffreDe(objets), ARRIVEE, CAPACITE_10_KG),
      erreurObjet(TypeError, 1),
    );
  });

  test("des valeurs absentes, null ou qui ne sont pas un objet : TypeError", () => {
    const fautifs: unknown[] = [
      { nom: "x", poids: 4, rarete: "commun" }, // pas de champ valeurs
      { nom: "x", poids: 4, rarete: "commun", valeurs: null },
      { nom: "x", poids: 4, rarete: "commun", valeurs: 12 },
      { nom: "x", poids: 4, rarete: "commun", valeurs: "Port-Salant" },
    ];
    for (const fautif of fautifs) {
      const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [objet(5, 9), fautif] };
      assert.throws(
        () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
        erreurObjet(TypeError, 1),
      );
    }
  });
});

describe("l'ordre des sept vérifications du contrat", () => {
  /** Un objet sans valeur à Port-Salant : la ville d'arrivée lui est inconnue. */
  const sansArrivee: Objet = {
    nom: "objet de test",
    poids: 4,
    rarete: "commun",
    valeurs: { [DEPART]: 9 },
  };
  const villeInconnue = {
    name: "RangeError",
    message: `Brique 4 : ville inconnue « ${ARRIVEE} »`,
  };

  test("la forme d'un objet (point 5) passe avant la ville inconnue (point 6)", () => {
    // L'objet 0 ne connaît pas Port-Salant, l'objet 1 est null : la forme d'abord.
    const coffre = { id: 1, joueur: 1, ville: DEPART, objets: [sansArrivee, null] };
    assert.throws(
      () => appelerSansTypes(coffre, ARRIVEE, CAPACITE_10_KG),
      erreurObjet(TypeError, 1),
    );
  });

  test("la ville inconnue, même sur le dernier objet, passe avant un poids faux sur le premier", () => {
    // L'objet 0 a un poids nul (point 7), le dernier ne connaît pas Port-Salant (point 6).
    const coffre = coffreDe([objet(0, 10), objet(5, 9), sansArrivee]);
    assert.throws(() => choisirObjets(coffre, ARRIVEE, CAPACITE_10_KG), villeInconnue);
  });

  test("tout est vérifié avant le calcul, même avec une capacité nulle", () => {
    // Une capacité nulle rend d'habitude un choix vide, mais les fautes du coffre
    // se signalent d'abord.
    assert.throws(() => choisirObjets(coffreDe([sansArrivee]), ARRIVEE, 0), villeInconnue);
    assert.throws(
      () => choisirObjets(coffreDe([objet(5, 9), objet(0, 10)]), ARRIVEE, 0),
      erreurObjet(RangeError, 1),
    );
    assert.throws(
      () => appelerSansTypes(coffreDe([objet(5, 9), null as unknown as Objet]), ARRIVEE, 0),
      erreurObjet(TypeError, 1),
    );
    assert.throws(
      () => choisirObjets(coffreDe([objet(5, VALEUR_MAX_OBJET + 1)]), ARRIVEE, 0),
      erreurObjet(RangeError, 0),
    );
  });
});
EOF
npx biome check --write tests/brique4.test.ts; npm run lint 2>&1 | tail -4; npm run types 2>&1 | tail -6
```

Résultat :

```
Checked 1 file in 35ms. No fixes applied.
> nuit-blanche-studio@1.0.0 lint
> biome check .

Checked 26 files in 10ms. No fixes applied.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 1 file you've previously read: ../issue-6/tests/brique4.test.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && grep -n '"test"' package.json; npm test 2>&1 | grep -E "^\s*(✔|✖|▶|ℹ)" | head -90
```

Résultat :

```
11:    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
▶ aImplementer, l'aide des fonctions vides
  ✔ fabriquer la fonction vide ne lève rien (0.432792ms)
  ✔ l'appeler lève une erreur qui nomme la pièce et son issue (0.413458ms)
  ✔ les arguments donnés à la fonction vide ne changent rien (0.067084ms)
  ✔ chaque pièce garde son propre nom et son propre numéro (0.071459ms)
✔ aImplementer, l'aide des fonctions vides (1.704125ms)
▶ la reproductibilité
  ✔ même graine et même flux donnent la même suite (1.358ms)
  ✔ deux graines voisines donnent des suites différentes (0.0905ms)
  ✔ les premiers tirages sont figés, sur toute machine (0.093708ms)
  ✔ la graine 0 et la plus grande graine sont acceptées (0.06425ms)
✔ la reproductibilité (2.342666ms)
▶ les flux
  ✔ deux flux de la même graine donnent des suites différentes (0.063792ms)
  ✔ tirer plus dans un flux ne change pas l'autre (0.38675ms)
✔ les flux (0.512667ms)
▶ les réels
  ✔ ils sont dans [0, 1) et couvrent tout l'intervalle (1.289417ms)
✔ les réels (1.336042ms)
▶ les entiers
  ✔ ils respectent leurs bornes, bornes comprises (4.313375ms)
  ✔ des bornes négatives marchent aussi (0.294583ms)
  ✔ des bornes égales donnent toujours cette valeur (0.067708ms)
✔ les entiers (4.7785ms)
▶ la chance
  ✔ une probabilité nulle ne réussit jamais, une probabilité 1 toujours (0.441041ms)
  ✔ sur 10 000 tirages, une chance de 30 % réussit environ 3 000 fois (1.161458ms)
✔ la chance (1.655333ms)
▶ choisir et mélanger
  ✔ choisir rend un élément de la liste, et chacun peut sortir (0.388625ms)
  ✔ mélanger rend une permutation sans modifier l'entrée (0.122667ms)
  ✔ mélanger une liste vide ou d'un élément (0.040625ms)
✔ choisir et mélanger (0.609167ms)
▶ le choix pondéré
  ✔ chaque valeur sort selon son poids : 60, 28, 10, 2 (5.168042ms)
  ✔ un poids nul ne sort jamais, des poids à virgule marchent (1.2765ms)
  ✔ il consomme un seul tirage, comme choisir (0.042541ms)
  ✔ l'ajouter n'a pas changé les autres tirages (0.035875ms)
✔ le choix pondéré (6.594375ms)
▶ les erreurs explicites
  ✔ une graine non entière, négative, trop grande ou absurde (0.3415ms)
  ✔ un flux qui n'est pas une chaîne, ou vide (0.064416ms)
  ✔ des bornes inversées, non entières ou trop écartées (0.106667ms)
  ✔ une probabilité hors de [0, 1] (0.103709ms)
  ✔ choisir dans une liste vide, ou dans autre chose qu'une liste (0.142291ms)
  ✔ mélanger autre chose qu'une liste (0.054459ms)
  ✔ un choix pondéré mal formé (0.252542ms)
✔ les erreurs explicites (1.166417ms)
▶ l'instance de référence
  ✔ elle a la forme demandée par la fiche de cadrage (0.643042ms)
  ✔ la force brute trouve le meilleur choix calculé à la main (64 combinaisons) (0.675958ms)
  ✔ le glouton à 100 hg n'atteint que 74,5 % du meilleur choix : l'épée le piège (0.06ms)
  ✔ premi
[… 2521 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && npm test 2>&1 | grep -E "^\s*(✔|✖|▶|ℹ)" | sed -n '90,140p'
```

Résultat :

```
  ✔ un objet null ou qui est un nombre : TypeError qui nomme son indice (0.127083ms)
  ✔ un tableau d'objets à trou : la case vide est un objet mal formé (0.055041ms)
  ✔ des valeurs absentes, null ou qui ne sont pas un objet : TypeError (0.10425ms)
✔ les objets mal formés (0.352292ms)
▶ l'ordre des sept vérifications du contrat
  ✔ la forme d'un objet (point 5) passe avant la ville inconnue (point 6) (0.067333ms)
  ✔ la ville inconnue, même sur le dernier objet, passe avant un poids faux sur le premier (0.057042ms)
  ✖ tout est vérifié avant le calcul, même avec une capacité nulle (0.169417ms)
✖ l'ordre des sept vérifications du contrat (0.344625ms)
▶ la détection elle-même
  ✔ trouve un tirage aléatoire et donne sa ligne (1.839209ms)
  ✔ trouve Math random par crochets et par déstructuration (0.089292ms)
  ✔ trouve chaque aléa de crypto (0.077875ms)
  ✔ trouve chaque lecture d'horloge (0.210417ms)
  ✔ ne se déclenche pas sur un texte sain (0.069334ms)
  ✔ inspecte les extensions .ts, .mts, .js et .mjs (0.30075ms)
  ✔ un dossier absent donne une liste vide (0.067708ms)
  ✔ ce fichier est sain (0.34875ms)
✔ la détection elle-même (3.78875ms)
▶ le dépôt
  ✔ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (7.815375ms)
  ✔ aucune lecture d'horloge dans les briques ni dans le générateur (1.047417ms)
  ✔ chaque fichier .ts de src/ et bench/ se charge, pour la couverture (18.264333ms)
✔ le dépôt (27.233583ms)
▶ analyserArguments
  ✔ une graine et une échelle (1.046208ms)
  ✔ moyenne et grande sont prévues au sprint 2 (0.329125ms)
  ✔ une graine qui n'est pas un entier de 0 à 2^32 - 1 (0.121375ms)
  ✔ une échelle inconnue (0.092917ms)
  ✔ trop ou pas assez d'arguments (0.085792ms)
✔ analyserArguments (2.414834ms)
▶ fabriquerDonnees
  ✔ chaque module reçoit son propre flux et les volumes de l'échelle (0.362083ms)
  ✔ le résultat a une propriété par fichier (0.082917ms)
  ✔ un module vide arrête tout en nommant son issue (0.093625ms)
✔ fabriquerDonnees (0.622541ms)
▶ versJson
  ✔ un tableau s'écrit un élément par ligne (0.09375ms)
  ✔ un objet s'écrit indenté : la carte se lit ligne par ligne (0.119208ms)
✔ versJson (0.2725ms)
▶ ecrireDonnees
  ✔ écrit exactement un fichier par sorte d'objet, dans un dossier créé au besoin (1.228542ms)
  ✔ même graine, mêmes octets ; autre graine, autres octets (3.383416ms)
✔ ecrireDonnees (4.692833ms)
▶ generer
  ✔ fabrique puis écrit les données d'une échelle dans un dossier (0.726208ms)
  ✔ refuse une échelle sans volumes, sans rien écrire (0.070709ms)
✔ generer (0.859791ms)
▶ principal, la commande npm run generer
  ✔ le dossier par défaut est data/<échelle>/ à la racine du dépôt (1.067125ms)
  ✔ une erreur d'usage donne le message, l'usage et le code 2 (0.121333ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && node --test --test-reporter=spec --test-name-pattern="capacité nulle" tests/brique4.test.ts 2>&1 | grep -A12 "✖ tout est" | head -14
```

Résultat :

```
  ✖ tout est vérifié avant le calcul, même avec une capacité nulle (0.664208ms)
✖ l'ordre des sept vérifications du contrat (0.776958ms)
ℹ tests 2
ℹ suites 2
ℹ pass 1
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 90.695833

✖ failing tests:

--
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && node --test --test-reporter=spec --test-name-pattern="capacité nulle" tests/brique4.test.ts 2>&1 | sed -n '/failing tests/,$p' | head -20
```

Résultat :

```
✖ failing tests:

test at tests/brique4.test.ts:717:3
✖ tout est vérifié avant le calcul, même avec une capacité nulle (0.62925ms)
  AssertionError [ERR_ASSERTION]: Missing expected exception.
      at TestContext.<anonymous> (file://~/Desktop/M2%20EFREI/Algorithmie%20comparative/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts:729:12)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.start (node:internal/test_runner/test:1262:17)
      at node:internal/test_runner/test:1903:71
      at node:internal/per_context/primordials:504:82
      at new Promise (<anonymous>)
      at new SafePromise (node:internal/per_context/primordials:478:3)
      at node:internal/per_context/primordials:504:9
      at Array.map (<anonymous>) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: undefined,
    operator: 'throws',
    diff: 'simple'
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

Résultat :

```
716	
717	  test("tout est vérifié avant le calcul, même avec une capacité nulle", () => {
718	    // Une capacité nulle rend d'habitude un choix vide, mais les fautes du coffre
719	    // se signalent d'abord.
720	    assert.throws(() => choisirObjets(coffreDe([sansArrivee]), ARRIVEE, 0), villeInconnue);
721	    assert.throws(
722	      () => choisirObjets(coffreDe([objet(5, 9), objet(0, 10)]), ARRIVEE, 0),
723	      erreurObjet(RangeError, 1),
724	    );
725	    assert.throws(
726	      () => appelerSansTypes(coffreDe([objet(5, 9), null as unknown as Objet]), ARRIVEE, 0),
727	      erreurObjet(TypeError, 1),
728	    );
729	    assert.throws(
730	      () => choisirObjets(coffreDe([objet(5, VALEUR_MAX_OBJET + 1)]), ARRIVEE, 0),
731	      erreurObjet(RangeError, 0),
732	    );
733	  });
734	});
735	
```

### Réponse de l'agent (15:12:49 UTC)

Only the ceiling assertion (point 1) fails here. I move it into the ceilings group so the ordering test reflects point 5 alone.

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

Remplacer :
```
      erreurObjet(TypeError, 1),
    );
    assert.throws(
      () => choisirObjets(coffreDe([objet(5, VALEUR_MAX_OBJET + 1)]), ARRIVEE, 0),
      erreurObjet(RangeError, 0),
    );
  });
});
```

Par :
```
      erreurObjet(TypeError, 1),
    );
  });
});
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts`

Remplacer :
```
  test("seule la valeur de la ville d'arrivée est bornée
```

Par :
```
  test("une valeur au-dessus du plafond est refusée même avec une capacité nulle", () => {
    // Tout est vérifié avant le calcul : une capacité nulle ne dispense pas du point 7.
    assert.throws(
      () => choisirObjets(coffreDe([objet(5, VALEUR_MAX_OBJET + 1)]), ARRIVEE, 0),
      erreurObjet(RangeError, 0),
    );
  });

  test("seule la valeur de la ville d'arrivée est bornée
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-6/tests/brique4.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && npx biome check --write tests/brique4.test.ts >/dev/null; npm run lint 2>&1 | tail -2; npm run types 2>&1 | tail -3; npm test 2>&1 | grep -E "✖|ℹ (tests|pass|fail)" | sort -u
```

Résultat :

```
Checked 1 file in 8ms. No fixes applied.

Checked 26 files in 8ms. No fixes applied.
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit

  ✖ le cas du relecteur : des valeurs proches de 2^53 sont refusées, pas arrondies (0.107584ms)
  ✖ un poids d'une unité au-dessus du plafond : RangeError (0.442291ms)
  ✖ une valeur au-dessus du plafond est refusée même avec une capacité nulle (0.076625ms)
  ✖ une valeur d'une unité au-dessus du plafond : RangeError (0.092125ms)
ℹ fail 4
✖ failing tests:
✖ le cas du relecteur : des valeurs proches de 2^53 sont refusées, pas arrondies (0.107584ms)
✖ les plafonds de poids et de valeur (1.091583ms)
ℹ pass 104
ℹ tests 108
✖ un poids d'une unité au-dessus du plafond : RangeError (0.442291ms)
✖ une valeur au-dessus du plafond est refusée même avec une capacité nulle (0.076625ms)
✖ une valeur d'une unité au-dessus du plafond : RangeError (0.092125ms)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-6" && git status --short && git add tests/brique4.test.ts && git commit -q --author="Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com>" -F - <<'EOF'
test(brique4): plafonds, ordre des vérifications, objets mal formés

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -4 && git push 2>&1 | tail -1
```

Résultat :

```
 M tests/brique4.test.ts
fe9e426 test(brique4): plafonds, ordre des vérifications, objets mal formés
6fe3f20 Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/6-brique4-transfert
b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
   9fa074f..fe9e426  feat/6-brique4-transfert -> feat/6-brique4-transfert
```

### Réponse de l'agent (15:13:19 UTC)

J'ai ajouté les tests demandés par le relecteur et poussé le commit `fe9e426`. `npm test` est rouge sur 4 tests, tous des points 1 et 2 : le code n'a encore aucun plafond, et chaque échec est « Missing expected exception ». Je n'ai trouvé aucune vraie faute dans le code de la brique.

**Branche et fichiers.** Seul `tests/brique4.test.ts` a changé. Commit `test(brique4): plafonds, ordre des vérifications, objets mal formés`, auteur Maxime Caville, seule ligne de pied `Co-Authored-By`, poussé sur `feat/6-brique4-transfert`. `npm run lint` et `npm run types` passent. Sur toute la suite, 104 tests passent et 4 échouent, sur 108.

## Rouges (4)

- **Plafonds :**
  - un poids d'une unité au-dessus du plafond (`POIDS_MAX_OBJET + 1`) ;
  - une valeur d'une unité au-dessus du plafond (`VALEUR_MAX_OBJET + 1`) ;
  - une valeur au-dessus du plafond, avec une capacité nulle. Je l'ai sortie du test d'ordre (point 5) pour que ce test ne soit rouge qu'à cause des plafonds.
- **Le cas du relecteur :** deux objets (7 hg, 9 007 199 254 740 988 or) et (5 hg, 6 433 713 753 386 421 or), capacité 7. On attend la `RangeError` de la valeur trop grande sur l'objet d'indice 0. Le commentaire explique pourquoi les plafonds existent : au-delà de 2^53, un produit en croix est arrondi et peut fausser l'ordre sans aucune erreur.

## Verts (nouveaux)

- **Plafonds :** un objet au plafond exact est accepté. Une valeur au-dessus du plafond dans une autre ville que celle d'arrivée est ignorée, puisque le point 7 dit que les autres villes ne sont pas lues.
- **Produits en croix exacts :**
  - Deux objets, capacité 15 500 hg :
    - objet 0 : 15 499 hg, 1 000 000 or ;
    - objet 1 : 11 384 hg, 734 499 or.
  - Les deux produits en croix valent 11 384 000 000 et 11 384 000 001. L'objet 1 passe donc d'abord, à une unité près, et le glouton rend `[1]`, 11 384 hg, 734 499 or.
  - Un ordre faux rendrait `[0]`.
  - Je n'ai pas pu prendre des poids proches de 10^6 : la capacité est plafonnée à 15 500 hg, et l'ordre de deux objets qui ne rentrent pas ne se voit pas dans le résultat. Les valeurs, elles, sont près de 10^6.
- **Objets mal formés :** un objet `null`, un nombre, une chaîne, `undefined`, une case vide dans le tableau, des `valeurs` absentes, `null`, nombre ou chaîne. Chaque cas lève une `TypeError` dont le message commence par « Brique 4 : l'objet d'indice 1 ».
- **Ordre des vérifications :**
  - la forme d'un objet passe avant la ville inconnue ;
  - la ville inconnue, même sur le dernier objet, passe avant un poids nul sur le premier ;
  - avec une capacité nulle, une ville inconnue, un poids nul ou un objet `null` lèvent quand même leur erreur.
- **Anciens tests :** les 24 tests du premier commit sont désormais tous verts avec le glouton de l'agent de code.

## Doutes et écarts

- **Pas d'écart sur le contrat :** le code de l'agent de code range la forme des objets avant la ville, et le contrat corrigé dit la même chose. Je n'ai pas touché au code de la brique.
- **Commentaire à mettre à jour :** dans `glouton.ts`, le commentaire de `comparerParRatio` parle encore d'une limite à 2^53 « très loin des valeurs du jeu ». Il faudra le corriger pour citer les plafonds quand le code les ajoutera.

**Ligne proposée pour `JOURNAL_IA.md` :** « 2026-12-02 | Brique 4 | Agent de tests, demande du relecteur : plafonds de poids et de valeur, cas proche de 2^53, produits en croix exacts près des plafonds, objets mal formés, ordre des 7 vérifications | Gardé : tout | Rejeté : des poids proches de 10^6 pour l'ordre du glouton (l'ordre ne se voit pas au-delà de la capacité maximale de 15 500 hg) | Erreur trouvée : aucune dans le code ; un commentaire de `glouton.ts` est à mettre à jour. »
