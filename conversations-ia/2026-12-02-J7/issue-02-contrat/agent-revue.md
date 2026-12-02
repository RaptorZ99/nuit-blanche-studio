# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : xhigh
- Issue : #2 - Contrat entre les briques, fonctions vides et commande unique
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:56:06 UTC)

Tu es l'**agent relecteur** de la pull request #17 (issue #2 : le contrat entre les briques, les fonctions vides, l'aléa, l'entrée du générateur et la commande unique) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion, et c'est la plus importante de la séance : cinq briques sont déjà écrites contre ce contrat, quatre autres tickets en partent en ce moment. Le temps est compté : vise 10 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent relecteur, comment publier ton verdict et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où regarder

Worktree de la branche `feat/2-contrat-briques-vides` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt. Le diff à relire : `git diff origin/main...HEAD`.

## Ce que tu fais

1. Lis `gh issue view 2 -R RaptorZ99/nuit-blanche-studio` (critères et décisions de conception), puis le cadrage en entier : `CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `README.md`, `CLAUDE.md`, `CONTRIBUTING.md`.
2. **Le contrat `src/contrat.ts` contre le cadrage, ligne à ligne.** Chaque sorte d'objet de la section « Les données » du cahier des charges a-t-elle son type, avec tous ses champs ? Les constantes sont-elles celles du cadrage (budgets 5, 5, 20, 5 ms ; 400 tours ; coûts plaine 1, forêt 3, colline 5, marais 8, eau et montagne infranchissables ; montures 500, 2 000, 4 500, 15 500 hg ; volumes de la petite échelle ; pseudo de 3 à 16 caractères ; roue de 12 000 tours) ? Un seuil, un volume ou une approche a-t-il été changé ou inventé ? Les signatures permettent-elles les approches B et C de la fiche (index de trigrammes, pg_trgm ; file à seaux, tri complet ; A* ; programmation dynamique, backtracking) sans casser le contrat ? L'auteur signale que pg_trgm est asynchrone alors que la brique 1 est synchrone : dis ce que cela coûtera.
3. **La cohérence interne du contrat.** Les agents qui ont écrit les briques ont trouvé ces ambiguïtés ; pour chacune, dis ce que le contrat devrait dire, en une phrase, en restant compatible avec ce que les briques font déjà :
   - brique 2 : reporter ou annuler une minuterie inconnue avec une échéance déjà passée (la brique rend `false`) ; ordre des deux erreurs d'`armer` quand la minuterie est en cours et que l'échéance est passée (la brique dit « déjà en cours » d'abord) ;
   - brique 3 : départ et arrivée sur la même case infranchissable (la brique rend le coût 0 et la case) ; dimension de carte qui n'est pas un nombre (la brique lève une `TypeError`) ;
   - brique 4 : ordre entre « ville inconnue » et « objet mal formé » (la brique vérifie la forme de tout le coffre, puis la ville, puis poids et valeurs) ; les produits en croix du glouton ne sont exacts que sous 2^53 alors que le contrat ne plafonne ni les valeurs ni les poids : faut-il des plafonds dans le contrat, lesquels ?
   - harness : une valeur qui n'est pas un nombre dans une série lève-t-elle une `RangeError` ou une `TypeError` (le test attend `RangeError`) ; l'expression régulière des noms de fichier accepte `a..b.csv` alors que le texte dit « pas de .. » (le harness le refuse).
   Cherche les autres contradictions du même genre.
4. **L'aléa `bench/generateur/alea.ts`** : est-il vraiment reproductible et indépendant de la plate-forme ? Deux flux sont-ils indépendants ? Le tirage d'un entier est-il sans biais visible et correct aux bornes (intervalle d'une seule valeur, intervalle de 2^32 valeurs) ? Le tirage pondéré est-il juste (poids nuls au milieu, un seul poids non nul, dernier élément) ? Le mélange est-il une vraie permutation uniforme ? Essaie de le casser.
5. **`bench/generer.ts` et `bench/tout.ts`** : lance les commandes (`npm run generer -- 2026 petite`, `npm run tout -- petite`, et leurs formes fautives : sans argument, trop d'arguments, graine négative, à virgule, énorme, échelle en majuscules, `moyenne`, `grande`, un chemin à la place de l'échelle). Messages clairs ? Codes de sortie ? Rien n'est écrit quand ça échoue ? L'écriture des fichiers est-elle identique à l'octet près d'un lancement à l'autre ? Les fichiers lancés en ligne de commande sont-ils protégés par `import.meta.main` ?
6. **Le socle touché par cette pull request** : le script `test` lance Node sans `tsx` (pour une couverture juste) ; vérifie avec un fichier jetable que le seuil mord et que les lignes annoncées sont les vraies. L'option `noUncheckedIndexedAccess` de `tsconfig.json` (ajoutée par le ticket du socle) a forcé les auteurs des briques à écrire des `as number` et des gardes `=== undefined` jusque dans des boucles chaudes : dis si tu recommandes de la retirer, au regard de la règle du projet « du code simple, que le responsable peut modifier en direct devant le jury ».
7. Les critères d'acceptation de l'issue un par un, les commentaires pédagogiques, l'ordre des commits (tests avant code), `npm run verifier`.

Publie ton verdict dans la pull request #17. Classe chaque problème : « bloquant » (à corriger avant fusion), « à corriger dans cette pull request si c'est rapide », « à reporter ». Rends-moi le verdict, la liste de ce que l'auteur doit changer (fichier, ligne, texte proposé), et ce que tu n'as pas pu vérifier.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git fetch -q origin && git status -sb | head -3 && git log --oneline origin/main..HEAD && git diff --stat origin/main...HEAD && gh issue view 2 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
## feat/2-contrat-briques-vides...origin/feat/2-contrat-briques-vides
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
95f92a7 test(contrat): aide des fonctions vides et aléa à graine
 CLAUDE.md                       |   1 +
 CONTRIBUTING.md                 |   2 +
 bench/generateur/alea.ts        | 246 +++++++++++
 bench/generateur/brique1.ts     |  14 +
 bench/generateur/brique2.ts     |  14 +
 bench/generateur/brique3.ts     |  14 +
 bench/generateur/brique4.ts     |  14 +
 bench/generer.ts                | 309 ++++++++++++++
 bench/harness.ts                |  27 ++
 bench/tout.ts                   | 290 +++++++++++++
 package.json                    |   5 +-
 src/a-implementer.ts            |  29 ++
 src/brique1-recherche/.gitkeep  |   0
 src/brique1-recherche/index.ts  |  14 +
 src/brique2-minuteries/.gitkeep |   0
 src/brique2-minuteries/index.ts |  14 +
 src/brique3-chemins/.gitkeep    |   0
 src/brique3-chemins/index.ts    |  14 +
 src/brique4-transfert/.gitkeep  |   0
 src/brique4-transfert/index.ts  |  14 +
 src/contrat.ts                  | 905 ++++++++++++++++++++++++++++++++++++++++
 src/serveur/.gitkeep            |   0
 src/serveur/index.ts            |  20 +
 tests/.gitkeep                  |   0
 tests/a-implementer.test.ts     |  40 ++
 tests/alea.test.ts              | 259 ++++++++++++
 tests/generer.test.ts           | 275 ++++++++++++
 tests/tout.test.ts              | 263 ++++++++++++
 tsconfig.json                   |   1 +
 29 files changed, 2783 insertions(+), 1 deletion(-)
title:	Contrat entre les briques, fonctions vides et commande unique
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
number:	2
--
## Contexte

Règle d'or de la séance du 2 décembre (J7) : « Le contrat d'abord : un fichier dit ce que chaque brique reçoit et rend ; chaque brique existe, vide, déjà appelée par la commande unique. » Tant que ce ticket n'est pas fusionné, deux agents ne peuvent pas travailler en même temps sans se marcher dessus.

## Objectif

Un contrat écrit, une fonction vide pour tout ce qui reste à écrire, et la commande unique `npm run tout -- petite` qui les appelle déjà. Les tickets suivants ne modifient plus que leur dossier.

## Critères d'acceptation

- `src/contrat.ts` : un type par sorte d'objet de la section « Les données » du cahier des charges, les types des résultats, la signature de chaque briq
[… 5285 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && wc -l CAHIER_DES_CHARGES.md FICHE_DE_CADRAGE.md README.md CONTRIBUTING.md CLAUDE.md && cat CAHIER_DES_CHARGES.md
```

Résultat :

```
      88 CAHIER_DES_CHARGES.md
     125 FICHE_DE_CADRAGE.md
      66 README.md
      87 CONTRIBUTING.md
      62 CLAUDE.md
     428 total
# Cahier des charges 1 - Nuit Blanche Studio, le serveur d'un jeu de rôle en ligne

## Le contexte

Nuit Blanche Studio est un studio bordelais de quinze personnes qui exploite Terres d'Estuaire, un jeu de rôle en ligne où tous les joueurs partagent le même monde : 500 000 comptes et 50 000 joueurs connectés au pic du vendredi à 21 h. Le serveur recalcule le monde vingt fois par seconde, un tour toutes les 50 ms.
Le vendredi soir, des tours dépassent déjà ce budget. À la sortie de la dernière extension, 120 000 joueurs se sont connectés et les tours sont montés à 300 ms : monstres figés, potions qui ne s'arrêtaient plus, recherche d'amis qui ne trouvait pas « Brumelame » tapé « Brumlame ».
L'extension Grande Marée, prévue fin 2027, vise dix fois plus de joueurs qu'aujourd'hui.
Vous êtes l'équipe Les Loubards.

## La question du client

Le directeur technique : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »

## Les mots d'abord

- Un compte est un joueur inscrit ; un joueur connecté est un compte en train de jouer.
- Un pseudo est le nom qu'un joueur s'est choisi, unique dans le jeu, de 3 à 16 caractères (lettres, chiffres, tiret bas).
- Un tour est un recalcul complet du monde par le serveur : il y en a vingt par seconde, soit un toutes les 50 ms.
- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour les transferts, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
- « Pour 95 tours sur 100 » veut dire que 95 % des tours rejoués respectent le seuil : c'est ce que ressentent les joueurs au pic, mieux qu'une moyenne.
- Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, une récolte qui repousse, la remise à zéro quotidienne. Son échéance est le tour où elle se déclenche.
- Armer une minuterie, c'est la lancer ; la reporter, c'est changer son échéance (une potion bue une deuxième fois, un sort interrompu) ; l'annuler, c'est la retirer (un joueur qui se déconnecte).
- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
- Le coût d'un pas est le coût de la case où l'on entre : plaine 1, forêt 3, colline 5, marais 8 ; l'eau et la montagne sont infranchissables. Un monstre se déplace vers les quatre cases voisines. Aller de la plaine au marais coûte 8 et revenir coûte 1 : le réseau des cases est orienté.
- Un monstre en chasse poursuit un joueur ; il recalcule son chemin quand le joueur s'est déplacé.
- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-dire le nombre d'objets r
[… 6423 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat FICHE_DE_CADRAGE.md README.md
```

Résultat :

```
# Fiche de cadrage - Les Loubards

Algorithmie comparative - M2 Dev Manager Full Stack - EFREI Bordeaux - 2026-2027 - Alexandre STOPPINI

## 1. L'équipe

- Nom de l'équipe : Les Loubards
- Adresse du dépôt : https://github.com/RaptorZ99/nuit-blanche-studio

| Prénom et nom | Brique dont il ou elle est responsable |
| --- | --- |
| Louis Scarfone | Brique 1, retrouver un joueur ; brique 2, les minuteries |
| Alexandre Duro | Brique 3, la poursuite des monstres |
| Maxime Caville | Brique 4, les transferts entre villes |

## 2. Le sujet

- Le sujet choisi : 1, le sujet libre.
- Le client : Nuit Blanche Studio, studio bordelais qui exploite Terres d'Estuaire, un jeu de rôle en ligne à monde unique (500 000 comptes, 50 000 joueurs connectés au pic).
- Sa question : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
- Ce que l'application vise à lui faire gagner : tenir les tours de 50 ms au pic d'aujourd'hui (50 000 joueurs), et lui dire, chiffre à l'appui, à partir de combien de joueurs il lui faudra un deuxième serveur avant l'extension Grande Marée.

Notre cahier des charges est dans `CAHIER_DES_CHARGES.md`, à la racine du dépôt.

## 3. Les données

- D'où elles viennent : notre générateur, dans `bench/generer.ts`, écrit avec le prompt du sujet 1 (`PROMPT_GENERATEUR.md`) ; sa graine : 2026. Il produit les comptes et les recherches, les minuteries et leurs événements, la carte et les demandes de chemin, les coffres de banque et les demandes de transfert.
- Données ouvertes : aucune, tout est généré, carte comprise.

| Échelle | Ce qu'elle représente | Les volumes |
| --- | --- | --- |
| Petite | le serveur de test du studio | 5 000 joueurs connectés, 50 000 comptes, carte de 128 x 128 cases |
| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 joueurs connectés, 500 000 comptes, carte de 512 x 512 cases |
| Grande | l'extension Grande Marée | 500 000 joueurs connectés, 5 000 000 de comptes, carte de 2 048 x 2 048 cases |

Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic.

## 4. Les quatre briques

Le budget du tour, fixé par le client : 20 ms pour les chemins, 5 ms pour les recherches, 5 ms pour les minuteries, 5 ms pour les transferts, 15 ms pour le reste du jeu.

### Brique 1 - Retrouver : retrouver un joueur par son pseudo

| | |
| --- | --- |
| Le besoin du client, en une phrase | Retrouver le compte dont un joueur tape le pseudo, même avec une faute, pour l'ajouter en ami ou le signaler. |
| Le critère d'acceptation | Pour 95 tours sur 100, les recherches du tour en moins de 5 ms ; le bon compte parmi les 10 propositions pour 95 saisies avec une faute sur 100. |
| La taille du problème aux trois échelles | petite : 50 000 comptes, une recherche tous les 5 tours ; moyenne : 500 000 comptes, 2 recherches par tour ; grande : 5 000 000 de comptes, 20 recherches par tour |
| Approche A | distance de Levenshtein en force brute, contre tous les pseudos |
| Approche B | index de trigr
[… 14023 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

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
41	
42	/** Le serveur recalcule le monde vingt fois par seconde. */
43	export const TOURS_PAR_SECONDE = 20;
44	
45	/** Durée d'un tour, en millisecondes : 1 000 / 20. */
46	export const DUREE_TOUR_MS = 50;
47	
48	/**
49	 * Une valeur par brique : un temps, un budget, une somme de contrôle...
50	 *
51	 * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
52	 * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53	 * entre villes (brique 4).
54	 */
55	export interface ParBrique {
56	  recherches: number;
57	  minuteries: n
[… 36895 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git diff origin/main...HEAD -- package.json tsconfig.json CLAUDE.md CONTRIBUTING.md && cat package.json tsconfig.json biome.json && cat bench/generateur/alea.ts
```

Résultat :

