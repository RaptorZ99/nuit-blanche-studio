# Conversation IA - agent auteur (Claude Opus 5.5)

- Agent : agent auteur (Claude Opus 5.5)
- Effort : xhigh
- Issue : #2 - Contrat entre les briques, fonctions vides et commande unique
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:30:15 UTC)

Tu es l'agent auteur de l'issue #2 du dépôt GitHub `RaptorZ99/nuit-blanche-studio` : le contrat entre les briques. Projet scolaire de M2 (EFREI) : la simulation du serveur d'un jeu en ligne, quatre briques algorithmiques mesurées sur un budget de 50 ms par tour. Huit agents vont ensuite travailler en parallèle, chacun dans son dossier, en s'appuyant sur ce que tu écris : ton contrat doit être juste, simple et stable. Un testeur essaiera plus tard de casser le code (valeurs nulles, négatives, extrêmes, entrées mal formées), et les étudiants devront expliquer chaque ligne à l'oral : fais simple et pédagogique.

Le travail se fait en **deux phases**. Tu t'arrêtes à la fin de la phase 1 et tu me rends la main ; je te relancerai pour la phase 2. Le temps est compté : vise 10 minutes pour la phase 1.

## Où travailler

Worktree git déjà créé sur la branche `feat/2-contrat-briques-vides` (elle part de la branche du socle, pas encore fusionnée) :
`<cours>/nuit-blanche-studio/.claude/worktrees/issue-2`
(le chemin contient des espaces : mets-le entre guillemets). Lance `npm ci` d'abord. Travaille uniquement dans ce dossier. Ne touche jamais à `main`, ne fusionne rien, n'ouvre pas de pull request.

## À lire d'abord, en entier

Dans ton dossier : `CLAUDE.md`, `CONTRIBUTING.md`, `CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `README.md`, `BACKLOG.md`. Puis l'issue, qui porte les décisions de conception à respecter : `gh issue view 2 -R RaptorZ99/nuit-blanche-studio`. Les issues #3 à #11 disent ce que chaque fonction vide deviendra (`gh issue view <n> -R RaptorZ99/nuit-blanche-studio`) : lis-les en diagonale pour que tes signatures leur conviennent.

Modèles du cours, en lecture seule, à adapter et à comprendre, pas à copier tels quels :
- `<cours>/efrei-logistique-perf/data/generateur/alea.ts` et `generer.ts` (aléa à graine, générateur) ;
- `<cours>/efrei-logistique-perf/bench/harness.ts` (le harness : sa façon de mesurer et d'écrire un CSV).

## Phase 1 : le contrat, l'aléa, les fonctions vides

Dans cet ordre, le test d'abord.

1. **Tests (commit `test(contrat): …`, qui échoue).** Dans `tests/` :
   - l'aide des fonctions vides : `aImplementer("Brique 1", 3)` rend une fonction qui, quand on l'appelle, lève une erreur dont le message est exactement `Brique 1 : à implémenter (issue #3)` ;
   - l'aléa `bench/generateur/alea.ts` : même graine et même flux donnent la même suite ; deux flux de la même graine donnent des suites différentes et indépendantes (tirer plus dans l'un ne change pas l'autre) ; les réels sont dans [0, 1) ; les entiers respectent leurs bornes, bornes comprises ; choisir dans une liste vide, donner une graine non entière ou négative, inverser les bornes : erreur explicite ; mélanger rend une permutation sans modifier l'entrée.
   Constate l'échec, garde la sortie, commite.
2. **Le contrat `src/contrat.ts`** : des types et des constantes, aucun algorithme.
   - Les données, un type par fichier JSON que le générateur écrira dans `data/<échelle>/` (section « Les données » du cahier des charges) : comptes, recherches, minuteries de départ, événements de minuterie, carte, demandes de chemin, coffres, demandes de transfert. Fixe le nom de chaque fichier dans une constante. La carte range un caractère de terrain par case dans une chaîne, ligne par ligne (compact, lisible) ; fixe la lettre de chaque terrain.
   - Les constantes du cadrage : budgets par brique (5, 5, 20, 5 ms), 400 tours, 20 tours par seconde, coût d'entrée de chaque terrain (plaine 1, forêt 3, colline 5, marais 8 ; eau et montagne infranchissables), capacités des montures (500, 2 000, 4 500, 15 500 hg), 10 propositions au plus, roue de 12 000 tours, raretés, sortes de minuterie, volumes de la petite échelle seulement (les deux autres échelles sont un ticket du sprint 2 : le type les nomme, aucune valeur aujourd'hui).
   - La signature de chaque brique, selon les « Décisions de conception » de l'issue #2. Brique 1 : une fabrique qui reçoit les comptes et rend l'objet de recherche. Brique 2 : une fabrique qui rend l'objet des minuteries (armer, reporter, annuler, déclencher le tour). Brique 3 : une fabrique qui reçoit la carte et rend l'objet de recherche de chemin. Brique 4 : une fonction de choix. Écris dans le commentaire de chaque signature tout ce qu'un implémenteur et un testeur doivent savoir : l'ordre du résultat, les cas limites, les erreurs à lever (`TypeError` pour un mauvais type, `RangeError` pour une valeur hors bornes) et le message attendu en français.
   - Les signatures des pièces communes, pour que personne n'ait à modifier un fichier partagé plus tard : les modules du générateur (chacun reçoit un aléa et les volumes de l'échelle, et rend les objets à écrire ; il n'écrit pas lui-même les fichiers), le harness (mesurer une fonction avec échauffement et répétitions, médiane, 95e centile, écrire un CSV dans un dossier donné), la boucle des tours (elle reçoit les données et les quatre briques en paramètre, pour qu'on puisse lui passer de fausses briques en test et plus tard d'autres approches ; elle rend, par brique et par tour, les temps et une somme de contrôle).