```
diff --git a/CLAUDE.md b/CLAUDE.md
index 174bef0..84972d1 100644
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ -34,6 +34,7 @@ Ces commandes se créent au fil des tickets. Quand une commande change, on met l
 - `npm test` passe avant de dire que c'est fini.
 - On explique en français simple ce qui a été fait (ce que fait chaque fonction, sa complexité, ses cas limites), et on propose la ligne du `JOURNAL_IA.md`.
 - Chacun reste dans le dossier de sa brique. Un changement dans un fichier commun (`package.json`, harness, générateur, `src/serveur/`) se signale.
+- La règle du cours : « ne modifie que le dossier de ta brique ». Chaque fichier partagé a un propriétaire, listé dans `CONTRIBUTING.md` (« Propriétaires des fichiers partagés ») ; on ne le modifie que par un ticket dédié.
 - On ne commite pas sans qu'on le demande. Les messages sont courts, en français, et ne mentionnent jamais la session de l'IA.
 
 ## Les règles du code
diff --git a/CONTRIBUTING.md b/CONTRIBUTING.md
index fbfc5cc..cd85756 100644
--- a/CONTRIBUTING.md
+++ b/CONTRIBUTING.md
@@ -35,6 +35,8 @@ Pourquoi ce seuil de couverture : notre code est fait de fonctions pures, sans e
 
 La couverture de Node ne compte que les fichiers chargés pendant les tests. Pour qu'un fichier sans test fasse quand même baisser le chiffre, `tests/depot.test.ts` importe chaque fichier `.ts` de `src/` et de `bench/`.
 
+Les tests passent par Node seul, sans `tsx` : Node 24 retire lui-même les types, sans rien déplacer, donc la couverture compte les vraies lignes du `.ts` (avec `tsx`, elle comptait des commentaires ou numérotait le code transpilé). `erasableSyntaxOnly`, dans `tsconfig.json`, refuse la syntaxe que Node ne sait pas retirer (énumérations, propriétés de paramètre) ; `tsx` reste pour les scripts `generer`, `bench` et `tout`.
+
 ## Validation gate (avant fusion)
 
 Un agent relecteur, différent de l'agent auteur, relit la pull request. Il vérifie que le travail suit le cadrage (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `BACKLOG.md`) et la définition de fini, puis il écrit son verdict dans la pull request.
diff --git a/package.json b/package.json
index 212e871..591e76e 100644
--- a/package.json
+++ b/package.json
@@ -8,7 +8,10 @@
     "node": ">=24"
   },
   "scripts": {
-    "test": "node --enable-source-maps --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
+    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
+    "generer": "tsx bench/generer.ts",
+    "bench": "node --expose-gc --import tsx bench/harness.ts",
+    "tout": "node --expose-gc --import tsx bench/tout.ts",
     "lint": "biome check .",
     
[… 13138 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat bench/generer.ts
```

Résultat :

```
// L'entrée du générateur (issue #2) : npm run generer -- 2026 petite
//
// Elle lit la graine et l'échelle, appelle les quatre modules du générateur
// (bench/generateur/brique1.ts à brique4.ts), chacun avec son propre flux
// d'aléa, puis écrit un fichier JSON par sorte d'objet dans data/<échelle>/.
// Elle n'invente aucune donnée elle-même : tout vient des modules.
//
// Même graine, mêmes fichiers, à l'octet près : les modules ne tirent que dans
// leur flux, et l'écriture suit toujours le même format. On le vérifie avec
// shasum data/petite/*.json, lancé deux fois.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  type DonneesJeu,
  ECHELLES,
  type Echelle,
  FICHIERS,
  type GenererBrique1,
  type GenererBrique2,
  type GenererBrique3,
  type GenererBrique4,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";
import { creerAlea } from "./generateur/alea.ts";
import { genererBrique1 } from "./generateur/brique1.ts";
import { genererBrique2 } from "./generateur/brique2.ts";
import { genererBrique3 } from "./generateur/brique3.ts";
import { genererBrique4 } from "./generateur/brique4.ts";

/** La racine du dépôt, trouvée à partir de ce fichier : la commande marche d'où qu'on la lance. */
export const RACINE = resolve(import.meta.dirname, "..");

/** Le rappel de l'usage, affiché après toute erreur d'usage. */
export const USAGE_GENERER =
  "usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite " +
  "(graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)";

/** Code de sortie d'une erreur d'usage (mauvais arguments), comme le font les outils Unix. */
export const CODE_USAGE = 2;

/**
 * Une erreur d'usage : la commande a été mal appelée.
 *
 * Pourquoi une classe à part : la commande doit distinguer « vous l'avez mal
 * appelée » (on rappelle l'usage, code 2) de « elle a échoué en route » (un
 * module vide, code 1). Un `instanceof ErreurUsage` suffit à les séparer.
 */
export class ErreurUsage extends Error {
  /** @param message ce qui ne va pas dans les arguments, en français */
  constructor(message: string) {
    super(message);
    this.name = "ErreurUsage";
  }
}

/**
 * Les quatre modules du générateur, rangés ensemble.
 * Pourquoi en paramètre : les tests donnent de faux modules, sans attendre
 * que les vrais soient écrits.
 */
export interface Generateurs {
  brique1: GenererBrique1;
  brique2: GenererBrique2;
  brique3: GenererBrique3;
  brique4: GenererBrique4;
}

/** Les vrais modules, ceux de bench/generateur/. */
export const GENERATEURS: Generateurs = {
  brique1: genererBrique1,
  brique2: genererBrique2,
  brique3: genererBrique3,
  brique4: genererBrique4,
};

/**
 * Le texte d'une erreur, quelle qu'elle soit, sans sa trace de pile.
 *
 * Pourquoi : la personne qui lance la commande veut lire « Générateur brique 1 :
 * à implémenter (issue #7) », pas vingt lignes de pile. Une valeur levée qui
 * n'e
[… 7938 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat bench/tout.ts && cat src/a-implementer.ts bench/harness.ts src/serveur/index.ts src/brique1-recherche/index.ts bench/generateur/brique2.ts
```

Résultat :

```
// La commande unique (issue #2) : npm run tout -- petite
//
// Elle enchaîne quatre étapes, et s'arrête à la première qui échoue :
// 1. génération : les données de l'échelle, avec la graine 2026 ;
// 2. tests : npm test, dans un processus fils ;
// 3. mesures : la boucle des tours du contrat, rejouée à travers le harness ;
// 4. CSV : les temps par tour et le résumé des rejeux, dans bench/resultats/.
//
// Tant qu'une pièce est vide, la commande s'arrête sur elle en nommant son
// issue. Le ticket #11, propriétaire de ce fichier, affinera l'affichage et le
// contenu des CSV ; l'enchaînement et les appels au contrat sont déjà là.

import { spawnSync } from "node:child_process";
import { join, relative } from "node:path";
import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
import { choisirObjets } from "../src/brique4-transfert/index.ts";
import {
  type BilanTour,
  type Briques,
  type ChargerDonnees,
  type Echelle,
  type EcrireCsv,
  GRAINE,
  type Mesurer,
  NOMBRE_TOURS,
  type RejouerTours,
  type ResultatMesure,
} from "../src/contrat.ts";
import { chargerDonnees, rejouerTours } from "../src/serveur/index.ts";
import { CODE_USAGE, ErreurUsage, generer, lireEchelle, messageDe, RACINE } from "./generer.ts";
import { ecrireCsv, mesurer } from "./harness.ts";

/** Le rappel de l'usage, affiché après toute erreur d'usage. */
export const USAGE_TOUT =
  "usage : npm run tout -- <échelle>, par exemple npm run tout -- petite " +
  "(échelle : petite ; moyenne et grande sont prévues au sprint 2)";

/** Rejeux d'échauffement avant la mesure : le moteur compile le code des briques. */
export const ECHAUFFEMENT_REJEUX = 1;

/** Rejeux mesurés : la médiane et le 95e centile se calculent sur eux. */
export const REPETITIONS_REJEUX = 3;

/** Une étape de la commande : un nom lisible et ce qu'elle fait. Elle lève si elle échoue. */
export interface Etape {
  nom: string;
  lancer: () => void;
}

/**
 * Tout ce dont les étapes ont besoin, rangé ensemble.
 * Pourquoi : en test, on donne de faux outils qui notent leurs appels, sans
 * générer, sans lancer npm test, sans mesurer ; en vrai, les fonctions du
 * contrat et les quatre briques de l'approche A.
 */
export interface Outils {
  /** Génère les données d'une échelle dans un dossier (bench/generer.ts). */
  generer: (graine: number, echelle: Echelle, dossier: string) => string[];
  /** Lance une commande dans un dossier et rend son code de sortie. */
  lancerCommande: (commande: string, args: string[], dossier: string) => number;
  chargerDonnees: ChargerDonnees;
  rejouerTours: RejouerTours;
  mesurer: Mesurer;
  ecrireCsv: EcrireCsv;
  /** Les briques rejouées : l'approche A de chacune aujourd'hui. */
  briques: Briques;
  /** L'horloge des mesures, en millisecondes. */
  horloge: () => number;
  /** La racine du dépôt : data/ et ben
[… 11907 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && ls node_modules >/dev/null 2>&1 && echo "node_modules ok" || npm ci --silent; node --version; ls data 2>/dev/null; git status --short | head
```

Résultat :

```
node_modules ok
v24.22.1
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && for a in "2026 petite" "" "2026" "2026 petite x" "-1 petite" "1.5 petite" "99999999999999999999 petite" "4294967296 petite" "4294967295 petite" "2026 PETITE" "2026 moyenne" "2026 grande" "2026 ../../tmp" "2026 data/petite" "0x10 petite" " 2026 petite"; do echo "=== generer [$a]"; npm run -s generer -- $a; echo "code=$?"; done 2>&1; ls data 2>/dev/null || echo "pas de dossier data"
```

Résultat :

```
=== generer [2026 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer []
deux arguments attendus, la graine et l'échelle (reçu : 0)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 petite x]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [-1 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [1.5 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [99999999999999999999 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [4294967296 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [4294967295 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 PETITE]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 moyenne]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 grande]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite
[… 1134 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && bash -c 'for a in "2026 petite" "" "2026" "2026 petite x" "-1 petite" "1.5 petite" "99999999999999999999 petite" "4294967296 petite" "4294967295 petite" "2026 PETITE" "2026 moyenne" "2026 grande" "2026 ../../tmp" "2026 data/petite" "0x10 petite" "2026 __proto__"; do echo "=== generer [$a]"; npm run -s generer -- $a; echo "code=$?"; done 2>&1'; npm run -s generer -- "" petite; echo "code=$?"; npm run -s generer -- " 2026" petite; echo "code=$?"; ls data 2>/dev/null || echo "pas de dossier data"
```

Résultat :

```
=== generer [2026 petite]
génération arrêtée : Générateur brique 1 : à implémenter (issue #7)
code=1
=== generer []
deux arguments attendus, la graine et l'échelle (reçu : 0)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 petite x]
deux arguments attendus, la graine et l'échelle (reçu : 3)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [-1 petite]
graine invalide « -1 » : un entier de 0 à 4294967295
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [1.5 petite]
graine invalide « 1.5 » : un entier de 0 à 4294967295
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [99999999999999999999 petite]
graine invalide « 99999999999999999999 » : un entier de 0 à 4294967295
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [4294967296 petite]
graine invalide « 4294967296 » : un entier de 0 à 4294967295
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [4294967295 petite]
génération arrêtée : Générateur brique 1 : à implémenter (issue #7)
code=1
=== generer [2026 PETITE]
échelle inconnue « PETITE » : petite, moyenne ou grande
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 moyenne]
l'échelle « moyenne » est prévue au sprint 2
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 grande]
l'échelle « grande » est prévue au sprint 2
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
=== generer [2026 ../../tmp]
échelle inconnue « ../../tmp » : petite, moyenne ou grande
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=
[… 1244 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && bash -c 'for a in "petite" "" "petite x" "PETITE" "moyenne" "grande" "../../etc" "2026"; do echo "=== tout [$a]"; npm run -s tout -- $a; echo "code=$?"; done 2>&1'; ls data bench/resultats 2>&1 | head
```

Résultat :

```
=== tout [petite]
[1/4] génération
étape « génération » pas encore écrite (issue #7) : Générateur brique 1 : à implémenter (issue #7)
code=1
=== tout []
un argument attendu, l'échelle (reçu : 0)
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
=== tout [petite x]
un argument attendu, l'échelle (reçu : 2)
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
=== tout [PETITE]
échelle inconnue « PETITE » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
=== tout [moyenne]
l'échelle « moyenne » est prévue au sprint 2
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
=== tout [grande]
l'échelle « grande » est prévue au sprint 2
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
=== tout [../../etc]
échelle inconnue « ../../etc » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
=== tout [2026]
échelle inconnue « 2026 » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
ls: data: No such file or directory
bench/resultats:
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npm run -s verifier > <tmp-session>/scratchpad/verifier.log 2>&1; echo "code=$?" >> <tmp-session>/scratchpad/verifier.log
```

Résultat :

```
Command running in background with ID: bjszed1wa. Output is being written to: <tmp-session>/tasks/bjszed1wa.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio/.claude/worktrees/issue-2; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Bash

```bash
mkdir -p <tmp-session>/scratchpad/essais && cd <tmp-session>/scratchpad/essais && cat > flux.mjs <<'EOF'
// Distance (en tirages) entre les flux sur le cycle unique de mulberry32.
const FNV_DEPART = 0x811c9dc5, FNV_PREMIER = 0x01000193, PAS = 0x6d2b79f5n;
function h(graine, flux) {
  let x = Math.imul(FNV_DEPART ^ graine, FNV_PREMIER);
  for (let i = 0; i < flux.length; i++) x = Math.imul(x ^ flux.charCodeAt(i), FNV_PREMIER);
  return BigInt(x >>> 0);
}
const M = 1n << 32n;
function inv(a) { // inverse modulo 2^32 (a impair), Newton
  let x = a; for (let i = 0; i < 6; i++) x = (x * (2n - a * x % M + M) % M) % M; return (x % M + M) % M;
}
const IP = inv(PAS);
console.log("check inv", (IP * PAS) % M);
for (const g of [2026, 0, 1, 2027]) {
  const s = ["brique1","brique2","brique3","brique4"].map(f => h(g, f));
  const out = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) {
    const m = (((s[j] - s[i]) % M + M) % M * IP) % M; // flux j = flux i décalé de m tirages
    out.push(m);
  }
  const min = out.reduce((a, b) => a < b ? a : b);
  console.log("graine", g, "états", s.map(x=>x.toString(16)), "écart min (tirages) =", min.toString(), "soit", (Number(min)/1e6).toFixed(1), "millions");
}
EOF
node flux.mjs
```

Résultat :

```
check inv 1n
graine 2026 états [ '8d94f448', '9094f901', '8f94f76e', '9294fc27' ] écart min (tirages) = 786756099 soit 786.8 millions
graine 0 états [ '5fc9a2c6', '5ec9a133', '5dc99fa0', '64c9aaa5' ] écart min (tirages) = 786756099 soit 786.8 millions
graine 1 états [ '9ead2ccf', '9fad2e62', 'a0ad2ff5', '99ad24f0' ] écart min (tirages) = 786756099 soit 786.8 millions
graine 2027 états [ '86486ab1', '834865f8', '8448678b', '89486f6a' ] écart min (tirages) = 786756099 soit 786.8 millions
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad && grep -nE "^(ℹ|#) (tests|pass|fail|suites)|code=|Checked|error|✖|all files|start of coverage|alea.ts|generer.ts|tout.ts|contrat.ts|a-implementer" verifier.log | head -40; grep -n "file " verifier.log | head -3
```

Résultat :

```
1:Checked 23 files in 29ms. No fixes applied.
115:ℹ tests 71
116:ℹ suites 21
117:ℹ pass 71
118:ℹ fail 0
123:ℹ start of coverage report
129:ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
134:ℹ  generer.ts          |  97.73 |    97.14 |  100.00 | 303-309
136:ℹ  tout.ts             |  94.14 |    92.86 |  100.00 | 274-290
138:ℹ  a-implementer.ts    | 100.00 |   100.00 |  100.00 | 
147:ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
151:ℹ all files            |  98.76 |    97.73 |  100.00 | 
154:code=0
125:ℹ file                 | line % | branch % | funcs % | uncovered lines
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && wc -l bench/generer.ts bench/tout.ts && sed -n '300,309p' bench/generer.ts && sed -n '272,275p' bench/tout.ts && cat tests/depot.test.ts 2>/dev/null | head -60; ls tests
```

Résultat :

```
     309 bench/generer.ts
     290 bench/tout.ts
     599 total
}

if (import.meta.main) {
  process.exitCode = principal(process.argv.slice(2), {
    generateurs: GENERATEURS,
    racine: RACINE,
    afficher: console.log,
    signaler: console.error,
  });
}