3. **L'aide et les fonctions vides.** `src/a-implementer.ts` (l'aide, dans son propre fichier pour pouvoir disparaître sans toucher au contrat). Puis une fonction vide par pièce, typée par le contrat et fabriquée avec l'aide :
   - `src/brique1-recherche/index.ts` (issue #3), `src/brique2-minuteries/index.ts` (#4), `src/brique3-chemins/index.ts` (#5), `src/brique4-transfert/index.ts` (#6) ;
   - `bench/generateur/brique1.ts` et `brique2.ts` (#7), `brique3.ts` (#8), `brique4.ts` (#9) ;
   - `bench/harness.ts` (#10) ; `src/serveur/index.ts` (#11).
   Supprime les `.gitkeep` des dossiers qui ont maintenant un fichier.
4. **L'aléa `bench/generateur/alea.ts`** : mulberry32 comme dans le cours, une fabrique `creerAlea(graine, flux)` où `flux` est un nom (par exemple `"brique3"`) haché avec la graine pour donner un flux indépendant par brique ; des aides : réel, entier borné, chance, choisir, mélanger. Arithmétique entière (`Math.imul`, décalages), rien qui dépende de la plate-forme.
5. **`CLAUDE.md`** : ajoute dans « Comment travailler » la règle demandée par le cours, mot pour mot : « ne modifie que le dossier de ta brique », et le renvoi vers les propriétaires des fichiers partagés de `CONTRIBUTING.md`. Ne change rien d'autre dans ce fichier.
6. `npm run verifier` doit passer (lint, types, tests et couverture). Commit `feat(contrat): contrat des briques, aléa à graine, fonctions vides`, puis `git push -u origin feat/2-contrat-briques-vides`.

Puis **arrête-toi** et rends-moi : le `git log --oneline`, la sortie rouge puis verte des tests, et surtout le contrat résumé (chaque signature en une ligne, chaque nom de fichier JSON), les décisions que tu as dû prendre au-delà de l'issue, et tes doutes.

## Phase 2 (ne la commence pas avant mon message)

L'entrée du générateur `bench/generer.ts`, la commande unique `bench/tout.ts`, les scripts `generer`, `bench`, `tout` de `package.json`, tests d'abord. Je te donnerai les détails.

## Règles

- TypeScript strict, imports avec l'extension `.ts`, `node:test` pour les tests. Aucune nouvelle dépendance.
- Aucun aléa sans graine, aucune lecture d'horloge dans le contrat, l'aléa et les briques.
- Chaque fonction et chaque type porte un commentaire pédagogique en français simple, avec les accents : ce que c'est, pourquoi ça existe, les paramètres, le retour, la complexité quand elle compte. Explique le pourquoi, ne paraphrase pas le code.
- Du code qu'un étudiant peut modifier en direct devant un jury : pas de génériques savants, pas de métaprogrammation.
- Commits : Conventional Commits, description en français. Identité git par défaut du dépôt. Chaque message finit par la ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` et rien d'autre : aucun lien, aucun identifiant de session, aucune ligne `Claude-Session`. Pas de `--amend` après un push, pas de push forcé.
- Si une information manque et que l'issue ne tranche pas, fais le choix le plus simple et cohérent avec le cahier des charges, et signale-le dans ton rapport. Ne change aucun seuil, volume, approche ou prédiction du cadrage.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git status && git log --oneline -8 && ls -la && find . -path ./node_modules -prune -o -type f -not -path './.git/*' -print | sort
```

Résultat :

```
On branch feat/2-contrat-briques-vides
nothing to commit, working tree clean
88ff83d docs: règles de contribution, modèle de pull request
cccabf6 ci: un workflow, trois jobs (qualite, tests, securite)
b4b9a90 chore(socle): projet TypeScript, npm test, lint et couverture
22a48c2 test(depot): garde-fou aucun aléa sans graine
a27dfd9 Brique 4 : transfert entre deux villes, coffre et inventaire modulables
df45634 Cadrage du sujet libre : cahier des charges et fiche de cadrage
total 232
drwxr-xr-x  21 Workingplace  staff    672  2 déc.  15:29 .
drwxr-xr-x   4 Workingplace  staff    128  2 déc.  15:29 ..
-rw-r--r--   1 Workingplace  staff    112  2 déc.  15:29 .git
drwxr-xr-x   4 Workingplace  staff    128  2 déc.  15:29 .github
-rw-r--r--   1 Workingplace  staff     39  2 déc.  15:29 .gitignore
drwxr-xr-x   3 Workingplace  staff     96  2 déc.  15:29 adr
-rw-r--r--   1 Workingplace  staff   2791  2 déc.  15:29 BACKLOG.md
drwxr-xr-x   3 Workingplace  staff     96  2 déc.  15:29 bench
-rw-r--r--   1 Workingplace  staff    826  2 déc.  15:29 biome.json
-rw-r--r--   1 Workingplace  staff   9473  2 déc.  15:29 CAHIER_DES_CHARGES.md
-rw-r--r--   1 Workingplace  staff   5075  2 déc.  15:29 CLAUDE.md
-rw-r--r--   1 Workingplace  staff   4359  2 déc.  15:29 CONTRIBUTING.md
drwxr-xr-x   3 Workingplace  staff     96  2 déc.  15:29 conversations-ia
-rw-r--r--   1 Workingplace  staff  12741  2 déc.  15:29 FICHE_DE_CADRAGE.md
-rw-r--r--   1 Workingplace  staff   1497  2 déc.  15:29 JOURNAL_IA.md
-rw-r--r--   1 Workingplace  staff  34941  2 déc.  15:29 package-lock.json
-rw-r--r--   1 Workingplace  staff    910  2 déc.  15:29 package.json
-rw-r--r--   1 Workingplace  staff   4670  2 déc.  15:29 README.md
drwxr-xr-x   7 Workingplace  staff    224  2 déc.  15:29 src
drwxr-xr-x   4 Workingplace  staff    128  2 déc.  15:29 tests
-rw-r--r--   1 Workingplace  staff    482  2 déc.  15:29 tsconfig.json
./.git
./.github/pull_request_template.md
./.github/workflows/ci.yml
./.gitignore
./adr/.gitkeep
./BACKLOG.md
./bench/resultats/.gitkeep
./biome.json
./CAHIER_DES_CHARGES.md
./CLAUDE.md
./CONTRIBUTING.md
./conversations-ia/.gitkeep
./FICHE_DE_CADRAGE.md
./JOURNAL_IA.md
./package-lock.json
./package.json
./README.md
./src/brique1-recherche/.gitkeep
./src/brique2-minuteries/.gitkeep
./src/brique3-chemins/.gitkeep
./src/brique4-transfert/.gitkeep
./src/serveur/.gitkeep
./tests/.gitkeep
./tests/depot.test.ts
./tsconfig.json
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npm ci 2>&1 | tail -5
```

Résultat :

```
npm warn install-scripts 2 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts   fsevents@2.3.3 (install: (install scripts present))
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CAHIER_DES_CHARGES.md`

Résultat :

```
1	# Cahier des charges 1 - Nuit Blanche Studio, le serveur d'un jeu de rôle en ligne
2	
3	## Le contexte
4	
5	Nuit Blanche Studio est un studio bordelais de quinze personnes qui exploite Terres d'Estuaire, un jeu de rôle en ligne où tous les joueurs partagent le même monde : 500 000 comptes et 50 000 joueurs connectés au pic du vendredi à 21 h. Le serveur recalcule le monde vingt fois par seconde, un tour toutes les 50 ms.
6	Le vendredi soir, des tours dépassent déjà ce budget. À la sortie de la dernière extension, 120 000 joueurs se sont connectés et les tours sont montés à 300 ms : monstres figés, potions qui ne s'arrêtaient plus, recherche d'amis qui ne trouvait pas « Brumelame » tapé « Brumlame ».
7	L'extension Grande Marée, prévue fin 2027, vise dix fois plus de joueurs qu'aujourd'hui.
8	Vous êtes l'équipe Les Loubards.
9	
10	## La question du client
11	
12	Le directeur technique : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
13	
14	## Les mots d'abord
15	
16	- Un compte est un joueur inscrit ; un joueur connecté est un compte en train de jouer.
17	- Un pseudo est le nom qu'un joueur s'est choisi, unique dans le jeu, de 3 à 16 caractères (lettres, chiffres, tiret bas).
18	- Un tour est un recalcul complet du monde par le serveur : il y en a vingt par seconde, soit un toutes les 50 ms.
19	- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour les transferts, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
20	- « Pour 95 tours sur 100 » veut dire que 95 % des tours rejoués respectent le seuil : c'est ce que ressentent les joueurs au pic, mieux qu'une moyenne.
21	- Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, une récolte qui repousse, la remise à zéro quotidienne. Son échéance est le tour où elle se déclenche.
22	- Armer une minuterie, c'est la lancer ; la reporter, c'est changer son échéance (une potion bue une deuxième fois, un sort interrompu) ; l'annuler, c'est la retirer (un joueur qui se déconnecte).
23	- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
24	- Le coût d'un pas est le coût de la case où l'on entre : plaine 1, forêt 3, colline 5, marais 8 ; l'eau et la montagne sont infranchissables. Un monstre se déplace vers les quatre cases voisines. Aller de la plaine au marais coûte 8 et revenir coûte 1 : le réseau des cases est orienté.
25	- Un monstre en chasse poursuit un joueur ; il recalcule son chemin quand le joueur s'est déplacé.
26	- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-dire le nombre d'objets rangés, varie d'un joueur à l'autre.
27	- Un objet a un poids, une rar
[… 6544 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/FICHE_DE_CADRAGE.md`

Résultat :

```
1	# Fiche de cadrage - Les Loubards
2	
3	Algorithmie comparative - M2 Dev Manager Full Stack - EFREI Bordeaux - 2026-2027 - Alexandre STOPPINI
4	
5	## 1. L'équipe
6	
7	- Nom de l'équipe : Les Loubards
8	- Adresse du dépôt : https://github.com/RaptorZ99/nuit-blanche-studio
9	
10	| Prénom et nom | Brique dont il ou elle est responsable |
11	| --- | --- |
12	| Louis Scarfone | Brique 1, retrouver un joueur ; brique 2, les minuteries |
13	| Alexandre Duro | Brique 3, la poursuite des monstres |
14	| Maxime Caville | Brique 4, les transferts entre villes |
15	
16	## 2. Le sujet
17	
18	- Le sujet choisi : 1, le sujet libre.
19	- Le client : Nuit Blanche Studio, studio bordelais qui exploite Terres d'Estuaire, un jeu de rôle en ligne à monde unique (500 000 comptes, 50 000 joueurs connectés au pic).
20	- Sa question : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
21	- Ce que l'application vise à lui faire gagner : tenir les tours de 50 ms au pic d'aujourd'hui (50 000 joueurs), et lui dire, chiffre à l'appui, à partir de combien de joueurs il lui faudra un deuxième serveur avant l'extension Grande Marée.
22	
23	Notre cahier des charges est dans `CAHIER_DES_CHARGES.md`, à la racine du dépôt.
24	
25	## 3. Les données
26	
27	- D'où elles viennent : notre générateur, dans `bench/generer.ts`, écrit avec le prompt du sujet 1 (`PROMPT_GENERATEUR.md`) ; sa graine : 2026. Il produit les comptes et les recherches, les minuteries et leurs événements, la carte et les demandes de chemin, les coffres de banque et les demandes de transfert.
28	- Données ouvertes : aucune, tout est généré, carte comprise.
29	
30	| Échelle | Ce qu'elle représente | Les volumes |
31	| --- | --- | --- |
32	| Petite | le serveur de test du studio | 5 000 joueurs connectés, 50 000 comptes, carte de 128 x 128 cases |
33	| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 joueurs connectés, 500 000 comptes, carte de 512 x 512 cases |
34	| Grande | l'extension Grande Marée | 500 000 joueurs connectés, 5 000 000 de comptes, carte de 2 048 x 2 048 cases |
35	
36	Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic.
37	
38	## 4. Les quatre briques
39	
40	Le budget du tour, fixé par le client : 20 ms pour les chemins, 5 ms pour les recherches, 5 ms pour les minuteries, 5 ms pour les transferts, 15 ms pour le reste du jeu.
41	
42	### Brique 1 - Retrouver : retrouver un joueur par son pseudo
43	
44	| | |
45	| --- | --- |
46	| Le besoin du client, en une phrase | Retrouver le compte dont un joueur tape le pseudo, même avec une faute, pour l'ajouter en ami ou le signaler. |
47	| Le critère d'acceptation | Pour 95 tours sur 100, les recherches du tour en moins de 5 ms ; le bon compte parmi les 10 propositions pour 95 saisies avec une faute sur 100. |
48	| La taille du problème aux trois échelles | petite : 50 000 comptes, une recherche tous les 5 tours ; moyenne : 500 000 comptes, 2 recherches par tour ; grande : 5 000 000 de comptes, 
[… 9857 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CONTRIBUTING.md`

Résultat :

```
1	# Contribuer à Nuit Blanche Studio
2	
3	Les règles communes de l'équipe Les Loubards. Elles complètent `CLAUDE.md`, qui reste la référence pour le code et l'IA.
4	
5	## Définition de fini (par issue)
6	
7	Une issue est finie quand :
8	
9	- ses critères d'acceptation sont remplis ;
10	- ses tests ont été écrits avant le code et sont verts ;
11	- chaque fonction porte son commentaire ;
12	- la CI est verte (`qualite`, `tests`, `securite`) ;
13	- l'export des conversations des agents est dans `conversations-ia/` ;
14	- la documentation est à jour (README, ADR, `JOURNAL_IA.md` si besoin) ;
15	- le RACI de l'issue est renseigné.
16	
17	## Quality gates (automatiques, en CI)
18	
19	Le workflow `.github/workflows/ci.yml` vérifie à chaque pull request :
20	
21	| Gate | Job | Commande |
22	| --- | --- | --- |
23	| lint et formatage | `qualite` | `npm run lint` |
24	| types | `qualite` | `npm run types` |
25	| tests | `tests` | `npm test` |
26	| couverture : 90 % des lignes, 85 % des branches, 90 % des fonctions, sur `src/` et `bench/` | `tests` | `npm test` |
27	| détection de secrets sur tout l'historique | `securite` | gitleaks |
28	| dépendances vulnérables (niveau élevé et plus) | `securite` | `npm audit --audit-level=high` |
29	
30	Un seul job rouge bloque la fusion : la branche `main` est protégée.
31	
32	Pourquoi ce seuil de couverture : notre code est fait de fonctions pures, sans entrées-sorties, donc une couverture haute coûte peu. Les branches qui restent non couvertes sont celles de la validation des entrées, et c'est justement là qu'un testeur attaquera. On ne vise pas 100 % pour ne pas pousser à écrire des tests sans valeur sur la colle des lanceurs.
33	
34	Une limite à connaître : la couverture de Node ne compte que les fichiers chargés par un test. Un fichier que personne n'importe n'apparaît pas dans le rapport, il ne fait donc pas baisser le chiffre.
35	
36	## Validation gate (avant fusion)
37	
38	Un agent relecteur, différent de l'agent auteur, relit la pull request. Il vérifie que le travail suit le cadrage (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `BACKLOG.md`) et la définition de fini, puis il écrit son verdict dans la pull request.
39	
40	Décision de l'équipe du 2 décembre 2026 : l'orchestrateur fusionne quand toutes les gates sont passées. Le support de cours J7 recommande une fusion humaine ; l'équipe a délégué ce geste, mais pas la responsabilité. Le responsable (le A du RACI) relit ensuite et doit savoir expliquer chaque fonction sans l'IA (`FICHE_DE_CADRAGE.md` §6).
41	
42	## Le flow d'un ticket
43	
44	1. Une issue : contexte, objectif, critères d'acceptation, DoD, RACI.
45	2. Une branche `<type>/<n°>-<description>`, par exemple `chore/1-socle-typescript-ci`.
46	3. Le test d'abord : un commit `test:` qui échoue.
47	4. Le code minimal qui le fait passer, puis la refactorisation.
48	5. L'export des conversations.
49	6. Le commit, puis la pull request (le modèle reprend la DoD).
50	7. La CI, puis la validation gate.
51	8.
[… 1529 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/README.md`

Résultat :

````
1	# Nuit Blanche Studio - le serveur de Terres d'Estuaire
2	
3	Projet du rendu 2 d'Algorithmie comparative (M2 Dev Manager Full Stack, EFREI Bordeaux, 2026-2027), sujet libre. Équipe Les Loubards.
4	
5	La question du client : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? » Le cahier des charges est dans `CAHIER_DES_CHARGES.md`, nos choix et nos prédictions dans `FICHE_DE_CADRAGE.md`.
6	
7	## La commande unique
8	
9	```
10	npm install
11	npm run tout -- petite
12	```
13	
14	Elle génère les données de l'échelle avec la graine 2026, lance les tests des instances de référence, mesure les quatre briques puis le tour complet, et écrit les CSV dans `bench/resultats/`. La petite échelle tourne en moins de dix minutes. Pour les autres : `npm run tout -- moyenne` et `npm run tout -- grande`.
15	
16	Cette commande s'écrit au fil des sprints (voir `BACKLOG.md`) ; cette section dira quand elle est complète.
17	
18	## Vérifier le dépôt
19	
20	```
21	npm ci
22	npm test
23	npm run verifier
24	```
25	
26	`npm test` lance les tests de `tests/` avec la couverture ; `npm run verifier` enchaîne le lint, les types et les tests, comme la CI. Les règles de contribution sont dans `CONTRIBUTING.md`.
27	
28	## La machine
29	
30	Apple M2 Pro, 16 Go de mémoire, macOS 26 (Darwin 25.6.0), Node v24.22.1, sur secteur pendant les mesures.
31	
32	## Les trois échelles
33	
34	| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Minuteries | Carte | Chemins par tour | Transferts par tour, objets dans le coffre |
35	| --- | --- | --- | --- | --- | --- | --- | --- |
36	| Petite | le serveur de test | 5 000 | 50 000 | 50 000 | 128 x 128 | 20 | un tous les 2 tours, 10 à 50 objets |
37	| Moyenne | le pic d'aujourd'hui | 50 000 | 500 000 | 500 000 | 512 x 512 | 200 | 5 par tour, 50 à 200 objets |
38	| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 5 000 000 | 2 048 x 2 048 | 2 000 | 50 par tour, 200 à 1 000 objets |
39	
40	Recherches de pseudo : une tous les 5 tours, 2 par tour, 20 par tour. Chaque échelle rejoue 400 tours (20 secondes au pic).
41	
42	## Les données
43	
44	Toutes les données sont générées par `bench/generer.ts` avec une graine fixe : aucune donnée ouverte, aucune donnée réelle. Les fichiers vont dans `data/<échelle>/`, qui n'est pas commité. Deux lancements avec la même graine donnent les mêmes empreintes (`shasum data/petite/*.json`).
45	
46	Ce qui rend les données réalistes :
47	
48	- Les pseudos sont faits de syllabes de jeu, souvent décorés (chiffres, tirets bas, xX_..._Xx), et beaucoup se ressemblent à une lettre près. Les saisies : 70 % avec une faute (lettre oubliée, en trop, remplacée, deux lettres inversées, majuscule), 20 % exactes, 10 % introuvables.
49	- Les minuteries : la moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. À chaque tour, 60 % des minuter
[… 1755 caractères coupés à l'export]
````

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/BACKLOG.md`

Résultat :

```
1	# Backlog - Les Loubards
2	
3	Un ticket est une tâche qu'une personne finit en une séance au plus. Il est fini quand son test passe, que son responsable l'explique sans l'IA et que le journal IA est à jour. Chaque sprint se replanifie au début de sa séance.
4	
5	## Sprint 1 - le cadrage, jusqu'au mercredi 2 décembre 2026
6	
7	Objectif : le dépôt prêt, les quatre instances de référence montrées en séance.
8	
9	- [ ] Le projet TypeScript : package.json, tsconfig, `npm test` (toutes, Louis)
10	- [ ] L'instance de référence de la brique 1 et son test (1, Louis)
11	- [ ] L'instance de référence de la brique 2 et son test (2, Louis)
12	- [ ] Le générateur, échelle petite, graine 2026 : comptes, recherches, minuteries (1 et 2, Louis)
13	- [ ] Le harness des ateliers repris dans `bench/` (toutes, Alexandre)
14	- [ ] L'instance de référence de la brique 3 et son test (3, Alexandre)
15	- [ ] Le générateur, échelle petite : carte et demandes de chemin (3, Alexandre)
16	- [ ] L'instance de référence de la brique 4 et son test (4, Maxime)
17	- [ ] Le générateur, échelle petite : coffres de banque et demandes de transfert (4, Maxime)
18	
19	## Sprint 2 - le POC de bout en bout, décembre et janvier
20	
21	Objectif : une première version qui va du générateur au tour mesuré, sans chercher à être rapide.
22	
23	- [ ] Le générateur aux trois échelles, mêmes empreintes à chaque lancement
24	- [ ] L'approche A de chaque brique, qui passe son instance de référence
25	- [ ] La boucle des tours dans `src/serveur/` : rejoue les 400 tours et chronomètre chaque tour, brique par brique
26	- [ ] La commande unique `npm run tout -- petite`, de la génération aux CSV
27	
28	## Sprint 3 - séance du lundi 8 février 2027
29	
30	Objectif : les briques 1 et 2 livrées et mesurées avec leur ADR.
31	
32	- [ ] Brique 1 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)
33	- [ ] Brique 2 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)
34	
35	## Sprint 4 - séance du mardi 9 février 2027
36	
37	Objectif : les briques 3 et 4 livrées, l'application assemblée et mesurée.
38	
39	- [ ] Brique 3 : approche B, mesures aux trois échelles, cas extrêmes, ADR (Alexandre)
40	- [ ] Brique 4 : approches B et C, qualité vérifiée à la petite échelle, mesures, ADR (Maxime)
41	- [ ] Le tour complet avec les approches retenues : le nombre de joueurs connectés où il dépasse 50 ms (les trois)
42	
43	## Sprint 5 - le rendu final, jusqu'au lundi 1er mars 2027 à 23h59
44	
45	- [ ] La réponse chiffrée à la question du client, dans le README
46	- [ ] Le README final : la commande unique vérifiée sur un autre poste, la machine, les trois échelles
47	- [ ] Les conversations IA et le journal IA complets
48	- [ ] La préparation de l'oral et du pitch du 5 mars : chaque responsable explique et modifie sa brique en direct
49	
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CLAUDE.md`

Résultat :

```
1	# CLAUDE.md - Nuit Blanche Studio
2	
3	Projet du rendu 2 d'Algorithmie comparative (M2 EFREI Bordeaux), équipe Les Loubards. Client fictif : Nuit Blanche Studio, qui exploite le jeu en ligne Terres d'Estuaire. Question du client : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »
4	
5	On livre une simulation côté serveur, pas un jeu jouable. Elle comprend quatre briques, un générateur de données et une boucle qui rejoue 400 tours et les chronomètre.
6	
7	Les références, dans cet ordre : `CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `BACKLOG.md`. On les suit à la lettre.
8	
9	## Les briques
10	
11	| Brique | Responsable | Budget par tour | Approches |
12	| --- | --- | --- | --- |
13	| 1. Retrouver un joueur par son pseudo (`src/brique1-recherche/`) | Louis Scarfone | 5 ms | Levenshtein en force brute, index de trigrammes, pg_trgm (PGlite) |
14	| 2. Déclencher les minuteries (`src/brique2-minuteries/`) | Louis Scarfone | 5 ms | tas binaire, file à seaux, tri complet |
15	| 3. Poursuite des monstres sur la carte (`src/brique3-chemins/`) | Alexandre Duro | 20 ms | Dijkstra avec tas, A* (Manhattan) |
16	| 4. Préparer un transfert entre deux villes (`src/brique4-transfert/`) | Maxime Caville | 5 ms | glouton par ratio, programmation dynamique, backtracking |
17	
18	Le reste du tour (15 ms) est hors projet. La boucle des tours (`src/serveur/`) est commune aux trois. Les échelles (petite, moyenne, grande) et les critères d'acceptation sont dans le cahier des charges.
19	
20	## Les commandes
21	
22	- `npm test` : les tests de `tests/` ;
23	- `npm run generer -- 2026 petite` : le générateur ;
24	- `npm run bench` : le harness ;
25	- `npm run tout -- petite` : la commande unique (génération, tests, mesures, CSV). Elle doit tourner en moins de 10 minutes.
26	
27	Ces commandes se créent au fil des tickets. Quand une commande change, on met le README à jour.
28	
29	## Comment travailler
30	
31	- Un seul ticket du `BACKLOG.md` à la fois, rien en plus.
32	- On ne change jamais une approche, un seuil, un volume ou une prédiction sans décision de l'équipe : on le signale.
33	- Pour une brique, son instance de référence et son test dans `tests/` viennent d'abord.
34	- `npm test` passe avant de dire que c'est fini.
35	- On explique en français simple ce qui a été fait (ce que fait chaque fonction, sa complexité, ses cas limites), et on propose la ligne du `JOURNAL_IA.md`.
36	- Chacun reste dans le dossier de sa brique. Un changement dans un fichier commun (`package.json`, harness, générateur, `src/serveur/`) se signale.
37	- On ne commite pas sans qu'on le demande. Les messages sont courts, en français, et ne mentionnent jamais la session de l'IA.
38	
39	## Les règles du code
40	
41	- TypeScript avec `tsx`, Node 24, tests avec `node:test`.
42	- Le code des ateliers du cours sert de modèle (`../efrei-logistique-perf/bench/`) : on l'adapte et on le comprend avant de le reprendre.
43	- Aucun aléa sans graine : pas de
[… 2144 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && gh issue view 2 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
title:	Contrat entre les briques, fonctions vides et commande unique
state:	OPEN
author:	RaptorZ99 (Louisscrf)
labels:	commun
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
number:	2
--
## Contexte

Règle d'or de la séance du 2 décembre (J7) : « Le contrat d'abord : un fichier dit ce que chaque brique reçoit et rend ; chaque brique existe, vide, déjà appelée par la commande unique. » Tant que ce ticket n'est pas fusionné, deux agents ne peuvent pas travailler en même temps sans se marcher dessus.

## Objectif

Un contrat écrit, une fonction vide pour tout ce qui reste à écrire, et la commande unique `npm run tout -- petite` qui les appelle déjà. Les tickets suivants ne modifient plus que leur dossier.

## Critères d'acceptation

- `src/contrat.ts` : un type par sorte d'objet de la section « Les données » du cahier des charges, les types des résultats, la signature de chaque brique, les constantes du cadrage (budgets 5, 5, 20 et 5 ms, coûts des terrains, capacités des montures, 400 tours). Chaque type est commenté.
- Une fonction vide pour chaque brique (`src/brique1-recherche/index.ts`, `src/brique2-minuteries/index.ts`, `src/brique3-chemins/index.ts`, `src/brique4-transfert/index.ts`), pour chaque module du générateur (`bench/generateur/brique1.ts` à `brique4.ts`), pour le harness (`bench/harness.ts`) et pour la boucle des tours (`src/serveur/index.ts`). Chacune lève « … : à implémenter (issue #n) » avec le numéro de son issue (#3 à #11).
- `bench/generateur/alea.ts` : un générateur pseudo-aléatoire à graine, sur le modèle du cours, avec un flux indépendant par brique (changer le générateur d'une brique ne change pas les fichiers des autres).
- `bench/generer.ts` : `npm run generer -- 2026 petite` valide la graine et l'échelle puis écrit un JSON par sorte d'objet dans `data/<échelle>/`.
- `bench/tout.ts` : `npm run tout -- petite` enchaîne génération, tests, mesures et CSV. Elle s'arrête sur la première étape vide en nommant son issue. Elle refuse `moyenne` et `grande` (« prévues au sprint 2 ») et toute autre valeur, avec un message d'usage et un code de sortie différent de zéro.
- `CLAUDE.md` : la règle « ne modifie que le dossier de ta brique » et le renvoi vers les propriétaires des fichiers partagés.
- Tests d'abord : l'aléa (même graine, mêmes tirages ; flux indépendants ; bornes respectées), la validation des arguments, l'enchaînement des étapes avec de fausses étapes, l'écriture des fichiers.

## Décisions de conception

Le cadrage ne tranche pas ces points. L'équipe a mandaté l'orchestrateur le 2 décembre 2026 pour choisir ; chaque responsable confirme ou corrige.

**Brique 1.** Une fabrique reçoit les comptes une fois (un index pourra se construire hors du tour), puis une fonction cherche une saisie. La casse est normalisée des deux côtés. Au plus 10 propositions (identifiant, pseudo, distance), triées par distance, puis par pseudo nor
[… 3279 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat package.json tsconfig.json biome.json .gitignore tests/depot.test.ts .github/workflows/ci.yml
```

Résultat :

```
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
    "test": "node --enable-source-maps --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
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
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts", "bench/**/*.ts", "tests/**/*.ts"]
}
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
node_modules/
data/
.DS_Store
.claude/
// Garde-fou du dépôt : « aucun aléa sans graine » (CLAUDE.md, règles du code).
//
// Deux règles, vérifiées en lisant le texte des fichiers TypeScript :
// - aucun tirage aléatoire non reproductible (la fonction random de Math)
//   dans src/, bench/ et tests/ : tout aléa passe par le générateur à graine ;
// - aucune lecture d'horloge dans les briques ni dans le générateur : leurs
//   résultats ne doivent dépendre que des données. Le harness et la boucle des
//   tours, eux, ont le droit de chronométrer.
//
// Pour que ce fichier ne se signale pas lui-même, il n'écrit jamais un appel
// interdit en toutes lettres : les motifs sont des expressions régulières dont
// le texte source ne se reconnaît pas (« Math\s*\.\s*random » ne conti
[… 8093 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && for n in 3 4 5 6 7 8 9 10 11; do echo "=================== ISSUE $n"; gh issue view $n -R RaptorZ99/nuit-blanche-studio --json title,body -q '.title + "\n" + .body' | sed -n '1,200p'; done
```

Résultat :

```
=================== ISSUE 3
Brique 1 : instance de référence, puis Levenshtein en force brute
## Contexte

Brique 1, « Retrouver un joueur par son pseudo » (`FICHE_DE_CADRAGE.md` §4, `CAHIER_DES_CHARGES.md`). Ticket du sprint 1 : « L'instance de référence de la brique 1 et son test », fini quand « le test échoue tant que la brique n'existe pas ». J7 demande en plus une approche branchée ce soir.

## Objectif

L'instance de référence et son test d'abord, puis l'approche A de la fiche : la distance de Levenshtein en force brute, contre tous les pseudos.

## Critères d'acceptation

- `tests/brique1.test.ts` porte l'instance de référence de la fiche : 15 comptes, dont deux pseudos à une lettre près (Brumelame et Brumelamme), un pseudo décoré (xX_Kraken_Xx) et des majuscules ; 6 saisies : une exacte, une lettre oubliée, deux lettres inversées, une majuscule différente, une décoration oubliée, une introuvable.
- Les résultats attendus sont calculés à la main : pour chaque saisie, les propositions et leurs distances, avec le calcul écrit en commentaire. Le relecteur les recalcule sans regarder ceux de l'auteur.
- Le test échoue tant que la brique est vide (preuve dans le commit `test:`).
- Cas limites testés : une saisie d'une seule lettre, une saisie introuvable, moins de 10 comptes, aucun compte, des distances égales (l'ordre du contrat départage), saisie vide, saisie trop longue, saisie qui n'est pas une chaîne.
- L'approche A est dans `src/brique1-recherche/` et respecte `src/contrat.ts` sans le modifier. La distance de Levenshtein est pure : deux lettres inversées coûtent 2, une décoration oubliée coûte ses lettres. Aucune astuce hors cadrage.
- Chaque fonction dit sa complexité (une distance, puis une recherche contre N pseudos).

## Fichiers

`src/brique1-recherche/` et `tests/brique1.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Louis Scarfone |
| A (approuve) | Alexandre Duro |
| C (consulté) | agent relecteur Opus 5.5, effort high |
| I (informé) | Maxime Caville |

Cadrage : `FICHE_DE_CADRAGE.md` §4 brique 1, `CLAUDE.md` (pièges de la brique 1), `README.md` (cas limites).

## Définition de fini (DoD)

- [ ] critères d'acceptation remplis
- [ ] tests écrits avant le code (un commit `test:` précède le commit de code) et verts
- [ ] chaque fonction porte son commentaire pédagogique : ce qu'elle fait, pourquoi elle existe, ses paramètres, ce qu'elle renvoie, sa complexité
- [ ] entrées validées, erreurs explicites
- [ ] CI verte : `qualite`, `tests`, `securite`
- [ ] conversations des agents exportées dans `conversations-ia/2026-12-02-J7/`
- [ ] documentation à jour
- [ ] RACI renseigné
- [ ] relecture par un agent différent de l'auteur, verdict écrit dans la pull request

Règles communes : `CONTRIBUTING.md` et `CLAUDE.md`.

=================== ISSUE 4
Brique 2 : instance de référence, puis tas binaire
## Contexte

Brique 2, « Déclencher les minuteries à l'heure
[… 25335 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/efrei-logistique-perf" && cat data/generateur/alea.ts && echo ======= && cat bench/harness.ts && echo ====== && wc -l data/generateur/generer.ts
```

Résultat :

```
// Générateur pseudo-aléatoire à graine fixe (mulberry32). Même graine, mêmes fichiers, sur toutes les machines.
export class Alea {
  private etat: number;
  constructor(graine: number) { this.etat = graine >>> 0; }

  // Réel dans [0, 1[
  reel(): number {
    this.etat = (this.etat + 0x6d2b79f5) >>> 0;
    let t = this.etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Entier dans [a, b] inclus
  entier(a: number, b: number): number { return a + Math.floor(this.reel() * (b - a + 1)); }

  choix<T>(liste: readonly T[]): T { return liste[this.entier(0, liste.length - 1)]; }

  // Choix pondéré : poids = [[valeur, poids], ...]
  pondere<T>(poids: readonly (readonly [T, number])[]): T {
    const total = poids.reduce((s, [, p]) => s + p, 0);
    let r = this.reel() * total;
    for (const [v, p] of poids) { r -= p; if (r < 0) return v; }
    return poids[poids.length - 1][0];
  }

  // Loi normale centrée réduite (Box-Muller)
  normale(): number {
    let u = 0, v = 0;
    while (u === 0) u = this.reel();
    while (v === 0) v = this.reel();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // Loi log-normale de médiane donnée
  logNormale(mediane: number, sigma: number): number { return mediane * Math.exp(sigma * this.normale()); }

  melanger<T>(liste: T[]): T[] {
    for (let i = liste.length - 1; i > 0; i--) {
      const j = this.entier(0, i);
      const t = liste[i]; liste[i] = liste[j]; liste[j] = t;
    }
    return liste;
  }
}
=======
// Le harness : le banc de mesure de la cellule performance.
// Il lance les variantes d'un même sujet sur des lots de tailles croissantes, répète les mesures
// et exporte les résultats. Il sert à chaque atelier jusqu'au projet.
//
//   npm run bench
//   npm run bench -- --sujet affectation --jeu moyenne --tailles 1000,2000,5000,10000 --variantes naive,tri,map --repetitions 5 --echauffement 200
//   npm run bench -- --liste            (les sujets disponibles et leurs variantes)
//
// Un sujet (bench/sujets/<sujet>.ts) dit quoi mesurer ; le harness dit comment mesurer.
// Résultats : bench/resultats/<horodatage>-<sujet>.csv, une ligne par mesure,
// et bench/resultats/<horodatage>-<sujet>.json, le protocole (machine, jeu, répétitions, échauffement).
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { cpus, totalmem, type as typeOs, release } from "node:os";
import { join, relative, resolve } from "node:path";
import { lireOptions } from "../outils/options.js";
import type { Sujet } from "./sujets/types.js";

const options = lireOptions({
  valeur: ["sujet", "jeu", "tailles", "variantes", "repetitions", "echauffement", "chauffe-max", "resultats"],
  drapeau: ["liste"],
});

const dossierSujets = resolve("bench", "sujets");
if (options.present("liste")) {
  for (const f of readdirSync(dossierSujets).filter(f => f.endsWith(".ts") && f !== "types.ts
[… 8718 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat JOURNAL_IA.md
```

Résultat :

```
# Journal IA - Les Loubards

Le 29 novembre 2026, M. Stoppini nous a autorisés à travailler avec l'IA sur tout le projet, à condition de comprendre ce qui est fait, et a repoussé au 29 novembre au soir le choix du sujet. Les conversations complètes sont dans `conversations-ia/`.

## Le cadrage (29 novembre 2026, Claude Code)

- Demandé : relire les documents du rendu 2, proposer des idées de sujet libre qui respectent le cadre, puis rédiger le cahier des charges, la fiche de cadrage et le squelette du dépôt.
- Gardé : le serveur d'un jeu en ligne, parce que les quatre familles y sont naturelles et qu'elles pèsent toutes sur le même budget de 50 ms ; les volumes, recalés par de petits prototypes jetables (hors du dépôt).
- Rejeté : une appli de randonnée (moins proche de nous) et une radio d'ambiance (le réseau des titres aurait été une brique plaquée).
- Une erreur de l'IA trouvée : sa première carte de prototype n'avait que 1 à 4 % de cases infranchissables, ce qui rendait les chemins trop faciles ; corrigée à environ un tiers.

## Brique 1 - retrouver un joueur

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :

## Brique 2 - les minuteries

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :

## Brique 3 - la poursuite des monstres

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :

## Brique 4 - les transferts entre villes

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :
```

### Outil : Bash

```bash
cd "<cours>/efrei-logistique-perf" && sed -n '1,80p' data/generateur/generer.ts
```

Résultat :

```
// Génère les jeux de données d'Efrei Logistique : hubs, livreurs, clients, colis, scans.
// Même graine, mêmes fichiers. Les adresses viennent du référentiel BAN de Bordeaux Métropole.
//
//   npm run data -- --echelle petite          1 000 colis
//   npm run data -- --echelle moyenne        10 000 colis
//   npm run data -- --echelle grande        100 000 colis
//   npm run data -- --n 250000               un volume libre (dossier n250000)
//   npm run data -- --echelle petite --pieges      ajoute des lignes invalides (journée 9)
//   npm run data -- --echelle grande --sans-scans  plus rapide, sans le fichier des scans
//
// --jeu est accepté comme synonyme de --echelle, c'est le mot de npm run chrono.
//
// Sortie : data/jeux/<echelle>/{hubs,livreurs,clients,colis,scans,verite}.csv + MANIFESTE.json
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Alea } from "./alea.js";
import { REFERENCE } from "./reference.js";
import { lireReferentiel } from "../../legacy/src/csv.js";
import type { AdresseReferentiel } from "../../legacy/src/modeles.js";

// ---------- paramètres ----------
const ECHELLES: Record<string, number> = { petite: 1_000, moyenne: 10_000, grande: 100_000 };
// Options de la ligne de commande. Une option inconnue, ou une option sans sa valeur, arrête le
// programme : une faute de frappe ne doit jamais retomber en silence sur le jeu par défaut.
// Si PowerShell a avalé le "--" de npm run, npm transmet les options en variables npm_config_* :
// on les relit, la commande marche dans les deux cas.
function lireOptions(spec: { valeur?: string[]; optionnelle?: string[]; drapeau?: string[]; alias?: Record<string, string>; positionnels?: number }) {
  const valeur = spec.valeur ?? [], optionnelle = spec.optionnelle ?? [], drapeau = spec.drapeau ?? [], alias = spec.alias ?? {};
  const connues = [...valeur, ...optionnelle, ...drapeau, ...Object.keys(alias)].map(o => `--${o}`).join(", ");
  const arreter = (m: string): never => { console.error(`${m}\noptions possibles : ${connues}`); process.exit(1); };
  const lues = new Map<string, string>(), positionnels: string[] = [];
  const a = process.argv.slice(2);
  const viaNpm = [...valeur, ...optionnelle, ...drapeau, ...Object.keys(alias)]
    .filter(nom => process.env[`npm_config_${nom.replace(/-/g, "_")}`] !== undefined);
  if (viaNpm.length > 0 && a.length > 0 && !a.some(x => x.startsWith("--"))) {
    arreter(`les options ne sont pas arrivées jusqu'au programme : le "--" après npm run a été avalé (PowerShell).\n`
      + `Relancez avec npm.cmd au lieu de npm, ou écrivez les options avec un égal : --${viaNpm[0]}=${a[0]}`);
  }
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith("--")) {
      if (positionnels.length < (spec.positionnels ?? 0)) { positionnels.push(a[i]); continue; }
      arreter(`argument inattendu : ${a[i]}`);
    }
    let tape = a[i].slice(2), 
[… 1651 caractères coupés à l'export]
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/a-implementer.test.ts`

```
// Tests de l'aide des fonctions vides (issue #2).
//
// Tant qu'une pièce n'est pas écrite, sa fonction existe déjà, typée par le
// contrat, mais elle lève une erreur qui dit qui doit l'écrire. Ces tests fixent
// le message au caractère près : la commande unique et les autres tests s'y
// fient pour reconnaître une étape « pas encore faite ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { aImplementer } from "../src/a-implementer.ts";

describe("aImplementer, l'aide des fonctions vides", () => {
  test("fabriquer la fonction vide ne lève rien", () => {
    assert.equal(typeof aImplementer("Brique 1", 3), "function");
  });

  test("l'appeler lève une erreur qui nomme la pièce et son issue", () => {
    const vide = aImplementer("Brique 1", 3);
    assert.throws(() => vide(), {
      name: "Error",
      message: "Brique 1 : à implémenter (issue #3)",
    });
  });

  test("les arguments donnés à la fonction vide ne changent rien", () => {
    // La fonction vide remplace des fonctions qui prennent des paramètres :
    // on l'appelle donc comme elles, avec des arguments.
    const vide = aImplementer("Brique 4", 6) as (...args: unknown[]) => never;
    assert.throws(() => vide({ objets: [] }, "Port-Brume", 500), {
      message: "Brique 4 : à implémenter (issue #6)",
    });
  });

  test("chaque pièce garde son propre nom et son propre numéro", () => {
    const harness = aImplementer("Harness", 10);
    const boucle = aImplementer("Boucle des tours", 11);
    assert.throws(() => harness(), { message: "Harness : à implémenter (issue #10)" });
    assert.throws(() => boucle(), { message: "Boucle des tours : à implémenter (issue #11)" });
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/a-implementer.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts`

```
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

  test("la graine 0 et la plus grande graine sont acceptées", () => {
    assert.equal(tirerReels(creerAlea(0, "brique1"), 5).length, 5);
    assert.equal(tirerReels(creerAlea(4_294_967_295, "brique1"), 5).length, 5);
  });
});

describe("les flux", () => {
  test("deux flux de la même graine donnent des suites différentes", () => {
    assert.notDeepEqual(
      tirerReels(creerAlea(2026, "brique1"), 20),
      tirerReels(creerAlea(2026, "brique2"), 20),
    );
  });

  test("tirer plus dans un flux ne change pas l'autre", () => {
    const reference = tirerReels(creerAlea(2026, "brique3"), 100);

    // Même début de partie, mais cette fois le flux de la brique 4 tire
    // beaucoup avant et entre les tirages de la brique 3.
    const brique3 = creerAlea(2026, "brique3");
    const brique4 = creerAlea(2026, "brique4");
    tirerReels(brique4, 5000);
    const suite: number[] = [];
    for (let i = 0; i < 100; i++) {
      suite.push(brique3.reel());
      brique4.entier(1, 6);
    }
    assert.deepEqual(suite, reference);
  });
});

describe("les réels", () => {
  test("ils sont dans [0, 1) et couvrent tout l'intervalle", () => {
    const suite = tirerReels(creerAlea(2026, "reels"), 10_000);
    assert.ok(suite.every((x) => x >= 0 && x < 1));
    assert.ok(Math.min(...suite) < 0.01);
    assert.ok(Math.max(...suite) > 0.99);
  });
});

describe("les entiers", () => {
  test("ils respectent leurs bornes, bornes comprises", () => {
    const alea = creerAlea(2026, "entiers");
    const vus = new Set<number>();
    for (let i = 0; i < 10_000; i++) {
      const n = alea.entier(1, 6);
      assert.ok(Number.isInteger(n) && n >= 1 && n <= 6, `tirage hors bornes : ${n}`);
      vus.add(n);
    }
    assert.deepEqual([...vus].sort(), [1, 2, 3, 4, 5, 6]);
  });

  test("des bornes négatives marchent aussi", () => {
    const alea = creerAlea(2026, "entiers");
    for (let i = 0; i < 1000; i++) {
      const n = alea.entier(-3, 3);
      assert.ok(Number.isInteger(n) && n >= -3 && n <= 3);
    }
  });

  test("des bornes égales donnent toujours cette valeur", () => {
    const alea = creerAlea(2026, "entiers");
    for (let i = 0; i < 100; i++) assert.equal(alea.entier(5, 5), 5);
  });
});

describe("la chance", () => {
  test("une probabilité nulle ne réussit jamais, une probabilité 1 toujours", () => {
    const alea = creerAlea(2026, "chance");
    for (let i = 0; i < 1000; i++) {
      assert.equal(alea.chance(0), false);
      assert.equal(alea.chance(1), true);
    }
  });

  test("sur 10 000 tirages, une chance de 30 % réussit environ 3 000 fois", () => {
    const alea = creerAlea(2026, "chance");
    let reussites = 0;
    for (let i = 0; i < 10_000; i++) if (alea.chance(0.3)) reussites++;
    assert.ok(reussites > 2800 && reussites < 3200, `${reussites} réussites`);
  });
});

describe("choisir et mélanger", () => {
  test("choisir rend un élément de la liste, et chacun peut sortir", () => {
    const alea = creerAlea(2026, "choisir");
    const liste = ["plaine", "forêt", "colline"];
    const vus = new Set<string>();
    for (let i = 0; i < 300; i++) vus.add(alea.choisir(liste));
    assert.deepEqual([...vus].sort(), [...liste].sort());
  });

  test("mélanger rend une permutation sans modifier l'entrée", () => {
    const alea = creerAlea(2026, "melanger");
    const entree = Array.from({ length: 20 }, (_, i) => i);
    const copie = [...entree];
    const melange = alea.melanger(entree);
    assert.deepEqual(entree, copie, "l'entrée a été modifiée");
    assert.notEqual(melange, entree, "il faut un nouveau tableau");
    assert.deepEqual(
      [...melange].sort((a, b) => a - b),
      copie,
    );
    assert.notDeepEqual(melange, copie, "20 éléments restés en place : pas mélangé");
  });

  test("mélanger une liste vide ou d'un élément", () => {
    const alea = creerAlea(2026, "melanger");
    assert.deepEqual(alea.melanger([]), []);
    assert.deepEqual(alea.melanger(["seul"]), ["seul"]);
  });
});

describe("les erreurs explicites", () => {
  // Les appels volontairement faux passent par « as unknown as » : TypeScript
  // les refuserait, mais un fichier JSON ou un testeur peut les produire.
  const alea = creerAlea(2026, "erreurs");

  test("une graine non entière, négative, trop grande ou absurde", () => {
    for (const graine of [1.5, -1, 4_294_967_296, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => creerAlea(graine, "brique1"), RangeError, `graine ${graine}`);
    }
    assert.throws(() => creerAlea("2026" as unknown as number, "brique1"), TypeError);
  });

  test("un flux qui n'est pas une chaîne, ou vide", () => {
    assert.throws(() => creerAlea(2026, 3 as unknown as string), TypeError);
    assert.throws(() => creerAlea(2026, ""), RangeError);
  });

  test("des bornes inversées, non entières ou trop écartées", () => {
    assert.throws(() => alea.entier(6, 1), RangeError);
    assert.throws(() => alea.entier(1.5, 3), RangeError);
    assert.throws(() => alea.entier(0, 4_294_967_296), RangeError);
    assert.throws(() => alea.entier("1" as unknown as number, 3), TypeError);
  });

  test("une probabilité hors de [0, 1]", () => {
    for (const p of [-0.1, 1.5, Number.NaN]) {
      assert.throws(() => alea.chance(p), RangeError, `probabilité ${p}`);
    }
    assert.throws(() => alea.chance("0.5" as unknown as number), TypeError);
  });

  test("choisir dans une liste vide, ou dans autre chose qu'une liste", () => {
    assert.throws(() => alea.choisir([]), RangeError);
    assert.throws(() => alea.choisir(null as unknown as string[]), TypeError);
  });

  test("mélanger autre chose qu'une liste", () => {
    assert.throws(() => alea.melanger("abc" as unknown as string[]), TypeError);
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts`

Remplacer :
```
    assert.throws(() => alea.choisir([]), RangeError);
    assert.throws(() => alea.choisir(null as unknown as string[]), TypeError);
```

Par :
```
    assert.throws(() => alea.choisir([]), { name: "RangeError", message: /^Aléa : .*vide/ });
    assert.throws(() => alea.choisir(null as unknown as string[]), TypeError);
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npm test 2>&1 | tee <tmp-session>/scratchpad/rouge.txt | grep -vE '^\s+at ' | head -60
```

Résultat :

```
> nuit-blanche-studio@1.0.0 test
> node --enable-source-maps --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts"

node:internal/modules/esm/resolve:272
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/a-implementer.ts' imported from <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/a-implementer.test.ts
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file://~/Desktop/M2%20EFREI/Algorithmie%20comparative/nuit-blanche-studio/.claude/worktrees/issue-2/src/a-implementer.ts'
}

Node.js v24.22.1
✖ tests/a-implementer.test.ts (161.310375ms)
node:internal/modules/esm/resolve:272
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts' imported from <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file://~/Desktop/M2%20EFREI/Algorithmie%20comparative/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts'
}

Node.js v24.22.1
✖ tests/alea.test.ts (158.9595ms)
▶ la détection elle-même
  ✔ trouve un tirage aléatoire et donne sa ligne (0.951833ms)
  ✔ trouve chaque lecture d'horloge (0.189875ms)
  ✔ ne se déclenche pas sur un texte sain (0.063667ms)
  ✔ un dossier absent donne une liste vide (0.109625ms)
  ✔ ce fichier est bien inspecté, et il est sain (0.381167ms)
✔ la détection elle-même (2.398792ms)
▶ le dépôt
  ✔ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (0.817416ms)
  ✔ aucune lecture d'horloge dans les briques ni dans le générateur (0.255667ms)
✔ le dépôt (1.153042ms)
ℹ tests 9
ℹ suites 2
ℹ pass 7
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 180.58325
ℹ start of coverage report
ℹ ----------------------------------------------------------
ℹ file      | line % | branch % | funcs % | uncovered lines
ℹ ----------------------------------------------------------
ℹ ----------------------------------------------------------
ℹ all files | 100.00 |   100.00 |  100.00 | 
ℹ ----------------------------------------------------------
ℹ end of coverage report

✖ failing tests:

test at tests/a-implementer.test.ts:1:1
✖ tests/a-implementer.test.ts (161.310375ms)
  'test failed'
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npx biome check --write tests/ 2>&1 | tail -5 && git add tests/a-implementer.test.ts tests/alea.test.ts && git commit -q -F - <<'EOF'
test(contrat): aide des fonctions vides et aléa à graine

Les tests échouent : src/a-implementer.ts et bench/generateur/alea.ts
n'existent pas encore.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -1
```

Résultat :

```
Checked 3 files in 10ms. No fixes applied.
95f92a7 test(contrat): aide des fonctions vides et aléa à graine
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/a-implementer.ts`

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

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/a-implementer.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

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

/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
export const GRAINE = 2026;

/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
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

/** Longueur maximale d'un pseudo, en caractères. */
export const PSEUDO_MAX = 16;

/** Forme d'un pseudo : de 3 à 16 lettres sans accent, chiffres ou tirets bas. */
export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;

/**
 * Un compte : un joueur inscrit.
 *
 * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
 * des autres fichiers renvoie à ces identifiants. Les pseudos sont uniques sans
 * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
 */
export interface Compte {
  /** Identifiant, entier d'au moins 0, unique. */
  id: number;
  /** Le pseudo, de la forme FORME_PSEUDO. */
  pseudo: string;
}

/**
 * La nature d'une saisie : exacte, avec une faute de frappe, ou introuvable.
 * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
 * seulement (CLAUDE.md, pièges de la brique 1). La brique ne la voit jamais.
 */
export type NatureSaisie = "exacte" | "faute" | "introuvable";

/** Une recherche de pseudo : ce qu'un joueur a tapé pendant un tour. */
export interface RecherchePseudo {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Le texte tapé, tel quel (majuscules et fautes comprises). */
  saisie: string;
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
 * revenir coûte 1. Le réseau des cases est donc orienté. Pour savoir si un
 * caractère est une lettre de terrain, utiliser Object.hasOwn(COUT_ENTREE, c),
 * pas COUT_ENTREE[c] !== undefined (« constructor » existe sur tout objet).
 */
export const COUT_ENTREE: Readonly<Record<LettreTerrain, number | null>> = {
  P: 1,
  F: 3,
  C: 5,
  M: 8,
  E: null,
  R: null,
};

/**
 * La carte : un rectangle de cases, un caractère de terrain par case.
 *
 * `lignes[y][x]` est le terrain de la case de colonne x et de ligne y. Ouvert
 * dans un éditeur, le fichier montre la carte telle quelle, une ligne par ligne.
 *
 * Partout ailleurs, une case se désigne par un seul entier, son indice :
 * `y * largeur + x`, de 0 à largeur * hauteur - 1. On retrouve x = indice % largeur
 * et y = Math.floor(indice / largeur). Une case a au plus quatre voisines (haut,
 * bas, gauche, droite) ; la carte ne boucle pas : à droite de x = largeur - 1 il
 * n'y a rien, même si l'indice + 1 existe (c'est la ligne suivante).
 */
export interface Carte {
  /** Nombre de colonnes, entier d'au moins 1. */
  largeur: number;
  /** Nombre de lignes, entier d'au moins 1. */
  hauteur: number;
  /** `hauteur` chaînes de `largeur` lettres de terrain chacune. */
  lignes: string[];
}

/** Une demande de chemin : un monstre en chasse veut rejoindre son joueur. */
export interface DemandeChemin {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Identifiant du monstre, entier d'au moins 0. */
  monstre: number;
  /** Indice de la case du monstre (le départ). */
  caseMonstre: number;
  /** Indice de la case du joueur poursuivi (l'arrivée). */
  caseJoueur: number;
}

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
  /** Poids en hectogrammes, entier d'au moins 1. */
  poids: number;
  /** Rareté ; la brique ne s'en sert pas, le générateur en tire la valeur. */
  rarete: Rarete;
  /**
   * La valeur de revente dans chaque ville, en pièces d'or entières d'au moins 0 :
   * le nom de la ville donne la valeur. Elle n'est jamais égale au poids.
   */
  valeurs: Record<string, number>;
}

/** Le coffre d'un joueur à la banque d'une ville. */
export interface Coffre {
  /** Identifiant, entier d'au moins 0, unique. */
  id: number;
  /** Identifiant du compte du joueur. */
  joueur: number;
  /** La ville de la banque (la ville A du transfert). */
  ville: string;
  /** Les objets rangés, peut-être aucun ; une proposition les désigne par leur indice ici. */
  objets: Objet[];
}

/** Une demande de transfert : un joueur part de la ville du coffre vers une autre. */
export interface DemandeTransfert {
  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
  tour: number;
  /** Identifiant du compte du joueur. */
  joueur: number;
  /** Identifiant du coffre de départ (dans le fichier des coffres). */
  coffre: number;
  /** La ville d'arrivée B, jamais celle du coffre. */
  villeArrivee: string;
  /** La monture du joueur. */
  monture: Monture;
  /** Capacité de l'inventaire en hectogrammes : CAPACITE_MONTURE[monture]. */
  capacite: number;
}

// --- L'ensemble des données d'une échelle ------------------------------------

/**
 * Toutes les données d'une échelle, une propriété par fichier JSON.
 * La boucle des tours les reçoit ; le chargement les lit dans data/<échelle>/.
 */
export interface DonneesJeu {
  comptes: Compte[];
  recherches: RecherchePseudo[];
  minuteriesDepart: MinuterieDepart[];
  evenementsMinuterie: EvenementMinuterie[];
  carte: Carte;
  demandesChemin: DemandeChemin[];
  coffres: Coffre[];
  demandesTransfert: DemandeTransfert[];
}

/**
 * Le nom du fichier de chaque sorte de données, dans data/<échelle>/.
 * `Record<keyof DonneesJeu, string>` oblige à donner un nom de fichier pour
 * chaque propriété de DonneesJeu : en oublier une ne compile pas.
 */
export const FICHIERS: Readonly<Record<keyof DonneesJeu, string>> = {
  comptes: "comptes.json",
  recherches: "recherches.json",
  minuteriesDepart: "minuteries-depart.json",
  evenementsMinuterie: "evenements-minuterie.json",
  carte: "carte.json",
  demandesChemin: "demandes-chemin.json",
  coffres: "coffres.json",
  demandesTransfert: "demandes-transfert.json",
};

// =============================================================================
// Les signatures des briques
// =============================================================================

// --- Brique 1 : retrouver un joueur par son pseudo (issue #3) ----------------

/** Nombre maximal de propositions rendues par une recherche de pseudo. */
export const MAX_PROPOSITIONS = 10;

/** Longueur maximale d'une saisie, en caractères (`.length`) : deux fois un pseudo. */
export const LONGUEUR_MAX_SAISIE = 32;

/** Un compte proposé au joueur qui a tapé une saisie. */
export interface Proposition {
  /** Identifiant du compte. */
  id: number;
  /** Son pseudo, tel qu'il est écrit dans le compte (casse d'origine). */
  pseudo: string;
  /**
   * Distance de Levenshtein entre la saisie et le pseudo, tous deux en
   * minuscules : insérer, supprimer ou remplacer une lettre coûte 1 ; deux
   * lettres inversées coûtent 2. Toutes les approches rendent cette distance.
   */
  distance: number;
}

/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
export interface ChercheurDePseudo {
  /**
   * Cherche les comptes dont le pseudo ressemble à la saisie.
   *
   * - La casse est normalisée des deux côtés avec toLowerCase ; aucune autre
   *   transformation (les espaces comptent comme des caractères).
   * - Rend au plus MAX_PROPOSITIONS propositions, triées par distance
   *   croissante, puis par pseudo en minuscules (ordre de <), puis par
   *   identifiant croissant.
   * - Aucun seuil de distance : même une saisie introuvable reçoit les comptes
   *   les plus proches. S'il y a moins de 10 comptes, ils sont tous proposés.
   * - L'approche exacte (force brute) rend les 10 plus proches ; une approche
   *   par index peut en manquer : c'est ce que mesure le rappel.
   * - Saisie vide : aucune proposition (tableau vide).
   *
   * Erreurs :
   * - saisie qui n'est pas une chaîne : TypeError
   *   « Brique 1 : la saisie doit être une chaîne » ;
   * - saisie de plus de 32 caractères : RangeError
   *   « Brique 1 : la saisie dépasse 32 caractères ».
   *
   * @param saisie le texte tapé par le joueur
   * @returns les propositions, dans l'ordre ci-dessus
   */
  chercher(saisie: string): Proposition[];
}

/**
 * Fabrique de la brique 1 : reçoit tous les comptes une fois, hors du tour (un
 * index peut s'y construire), et rend l'objet de recherche.
 *
 * Erreurs :
 * - comptes qui n'est pas un tableau : TypeError
 *   « Brique 1 : les comptes doivent être un tableau » ;
 * - un compte mal formé : TypeError (pas un objet, id pas un nombre, pseudo pas
 *   une chaîne) ou RangeError (id pas un entier d'au moins 0, pseudo qui n'a pas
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
export interface Minuteries {
  /**
   * Arme une minuterie : elle se déclenchera au tour `echeance`.
   * Réarmer une minuterie déjà déclenchée ou annulée est permis (nouveau rang).
   * Erreur en plus : minuterie déjà en cours, RangeError
   * « Brique 2 : la minuterie <id> est déjà en cours ».
   */
  armer(id: number, echeance: number): void;

  /**
   * Change l'échéance d'une minuterie en cours ; elle garde son rang.
   * @returns true si la minuterie était en cours ; false, sans rien changer, si
   * elle est inconnue, déjà déclenchée ou annulée.
   */
  reporter(id: number, echeance: number): boolean;

  /**
   * Retire une minuterie en cours : elle ne se déclenchera pas.
   * @returns true si la minuterie était en cours ; false, sans rien changer, si
   * elle est inconnue, déjà déclenchée ou annulée.
   */
  annuler(id: number): boolean;

  /**
   * Déclenche le tour : rend les identifiants des minuteries en cours dont
   * l'échéance est inférieure ou égale à `tour`, triés par échéance puis par
   * rang. Elles ne sont plus en cours ensuite. Un tour sans rien : tableau vide.
   * Le tour doit avancer (sauter des tours est permis : rien ne se perd).
   * Erreur en plus : tour inférieur ou égal au dernier tour déclenché,
   * RangeError « Brique 2 : le tour <t> n'avance pas ».
   */
  declencherTour(tour: number): number[];
}

/**
 * Fabrique de la brique 2 : rend un objet des minuteries vide, sans aucun tour
 * déclenché. La boucle y arme ensuite les minuteries de départ, dans l'ordre du
 * fichier, avant le tour 0 et hors chronomètre. La sorte et le joueur ne sont
 * pas donnés à la brique : ils ne changent pas l'ordre de déclenchement.
 */
export type CreerMinuteries = () => Minuteries;

// --- Brique 3 : faire poursuivre les joueurs par les monstres (issue #5) -----

/** Un chemin trouvé par la brique 3. */
export interface Chemin {
  /** Somme des coûts d'entrée des cases du chemin, la case de départ exclue. */
  cout: number;
  /**
   * Les indices des cases, du départ à l'arrivée compris ; chacune est voisine
   * de la précédente et franchissable (le départ excepté : on en sort toujours).
   * Monstre déjà sur la case du joueur : [depart], coût 0.
   */
  cases: number[];
}

/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
export interface ChercheurDeChemin {
  /**
   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
   *
   * Plusieurs chemins peuvent avoir le même coût : n'importe lequel convient.
   * Deux recherches de suite ne se polluent pas (même réponse, quel que soit
   * l'ordre des demandes).
   *
   * Erreurs :
   * - case qui n'est pas un nombre : TypeError « Brique 3 : une case doit être un nombre » ;
   * - case qui n'est pas un entier de 0 à largeur * hauteur - 1 : RangeError
   *   « Brique 3 : la case <c> est hors de la carte ».
   *
   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
   * ou case d'arrivée infranchissable)
   */
  chercher(depart: number, arrivee: number): Chemin | null;
}

/**
 * Fabrique de la brique 3 : reçoit la carte une fois, hors du tour. Les
 * tableaux de travail s'allouent ici, une seule fois : aucune recherche ne
 * remet à zéro un tableau de toute la carte.
 *
 * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; dimensions qui
 * ne sont pas des entiers d'au moins 1, nombre ou longueur de lignes faux, lettre
 * inconnue : RangeError, message qui commence par « Brique 3 : ».
 */
export type CreerChercheurDeChemin = (carte: Carte) => ChercheurDeChemin;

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
 *   la rareté ne sont pas lus.
 *
 * Erreurs, dans cet ordre :
 * - coffre qui n'est pas un objet avec un tableau `objets` : TypeError
 *   « Brique 4 : le coffre est mal formé » ;
 * - ville d'arrivée qui n'est pas une chaîne : TypeError
 *   « Brique 4 : la ville d'arrivée doit être une chaîne » ;
 * - capacité qui n'est pas un nombre : TypeError
 *   « Brique 4 : la capacité doit être un nombre » ;
 * - capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
 *   « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
 * - un objet sans valeur propre pour la ville d'arrivée (vérifier avec
 *   Object.hasOwn) : RangeError « Brique 4 : ville inconnue « <ville> » » ;
 *   un coffre vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
 * - un objet mal formé (poids pas un entier d'au moins 1, valeur pas un entier
 *   d'au moins 0) : TypeError ou RangeError, message qui commence par
 *   « Brique 4 : l'objet d'indice <i> ».
 *
 * @param coffre le coffre du joueur dans la ville de départ
 * @param villeArrivee la ville où il revend
 * @param capacite la capacité de son inventaire, en hectogrammes
 */
export type ChoisirObjets = (
  coffre: Coffre,
  villeArrivee: string,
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
export type GenererBrique3 = (alea: Alea, volumes: Volumes) => DonneesBrique3;

/** Ce que rend le générateur de la brique 4. */
export interface DonneesBrique4 {
  coffres: Coffre[];
  demandesTransfert: DemandeTransfert[];
}

/** Générateur de la brique 4 (issue #9) : les coffres et les demandes de transfert. */
export type GenererBrique4 = (alea: Alea, volumes: Volumes) => DonneesBrique4;

// --- Le harness (bench/harness.ts, issue #10) --------------------------------

/** Comment mesurer : combien d'appels de chauffe, combien d'appels mesurés. */
export interface OptionsMesure {
  /** Appels non mesurés avant la mesure, entier d'au moins 0 : le moteur compile le code. */
  echauffement: number;
  /** Appels mesurés, entier d'au moins 1. */
  repetitions: number;
}

/** Le résultat d'une mesure. */
export interface ResultatMesure {
  /** Le nom donné à la mesure (il finit dans le CSV). */
  nom: string;
  /** La durée de chaque répétition, en millisecondes, dans l'ordre. */
  dureesMs: number[];
  /** La médiane des durées. */
  medianeMs: number;
  /** Le 95e centile des durées. */
  centile95Ms: number;
  /** La somme de contrôle rendue par la fonction mesurée. */
  controle: number;
}

/**
 * Mesure une fonction : `echauffement` appels non chronométrés, puis
 * `repetitions` appels chronométrés un par un, avec un passage du ramasse-miettes
 * avant chacun quand Node est lancé avec --expose-gc (sinon le harness le dit).
 *
 * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
 * pour que le moteur ne puisse pas supprimer un calcul dont personne ne lit le
 * résultat. Elle doit rendre la même somme à chaque appel, sinon le harness
 * lève une Error « Harness : <nom> ne rend pas la même somme de contrôle ».
 *
 * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
 * échauffement ou répétitions hors de leurs bornes : RangeError ; messages qui
 * commencent par « Harness : ».
 */
export type Mesurer = (nom: string, fonction: () => number, options: OptionsMesure) => ResultatMesure;

/**
 * Une statistique d'une série de durées : la médiane ou le 95e centile.
 *
 * - Médiane : la valeur du milieu de la série triée ; pour un nombre pair de
 *   valeurs, la moyenne des deux du milieu.
 * - 95e centile, par la méthode du rang le plus proche : la valeur de rang
 *   Math.ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1
 *   (n = 1 : la valeur ; n = 20 : la 19e ; n = 400 : la 380e). C'est exactement
 *   « 95 tours sur 100 » : au moins 95 % des valeurs sont inférieures ou égales
 *   au 95e centile, donc le critère est tenu si et seulement s'il reste sous le
 *   budget.
 *
 * La série reçue n'est pas modifiée (on trie une copie).
 * Erreurs : pas un tableau, TypeError ; série vide ou valeur qui n'est pas un
 * nombre fini, RangeError ; messages qui commencent par « Harness : ».
 * Complexité : O(n log n), le tri.
 */
export type Statistique = (valeurs: readonly number[]) => number;

/** Une cellule de CSV : un texte ou un nombre. */
export type CelluleCsv = string | number;

/**
 * Écrit un CSV dans un dossier donné et rend le chemin du fichier écrit.
 *
 * Format : séparateur « ; », première ligne l'en-tête, une ligne par mesure,
 * fin de ligne « \n », y compris après la dernière. Un nombre entier s'écrit tel
 * quel, un nombre à virgule avec trois décimales (toFixed(3)). Le dossier est
 * créé s'il manque ; un fichier du même nom est remplacé.
 *
 * Erreurs : nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/
 * (pas de « / », pas de « .. », finit par .csv), RangeError ; ligne qui n'a pas
 * autant de cellules que l'en-tête, cellule qui contient « ; » ou un retour à la
 * ligne, nombre qui n'est pas fini, RangeError ; messages qui commencent par
 * « Harness : ».
 *
 * @param dossier le dossier où écrire (bench/resultats/ en vrai, un dossier
 * temporaire en test)
 * @param nomFichier le nom du fichier, horodaté par l'appelant s'il le veut
 * @param entete les noms des colonnes
 * @param lignes les lignes, chacune avec autant de cellules que l'en-tête
 * @returns le chemin du fichier écrit
 */
export type EcrireCsv = (
  dossier: string,
  nomFichier: string,
  entete: string[],
  lignes: CelluleCsv[][],
) => string;

// --- La boucle des tours (src/serveur/index.ts, issue #11) -------------------

/**
 * Les quatre briques, passées en paramètre à la boucle des tours.
 * Pourquoi en paramètre : on peut lui donner de fausses briques en test, et
 * plus tard une autre approche (A, B ou C) sans toucher à la boucle.
 */
export interface Briques {
  creerChercheurDePseudo: CreerChercheurDePseudo;
  creerMinuteries: CreerMinuteries;
  creerChercheurDeChemin: CreerChercheurDeChemin;
  choisirObjets: ChoisirObjets;
}

/** Comment rejouer : combien de tours, avec quelle horloge. */
export interface OptionsRejeu {
  /**
   * Nombre de tours à rejouer, entier d'au moins 1 : NOMBRE_TOURS en vrai, moins
   * en test. Les tours vont de 0 à tours - 1 ; les données des tours suivants
   * sont ignorées.
   */
  tours: number;
  /**
   * L'horloge, en millisecondes : () => performance.now() en vrai, une fausse
   * horloge en test pour connaître les durées à l'avance.
   */
  horloge: () => number;
}

/** Le bilan d'un tour rejoué. */
export interface BilanTour {
  /** Numéro du tour. */
  tour: number;
  /** Le temps passé dans chaque brique pendant ce tour, en millisecondes. */
  dureesMs: ParBrique;
  /**
   * Une somme de contrôle par brique, un entier : elle lit chaque résultat (le
   * moteur ne peut pas sauter le calcul) et se compare d'un lancement à l'autre.
   * Elle ne dépend que de ce que toutes les approches exactes rendent à
   * l'identique : les identifiants proposés dans l'ordre, les identifiants
   * déclenchés dans l'ordre, le coût du chemin (pas ses cases, -1 si
   * inatteignable), la valeur totale du choix (pas ses indices).
   */
  controles: ParBrique;
}

/**
 * Rejoue les tours et chronomètre chaque brique à part.
 *
 * Avant le tour 0, hors chronomètre : construire le chercheur de pseudo avec
 * les comptes, l'objet des minuteries (puis y armer les minuteries de départ,
 * dans l'ordre du fichier) et le chercheur de chemin avec la carte.
 * Puis, pour chaque tour t, dans cet ordre, chaque étape chronométrée à part :
 * 1. recherches : chercher chaque saisie du tour t ;
 * 2. minuteries : appliquer les événements du tour t dans l'ordre du fichier,
 *    puis declencherTour(t) ;
 * 3. chemins : chercher chaque demande du tour t ;
 * 4. transferts : choisirObjets(coffre désigné, villeArrivee, capacite) pour
 *    chaque demande du tour t.
 *
 * @returns un bilan par tour, du tour 0 au dernier
 */
export type RejouerTours = (
  donnees: DonneesJeu,
  briques: Briques,
  options: OptionsRejeu,
) => BilanTour[];

/**
 * Lit les fichiers FICHIERS d'un dossier data/<échelle>/ et vérifie leur forme.
 * Erreurs : fichier absent ou JSON illisible, Error dont le message nomme le
 * fichier ; contenu mal formé, TypeError ou RangeError qui nomme le fichier et
 * l'élément fautif. Messages qui commencent par « Données : ».
 */
export type ChargerDonnees = (dossier: string) => DonneesJeu;

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts`

```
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
 * donner deux états éloignés, et la même paire (graine, nom) toujours le même.
 * FNV-1a mélange la graine, puis chaque caractère du nom, par un ou exclusif
 * suivi d'une multiplication entière sur 32 bits (Math.imul).
 *
 * @param graine entier de 0 à 2^32 - 1, déjà vérifié
 * @param flux nom non vide, déjà vérifié
 * @returns un entier de 0 à 2^32 - 1
 * Complexité : O(longueur du nom).
 */
function hacherFlux(graine: number, flux: string): number {
  let h = Math.imul(FNV_DEPART ^ graine, FNV_PREMIER);
  for (let i = 0; i < flux.length; i++) {
    h = Math.imul(h ^ flux.charCodeAt(i), FNV_PREMIER);
  }
  return h >>> 0;
}

/**
 * Vérifie qu'un argument est un entier et lève l'erreur du contrat sinon.
 *
 * @param valeur l'argument reçu, de type inconnu (il peut venir d'un JSON)
 * @param nom son nom, pour le message
 * @throws TypeError si ce n'est pas un nombre, RangeError s'il n'est pas entier
 */
function verifierEntier(valeur: unknown, nom: string): asserts valeur is number {
  if (typeof valeur !== "number") throw new TypeError(`Aléa : ${nom} doit être un nombre`);
  if (!Number.isSafeInteger(valeur)) throw new RangeError(`Aléa : ${nom} doit être un entier`);
}

/**
 * Vérifie qu'un argument est un tableau.
 *
 * @param liste l'argument reçu
 * @throws TypeError si ce n'est pas un tableau
 */
function verifierListe(liste: unknown): void {
  if (!Array.isArray(liste)) throw new TypeError("Aléa : la liste doit être un tableau");
}

/**
 * Crée un flux de nombres pseudo-aléatoires (contrat : Alea).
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
   * @returns un réel dans [0, 1) : l'entier de 32 bits obtenu, divisé par 2^32
   * Complexité : O(1).
   */
  function reel(): number {
    etat = (etat + PAS_MULBERRY) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / VALEURS_32_BITS;
  }

  /**
   * Un entier de min à max, bornes comprises, chaque valeur avec la même chance.
   *
   * On découpe [0, 1) en (max - min + 1) parts égales et on regarde dans
   * laquelle tombe le réel. Au plus 2^32 valeurs possibles : au-delà, certaines
   * ne pourraient jamais sortir (un tirage n'a que 2^32 résultats), on refuse.
   *
   * @throws TypeError si une borne n'est pas un nombre ; RangeError si elle
   * n'est pas entière, si min > max ou si l'intervalle dépasse 2^32 valeurs
   * Complexité : O(1).
   */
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

  /**
   * Vrai avec la probabilité donnée : 0 jamais, 1 toujours, 0,3 trois fois sur dix.
   *
   * @throws TypeError si ce n'est pas un nombre ; RangeError hors de [0, 1] (NaN compris)
   * Complexité : O(1).
   */
  function chance(probabilite: number): boolean {
    if (typeof probabilite !== "number") {
      throw new TypeError("Aléa : la probabilité doit être un nombre");
    }
    if (!(probabilite >= 0 && probabilite <= 1)) {
      throw new RangeError("Aléa : la probabilité doit être entre 0 et 1");
    }
    return reel() < probabilite;
  }

  /**
   * Un élément de la liste, chacun avec la même chance.
   *
   * @throws TypeError si ce n'est pas un tableau ; RangeError si la liste est vide
   * Complexité : O(1).
   */
  function choisir<T>(liste: readonly T[]): T {
    verifierListe(liste);
    if (liste.length === 0) throw new RangeError("Aléa : impossible de choisir dans une liste vide");
    // L'indice tiré est dans le tableau : l'élément existe.
    return liste[entier(0, liste.length - 1)] as T;
  }

  /**
   * Une copie mélangée de la liste, par le mélange de Fisher-Yates.
   *
   * On parcourt la copie de la fin vers le début et on échange chaque case
   * avec une case tirée parmi celles qui la précèdent ou elle-même : chaque
   * ordre possible sort avec la même chance. On mélange une copie pour ne
   * jamais modifier ce que l'appelant nous a confié.
   *
   * @throws TypeError si ce n'est pas un tableau
   * Complexité : O(n) en temps et en mémoire ; n - 1 tirages.
   */
  function melanger<T>(liste: readonly T[]): T[] {
    verifierListe(liste);
    const copie = liste.slice();
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(reel() * (i + 1));
      // i et j sont des indices du tableau : les deux éléments existent.
      const echange = copie[i] as T;
      copie[i] = copie[j] as T;
      copie[j] = echange;
    }
    return copie;
  }

  return { reel, entier, chance, choisir, melanger };
}

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && 
cat > src/brique1-recherche/index.ts <<'EOF'
// Brique 1 : retrouver un joueur par son pseudo. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #3 écrit l'instance de référence, puis
// l'approche A (distance de Levenshtein en force brute). Ce qu'elle reçoit et
// rend est fixé par CreerChercheurDePseudo dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerChercheurDePseudo } from "../contrat.ts";

/**
 * Fabrique de la brique 1 : reçoit les comptes une fois et rend l'objet qui
 * cherche une saisie. Voir CreerChercheurDePseudo dans le contrat.
 */
export const creerChercheurDePseudo: CreerChercheurDePseudo = aImplementer("Brique 1", 3);
EOF
cat > src/brique2-minuteries/index.ts <<'EOF'
// Brique 2 : déclencher les minuteries à l'heure. Responsable : Louis Scarfone.
//
// Vide pour l'instant : l'issue #4 écrit l'instance de référence, puis
// l'approche A (tas binaire). Ce qu'elle reçoit et rend est fixé par
// CreerMinuteries dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerMinuteries } from "../contrat.ts";

/**
 * Fabrique de la brique 2 : rend un objet des minuteries vide (armer, reporter,
 * annuler, déclencher le tour). Voir CreerMinuteries dans le contrat.
 */
export const creerMinuteries: CreerMinuteries = aImplementer("Brique 2", 4);
EOF
cat > src/brique3-chemins/index.ts <<'EOF'
// Brique 3 : faire poursuivre les joueurs par les monstres. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #5 écrit l'instance de référence, puis
// l'approche A (Dijkstra avec tas). Ce qu'elle reçoit et rend est fixé par
// CreerChercheurDeChemin dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { CreerChercheurDeChemin } from "../contrat.ts";

/**
 * Fabrique de la brique 3 : reçoit la carte une fois et rend l'objet qui
 * cherche un chemin entre deux cases. Voir CreerChercheurDeChemin dans le contrat.
 */
export const creerChercheurDeChemin: CreerChercheurDeChemin = aImplementer("Brique 3", 5);
EOF
cat > src/brique4-transfert/index.ts <<'EOF'
// Brique 4 : préparer un transfert entre deux villes. Responsable : Maxime Caville.
//
// Vide pour l'instant : l'issue #6 écrit l'instance de référence, puis
// l'approche A (glouton par ratio). Ce qu'elle reçoit et rend est fixé par
// ChoisirObjets dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { ChoisirObjets } from "../contrat.ts";

/**
 * La brique 4 : choisit les objets du coffre à emporter sans dépasser la
 * capacité de l'inventaire. Voir ChoisirObjets dans le contrat.
 */
export const choisirObjets: ChoisirObjets = aImplementer("Brique 4", 6);
EOF
cat > src/serveur/index.ts <<'EOF'
// La boucle des tours. Responsable : Maxime Caville.
//
// Vide pour l'instant : l'issue #11 charge les données d'une échelle et rejoue
// les tours en chronométrant chaque brique. Ce qu'elle reçoit et rend est fixé
// par ChargerDonnees et RejouerTours dans src/contrat.ts.

import { aImplementer } from "../a-implementer.ts";
import type { ChargerDonnees, RejouerTours } from "../contrat.ts";

/**
 * Lit et vérifie les fichiers JSON d'un dossier data/<échelle>/.
 * Voir ChargerDonnees dans le contrat.
 */
export const chargerDonnees: ChargerDonnees = aImplementer("Chargement des données", 11);

/**
 * Rejoue les tours avec les quatre briques reçues en paramètre et rend le
 * bilan de chaque tour. Voir RejouerTours dans le contrat.
 */
export const rejouerTours: RejouerTours = aImplementer("Boucle des tours", 11);
EOF
for n in 1 2 3 4; do
case $n in 1|2) issue=7;; 3) issue=8;; 4) issue=9;; esac
case $n in 1) quoi="les comptes et les recherches de pseudo"; resp="Louis Scarfone";; 2) quoi="les minuteries de départ et leurs événements"; resp="Louis Scarfone";; 3) quoi="la carte et les demandes de chemin"; resp="Alexandre Duro";; 4) quoi="les coffres de banque et les demandes de transfert"; resp="Maxime Caville";; esac
cat > bench/generateur/brique$n.ts <<EOF
// Générateur de la brique $n : $quoi. Responsable : $resp.
//
// Vide pour l'instant : l'issue #$issue l'écrit. Il reçoit son flux d'aléa et
// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
// écrit dans data/<échelle>/. Voir GenererBrique$n dans src/contrat.ts.

import { aImplementer } from "../../src/a-implementer.ts";
import type { GenererBrique$n } from "../../src/contrat.ts";

/**
 * Produit $quoi d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique$n") et des volumes de l'échelle.
 */
export const genererBrique$n: GenererBrique$n = aImplementer("Générateur brique $n", $issue);
EOF
done
cat > bench/harness.ts <<'EOF'
// Le harness : le banc de mesure. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #10 le reprend du cours
// (efrei-logistique-perf/bench/harness.ts), en ne gardant que ce qui sert au
// projet. Ce qu'il offre est fixé par Mesurer, Statistique et EcrireCsv dans
// src/contrat.ts.

import { aImplementer } from "../src/a-implementer.ts";
import type { EcrireCsv, Mesurer, Statistique } from "../src/contrat.ts";

/**
 * Mesure une fonction : échauffement, répétitions chronométrées, résultat
 * consommé, médiane et 95e centile. Voir Mesurer dans le contrat.
 */
export const mesurer: Mesurer = aImplementer("Harness", 10);

/** La médiane d'une série de durées. Voir Statistique dans le contrat. */
export const mediane: Statistique = aImplementer("Harness", 10);

/**
 * Le 95e centile d'une série de durées, par la méthode du rang le plus proche.
 * Voir Statistique dans le contrat.
 */
export const centile95: Statistique = aImplementer("Harness", 10);

/** Écrit un CSV dans un dossier donné. Voir EcrireCsv dans le contrat. */
export const ecrireCsv: EcrireCsv = aImplementer("Harness", 10);
EOF
git rm -q src/brique1-recherche/.gitkeep src/brique2-minuteries/.gitkeep src/brique3-chemins/.gitkeep src/brique4-transfert/.gitkeep src/serveur/.gitkeep tests/.gitkeep
cat bench/generateur/brique3.ts; ls -R src bench
```

Résultat :

```
// Générateur de la brique 3 : la carte et les demandes de chemin. Responsable : Alexandre Duro.
//
// Vide pour l'instant : l'issue #8 l'écrit. Il reçoit son flux d'aléa et
// les volumes de l'échelle, et rend les objets à écrire ; bench/generer.ts les
// écrit dans data/<échelle>/. Voir GenererBrique3 dans src/contrat.ts.

import { aImplementer } from "../../src/a-implementer.ts";
import type { GenererBrique3 } from "../../src/contrat.ts";

/**
 * Produit la carte et les demandes de chemin d'une échelle, à partir de l'aléa
 * creerAlea(graine, "brique3") et des volumes de l'échelle.
 */
export const genererBrique3: GenererBrique3 = aImplementer("Générateur brique 3", 8);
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

bench/resultats:

src:
a-implementer.ts
brique1-recherche
brique2-minuteries
brique3-chemins
brique4-transfert
contrat.ts
serveur

src/brique1-recherche:
index.ts

src/brique2-minuteries:
index.ts

src/brique3-chemins:
index.ts

src/brique4-transfert:
index.ts

src/serveur:
index.ts
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CLAUDE.md`

Remplacer :
```
- Chacun reste dans le dossier de sa brique. Un changement dans un fichier commun (`package.json`, harness, générateur, `src/serveur/`) se signale.

```

Par :
```
- Chacun reste dans le dossier de sa brique. Un changement dans un fichier commun (`package.json`, harness, générateur, `src/serveur/`) se signale.
- La règle du cours : « ne modifie que le dossier de ta brique ». Chaque fichier partagé a un propriétaire, listé dans `CONTRIBUTING.md` (« Propriétaires des fichiers partagés ») ; on ne le modifie que par un ticket dédié.

```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CLAUDE.md has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npx biome check --write . 2>&1 | tail -20; npm run types 2>&1 | tail -20
```

Résultat :

```
Checked 19 files in 33ms. Fixed 2 files.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 2 files you've previously read: ../issue-2/bench/generateur/alea.ts, ../issue-2/src/contrat.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git diff --stat && npm run verifier 2>&1 | grep -vE '^\s+at ' | tail -70
```

Résultat :

```
 CLAUDE.md | 1 +
 1 file changed, 1 insertion(+)
  ✔ les arguments donnés à la fonction vide ne changent rien (0.065583ms)
  ✔ chaque pièce garde son propre nom et son propre numéro (0.065334ms)
✔ aImplementer, l'aide des fonctions vides (2.060083ms)
▶ la reproductibilité
  ✔ même graine et même flux donnent la même suite (1.165666ms)
  ✔ deux graines voisines donnent des suites différentes (0.090125ms)
  ✔ la graine 0 et la plus grande graine sont acceptées (0.06575ms)
✔ la reproductibilité (1.961083ms)
▶ les flux
  ✔ deux flux de la même graine donnent des suites différentes (0.069584ms)
  ✔ tirer plus dans un flux ne change pas l'autre (0.792625ms)
✔ les flux (0.943791ms)
▶ les réels
  ✔ ils sont dans [0, 1) et couvrent tout l'intervalle (1.365791ms)
✔ les réels (1.42925ms)
▶ les entiers
  ✔ ils respectent leurs bornes, bornes comprises (2.004917ms)
  ✔ des bornes négatives marchent aussi (0.268583ms)
  ✔ des bornes égales donnent toujours cette valeur (0.073917ms)
✔ les entiers (2.433834ms)
▶ la chance
  ✔ une probabilité nulle ne réussit jamais, une probabilité 1 toujours (0.388667ms)
  ✔ sur 10 000 tirages, une chance de 30 % réussit environ 3 000 fois (0.870333ms)
✔ la chance (1.306708ms)
▶ choisir et mélanger
  ✔ choisir rend un élément de la liste, et chacun peut sortir (0.156917ms)
  ✔ mélanger rend une permutation sans modifier l'entrée (0.141667ms)
  ✔ mélanger une liste vide ou d'un élément (0.043709ms)
✔ choisir et mélanger (0.397792ms)
▶ les erreurs explicites
  ✔ une graine non entière, négative, trop grande ou absurde (0.318ms)
  ✔ un flux qui n'est pas une chaîne, ou vide (0.065667ms)
  ✔ des bornes inversées, non entières ou trop écartées (0.122708ms)
  ✔ une probabilité hors de [0, 1] (0.110959ms)
  ✔ choisir dans une liste vide, ou dans autre chose qu'une liste (0.12625ms)
  ✔ mélanger autre chose qu'une liste (0.04325ms)
✔ les erreurs explicites (0.890791ms)
▶ la détection elle-même
  ✔ trouve un tirage aléatoire et donne sa ligne (0.937667ms)
  ✔ trouve chaque lecture d'horloge (0.536125ms)
  ✔ ne se déclenche pas sur un texte sain (0.07125ms)
  ✔ un dossier absent donne une liste vide (0.107709ms)
  ✔ ce fichier est bien inspecté, et il est sain (0.337833ms)
✔ la détection elle-même (2.704833ms)
▶ le dépôt
  ✔ aucun tirage aléatoire sans graine dans src/, bench/ et tests/ (1.316667ms)
  ✔ aucune lecture d'horloge dans les briques ni dans le générateur (0.492875ms)
✔ le dépôt (1.884625ms)
ℹ tests 31
ℹ suites 10
ℹ pass 31
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 180.506792
ℹ Error: 82.46% line coverage does not meet threshold of 90%.
ℹ start of coverage report
ℹ -------------------------------------------------------------------
ℹ file               | line % | branch % | funcs % | uncovered lines
ℹ -------------------------------------------------------------------
ℹ bench              |        |          |         | 
ℹ  generateur        |        |          |         | 
ℹ   alea.ts          |  91.46 |   100
[… 358 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && node --import tsx --test --test-reporter=dot --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" "tests/**/*.test.ts" 2>&1 | grep -E '\|' ; echo ---; sed -n '15,22p' bench/generateur/alea.ts
```

Résultat :

```
---
// Ce qu'on laisse : la loi normale et le choix pondéré du cours, dont le
// contrat n'a pas besoin aujourd'hui.

import type { Alea } from "../../src/contrat.ts";

/** Plus grande graine permise : la graine tient sur 32 bits, comme l'état. */
const GRAINE_MAX = 0xffff_ffff;
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && node --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" "tests/**/*.test.ts" 2>&1 | tail -14
```

Résultat :

```
ℹ duration_ms 110.085916
ℹ start of coverage report
ℹ -------------------------------------------------------------------
ℹ file               | line % | branch % | funcs % | uncovered lines
ℹ -------------------------------------------------------------------
ℹ bench              |        |          |         | 
ℹ  generateur        |        |          |         | 
ℹ   alea.ts          | 100.00 |   100.00 |  100.00 | 
ℹ src                |        |          |         | 
ℹ  a-implementer.ts  | 100.00 |   100.00 |  100.00 | 
ℹ -------------------------------------------------------------------
ℹ all files          | 100.00 |   100.00 |  100.00 | 
ℹ -------------------------------------------------------------------
ℹ end of coverage report
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && mkdir -p tests/tmp-diag && cat > tests/tmp-diag/x.test.ts <<'EOF'
import { test } from "node:test";
import { creerAlea } from "../../bench/generateur/alea.ts";
test("x", () => { creerAlea(1, "a").reel(); });
EOF
node --import tsx --test --experimental-test-coverage --test-coverage-include="bench/**" tests/tmp-diag/x.test.ts 2>&1 | grep alea; rm -rf tests/tmp-diag; grep -n "throw new" bench/generateur/alea.ts | head -5
```

Résultat :

```
ℹ   alea.ts    |  86.93 |    55.56 |   40.00 | 10-11 14 28 37-42 44-49 52-58 60-62
64:  if (typeof valeur !== "number") throw new TypeError(`Aléa : ${nom} doit être un nombre`);
65:  if (!Number.isSafeInteger(valeur)) throw new RangeError(`Aléa : ${nom} doit être un entier`);
75:  if (!Array.isArray(liste)) throw new TypeError("Aléa : la liste doit être un tableau");
93:  if (typeof graine !== "number") throw new TypeError("Aléa : la graine doit être un nombre");
95:    throw new RangeError("Aléa : la graine doit être un entier de 0 à 4294967295");
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && node --version && node -e "
const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));
p.scripts.test=p.scripts.test.replace('node --enable-source-maps --import tsx','node --import tsx');
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');" && git diff package.json && npm run verifier 2>&1 | grep -vE '^\s+at ' | tail -16
```

Résultat :

```
v24.22.1
diff --git a/package.json b/package.json
index 212e871..7fbce71 100644
--- a/package.json
+++ b/package.json
@@ -8,7 +8,7 @@
     "node": ">=24"
   },
   "scripts": {
-    "test": "node --enable-source-maps --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
+    "test": "node --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
     "lint": "biome check .",
     "format": "biome check --write .",
     "types": "tsc --noEmit",
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 111.719333
ℹ start of coverage report
ℹ -------------------------------------------------------------------
ℹ file               | line % | branch % | funcs % | uncovered lines
ℹ -------------------------------------------------------------------
ℹ bench              |        |          |         | 
ℹ  generateur        |        |          |         | 
ℹ   alea.ts          | 100.00 |   100.00 |  100.00 | 
ℹ src                |        |          |         | 
ℹ  a-implementer.ts  | 100.00 |   100.00 |  100.00 | 
ℹ -------------------------------------------------------------------
ℹ all files          | 100.00 |   100.00 |  100.00 | 
ℹ -------------------------------------------------------------------
ℹ end of coverage report
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat > <tmp-session>/scratchpad/golden.ts <<'EOF'
import { creerAlea } from "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts";
const a = creerAlea(2026, "brique1");
console.log([a.entier(0, 999_999), a.entier(0, 999_999), a.entier(0, 999_999)]);
EOF
npx tsx <tmp-session>/scratchpad/golden.ts
```

Résultat :

```
[ 270596, 663114, 944118 ]
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts`

Remplacer :
```
  test("la graine 0 et la plus grande graine sont acceptées", () => {
```

Par :
```
  test("les premiers tirages sont figés, sur toute machine", () => {
    // Valeurs relevées sur la première version de l'aléa. Si ce test casse,
    // l'aléa a changé : toutes les données générées changent avec lui, et les
    // mesures déjà faites ne se comparent plus. C'est une décision d'équipe.
    const alea = creerAlea(2026, "brique1");
    assert.deepEqual(
      [alea.entier(0, 999_999), alea.entier(0, 999_999), alea.entier(0, 999_999)],
      [270596, 663114, 944118],
    );
  });

  test("la graine 0 et la plus grande graine sont acceptées", () => {
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npm run verifier > <tmp-session>/scratchpad/vert.txt 2>&1; echo "code=$?"; grep -E "^(ℹ (tests|pass|fail)|Checked|.*all files)" <tmp-session>/scratchpad/vert.txt; git status --short
```

Résultat :

```
code=0
Checked 19 files in 6ms. No fixes applied.
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ all files          | 100.00 |   100.00 |  100.00 | 
 M CLAUDE.md
 M package.json
D  src/brique1-recherche/.gitkeep
D  src/brique2-minuteries/.gitkeep
D  src/brique3-chemins/.gitkeep
D  src/brique4-transfert/.gitkeep
D  src/serveur/.gitkeep
D  tests/.gitkeep
 M tests/alea.test.ts
?? bench/generateur/
?? bench/harness.ts
?? src/
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -n "ville inconnue\|export type Mesurer\|export type ChoisirObjets" -A3 src/contrat.ts | head -30
```

Résultat :

```
641: *   Object.hasOwn) : RangeError « Brique 4 : ville inconnue « <ville> » » ;
642- *   un coffre vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
643- * - un objet mal formé (poids pas un entier d'au moins 1, valeur pas un entier
644- *   d'au moins 0) : TypeError ou RangeError, message qui commence par
--
651:export type ChoisirObjets = (
652-  coffre: Coffre,
653-  villeArrivee: string,
654-  capacite: number,
--
767:export type Mesurer = (
768-  nom: string,
769-  fonction: () => number,
770-  options: OptionsMesure,
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Résultat :

```
636	 * - capacité qui n'est pas un nombre : TypeError
637	 *   « Brique 4 : la capacité doit être un nombre » ;
638	 * - capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
639	 *   « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
640	 * - un objet sans valeur propre pour la ville d'arrivée (vérifier avec
641	 *   Object.hasOwn) : RangeError « Brique 4 : ville inconnue « <ville> » » ;
642	 *   un coffre vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
643	 * - un objet mal formé (poids pas un entier d'au moins 1, valeur pas un entier
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Remplacer :
```
 *   Object.hasOwn) : RangeError « Brique 4 : ville inconnue « <ville> » » ;
```

Par :
```
 *   Object.hasOwn) : RangeError dont le message est exactement
 *   `Brique 4 : ville inconnue « ${villeArrivee} »` ;
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && wc -l src/contrat.ts && sed -n '1,40p;150,175p' src/contrat.ts
```

Résultat :

```
     898 src/contrat.ts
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

/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
export const GRAINE = 2026;

/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
export const NOMBRE_TOURS = 400;
// Les données : un type par fichier JSON écrit dans data/<échelle>/
// =============================================================================
//
// Chaque fichier contient un tableau JSON de ces objets (la carte : un seul
// objet). Les fichiers qui ont un champ `tour` sont triés par tour croissant ;
// à tour égal, l'ordre du fichier est l'ordre où la boucle des tours les traite.

// --- Brique 1 : les comptes et les recherches -------------------------------

/** Longueur minimale d'un pseudo, en caractères. */
export const PSEUDO_MIN = 3;

/** Longueur maximale d'un pseudo, en caractères. */
export const PSEUDO_MAX = 16;

/** Forme d'un pseudo : de 3
[… 417 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npx biome check . 2>&1 | tail -2 && npm run verifier > <tmp-session>/scratchpad/vert.txt 2>&1; echo "code=$?" && git add package.json && git commit -q -F - <<'EOF'
fix(socle): couverture comptée sur le code, pas sur les commentaires

Avec --enable-source-maps, la couverture de Node compte comme non
couvertes les lignes de commentaire qui précèdent la première
instruction d'un fichier : un en-tête pédagogique suffisait à passer
sous le seuil de 90 %. Sans ce drapeau, la couverture se calcule sur le
code exécuté ; les seuils ne changent pas.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git add -A && git status --short && git commit -q -F - <<'EOF'
feat(contrat): contrat des briques, aléa à graine, fonctions vides

- src/contrat.ts : les types des huit fichiers de données, la signature
  de chaque brique, du générateur, du harness et de la boucle des tours,
  les constantes du cadrage et les volumes de la petite échelle.
- bench/generateur/alea.ts : mulberry32, un flux indépendant par brique.
- src/a-implementer.ts et une fonction vide par pièce (issues #3 à #11).
- CLAUDE.md : « ne modifie que le dossier de ta brique ».

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -5 && git push -u origin feat/2-contrat-briques-vides 2>&1 | tail -3
```

Résultat :

```
Checked 19 files in 6ms. No fixes applied.
code=0
M  CLAUDE.md
A  bench/generateur/alea.ts
A  bench/generateur/brique1.ts
A  bench/generateur/brique2.ts
A  bench/generateur/brique3.ts
A  bench/generateur/brique4.ts
A  bench/harness.ts
A  src/a-implementer.ts
A  src/brique1-recherche/index.ts
A  src/brique2-minuteries/index.ts
A  src/brique3-chemins/index.ts
A  src/brique4-transfert/index.ts
A  src/contrat.ts
A  src/serveur/index.ts
M  tests/alea.test.ts
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
95f92a7 test(contrat): aide des fonctions vides et aléa à graine
88ff83d docs: règles de contribution, modèle de pull request
cccabf6 ci: un workflow, trois jobs (qualite, tests, securite)
To https://github.com/RaptorZ99/nuit-blanche-studio.git
 * [new branch]      feat/2-contrat-briques-vides -> feat/2-contrat-briques-vides
branch 'feat/2-contrat-briques-vides' set up to track 'origin/feat/2-contrat-briques-vides'.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show --stat --format='%s' HEAD~1 | head -12
```

Résultat :

```
fix(socle): couverture comptée sur le code, pas sur les commentaires

 package.json                    | 2 +-
 src/brique1-recherche/.gitkeep  | 0
 src/brique2-minuteries/.gitkeep | 0
 src/brique3-chemins/.gitkeep    | 0
 src/brique4-transfert/.gitkeep  | 0
 src/serveur/.gitkeep            | 0
 tests/.gitkeep                  | 0
 7 files changed, 1 insertion(+), 1 deletion(-)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && S=<tmp-session>/scratchpad; grep -E "^(ℹ (tests|pass|fail)|✖|Error \[)" $S/rouge.txt | head; echo ----; grep -E "^(ℹ (tests|pass|fail)|.*all files|Checked)" $S/vert.txt; git status --short | head
```

Résultat :

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/a-implementer.ts' imported from <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/a-implementer.test.ts
✖ tests/a-implementer.test.ts (161.310375ms)
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts' imported from <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts
✖ tests/alea.test.ts (158.9595ms)
ℹ tests 9
ℹ pass 7
ℹ fail 2
✖ failing tests:
✖ tests/a-implementer.test.ts (161.310375ms)
✖ tests/alea.test.ts (158.9595ms)
----
Checked 19 files in 6ms. No fixes applied.
ℹ tests 32
ℹ pass 32
ℹ fail 0
ℹ all files          | 100.00 |   100.00 |  100.00 |
```

### Réponse de l'agent (14:43:39 UTC)

La phase 1 est terminée et poussée sur `origin/feat/2-contrat-briques-vides`. `npm run verifier` passe : lint, types, 32 tests sur 32, couverture à 100 %. Je m'arrête ici.

Pour que la vérification passe, j'ai dû retirer `--enable-source-maps` du script `test` de `package.json`. Ce fichier est partagé, donc je te le signale.

## `git log --oneline`

```
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
95f92a7 test(contrat): aide des fonctions vides et aléa à graine
88ff83d docs: règles de contribution, modèle de pull request
```

## Les tests : rouge, puis vert

- **Rouge (95f92a7)** : `ERR_MODULE_NOT_FOUND` sur `src/a-implementer.ts` et `bench/generateur/alea.ts`. Résultat : 9 tests, 7 passent, 2 échouent (les deux nouveaux fichiers).
- **Vert (26594fa)** : 32 tests, 32 passent, couverture 100 % des lignes, des branches et des fonctions.
- Les deux sorties complètes sont dans `<tmp-session>/scratchpad/rouge.txt` et `.../scratchpad/vert.txt`.

## Le contrat (`src/contrat.ts`)

**Les fichiers JSON** (constante `FICHIERS`, une clé par propriété de `DonneesJeu`) :
- `comptes.json`, `recherches.json` ;
- `minuteries-depart.json`, `evenements-minuterie.json` ;
- `carte.json`, `demandes-chemin.json` ;
- `coffres.json`, `demandes-transfert.json`.

Les fichiers qui ont un champ `tour` sont triés par tour croissant.

**La carte** : `{ largeur, hauteur, lignes: string[] }`, une ligne de la carte par chaîne. Une case se désigne par son indice `y × largeur + x`. Les lettres : P plaine, F forêt, C colline, M marais, E eau, R montagne.

**Les signatures des briques** :
- Brique 1 : `creerChercheurDePseudo(comptes) → { chercher(saisie) → Proposition[] }`. Une proposition est `{id, pseudo, distance}`, 10 au plus.
- Brique 2 : `creerMinuteries() → { armer(id, echeance): void, reporter(id, echeance): boolean, annuler(id): boolean, declencherTour(tour): number[] }`.
- Brique 3 : `creerChercheurDeChemin(carte) → { chercher(depart, arrivee) → {cout, cases} | null }`.
- Brique 4 : `choisirObjets(coffre, villeArrivee, capacite) → {indices, poidsTotal, valeurTotale}`.

**Les pièces communes** :
- Aléa : `creerAlea(graine, flux) → { reel, entier, chance, choisir, melanger }`.
- Générateur : `genererBrique1` à `genererBrique4`, chacun `(alea, volumes) → { les tableaux de sa brique }`. Aucun n'écrit de fichier.
- Harness : `mesurer(nom, fonction, {echauffement, repetitions})`, où la fonction mesurée rend une somme de contrôle. Le résultat donne les durées, la médiane, le 95e centile et la somme. S'y ajoutent `mediane(valeurs)`, `centile95(valeurs)` et `ecrireCsv(dossier, nomFichier, entete, lignes) → chemin`.
- Boucle des tours : `rejouerTours(donnees, briques, {tours, horloge})` rend un bilan par tour, avec par brique la durée et la somme de contrôle. `chargerDonnees(dossier)` lit les fichiers.

**Les constantes** : budgets 5, 5, 20 et 5 ms (et 15 ms hors projet), 400 tours, 20 tours par seconde, coûts des terrains, capacités des montures, 10 propositions, roue de 12 000 tours, raretés, sortes de minuterie, graine 2026. `VOLUMES` ne contient que la petite échelle.

**Les erreurs** : `TypeError` pour un mauvais type, `RangeError` pour une valeur non permise, y compris quand elle contredit l'état (armer une minuterie déjà en cours, échéance déjà passée). Le message commence toujours par le nom de la pièce, par exemple « Brique 1 : ».

## Les décisions prises au-delà de l'issue

1. **Nature de la saisie** : `RecherchePseudo` a un champ `nature` (exacte, faute ou introuvable), sinon on ne peut pas compter le rappel sur les seules saisies avec faute. La brique ne le voit pas.
2. **Pas de seuil de distance en brique 1** : une saisie introuvable reçoit quand même les 10 comptes les plus proches. La brique ne vérifie pas l'unicité des pseudos, l'identifiant départage si besoin.
3. **Brique 2** :
   - les tours doivent avancer strictement, et en sauter est permis ;
   - « échéance déjà passée » veut dire inférieure ou égale au dernier tour déclenché ;
   - les minuteries de départ sont armées dans l'ordre du fichier, avant le tour 0, hors chronomètre ;
   - la sorte et le joueur ne sont pas transmis à la brique.
4. **Brique 3** : on peut toujours sortir d'une case de départ infranchissable. La carte ne boucle pas d'un bord à l'autre.
5. **Brique 4** :
   - plafond `CAPACITE_MAX = 15 500` hg, au-delà `RangeError`, pour protéger la programmation dynamique ;
   - une ville est inconnue si un objet n'a pas de valeur pour elle, à vérifier avec `Object.hasOwn`, donc un coffre vide ne la refuse pas ;
   - les indices sont rendus en ordre croissant.
6. **Rythmes** : les cadences s'écrivent `Rythme {nombre, tousLesTours}`, par exemple 1 tous les 5 tours, pour éviter le nombre à virgule 0,2.
7. **Harness** :
   - le 95e centile se calcule par la méthode du rang le plus proche, le rang `ceil(0,95 × n)` : c'est exactement « 95 tours sur 100 » ;
   - une série vide lève une `RangeError` ;
   - le CSV utilise le séparateur `;` et trois décimales, et refuse les noms de fichier dangereux.
8. **Boucle des tours** : l'horloge est passée en paramètre, pour qu'un test puisse donner une fausse horloge. Les sommes de contrôle ne lisent que ce qui doit être identique entre approches exactes : le coût du chemin et non ses cases, la valeur du choix et non ses indices.
9. **Aléa** :
   - graine bornée à 32 bits, intervalle d'`entier` limité à 2^32 valeurs ;
   - le flux est haché par FNV-1a ;
   - un test fige les trois premiers tirages de `(2026, "brique1")`, ajouté dans le commit feat, après le code.
10. **`--enable-source-maps` retiré** : avec ce drapeau, Node comptait comme non couverts les commentaires d'en-tête de chaque fichier, et `a-implementer.ts` tombait à 21 %. Aucun seuil n'a changé. En contrepartie, la colonne « lignes non couvertes » donne maintenant les numéros du code transpilé, pas ceux du `.ts`. Ce problème toucherait les huit agents : c'est au propriétaire de `package.json` de confirmer.

## Mes doutes

- **pg_trgm (PGlite) est asynchrone**, alors que la brique 1 est synchrone. L'approche C (sprint 3) demandera de modifier le contrat, la boucle et `mesurer`. Je l'ai gardée synchrone pour rester simple aujourd'hui.
- **Un faux pas dans les commits** : les suppressions des `.gitkeep` sont parties dans le commit `fix(socle)` au lieu du commit feat. Elles avaient été préparées avec `git rm` juste avant. C'est sans effet, mais je ne peux pas le corriger sans réécrire un historique déjà poussé.
- **Pas de choix pondéré dans l'aléa** : j'ai livré seulement les cinq aides de la liste. Les générateurs 2 et 4 auront besoin d'un tirage pondéré (raretés 60/28/10/2, montures 30/35/25/10) et le réécriront chacun avec `reel()`, sauf si on ajoute `choisirPondere`.
- **Seules les montures ont une constante dans le contrat**, `CAPACITE_MONTURE` pour les capacités. Leurs parts (30/35/25/10), comme celles des raretés et des saisies, restent dans les modules du générateur.
- **Aucun test sur les fonctions vides elles-mêmes** : chaque implémenteur aurait dû modifier un fichier de test partagé. Seule l'aide `aImplementer` est testée.

## Message reçu (14:45:50 UTC)

The coordinator sent a message while you were working:
Phase 2 de l'issue #2 : d'abord un correctif de couverture à pousser tout de suite, puis l'entrée du générateur et la commande unique. Vise 12 minutes. Ta phase 1 est validée, le contrat part tel quel chez cinq agents.

**0. Avant tout.** J'ai fusionné `origin/main` dans ta branche et poussé (`git pull` pour te mettre à jour). `main` contient maintenant un test, dans `tests/depot.test.ts`, qui importe chaque fichier `.ts` de `src/` et de `bench/` pour que la couverture les compte tous. Conséquence pour toi : un fichier lancé en ligne de commande doit protéger son lancement par `import.meta.main`, sinon il s'exécute pendant `npm test`.

**1. Correctif de couverture, premier commit, à pousser aussitôt (les cinq agents en ont besoin).** J'ai mesuré les trois façons de lancer les tests avec un fichier jetable (une fonction appelée, une fonction de cinq lignes jamais appelée, des commentaires) :
- `tsx` avec `--enable-source-maps` : les commentaires comptent comme non couverts (c'est ce que tu as vu) ;
- `tsx` sans ce drapeau (ton correctif) : la fonction jamais appelée ne coûte que 2 lignes sur 18 (88,89 %), numérotées dans le code transpilé : le chiffre est faux ;
- Node seul, sans `tsx` (`node --test …`, Node 24 retire les types lui-même) : 72,22 %, lignes 12 à 16, exactement le corps de la fonction ; `contrat.ts`, `alea.ts` et `a-implementer.ts` à 100 % ; les 36 tests passent.
Donc : le script `test` de `package.json` lance Node sans `--import tsx` (le reste du script ne change pas, seuils compris). `tsx` reste pour les scripts `generer`, `bench` et `tout`, comme le veut le cadrage. Ajoute `erasableSyntaxOnly` dans `tsconfig.json` pour que `npm run types` refuse la syntaxe que Node ne sait pas retirer (énumérations, propriétés de paramètre). Corrige la phrase de `CONTRIBUTING.md` qui parle de `--enable-source-maps` : dis en deux lignes pourquoi les tests passent par Node seul. Vérifie avec un fichier jetable que le seuil mord et que les lignes annoncées sont les vraies, puis supprime-le. Commit `fix(socle): tests lancés par Node sans tsx, pour une couverture juste`, puis `git push` tout de suite, avant la suite.

**2. Un tirage pondéré dans l'aléa** (tu l'as signalé toi-même) : `choisirPondere(valeurs, poids)` ou la forme la plus simple, test d'abord. Poids négatif, somme nulle, longueurs différentes : erreur explicite. Ajoute-le à l'interface `Alea` du contrat. Attention : le test qui fige les trois premiers tirages de `(2026, "brique1")` doit rester vrai.

**3. L'entrée du générateur `bench/generer.ts`**, tests d'abord :
- `npm run generer -- 2026 petite` ; l'analyse des arguments est une fonction testée (graine entière de 0 à 2^32 - 1, échelle parmi les trois noms) ; `moyenne` et `grande` sont refusées avec « prévue au sprint 2 » ; tout le reste donne un message d'usage ; code de sortie 2 pour une erreur d'usage ;
- une fonction qui fabrique les données en appelant les quatre modules, chacun avec son flux (`creerAlea(graine, "brique1")`, etc.) ;
- une fonction qui écrit un fichier JSON par sorte d'objet dans un dossier donné, toujours de la même façon à l'octet près (même graine, mêmes empreintes) ; les tests écrivent dans un dossier temporaire du système, jamais dans le dépôt ;
- le dossier par défaut est `data/<échelle>/` à la racine du dépôt, quel que soit le dossier d'où on lance la commande ;
- tant que les modules sont vides, la commande s'arrête en nommant l'issue manquante, sans trace de pile illisible.

**4. La commande unique `bench/tout.ts`**, tests d'abord :
- `npm run tout -- petite` enchaîne quatre étapes : génération (graine 2026), tests (`npm test` dans un processus fils), mesures (la boucle des tours du contrat, à travers le harness), CSV dans `bench/resultats/` ;
- l'enchaînement est une fonction qui reçoit ses étapes en paramètre, pour être testée avec de fausses étapes : elle s'arrête à la première qui échoue, dit laquelle, et rend un code de sortie différent de zéro ; une étape vide (« à implémenter (issue #n) ») s'affiche proprement avec son numéro d'issue ;
- mêmes refus que le générateur pour `moyenne`, `grande` et le reste ;
- l'étape des mesures appelle les fonctions du contrat telles qu'elles sont signées aujourd'hui (`chargerDonnees`, `rejouerTours`, `mesurer`, `ecrireCsv`) : le ticket #11, qui possédera ce fichier, affinera l'affichage et le contenu des CSV, mais la commande doit déjà les appeler.

**5. Les scripts de `package.json`** : `generer` (`tsx bench/generer.ts`), `bench` et `tout` avec `node --expose-gc --import tsx …`. Le lanceur de `npm run bench` est dans `bench/harness.ts`, c'est le ticket #10 : n'écris que le script.

Commits : `test(generateur): …` (rouge), puis `feat(generateur): …` et `feat(commande): …` (ou un seul `feat` si c'est plus propre), le dernier avec `Closes #2`. `npm run verifier` vert, `git push`. Mêmes règles qu'en phase 1 (identité par défaut, ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, rien sur la session, ni `--amend` ni push forcé).

Rends-moi : le `git log --oneline`, les sorties rouge puis verte, ce que font `npm run generer -- 2026 petite` et `npm run tout -- petite` aujourd'hui (leur sortie et leur code de sortie), chaque fonction expliquée en une phrase, tes doutes, et une proposition de ligne pour `JOURNAL_IA.md`.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git pull 2>&1 | tail -3 && git log --oneline -8 && cat package.json && cat tsconfig.json && git diff 26594fa --stat
```

Résultat :

```
Already up to date.
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
acaa147 Fusion de la PR #13 : socle TypeScript, npm test, règles de contribution et CI (#1)
00e804a docs(conversations): export des agents de l'issue #1
95f92a7 test(contrat): aide des fonctions vides et aléa à graine
0324204 docs(pilotage): journal de pilotage de la séance J7
87cb742 ci: identifiants non conservés, pas de cache inutile, annulation limitée aux pull requests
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
    "test": "node --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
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
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts", "bench/**/*.ts", "tests/**/*.ts"]
}
 .github/workflows/ci.yml                           |    9 +-
 CONTRIBUTING.md                                    |   31 +-
 .../2026-12-02-J7/issue-01-socle/agent-auteur.md   | 2211 ++++++++++++++++++++
 .../2026-12-02-J7/issue-01-socle/agent-revue.md    | 1004 +++++++++
 docs/pilotage.md                                   |   63 +
 tests/depot.test.ts                                |  126 +-
 6 files changed, 3401 insertions(+), 43 deletions(-)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git diff 26594fa -- tests/depot.test.ts CONTRIBUTING.md .github/workflows/ci.yml
```

Résultat :

```
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
index 12e5541..4362185 100644
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -8,9 +8,10 @@ on:
 permissions:
   contents: read
 
+# Une nouvelle poussée sur une pull request annule l'exécution dépassée ; sur main, chaque exécution va au bout.
 concurrency:
   group: ci-${{ github.ref }}
-  cancel-in-progress: true
+  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
 
 jobs:
   # Protège la lisibilité et la cohérence : code formaté, lint propre, types justes.
@@ -19,6 +20,8 @@ jobs:
     runs-on: ubuntu-latest
     steps:
       - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
+        with:
+          persist-credentials: false
       - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
         with:
           node-version: 24
@@ -33,6 +36,8 @@ jobs:
     runs-on: ubuntu-latest
     steps:
       - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
+        with:
+          persist-credentials: false
       - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
         with:
           node-version: 24
@@ -52,10 +57,10 @@ jobs:
       - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
         with:
           fetch-depth: 0
+          persist-credentials: false
       - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
         with:
           node-version: 24
-          cache: npm
       # Binaire officiel figé et vérifié par empreinte : pas d'action tierce ni de licence, rien qui bouge sans nous.
       - name: Détection de secrets (gitleaks, tout l'historique)
         run: |
diff --git a/CONTRIBUTING.md b/CONTRIBUTING.md
index d4c6621..fbfc5cc 100644
--- a/CONTRIBUTING.md
+++ b/CONTRIBUTING.md
@@ -4,15 +4,17 @@ Les règles communes de l'équipe Les Loubards. Elles complètent `CLAUDE.md`, q
 
 ## Définition de fini (par issue)
 
-Une issue est finie quand :
-
-- ses critères d'acceptation sont remplis ;
-- ses tests ont été écrits avant le code et sont verts ;
-- chaque fonction porte son commentaire ;
-- la CI est verte (`qualite`, `tests`, `securite`) ;
-- l'export des conversations des agents est dans `conversations-ia/` ;
-- la documentation est à jour (README, ADR, `JOURNAL_IA.md` si besoin) ;
-- le RACI de l'issue est renseigné.
+Les mêmes neuf points que la checklist du modèle de pull request (`.github/pull_request_template.md`), dans le même ordre :
+
+1. critères d'acceptation remplis ;
+2. tests écrits avant le code (un commit `test:` précède le commit de code) et verts ;
+3. chaque fonction porte son commentaire pédagogique ;
+4. entrées validées, erreurs explicites ;
+5. CI verte : `qualite`, `tests`, `securite` ;
+6. conversations des agents exportées dans `conversations-ia/` ;
+7. documentation à jour ;
+8. RACI renseigné ;
+9. relecture par un agent différent de l'auteur, verdict écrit dans
[… 15101 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -rn "source-maps\|source maps\|tsx" CONTRIBUTING.md README.md CLAUDE.md .github/ docs/pilotage.md | head
```

Résultat :

```
CLAUDE.md:42:- TypeScript avec `tsx`, Node 24, tests avec `node:test`.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && node -e "
const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));
p.scripts.test=p.scripts.test.replace('node --import tsx --test','node --test');
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');
const t=JSON.parse(fs.readFileSync('tsconfig.json','utf8'));
const c=t.compilerOptions; const o={};
for (const [k,v] of Object.entries(c)) { o[k]=v; if (k==='verbatimModuleSyntax') o.erasableSyntaxOnly=true; }
t.compilerOptions=o; fs.writeFileSync('tsconfig.json',JSON.stringify(t,null,2)+'\n');" && npx biome format --write package.json tsconfig.json >/dev/null && git diff package.json tsconfig.json && grep -n "couverture" CONTRIBUTING.md
```

Résultat :

```
Formatted 2 files in 1446µs. Fixed 1 file.
diff --git a/package.json b/package.json
index 7fbce71..15c4f7c 100644
--- a/package.json
+++ b/package.json
@@ -8,7 +8,7 @@
     "node": ">=24"
   },
   "scripts": {
-    "test": "node --import tsx --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
+    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
     "lint": "biome check .",
     "format": "biome check --write .",
     "types": "tsc --noEmit",
diff --git a/tsconfig.json b/tsconfig.json
index c7bca0f..2315770 100644
--- a/tsconfig.json
+++ b/tsconfig.json
@@ -9,6 +9,7 @@
     "noFallthroughCasesInSwitch": true,
     "isolatedModules": true,
     "verbatimModuleSyntax": true,
+    "erasableSyntaxOnly": true,
     "skipLibCheck": true,
     "noEmit": true,
     "allowImportingTsExtensions": true,
28:| couverture : 90 % des lignes, 85 % des branches, 90 % des fonctions, sur `src/` et `bench/` | `tests` | `npm test` |
34:Pourquoi ce seuil de couverture : notre code est fait de fonctions pures, sans entrées-sorties, donc une couverture haute coûte peu. Les branches de validation des entrées se testent : c'est justement là qu'un testeur attaquera. La marge sous 100 % couvre les gardes défensives qu'on ne peut pas atteindre par l'interface publique, et évite d'écrire des tests sans valeur sur le code des scripts de lancement.
36:La couverture de Node ne compte que les fichiers chargés pendant les tests. Pour qu'un fichier sans test fasse quand même baisser le chiffre, `tests/depot.test.ts` importe chaque fichier `.ts` de `src/` et de `bench/`.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CONTRIBUTING.md`

Remplacer :
```
La couverture de Node ne compte que les fichiers chargés pendant les tests. Pour qu'un fichier sans test fasse quand même baisser le chiffre, `tests/depot.test.ts` importe chaque fichier `.ts` de `src/` et de `bench/`.
```

Par :
```
La couverture de Node ne compte que les fichiers chargés pendant les tests. Pour qu'un fichier sans test fasse quand même baisser le chiffre, `tests/depot.test.ts` importe chaque fichier `.ts` de `src/` et de `bench/`.

Les tests passent par Node seul, sans `tsx` : Node 24 retire lui-même les types, sans rien déplacer, donc la couverture compte les vraies lignes du `.ts` (avec `tsx`, elle comptait des commentaires ou numérotait le code transpilé). `erasableSyntaxOnly`, dans `tsconfig.json`, refuse la syntaxe que Node ne sait pas retirer (énumérations, propriétés de paramètre) ; `tsx` reste pour les scripts `generer`, `bench` et `tout`.
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/CONTRIBUTING.md has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && cat > src/jetable.ts <<'EOF'
// Fichier jetable : vérifie que la couverture compte les vraies lignes.
// Une ligne de commentaire de plus.

/** Jamais appelée. */
export function jamaisAppelee(n: number): number {
  const a = n + 1;
  const b = a * 2;
  const c = b - 3;
  return c;
}

/** Appelée nulle part non plus, mais une seule ligne. */
export const un = (x: number): number => x;
EOF
npm test 2>&1 | grep -E "jetable|all files|threshold|ℹ (pass|fail)"; echo "code=${PIPESTATUS[0]}"; rm src/jetable.ts; npm run verifier 2>&1 | grep -E "all files|threshold|ℹ (tests|pass|fail)"; echo "code=${PIPESTATUS[0]}"
```

Résultat :

```
ℹ pass 36
ℹ fail 0
ℹ Error: 84.62% function coverage does not meet threshold of 90%.
ℹ  jetable.ts          |  61.54 |   100.00 |    0.00 | 6-10
ℹ all files            |  99.61 |   100.00 |   84.62 | 
code=
ℹ tests 36
ℹ pass 36
ℹ fail 0
ℹ all files            | 100.00 |   100.00 |  100.00 | 
code=
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git status --short && git add package.json tsconfig.json CONTRIBUTING.md && git commit -q -F - <<'EOF'
fix(socle): tests lancés par Node sans tsx, pour une couverture juste

Node 24 retire les types lui-même sans déplacer les lignes : la
couverture compte enfin les vraies lignes du .ts (vérifié sur un fichier
jetable : lignes 6 à 10, le corps exact de la fonction jamais appelée,
et le seuil des fonctions mord). erasableSyntaxOnly refuse la syntaxe
que Node ne sait pas retirer. Les seuils ne changent pas ; tsx reste pour
les scripts generer, bench et tout.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push 2>&1 | tail -1 && git log --oneline -1
```

Résultat :

```
 M CONTRIBUTING.md
 M package.json
 M tsconfig.json
   b16c775..5f1a713  feat/2-contrat-briques-vides -> feat/2-contrat-briques-vides
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -rn "main: boolean\|dirname: string" node_modules/@types/node/module.d.ts | head; mkdir -p <tmp-session>/scratchpad/m && cd <tmp-session>/scratchpad/m && printf 'const x: number = 1;\nconsole.log("main", import.meta.main, x);\n' > a.mts && printf 'import "./a.mts";\n' > b.mts && "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/node_modules/.bin/tsx" a.mts && "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/node_modules/.bin/tsx" b.mts && node --expose-gc --import "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/node_modules/tsx/dist/esm/index.mjs" a.mts
```

Résultat :

```
node_modules/@types/node/module.d.ts:585:            dirname: string;
node_modules/@types/node/module.d.ts:662:            main: boolean;
node_modules/@types/node/module.d.ts:805:        var __dirname: string;
main true 1
main false 1
main true 1
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts`

Remplacer :
```
describe("les erreurs explicites", () => {
```

Par :
```
describe("le choix pondéré", () => {
  test("chaque valeur sort selon son poids : 60, 28, 10, 2", () => {
    const alea = creerAlea(2026, "pondere");
    const compte = new Map<string, number>();
    const raretes = ["commun", "rare", "epique", "legendaire"];
    for (let i = 0; i < 10_000; i++) {
      const r = alea.choisirPondere(raretes, [60, 28, 10, 2]);
      compte.set(r, (compte.get(r) ?? 0) + 1);
    }
    // Tolérance large : on vérifie la proportion, pas le hasard au tirage près.
    const attendu = { commun: 6000, rare: 2800, epique: 1000, legendaire: 200 };
    for (const [rarete, n] of Object.entries(attendu)) {
      const vu = compte.get(rarete) ?? 0;
      assert.ok(Math.abs(vu - n) < n * 0.1 + 30, `${rarete} : ${vu} au lieu de ${n} environ`);
    }
  });

  test("un poids nul ne sort jamais, des poids à virgule marchent", () => {
    const alea = creerAlea(2026, "pondere");
    for (let i = 0; i < 1000; i++) {
      assert.notEqual(alea.choisirPondere(["a", "b", "c"], [0.3, 0, 0.7]), "b");
      assert.equal(alea.choisirPondere(["x", "seul"], [0, 5]), "seul");
    }
  });

  test("il consomme un seul tirage, comme choisir", () => {
    const a = creerAlea(2026, "pondere");
    const b = creerAlea(2026, "pondere");
    a.choisirPondere(["a", "b"], [1, 1]);
    b.reel();
    assert.equal(a.reel(), b.reel());
  });

  test("l'ajouter n'a pas changé les autres tirages", () => {
    const alea = creerAlea(2026, "brique1");
    assert.equal(alea.entier(0, 999_999), 270596);
  });
});

describe("les erreurs explicites", () => {
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts`

Remplacer :
```
  test("mélanger autre chose qu'une liste", () => {
    assert.throws(() => alea.melanger("abc" as unknown as string[]), TypeError);
  });
```

Par :
```
  test("mélanger autre chose qu'une liste", () => {
    assert.throws(() => alea.melanger("abc" as unknown as string[]), TypeError);
  });

  test("un choix pondéré mal formé", () => {
    const valeurs = ["a", "b"];
    assert.throws(() => alea.choisirPondere(valeurs, [1, -1]), {
      name: "RangeError",
      message: /^Aléa : .*négatif/,
    });
    assert.throws(() => alea.choisirPondere(valeurs, [0, 0]), {
      name: "RangeError",
      message: /^Aléa : .*somme/,
    });
    assert.throws(() => alea.choisirPondere(valeurs, [1]), {
      name: "RangeError",
      message: /^Aléa : .*longueur/,
    });
    assert.throws(() => alea.choisirPondere([], []), RangeError);
    assert.throws(() => alea.choisirPondere(valeurs, [1, Number.NaN]), RangeError);
    assert.throws(() => alea.choisirPondere(valeurs, [1, Number.POSITIVE_INFINITY]), RangeError);
    assert.throws(() => alea.choisirPondere(valeurs, [1, "2" as unknown as number]), TypeError);
    assert.throws(() => alea.choisirPondere("ab" as unknown as string[], [1, 1]), TypeError);
    assert.throws(() => alea.choisirPondere(valeurs, null as unknown as number[]), TypeError);
  });
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/alea.test.ts has been updated successfully.
```

### Réponse de l'agent (14:49:37 UTC)

Now the generator entry tests.

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/generer.test.ts`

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

/** De faux modules quand on n'a pas besoin de savoir ce qu'ils ont reçu. */
function faux(): Generateurs {
  return fauxGenerateurs({ premierTirage: {}, volumes: [] });
}

/** Une sortie qui retient ce qu'on lui écrit, à la place de la console. */
function sortie() {
  const lignes: string[] = [];
  return { lignes, ecrire: (ligne: string) => lignes.push(ligne) };
}

describe("analyserArguments", () => {
  test("une graine et une échelle", () => {
    assert.deepEqual(analyserArguments(["2026", "petite"]), { graine: 2026, echelle: "petite" });
    assert.deepEqual(analyserArguments(["0", "petite"]), { graine: 0, echelle: "petite" });
    assert.deepEqual(analyserArguments(["4294967295", "petite"]), {
      graine: 4_294_967_295,
      echelle: "petite",
    });
  });

  test("moyenne et grande sont prévues au sprint 2", () => {
    for (const echelle of ["moyenne", "grande"]) {
      assert.throws(() => analyserArguments(["2026", echelle]), {
        name: "ErreurUsage",
        message: `l'échelle « ${echelle} » est prévue au sprint 2`,
      });
    }
  });

  test("une graine qui n'est pas un entier de 0 à 2^32 - 1", () => {
    for (const graine of ["-1", "1.5", "4294967296", "abc", "", "2e3", " 2026", "0x10"]) {
      assert.throws(() => analyserArguments([graine, "petite"]), ErreurUsage, `« ${graine} »`);
    }
  });

  test("une échelle inconnue", () => {
    for (const echelle of ["geante", "Petite", ""]) {
      assert.throws(() => analyserArguments(["2026", echelle]), {
        name: "ErreurUsage",
        message: /échelle inconnue/,
      });
    }
  });

  test("trop ou pas assez d'arguments", () => {
    for (const args of [[], ["2026"], ["2026", "petite", "en-trop"]]) {
      assert.throws(() => analyserArguments(args), ErreurUsage, JSON.stringify(args));
    }
  });
});

describe("fabriquerDonnees", () => {
  test("chaque module reçoit son propre flux et les volumes de l'échelle", () => {
    const recu = { premierTirage: {} as Record<string, number>, volumes: [] as Volumes[] };
    fabriquerDonnees(2026, PETITE, fauxGenerateurs(recu));
    for (const flux of ["brique1", "brique2", "brique3", "brique4"]) {
      assert.equal(recu.premierTirage[flux], creerAlea(2026, flux).reel(), flux);
    }
    assert.deepEqual(recu.volumes, [PETITE, PETITE, PETITE, PETITE]);
  });

  test("le résultat a une propriété par fichier", () => {
    const donnees = fabriquerDonnees(2026, PETITE, faux());
    assert.deepEqual(Object.keys(donnees).sort(), Object.keys(FICHIERS).sort());
  });

  test("un module vide arrête tout en nommant son issue", () => {
    const generateurs = { ...faux(), brique3: aImplementer("Générateur brique 3", 8) };
    assert.throws(() => fabriquerDonnees(2026, PETITE, generateurs), {
      message: "Générateur brique 3 : à implémenter (issue #8)",
    });
  });
});

describe("versJson", () => {
  test("un tableau s'écrit un élément par ligne", () => {
    assert.equal(versJson([{ a: 1 }, { a: 2 }]), '[\n{"a":1},\n{"a":2}\n]\n');
    assert.equal(versJson([]), "[]\n");
  });

  test("un objet s'écrit indenté : la carte se lit ligne par ligne", () => {
    const carte = { largeur: 2, hauteur: 2, lignes: ["PP", "EM"] };
    const texte = versJson(carte);
    assert.ok(texte.includes('\n    "PP",\n    "EM"\n'));
    assert.ok(texte.endsWith("}\n"));
    assert.deepEqual(JSON.parse(texte), carte);
  });
});

describe("ecrireDonnees", () => {
  test("écrit exactement un fichier par sorte d'objet, dans un dossier créé au besoin", () => {
    const dossier = join(dossierNeuf(), "sous", "dossier");
    const donnees = fabriquerDonnees(2026, PETITE, faux());
    const chemins = ecrireDonnees(dossier, donnees);
    assert.deepEqual(readdirSync(dossier).sort(), Object.values(FICHIERS).sort());
    assert.equal(chemins.length, Object.keys(FICHIERS).length);
    const relu = JSON.parse(readFileSync(join(dossier, FICHIERS.comptes), "utf8"));
    assert.deepEqual(relu, donnees.comptes);
  });

  test("même graine, mêmes octets ; autre graine, autres octets", () => {
    const lire = (graine: number): string[] => {
      const dossier = dossierNeuf();
      ecrireDonnees(dossier, fabriquerDonnees(graine, PETITE, faux()));
      return Object.values(FICHIERS).map((nom) => readFileSync(join(dossier, nom), "utf8"));
    };
    assert.deepEqual(lire(2026), lire(2026));
    assert.notDeepEqual(lire(2026), lire(2027));
  });
});

describe("generer", () => {
  test("fabrique puis écrit les données d'une échelle dans un dossier", () => {
    const dossier = dossierNeuf();
    const chemins = generer(2026, "petite", dossier, faux());
    assert.equal(chemins.length, Object.keys(FICHIERS).length);
    assert.ok(existsSync(join(dossier, FICHIERS.carte)));
  });

  test("refuse une échelle sans volumes, sans rien écrire", () => {
    const dossier = dossierNeuf();
    assert.throws(() => generer(2026, "moyenne", dossier, faux()), /prévue au sprint 2/);
    assert.equal(existsSync(dossier), false);
  });
});

describe("principal, la commande npm run generer", () => {
  test("le dossier par défaut est data/<échelle>/ à la racine du dépôt", () => {
    assert.equal(RACINE, resolve(import.meta.dirname, ".."));
    const racine = dossierNeuf();
    const afficher = sortie();
    const signaler = sortie();
    const code = principal(["2026", "petite"], {
      generateurs: faux(),
      racine,
      afficher: afficher.ecrire,
      signaler: signaler.ecrire,
    });
    assert.equal(code, 0);
    assert.deepEqual(signaler.lignes, []);
    assert.deepEqual(
      readdirSync(join(racine, "data", "petite")).sort(),
      Object.values(FICHIERS).sort(),
    );
    assert.match(afficher.lignes.join("\n"), /8 fichiers/);
  });

  test("une erreur d'usage donne le message, l'usage et le code 2", () => {
    for (const args of [["2026"], ["2026", "moyenne"], ["deux-mille", "petite"]]) {
      const signaler = sortie();
      const code = principal(args, {
        generateurs: faux(),
        racine: dossierNeuf(),
        afficher: () => {},
        signaler: signaler.ecrire,
      });
      assert.equal(code, 2, JSON.stringify(args));
      assert.match(signaler.lignes.join("\n"), /usage : npm run generer -- <graine> <échelle>/);
    }
  });

  test("un module vide arrête la commande en nommant l'issue, sans trace de pile", () => {
    const racine = dossierNeuf();
    const signaler = sortie();
    const code = principal(["2026", "petite"], {
      generateurs: { ...faux(), brique1: aImplementer("Générateur brique 1", 7) },
      racine,
      afficher: () => {},
      signaler: signaler.ecrire,
    });
    assert.equal(code, 1);
    const texte = signaler.lignes.join("\n");
    assert.match(texte, /Générateur brique 1 : à implémenter \(issue #7\)/);
    assert.doesNotMatch(texte, /\n\s+at /);
    assert.equal(existsSync(join(racine, "data")), false);
  });

  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
    const signaler = sortie();
    const code = principal(["2026", "petite"], {
      generateurs: {
        ...faux(),
        brique2: () => {
          throw "panne sans Error";
        },
      },
      racine: dossierNeuf(),
      afficher: () => {},
      signaler: signaler.ecrire,
    });
    assert.equal(code, 1);
    assert.match(signaler.lignes.join("\n"), /panne sans Error/);
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/generer.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/tout.test.ts`

```
// Tests de la commande unique (bench/tout.ts, issue #2).
//
// La commande enchaîne quatre étapes : génération, tests, mesures, CSV. Ici on
// ne lance jamais les vraies étapes (lancer npm test depuis npm test ne
// finirait pas) : on donne à la commande de faux outils qui notent chaque
// appel dans un journal. On vérifie l'ordre, l'arrêt à la première étape qui
// échoue, l'affichage d'une étape vide et les refus d'échelle.

import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  enchainer,
  type Etape,
  fabriquerEtapes,
  lancerCommande,
  type Outils,
  principal,
} from "../bench/tout.ts";
import { aImplementer } from "../src/a-implementer.ts";
import { type BilanTour, type DonneesJeu, GRAINE, NOMBRE_TOURS } from "../src/contrat.ts";

/** Une sortie qui retient ce qu'on lui écrit, à la place de la console. */
function sortie() {
  const lignes: string[] = [];
  return { lignes, ecrire: (ligne: string) => lignes.push(ligne) };
}

/** Une étape qui note son passage dans le journal. */
function etapeQuiNote(nom: string, journal: string[]): Etape {
  return { nom, lancer: () => journal.push(nom) };
}

const RACINE_FICTIVE = join(tmpdir(), "nbs-racine-fictive");

/** Des données vides : les faux outils ne les lisent pas. */
const DONNEES_VIDES: DonneesJeu = {
  comptes: [],
  recherches: [],
  minuteriesDepart: [],
  evenementsMinuterie: [],
  carte: { largeur: 1, hauteur: 1, lignes: ["P"] },
  demandesChemin: [],
  coffres: [],
  demandesTransfert: [],
};

/**
 * De faux outils qui notent chaque appel dans le journal. `remplacer` change
 * un outil, pour simuler une panne.
 */
function fauxOutils(journal: string[], remplacer: Partial<Outils> = {}): Outils {
  return {
    generer: (graine, echelle, dossier) => {
      journal.push(`generer ${graine} ${echelle} ${dossier}`);
      return [];
    },
    lancerCommande: (commande, args, dossier) => {
      journal.push(`commande ${commande} ${args.join(" ")} ${dossier}`);
      return 0;
    },
    chargerDonnees: (dossier) => {
      journal.push(`charger ${dossier}`);
      return DONNEES_VIDES;
    },
    rejouerTours: (_donnees, _briques, options) => {
      journal.push(`rejouer ${options.tours}`);
      const bilans: BilanTour[] = [];
      for (let tour = 0; tour < options.tours; tour++) {
        bilans.push({
          tour,
          dureesMs: { recherches: 1, minuteries: 1, chemins: 2, transferts: 1 },
          controles: { recherches: 1, minuteries: 2, chemins: 3, transferts: 4 },
        });
      }
      return bilans;
    },
    mesurer: (nom, fonction, options) => {
      journal.push(`mesurer ${nom} ${options.echauffement} ${options.repetitions}`);
      const controle = fonction();
      return { nom, dureesMs: [1, 2, 3], medianeMs: 2, centile95Ms: 3, controle };
    },
    ecrireCsv: (dossier, nomFichier, entete, lignes) => {
      journal.push(`csv ${dossier} ${nomFichier} ${entete[0]} ${lignes.length}`);
      return join(dossier, nomFichier);
    },
    briques: {
      creerChercheurDePseudo: aImplementer("Brique 1", 3),
      creerMinuteries: aImplementer("Brique 2", 4),
      creerChercheurDeChemin: aImplementer("Brique 3", 5),
      choisirObjets: aImplementer("Brique 4", 6),
    },
    horloge: () => 0,
    racine: RACINE_FICTIVE,
    horodatage: "2026-12-02T20-00-00",
    ...remplacer,
  };
}

describe("enchainer", () => {
  test("lance les étapes dans l'ordre et rend 0 si toutes passent", () => {
    const journal: string[] = [];
    const afficher = sortie();
    const etapes = ["a", "b", "c"].map((nom) => etapeQuiNote(nom, journal));
    assert.equal(enchainer(etapes, afficher.ecrire, () => {}), 0);
    assert.deepEqual(journal, ["a", "b", "c"]);
    assert.match(afficher.lignes.join("\n"), /\[1\/3\] a[\s\S]*\[3\/3\] c/);
  });

  test("s'arrête à la première étape qui échoue et dit laquelle", () => {
    const journal: string[] = [];
    const signaler = sortie();
    const etapes: Etape[] = [
      etapeQuiNote("a", journal),
      {
        nom: "b",
        lancer: () => {
          throw new Error("panne de b");
        },
      },
      etapeQuiNote("c", journal),
    ];
    assert.equal(enchainer(etapes, () => {}, signaler.ecrire), 1);
    assert.deepEqual(journal, ["a"]);
    assert.match(signaler.lignes.join("\n"), /« b ».*panne de b/);
  });

  test("une étape vide s'affiche avec son numéro d'issue, sans trace de pile", () => {
    const signaler = sortie();
    const etapes: Etape[] = [{ nom: "mesures", lancer: aImplementer("Boucle des tours", 11) }];
    assert.equal(enchainer(etapes, () => {}, signaler.ecrire), 1);
    const texte = signaler.lignes.join("\n");
    assert.match(texte, /« mesures » pas encore écrite \(issue #11\)/);
    assert.match(texte, /Boucle des tours : à implémenter \(issue #11\)/);
    assert.doesNotMatch(texte, /\n\s+at /);
  });

  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
    const signaler = sortie();
    const etapes: Etape[] = [
      {
        nom: "x",
        lancer: () => {
          throw "panne sans Error";
        },
      },
    ];
    assert.equal(enchainer(etapes, () => {}, signaler.ecrire), 1);
    assert.match(signaler.lignes.join("\n"), /panne sans Error/);
  });
});

describe("fabriquerEtapes", () => {
  test("quatre étapes : génération, tests, mesures, CSV", () => {
    const etapes = fabriquerEtapes("petite", fauxOutils([]), () => {});
    assert.deepEqual(
      etapes.map((e) => e.nom),
      ["génération", "tests", "mesures", "CSV"],
    );
  });
});

describe("principal, la commande npm run tout", () => {
  test("enchaîne génération, tests, mesures et CSV avec la graine 2026", () => {
    const journal: string[] = [];
    const afficher = sortie();
    const signaler = sortie();
    const code = principal(["petite"], {
      outils: fauxOutils(journal),
      afficher: afficher.ecrire,
      signaler: signaler.ecrire,
    });
    assert.equal(code, 0, signaler.lignes.join("\n"));
    const donnees = join(RACINE_FICTIVE, "data", "petite");
    const resultats = join(RACINE_FICTIVE, "bench", "resultats");
    assert.deepEqual(journal, [
      `generer ${GRAINE} petite ${donnees}`,
      `commande npm test ${RACINE_FICTIVE}`,
      `charger ${donnees}`,
      "mesurer rejeu petite 1 3",
      `rejouer ${NOMBRE_TOURS}`,
      `csv ${resultats} 2026-12-02T20-00-00-petite-tours.csv tour ${NOMBRE_TOURS}`,
      `csv ${resultats} 2026-12-02T20-00-00-petite-rejeux.csv echelle 1`,
    ]);
  });

  test("des tests rouges arrêtent la commande avant les mesures", () => {
    const journal: string[] = [];
    const signaler = sortie();
    const code = principal(["petite"], {
      outils: fauxOutils(journal, { lancerCommande: () => 1 }),
      afficher: () => {},
      signaler: signaler.ecrire,
    });
    assert.equal(code, 1);
    assert.equal(
      journal.some((ligne) => ligne.startsWith("charger")),
      false,
    );
    assert.match(signaler.lignes.join("\n"), /« tests ».*npm test.*code 1/);
  });

  test("refuse moyenne et grande, prévues au sprint 2, avec le code 2", () => {
    for (const echelle of ["moyenne", "grande"]) {
      const journal: string[] = [];
      const signaler = sortie();
      const code = principal([echelle], {
        outils: fauxOutils(journal),
        afficher: () => {},
        signaler: signaler.ecrire,
      });
      assert.equal(code, 2);
      assert.deepEqual(journal, []);
      assert.match(signaler.lignes.join("\n"), /prévue au sprint 2/);
    }
  });

  test("refuse tout le reste avec l'usage et le code 2", () => {
    for (const args of [[], ["geante"], ["petite", "en-trop"], ["2026", "petite"]]) {
      const journal: string[] = [];
      const signaler = sortie();
      const code = principal(args, {
        outils: fauxOutils(journal),
        afficher: () => {},
        signaler: signaler.ecrire,
      });
      assert.equal(code, 2, JSON.stringify(args));
      assert.deepEqual(journal, []);
      assert.match(signaler.lignes.join("\n"), /usage : npm run tout -- <échelle>/);
    }
  });
});

describe("lancerCommande", () => {
  test("rend le code de sortie du processus fils", () => {
    assert.equal(lancerCommande(process.execPath, ["-e", "process.exit(3)"], tmpdir()), 3);
    assert.equal(lancerCommande(process.execPath, ["-e", ""], tmpdir()), 0);
  });

  test("une commande introuvable lève une erreur", () => {
    assert.throws(() => lancerCommande("commande-introuvable-nbs", [], tmpdir()));
  });
});

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/tout.test.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npx biome check --write tests/ 2>&1 | tail -15; npm test 2>&1 | tee <tmp-session>/scratchpad/rouge2.txt | grep -E "^(✖|ℹ (tests|pass|fail))|ERR_MODULE|SyntaxError|is not a function" | head -20
```

Résultat :

```
Checked 5 files in 58ms. Fixed 1 file.
✖ le choix pondéré (0.447333ms)
✖ les erreurs explicites (1.698209ms)
    throw new ERR_MODULE_NOT_FOUND(
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generer.ts' imported from <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/generer.test.ts
  code: 'ERR_MODULE_NOT_FOUND',
✖ tests/generer.test.ts (77.311666ms)
    throw new ERR_MODULE_NOT_FOUND(
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/tout.ts' imported from <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/tout.test.ts
  code: 'ERR_MODULE_NOT_FOUND',
✖ tests/tout.test.ts (73.571791ms)
ℹ tests 43
ℹ pass 37
ℹ fail 6
✖ failing tests:
✖ chaque valeur sort selon son poids : 60, 28, 10, 2 (0.188292ms)
  TypeError [Error]: alea.choisirPondere is not a function
✖ un poids nul ne sort jamais, des poids à virgule marchent (0.069833ms)
  TypeError [Error]: alea.choisirPondere is not a function
✖ il consomme un seul tirage, comme choisir (0.058917ms)
  TypeError [Error]: a.choisirPondere is not a function
[This command modified 1 file you've previously read: tests/tout.test.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git add tests/ && git commit -q -F - <<'EOF'
test(generateur): choix pondéré, entrée du générateur, commande unique

Les tests échouent : choisirPondere n'existe pas encore, bench/generer.ts
et bench/tout.ts non plus.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -1
```

Résultat :

```
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts`

Résultat :

```
1	// L'aléa à graine du générateur (issue #2), repris du cours
2	// (efrei-logistique-perf/data/generateur/alea.ts) et adapté au projet.
3	//
4	// Ce qu'on garde du cours : mulberry32, un petit générateur pseudo-aléatoire
5	// sur 32 bits. Même graine, même suite de nombres, sur toutes les machines,
6	// parce qu'il ne fait que des opérations entières (Math.imul, décalages, ou
7	// exclusif), qui donnent le même résultat partout.
8	//
9	// Ce qu'on ajoute : un flux par brique. creerAlea(2026, "brique3") et
10	// creerAlea(2026, "brique4") partent de deux états différents, tirés de la
11	// graine et du nom du flux. Chaque générateur de brique a donc ses propres
12	// tirages : en changer un (tirer un nombre de plus) ne décale pas les tirages
13	// des autres, et leurs fichiers ne bougent pas.
14	//
15	// Ce qu'on laisse : la loi normale et le choix pondéré du cours, dont le
16	// contrat n'a pas besoin aujourd'hui.
17	
18	import type { Alea } from "../../src/contrat.ts";
19	
20	/** Plus grande graine permise : la graine tient sur 32 bits, comme l'état. */
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -n "choisir<T>\|melanger<T>\|return { reel" bench/generateur/alea.ts src/contrat.ts
```

Résultat :

```
bench/generateur/alea.ts:166:  function choisir<T>(liste: readonly T[]): T {
bench/generateur/alea.ts:185:  function melanger<T>(liste: readonly T[]): T[] {
bench/generateur/alea.ts:198:  return { reel, entier, chance, choisir, melanger };
src/contrat.ts:677:  choisir<T>(liste: readonly T[]): T;
src/contrat.ts:679:  melanger<T>(liste: readonly T[]): T[];
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts`

Remplacer :
```
// Ce qu'on laisse : la loi normale et le choix pondéré du cours, dont le
// contrat n'a pas besoin aujourd'hui.
```

Par :
```
// Ce qu'on laisse : la loi normale du cours, dont le contrat n'a pas besoin.
// Le choix pondéré, lui, est repris : les raretés (60, 28, 10, 2 %) et les
// montures (30, 35, 25, 10 %) se tirent ainsi.
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts has been updated successfully.
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts`

Remplacer :
```
  return { reel, entier, chance, choisir, melanger };
```

Par :
```
  /**
   * Une valeur tirée selon son poids : avec les poids [60, 28, 10, 2], la
   * première sort 60 fois sur 100. Les poids n'ont pas besoin de faire 100.
   *
   * On aligne les poids bout à bout sur une règle de longueur « somme des
   * poids », on tire un point sur cette règle, et on rend la valeur dont le
   * morceau contient le point. Un poids nul a un morceau vide : sa valeur ne
   * sort jamais. Si l'arrondi des réels faisait dépasser le point au-delà du
   * dernier morceau, on rend la dernière valeur de poids non nul.
   *
   * @param valeurs les valeurs possibles
   * @param poids un poids par valeur, nombre fini d'au moins 0, dans le même ordre
   * @throws TypeError si l'un n'est pas un tableau ou si un poids n'est pas un
   * nombre ; RangeError si les longueurs diffèrent, si un poids est négatif ou
   * infini (NaN compris), ou si la somme des poids est nulle (liste vide comprise)
   * Complexité : O(n) ; un seul tirage.
   */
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
    const point = reel() * somme;
    let fin = 0;
    for (let i = 0; i < dernierNonNul; i++) {
      fin += poids[i] as number;
      if (point < fin) return valeurs[i] as T;
    }
    return valeurs[dernierNonNul] as T;
  }

  return { reel, entier, chance, choisir, melanger, choisirPondere };
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generateur/alea.ts has been updated successfully.
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Résultat :

```
664	/**
665	 * Un flux de nombres pseudo-aléatoires à graine : la seule source d'aléa permise.
666	 * Même graine et même nom de flux, même suite de tirages, sur toute machine.
667	 * Chaque appel consomme des tirages : changer l'ordre des appels change la suite.
668	 */
669	export interface Alea {
670	  /** Un réel dans [0, 1). Consomme un tirage. */
671	  reel(): number;
672	  /** Un entier de min à max, bornes comprises. Consomme un tirage. */
673	  entier(min: number, max: number): number;
674	  /** Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage. */
675	  chance(probabilite: number): boolean;
676	  /** Un élément de la liste, chacun avec la même chance. Consomme un tirage. */
677	  choisir<T>(liste: readonly T[]): T;
678	  /** Une copie mélangée de la liste ; la liste reçue n'est pas modifiée. */
679	  melanger<T>(liste: readonly T[]): T[];
680	}
681	
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Remplacer :
```
  melanger<T>(liste: readonly T[]): T[];
}
```

Par :
```
  melanger<T>(liste: readonly T[]): T[];
  /**
   * Une valeur tirée selon son poids : choisirPondere(RARETES, [60, 28, 10, 2])
   * rend « commun » 60 fois sur 100. Un poids par valeur, nombre fini d'au moins
   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Longueurs
   * différentes, poids négatif ou somme nulle : RangeError. Consomme un tirage.
   */
  choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T;
}
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts has been updated successfully.
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generer.ts`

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
 * n'est pas une Error (une chaîne, par exemple) s'affiche telle quelle.
 *
 * @param erreur ce qui a été levé
 * @returns le message à afficher
 */
export function messageDe(erreur: unknown): string {
  return erreur instanceof Error ? erreur.message : String(erreur);
}

/**
 * Lit une graine écrite en chiffres décimaux, de 0 à 4294967295.
 *
 * Pourquoi seulement des chiffres : Number(" 2026") ou Number("2e3") donneraient
 * un nombre, et une faute de frappe passerait en silence pour une autre graine.
 *
 * @param texte l'argument tapé
 * @returns la graine
 * @throws ErreurUsage si ce n'est pas un entier de 0 à 2^32 - 1
 */
export function lireGraine(texte: string): number {
  const graine = Number(texte);
  if (!/^\d+$/.test(texte) || graine > 0xffff_ffff) {
    throw new ErreurUsage(`graine invalide « ${texte} » : un entier de 0 à 4294967295`);
  }
  return graine;
}

/**
 * Rend les volumes d'une échelle, ou refuse une échelle qui n'en a pas encore.
 *
 * @param echelle petite, moyenne ou grande
 * @returns ses volumes (VOLUMES du contrat)
 * @throws ErreurUsage « l'échelle « moyenne » est prévue au sprint 2 » tant
 * que le contrat ne donne pas ses volumes
 */
export function volumesDe(echelle: Echelle): Volumes {
  const volumes = VOLUMES[echelle];
  if (volumes === undefined) {
    throw new ErreurUsage(`l'échelle « ${echelle} » est prévue au sprint 2`);
  }
  return volumes;
}

/**
 * Lit un nom d'échelle et vérifie qu'elle a ses volumes.
 *
 * @param texte l'argument tapé
 * @returns l'échelle
 * @throws ErreurUsage si le nom est inconnu (la casse compte) ou si l'échelle
 * est prévue au sprint 2
 */
export function lireEchelle(texte: string): Echelle {
  const echelle = ECHELLES.find((e) => e === texte);
  if (echelle === undefined) {
    throw new ErreurUsage(`échelle inconnue « ${texte} » : petite, moyenne ou grande`);
  }
  volumesDe(echelle);
  return echelle;
}

/**
 * Lit les arguments de npm run generer : exactement une graine puis une échelle.
 *
 * @param args les arguments après « -- » (process.argv.slice(2))
 * @returns la graine et l'échelle
 * @throws ErreurUsage au premier argument qui ne va pas
 */
export function analyserArguments(args: readonly string[]): { graine: number; echelle: Echelle } {
  if (args.length !== 2) {
    throw new ErreurUsage(`deux arguments attendus, la graine et l'échelle (reçu : ${args.length})`);
  }
  const [texteGraine = "", texteEchelle = ""] = args;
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
 * @param generateurs les quatre modules
 * @returns les données, une propriété par fichier à écrire
 * Complexité : celle des modules ; rien de plus ici.
 */
export function fabriquerDonnees(
  graine: number,
  volumes: Volumes,
  generateurs: Generateurs,
): DonneesJeu {
  const brique1 = generateurs.brique1(creerAlea(graine, "brique1"), volumes);
  const brique2 = generateurs.brique2(creerAlea(graine, "brique2"), volumes);
  const brique3 = generateurs.brique3(creerAlea(graine, "brique3"), volumes);
  const brique4 = generateurs.brique4(creerAlea(graine, "brique4"), volumes);
  return {
    comptes: brique1.comptes,
    recherches: brique1.recherches,
    minuteriesDepart: brique2.minuteriesDepart,
    evenementsMinuterie: brique2.evenementsMinuterie,
    carte: brique3.carte,
    demandesChemin: brique3.demandesChemin,
    coffres: brique4.coffres,
    demandesTransfert: brique4.demandesTransfert,
  };
}

/**
 * Écrit une valeur en JSON, toujours de la même façon.
 *
 * - Un tableau : un élément par ligne. Le fichier reste compact (pas
 *   d'indentation pour 50 000 comptes) et se lit ligne à ligne.
 * - Un objet (la carte) : indenté de deux espaces, si bien que chaque ligne
 *   de la carte occupe sa propre ligne et que la carte se voit dans l'éditeur.
 * Le texte finit par un retour à la ligne. Même valeur, mêmes octets.
 *
 * @param valeur ce qu'il faut écrire
 * @returns le texte JSON
 * Complexité : O(taille du texte).
 */
export function versJson(valeur: unknown): string {
  if (Array.isArray(valeur)) {
    if (valeur.length === 0) return "[]\n";
    return `[\n${valeur.map((element) => JSON.stringify(element)).join(",\n")}\n]\n`;
  }
  return `${JSON.stringify(valeur, null, 2)}\n`;
}

/**
 * Écrit un fichier JSON par sorte d'objet dans un dossier, créé s'il manque.
 *
 * @param dossier où écrire (data/<échelle>/ en vrai, un dossier temporaire en test)
 * @param donnees les données d'une échelle
 * @returns les chemins écrits, dans l'ordre de FICHIERS
 * Complexité : O(taille totale des fichiers).
 */
export function ecrireDonnees(dossier: string, donnees: DonneesJeu): string[] {
  mkdirSync(dossier, { recursive: true });
  const chemins: string[] = [];
  for (const [cle, nom] of Object.entries(FICHIERS)) {
    const chemin = join(dossier, nom);
    writeFileSync(chemin, versJson(donnees[cle as keyof DonneesJeu]), "utf8");
    chemins.push(chemin);
  }
  return chemins;
}

/**
 * Génère les données d'une échelle et les écrit dans un dossier.
 * Rien n'est écrit si un module échoue : on fabrique tout avant d'écrire.
 *
 * @param graine la graine
 * @param echelle l'échelle
 * @param dossier où écrire
 * @param generateurs les quatre modules ; par défaut les vrais
 * @returns les chemins écrits
 * @throws ErreurUsage si l'échelle n'a pas encore de volumes ; l'erreur d'un
 * module sinon (par exemple « à implémenter (issue #7) »)
 */
export function generer(
  graine: number,
  echelle: Echelle,
  dossier: string,
  generateurs: Generateurs = GENERATEURS,
): string[] {
  const donnees = fabriquerDonnees(graine, volumesDe(echelle), generateurs);
  return ecrireDonnees(dossier, donnees);
}

/**
 * Ce que la commande reçoit du monde extérieur.
 * Pourquoi : en test, on donne de faux modules, un dossier temporaire et des
 * sorties qui retiennent les messages ; en vrai, les modules, le dépôt et la console.
 */
export interface EnvironnementGenerer {
  generateurs: Generateurs;
  /** La racine sous laquelle écrire data/<échelle>/. */
  racine: string;
  /** Où écrire les messages normaux. */
  afficher: (ligne: string) => void;
  /** Où écrire les erreurs. */
  signaler: (ligne: string) => void;
}

/**
 * La commande npm run generer : lit les arguments, génère, écrit, et rend le
 * code de sortie.
 *
 * @param args les arguments après « -- »
 * @param env les modules, la racine et les sorties
 * @returns 0 si tout est écrit ; 2 pour une erreur d'usage (avec l'usage) ;
 * 1 si la génération échoue (un module vide, par exemple), sans trace de pile
 */
export function principal(args: readonly string[], env: EnvironnementGenerer): number {
  try {
    const { graine, echelle } = analyserArguments(args);
    const dossier = join(env.racine, "data", echelle);
    const chemins = generer(graine, echelle, dossier, env.generateurs);
    env.afficher(
      `données de l'échelle ${echelle}, graine ${graine} : ${chemins.length} fichiers ` +
        `dans ${relative(env.racine, dossier)}/`,
    );
    return 0;
  } catch (erreur) {
    if (erreur instanceof ErreurUsage) {
      env.signaler(erreur.message);
      env.signaler(USAGE_GENERER);
      return CODE_USAGE;
    }
    env.signaler(`génération arrêtée : ${messageDe(erreur)}`);
    return 1;
  }
}

if (import.meta.main) {
  process.exitCode = principal(process.argv.slice(2), {
    generateurs: GENERATEURS,
    racine: RACINE,
    afficher: console.log,
    signaler: console.error,
  });
}

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generer.ts (file state is current in your context — no need to Read it back)
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generer.ts`

Remplacer :
```
  const [texteGraine = "", texteEchelle = ""] = args;
  return { graine: lireGraine(texteGraine), echelle: lireEchelle(texteEchelle) };
```

Par :
```
  // La longueur vient d'être vérifiée : les deux arguments existent.
  const [texteGraine, texteEchelle] = args as [string, string];
  return { graine: lireGraine(texteGraine), echelle: lireEchelle(texteEchelle) };
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/generer.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

### Outil : Write

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/tout.ts`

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
import { choisirObjets } from "../src/brique4-transfert/index.ts";
import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
import {
  type BilanTour,
  type Briques,
  type ChargerDonnees,
  type DonneesJeu,
  type EcrireCsv,
  type Echelle,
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
  /** La racine du dépôt : data/ et bench/resultats/ sont dessous. */
  racine: string;
  /** Le début du nom des CSV, pour ne pas écraser les mesures précédentes. */
  horodatage: string;
}

/**
 * Lance une commande dans un processus fils, sa sortie mêlée à la nôtre, et
 * attend qu'elle finisse.
 *
 * Sous Windows, npm est un script (npm.cmd) qui demande un shell ; ailleurs,
 * on s'en passe. Les arguments sont fixés par le code, jamais tapés par
 * l'utilisateur.
 *
 * @param commande le programme, par exemple « npm »
 * @param args ses arguments, par exemple ["test"]
 * @param dossier le dossier où la lancer
 * @returns son code de sortie (1 si elle a été tuée par un signal)
 * @throws l'erreur du système si la commande n'a pas pu démarrer (introuvable)
 */
export function lancerCommande(commande: string, args: string[], dossier: string): number {
  const resultat = spawnSync(commande, args, {
    cwd: dossier,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (resultat.error) throw resultat.error;
  return resultat.status ?? 1;
}

/**
 * Additionne toutes les sommes de contrôle d'un rejeu.
 * Le harness lit ce nombre : le moteur ne peut pas sauter un calcul dont il
 * dépend, et deux rejeux des mêmes données doivent donner le même.
 *
 * @param bilans les bilans des tours
 * @returns la somme des contrôles des quatre briques sur tous les tours
 * Complexité : O(nombre de tours).
 */
export function sommeDesControles(bilans: readonly BilanTour[]): number {
  let somme = 0;
  for (const { controles } of bilans) {
    somme += controles.recherches + controles.minuteries + controles.chemins + controles.transferts;
  }
  return somme;
}

/**
 * Fabrique les quatre étapes de la commande pour une échelle.
 *
 * Les étapes se passent leurs résultats par des variables partagées : les
 * mesures lisent les données chargées, les CSV lisent les bilans du dernier
 * rejeu et le résumé de la mesure.
 *
 * @param echelle l'échelle, déjà vérifiée
 * @param outils les outils (vrais ou faux)
 * @param afficher où écrire ce que les étapes ont à dire
 * @returns génération, tests, mesures, CSV, dans cet ordre
 */
export function fabriquerEtapes(
  echelle: Echelle,
  outils: Outils,
  afficher: (ligne: string) => void,
): Etape[] {
  const dossierDonnees = join(outils.racine, "data", echelle);
  const dossierResultats = join(outils.racine, "bench", "resultats");
  let donnees: DonneesJeu | undefined;
  let bilans: BilanTour[] = [];
  let mesure: ResultatMesure | undefined;

  const generation: Etape = {
    nom: "génération",
    lancer: () => {
      outils.generer(GRAINE, echelle, dossierDonnees);
    },
  };

  const tests: Etape = {
    nom: "tests",
    lancer: () => {
      const code = outils.lancerCommande("npm", ["test"], outils.racine);
      if (code !== 0) throw new Error(`npm test a échoué (code ${code})`);
    },
  };

  const mesures: Etape = {
    nom: "mesures",
    lancer: () => {
      const chargees = outils.chargerDonnees(dossierDonnees);
      donnees = chargees;
      mesure = outils.mesurer(
        `rejeu ${echelle}`,
        () => {
          bilans = outils.rejouerTours(chargees, outils.briques, {
            tours: NOMBRE_TOURS,
            horloge: outils.horloge,
          });
          return sommeDesControles(bilans);
        },
        { echauffement: ECHAUFFEMENT_REJEUX, repetitions: REPETITIONS_REJEUX },
      );
      afficher(
        `rejeu complet de ${NOMBRE_TOURS} tours : médiane ${mesure.medianeMs.toFixed(1)} ms, ` +
          `95e centile ${mesure.centile95Ms.toFixed(1)} ms (${REPETITIONS_REJEUX} rejeux)`,
      );
    },
  };

  const csv: Etape = {
    nom: "CSV",
    lancer: () => {
      if (donnees === undefined || mesure === undefined) {
        throw new Error("aucune mesure à écrire : l'étape des mesures n'a pas tourné");
      }
      const tours = outils.ecrireCsv(
        dossierResultats,
        `${outils.horodatage}-${echelle}-tours.csv`,
        ["tour", "recherches_ms", "minuteries_ms", "chemins_ms", "transferts_ms"],
        bilans.map((b) => [
          b.tour,
          b.dureesMs.recherches,
          b.dureesMs.minuteries,
          b.dureesMs.chemins,
          b.dureesMs.transferts,
        ]),
      );
      const rejeux = outils.ecrireCsv(
        dossierResultats,
        `${outils.horodatage}-${echelle}-rejeux.csv`,
        ["echelle", "repetitions", "mediane_ms", "centile95_ms", "controle"],
        [[echelle, mesure.dureesMs.length, mesure.medianeMs, mesure.centile95Ms, mesure.controle]],
      );
      afficher(`CSV : ${relative(outils.racine, tours)} et ${relative(outils.racine, rejeux)}`);
    },
  };

  return [generation, tests, mesures, csv];
}

/**
 * Lance les étapes une par une et s'arrête à la première qui lève.
 *
 * Une étape vide (« à implémenter (issue #n) ») n'est pas une panne : on
 * l'annonce comme « pas encore écrite », avec son numéro d'issue. Dans tous les
 * cas on affiche le message seul, jamais la trace de pile.
 *
 * @param etapes les étapes, dans l'ordre
 * @param afficher où annoncer chaque étape
 * @param signaler où écrire l'étape qui a échoué
 * @returns 0 si toutes passent, 1 sinon
 * Complexité : celle des étapes.
 */
export function enchainer(
  etapes: readonly Etape[],
  afficher: (ligne: string) => void,
  signaler: (ligne: string) => void,
): number {
  for (const [i, etape] of etapes.entries()) {
    afficher(`[${i + 1}/${etapes.length}] ${etape.nom}`);
    try {
      etape.lancer();
    } catch (erreur) {
      const message = messageDe(erreur);
      const issue = /à implémenter \(issue #(\d+)\)/.exec(message);
      signaler(
        issue
          ? `étape « ${etape.nom} » pas encore écrite (issue #${issue[1]}) : ${message}`
          : `étape « ${etape.nom} » arrêtée : ${message}`,
      );
      return 1;
    }
  }
  return 0;
}

/** Ce que la commande reçoit du monde extérieur : les outils et les sorties. */
export interface EnvironnementTout {
  outils: Outils;
  afficher: (ligne: string) => void;
  signaler: (ligne: string) => void;
}

/**
 * La commande npm run tout : lit l'échelle, puis enchaîne les quatre étapes.
 *
 * @param args les arguments après « -- » : exactement une échelle
 * @param env les outils et les sorties
 * @returns 0 si tout passe ; 1 si une étape échoue ; 2 pour une erreur d'usage
 */
export function principal(args: readonly string[], env: EnvironnementTout): number {
  let echelle: Echelle;
  try {
    if (args.length !== 1) {
      throw new ErreurUsage(`un argument attendu, l'échelle (reçu : ${args.length})`);
    }
    echelle = lireEchelle(args[0] as string);
  } catch (erreur) {
    env.signaler(messageDe(erreur));
    env.signaler(USAGE_TOUT);
    return CODE_USAGE;
  }
  return enchainer(fabriquerEtapes(echelle, env.outils, env.afficher), env.afficher, env.signaler);
}

if (import.meta.main) {
  process.exitCode = principal(process.argv.slice(2), {
    outils: {
      generer,
      lancerCommande,
      chargerDonnees,
      rejouerTours,
      mesurer,
      ecrireCsv,
      briques: { creerChercheurDePseudo, creerMinuteries, creerChercheurDeChemin, choisirObjets },
      horloge: performance.now.bind(performance),
      racine: RACINE,
      horodatage: new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19),
    },
    afficher: console.log,
    signaler: console.error,
  });
}

```

Résultat :

```
File created successfully at: <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/bench/tout.ts (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="bench/tout.ts"
s=open(p,encoding="utf8").read()
s=s.replace("""  let donnees: DonneesJeu | undefined;
  let bilans""","""  let bilans""")
s=s.replace("""      const chargees = outils.chargerDonnees(dossierDonnees);
      donnees = chargees;
""","""      const chargees = outils.chargerDonnees(dossierDonnees);
""")
s=s.replace("""      if (donnees === undefined || mesure === undefined) {
        throw new Error("aucune mesure à écrire : l'étape des mesures n'a pas tourné");
      }""","""      // Garde-fou si l'on change l'ordre des étapes : sans mesure, pas de CSV.
      if (mesure === undefined) {
        throw new Error("aucune mesure à écrire : l'étape des mesures n'a pas tourné");
      }""")
s=s.replace("  type DonneesJeu,\n","")
s=s.replace(" * Les étapes se passent leurs résultats par des variables partagées : les\n * mesures lisent les données chargées, les CSV lisent les bilans du dernier\n * rejeu et le résumé de la mesure."," * Les étapes se passent leurs résultats par des variables partagées : les CSV\n * lisent les bilans du dernier rejeu et le résumé de la mesure.")
open(p,"w",encoding="utf8").write(s)
EOF
grep -n "donnees\b\|DonneesJeu" bench/tout.ts
```

Résultat :

```
(Bash completed with no output)
```

### Réponse de l'agent (14:53:01 UTC)

Now add a test for the CSV guard, and the package.json scripts.

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/tout.test.ts`

Résultat :

```
150	    const etapes: Etape[] = [
151	      {
152	        nom: "x",
153	        lancer: () => {
154	          throw "panne sans Error";
155	        },
156	      },
157	    ];
158	    assert.equal(
159	      enchainer(etapes, () => {}, signaler.ecrire),
160	      1,
161	    );
162	    assert.match(signaler.lignes.join("\n"), /panne sans Error/);
163	  });
164	});
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -n "quatre étapes : génération" -A8 tests/tout.test.ts
```

Résultat :

```
3:// La commande enchaîne quatre étapes : génération, tests, mesures, CSV. Ici on
4-// ne lance jamais les vraies étapes (lancer npm test depuis npm test ne
5-// finirait pas) : on donne à la commande de faux outils qui notent chaque
6-// appel dans un journal. On vérifie l'ordre, l'arrêt à la première étape qui
7-// échoue, l'affichage d'une étape vide et les refus d'échelle.
8-
9-import assert from "node:assert/strict";
10-import { tmpdir } from "node:os";
11-import { join } from "node:path";
--
167:  test("quatre étapes : génération, tests, mesures, CSV", () => {
168-    const etapes = fabriquerEtapes("petite", fauxOutils([]), () => {});
169-    assert.deepEqual(
170-      etapes.map((e) => e.nom),
171-      ["génération", "tests", "mesures", "CSV"],
172-    );
173-  });
174-});
175-
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/tout.test.ts`

Remplacer :
```
      ["génération", "tests", "mesures", "CSV"],
    );
  });
});
```

Par :
```
      ["génération", "tests", "mesures", "CSV"],
    );
  });

  test("l'étape des CSV refuse de tourner sans mesure", () => {
    const journal: string[] = [];
    const csv = fabriquerEtapes("petite", fauxOutils(journal), () => {})[3];
    assert.throws(() => csv?.lancer(), /aucune mesure à écrire/);
    assert.deepEqual(journal, []);
  });
});
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/tests/tout.test.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && node -e "
const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));
const s={};
for (const [k,v] of Object.entries(p.scripts)) { s[k]=v; if (k==='test') { s.generer='tsx bench/generer.ts'; s.bench='node --expose-gc --import tsx bench/harness.ts'; s.tout='node --expose-gc --import tsx bench/tout.ts'; } }
p.scripts=s; fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');" && npx biome check --write . 2>&1 | tail -3; npm run types 2>&1 | tail -15
```

Résultat :

```
Checked 23 files in 31ms. Fixed 2 files.

> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
[This command modified 2 files you've previously read: bench/generer.ts, bench/tout.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && npm run verifier > <tmp-session>/scratchpad/vert2.txt 2>&1; echo "code=$?"; grep -vE '^\s+at ' <tmp-session>/scratchpad/vert2.txt | grep -E "✖|ℹ (tests|pass|fail)|threshold|\| " | head -40
```

Résultat :

```
code=0
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ bench                |        |          |         | 
ℹ  generateur          |        |          |         | 
ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
ℹ   brique1.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique2.ts         | 100.00 |   100.00 |  100.00 | 
ℹ   brique3.ts         | 100.00 |   100.00 |  100.00 | 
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
ℹ all files            |  98.76 |    97.73 |  100.00 |
```

### Outil : Bash

```bash
cd "/tmp" && R="<cours>/nuit-blanche-studio/.claude/worktrees/issue-2"; npm --prefix "$R" run --silent generer -- 2026 petite; echo "code=$?"; npm --prefix "$R" run --silent generer -- 2026 moyenne; echo "code=$?"; npm --prefix "$R" run --silent generer -- abc; echo "code=$?"; cd "$R" && npm run --silent tout -- petite; echo "code=$?"; npm run --silent tout -- grande; echo "code=$?"; npm run --silent tout; echo "code=$?"; ls data 2>&1
```

Résultat :

```
Exit code 1
génération arrêtée : Générateur brique 1 : à implémenter (issue #7)
code=1
l'échelle « moyenne » est prévue au sprint 2
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code=2
[1/4] génération
étape « génération » pas encore écrite (issue #7) : Générateur brique 1 : à implémenter (issue #7)
code=1
l'échelle « grande » est prévue au sprint 2
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
un argument attendu, l'échelle (reçu : 0)
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
code=2
ls: data: No such file or directory
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git status --short && git diff --stat
```

Résultat :

```
 M bench/generateur/alea.ts
 M package.json
 M src/contrat.ts
 M tests/tout.test.ts
?? bench/generer.ts
?? bench/tout.ts
 bench/generateur/alea.ts | 53 +++++++++++++++++++++++++++++++++++++++++++++---
 package.json             |  3 +++
 src/contrat.ts           |  7 +++++++
 tests/tout.test.ts       |  7 +++++++
 4 files changed, 67 insertions(+), 3 deletions(-)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git add bench/generateur/alea.ts src/contrat.ts bench/generer.ts && git commit -q -F - <<'EOF'
feat(generateur): choix pondéré et entrée du générateur

- Alea.choisirPondere : un tirage selon des poids (raretés, montures).
  Les tirages existants ne changent pas.
- bench/generer.ts : npm run generer -- <graine> <échelle>. Arguments
  vérifiés (code 2 et usage sinon ; moyenne et grande prévues au
  sprint 2), un flux par module, un JSON par sorte d'objet dans
  data/<échelle>/ à la racine du dépôt, même graine mêmes octets. Un
  module vide arrête la commande en nommant son issue.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git add bench/tout.ts package.json tests/tout.test.ts && git commit -q -F - <<'EOF'
feat(commande): commande unique npm run tout et scripts

- bench/tout.ts : génération (graine 2026), npm test, mesures (la boucle
  des tours à travers le harness), CSV dans bench/resultats/. Arrêt à la
  première étape qui échoue ; une étape vide s'annonce avec son issue.
  Mêmes refus d'échelle que le générateur, code 2.
- package.json : scripts generer, bench et tout.

Closes #2

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git status --short; npm run verifier > /dev/null 2>&1; echo "verifier=$?"; git push 2>&1 | tail -1; git log --oneline -9
```

Résultat :

```
verifier=0
   5f1a713..7199291  feat/2-contrat-briques-vides -> feat/2-contrat-briques-vides
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
acaa147 Fusion de la PR #13 : socle TypeScript, npm test, règles de contribution et CI (#1)
00e804a docs(conversations): export des agents de l'issue #1
```

### Outil : Bash

```bash
S=<tmp-session>/scratchpad; grep -E "^ℹ (tests|pass|fail)" $S/rouge2.txt; grep -E "^ℹ (tests|pass|fail)|all files" $S/vert2.txt
```

Résultat :

```
ℹ tests 43
ℹ pass 37
ℹ fail 6
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.76 |    97.73 |  100.00 |
```

### Réponse de l'agent (14:54:12 UTC)

La phase 2 est terminée et poussée. `npm run verifier` est vert : 71 tests sur 71, couverture 98,76 % des lignes, 97,73 % des branches, 100 % des fonctions.

## `git log --oneline`

```
7199291 feat(commande): commande unique npm run tout et scripts   (Closes #2)
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste   (poussé seul, avant la suite)
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
```

## Le correctif de couverture (5f1a713)

- Le script `test` lance maintenant `node --test …` sans `tsx` ; les seuils ne changent pas.
- `tsconfig.json` a `erasableSyntaxOnly`.
- Vérifié avec un fichier jetable, puis supprimé :
  - les lignes non couvertes annoncées sont 6 à 10, exactement le corps de la fonction jamais appelée ;
  - le seuil mord : « 84.62% function coverage does not meet threshold of 90% ».
- `CONTRIBUTING.md` ne contenait aucune phrase sur `--enable-source-maps`. J'ai donc ajouté les deux lignes qui expliquent pourquoi les tests passent par Node seul, sous le paragraphe sur la couverture.

## Les tests : rouge, puis vert

- **Rouge (1d0bbcf)** : 43 tests, 37 passent, 6 échouent. Les causes : `alea.choisirPondere is not a function`, et `ERR_MODULE_NOT_FOUND` pour `bench/generer.ts` et `bench/tout.ts`.
- **Vert (7199291)** : 71 tests, 71 passent. Les seules lignes non couvertes sont les blocs `if (import.meta.main)`.
- Les sorties complètes sont dans `<tmp-session>/scratchpad/rouge2.txt` et `.../scratchpad/vert2.txt`.

## Ce que font les commandes aujourd'hui

| Commande | Sortie | Code |
| --- | --- | --- |
| `npm run generer -- 2026 petite`, lancée depuis `/tmp` | `génération arrêtée : Générateur brique 1 : à implémenter (issue #7)`, aucun dossier `data/` créé | 1 |
| `npm run generer -- 2026 moyenne` | `l'échelle « moyenne » est prévue au sprint 2` puis l'usage | 2 |
| `npm run generer -- abc` | `deux arguments attendus, la graine et l'échelle (reçu : 1)` puis l'usage | 2 |
| `npm run tout -- petite` | `[1/4] génération` puis `étape « génération » pas encore écrite (issue #7) : Générateur brique 1 : à implémenter (issue #7)` | 1 |
| `npm run tout -- grande` | `l'échelle « grande » est prévue au sprint 2` puis l'usage | 2 |
| `npm run tout` | `un argument attendu, l'échelle (reçu : 0)` puis l'usage | 2 |

## Chaque fonction en une phrase

**`bench/generateur/alea.ts`**
- `choisirPondere(valeurs, poids)` tire une valeur selon son poids en un seul tirage, et refuse des longueurs différentes, un poids négatif ou infini, ou une somme nulle. Les tirages existants ne changent pas, et le test qui fige les trois premiers tirages de `(2026, "brique1")` passe toujours.

**`bench/generer.ts`**
- `messageDe` rend le texte d'une erreur sans sa trace de pile.
- `lireGraine` n'accepte que des chiffres, de 0 à 4294967295.
- `volumesDe` rend les volumes d'une échelle, ou refuse avec « prévue au sprint 2 ».
- `lireEchelle` vérifie le nom de l'échelle (la casse compte), puis ses volumes.
- `analyserArguments` exige exactement une graine puis une échelle.
- `fabriquerDonnees` appelle les quatre modules, chacun avec son flux `creerAlea(graine, "brique<n>")`.
- `versJson` écrit un tableau à raison d'un élément par ligne, et un objet (la carte) indenté pour qu'on voie la carte dans l'éditeur.
- `ecrireDonnees` écrit les huit fichiers de `FICHIERS` dans un dossier qu'elle crée s'il manque.
- `generer` fabrique toutes les données avant d'écrire quoi que ce soit.
- `principal` relie le tout et rend 0, 1, ou 2 pour une erreur d'usage. Le dossier par défaut est `data/<échelle>/` sous `RACINE`, la racine du dépôt calculée à partir du fichier lui-même.
- `ErreurUsage` sépare « commande mal appelée » d'« échec en route ».

**`bench/tout.ts`**
- `lancerCommande` lance un processus fils et rend son code de sortie.
- `sommeDesControles` additionne les sommes de contrôle de tous les tours, pour que le harness ait un résultat à consommer.
- `fabriquerEtapes` construit les quatre étapes, génération, tests, mesures puis CSV. Elles appellent `generer`, `npm test`, `chargerDonnees`, puis `mesurer` autour de `rejouerTours`, enfin deux appels à `ecrireCsv`.
- `enchainer` lance les étapes une à une, s'arrête à la première qui échoue et annonce une étape vide avec son numéro d'issue.
- `principal` lit l'échelle puis lance l'enchaînement.

## Mes doutes

- **`generer` n'est pas soumise à l'interdiction de l'horloge** : seuls `bench/generer.ts` et `bench/generateur/` le sont. `tout.ts` lit l'heure seulement pour nommer les CSV, dans son bloc de lancement.
- **Valeurs provisoires pour le ticket #11** : 1 rejeu d'échauffement et 3 rejeux mesurés, deux CSV horodatés (`-tours.csv` et `-rejeux.csv`). C'est à lui de les ajuster.
- **Format JSON et grande échelle** : écrire un élément par ligne construit tout le texte en mémoire. À la grande échelle (5 millions de comptes), on risque la limite de taille des chaînes de V8, à revoir au sprint 2.
- **Windows** : `lancerCommande` y passe par un shell, et Node 24 affiche alors un avertissement de dépréciation. Ce cas n'est pas testé, nos machines sont sous macOS.
- **Documentation pas mise à jour** :
  - le README, qui appartient à Maxime ;
  - la ligne de `CLAUDE.md` « TypeScript avec `tsx` … tests avec `node:test` », qui ne dit plus que les tests passent par Node seul.

  Je n'y ai pas touché, en dehors de ce qui m'était demandé.
- **Un faux pas de la phase 1, toujours là** : les suppressions des `.gitkeep` sont dans le commit 95bcc25.

## Proposition de ligne pour `JOURNAL_IA.md`, section « Le cadrage »

- Une erreur de l'IA trouvée : son premier correctif de couverture (lancer les tests par `tsx` sans `--enable-source-maps`) donnait un chiffre faux, avec des lignes numérotées dans le code transpilé. L'orchestrateur l'a mesuré sur un fichier jetable ; corrigé en lançant les tests par Node seul, qui retire lui-même les types.

## Message reçu (15:06:54 UTC)

The coordinator sent a message while you were working:
Le relecteur de la PR #17 demande des changements, tous sur le texte du contrat : aucune signature ne change. Applique-les dans le même worktree, pousse, et rends-moi la main. Vise 8 minutes : tout le reste de la séance attend cette fusion.

Son verdict complet, avec les numéros de ligne et les textes proposés : `gh pr view 17 -R RaptorZ99/nuit-blanche-studio --comments` (la dernière relecture). `git pull` d'abord.

**A. Les six contradictions du contrat (bloquant), à écrire comme les briques le font déjà :**
- B1 : la règle commune sur l'ordre des vérifications : type puis valeur de chaque argument, dans l'ordre des paramètres, puis l'état ; quand une pièce donne son propre ordre, c'est le sien qui compte.
- B2, brique 2 : identifiant puis échéance (type, valeur), puis l'état de la minuterie (`armer` lève « déjà en cours » ; `reporter` et `annuler` rendent `false` pour une minuterie absente, même si l'échéance est passée), puis l'échéance déjà passée.
- B3, brique 3 : départ et arrivée sur la même case : coût 0 et cette seule case, même infranchissable ; `null` seulement pour une arrivée infranchissable différente du départ. Ajoute que `-0` se lit comme la case 0.
- B4, brique 3 : une dimension qui n'est pas un nombre : `TypeError` ; un nombre non permis : `RangeError`.
- B5, brique 4 : les erreurs dans l'ordre que suit `valider.ts` de la brique : le coffre, la ville (son type), la capacité, puis la forme de chaque objet sur tout le coffre, puis la ville inconnue, puis poids et valeur ; seule la valeur dans la ville d'arrivée est vérifiée ; tout se vérifie avant le calcul, même avec une capacité nulle.
- B6, harness : un élément d'une série qui n'est pas un nombre fini donne une `RangeError` quel que soit son type (exception à la règle commune, à dire telle quelle) ; le nom de fichier ne contient pas « .. » (corrige l'expression régulière ou le texte pour qu'ils disent la même chose) ; une somme de contrôle qui n'est pas un nombre : `TypeError`, `NaN` : `RangeError`.

**B. Des plafonds pour la brique 4 (décision de l'orchestrateur, sur mandat de l'équipe) :** ajoute `POIDS_MAX_OBJET = 1_000_000` (hg) et `VALEUR_MAX_OBJET = 1_000_000` (pièces d'or), avec les erreurs correspondantes (`RangeError`) dans la liste de la brique 4. Écris la raison en commentaire : avec ces deux bornes, tous les produits en croix (au plus 10^12) et toutes les sommes d'un coffre (au plus 2^32 objets fois 10^6) restent des entiers exacts, sous 2^53 ; sans elles, des valeurs proches du plus grand entier sûr faussent l'ordre du glouton sans aucune erreur. Les valeurs réelles du jeu sont très en dessous (un légendaire de 35 kg vaut moins de 10 000 pièces d'or).

**C. La boucle des tours, que le contrat laisse ouverte (l'agent de la boucle code en ce moment avec ces choix : écris exactement les mêmes) :**
- la formule de la somme de contrôle, une par brique et par tour : on part de 0 et, pour chaque valeur entière `x` lue dans l'ordre, `somme = (Math.imul(somme, 31) + x) >>> 0`. Valeurs lues : brique 1, l'identifiant de chaque proposition dans l'ordre rendu ; brique 2, chaque identifiant déclenché dans l'ordre rendu ; brique 3, le coût de chaque chemin, ou -1 pour un joueur inatteignable ; brique 4, la valeur totale de chaque choix. Un tour sans travail garde 0 ;
- les erreurs de `rejouerTours` commencent par « Boucle des tours : » (options mal formées : `TypeError` ou `RangeError`, aucune brique appelée ; brique qui lève une erreur : erreur enveloppée qui dit le tour et la brique, l'erreur d'origine en `cause` ; demande de transfert vers un coffre inconnu : erreur dès la préparation) ;
- les erreurs de `chargerDonnees` commencent par « Données : », nomment le fichier et l'indice de l'élément fautif.

**D. Les modules du générateur :** leurs erreurs suivent la règle commune, message qui commence par « Générateur brique N : », l'aléa vérifié avant les volumes. Documente aussi les erreurs de l'interface `Alea`.

**E. Brique 1 :** dis que la limite de 32 caractères se compte sur la saisie reçue, avant la mise en minuscules (une lettre comme « İ » devient deux unités : une distance peut dépasser 32). Ajoute la phrase du relecteur sur pg_trgm : approche asynchrone, signature à part, mesurée hors de la boucle des tours (ticket à venir).

**F. Le socle :** retire `noUncheckedIndexedAccess` de `tsconfig.json`. Raison, à écrire dans le message du commit : dans du code algorithmique sur des tableaux dont les indices sont bornés par la boucle, l'option a forcé une quarantaine de conversions `as` et des gardes `=== undefined` jusque dans des boucles chaudes, sans rien protéger à l'exécution, contre la règle du projet « du code simple, que le responsable peut modifier en direct ». Ne retire pas les conversions déjà écrites dans les briques : ce n'est pas ton dossier. Dans `CLAUDE.md`, la ligne « TypeScript avec `tsx`, Node 24, tests avec `node:test` » doit dire que les scripts passent par `tsx` et que les tests passent par Node seul (pour une couverture juste).

Commits : `docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés`, `feat(contrat): plafonds de poids et de valeur de la brique 4`, `chore(socle): retrait de noUncheckedIndexedAccess` (ou un découpage voisin, du moment que chaque commit dit une chose). `npm run verifier` vert, `git push`. Mêmes règles de commit qu'avant.

Rends-moi le `git log --oneline -5`, la sortie de `npm run verifier`, et la liste de ce que tu n'as pas appliqué, avec la raison.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git pull 2>&1 | tail -2 && git log --oneline -6 && gh pr view 17 -R RaptorZ99/nuit-blanche-studio --comments 2>&1 | tail -150
```

Résultat :

```
Already up to date.
7199291 feat(commande): commande unique npm run tout et scripts
f029449 feat(generateur): choix pondéré et entrée du générateur
1d0bbcf test(generateur): choix pondéré, entrée du générateur, commande unique
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
author:	RaptorZ99
association:	owner
edited:	false
status:	commented
--
**Verdict de l'agent relecteur : CHANGEMENTS DEMANDÉS**

En bref : le travail est solide. Les constantes, les volumes et les types suivent le cadrage, l'aléa résiste à tout ce que j'ai essayé, et les commandes rendent des messages clairs avec les bons codes de sortie. Ce qui bloque, ce sont **six contradictions dans le texte du contrat**. Les corriger ne touche **que des commentaires** : aucune signature ne change, et chaque correction proposée ci-dessous décrit ce que font déjà les branches #4, #5, #6 et #10. Une lecture du contrat donne un test, une autre lecture donne le code : tant que le texte se contredit, les deux peuvent ne pas s'accorder. Ces corrections demandent un quart d'heure, et les tickets en cours peuvent continuer pendant ce temps.

## Critères d'acceptation

| Critère | Verdict | Preuve |
| --- | --- | --- |
| `src/contrat.ts` : un type par sorte d'objet de « Les données », types des résultats, signatures, constantes, commentaires | OK | Les 8 sortes ont leur type et tous leurs champs (Compte, RecherchePseudo, MinuterieDepart, EvenementMinuterie, Carte, DemandeChemin, Coffre/Objet, DemandeTransfert). Budgets 5/5/20/5 (l. 67-72), 400 tours, coûts P1 F3 C5 M8, E et R à `null` (l. 276-283), montures 500/2 000/4 500/15 500 (l. 337-342), volumes de la petite échelle (l. 135-146), pseudo de 3 à 16, roue de 12 000. Aucun seuil du cadrage n'est changé. Trois bornes sont ajoutées par l'orchestrateur, qui en avait reçu le mandat (saisie de 32 caractères, 10 propositions, `CAPACITE_MAX`) ; elles sont cohérentes avec la fiche (« de 500 à 15 500 hg »). |
| Une fonction vide par pièce, qui lève « … : à implémenter (issue #n) », #3 à #11 | OK | Brique 1 → #3, 2 → #4, 3 → #5, 4 → #6, générateurs 1 et 2 → #7, 3 → #8, 4 → #9, harness → #10, chargement et boucle → #11. Chaque numéro correspond au titre de son issue. |
| `alea.ts` à graine, sur le modèle du cours, un flux indépendant par brique | OK | C'est mulberry32, le générateur du cours, avec un hachage FNV-1a de (graine, nom du flux). Le test « tirer plus dans un flux ne change pas l'autre » passe. Voir aussi « Essais sur l'aléa » plus bas. |
| `npm run generer -- 2026 petite` valide la graine et l'échelle, écrit un JSON par sorte | OK | Code 2 avec l'usage pour : aucun argument, 1 ou 3 arguments, `-1`, `1.5`, `0x10`, `" 2026"`, `""`, `4294967296`, `99999999999999999999`, `PETITE`, `../../tmp`, `data/petite`, `__proto__`. Code 2 avec « prévue au sprint 2 » pour `mo
[… 15671 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Résultat :

```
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
```

### Outil : Edit

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Remplacer :
```
// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
//   trouvée donne l'erreur.
```

Par :
```
// - Les arguments se vérifient dans l'ordre des paramètres, le type puis la
//   valeur de chacun ; viennent ensuite les vérifications d'état (déjà en
//   cours, déjà passée). La première faute trouvée donne l'erreur. Quand une
//   pièce donne plus bas son propre ordre (brique 2, brique 4), c'est le sien
//   qui compte.
```

Résultat :

```
The file <cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts has been updated successfully.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -n "CAPACITE_MAX = \|MAX_PROPOSITIONS = \|chercher(saisie\|Erreurs communes\|export interface Minuteries\|Monstre déjà\|@returns le chemin\|Erreurs : carte\|export type CreerChercheurDeChemin\|Erreurs, dans cet ordre\|export type ChoisirObjets\|export interface Alea\|export type GenererBrique1\|Les modules du générateur\|export type Mesurer\|Erreurs : pas un tableau\|Erreurs : nom de fichier\|export interface BilanTour\|export type RejouerTours\|export type ChargerDonnees\|saisie de plus de 32\|export type CreerChercheurDePseudo" src/contrat.ts
```

Résultat :

```
352:export const CAPACITE_MAX = 15_500;
437:export const MAX_PROPOSITIONS = 10;
475:   * - saisie de plus de 32 caractères : RangeError
481:  chercher(saisie: string): Proposition[];
498:export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;
516: * Erreurs communes aux quatre opérations :
524:export interface Minuteries {
575:   * Monstre déjà sur la case du joueur : [depart], coût 0.
594:   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
605: * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
610:export type CreerChercheurDeChemin = (carte: Carte) => ChercheurDeChemin;
634: * Erreurs, dans cet ordre :
655:export type ChoisirObjets = (
672:export interface Alea {
692:// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
707:export type GenererBrique1 = (alea: Alea, volumes: Volumes) => DonneesBrique1;
778:export type Mesurer = (
797: * Erreurs : pas un tableau, TypeError ; série vide ou valeur qui n'est pas un
814: * Erreurs : nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/
825: * @returns le chemin du fichier écrit
864:export interface BilanTour {
896:export type RejouerTours = (
908:export type ChargerDonnees = (dossier: string) => DonneesJeu;
```

### Réponse de l'agent (15:07:29 UTC)

Brique 4 constants (B) and Objet field docs first.

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Résultat :

```
346	
347	/**
348	 * La plus grande capacité permise, en hectogrammes : celle du bœuf de trait.
349	 * Au-delà, la brique 4 refuse la demande : une table de programmation dynamique
350	 * de plusieurs milliards de cases ne doit pas pouvoir être demandée par erreur.
351	 */
352	export const CAPACITE_MAX = 15_500;
353	
354	/** Un objet rangé dans un coffre de banque. */
355	export interface Objet {
356	  /** Nom lisible (« Épée du Kraken ») ; la brique ne s'en sert pas. */
357	  nom: string;
358	  /** Poids en hectogrammes, entier d'au moins 1. */
359	  poids: number;
360	  /** Rareté ; la brique ne s'en sert pas, le générateur en tire la valeur. */
361	  rarete: Rarete;
362	  /**
363	   * La valeur de revente dans chaque ville, en pièces d'or entières d'au moins 0 :
364	   * le nom de la ville donne la valeur. Elle n'est jamais égale au poids.
365	   */
366	  valeurs: Record<string, number>;
367	}
368	
369	/** Le coffre d'un joueur à la banque d'une ville. */
370	export interface Coffre {
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-2/src/contrat.ts`

Résultat :

```
455	
456	/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
457	export interface ChercheurDePseudo {
458	  /**
459	   * Cherche les comptes dont le pseudo ressemble à la saisie.
460	   *
461	   * - La casse est normalisée des deux côtés avec toLowerCase ; aucune autre
462	   *   transformation (les espaces comptent comme des caractères).
463	   * - Rend au plus MAX_PROPOSITIONS propositions, triées par distance
464	   *   croissante, puis par pseudo en minuscules (ordre de <), puis par
465	   *   identifiant croissant.
466	   * - Aucun seuil de distance : même une saisie introuvable reçoit les comptes
467	   *   les plus proches. S'il y a moins de 10 comptes, ils sont tous proposés.
468	   * - L'approche exacte (force brute) rend les 10 plus proches ; une approche
469	   *   par index peut en manquer : c'est ce que mesure le rappel.
470	   * - Saisie vide : aucune proposition (tableau vide).
471	   *
472	   * Erreurs :
473	   * - saisie qui n'est pas une chaîne : TypeError
474	   *   « Brique 1 : la saisie doit être une chaîne » ;
475	   * - saisie de plus de 32 caractères : RangeError
476	   *   « Brique 1 : la saisie dépasse 32 caractères ».
477	   *
478	   * @param saisie le texte tapé par le joueur
479	   * @returns les propositions, dans l'ordre ci-dessus
480	   */
481	  chercher(saisie: string): Proposition[];
482	}
483	
484	/**
485	 * Fabrique de la brique 1 : reçoit tous les comptes une fois, hors du tour (un
486	 * index peut s'y construire), et rend l'objet de recherche.
487	 *
488	 * Erreurs :
489	 * - comptes qui n'est pas un tableau : TypeError
490	 *   « Brique 1 : les comptes doivent être un tableau » ;
491	 * - un compte mal formé : TypeError (pas un objet, id pas un nombre, pseudo pas
492	 *   une chaîne) ou RangeError (id pas un entier d'au moins 0, pseudo qui n'a pas
493	 *   la forme FORME_PSEUDO), avec un message qui commence par
494	 *   « Brique 1 : le compte d'indice <i> ».
495	 * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
496	 * jamais deux pseudos se confondaient, l'identifiant départagerait.
497	 */
498	export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;
499	
500	// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------
501	
502	/**
503	 * L'objet des minuteries, qui garde toutes les minuteries en cours.
504	 *
505	 * Il se souvient du dernier tour déclenché (aucun au départ). Une minuterie est
506	 * « en cours » de son armement jusqu'à son déclenchement ou son annulation.
507	 * Chaque armement reçoit un rang : 0 pour le premier, puis 1, 2... sur toute la
508	 * vie de l'objet. Le rang départage deux minuteries de même échéance (la
509	 * première armée sort la première) ; un report le garde, annuler puis réarmer
510	 * en donne un nouveau.
511	 *
512	 * Dans un tour, la boucle applique d'abord les événements (armer, reporter,
513	 * annuler), puis déclenche le tour : une minuterie armée ou reportée
[… 924 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)

# E : brique 1, 32 caractères et pg_trgm
rep("""   * - saisie de plus de 32 caractères : RangeError
   *   « Brique 1 : la saisie dépasse 32 caractères ».
""","""   * - saisie de plus de 32 caractères : RangeError
   *   « Brique 1 : la saisie dépasse 32 caractères ». La limite se compte sur
   *   la saisie reçue (`.length`), avant la mise en minuscules : une lettre comme
   *   « İ » devient deux unités en minuscules, si bien qu'une distance peut
   *   dépasser 32.
""")
rep(""" * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
 * jamais deux pseudos se confondaient, l'identifiant départagerait.
 */""",""" * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
 * jamais deux pseudos se confondaient, l'identifiant départagerait.
 *
 * L'approche C (pg_trgm, dans PGlite) n'a qu'une API asynchrone : elle aura sa
 * propre signature (une fabrique et un chercher qui rendent une Promise),
 * mesurée à part, hors de la boucle des tours (ticket à venir). Cette
 * signature-ci reste synchrone.
 */""")

# B2 : brique 2, ordre des vérifications
rep(""" * - échéance déjà passée, c'est-à-dire inférieure ou égale au dernier tour
 *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
 */
export interface Minuteries {""",""" * - échéance déjà passée, c'est-à-dire inférieure ou égale au dernier tour
 *   déclenché : RangeError « Brique 2 : l'échéance <e> est déjà passée ».
 *
 * Ordre des vérifications : le type puis la valeur de l'identifiant, puis de
 * l'échéance ; ensuite l'état de la minuterie (armer lève « déjà en cours »,
 * reporter et annuler rendent false si elle n'est pas en cours) ; enfin
 * l'échéance déjà passée. Reporter une minuterie absente rend donc false même
 * avec une échéance passée, et armer une minuterie en cours avec une échéance
 * passée lève « déjà en cours ».
 */
export interface Minuteries {""")

# B3 : brique 3, même case
rep("""   * Monstre déjà sur la case du joueur : [depart], coût 0.""",
"""   * Départ égal à l'arrivée : [depart], coût 0, même si cette case est
   * infranchissable (le monstre y est déjà).""")
open(p,"w",encoding="utf8").write(s)
EOF
sed -n '580,635p' src/contrat.ts
```

Résultat :

```
// --- Brique 3 : faire poursuivre les joueurs par les monstres (issue #5) -----

/** Un chemin trouvé par la brique 3. */
export interface Chemin {
  /** Somme des coûts d'entrée des cases du chemin, la case de départ exclue. */
  cout: number;
  /**
   * Les indices des cases, du départ à l'arrivée compris ; chacune est voisine
   * de la précédente et franchissable (le départ excepté : on en sort toujours).
   * Départ égal à l'arrivée : [depart], coût 0, même si cette case est
   * infranchissable (le monstre y est déjà).
   */
  cases: number[];
}

/** L'objet de recherche de chemin, construit une fois pour toute la partie. */
export interface ChercheurDeChemin {
  /**
   * Cherche le chemin le moins coûteux de la case `depart` à la case `arrivee`.
   *
   * Plusieurs chemins peuvent avoir le même coût : n'importe lequel convient.
   * Deux recherches de suite ne se polluent pas (même réponse, quel que soit
   * l'ordre des demandes).
   *
   * Erreurs :
   * - case qui n'est pas un nombre : TypeError « Brique 3 : une case doit être un nombre » ;
   * - case qui n'est pas un entier de 0 à largeur * hauteur - 1 : RangeError
   *   « Brique 3 : la case <c> est hors de la carte ».
   *
   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
   * ou case d'arrivée infranchissable)
   */
  chercher(depart: number, arrivee: number): Chemin | null;
}

/**
 * Fabrique de la brique 3 : reçoit la carte une fois, hors du tour. Les
 * tableaux de travail s'allouent ici, une seule fois : aucune recherche ne
 * remet à zéro un tableau de toute la carte.
 *
 * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; dimensions qui
 * ne sont pas des entiers d'au moins 1, nombre ou longueur de lignes faux, lettre
 * inconnue : RangeError, message qui commence par « Brique 3 : ».
 */
export type CreerChercheurDeChemin = (carte: Carte) => ChercheurDeChemin;

// --- Brique 4 : préparer un transfert entre deux villes (issue #6) -----------

/** Le choix d'objets d'un transfert. */
export interface ChoixTransfert {
  /** Indices des objets choisis dans `coffre.objets`, en ordre croissant, sans doublon. */
  indices: number[];
  /** Somme de leurs poids, en hectogrammes ; jamais plus que la capacité. */
  poidsTotal: number;
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep("""   * - case qui n'est pas un entier de 0 à largeur * hauteur - 1 : RangeError
   *   « Brique 3 : la case <c> est hors de la carte ».
   *
   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
   * ou case d'arrivée infranchissable)
   */""","""   * - case qui n'est pas un entier de 0 à largeur * hauteur - 1 : RangeError
   *   « Brique 3 : la case <c> est hors de la carte ». `-0` se lit comme la
   *   case 0 (c'est le même nombre pour JavaScript).
   *
   * @returns le chemin, ou null si le joueur est inatteignable (aucun chemin,
   * ou case d'arrivée infranchissable et différente du départ)
   */""")
rep(""" * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; dimensions qui
 * ne sont pas des entiers d'au moins 1, nombre ou longueur de lignes faux, lettre
 * inconnue : RangeError, message qui commence par « Brique 3 : ».""",""" * Erreurs : carte qui n'est pas un objet, ou dont `lignes` n'est pas un tableau
 * de chaînes : TypeError « Brique 3 : la carte est mal formée » ; largeur ou
 * hauteur qui n'est pas un nombre : TypeError ; qui n'est pas un entier d'au
 * moins 1, nombre ou longueur de lignes faux, lettre inconnue : RangeError ;
 * messages qui commencent par « Brique 3 : ».""")
open(p,"w",encoding="utf8").write(s)
EOF
sed -n '638,682p' src/contrat.ts
```

Résultat :

```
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
 *   la rareté ne sont pas lus.
 *
 * Erreurs, dans cet ordre :
 * - coffre qui n'est pas un objet avec un tableau `objets` : TypeError
 *   « Brique 4 : le coffre est mal formé » ;
 * - ville d'arrivée qui n'est pas une chaîne : TypeError
 *   « Brique 4 : la ville d'arrivée doit être une chaîne » ;
 * - capacité qui n'est pas un nombre : TypeError
 *   « Brique 4 : la capacité doit être un nombre » ;
 * - capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
 *   « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
 * - un objet sans valeur propre pour la ville d'arrivée (vérifier avec
 *   Object.hasOwn) : RangeError dont le message est exactement
 *   `Brique 4 : ville inconnue « ${villeArrivee} »` ;
 *   un coffre vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
 * - un objet mal formé (poids pas un entier d'au moins 1, valeur pas un entier
 *   d'au moins 0) : TypeError ou RangeError, message qui commence par
 *   « Brique 4 : l'objet d'indice <i> ».
 *
 * @param coffre le coffre du joueur dans la ville de départ
 * @param villeArrivee la ville où il revend
 * @param capacite la capacité de son inventaire, en hectogrammes
 */
export type ChoisirObjets = (
  coffre: Coffre,
  villeArrivee: string,
  capacite: number,
) => ChoixTransfert;

// =============================================================================
// Les pièces communes
// =============================================================================
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git fetch -q origin 2>&1 | tail -1; for b in $(git branch -r | grep -E "6|brique4" ); do git ls-tree -r --name-only $b | grep -q "src/brique4-transfert/valider.ts" && { echo "== $b"; git show $b:src/brique4-transfert/valider.ts | grep -nE "throw new|for \(|hasOwn" | head -30; }; done
```

Résultat :

```
== origin/feat/6-brique4-transfert
fatal: ambiguous argument 'origin/feat/6-brique4-transfertansfert/valider.ts': unknown revision or path not in the working tree.
Use '--' to separate paths from revisions, like this:
'git <command> [<revision>...] -- [<file>...]'
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git show "origin/feat/6-brique4-transfert:src/brique4-transfert/valider.ts" | grep -nE "throw new|for \(|hasOwn" | head -30
```

Résultat :

```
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
```

### Réponse de l'agent (15:08:05 UTC)

Matches the coordinator's order. Applying B5.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep(""" * Erreurs, dans cet ordre :
 * - coffre qui n'est pas un objet avec un tableau `objets` : TypeError
 *   « Brique 4 : le coffre est mal formé » ;
 * - ville d'arrivée qui n'est pas une chaîne : TypeError
 *   « Brique 4 : la ville d'arrivée doit être une chaîne » ;
 * - capacité qui n'est pas un nombre : TypeError
 *   « Brique 4 : la capacité doit être un nombre » ;
 * - capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
 *   « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
 * - un objet sans valeur propre pour la ville d'arrivée (vérifier avec
 *   Object.hasOwn) : RangeError dont le message est exactement
 *   `Brique 4 : ville inconnue « ${villeArrivee} »` ;
 *   un coffre vide n'a pas d'objet pour le dire, il rend donc un choix vide ;
 * - un objet mal formé (poids pas un entier d'au moins 1, valeur pas un entier
 *   d'au moins 0) : TypeError ou RangeError, message qui commence par
 *   « Brique 4 : l'objet d'indice <i> ».""",""" * Erreurs, dans cet ordre, toutes vérifiées avant tout calcul, même avec une
 * capacité nulle (c'est l'ordre propre de la brique 4) :
 * 1. coffre qui n'est pas un objet avec un tableau `objets` : TypeError
 *    « Brique 4 : le coffre est mal formé » ;
 * 2. ville d'arrivée qui n'est pas une chaîne : TypeError
 *    « Brique 4 : la ville d'arrivée doit être une chaîne » ;
 * 3. capacité qui n'est pas un nombre : TypeError
 *    « Brique 4 : la capacité doit être un nombre » ;
 * 4. capacité qui n'est pas un entier de 0 à CAPACITE_MAX : RangeError
 *    « Brique 4 : la capacité doit être un entier de 0 à 15500 hg » ;
 * 5. sur tout le coffre, un objet qui n'est pas un objet, ou dont `valeurs`
 *    n'est pas un objet : TypeError, message qui commence par
 *    « Brique 4 : l'objet d'indice <i> » ;
 * 6. un objet sans valeur propre pour la ville d'arrivée (vérifier avec
 *    Object.hasOwn) : RangeError dont le message est exactement
 *    `Brique 4 : ville inconnue « ${villeArrivee} »` ; un coffre vide n'a pas
 *    d'objet pour le dire, il rend donc un choix vide ;
 * 7. un poids qui n'est pas un entier d'au moins 1, ou une valeur dans la
 *    ville d'arrivée qui n'est pas un entier d'au moins 0 (les autres villes ne
 *    sont pas lues) : TypeError si ce n'est pas un nombre, RangeError sinon,
 *    message qui commence par « Brique 4 : l'objet d'indice <i> ».""")
open(p,"w",encoding="utf8").write(s)
EOF
grep -n "export interface Alea" -A30 src/contrat.ts | head -60
```

Résultat :

```
695:export interface Alea {
696-  /** Un réel dans [0, 1). Consomme un tirage. */
697-  reel(): number;
698-  /** Un entier de min à max, bornes comprises. Consomme un tirage. */
699-  entier(min: number, max: number): number;
700-  /** Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage. */
701-  chance(probabilite: number): boolean;
702-  /** Un élément de la liste, chacun avec la même chance. Consomme un tirage. */
703-  choisir<T>(liste: readonly T[]): T;
704-  /** Une copie mélangée de la liste ; la liste reçue n'est pas modifiée. */
705-  melanger<T>(liste: readonly T[]): T[];
706-  /**
707-   * Une valeur tirée selon son poids : choisirPondere(RARETES, [60, 28, 10, 2])
708-   * rend « commun » 60 fois sur 100. Un poids par valeur, nombre fini d'au moins
709-   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Longueurs
710-   * différentes, poids négatif ou somme nulle : RangeError. Consomme un tirage.
711-   */
712-  choisirPondere<T>(valeurs: readonly T[], poids: readonly number[]): T;
713-}
714-
715-// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
716-//
717-// Chaque module reçoit son propre flux d'aléa (creerAlea(graine, "brique1")...)
718-// et les volumes de l'échelle, et rend les objets à écrire. Il n'écrit aucun
719-// fichier lui-même : bench/generer.ts écrit chaque tableau dans FICHIERS[...].
720-// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
721-// présents dès la petite échelle.
722-
723-/** Ce que rend le générateur de la brique 1. */
724-export interface DonneesBrique1 {
725-  comptes: Compte[];
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep("""/**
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
  melanger<T>(liste: readonly T[]): T[];""","""/**
 * Un flux de nombres pseudo-aléatoires à graine : la seule source d'aléa permise.
 * Même graine et même nom de flux, même suite de tirages, sur toute machine.
 * Chaque appel consomme des tirages : changer l'ordre des appels change la suite.
 *
 * On l'obtient par creerAlea(graine, flux) (bench/generateur/alea.ts) : graine
 * qui n'est pas un nombre ou flux qui n'est pas une chaîne, TypeError ; graine
 * qui n'est pas un entier de 0 à 2^32 - 1 ou flux vide, RangeError. Toutes les
 * erreurs de l'aléa commencent par « Aléa : ».
 */
export interface Alea {
  /** Un réel dans [0, 1). Consomme un tirage. */
  reel(): number;
  /**
   * Un entier de min à max, bornes comprises. Consomme un tirage. Borne qui
   * n'est pas un nombre : TypeError ; borne non entière, min > max ou plus de
   * 2^32 valeurs possibles (un tirage n'a que 2^32 résultats) : RangeError.
   */
  entier(min: number, max: number): number;
  /**
   * Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage.
   * Pas un nombre : TypeError ; hors de [0, 1] (NaN compris) : RangeError.
   */
  chance(probabilite: number): boolean;
  /**
   * Un élément de la liste, chacun avec la même chance. Consomme un tirage.
   * Pas un tableau : TypeError ; liste vide : RangeError.
   */
  choisir<T>(liste: readonly T[]): T;
  /**
   * Une copie mélangée de la liste ; la liste reçue n'est pas modifiée.
   * Pas un tableau : TypeError.
   */
  melanger<T>(liste: readonly T[]): T[];""")
rep("""   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Longueurs
   * différentes, poids négatif ou somme nulle : RangeError. Consomme un tirage.""","""   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Pas un
   * tableau ou poids qui n'est pas un nombre : TypeError ; longueurs
   * différentes, poids négatif ou infini (NaN compris), somme nulle : RangeError.
   * Consomme un tirage.""")
rep("""// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
// présents dès la petite échelle.
""","""// Il n'utilise aucun algorithme des briques. Les cas limites du README sont
// présents dès la petite échelle.
//
// Ses erreurs suivent la règle commune, avec un message qui commence par
// « Générateur brique N : ». L'aléa se vérifie avant les volumes.
""")
open(p,"w",encoding="utf8").write(s)
EOF
grep -n "export type Mesurer" -B22 src/contrat.ts | head -30
```

Résultat :

```
802-  /** La médiane des durées. */
803-  medianeMs: number;
804-  /** Le 95e centile des durées. */
805-  centile95Ms: number;
806-  /** La somme de contrôle rendue par la fonction mesurée. */
807-  controle: number;
808-}
809-
810-/**
811- * Mesure une fonction : `echauffement` appels non chronométrés, puis
812- * `repetitions` appels chronométrés un par un, avec un passage du ramasse-miettes
813- * avant chacun quand Node est lancé avec --expose-gc (sinon le harness le dit).
814- *
815- * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
816- * pour que le moteur ne puisse pas supprimer un calcul dont personne ne lit le
817- * résultat. Elle doit rendre la même somme à chaque appel, sinon le harness
818- * lève une Error « Harness : <nom> ne rend pas la même somme de contrôle ».
819- *
820- * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
821- * échauffement ou répétitions hors de leurs bornes : RangeError ; messages qui
822- * commencent par « Harness : ».
823- */
824:export type Mesurer = (
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && b=$(git branch -r | grep -E "/feat/10" | head -1 | tr -d ' '); echo "$b"; git show "$b:bench/harness.ts" | grep -nE "throw new|controle|echauffement" | head -30
```

Résultat :

```
origin/feat/10-harness
52:    throw new TypeError(`Harness : la série doit être un tableau, reçu ${typeof valeurs}`);
55:    throw new RangeError("Harness : la série est vide, aucune statistique possible");
59:      throw new RangeError(
128:    throw new TypeError(`Harness : ${nom} doit être un nombre, reçu ${typeof valeur}`);
131:    throw new RangeError(
160:    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
163:    throw new RangeError(`Harness : ${nom} rend NaN, ce n'est pas une somme de contrôle`);
166:    throw new Error(`Harness : ${nom} ne rend pas la même somme de contrôle`);
172: * Mesure une fonction : `echauffement` appels non chronométrés, puis
200:    throw new TypeError(`Harness : le nom doit être une chaîne, reçu ${typeof nom}`);
203:    throw new TypeError(`Harness : la fonction de ${nom} n'est pas une fonction`);
206:    throw new TypeError(`Harness : les options de ${nom} doivent être un objet`);
208:  verifierEntier("echauffement", options.echauffement, 0);
217:  let controle: number | undefined;
218:  for (let i = 0; i < options.echauffement; i++) {
219:    controle = consommer(nom, fonction(), controle);
228:    controle = consommer(nom, somme, controle);
236:    // Au moins une répétition a eu lieu (vérifié plus haut) : controle est un nombre.
237:    controle: controle as number,
263:      throw new RangeError(`Harness : ${ou}, le nombre ${cellule} n'est pas fini`);
268:    throw new TypeError(`Harness : ${ou}, une cellule doit être un texte ou un nombre`);
271:    throw new RangeError(`Harness : ${ou}, la cellule contient « ; » ou un retour à la ligne`);
295:    throw new TypeError(`Harness : le dossier doit être une chaîne, reçu ${typeof dossier}`);
298:    throw new TypeError(
303:    throw new RangeError(`Harness : nom de fichier refusé (« ${nomFichier} »)`);
307:    throw new TypeError("Harness : l'en-tête doit être un tableau");
310:    throw new RangeError("Harness : l'en-tête est vide");
316:      throw new TypeError(`Harness : en-tête, colonne ${j + 1}, le nom doit être un texte`);
321:    throw new TypeError("Harness : les lignes doivent être un tableau");
328:      throw new TypeError(`Harness : la ligne ${i + 1} doit être un tableau`);
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep(""" * résultat. Elle doit rendre la même somme à chaque appel, sinon le harness
 * lève une Error « Harness : <nom> ne rend pas la même somme de contrôle ».
 *
 * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
 * échauffement ou répétitions hors de leurs bornes : RangeError ; messages qui
 * commencent par « Harness : ».""",""" * résultat. Elle doit rendre la même somme à chaque appel, échauffement
 * compris, sinon le harness lève une Error
 * « Harness : <nom> ne rend pas la même somme de contrôle ».
 *
 * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
 * échauffement ou répétitions hors de leurs bornes : RangeError ; somme de
 * contrôle qui n'est pas un nombre : TypeError ; somme NaN : RangeError ;
 * messages qui commencent par « Harness : ».""")
open(p,"w",encoding="utf8").write(s)
EOF
grep -n "La série reçue n'est pas modifiée" -A4 src/contrat.ts; grep -n "Erreurs : nom de fichier" -A7 src/contrat.ts
```

Résultat :

```
844: * La série reçue n'est pas modifiée (on trie une copie).
845- * Erreurs : pas un tableau, TypeError ; série vide ou valeur qui n'est pas un
846- * nombre fini, RangeError ; messages qui commencent par « Harness : ».
847- * Complexité : O(n log n), le tri.
848- */
862: * Erreurs : nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/
863- * (pas de « / », pas de « .. », finit par .csv), RangeError ; ligne qui n'a pas
864- * autant de cellules que l'en-tête, cellule qui contient « ; » ou un retour à la
865- * ligne, nombre qui n'est pas fini, RangeError ; messages qui commencent par
866- * « Harness : ».
867- *
868- * @param dossier le dossier où écrire (bench/resultats/ en vrai, un dossier
869- * temporaire en test)
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep(""" * Erreurs : pas un tableau, TypeError ; série vide ou valeur qui n'est pas un
 * nombre fini, RangeError ; messages qui commencent par « Harness : ».""",""" * Erreurs : pas un tableau, TypeError ; série vide, ou élément qui n'est pas un
 * nombre fini quel que soit son type ("3", null, NaN), RangeError : c'est une
 * exception à la règle commune, voulue telle quelle ; messages qui commencent
 * par « Harness : ».""")
rep(""" * Erreurs : nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\\.csv$/
 * (pas de « / », pas de « .. », finit par .csv), RangeError ; ligne qui n'a pas""",""" * Erreurs : nom de fichier qui n'est pas de la forme /^[A-Za-z0-9][A-Za-z0-9._-]*\\.csv$/
 * ou qui contient « .. » (pas de « / », a..b.csv est refusé, finit par .csv),
 * RangeError ; cellule qui n'est ni un texte ni un nombre, TypeError ; ligne qui n'a pas""")
open(p,"w",encoding="utf8").write(s)
EOF
grep -n "export interface BilanTour" -A60 src/contrat.ts
```

Résultat :

```
915:export interface BilanTour {
916-  /** Numéro du tour. */
917-  tour: number;
918-  /** Le temps passé dans chaque brique pendant ce tour, en millisecondes. */
919-  dureesMs: ParBrique;
920-  /**
921-   * Une somme de contrôle par brique, un entier : elle lit chaque résultat (le
922-   * moteur ne peut pas sauter le calcul) et se compare d'un lancement à l'autre.
923-   * Elle ne dépend que de ce que toutes les approches exactes rendent à
924-   * l'identique : les identifiants proposés dans l'ordre, les identifiants
925-   * déclenchés dans l'ordre, le coût du chemin (pas ses cases, -1 si
926-   * inatteignable), la valeur totale du choix (pas ses indices).
927-   */
928-  controles: ParBrique;
929-}
930-
931-/**
932- * Rejoue les tours et chronomètre chaque brique à part.
933- *
934- * Avant le tour 0, hors chronomètre : construire le chercheur de pseudo avec
935- * les comptes, l'objet des minuteries (puis y armer les minuteries de départ,
936- * dans l'ordre du fichier) et le chercheur de chemin avec la carte.
937- * Puis, pour chaque tour t, dans cet ordre, chaque étape chronométrée à part :
938- * 1. recherches : chercher chaque saisie du tour t ;
939- * 2. minuteries : appliquer les événements du tour t dans l'ordre du fichier,
940- *    puis declencherTour(t) ;
941- * 3. chemins : chercher chaque demande du tour t ;
942- * 4. transferts : choisirObjets(coffre désigné, villeArrivee, capacite) pour
943- *    chaque demande du tour t.
944- *
945- * @returns un bilan par tour, du tour 0 au dernier
946- */
947-export type RejouerTours = (
948-  donnees: DonneesJeu,
949-  briques: Briques,
950-  options: OptionsRejeu,
951-) => BilanTour[];
952-
953-/**
954- * Lit les fichiers FICHIERS d'un dossier data/<échelle>/ et vérifie leur forme.
955- * Erreurs : fichier absent ou JSON illisible, Error dont le message nomme le
956- * fichier ; contenu mal formé, TypeError ou RangeError qui nomme le fichier et
957- * l'élément fautif. Messages qui commencent par « Données : ».
958- */
959-export type ChargerDonnees = (dossier: string) => DonneesJeu;
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep("""  /**
   * Une somme de contrôle par brique, un entier : elle lit chaque résultat (le
   * moteur ne peut pas sauter le calcul) et se compare d'un lancement à l'autre.
   * Elle ne dépend que de ce que toutes les approches exactes rendent à
   * l'identique : les identifiants proposés dans l'ordre, les identifiants
   * déclenchés dans l'ordre, le coût du chemin (pas ses cases, -1 si
   * inatteignable), la valeur totale du choix (pas ses indices).
   */""","""  /**
   * Une somme de contrôle par brique, un entier de 0 à 2^32 - 1 : elle lit
   * chaque résultat (le moteur ne peut pas sauter le calcul) et se compare d'un
   * lancement à l'autre.
   *
   * La formule : on part de 0 et, pour chaque valeur entière x lue dans l'ordre,
   * somme = (Math.imul(somme, 31) + x) >>> 0. Multiplier par 31 avant d'ajouter
   * rend la somme sensible à l'ordre ; >>> 0 la garde sur 32 bits, exacte.
   * Les valeurs lues ne dépendent que de ce que toutes les approches exactes
   * rendent à l'identique :
   * - recherches : l'identifiant de chaque proposition, dans l'ordre rendu ;
   * - minuteries : chaque identifiant déclenché, dans l'ordre rendu ;
   * - chemins : le coût de chaque chemin (pas ses cases), -1 si inatteignable ;
   * - transferts : la valeur totale de chaque choix (pas ses indices).
   * Un tour sans travail pour une brique garde 0.
   */""")
rep(""" *    chaque demande du tour t.
 *
 * @returns un bilan par tour, du tour 0 au dernier
 */""",""" *    chaque demande du tour t.
 *
 * Erreurs, messages qui commencent par « Boucle des tours : » :
 * - options mal formées : TypeError ou RangeError, avant d'appeler aucune brique ;
 * - demande de transfert vers un coffre inconnu : erreur dès la préparation,
 *   avant le tour 0 ;
 * - une brique qui lève une erreur : erreur enveloppée qui dit le tour et la
 *   brique, l'erreur d'origine dans `cause`.
 *
 * @returns un bilan par tour, du tour 0 au dernier
 */""")
rep("""/**
 * Lit les fichiers FICHIERS d'un dossier data/<échelle>/ et vérifie leur forme.
 * Erreurs : fichier absent ou JSON illisible, Error dont le message nomme le
 * fichier ; contenu mal formé, TypeError ou RangeError qui nomme le fichier et
 * l'élément fautif. Messages qui commencent par « Données : ».
 */""","""/**
 * Lit les fichiers FICHIERS d'un dossier data/<échelle>/ et vérifie leur forme.
 * Erreurs, messages qui commencent par « Données : » et nomment le fichier :
 * fichier absent ou JSON illisible, Error ; contenu mal formé, TypeError ou
 * RangeError selon la règle commune, avec l'indice de l'élément fautif.
 */""")
open(p,"w",encoding="utf8").write(s)
EOF
npx biome check --write src/contrat.ts 2>&1 | tail -1; npm run verifier 2>&1 | grep -E "error|✖|ℹ (tests|pass|fail)|all files" | head
```

Résultat :

```
Checked 1 file in 28ms. No fixes applied.
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.80 |    97.73 |  100.00 |
[This command modified 1 file you've previously read: src/contrat.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git add src/contrat.ts && git commit -q -F - <<'EOF'
docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés

Corrige les six contradictions relevées en relecture (PR #17), sans
changer aucune signature :
- règle commune : type puis valeur de chaque argument, puis l'état ; une
  pièce qui donne son propre ordre l'emporte ;
- brique 2 : l'état de la minuterie avant l'échéance déjà passée ;
- brique 3 : départ égal à l'arrivée, coût 0 même sur une case
  infranchissable ; -0 se lit comme la case 0 ; une dimension qui n'est
  pas un nombre donne une TypeError ;
- brique 4 : l'ordre réel des vérifications, toutes avant le calcul ;
- harness : élément de série non fini, RangeError quel que soit son
  type ; « .. » refusé dans un nom de fichier ; somme de contrôle.
Précise aussi la formule de la somme de contrôle et les erreurs de la
boucle des tours, du chargement, des modules du générateur et de
l'aléa ; la limite de 32 caractères de la brique 1 et la place à part de
pg_trgm.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -1
```

Résultat :

```
71d7947 docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && grep -n "horloge" src/contrat.ts && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep("""   * La formule : on part de 0 et, pour chaque valeur entière x lue dans l'ordre,
   * somme = (Math.imul(somme, 31) + x) >>> 0. Multiplier par 31 avant d'ajouter
   * rend la somme sensible à l'ordre ; >>> 0 la garde sur 32 bits, exacte.""","""   * La formule : on part de 0 et, pour chaque valeur entière x lue dans l'ordre,
   * somme = (Math.imul(somme + 1, 31) + x) >>> 0. Multiplier par 31 avant
   * d'ajouter rend la somme sensible à l'ordre ; le « + 1 » fait que chaque
   * valeur lue la change, même 0 (sans lui, [0, 5] et [5] se confondraient, et
   * un seul résultat nul ressemblerait à un tour sans travail) ; >>> 0 la garde
   * sur 32 bits, exacte. Exemples à refaire à la main : [] donne 0, [0] donne
   * 31, [5] donne 36, [0, 5] donne 997, [-1] donne 30.""")
open(p,"w",encoding="utf8").write(s)
EOF
sed -n '/export interface OptionsRejeu/,/^}/p' src/contrat.ts
```

Résultat :

```
899:/** Comment rejouer : combien de tours, avec quelle horloge. */
908:   * L'horloge, en millisecondes : () => performance.now() en vrai, une fausse
909:   * horloge en test pour connaître les durées à l'avance.
911:  horloge: () => number;
export interface OptionsRejeu {
  /**
   * Nombre de tours à rejouer, entier d'au moins 1 : NOMBRE_TOURS en vrai, moins
   * en test. Les tours vont de 0 à tours - 1 ; les données des tours suivants
   * sont ignorées.
   */
  tours: number;
  /**
   * L'horloge, en millisecondes : () => performance.now() en vrai, une fausse
   * horloge en test pour connaître les durées à l'avance.
   */
  horloge: () => number;
}
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
old="""  /**
   * L'horloge, en millisecondes : () => performance.now() en vrai, une fausse
   * horloge en test pour connaître les durées à l'avance.
   */
  horloge: () => number;"""
new="""  /**
   * L'horloge, en millisecondes, facultative : performance.now par défaut ; une
   * fausse horloge en test pour connaître les durées à l'avance.
   */
  horloge?: () => number;"""
assert s.count(old)==1
s=s.replace(old,new)
open(p,"w",encoding="utf8").write(s)
EOF
npm run verifier 2>&1 | grep -E "error|✖|ℹ (tests|pass|fail)|all files" | head && git add src/contrat.ts && git commit -q -F - <<'EOF'
fix(contrat): somme de contrôle sensible aux zéros, horloge facultative

Avec somme = (Math.imul(somme, 31) + x) >>> 0, un 0 en tête ne changeait
rien : [0, 5] et [5] donnaient la même somme, et un seul résultat nul
ressemblait à un tour sans travail. La formule devient
(Math.imul(somme + 1, 31) + x) >>> 0, avec cinq exemples calculables à
la main. L'horloge d'OptionsRejeu est facultative, performance.now par
défaut, comme dans la boucle des tours.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -1
```

Résultat :

```
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.81 |    97.73 |  100.00 | 
41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="src/contrat.ts"
s=open(p,encoding="utf8").read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
rep("""export const CAPACITE_MAX = 15_500;
""","""export const CAPACITE_MAX = 15_500;

/**
 * Le plus grand poids permis pour un objet, en hectogrammes (100 tonnes).
 *
 * Pourquoi un plafond, avec VALEUR_MAX_OBJET : le glouton compare deux ratios
 * par un produit en croix (valeur de a x poids de b), et la programmation
 * dynamique additionne des valeurs. Avec ces deux bornes, tout produit en croix
 * vaut au plus 10^12 et toute somme d'un coffre au plus 2^32 objets x 10^6 :
 * tout reste un entier exact, sous 2^53. Sans elles, des valeurs proches du plus
 * grand entier sûr fausseraient l'ordre du glouton sans aucune erreur. Les
 * valeurs du jeu sont très en dessous : un légendaire de 35 kg (350 hg) vaut
 * moins de 10 000 pièces d'or.
 */
export const POIDS_MAX_OBJET = 1_000_000;

/** La plus grande valeur permise pour un objet, en pièces d'or (voir POIDS_MAX_OBJET). */
export const VALEUR_MAX_OBJET = 1_000_000;
""")
rep("""  /** Poids en hectogrammes, entier d'au moins 1. */
  poids: number;""","""  /** Poids en hectogrammes, entier de 1 à POIDS_MAX_OBJET. */
  poids: number;""")
rep("""   * La valeur de revente dans chaque ville, en pièces d'or entières d'au moins 0 :
   * le nom de la ville donne la valeur. Elle n'est jamais égale au poids.""","""   * La valeur de revente dans chaque ville, en pièces d'or, entier de 0 à
   * VALEUR_MAX_OBJET : le nom de la ville donne la valeur. Elle n'est jamais
   * égale au poids.""")
rep(""" * 7. un poids qui n'est pas un entier d'au moins 1, ou une valeur dans la
 *    ville d'arrivée qui n'est pas un entier d'au moins 0 (les autres villes ne
 *    sont pas lues) : TypeError si ce n'est pas un nombre, RangeError sinon,
 *    message qui commence par « Brique 4 : l'objet d'indice <i> ».""",""" * 7. un poids qui n'est pas un entier de 1 à POIDS_MAX_OBJET, ou une valeur
 *    dans la ville d'arrivée qui n'est pas un entier de 0 à VALEUR_MAX_OBJET
 *    (les autres villes ne sont pas lues) : TypeError si ce n'est pas un nombre,
 *    RangeError sinon, message qui commence par « Brique 4 : l'objet d'indice <i> ».""")
open(p,"w",encoding="utf8").write(s)
EOF
npx biome check --write src/contrat.ts | tail -1; npm run verifier 2>&1 | grep -E "error|✖|ℹ (tests|pass|fail)|all files" | head && git add src/contrat.ts && git commit -q -F - <<'EOF'
feat(contrat): plafonds de poids et de valeur de la brique 4

POIDS_MAX_OBJET (10^6 hg) et VALEUR_MAX_OBJET (10^6 pièces d'or), avec
leur RangeError dans la liste des erreurs de la brique 4. Avec ces
bornes, les produits en croix du glouton (au plus 10^12) et les sommes
d'un coffre restent des entiers exacts, sous 2^53 ; sans elles, des
valeurs proches du plus grand entier sûr faussent l'ordre du glouton
sans erreur. Décision de l'orchestrateur, sur mandat de l'équipe.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git log --oneline -1
```

Résultat :

```
Checked 1 file in 5ms. No fixes applied.
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.82 |    97.73 |  100.00 | 
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
[This command modified 1 file you've previously read: src/contrat.ts. Call Read before editing.]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && python3 - <<'EOF'
p="tsconfig.json"
s=open(p,encoding="utf8").read()
old='    "noUncheckedIndexedAccess": true,\n'
assert s.count(old)==1
s=s.replace(old,"")
open(p,"w",encoding="utf8").write(s)
p="CLAUDE.md"
s=open(p,encoding="utf8").read()
old="- TypeScript avec `tsx`, Node 24, tests avec `node:test`.\n"
assert s.count(old)==1
s=s.replace(old,"- TypeScript, Node 24 : les scripts (`generer`, `bench`, `tout`) passent par `tsx` ; les tests (`node:test`) passent par Node seul, qui retire lui-même les types, pour une couverture juste.\n")
open(p,"w",encoding="utf8").write(s)
EOF
git diff --stat && npm run verifier > <tmp-session>/scratchpad/vert3.txt 2>&1; echo "verifier=$?"
```

Résultat :

```
 CLAUDE.md     | 2 +-
 tsconfig.json | 1 -
 2 files changed, 1 insertion(+), 2 deletions(-)
verifier=0
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-2" && git add tsconfig.json CLAUDE.md && git commit -q -F - <<'EOF'
chore(socle): retrait de noUncheckedIndexedAccess

Dans du code algorithmique sur des tableaux dont les indices sont bornés
par la boucle, l'option a forcé une quarantaine de conversions « as » et
des gardes « === undefined » jusque dans des boucles chaudes, sans rien
protéger à l'exécution, contre la règle du projet « du code simple, que
le responsable peut modifier en direct ». Les conversions déjà écrites
restent valides ; chaque responsable les retirera dans son dossier.

CLAUDE.md dit aussi que les scripts passent par tsx et les tests par
Node seul, pour une couverture juste.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git push 2>&1 | tail -1; git log --oneline -5; S=<tmp-session>/scratchpad/vert3.txt; grep -E "^> |Checked|^ℹ (tests|suites|pass|fail)|all files" $S
```

Résultat :

```
   7199291..b3cdf1d  feat/2-contrat-briques-vides -> feat/2-contrat-briques-vides
b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
71d7947 docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés
7199291 feat(commande): commande unique npm run tout et scripts
> nuit-blanche-studio@1.0.0 verifier
> npm run lint && npm run types && npm test
> nuit-blanche-studio@1.0.0 lint
> biome check .
Checked 23 files in 7ms. No fixes applied.
> nuit-blanche-studio@1.0.0 types
> tsc --noEmit
> nuit-blanche-studio@1.0.0 test
> node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts"
ℹ tests 71
ℹ suites 21
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.82 |    97.73 |  100.00 |
```

### Réponse de l'agent (15:10:23 UTC)

Toutes les demandes de relecture sont appliquées et poussées sur `feat/2-contrat-briques-vides`, y compris la nouvelle formule de la somme de contrôle. `npm run verifier` est vert.

## `git log --oneline -5`

```
b3cdf1d chore(socle): retrait de noUncheckedIndexedAccess
da77e9f feat(contrat): plafonds de poids et de valeur de la brique 4
41bb794 fix(contrat): somme de contrôle sensible aux zéros, horloge facultative
71d7947 docs(contrat): ordre des vérifications, cas limites et somme de contrôle précisés
7199291 feat(commande): commande unique npm run tout et scripts
```

L'ancienne formule était déjà commitée dans 71d7947 quand ta correction est arrivée. Comme demandé, 41bb794 la corrige par un commit de plus, sans `--amend`.

## Sortie de `npm run verifier`

```
> biome check .
Checked 23 files in 7ms. No fixes applied.
> tsc --noEmit
> node --test --test-reporter=spec --experimental-test-coverage … "tests/**/*.test.ts"
ℹ tests 71
ℹ suites 21
ℹ pass 71
ℹ fail 0
ℹ all files            |  98.82 |    97.73 |  100.00 |
```

## Ce qui a été appliqué

**A. Les six contradictions**
- **B1** : la règle commune dit maintenant : type puis valeur de chaque argument, dans l'ordre des paramètres, puis l'état. Quand une pièce donne son propre ordre (briques 2 et 4), c'est le sien qui compte.
- **B2** : l'ordre de la brique 2 et ses deux conséquences sont écrits. Reporter une minuterie absente rend `false` même avec une échéance passée ; armer une minuterie en cours lève « déjà en cours ».
- **B3** : départ égal à l'arrivée donne `[depart]` et le coût 0, même sur une case infranchissable. `null` n'est rendu que pour une arrivée infranchissable différente du départ, et `-0` se lit comme la case 0.
- **B4** : une dimension de la carte qui n'est pas un nombre donne une `TypeError`, une valeur non permise une `RangeError`.
- **B5** : la liste des erreurs de la brique 4 est numérotée de 1 à 7. J'ai vérifié sur la branche `origin/feat/6-brique4-transfert` : c'est le même ordre que `valider.ts`.
- **B6** :
  - un élément de série qui n'est pas un nombre fini donne une `RangeError` quel que soit son type, écrit comme exception à la règle commune ;
  - « .. » est refusé dans un nom de fichier, avec l'exemple `a..b.csv` ;
  - une somme de contrôle qui n'est pas un nombre donne une `TypeError`, `NaN` une `RangeError`.

**B. Les plafonds de la brique 4** : `POIDS_MAX_OBJET = 1_000_000` et `VALEUR_MAX_OBJET = 1_000_000`, avec la raison des 2^53 en commentaire et leur `RangeError` au point 7 de la liste.

**C. La boucle des tours**
- La formule est maintenant `(Math.imul(somme + 1, 31) + x) >>> 0`, avec les cinq exemples : `[]` donne 0, `[0]` 31, `[5]` 36, `[0, 5]` 997, `[-1]` 30. J'ai refait les cinq calculs à la main.
- Les valeurs lues par brique sont écrites, -1 pour un joueur inatteignable, et un tour sans travail garde 0.
- Les erreurs de `rejouerTours` commencent par « Boucle des tours : » et celles de `chargerDonnees` par « Données : ».
- L'horloge d'`OptionsRejeu` est facultative, `performance.now` par défaut. C'est le seul changement de type de ce lot : il ne casse aucun appel existant, `tout.ts` continue de passer son horloge.

**D. Le générateur et l'aléa** : les erreurs des modules commencent par « Générateur brique N : », l'aléa se vérifie avant les volumes. Les erreurs de `creerAlea` et de chaque méthode d'`Alea` sont documentées.

**E. La brique 1** : la limite de 32 caractères se compte avant la mise en minuscules, avec l'exemple « İ ». La phrase sur pg_trgm est ajoutée.

**F. Le socle** : `noUncheckedIndexedAccess` est retiré de `tsconfig.json`, avec la raison dans le message du commit. La ligne de `CLAUDE.md` dit maintenant que les scripts passent par `tsx` et les tests par Node seul.

## Ce que je n'ai pas appliqué, ou pas comme proposé

- **`VALEUR_MAX_OBJET` vaut 10^6, pas 10^9** : j'ai suivi ta décision plutôt que la proposition R1 du relecteur.
- **Les conversions `as` de mes propres fichiers restent** (`alea.ts`, `generer.ts`, `tout.ts`). Elles sont devenues inutiles mais restent valides. Je ne les ai pas retirées pour ne pas toucher au code dans un lot de texte.
- **Les points « À reporter » du relecteur ne sont pas traités**, faute de demande et de temps :
  - le README (moyenne et grande à marquer « prévues au sprint 2 ») et le lanceur de `npm run bench`, qui relèvent de #11 et #10 ;
  - l'écart de 786 millions de tirages entre deux flux, à noter dans le commentaire de l'aléa ;
  - les fichiers en trop que `ecrireDonnees` ne supprime pas ;
  - `Object.freeze` sur les constantes ;
  - `CAPACITE_MAX` tirée de `CAPACITE_MONTURE.boeuf`.
- **La case DoD « conversations exportées » de la pull request reste à cocher** : ce n'est pas un changement de code.