if (import.meta.main) {
  process.exitCode = principal(process.argv.slice(2), {
    outils: {
// Garde-fou du dépôt : « aucun aléa sans graine » (CLAUDE.md, règles du code).
//
// Deux règles, vérifiées en lisant le texte des fichiers source (.ts, .mts,
// .js, .mjs) :
// - aucun tirage aléatoire non reproductible (random de Math, aléa de crypto)
//   dans src/, bench/ et tests/ : tout aléa passe par le générateur à graine ;
// - aucune lecture d'horloge (Date, performance now, process hrtime) dans les
//   briques ni dans le générateur : leurs résultats ne doivent dépendre que des
//   données. Le harness et la boucle des tours, eux, ont le droit de chronométrer.
//
// Ce que ce garde-fou ne fait pas : c'est un filet contre l'oubli, pas une
// preuve. Il lit du texte, il ne comprend pas le code. Un contournement
// volontaire reste possible (un alias, un appel coupé sur deux lignes, un nom
// recollé à l'exécution). Il attrape les écritures qu'on fait par mégarde ou
// par copier-coller depuis les ateliers ; la relecture fait le reste. Un
// commentaire qui écrit un appel interdit en toutes lettres est signalé aussi.
//
// Pour que ce fichier ne se signale pas lui-même, il n'écrit jamais un appel
// interdit en toutes lettres : les motifs sont des expressions régulières dont
// le texte source ne se reconnaît pas (« Math\s*\.\s*random » ne contient pas
// le point juste après « Math »), et les exemples sont recollés par
// concaténation.
//
// Ce fichier comble aussi un trou de la couverture de Node : elle ne compte que
// les fichiers chargés par un test. Le dernier test importe donc chaque fichier
// .ts de src/ et bench/ ; un fichier sans test fait alors baisser le chiffre.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, test } from "node:test";
import { pathToFileURL } from "node:url";

/** Un motif interdit et le nom lisible qu'on affiche quand il est trouvé. */
interface Motif {
  nom: string;
  regle: RegExp;
}

/** Un appel interdit trouvé : quoi, et à quelle ligne (comptée à partir de 1). */
interface Trouvaille {
  nom: string;
  ligne: number;
}

const RACINE = resolve(import.meta.dirname, "..");

/** Les extensions inspectées par le garde-fou. */
const EXTENSIONS = [".ts", ".mts", ".js", ".mjs"];

const ALEA: Motif[] = [
  { nom: "aléa : Math random", regle: /\bMath\s*\.\s*random\b/ },
  { nom: "aléa : Math random par crochets", regle: /\bMath\s*\[\s*["'`]random["'`]\s*\]/ },
  { nom: "aléa : random tiré de Math", regle: /\{[^}]*\brandom\b[^}]*\}\s*=\s*Math\b/ },
  { nom: "aléa : crypto", regle: /\brandom(UUID|Bytes|Int)\b|\bgetRandom(Values)\b/ },
[… 229 caractères coupés à l'export]
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/copie; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-2"; rm -rf "$S" && mkdir -p "$S" && rsync -a --exclude node_modules --exclude .git --exclude .claude "$W/" "$S/" && ln -s "$W/node_modules" "$S/node_modules" && cat > "$S/bench/jetable.ts" <<'EOF'
// Fichier jetable du relecteur : aucune ligne testée.

/**
 * Une fonction jamais appelée.
 * @param x un nombre
 */
export function jamais(x: number): number {
  if (x > 0) {
    return x * 2;
  }
  // ligne 13 : commentaire
  return -x;
}

export function jamais2(x: number): number {
  let s = 0;
  for (let i = 0; i < x; i++) {
    s += i;
  }
  return s;
}
EOF
cd "$S" && node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts" 2>&1 | grep -E "jetable|all files|coverage threshold|ℹ fail" ; echo "code=${PIPESTATUS[0]}"
```

Résultat :

```
ℹ fail 0
ℹ  jetable.ts          |  42.86 |   100.00 |    0.00 | 8-13 16-21
ℹ all files            |  98.16 |    97.74 |   94.74 | 
code=
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/copie; cd "$S" && python3 - <<'EOF'
lines = ["// gros fichier jetable", ""]
for k in range(300):
    lines += [f"export function f{k}(x: number): number {{", "  if (x > 0) {", "    return x + 1;", "  }", "  return x - 1;", "}", ""]
open("bench/jetable.ts","w").write("\n".join(lines))
EOF
bash -c 'node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts" > out.txt 2>&1; echo "code=$?"'; grep -E "all files|threshold|jetable" out.txt | cut -c1-160
```

Résultat :

```
code=1
ℹ Error: 62.27% line coverage does not meet threshold of 90%.
ℹ Error: 10.71% function coverage does not meet threshold of 90%.
ℹ  jetable.ts          |  28.61 |   100.00 |    0.00 | 4-8 11-15 18-22 25-29 32-36 39-43 46-50 53-57 60-64 67-71 74-78 81-85 88-92 95-99 102-106 109-113 116-120
ℹ all files            |  62.27 |    97.74 |   10.71 |
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && for c in 95f92a7 95bcc25 26594fa b16c775 5f1a713 1d0bbcf f029449 7199291; do echo "== $(git log -1 --format='%h %an <%ae> | %s' $c)"; git show --stat --format= $c | tail -n +1 | grep -v "^$" | head -20; done; git log --format='%h%n%b' origin/main..HEAD | grep -iE "co-authored|session|claude" 
```

Résultat :

```
== 95f92a7 RaptorZ99 <[adresse masquée]> | test(contrat): aide des fonctions vides et aléa à graine
 tests/a-implementer.test.ts |  40 ++++++++++
 tests/alea.test.ts          | 187 ++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 227 insertions(+)
== 95bcc25 RaptorZ99 <[adresse masquée]> | fix(socle): couverture comptée sur le code, pas sur les commentaires
 package.json                    | 2 +-
 src/brique1-recherche/.gitkeep  | 0
 src/brique2-minuteries/.gitkeep | 0
 src/brique3-chemins/.gitkeep    | 0
 src/brique4-transfert/.gitkeep  | 0
 src/serveur/.gitkeep            | 0
 tests/.gitkeep                  | 0
 7 files changed, 1 insertion(+), 1 deletion(-)
== 26594fa RaptorZ99 <[adresse masquée]> | feat(contrat): contrat des briques, aléa à graine, fonctions vides
 CLAUDE.md                       |   1 +
 bench/generateur/alea.ts        | 199 +++++++++
 bench/generateur/brique1.ts     |  14 +
 bench/generateur/brique2.ts     |  14 +
 bench/generateur/brique3.ts     |  14 +
 bench/generateur/brique4.ts     |  14 +
 bench/harness.ts                |  27 ++
 src/a-implementer.ts            |  29 ++
 src/brique1-recherche/index.ts  |  14 +
 src/brique2-minuteries/index.ts |  14 +
 src/brique3-chemins/index.ts    |  14 +
 src/brique4-transfert/index.ts  |  14 +
 src/contrat.ts                  | 898 ++++++++++++++++++++++++++++++++++++++++
 src/serveur/index.ts            |  20 +
 tests/alea.test.ts              |  11 +
 15 files changed, 1297 insertions(+)
== b16c775 RaptorZ99 <[adresse masquée]> | Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
 .github/workflows/ci.yml                           |    9 +-
 CONTRIBUTING.md                                    |   31 +-
 .../2026-12-02-J7/issue-01-socle/agent-auteur.md   | 2211 ++++++++++++++++++++
 .../2026-12-02-J7/issue-01-socle/agent-revue.md    | 1004 +++++++++
 docs/pilotage.md                                   |   63 +
 tests/depot.test.ts                                |  126 +-
 6 files changed, 3401 insertions(+), 43 deletions(-)
== 5f1a713 RaptorZ99 <[adresse masquée]> | fix(socle): tests lancés par Node sans tsx, pour une couverture juste
 CONTRIBUTING.md | 2 ++
 package.json    | 2 +-
 tsconfig.json   | 1 +
 3 files changed, 4 insertions(+), 1 deletion(-)
== 1d0bbcf RaptorZ99 <[adresse masquée]> | test(generateur): choix pondéré, entrée du générateur, commande unique
 tests/alea.test.ts    |  61 +++++++++++
 tests/generer.test.ts | 275 ++++++++++++++++++++++++++++++++++++++++++++++++++
 tests/tout.test.ts    | 256 ++++++++++++++++++++++++++++++++++++++++++++++
 3 files changed, 592 insertions(+)
== f029449 RaptorZ99 <[adresse masquée]> | feat(generateur): choix pondéré et entrée du générateur
 bench/generateur/alea.ts |  53 +++++++-
 bench/generer.ts         | 309 +++++++++++++++++++++++++++++++++++++++++++++++
 src/contrat.ts           |   7 ++
 3 files changed, 366 insertions(+), 3 deletions(-)
== 7199291 RaptorZ99 <[adresse masquée]> | feat
[… 674 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show 26594fa -- tests/alea.test.ts | tail -25; git show 7199291 -- tests/tout.test.ts | tail -20; git show 95bcc25 -- package.json | tail -6
```

Résultat :

```
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

diff --git a/tests/alea.test.ts b/tests/alea.test.ts
index 0e42bf2..752843c 100644
--- a/tests/alea.test.ts
+++ b/tests/alea.test.ts
@@ -32,6 +32,17 @@ describe("la reproductibilité", () => {
     );
   });
 
+  test("les premiers tirages sont figés, sur toute machine", () => {
+    // Valeurs relevées sur la première version de l'aléa. Si ce test casse,
+    // l'aléa a changé : toutes les données générées changent avec lui, et les
+    // mesures déjà faites ne se comparent plus. C'est une décision d'équipe.
+    const alea = creerAlea(2026, "brique1");
+    assert.deepEqual(
+      [alea.entier(0, 999_999), alea.entier(0, 999_999), alea.entier(0, 999_999)],
+      [270596, 663114, 944118],
+    );
+  });
+
   test("la graine 0 et la plus grande graine sont acceptées", () => {
     assert.equal(tirerReels(creerAlea(0, "brique1"), 5).length, 5);
     assert.equal(tirerReels(creerAlea(4_294_967_295, "brique1"), 5).length, 5);
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

diff --git a/tests/tout.test.ts b/tests/tout.test.ts
index 232b9a1..b4d3301 100644
--- a/tests/tout.test.ts
+++ b/tests/tout.test.ts
@@ -171,6 +171,13 @@ describe("fabriquerEtapes", () => {
       ["génération", "tests", "mesures", "CSV"],
     );
   });
+
+  test("l'étape des CSV refuse de tourner sans mesure", () => {
+    const journal: string[] = [];
+    const csv = fabriquerEtapes("petite", fauxOutils(journal), () => {})[3];
+    assert.throws(() => csv?.lancer(), /aucune mesure à écrire/);
+    assert.deepEqual(journal, []);
+  });
 });
 
 describe("principal, la commande npm run tout", () => {
   "scripts": {
-    "test": "node --enable-source-maps --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
+    "test": "node --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
     "lint": "biome check .",
     "format": "biome check --write .",
     "types": "tsc --noEmit",
```

### Outil : Bash

```bash
gh pr view 17 -R RaptorZ99/nuit-blanche-studio --json title,body,files,comments,reviews --jq '.title, .body, (.comments|length), (.reviews|length)'
```

Résultat :

```
feat(contrat): contrat des briques, fonctions vides et commande unique
## Description

Le contrat d'abord, comme le demande la règle d'or de J7 : `src/contrat.ts` dit ce que chaque brique reçoit et rend (types des données, signatures, constantes du cadrage, erreurs attendues), et chaque pièce existe, vide, déjà appelée par la commande unique.

- `src/contrat.ts` : un type par fichier JSON, les budgets (5, 5, 20, 5 ms), les coûts des terrains, les capacités des montures, les volumes de la petite échelle, la signature des quatre briques, du générateur, du harness et de la boucle des tours.
- `src/a-implementer.ts` et une fonction vide par pièce, qui lève « … : à implémenter (issue #n) ».
- `bench/generateur/alea.ts` : mulberry32 à graine, un flux indépendant par brique, tirage pondéré.
- `bench/generer.ts` : `npm run generer -- 2026 petite` ; `bench/tout.ts` : `npm run tout -- petite` enchaîne génération, tests, mesures et CSV, et s'arrête sur la première étape vide en nommant son issue.
- Les tests passent par Node seul, sans `tsx` : c'est la seule façon d'avoir une couverture juste (mesuré sur un fichier jetable). `tsx` reste pour les scripts.
- `CLAUDE.md` : « ne modifie que le dossier de ta brique ».

Les tests sont venus d'abord (`95f92a7`, puis `1d0bbcf`), le code ensuite. Les décisions de conception sont dans l'issue #2 : chaque responsable les confirme ou les corrige.

Closes #2

## Définition de fini

- [x] critères d'acceptation remplis
- [x] tests écrits avant le code (un commit `test:` précède le commit de code) et verts
- [x] chaque fonction porte son commentaire pédagogique
- [x] entrées validées, erreurs explicites
- [ ] CI verte : `qualite`, `tests`, `securite`
- [ ] conversations des agents exportées dans `conversations-ia/`
- [x] documentation à jour
- [x] RACI renseigné (issue #2)
- [ ] relecture par un agent différent de l'auteur, verdict écrit dans la pull request

🤖 Generated with [Claude Code](https://claude.com/claude-code)

0
0
```

### Outil : Bash

```bash
gh pr checks 17 -R RaptorZ99/nuit-blanche-studio 2>&1 | head; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git branch -r | head -30
```

Résultat :

```
qualite	pass	9s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46908241073/job/143556245612	
securite	pass	14s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46908241073/job/143556245609	
tests	pass	20s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46908241073/job/143556244990	
  origin/HEAD -> origin/main
  origin/feat/10-harness
  origin/feat/2-contrat-briques-vides
  origin/feat/3-brique1-recherche
  origin/feat/4-brique2-minuteries
  origin/feat/5-brique3-chemins
  origin/feat/6-brique4-transfert
  origin/main
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show origin/feat/6-brique4-transfert:src/brique4-transfert/index.ts 2>/dev/null | grep -nE "throw new|hasOwn|function |\* [0-9]|poids\[|valeur" | head -40
```

Résultat :

```
(Bash completed with no output)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && for b in 3-brique1-recherche 4-brique2-minuteries 5-brique3-chemins 6-brique4-transfert 10-harness; do echo "== $b"; git diff --stat origin/feat/2-contrat-briques-vides...origin/feat/$b | tail -8; done
```

Résultat :

```
== 3-brique1-recherche
 src/brique1-recherche/index.ts       |  11 +-
 src/brique1-recherche/levenshtein.ts | 260 +++++++++++++++
 tests/brique1.test.ts                | 599 +++++++++++++++++++++++++++++++++++
 3 files changed, 865 insertions(+), 5 deletions(-)
== 4-brique2-minuteries
 src/brique2-minuteries/index.ts |  13 +-
 src/brique2-minuteries/tas.ts   | 246 ++++++++++++++++
 tests/brique2.test.ts           | 612 ++++++++++++++++++++++++++++++++++++++++
 3 files changed, 865 insertions(+), 6 deletions(-)
== 5-brique3-chemins
 src/brique3-chemins/dijkstra.ts | 323 +++++++++++++++++++++++++
 src/brique3-chemins/index.ts    |  13 +-
 tests/brique3.test.ts           | 519 ++++++++++++++++++++++++++++++++++++++++
 3 files changed, 849 insertions(+), 6 deletions(-)
== 6-brique4-transfert
 src/brique4-transfert/glouton.ts | 130 ++++++++++
 src/brique4-transfert/index.ts   |  14 +-
 src/brique4-transfert/valider.ts | 103 ++++++++
 tests/brique4.test.ts            | 541 +++++++++++++++++++++++++++++++++++++++
 4 files changed, 783 insertions(+), 5 deletions(-)
== 10-harness
 bench/harness.ts      | 384 ++++++++++++++++++++++++++++++--
 tests/harness.test.ts | 599 ++++++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 967 insertions(+), 16 deletions(-)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show origin/feat/6-brique4-transfert:src/brique4-transfert/valider.ts | grep -nE "throw new|hasOwn|for \(|function " ; echo ----; git show origin/feat/6-brique4-transfert:src/brique4-transfert/glouton.ts | grep -nE "\*|sort" | head -12; echo ----; git show origin/feat/10-harness:bench/harness.ts | grep -nE "throw new|FORME|RegExp|/\^" | head -30
```

Résultat :

```
43:export function validerDemande(coffre: Coffre, villeArrivee: string, capacite: number): void {
46:    throw new TypeError("Brique 4 : le coffre est mal formé");
50:    throw new TypeError("Brique 4 : la ville d'arrivée doit être une chaîne");
54:    throw new TypeError("Brique 4 : la capacité doit être un nombre");
57:    throw new RangeError(`Brique 4 : la capacité doit être un entier de 0 à ${CAPACITE_MAX} hg`);
63:  for (let i = 0; i < objets.length; i++) {
66:      throw new TypeError(`Brique 4 : l'objet d'indice ${i} n'est pas un objet`);
69:      throw new TypeError(`Brique 4 : l'objet d'indice ${i} n'a pas de valeurs`);
74:  // Object.hasOwn et pas `in` : « toString » existe sur tout objet par héritage.
75:  for (let i = 0; i < objets.length; i++) {
76:    if (!Object.hasOwn((objets[i] as Objet).valeurs, villeArrivee)) {
77:      throw new RangeError(`Brique 4 : ville inconnue « ${villeArrivee} »`);
82:  for (let i = 0; i < objets.length; i++) {
87:      throw new TypeError(`Brique 4 : l'objet d'indice ${i} a un poids qui n'est pas un nombre`);
90:      throw new RangeError(
95:      throw new TypeError(`Brique 4 : l'objet d'indice ${i} a une valeur qui n'est pas un nombre`);
98:      throw new RangeError(
----
18:/** Un objet du coffre tel que le glouton le range : son indice, son poids, sa valeur. */
25:/**
26: * Compare deux candidats pour le tri du glouton : rend un nombre négatif si `a`
27: * doit passer avant `b`, positif sinon.
28: *
29: * L'ordre : le plus grand ratio valeur / poids d'abord ; à ratio égal, la plus
30: * grande valeur ; à valeur égale encore, le plus petit indice (le contrat).
31: *
32: * Pourquoi sans division : 120 / 20 et 180 / 30 valent 6 tous les deux, mais
33: * d'autres ratios égaux, divisés en nombres à virgule, peuvent différer d'un
34: * arrondi et casser l'égalité. On compare donc les produits en croix, qui
35: * restent des entiers : va / pa > vb / pb revient à va × pb > vb × pa, puisque
----
28:const NOM_FICHIER_PERMIS = /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/;
53:    throw new TypeError(`Harness : la série doit être un tableau, reçu ${typeof valeurs}`);
56:    throw new RangeError("Harness : la série est vide, aucune statistique possible");
60:      throw new RangeError(
129:    throw new TypeError(`Harness : ${nom} doit être un nombre, reçu ${typeof valeur}`);
132:    throw new RangeError(
156:    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
159:    throw new Error(`Harness : ${nom} ne rend pas la même somme de contrôle`);
188:    throw new TypeError(`Harness : le nom doit être une chaîne, reçu ${typeof nom}`);
191:    throw new TypeError(`Harness : la fonction de ${nom} n'est pas une fonction`);
194:    throw new TypeError(`Harness : les options de ${nom} doivent être un objet`);
251:      throw new RangeError(`Harness : ${ou}, le nombre ${cellule} n'est pas fini`);
256:    throw new TypeError(`Harness : ${ou}, une cellule doit être un texte ou un nombre`);
259:
[… 731 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/essais && cat > casser.mjs <<'EOF'
const { creerAlea } = await import("<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts");
const essai = (nom, f) => { try { console.log(nom, "->", f()); } catch (e) { console.log(nom, "-> lève", e.constructor.name, e.message); } };
const a = creerAlea(2026, "x");
// uniformité entier(0,9) sur 1e6 tirages : khi-deux
const n = 1_000_000, c = new Array(10).fill(0);
for (let i = 0; i < n; i++) c[a.entier(0, 9)]++;
const khi = c.reduce((s, x) => s + (x - n / 10) ** 2 / (n / 10), 0);
console.log("khi2 entier(0,9), 9 ddl (seuil 1% = 21.7):", khi.toFixed(2));
// mélange de 4 éléments : 24 permutations
const perm = new Map(); const m = 480_000;
for (let i = 0; i < m; i++) { const k = a.melanger([0,1,2,3]).join(""); perm.set(k, (perm.get(k) ?? 0) + 1); }
const khiP = [...perm.values()].reduce((s, x) => s + (x - m / 24) ** 2 / (m / 24), 0);
console.log("permutations vues:", perm.size, "khi2 23 ddl (seuil 1% = 41.6):", khiP.toFixed(2));
// pondéré : zéros au milieu, un seul non nul, dernier élément
const cp = {}; for (let i = 0; i < 100000; i++) { const v = a.choisirPondere(["a","b","c","d","e"], [0,5,0,5,0]); cp[v] = (cp[v] ?? 0) + 1; } console.log("pondéré [0,5,0,5,0]:", cp);
const c1 = {}; for (let i = 0; i < 10000; i++) { const v = a.choisirPondere(["a","b","c"], [0,0,1e-300]); c1[v] = (c1[v] ?? 0) + 1; } console.log("un seul poids (1e-300, dernier):", c1);
const c2 = {}; for (let i = 0; i < 100000; i++) { const v = a.choisirPondere(["a","b"], [1, Number.MAX_VALUE/2]); c2[v] = (c2[v] ?? 0) + 1; } console.log("poids énorme:", c2);
essai("somme qui déborde", () => a.choisirPondere(["a","b"], [Number.MAX_VALUE, Number.MAX_VALUE]));
essai("poids -0 seul", () => a.choisirPondere(["a"], [-0]));
essai("poids NaN", () => a.choisirPondere(["a"], [NaN]));
essai("poids '1'", () => a.choisirPondere(["a"], ["1"]));
essai("entier(5,5)", () => a.entier(5, 5));
essai("entier(0, 2^32-1)", () => a.entier(0, 2 ** 32 - 1));
essai("entier(-2^31, 2^31-1)", () => a.entier(-(2 ** 31), 2 ** 31 - 1));
essai("entier(0, 2^32)", () => a.entier(0, 2 ** 32));
essai("entier(MAX_SAFE-1, MAX_SAFE)", () => a.entier(Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER));
essai("entier(-MAX_SAFE, MAX_SAFE)", () => a.entier(-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER));
essai("entier(0, 2^53)", () => a.entier(0, 2 ** 53));
essai("entier(1.5, 3)", () => a.entier(1.5, 3));
essai("entier('1', 3)", () => a.entier("1", 3));
essai("entier(3, 1)", () => a.entier(3, 1));
essai("chance(NaN)", () => a.chance(NaN));
essai("chance(1)", () => a.chance(1));
essai("choisir([])", () => a.choisir([]));
essai("choisir('abc')", () => a.choisir("abc"));
essai("melanger([])", () => a.melanger([]));
essai("melanger('abc')", () => a.melanger("abc"));
essai("graine -0", () => creerAlea(-0, "brique1").entier(0, 999999));
essai("graine 0", () => creerAlea(0, "brique1").entier(0, 999999));
essai("graine 2^32", () => creerAlea(2 ** 32, "b"));
essai("graine 2026.0000001", () => creerAlea(2026.0000001, "b"));
essai("graine '2026'", () => creerAlea("2026", "b"));
essai("flux ''", () => creerAlea(2026, ""));
essai("flux 3", () => creerAlea(2026, 3));
// flux qui se ressemblent : corrélation entre les premiers tirages des 4 flux
const f = ["brique1","brique2","brique3","brique4"].map(x => creerAlea(2026, x));
console.log("premiers réels des 4 flux:", f.map(x => x.reel().toFixed(6)));
// golden
const g = creerAlea(2026, "brique1"); console.log("golden:", [g.entier(0,999999), g.entier(0,999999), g.entier(0,999999)]);
EOF
node casser.mjs 2>&1 | grep -v ExperimentalWarning
```

Résultat :

```
khi2 entier(0,9), 9 ddl (seuil 1% = 21.7): 13.91
permutations vues: 24 khi2 23 ddl (seuil 1% = 41.6): 27.03
pondéré [0,5,0,5,0]: { d: 49739, b: 50261 }
un seul poids (1e-300, dernier): { c: 10000 }
poids énorme: { b: 100000 }
somme qui déborde -> lève RangeError Aléa : la somme des poids doit être positive et finie
poids -0 seul -> lève RangeError Aléa : la somme des poids doit être positive et finie
poids NaN -> lève RangeError Aléa : poids négatif ou infini (NaN)
poids '1' -> lève TypeError Aléa : un poids doit être un nombre
entier(5,5) -> 5
entier(0, 2^32-1) -> 1711057210
entier(-2^31, 2^31-1) -> 1010627692
entier(0, 2^32) -> lève RangeError Aléa : l'intervalle dépasse 2^32 valeurs
entier(MAX_SAFE-1, MAX_SAFE) -> 9007199254740990
entier(-MAX_SAFE, MAX_SAFE) -> lève RangeError Aléa : l'intervalle dépasse 2^32 valeurs
entier(0, 2^53) -> lève RangeError Aléa : la borne max doit être un entier
entier(1.5, 3) -> lève RangeError Aléa : la borne min doit être un entier
entier('1', 3) -> lève TypeError Aléa : la borne min doit être un nombre
entier(3, 1) -> lève RangeError Aléa : bornes inversées (min 3 > max 1)
chance(NaN) -> lève RangeError Aléa : la probabilité doit être entre 0 et 1
chance(1) -> true
choisir([]) -> lève RangeError Aléa : impossible de choisir dans une liste vide
choisir('abc') -> lève TypeError Aléa : la liste doit être un tableau
melanger([]) -> []
melanger('abc') -> lève TypeError Aléa : la liste doit être un tableau
graine -0 -> 868855
graine 0 -> 868855
graine 2^32 -> lève RangeError Aléa : la graine doit être un entier de 0 à 4294967295
graine 2026.0000001 -> lève RangeError Aléa : la graine doit être un entier de 0 à 4294967295
graine '2026' -> lève TypeError Aléa : la graine doit être un nombre
flux '' -> lève RangeError Aléa : le flux doit avoir un nom
flux 3 -> lève TypeError Aléa : le flux doit être une chaîne
premiers réels des 4 flux: [ '0.270596', '0.435333', '0.405586', '0.636128' ]
golden: [ 270596, 663114, 944118 ]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -rn "aImplementer(" src bench | grep -v "function aImplementer"; gh issue list -R RaptorZ99/nuit-blanche-studio --limit 20 --json number,title --jq '.[] | "\(.number) \(.title)"'
```

Résultat :

```
src/brique3-chemins/index.ts:14:export const creerChercheurDeChemin: CreerChercheurDeChemin = aImplementer("Brique 3", 5);
src/brique4-transfert/index.ts:14:export const choisirObjets: ChoisirObjets = aImplementer("Brique 4", 6);
src/serveur/index.ts:14:export const chargerDonnees: ChargerDonnees = aImplementer("Chargement des données", 11);
src/serveur/index.ts:20:export const rejouerTours: RejouerTours = aImplementer("Boucle des tours", 11);
src/brique2-minuteries/index.ts:14:export const creerMinuteries: CreerMinuteries = aImplementer("Brique 2", 4);
src/brique1-recherche/index.ts:14:export const creerChercheurDePseudo: CreerChercheurDePseudo = aImplementer("Brique 1", 3);
bench/harness.ts:15:export const mesurer: Mesurer = aImplementer("Harness", 10);
bench/harness.ts:18:export const mediane: Statistique = aImplementer("Harness", 10);
bench/harness.ts:24:export const centile95: Statistique = aImplementer("Harness", 10);
bench/harness.ts:27:export const ecrireCsv: EcrireCsv = aImplementer("Harness", 10);
bench/generateur/brique1.ts:14:export const genererBrique1: GenererBrique1 = aImplementer("Générateur brique 1", 7);
bench/generateur/brique3.ts:14:export const genererBrique3: GenererBrique3 = aImplementer("Générateur brique 3", 8);
bench/generateur/brique4.ts:14:export const genererBrique4: GenererBrique4 = aImplementer("Générateur brique 4", 9);
bench/generateur/brique2.ts:14:export const genererBrique2: GenererBrique2 = aImplementer("Générateur brique 2", 7);
12 Clôture de la séance J7 : backlog, journal IA, exports
11 Boucle des tours et commande unique de bout en bout (petite échelle)
10 Harness des ateliers repris dans bench/
9 Générateur, petite échelle : coffres et demandes de transfert
8 Générateur, petite échelle : carte et demandes de chemin
7 Générateur, petite échelle : comptes, recherches, minuteries
6 Brique 4 : instance de référence, puis glouton par ratio
5 Brique 3 : instance de référence, puis Dijkstra avec tas
4 Brique 2 : instance de référence, puis tas binaire
3 Brique 1 : instance de référence, puis Levenshtein en force brute
2 Contrat entre les briques, fonctions vides et commande unique
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/essais && cat > octets.mjs <<'EOF'
const W = "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2";
const { generer } = await import(W + "/bench/generer.ts");
const { createHash } = await import("node:crypto");
const { readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } = await import("node:fs");
const faux = {
  brique1: (a, v) => ({ comptes: Array.from({ length: 1000 }, (_, i) => ({ id: i, pseudo: "Joueur" + a.entier(0, 99999) })), recherches: [] }),
  brique2: (a) => ({ minuteriesDepart: [{ id: 0, joueur: 1, sorte: "effet", echeance: a.entier(0, 50) }], evenementsMinuterie: [] }),
  brique3: (a, v) => ({ carte: { largeur: 3, hauteur: 2, lignes: ["PFE", "MCR"] }, demandesChemin: [{ tour: 0, monstre: 0, caseMonstre: 0, caseJoueur: a.entier(0, 5) }] }),
  brique4: (a) => ({ coffres: [{ id: 0, joueur: 0, ville: "Brume", objets: [{ nom: "Épée", poids: 12, rarete: "rare", valeurs: { Port: a.entier(1, 999) } }] }], demandesTransfert: [] }),
};
const empreinte = (d) => readdirSync(d).sort().map(f => f + " " + createHash("sha256").update(readFileSync(d + "/" + f)).digest("hex").slice(0, 16)).join("\n");
const d1 = "./sortie1", d2 = "./sortie2";
rmSync(d1, { recursive: true, force: true }); rmSync(d2, { recursive: true, force: true });
generer(2026, "petite", d1, faux); generer(2026, "petite", d2, faux);
console.log(empreinte(d1) === empreinte(d2) ? "identique à l'octet près" : "DIFFÉRENT");
console.log(empreinte(d1));
// un module qui échoue après un premier lancement : les anciens fichiers restent-ils ?
const casse = { ...faux, brique4: () => { throw new Error("boum"); } };
try { generer(1, "petite", d1, casse); } catch (e) { console.log("échec :", e.message, "; fichiers restants :", readdirSync(d1).length); }
// fichier en trop d'une ancienne version : reste-t-il ?
writeFileSync(d1 + "/vieux.json", "[]\n");
generer(2026, "petite", d1, faux); console.log("après regénération :", readdirSync(d1).sort().join(", "));
console.log(readFileSync(d1 + "/carte.json", "utf8"));
console.log(readFileSync(d1 + "/recherches.json", "utf8") === "[]\n");
EOF
node octets.mjs 2>&1 | grep -v ExperimentalWarning; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npm run -s bench; echo "bench code=$?"; grep -nE "mkdtemp|tmpdir|RACINE|data/" tests/generer.test.ts tests/tout.test.ts | head
```

Résultat :

```
identique à l'octet près
carte.json f859ac0632bcf1e0
coffres.json bb66dfde475aceff
comptes.json 6bbde0cfcb75eb80
demandes-chemin.json e20d99bfb4edde04
demandes-transfert.json 37517e5f3dc66819
evenements-minuterie.json 37517e5f3dc66819
minuteries-depart.json 842027ab94c1ce4f
recherches.json 37517e5f3dc66819
échec : boum ; fichiers restants : 8
après regénération : carte.json, coffres.json, comptes.json, demandes-chemin.json, demandes-transfert.json, evenements-minuterie.json, minuteries-depart.json, recherches.json, vieux.json
{
  "largeur": 3,
  "hauteur": 2,
  "lignes": [
    "PFE",
    "MCR"
  ]
}

true
bench code=0
tests/generer.test.ts:11:import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
tests/generer.test.ts:12:import { tmpdir } from "node:os";
tests/generer.test.ts:24:  RACINE,
tests/generer.test.ts:30:const TEMPORAIRE = mkdtempSync(join(tmpdir(), "nbs-generer-"));
tests/generer.test.ts:209:  test("le dossier par défaut est data/<échelle>/ à la racine du dépôt", () => {
tests/generer.test.ts:210:    assert.equal(RACINE, resolve(import.meta.dirname, ".."));
tests/tout.test.ts:10:import { tmpdir } from "node:os";
tests/tout.test.ts:35:const RACINE_FICTIVE = join(tmpdir(), "nbs-racine-fictive");
tests/tout.test.ts:95:    racine: RACINE_FICTIVE,
tests/tout.test.ts:194:    const donnees = join(RACINE_FICTIVE, "data", "petite");
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -n -A14 "Propriétaires des fichiers partagés" CONTRIBUTING.md | head -24; S=<tmp-session>/scratchpad/copie; rm -f "$S/bench/jetable.ts"; sed -i '' '/noUncheckedIndexedAccess/d' "$S/tsconfig.json"; cd "$S" && npx tsc --noEmit -p . && echo "types OK sans noUncheckedIndexedAccess"
```

Résultat :

```
64:## Propriétaires des fichiers partagés
65-
66-Chaque fichier partagé a un seul propriétaire. On le modifie par un ticket dédié.
67-
68-| Propriétaire | Fichiers |
69-| --- | --- |
70-| Louis Scarfone | `package.json`, `tsconfig.json`, `biome.json`, `.github/`, `CONTRIBUTING.md`, `CLAUDE.md`, `src/contrat.ts`, `bench/generer.ts`, `bench/generateur/alea.ts`, `BACKLOG.md`, `JOURNAL_IA.md` |
71-| Alexandre Duro | `bench/harness.ts` |
72-| Maxime Caville | `src/serveur/`, `bench/tout.ts`, `README.md` |
73-
74-Chaque responsable de brique possède `src/briqueN-*/`, `tests/briqueN*.test.ts` et `bench/generateur/briqueN.ts`.
75-
76-## Qualité du code
77-
78-- Un commentaire pédagogique sur chaque fonction : le pourquoi, pas la paraphrase du code.
types OK sans noUncheckedIndexedAccess
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && for b in 3-brique1-recherche 4-brique2-minuteries 5-brique3-chemins 6-brique4-transfert 10-harness; do f=$(git diff --name-only origin/feat/2-contrat-briques-vides...origin/feat/$b | grep -E "^(src|bench)/"); n=0; u=0; for x in $f; do n=$((n + $(git show origin/feat/$b:$x | grep -cE " as (number|string|T|Objet|[A-Z][a-zA-Z]*)\b"))); u=$((u + $(git show origin/feat/$b:$x | grep -cE "=== undefined"))); done; echo "$b : casts=$n gardes_undefined=$u"; done; git show origin/feat/5-brique3-chemins:src/brique3-chemins/dijkstra.ts | grep -nE " as number|=== undefined" | head -8
```

Résultat :

```
fatal: path 'src/brique1-recherche/index.ts
src/brique1-recherche/levenshtein.ts' does not exist in 'origin/feat/3-brique1-recherche'
fatal: path 'src/brique1-recherche/index.ts
src/brique1-recherche/levenshtein.ts' does not exist in 'origin/feat/3-brique1-recherche'
3-brique1-recherche : casts=0 gardes_undefined=0
fatal: path 'src/brique2-minuteries/index.ts
src/brique2-minuteries/tas.ts' does not exist in 'origin/feat/4-brique2-minuteries'
fatal: path 'src/brique2-minuteries/index.ts
src/brique2-minuteries/tas.ts' does not exist in 'origin/feat/4-brique2-minuteries'
4-brique2-minuteries : casts=0 gardes_undefined=0
fatal: path 'src/brique3-chemins/dijkstra.ts
src/brique3-chemins/index.ts' does not exist in 'origin/feat/5-brique3-chemins'
fatal: path 'src/brique3-chemins/dijkstra.ts
src/brique3-chemins/index.ts' does not exist in 'origin/feat/5-brique3-chemins'
5-brique3-chemins : casts=0 gardes_undefined=0
fatal: path 'src/brique4-transfert/glouton.ts
src/brique4-transfert/index.ts
src/brique4-transfert/valider.ts' does not exist in 'origin/feat/6-brique4-transfert'
fatal: path 'src/brique4-transfert/glouton.ts
src/brique4-transfert/index.ts
src/brique4-transfert/valider.ts' does not exist in 'origin/feat/6-brique4-transfert'
6-brique4-transfert : casts=0 gardes_undefined=0
10-harness : casts=5 gardes_undefined=2
176:      if ((tasCouts[parent] as number) <= cout) break;
177:      tasCases[k] = tasCases[parent] as number;
178:      tasCouts[k] = tasCouts[parent] as number;
193:    const c = tasCases[tailleTas] as number;
194:    const cout = tasCouts[tailleTas] as number;
201:        (tasCouts[enfant + 1] as number) < (tasCouts[enfant] as number)
205:      if ((tasCouts[enfant] as number) >= cout) break;
206:      tasCases[k] = tasCases[enfant] as number;
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && bash -c 'for b in 3-brique1-recherche 4-brique2-minuteries 5-brique3-chemins 6-brique4-transfert 10-harness; do n=0; u=0; for x in $(git diff --name-only origin/feat/2-contrat-briques-vides...origin/feat/$b | grep -E "^(src|bench)/"); do n=$((n + $(git show origin/feat/$b:$x | grep -cE " as [A-Za-z]+"))); u=$((u + $(git show origin/feat/$b:$x | grep -cE "=== undefined"))); done; echo "$b : casts=$n gardes_undefined=$u"; done'
```

Résultat :

```
3-brique1-recherche : casts=4 gardes_undefined=1
4-brique2-minuteries : casts=6 gardes_undefined=2
5-brique3-chemins : casts=19 gardes_undefined=0
6-brique4-transfert : casts=4 gardes_undefined=0
10-harness : casts=5 gardes_undefined=2
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -hnE "^\s*(test|describe)\(" tests/alea.test.ts tests/generer.test.ts tests/tout.test.ts tests/a-implementer.test.ts | sed 's/^\s*//' | cut -c1-130
```

Résultat :

```
12:describe("aImplementer, l'aide des fonctions vides", () => {
13:  test("fabriquer la fonction vide ne lève rien", () => {
17:  test("l'appeler lève une erreur qui nomme la pièce et son issue", () => {
25:  test("les arguments donnés à la fonction vide ne changent rien", () => {
34:  test("chaque pièce garde son propre nom et son propre numéro", () => {
101:describe("enchainer", () => {
102:  test("lance les étapes dans l'ordre et rend 0 si toutes passent", () => {
114:  test("s'arrête à la première étape qui échoue et dit laquelle", () => {
135:  test("une étape vide s'affiche avec son numéro d'issue, sans trace de pile", () => {
148:  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
166:describe("fabriquerEtapes", () => {
167:  test("quatre étapes : génération, tests, mesures, CSV", () => {
175:  test("l'étape des CSV refuse de tourner sans mesure", () => {
183:describe("principal, la commande npm run tout", () => {
184:  test("enchaîne génération, tests, mesures et CSV avec la graine 2026", () => {
207:  test("des tests rouges arrêtent la commande avant les mesures", () => {
223:  test("refuse moyenne et grande, prévues au sprint 2, avec le code 2", () => {
238:  test("refuse tout le reste avec l'usage et le code 2", () => {
254:describe("lancerCommande", () => {
255:  test("rend le code de sortie du processus fils", () => {
260:  test("une commande introuvable lève une erreur", () => {
92:describe("analyserArguments", () => {
93:  test("une graine et une échelle", () => {
102:  test("moyenne et grande sont prévues au sprint 2", () => {
111:  test("une graine qui n'est pas un entier de 0 à 2^32 - 1", () => {
117:  test("une échelle inconnue", () => {
126:  test("trop ou pas assez d'arguments", () => {
133:describe("fabriquerDonnees", () => {
134:  test("chaque module reçoit son propre flux et les volumes de l'échelle", () => {
143:  test("le résultat a une propriété par fichier", () => {
148:  test("un module vide arrête tout en nommant son issue", () => {
156:describe("versJson", () => {
157:  test("un tableau s'écrit un élément par ligne", () => {
162:  test("un objet s'écrit indenté : la carte se lit ligne par ligne", () => {
171:describe("ecrireDonnees", () => {
172:  test("écrit exactement un fichier par sorte d'objet, dans un dossier créé au besoin", () => {
182:  test("même graine, mêmes octets ; autre graine, autres octets", () => {
193:describe("generer", () => {
194:  test("fabrique puis écrit les données d'une échelle dans un dossier", () => {
201:  test("refuse une échelle sans volumes, sans rien écrire", () => {
208:describe("principal, la commande npm run generer", () => {
209:  test("le dossier par défaut est data/<échelle>/ à la racine du dépôt", () => {
229:  test("une erreur d'usage donne le message, l'usage et le code 2", () => {
243:  test("un module vide arrête la commande en nommant l'issue, sans trace de pile", () => {
259:  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
20:describ
[… 2136 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show origin/feat/4-brique2-minuteries:src/brique2-minuteries/tas.ts | grep -nE "throw new|verifier|function |return false|armer|reporter\(|annuler\(" | head -40
```

Résultat :

```
14:// - armer ou reporter pousse une nouvelle entrée dans le tas, avec la nouvelle
50:function passeAvant(a: Entree, b: Entree): boolean {
62:function pousser(tas: Entree[], entree: Entree): void {
83:function retirerRacine(tas: Entree[]): Entree {
113:function verifierEntier(valeur: unknown, nom: string): asserts valeur is number {
115:    throw new TypeError(`Brique 2 : ${nom} doit être un nombre`);
118:    throw new RangeError(`Brique 2 : ${nom} doit être un entier positif ou nul`);
130: * minuterie en cours. De même, armer une minuterie en cours lève « déjà en
155:  function verifierPasPassee(echeance: number): void {
157:      throw new RangeError(`Brique 2 : l'échéance ${echeance} est déjà passée`);
165:     * Cas limites : réarmer une minuterie déclenchée ou annulée est permis
170:    armer(id: number, echeance: number): void {
171:      verifierEntier(id, "l'identifiant");
172:      verifierEntier(echeance, "l'échéance");
174:        throw new RangeError(`Brique 2 : la minuterie ${id} est déjà en cours`);
176:      verifierPasPassee(echeance);
194:    reporter(id: number, echeance: number): boolean {
195:      verifierEntier(id, "l'identifiant");
196:      verifierEntier(echeance, "l'échéance");
198:      if (etat === undefined) return false;
199:      verifierPasPassee(echeance);
213:    annuler(id: number): boolean {
214:      verifierEntier(id, "l'identifiant");
229:      verifierEntier(tour, "le tour");
231:        throw new RangeError(`Brique 2 : le tour ${tour} n'avance pas`);
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show origin/feat/5-brique3-chemins:src/brique3-chemins/dijkstra.ts | grep -nE "throw new|depart === arrivee|=== arrivee" | head; git show origin/feat/10-harness:bench/harness.ts | sed -n '56,64p;150,160p;286,292p'
```

Résultat :

```
38:    throw new TypeError(`Brique 3 : la ${nom} de la carte doit être un nombre`);
41:    throw new RangeError(`Brique 3 : la ${nom} ${valeur} doit être un entier d'au moins 1`);
63:    throw new TypeError("Brique 3 : la carte est mal formée");
69:    throw new TypeError("Brique 3 : la carte est mal formée");
72:    throw new RangeError(
80:      throw new RangeError(
89:        throw new RangeError(`Brique 3 : la lettre « ${lettre} » en (${x}, ${y}) est inconnue`);
107:    throw new TypeError("Brique 3 : une case doit être un nombre");
110:    throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
286:    if (depart === arrivee) return { cout: 0, cases: [depart] };
  }
  for (const [i, valeur] of valeurs.entries()) {
    if (typeof valeur !== "number" || !Number.isFinite(valeur)) {
      throw new RangeError(
        `Harness : la valeur ${i} de la série n'est pas un nombre fini (${String(valeur)})`,
      );
    }
  }
  return [...valeurs].sort((a, b) => a - b);
 * « ne rend pas la même somme » ; et avec une seule répétition il n'y aurait
 * rien à comparer, NaN passerait en silence.
 *
 * @returns la somme de contrôle à garder
 * Erreurs : pas un nombre, TypeError ; NaN, RangeError ; somme différente,
 * Error du contrat.
 * Complexité : O(1).
 */
function consommer(nom: string, somme: unknown, attendue: number | undefined): number {
  if (typeof somme !== "number") {
    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
 * @param nomFichier le nom du fichier (forme du contrat, sans « .. »)
 * @param entete les noms des colonnes, au moins un
 * @param lignes les lignes, chacune avec autant de cellules que l'en-tête
 * @returns le chemin du fichier écrit
 * Erreurs : voir EcrireCsv dans le contrat.
 * Complexité : O(taille du fichier).
 */
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/verdict-pr17.md`

````
**Verdict de l'agent relecteur : CHANGEMENTS DEMANDÉS**

En bref : le travail est solide. Les constantes, les volumes et les types suivent le cadrage, l'aléa résiste à tout ce que j'ai essayé, et les commandes rendent des messages clairs avec les bons codes de sortie. Ce qui bloque, ce sont **six contradictions dans le texte du contrat**. Les corriger ne touche **que des commentaires** : aucune signature ne change, et chaque correction proposée ci-dessous décrit ce que font déjà les branches #4, #5, #6 et #10. Une lecture du contrat donne un test, une autre lecture donne le code : tant que le texte se contredit, les deux peuvent ne pas s'accorder. Ces corrections demandent un quart d'heure, et les tickets en cours peuvent continuer pendant ce temps.

## Critères d'acceptation

| Critère | Verdict | Preuve |
| --- | --- | --- |
| `src/contrat.ts` : un type par sorte d'objet de « Les données », types des résultats, signatures, constantes, commentaires | OK | Les 8 sortes ont leur type et tous leurs champs (Compte, RecherchePseudo, MinuterieDepart, EvenementMinuterie, Carte, DemandeChemin, Coffre/Objet, DemandeTransfert). Budgets 5/5/20/5 (l. 67-72), 400 tours, coûts P1 F3 C5 M8, E et R à `null` (l. 276-283), montures 500/2 000/4 500/15 500 (l. 337-342), volumes de la petite échelle (l. 135-146), pseudo de 3 à 16, roue de 12 000. Aucun seuil du cadrage n'est changé. Trois bornes sont ajoutées par l'orchestrateur, qui en avait reçu le mandat (saisie de 32 caractères, 10 propositions, `CAPACITE_MAX`) ; elles sont cohérentes avec la fiche (« de 500 à 15 500 hg »). |
| Une fonction vide par pièce, qui lève « … : à implémenter (issue #n) », #3 à #11 | OK | Brique 1 → #3, 2 → #4, 3 → #5, 4 → #6, générateurs 1 et 2 → #7, 3 → #8, 4 → #9, harness → #10, chargement et boucle → #11. Chaque numéro correspond au titre de son issue. |
| `alea.ts` à graine, sur le modèle du cours, un flux indépendant par brique | OK | C'est mulberry32, le générateur du cours, avec un hachage FNV-1a de (graine, nom du flux). Le test « tirer plus dans un flux ne change pas l'autre » passe. Voir aussi « Essais sur l'aléa » plus bas. |
| `npm run generer -- 2026 petite` valide la graine et l'échelle, écrit un JSON par sorte | OK | Code 2 avec l'usage pour : aucun argument, 1 ou 3 arguments, `-1`, `1.5`, `0x10`, `" 2026"`, `""`, `4294967296`, `99999999999999999999`, `PETITE`, `../../tmp`, `data/petite`, `__proto__`. Code 2 avec « prévue au sprint 2 » pour `moyenne` et `grande`. `2026 petite` et `4294967295 petite` donnent le code 1 et « Générateur brique 1 : à implémenter (issue #7) ». Après chacun de ces lancements, aucun dossier `data/` n'existe. |
| `npm run tout -- petite` : enchaînement, arrêt sur la première étape vide, refus de moyenne et grande | OK | `[1/4] génération` puis « étape « génération » pas encore écrite (issue #7) », code 1. Aucun argument, deux arguments, `PETITE`, `moyenne`, `grande`, `../../etc` ou `2026` donnent le code 2 avec l'usage. |
| `CLAUDE.md` : la règle et le renvoi vers les propriétaires | OK | La ligne est ajoutée, et la section « Propriétaires des fichiers partagés » existe bien dans `CONTRIBUTING.md`. |
| Tests d'abord | OK | `95f92a7 test(contrat)` précède `26594fa feat(contrat)`, et `1d0bbcf test(generateur)` précède `f029449` et `7199291`. Remarque : deux commits `feat` ajoutent chacun un test (les tirages figés dans `26594fa`, le garde-fou du CSV dans `7199291`). C'est acceptable, car on ne peut figer des tirages qu'après avoir écrit l'aléa. |
| `npm run verifier` | OK | Lint OK, types OK, 71 tests sur 71. Couverture : 98,76 % des lignes, 97,73 % des branches, 100 % des fonctions. Les seules lignes non couvertes sont les blocs `import.meta.main`. |
| CI | OK | `qualite`, `tests` et `securite` sont verts. |
| DoD : conversations exportées | À FAIRE | La case n'est pas cochée dans la pull request. |

## Bloquant (texte du contrat seulement, compatible avec les branches déjà écrites)

**B1. La règle « ordre des paramètres » contredit l'ordre de la brique 4** (`src/contrat.ts`, l. 26-27). La brique 4 vérifie un objet mal formé (1er paramètre) après la capacité (3e paramètre). Texte proposé :
```
// - Les arguments se vérifient dans l'ordre des paramètres, le type puis la
//   valeur de chacun ; viennent ensuite les vérifications d'état (déjà en
//   cours, déjà passée). La première faute trouvée donne l'erreur. Quand une
//   pièce donne plus bas son propre ordre (brique 4), c'est le sien qui compte.
```

**B2. Brique 2 : l'ordre entre l'état de la minuterie et l'échéance passée n'est pas écrit** (l. 513-519, à ajouter après « Erreurs communes »). Texte proposé, qui décrit ce que fait la branche #4 :
```
 * Ordre des vérifications : le type puis la valeur de l'identifiant, puis de
 * l'échéance ; ensuite l'état de la minuterie (armer lève « déjà en cours »,
 * reporter et annuler rendent false si elle n'est pas en cours) ; enfin
 * l'échéance déjà passée. Reporter une minuterie inconnue rend donc false même
 * avec une échéance passée, et armer une minuterie en cours avec une échéance
 * passée lève « déjà en cours ».
```

**B3. Brique 3 : départ et arrivée sur la même case infranchissable.** La l. 572 donne le coût 0, les l. 591-592 donnent `null`. Texte proposé :
- l. 572 : `Départ égal à l'arrivée : [depart], coût 0, même si cette case est infranchissable (le monstre y est déjà).`
- l. 591-592 : `@returns le chemin, ou null si le joueur est inatteignable (aucun chemin, ou case d'arrivée infranchissable et différente du départ)`

**B4. Brique 3 : une dimension qui n'est pas un nombre.** La règle commune (l. 18-19) donne une TypeError, les l. 603-605 une RangeError, et la branche #5 lève une TypeError. Texte proposé pour les l. 602-605 :
```
 * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; largeur ou
 * hauteur qui n'est pas un nombre : TypeError ; qui n'est pas un entier d'au
 * moins 1, nombre ou longueur de lignes faux, lettre inconnue : RangeError ;
 * messages qui commencent par « Brique 3 : ».
```

**B5. Brique 4 : « ville inconnue » ne peut pas passer avant « objet mal formé ».** Pour tester `Object.hasOwn(objet.valeurs, ville)`, il faut d'abord savoir que l'objet est un objet et que `valeurs` en est un. Deux autres points manquent au texte : quelle valeur se vérifie (toutes les villes, ou seulement celle d'arrivée ?), et ce qui se passe avec une capacité nulle quand la ville est inconnue. Texte proposé pour les l. 631-646, qui décrit ce que fait la branche #6 (`valider.ts`) :
```
 * Erreurs, dans cet ordre (toutes vérifiées avant tout calcul, même avec une
 * capacité nulle) :
 * 1. coffre qui n'est pas un objet avec un tableau `objets` : TypeError
 *    « Brique 4 : le coffre est mal formé » ;
 * 2. ville d'arrivée qui n'est pas une chaîne : TypeError « … » (inchangé) ;
 * 3. capacité qui n'est pas un nombre : TypeError « … » (inchangé) ;
 * 4. capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError « … » ;
 * 5. un objet qui n'est pas un objet, ou dont `valeurs` n'est pas un objet :
 *    TypeError, message qui commence par « Brique 4 : l'objet d'indice <i> » ;
 * 6. un objet sans valeur propre pour la ville d'arrivée (Object.hasOwn) :
 *    RangeError `Brique 4 : ville inconnue « ${villeArrivee} »` ; un coffre
 *    vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
 * 7. un poids qui n'est pas un entier d'au moins 1, ou une valeur dans la
 *    ville d'arrivée (les autres villes ne sont pas lues) qui n'est pas un
 *    entier d'au moins 0 : TypeError ou RangeError, message qui commence par
 *    « Brique 4 : l'objet d'indice <i> ».
```

**B6. Harness : deux phrases qui contredisent la règle commune ou leur propre expression régulière.**
- l. 794-795 (Statistique) : un élément `"3"` ou `null` relève de la TypeError selon la règle commune, mais le test et la branche #10 attendent une RangeError. Texte proposé : `Erreurs : pas un tableau, TypeError ; série vide, ou élément qui n'est pas un nombre fini quel que soit son type ("3", null, NaN), RangeError (exception à la règle commune) ; messages qui commencent par « Harness : ».`
- l. 811-812 (EcrireCsv) : l'expression régulière accepte `a..b.csv` alors que le texte dit « pas de .. », et le harness refuse ce nom. Texte proposé : `nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/ ou qui contient « .. » (a..b.csv est refusé)`.

## À corriger dans cette pull request si c'est rapide

**R1. Brique 4 : des plafonds pour le poids et la valeur (décision d'équipe).** Le contrat accepte tout entier jusqu'à 2^53 - 1. Or le glouton compare `va × pb` et `vb × pa`, et la programmation dynamique additionne des valeurs. Dès que le produit ou la somme dépasse 2^53 (environ 9,007 × 10^15), le résultat devient faux sans aucune erreur, sur une entrée que le contrat déclare valide. Le testeur essaiera `Number.MAX_SAFE_INTEGER`. Proposition :
```ts
/** Poids maximal d'un objet, en hg (100 tonnes) : les produits en croix restent exacts. */
export const POIDS_MAX_OBJET = 1_000_000;
/** Valeur maximale d'un objet, en pièces d'or : 10^6 × 10^9 = 10^15 < 2^53. */
export const VALEUR_MAX_OBJET = 1_000_000_000;
```
Avec ces plafonds, un produit en croix vaut au plus 10^15, sous 2^53. Une somme de valeurs reste exacte jusqu'à 9 millions d'objets dans un coffre, alors que la grande échelle en met au plus 1 000. Le générateur du README reste très en dessous (au plus 350 hg par objet). Le point 7 de B5 deviendrait « entier de 1 à POIDS_MAX_OBJET » et « entier de 0 à VALEUR_MAX_OBJET », et la branche #6 ajouterait deux comparaisons. Si l'équipe refuse ces plafonds, il faut au moins écrire dans le contrat que l'exactitude n'est garantie que sous ces bornes.

**R2. Mesurer** (l. 766-773) : écrire le cas de NaN, déjà traité par la branche #10 : `Somme de contrôle qui n'est pas un nombre : TypeError ; NaN : RangeError ; la même somme est exigée de tous les appels, échauffement compris.` (Ce dernier point est à confirmer avec la branche #10.)

**R3. Retirer `noUncheckedIndexedAccess` de `tsconfig.json` (décision du propriétaire du socle).** Je le recommande. J'ai compté les conversions `as …` et les gardes `=== undefined` ajoutées dans les cinq branches : 38 conversions et 5 gardes. Rien que dans le tas de la brique 3 (`dijkstra.ts`, l. 176-206), il y a 19 `as number`. Un `as number` ne protège de rien à l'exécution : il fait taire le vérificateur. Une garde impossible est une branche morte : il faut un test absurde pour la couvrir, sinon elle compte contre le seuil de 85 % des branches. Dans les deux cas, ce sont des lignes de plus à expliquer au jury. Le risque que l'option couvre (un indice hors du tableau, qui donne `undefined` puis `NaN`) est déjà attrapé par les instances de référence et les tests de propriété. Retirer l'option ne casse rien : sur une copie du dépôt sans elle, `tsc --noEmit` passe, et les conversions déjà écrites deviennent inutiles sans provoquer d'erreur. Chaque responsable pourra les enlever quand il voudra.

**R4. pg_trgm** (après l. 495) : ajouter une phrase pour que personne ne rende `chercher` asynchrone : `L'approche C (pg_trgm, PGlite) n'a qu'une API asynchrone : elle aura sa propre signature (fabrique et chercher qui rendent une Promise), mesurée à part, hors de la boucle des tours.` Le coût est détaillé plus bas.

## À reporter

- `npm run bench` se termine avec le code 0 sans rien afficher, parce que le harness n'a pas encore de bloc `import.meta.main`. C'est pour #10.
- `README.md` présente encore `npm run tout -- moyenne` et `grande` comme disponibles. Il faut ajouter « prévues au sprint 2 » (#11, propriétaire du README).
- L'interface `Alea` (l. 669-687) ne documente les erreurs que de `choisirPondere`. Il manque la limite de 2^32 valeurs pour `entier` et les erreurs de `creerAlea`.
- `ecrireDonnees` ne supprime pas un fichier en trop laissé par une ancienne version (essai : un `vieux.json` est resté). Si l'écriture échoue en route (disque plein), le dossier mélange anciens et nouveaux fichiers. `versJson` écrit `null` pour un `NaN` sans rien dire, mais le chargement de #11 l'attrapera.
- `CAPACITE_MAX` pourrait valoir `CAPACITE_MONTURE.boeuf`, pour n'avoir qu'une seule source. `VOLUMES` et `BUDGET_MS` ne sont en lecture seule que pour TypeScript : à l'exécution, rien n'empêche de les modifier (`Object.freeze` le ferait).
- La couverture ne se juge que sur le total du dépôt, pas fichier par fichier. De plus, V8 compte 100 % de branches pour une fonction jamais appelée : le seuil des branches ne voit donc pas une fonction sans test, seul celui des fonctions la voit (essai ci-dessous).
- Les commits `fix(socle)` touchent `tsconfig.json`, `CONTRIBUTING.md` et le script `test`, qui ne sont pas dans la liste « Fichiers » de l'issue. La description de la pull request le signale en partie, et le propriétaire de ces fichiers est aussi le responsable du ticket : c'est acceptable, mais il vaudrait mieux l'écrire clairement.
- `bench/tout.ts` lit l'heure (`new Date()`) pour nommer les CSV. Les règles le permettent (ce n'est ni une brique ni le générateur), et cette heure ne touche aucune donnée.

## Essais sur l'aléa (`bench/generateur/alea.ts`)

- **Reproductible et indépendant de la plate-forme** : oui. Le code n'utilise que `Math.imul`, des décalages et des ou exclusifs. La somme `t + Math.imul(…)` reste exacte (moins de 2^33) avant d'être ramenée à 32 bits. Le hachage du nom passe par `charCodeAt`. Les premiers tirages sont figés par un test (270596, 663114, 944118), et je les retrouve à l'identique.
- **Deux flux** : leurs tirages sont séparés (un état par flux), donc le critère de l'issue est tenu. Une précision quand même : avec mulberry32, toutes les graines parcourent le même cycle de 2^32 états. Deux flux sont deux fenêtres de ce cycle, et j'ai calculé l'écart entre elles : au moins 786,8 millions de tirages entre deux flux, quelle que soit la graine (essayé avec 0, 1, 2026 et 2027). Les fenêtres ne se chevauchent donc pas tant qu'un générateur de brique tire moins de 786 millions de nombres. La petite échelle en tire quelques millions, et la grande, selon mon estimation, environ 150 millions au plus. À noter dans le commentaire du fichier (à reporter).
- **`entier`** : `entier(5, 5)` rend 5, et `entier(0, 2^32 - 1)` comme `entier(-2^31, 2^31 - 1)` fonctionnent. `entier(0, 2^32)`, `entier(-MAX_SAFE, MAX_SAFE)` et `entier(0, 2^53)` sont refusés. `entier(MAX_SAFE - 1, MAX_SAFE)` est juste. Le résultat ne dépasse jamais max (vérifié par le calcul). Le biais est au plus n/2^32, donc invisible : un khi-deux sur 10^6 tirages de `entier(0, 9)` donne 13,9, pour un seuil à 1 % de 21,7.
- **`choisirPondere`** : `[0,5,0,5,0]` ne rend que b et d (49 739 et 50 261 tirages). Un seul poids non nul en dernière position (1e-300) sort toujours. `[1, MAX_VALUE/2]` est juste. Une somme qui déborde, un `-0` seul ou `NaN` donnent une RangeError, et `"1"` une TypeError.
- **`melanger`** : c'est un vrai Fisher-Yates. Sur 480 000 mélanges de 4 éléments, les 24 permutations sortent toutes, avec un khi-deux de 27,0 pour un seuil de 41,6. La liste reçue n'est pas modifiée. Limite inhérente, sans gravité ici : avec un état de 32 bits, toutes les permutations de 13 éléments ou plus ne sont pas atteignables.
- **Graine** : `-0` donne les mêmes tirages que 0. `2^32`, `2026.0000001` et `"2026"` sont refusés.

## `bench/generer.ts` et `bench/tout.ts`

- `import.meta.main` fonctionne sous `tsx` (les deux commandes réagissent), et l'import par les tests ne lance rien.
- J'ai lancé deux fois `generer` avec de faux modules qui tirent dans leur flux : les 8 fichiers sont identiques à l'octet près, et la carte s'écrit une ligne par ligne. Quand un module échoue, rien n'est écrit et les fichiers précédents restent intacts.
- Les tests écrivent dans `tmpdir()`, jamais dans `data/` ni dans `bench/resultats/` du dépôt.

## Socle : tests sans `tsx`

J'ai ajouté un fichier jetable sans test sur une copie du dépôt. Les lignes annoncées sont les vraies lignes du `.ts` (8-13 et 16-21 pour les deux corps de fonction). Avec un gros fichier non testé, la couverture tombe à 62 % des lignes et 10,7 % des fonctions : `node --test` sort avec le code 1 et les messages « does not meet threshold ». Le seuil mord donc. En revanche, ce fichier affichait 100 % de branches (voir « À reporter »).

## pg_trgm : ce que coûtera l'asynchrone

À ma connaissance, PGlite n'expose que des requêtes asynchrones (je ne l'ai pas vérifié dans le paquet, qui n'est pas installé). Or tout est synchrone dans le contrat : `CreerChercheurDePseudo`, `chercher`, `Mesurer` (`fonction: () => number`) et `RejouerTours`. Mesurer l'approche C demandera donc :
1. dans le contrat, une signature asynchrone à part, où la fabrique (qui insère 50 000 comptes et crée l'index) et `chercher` rendent une Promise ;
2. dans le harness, un `mesurerAsynchrone` qui attend la Promise entre deux lectures de l'horloge ;
3. une décision sur la boucle des tours. La rendre asynchrone pour tout le monde ajouterait le coût des micro-tâches au chronomètre des quatre briques : je le déconseille. Il vaut mieux mesurer pg_trgm à part, en rejouant les recherches tour par tour, et le comparer aux approches A et B sur le seul budget de la brique 1.

Le passage par la boucle d'événements et par la base compte dans le temps mesuré. C'est honnête : c'est précisément ce que la fiche prédit (« chaque recherche passe par la base »). Ce chantier tient dans un ticket du sprint 2. Il suffit d'ajouter maintenant la phrase de R4.

## Ce que je n'ai pas pu vérifier

- Les vrais modules du générateur : ils sont vides, donc l'identité à l'octet près n'est vérifiée qu'avec de faux modules.
- La durée de `npm run tout -- petite`, qui doit rester sous 10 minutes : la commande s'arrête aujourd'hui dès la première étape.
- L'API de PGlite, faute du paquet.
- La brique 1 (#3) contre les points de son contrat : je n'ai regardé de près que les branches #4, #5, #6 et #10.
- Windows (`shell: true` pour `npm.cmd`).

````

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/verdict-pr17.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
F=<tmp-session>/scratchpad/verdict-pr17.md; sed -i '' 's/: 38 conversions et 5 gardes\./: environ 38 conversions et 5 gardes./' "$F" && grep -c "environ 38" "$F" && gh pr review 17 -R RaptorZ99/nuit-blanche-studio --comment --body-file "$F" && gh pr view 17 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1] | .state + " " + .url'
```

Résultat :

```
1
COMMENTED
[This command modified 1 file you've previously read: ../../../../../../../../..<tmp-session>/scratchpad/verdict-pr17.md. Call Read before editing.]
```

### Outil : Bash

```bash
gh api repos/RaptorZ99/nuit-blanche-studio/pulls/17/reviews --jq '.[-1] | .html_url + " | " + (.body[0:60])'; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git status --short | head -3; ls data 2>&1 | head -1
```

Résultat :

```
https://github.com/RaptorZ99/nuit-blanche-studio/pull/17#pullrequestreview-6153446841 | **Verdict de l'agent relecteur : CHANGEMENTS DEMANDÉS**

En 
ls: data: No such file or directory
```

### Réponse de l'agent (15:06:01 UTC)

Verdict : **CHANGEMENTS DEMANDÉS**, mais seulement sur le texte du contrat. Aucune signature ne change, et chaque correction proposée décrit ce que font déjà les branches #4, #5, #6 et #10 : les tickets en cours peuvent continuer. Le verdict est publié dans la pull request : https://github.com/RaptorZ99/nuit-blanche-studio/pull/17#pullrequestreview-6153446841. Le worktree n'a pas bougé, rien n'est commité ni poussé, et il n'existe aucun dossier `data/`.

Les critères de l'issue sont tous remplis. Les 8 sortes de données ont leur type avec tous leurs champs, et aucune constante ne s'écarte du cadrage. `npm run verifier` passe (71 tests sur 71, 98,8 % des lignes couvertes), et la CI `qualite`, `tests`, `securite` est verte. Les tests viennent avant le code. Seule la case « conversations exportées » n'est pas cochée.

## Ce que l'auteur doit changer dans `src/contrat.ts`

**Bloquant (six contradictions dans le texte)**

- **B1, l. 26-27 :** la règle « ordre des paramètres » contredit l'ordre propre à la brique 4. Il faut ajouter : « type puis valeur de chaque argument, puis l'état (déjà en cours, déjà passée) ; quand une pièce donne son propre ordre, c'est le sien qui compte ».
- **B2, l. 513-519, brique 2 :** l'ordre des vérifications n'est pas écrit. Il faut écrire : les types et valeurs de l'identifiant puis de l'échéance, puis l'état de la minuterie (`armer` lève « déjà en cours », `reporter` et `annuler` rendent `false`), puis l'échéance passée. J'ai vérifié que la branche #4 fait exactement cela.
- **B3, l. 572 et 591-592, brique 3 :** quand le départ et l'arrivée sont la même case, le contrat doit dire `[depart]` et coût 0, même si la case est infranchissable. `null` ne vaut que pour une arrivée infranchissable différente du départ.
- **B4, l. 602-605, brique 3 :** une largeur ou une hauteur qui n'est pas un nombre doit donner une TypeError, comme le dit la règle commune et comme le fait la branche #5 ; le texte actuel dit RangeError.
- **B5, l. 631-646, brique 4 :** il faut réécrire les erreurs en sept étapes. La forme des objets (un objet, avec `valeurs` qui est un objet) doit passer avant « ville inconnue », puisqu'on ne peut pas tester la ville sans elle. Ensuite viennent le poids et la valeur. Il faut aussi écrire que seule la valeur de la ville d'arrivée est vérifiée, et que tout se vérifie avant le calcul, même avec une capacité nulle. C'est ce que fait la branche #6 (`valider.ts`).
- **B6, harness :**
  - l. 794-795 : un élément de la série qui n'est pas un nombre fini donne une RangeError, quel que soit son type. C'est une exception à la règle commune, à écrire telle quelle.
  - l. 811-812 : il faut ajouter « ou qui contient « .. » ». L'expression régulière accepte `a..b.csv`, que le harness refuse.

**À corriger dans cette pull request si c'est rapide**

- **R1, plafonds de la brique 4 (décision d'équipe) :** `POIDS_MAX_OBJET = 1_000_000` hg et `VALEUR_MAX_OBJET = 1_000_000_000` pièces d'or. Avec ces bornes, les produits en croix du glouton restent sous 10^15, donc sous 2^53. Sans elles, des valeurs proches de `MAX_SAFE_INTEGER` donnent un résultat faux sans aucune erreur.
- **R2, `Mesurer` :** écrire qu'une somme de contrôle qui n'est pas un nombre donne une TypeError, et `NaN` une RangeError, comme le fait déjà la branche #10.
- **R3, `noUncheckedIndexedAccess` :** je recommande de retirer cette option de `tsconfig.json`. J'ai compté environ 38 conversions `as …` et 5 gardes `=== undefined` dans les cinq branches, dont 19 dans le tas de la brique 3. Ces conversions ne protègent de rien à l'exécution, et les gardes sont des branches mortes qui comptent contre le seuil de 85 %. Sur une copie du dépôt sans l'option, les types passent, et aucune branche ne casse. La décision revient au propriétaire du socle.
- **R4, pg_trgm (après l. 495) :** ajouter une phrase qui annonce une signature asynchrone à part, mesurée hors de la boucle des tours.

## Ce que coûtera l'asynchrone de pg_trgm

Il faudra trois choses :
- une fabrique et un `chercher` qui rendent une Promise, dans une signature à part ;
- un `mesurerAsynchrone` dans le harness ;
- mesurer pg_trgm à part, sur le seul budget de la brique 1. Rendre la boucle des tours asynchrone pour tout le monde fausserait le chronomètre des quatre briques.

Le temps du passage par la base compte dans la mesure, et c'est ce que prédit la fiche. Le tout tient dans un ticket du sprint 2.

## Les autres points vérifiés

- **L'aléa :** il est reproductible et ne dépend pas de la plate-forme ; j'ai retrouvé les tirages figés 270596, 663114, 944118. Les bornes de `entier` sont justes (une seule valeur, 2^32 valeurs). Le tirage pondéré et le mélange passent mes tests statistiques. Une nuance : les quatre flux sont des fenêtres d'un même cycle de 2^32 états, écartées d'au moins 786,8 millions de tirages quelle que soit la graine. Elles ne se chevauchent pas tant qu'un générateur de brique en tire moins que cela, ce qui est vrai aux trois échelles d'après mon estimation.
- **Les commandes :** toutes les formes fautives demandées donnent un message clair et le code 2 avec l'usage, et rien n'est écrit quand ça échoue. L'écriture est identique à l'octet près d'un lancement à l'autre (vérifié avec de faux modules). `import.meta.main` fonctionne sous `tsx`.
- **La couverture sans `tsx` :** le seuil mord (code 1 avec un gros fichier non testé) et les lignes annoncées sont les vraies. En revanche, une fonction jamais appelée affiche 100 % de branches : seul le seuil des fonctions la voit.

## À reporter

- `npm run bench` se termine avec le code 0 sans rien afficher (pour #10).
- Le README présente encore `moyenne` et `grande` comme disponibles (pour #11).
- Les erreurs de l'interface `Alea` ne sont pas documentées.
- Un fichier en trop d'une ancienne génération reste dans `data/`.
- Les commits `fix(socle)` touchent des fichiers hors de la liste de l'issue (`tsconfig.json`, `CONTRIBUTING.md`, le script `test`). C'est signalé en partie dans la pull request, il vaudrait mieux le dire clairement.

## Ce que je n'ai pas pu vérifier

- Les vrais modules du générateur, encore vides.
- La durée de `npm run tout -- petite` (moins de 10 minutes), puisque la commande s'arrête aujourd'hui à la génération.
- L'API de PGlite, dont le paquet n'est pas installé.
- La branche de la brique 1 (#3), que je n'ai pas lue de près.
- Le comportement sous Windows.

**Proposition pour `JOURNAL_IA.md` :** « J7, relecture de la PR #17 (contrat) : demandé une relecture du contrat contre le cadrage et un essai de l'aléa et des commandes ; gardé les six clarifications du texte, compatibles avec les briques déjà écrites ; rejeté l'idée de rendre la boucle des tours asynchrone pour pg_trgm ; erreur trouvée : le contrat se contredit sur six points (ordre des vérifications, case de départ infranchissable, TypeError ou RangeError, `..` dans les noms de CSV) et ne plafonne pas les valeurs de la brique 4 (risque de dépasser 2^53). »

## Message reçu (15:10:52 UTC)

The coordinator sent a message while you were working:
Seconde relecture de la PR #17 (contrat) : l'auteur a poussé ses corrections, dis-moi si tes six points bloquants sont levés. Vise 4 minutes : toute la séance attend cette fusion. `git pull` dans le worktree, puis `git diff 7199291..HEAD` (quatre commits : `71d7947`, `41bb794`, `da77e9f`, `b3cdf1d`).

Ce qui a été fait :
- B1 à B6 : écrits dans `src/contrat.ts` comme tu l'as proposé, en restant compatibles avec ce que font les briques.
- R1, les plafonds de la brique 4 : `POIDS_MAX_OBJET` et `VALEUR_MAX_OBJET` valent tous les deux 10^6, et non 10^9 pour la valeur. C'est ma décision : avec 10^6 des deux côtés, les produits en croix (au plus 10^12) et aussi toutes les sommes d'un coffre (au plus 2^32 objets fois 10^6) restent sous 2^53, quelle que soit la taille du coffre ; avec 10^9, une somme de valeurs pouvait encore dépasser 2^53 au-delà de neuf millions d'objets. Dis si le raisonnement tient.
- R2, R4 : écrits. R3 : `noUncheckedIndexedAccess` retiré de `tsconfig.json`.
- En plus de ta relecture : la formule de la somme de contrôle de la boucle des tours est maintenant dans le contrat, `somme = (Math.imul(somme + 1, 31) + x) >>> 0` en partant de 0, avec cinq exemples (`[]` 0, `[0]` 31, `[5]` 36, `[0, 5]` 997, `[-1]` 30). Une première version sans le « + 1 » ne voyait pas un 0 en tête ; refais les cinq calculs et dis si la formule a un autre défaut de ce genre. L'horloge d'`OptionsRejeu` devient facultative. Les erreurs de la boucle, du chargement, des modules du générateur et de l'aléa sont documentées. La brique 1 dit que la limite de 32 caractères se compte avant la mise en minuscules.

Vérifie que rien dans ces quatre commits ne change une signature dont dépendent les branches déjà écrites (briques 1 à 4, harness, générateur, boucle), puis `npm run verifier`. Publie ton second verdict dans la PR #17, même format, et rends-moi le verdict avec ce qui reste. Tes points « à reporter » vont dans le backlog. Toujours aucune modification de fichier suivi.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git pull -q && git log --oneline 7199291..HEAD && git diff --stat 7199291..HEAD && (npm run -s verifier > <tmp-session>/scratchpad/verifier2.log 2>&1; echo "code=$?" >> <tmp-session>/scratchpad/verifier2.log) &
```

Résultat :

```
b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
71d7947 docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés
 CLAUDE.md      |   2 +-
 src/contrat.ts | 197 +++++++++++++++++++++++++++++++++++++++++----------------
 tsconfig.json  |   1 -
 3 files changed, 145 insertions(+), 55 deletions(-)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git diff 7199291..HEAD -- src/contrat.ts CLAUDE.md tsconfig.json
```

Résultat :

```
diff --git a/CLAUDE.md b/CLAUDE.md
index 84972d1..fbd0414 100644
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ -39,7 +39,7 @@ Ces commandes se créent au fil des tickets. Quand une commande change, on met l
 
 ## Les règles du code
 
-- TypeScript avec `tsx`, Node 24, tests avec `node:test`.
+- TypeScript, Node 24 : les scripts (`generer`, `bench`, `tout`) passent par `tsx` ; les tests (`node:test`) passent par Node seul, qui retire lui-même les types, pour une couverture juste.
 - Le code des ateliers du cours sert de modèle (`../efrei-logistique-perf/bench/`) : on l'adapte et on le comprend avant de le reprendre.
 - Aucun aléa sans graine : pas de `Math.random()`, pas d'heure. La graine est 2026.
 - Le générateur (`bench/generer.ts`) n'écrit que des données : un JSON par sorte d'objet dans `data/<échelle>/`, qui n'est pas commité. Même graine, mêmes empreintes. Les volumes sont ceux du cahier des charges, et les cas limites du README sont là dès la petite échelle.
diff --git a/src/contrat.ts b/src/contrat.ts
index de8cbe1..ae0c716 100644
--- a/src/contrat.ts
+++ b/src/contrat.ts
@@ -23,8 +23,11 @@
 //   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
 //   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
 //   pour les autres, seul le début est imposé.
-// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
-//   trouvée donne l'erreur.
+// - Les arguments se vérifient dans l'ordre des paramètres, le type puis la
+//   valeur de chacun ; viennent ensuite les vérifications d'état (déjà en
+//   cours, déjà passée). La première faute trouvée donne l'erreur. Quand une
+//   pièce donne plus bas son propre ordre (brique 2, brique 4), c'est le sien
+//   qui compte.
 // - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
 //   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
 // - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
@@ -348,17 +351,35 @@ export const CAPACITE_MONTURE: Readonly<Record<Monture, number>> = {
  */
 export const CAPACITE_MAX = 15_500;
 
+/**
+ * Le plus grand poids permis pour un objet, en hectogrammes (100 tonnes).
+ *
+ * Pourquoi un plafond, avec VALEUR_MAX_OBJET : le glouton compare deux ratios
+ * par un produit en croix (valeur de a x poids de b), et la programmation
+ * dynamique additionne des valeurs. Avec ces deux bornes, tout produit en croix
+ * vaut au plus 10^12 et toute somme d'un coffre au plus 2^32 objets x 10^6 :
+ * tout reste un entier exact, sous 2^53. Sans elles, des valeurs proches du plus
+ * grand entier sûr fausseraient l'ordre du glouton sans aucune erreur. Les
+ * valeurs du jeu sont très en dessous : un légendaire de 35 kg (350 hg) vaut
+ * moins de 10 000 pièces d'or.
+ */
+export const POIDS_MAX_OBJET = 1_000_000;
+
+/** La plus grande valeur permise pour un objet, en pièces d'or (voir POIDS_MAX_OBJET). */
+export const VALEUR_MAX_OBJET = 1_000_000;
+
 /** Un 
[… 16777 caractères coupés à l'export]
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/copie2; W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-2"; cat <tmp-session>/scratchpad/verifier2.log | grep -E "Checked|ℹ (tests|pass|fail)|all files|code=|error" ; rm -rf "$S" && mkdir -p "$S" && cd "$W" && git archive HEAD | tar -x -C "$S" && ln -s "$W/node_modules" "$S/node_modules" && for b in 3-brique1-recherche 4-brique2-minuteries 5-brique3-chemins 6-brique4-transfert 10-harness; do files=$(git diff --name-only origin/feat/2-contrat-briques-vides...origin/feat/$b | tr '\n' ' '); git archive origin/feat/$b ${=files} | tar -x -C "$S"; done; cd "$S" && npx tsc --noEmit -p . && echo "TYPES OK : 5 branches + nouveau contrat" ; node --test "tests/**/*.test.ts" 2>&1 | grep -E "^ℹ (tests|pass|fail)"; git -C "$W" show origin/feat/3-brique1-recherche:src/brique1-recherche/levenshtein.ts | grep -nE "length > |LONGUEUR_MAX|toLowerCase" | head -5; git -C "$W" show origin/feat/6-brique4-transfert:src/brique4-transfert/valider.ts | grep -nE "MAX_OBJET|isSafeInteger|< 1|< 0" | head
```

Résultat :

```
Checked 23 files in 7ms. No fixes applied.
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.82 |    97.73 |  100.00 | 
code=0
TYPES OK : 5 branches + nouveau contrat
ℹ tests 240
ℹ pass 240
ℹ fail 0
14:  LONGUEUR_MAX_SAISIE,
22:// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
24:let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
25:let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
40: * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
56:  if (!Number.isSafeInteger(capacite) || capacite < 0 || capacite > CAPACITE_MAX) {
89:    if (!Number.isSafeInteger(poids) || poids < 1) {
97:    if (!Number.isSafeInteger(valeur) || valeur < 0) {
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad/copie2; cd "$S" && sed -n 20,30p src/brique1-recherche/levenshtein.ts && grep -nE "rangee(Precedente|Courante) = new|length" src/brique1-recherche/levenshtein.ts | head -12 && cat > <tmp-session>/scratchpad/essais/i.mjs <<EOF
const { creerChercheurDePseudo } = await import("$S/src/brique1-recherche/index.ts");
const c = creerChercheurDePseudo([{ id: 0, pseudo: "abc" }, { id: 1, pseudo: "Zzzzzzzzzzzzzzzz" }]);
for (const s of ["İ".repeat(32), "İ".repeat(16) + "abc", "a".repeat(32)]) console.log(JSON.stringify(s.slice(0,6)), s.length, s.toLowerCase().length, JSON.stringify(c.chercher(s)));
EOF
node <tmp-session>/scratchpad/essais/i.mjs 2>&1 | grep -v Experimental
```

Résultat :

```
// le module et réutilisées à chaque distance : 50 000 distances par recherche
// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);

/**
 * Distance de Levenshtein entre deux mots : le nombre minimal de lettres à
 * ajouter, retirer ou remplacer pour passer de `a` à `b`. Chaque opération
 * coûte 1 ; deux lettres inversées coûtent donc 2 (deux remplacements), et une
24:let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
25:let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
33: * La table complète aurait (a.length + 1) × (b.length + 1) cases, mais la case
42: * @returns la distance, entier de 0 à max(a.length, b.length)
48:  const longueurA = a.length;
49:  const longueurB = b.length;
173:  for (let i = 0; i < comptes.length; i++) {
207:    if (saisie.length > LONGUEUR_MAX_SAISIE) {
210:    if (saisie.length === 0) {
234:      let place = meilleurs.length - 1;
246:      if (meilleurs.length > MAX_PROPOSITIONS) {
"İİİİİİ" 32 64 [{"id":0,"pseudo":"abc","distance":64},{"id":1,"pseudo":"Zzzzzzzzzzzzzzzz","distance":64}]
"İİİİİİ" 19 35 [{"id":0,"pseudo":"abc","distance":32},{"id":1,"pseudo":"Zzzzzzzzzzzzzzzz","distance":35}]
"aaaaaa" 32 32 [{"id":0,"pseudo":"abc","distance":31},{"id":1,"pseudo":"Zzzzzzzzzzzzzzzz","distance":32}]
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/verdict2-pr17.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Seconde relecture : j'ai relu les quatre commits `71d7947`, `41bb794`, `da77e9f` et `b3cdf1d`, soit `git diff 7199291..HEAD`. Les six points bloquants sont levés, et aucune signature dont dépendent les branches déjà écrites n'a changé.

## Les six points bloquants

| Point | Verdict | Preuve |
| --- | --- | --- |
| B1, la règle commune de l'ordre des vérifications | Levé | l. 26-30 : type puis valeur, puis l'état ; l'ordre propre d'une pièce (brique 2, brique 4) l'emporte. |
| B2, l'ordre des vérifications de la brique 2 | Levé | Le texte proposé est repris tel quel. Il correspond à `tas.ts` de #4 : types aux l. 171-172, état aux l. 174 et 198, échéance passée aux l. 176 et 199. |
| B3, départ égal à l'arrivée sur une case infranchissable | Levé | `Chemin.cases` et le `@returns` sont réécrits ; c'est le comportement de `dijkstra.ts` de #5, l. 286. |
| B4, une dimension de carte qui n'est pas un nombre | Levé | TypeError, comme le fait #5 aux l. 38 et 41. |
| B5, l'ordre des erreurs de la brique 4 | Levé | Les sept étapes sont écrites, avec « toutes vérifiées avant tout calcul » et « les autres villes ne sont pas lues ». C'est l'ordre de `valider.ts` de #6. |
| B6, les deux phrases du harness | Levé | `Statistique` : RangeError quel que soit le type, présentée comme une exception voulue. `EcrireCsv` : « ou qui contient « .. » ». Ce sont les comportements de #10. |

## Ce qui a changé et ce que je vérifie

- **Les signatures :** la seule modification de type est `OptionsRejeu.horloge`, qui devient facultative. Aucune branche ne l'utilise (#11 n'est pas encore écrite) et `bench/tout.ts` la passe toujours. Tout le reste est du commentaire, plus deux constantes nouvelles. Pour le vérifier, j'ai assemblé dans un dossier jetable le contrat de `HEAD` et les fichiers des branches #3, #4, #5, #6 et #10 : `tsc --noEmit` passe et `node --test` donne 240 tests sur 240.
- **`npm run verifier` :** lint OK, types OK, 71 tests sur 71. Couverture : 98,82 % des lignes, 97,73 % des branches, 100 % des fonctions.
- **R1, les plafonds à 10^6 des deux côtés :** le raisonnement tient. Un produit en croix vaut au plus 10^6 × 10^6 = 10^12. Un tableau JavaScript a au plus 2^32 - 1 éléments, donc une somme de poids ou de valeurs reste sous 2^32 × 10^6 ≈ 4,3 × 10^15, plus petit que 2^53 ≈ 9,007 × 10^15, quelle que soit la taille du coffre. La borne de la programmation dynamique et celle du backtracking (valeur × capacité restante, au plus 10^6 × 15 500) sont exactes elles aussi. Il reste une chose à faire, dans #6 : `valider.ts` ne vérifie encore que `poids < 1` et `valeur < 0` (l. 89 et 97). Il faut y ajouter `> POIDS_MAX_OBJET` et `> VALEUR_MAX_OBJET`, et le générateur (#9) devra rester sous ces plafonds.
- **R2, R3, R4 :** faits. Sans `noUncheckedIndexedAccess`, les types passent.
- **Brique 1, la limite de 32 caractères comptée avant la mise en minuscules :** j'ai essayé la branche #3 avec `"İ".repeat(32)`, qui fait 64 unités une fois en minuscules. Les distances rendues sont justes (64 et 64), sans erreur ni `NaN`.

## La somme de contrôle

J'ai refait les cinq exemples à la main avec `s = (Math.imul(s + 1, 31) + x) >>> 0` en partant de 0 :
- `[]` donne 0 ;
- `[0]` donne 31 × 1 + 0 = 31 ;
- `[5]` donne 31 + 5 = 36 ;
- `[0, 5]` : après 0, s = 31 ; puis 31 × 32 + 5 = 997 ;
- `[-1]` donne 31 - 1 = 30.

Les cinq valeurs sont justes. Le calcul reste exact : `s + 1` vaut au plus 2^32, que `Math.imul` ramène à 32 bits. Une valeur totale de transfert, au plus 4,3 × 10^15 grâce aux plafonds, s'ajoute sans perte avant `>>> 0`. Et -1 donne bien 2^32 - 1.

Il reste un défaut du même genre que le « + 1 » (à corriger dans cette pull request si c'est rapide, sinon dans #11, qui écrira la boucle) :

- **Pour les recherches, la frontière entre deux résultats est invisible.** Les identifiants de toutes les recherches d'un tour sont mis bout à bout : `[3, 4]` puis `[5]` donne la même somme que `[3]` puis `[4, 5]`. Une recherche qui ne rend rien (saisie vide, ou approche par index qui ne trouve rien) donne la même somme que pas de recherche du tout. Les trois autres briques n'ont pas ce problème : la brique 2 a un seul résultat par tour, et les briques 3 et 4 lisent une valeur par demande. Texte proposé pour la ligne « recherches » : `- recherches : pour chaque recherche, le nombre de propositions, puis l'identifiant de chacune, dans l'ordre rendu ;`. Aucune branche n'écrit encore la boucle, donc ce changement ne casse rien.

Une remarque, à reporter : multiplier par 31 laisse des erreurs qui se compensent passer inaperçues. Par exemple, `[0, 31]` et `[1, 0]` donnent tous deux 1 023 : il faut qu'une valeur soit trop grande de 1 et la suivante trop petite de 31. C'est peu probable. Si l'équipe veut l'écarter, un grand multiplicateur impair comme `0x01000193`, déjà présent dans `alea.ts`, garde la même formule.

## À reporter (vers le backlog)

Ce sont les points de la première relecture, plus ceux de celle-ci :
1. `npm run bench` se termine avec le code 0 sans rien afficher : il manque le bloc `import.meta.main` (#10).
2. `README.md` : préciser que `moyenne` et `grande` sont « prévues au sprint 2 » (#11, propriétaire du README).
3. `alea.ts` : écrire dans le commentaire la limite des flux (au moins 786,8 millions de tirages entre deux flux).
4. `ecrireDonnees` ne supprime pas un fichier en trop d'une ancienne génération, et `versJson` écrit `null` pour un `NaN` sans rien dire.
5. `CAPACITE_MAX` pourrait valoir `CAPACITE_MONTURE.boeuf` ; `VOLUMES` et `BUDGET_MS` ne sont pas gelés par `Object.freeze`.
6. La couverture ne se juge que sur le total du dépôt, et une fonction jamais appelée compte 100 % de branches.
7. Brique 4 (#6) : ajouter les contrôles `POIDS_MAX_OBJET` et `VALEUR_MAX_OBJET` ; générateur (#9) : rester sous ces plafonds.
8. Somme de contrôle : le multiplicateur 31 (remarque ci-dessus), si l'équipe le juge utile.
9. Signature asynchrone de pg_trgm et `mesurerAsynchrone` dans le harness : un ticket du sprint 2.
10. Conversations des agents à exporter dans `conversations-ia/2026-12-02-J7/` (la case de la DoD n'est pas cochée).

## Ce que je n'ai pas pu vérifier

Les mêmes points qu'à la première relecture : les vrais modules du générateur, la durée de `npm run tout -- petite`, l'API de PGlite et Windows.

```

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/verdict2-pr17.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh pr review 17 -R RaptorZ99/nuit-blanche-studio --comment --body-file <tmp-session>/scratchpad/verdict2-pr17.md && gh api repos/RaptorZ99/nuit-blanche-studio/pulls/17/reviews --jq '.[-1] | .html_url + " | " + (.body[0:55])'; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git status --short | wc -l
```

Résultat :

```
https://github.com/RaptorZ99/nuit-blanche-studio/pull/17#pullrequestreview-6153592904 | **Verdict de l'agent relecteur : APPROUVÉ**

Seconde re
       0
```

### Réponse de l'agent (15:13:03 UTC)

Second verdict : **APPROUVÉ**. Les six points bloquants sont levés. Le verdict est publié dans la pull request : https://github.com/RaptorZ99/nuit-blanche-studio/pull/17#pullrequestreview-6153592904. Je n'ai modifié aucun fichier suivi.

**Les points bloquants :** B1 à B6 sont écrits comme je les avais proposés, et le texte correspond au code des branches. Pour la brique 2, la branche #4 vérifie les types, puis l'état de la minuterie, puis l'échéance passée. Pour la brique 3, la branche #5 rend le coût 0 quand le départ égale l'arrivée et lève une TypeError pour une dimension qui n'est pas un nombre. Pour la brique 4, l'ordre en sept étapes est celui de `valider.ts` dans #6. Pour le harness, la branche #10 lève bien une RangeError dans une série et refuse `..`.

**Les signatures :** la seule modification de type est l'horloge d'`OptionsRejeu`, devenue facultative. Aucune branche ne s'en sert, et `bench/tout.ts` la passe toujours. Pour vérifier, j'ai assemblé dans un dossier jetable le nouveau contrat et les fichiers des branches #3, #4, #5, #6 et #10 : les types passent, et 240 tests sur 240 aussi.

**`npm run verifier` :** il passe, avec 71 tests sur 71 et 98,8 % des lignes couvertes.

**Les plafonds à 10^6 :** le raisonnement tient. Un produit en croix vaut au plus 10^12. Un tableau JavaScript ne dépasse pas 2^32 éléments, donc une somme reste sous 4,3 × 10^15, plus petit que 2^53, quelle que soit la taille du coffre. Il reste à faire dans #6 : `valider.ts` ne vérifie pas encore ces plafonds (l. 89 et 97).

**La somme de contrôle :** les cinq exemples sont justes (0, 31, 36, 997, 30), et le calcul reste exact sur 32 bits. Il reste un défaut du même genre que celui du « + 1 » : pour les recherches, la frontière entre deux résultats ne se voit pas.
- `[3, 4]` puis `[5]` donne la même somme que `[3]` puis `[4, 5]`.
- Une recherche qui ne rend rien ne se distingue pas d'un tour sans recherche.
- Correction proposée : « pour chaque recherche, le nombre de propositions, puis l'identifiant de chacune ». Elle ne casse rien, puisque personne n'a encore écrit la boucle. Elle n'est pas bloquante : dans cette pull request si c'est rapide, sinon dans #11.
- Une remarque mineure : avec le multiplicateur 31, `[0, 31]` et `[1, 0]` donnent la même somme (1 023). Un grand multiplicateur impair, comme celui déjà utilisé dans `alea.ts`, l'éviterait.

**Pour le backlog :**
1. `npm run bench` se termine sans rien afficher (#10).
2. Le README doit dire que `moyenne` et `grande` sont « prévues au sprint 2 » (#11).
3. Écrire dans `alea.ts` l'écart d'au moins 786,8 millions de tirages entre deux flux.
4. `ecrireDonnees` laisse un fichier en trop d'une ancienne génération, et `versJson` écrit `null` pour un `NaN` sans rien dire.
5. `CAPACITE_MAX` devrait valoir `CAPACITE_MONTURE.boeuf`, et `VOLUMES` et `BUDGET_MS` devraient être gelés.
6. La couverture ne se juge que sur le total du dépôt, et une fonction jamais appelée compte 100 % de branches.
7. Ajouter les plafonds dans #6, et rester dessous dans le générateur #9.
8. Le multiplicateur 31 de la somme de contrôle, si l'équipe le juge utile.
9. Un ticket du sprint 2 pour la signature asynchrone de pg_trgm et un `mesurerAsynchrone` dans le harness.
10. Exporter les conversations des agents (case de la DoD non cochée).

**Ce que je n'ai toujours pas pu vérifier :** les vrais modules du générateur, la durée de `npm run tout -- petite`, l'API de PGlite et Windows.

Les deux textes publiés sont dans `<tmp-session>/scratchpad/verdict-pr17.md` et `<tmp-session>/scratchpad/verdict2-pr17.md`.
