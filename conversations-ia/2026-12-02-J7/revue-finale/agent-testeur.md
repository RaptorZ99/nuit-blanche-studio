# Conversation IA - agent testeur (Claude Opus 5.5)

- Agent : agent testeur (Claude Opus 5.5)
- Effort : xhigh
- Issue : revue finale de la séance - constats devenus les issues #24 à #31
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:25:11 UTC)

Tu joues **le testeur** d'un projet scolaire de M2 (EFREI Bordeaux, cours d'algorithmie comparative). Après la remise, un testeur essaiera de casser le code de l'équipe : cas limites, failles, incohérences, hypothèses non vérifiées. Fais-le avant lui, aujourd'hui, pour que l'équipe corrige ce qui peut l'être ce soir. Tu n'es l'auteur de rien et tu ne ménages personne. Le temps est compté : vise 12 minutes, et rends d'abord les problèmes les plus graves.

## Le projet

Dépôt `RaptorZ99/nuit-blanche-studio`. Le client fictif, Nuit Blanche Studio, exploite un jeu en ligne et demande : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? » L'équipe livre une simulation côté serveur : quatre briques algorithmiques (retrouver un joueur par son pseudo, déclencher des minuteries, trouver le chemin d'un monstre, choisir les objets d'un transfert), un générateur de données à graine, un harness de mesure, et une boucle qui rejoue 400 tours.

## Où travailler

Un clone neuf de `main`, déjà installé (`npm ci` fait) :
`<tmp-session>/scratchpad/testeur/depot`
Tes scripts d'essai vont dans le dossier voisin `…/scratchpad/testeur/essais` (ils peuvent importer le code du clone par son chemin absolu ; lance-les avec `node` : Node 24 lit le TypeScript sans outil). Tu peux faire ce que tu veux dans ce clone (générer des données, casser des fichiers, lancer les commandes), mais tu ne commites rien, tu ne pousses rien, tu n'ouvres ni issue ni pull request : tu me rends une liste, je crée les issues.

Ce qui est sur `main` à cet instant : le socle (tests, lint, CI), le contrat `src/contrat.ts`, les quatre briques (`src/brique1-recherche` à `src/brique4-transfert`, une approche chacune), tout le générateur (`bench/generer.ts`, `bench/generateur/`), le harness (`bench/harness.ts`), la commande unique `bench/tout.ts`. **La boucle des tours (`src/serveur/`) est encore vide sur `main`** : elle est dans une pull request en cours, avec la fin de la commande unique et le README ; `npm run tout -- petite` s'arrête donc aujourd'hui à l'étape des mesures. Ne compte pas cela comme un problème.

## Les références (à lire d'abord, dans le clone)

`CAHIER_DES_CHARGES.md` (les critères d'acceptation de chaque brique, les volumes, les données), `FICHE_DE_CADRAGE.md` (les approches, les prédictions, les instances de référence, le premier sprint), `README.md` (ce qui rend les données réalistes, les cas limites), `CLAUDE.md` (les règles du code et les pièges déjà repérés), `CONTRIBUTING.md`, `BACKLOG.md`, puis `src/contrat.ts`.

Ce que la séance d'aujourd'hui devait produire (consignes du cours pour ce soir) : la commande unique du README tourne sur la petite échelle, sur un autre poste que celui qui l'a écrite ; le générateur produit la petite échelle avec sa graine ; chaque brique a au moins une approche branchée, même la plus naïve ; le test de la brique 4 tourne sur l'instance de référence ; le BACKLOG dit ce qui reste. **Pas aujourd'hui** : les deux approches de chaque brique, les mesures aux trois échelles, les ADR.

## Ce que tu cherches

1. **Les critères d'acceptation du cahier des charges, vérifiés sur les vraies données de la petite échelle** (`npm run generer -- 2026 petite`, puis tes scripts) : c'est là qu'un testeur fera le plus mal.
   - Brique 1 : le bon compte figure-t-il parmi les 10 propositions pour au moins 95 saisies avec faute sur 100 ? Mesure le rappel sur les saisies de nature « faute », et à part sur celles qui ne sont pas une simple faute de majuscule.
   - Brique 2 : en rejouant les 400 tours avec la vraie brique (événements du tour puis déclenchement), une minuterie se déclenche-t-elle en avance, en retard ou deux fois ? Compare à un modèle naïf à toi. La brique lève-t-elle une erreur sur les données du générateur ?
   - Brique 3 : sur les 8 000 demandes, chaque chemin rendu est-il le moins coûteux (compare à une méthode naïve à toi sur un échantillon), chaque joueur inatteignable est-il signalé ?
   - Brique 4 : sur les 200 transferts, la valeur du glouton atteint-elle 95 % de la meilleure valeur pour 95 transferts sur 100 (calcule la meilleure valeur par programmation dynamique dans ton script) ?
   Donne les chiffres. Un critère non tenu par l'approche A n'est pas une faute de code (la fiche le prédit parfois) : dis seulement ce que tu mesures.
2. **Les données générées passent-elles la validation des briques ?** Pseudos, carte, coffres (les plafonds du contrat), événements : une donnée que le générateur écrit et qu'une brique refuse est une vraie faute.
3. **Casser chaque pièce par son interface publique** : valeurs `null`, `undefined`, négatives, énormes, `NaN`, `-0`, chaînes à la place de nombres, tableaux à trous, objets piégés (`__proto__`, `constructor`, `toString` comme clé de ville ou comme lettre de terrain), très grands volumes. Cherche les plantages sans message de la pièce, les résultats faux sans erreur, les boucles sans fin, les allocations démesurées.
4. **La reproductibilité** : même graine, mêmes fichiers à l'octet près, dans deux processus ; une lecture d'horloge ou un tirage sans graine caché ; un ordre qui dépend d'un `Set`, d'un `Map` ou d'un tri instable.
5. **Les commandes** : `npm test`, `npm run verifier`, `npm run generer` (bons et mauvais arguments, depuis un autre dossier), `npm run bench`, `npm run tout`. Messages, codes de sortie, fichiers laissés derrière.
6. **Les écarts avec le cadrage** : une approche, un seuil, un volume, une constante qui ne serait pas celui du cahier des charges ou de la fiche ; une promesse du README que le code ne tient pas ; une règle de `CLAUDE.md` ou de `CONTRIBUTING.md` que le dépôt enfreint ; une instance de référence qui ne contient pas ce que la fiche décrit.
7. **Ce qu'un jury relèverait à l'oral** : un commentaire faux (une complexité, une justification), une fonction sans explication, du code mort, une conversion de type qui cache un vrai risque.
8. **La chaîne de confiance** : la CI protège-t-elle vraiment (`.github/workflows/ci.yml`, la protection de `main` : `gh api repos/RaptorZ99/nuit-blanche-studio/branches/main/protection`), le seuil de couverture peut-il être contourné, un test peut-il passer sans rien vérifier ?

## Ce que tu me rends

Une liste numérotée de problèmes, du plus grave au moins grave, chacun avec :
- un titre court ;
- la gravité : **A** (faux résultat, plantage sur une entrée valide, critère de ce soir non tenu, écart avec le cadrage), **B** (robustesse face à une entrée mal formée, message d'erreur, documentation fausse), **C** (amélioration, pédagogie) ;
- la preuve : la commande ou le script lancé et sa sortie, le fichier et la ligne ;
- la référence du cadrage concernée ;
- une correction proposée en une phrase, et si elle tient en quelques minutes ou non.

Puis, à part : les chiffres mesurés au point 1 (rappel, déclenchements, optimalité, qualité du glouton), ce que tu as essayé sans rien casser (en une ligne par pièce), et ce que tu n'as pas eu le temps de regarder. Sois factuel : ne signale que ce que tu as reproduit, et dis-le quand tu supposes.

### Outil : Bash

```bash
D=<tmp-session>/scratchpad/testeur; cd $D/depot && git log --oneline -3 && ls -la && find src bench tests -type f | grep -v node_modules | xargs wc -l && cat package.json && mkdir -p $D/essais
```

Résultat :

```
af7a514 Fusion de la PR #22 : générateur des briques 1 et 2, comptes, recherches, minuteries (#7)
09aec18 Merge branch 'main' into feat/7-generateur-comptes-minuteries
decfe03 Fusion de la PR #15 : brique 4, instance de référence et glouton par ratio (#6)
total 224
drwxr-xr-x  23 ~  wheel    736  2 déc.  16:24 .
drwxr-xr-x   4 ~  wheel    128  2 déc.  16:24 ..
drwxr-xr-x  12 ~  wheel    384  2 déc.  16:24 .git
drwxr-xr-x   4 ~  wheel    128  2 déc.  16:24 .github
-rw-r--r--   1 ~  wheel     39  2 déc.  16:24 .gitignore
drwxr-xr-x   3 ~  wheel     96  2 déc.  16:24 adr
-rw-r--r--   1 ~  wheel   2791  2 déc.  16:24 BACKLOG.md
drwxr-xr-x   7 ~  wheel    224  2 déc.  16:24 bench
-rw-r--r--   1 ~  wheel    826  2 déc.  16:24 biome.json
-rw-r--r--   1 ~  wheel   9473  2 déc.  16:24 CAHIER_DES_CHARGES.md
-rw-r--r--   1 ~  wheel   5443  2 déc.  16:24 CLAUDE.md
-rw-r--r--   1 ~  wheel   6179  2 déc.  16:24 CONTRIBUTING.md
drwxr-xr-x   4 ~  wheel    128  2 déc.  16:24 conversations-ia
drwxr-xr-x   3 ~  wheel     96  2 déc.  16:24 docs
-rw-r--r--   1 ~  wheel  12741  2 déc.  16:24 FICHE_DE_CADRAGE.md
-rw-r--r--   1 ~  wheel   1497  2 déc.  16:24 JOURNAL_IA.md
drwxr-xr-x  13 ~  wheel    416  2 déc.  16:24 node_modules
-rw-r--r--   1 ~  wheel  34941  2 déc.  16:24 package-lock.json
-rw-r--r--   1 ~  wheel   1037  2 déc.  16:24 package.json
-rw-r--r--   1 ~  wheel   4670  2 déc.  16:24 README.md
drwxr-xr-x   9 ~  wheel    288  2 déc.  16:24 src
drwxr-xr-x  16 ~  wheel    512  2 déc.  16:24 tests
-rw-r--r--   1 ~  wheel    476  2 déc.  16:24 tsconfig.json
      29 src/a-implementer.ts
     996 src/contrat.ts
     397 bench/harness.ts
     290 bench/tout.ts
     309 bench/generer.ts
     592 tests/generateur-brique4.test.ts
     275 tests/generer.test.ts
     599 tests/brique1.test.ts
     555 tests/brique3.test.ts
     612 tests/brique2.test.ts
     263 tests/tout.test.ts
     259 tests/alea.test.ts
     547 tests/generateur-brique3.test.ts
     497 tests/generateur-brique2.test.ts
     738 tests/brique4.test.ts
     599 tests/harness.test.ts
     243 tests/depot.test.ts
      40 tests/a-implementer.test.ts
     403 tests/generateur-brique1.test.ts
       0 bench/resultats/.gitkeep
     583 bench/generateur/brique3.ts
     441 bench/generateur/brique2.ts
     246 bench/generateur/alea.ts
     476 bench/generateur/brique1.ts
     511 bench/generateur/brique4.ts
      15 src/brique3-chemins/index.ts
     360 src/brique3-chemins/dijkstra.ts
     132 src/brique4-transfert/glouton.ts
      18 src/brique4-transfert/index.ts
     106 src/brique4-transfert/valider.ts
      20 src/serveur/index.ts
     260 src/brique1-recherche/levenshtein.ts
      15 src/brique1-recherche/index.ts
     246 src/brique2-minuteries/tas.ts
      15 src/brique2-minuteries/index.ts
   11687 total
{
  "name": "nuit-blanche-studio",
  "version": "1.0.0",
  "private": true,
  "description": "Simulation du serveur de Terres d'Estuaire : quatre briques algorithmiques mesurées. Algorithmie compara
[… 836 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && time npm run generer -- 2026 petite 2>&1 | tail -20; ls -la data/petite; shasum data/petite/*
```

Résultat :

```
> nuit-blanche-studio@1.0.0 generer
> tsx bench/generer.ts 2026 petite

données de l'échelle petite, graine 2026 : 8 fichiers dans data/petite/
npm run generer -- 2026 petite 2>&1  0,45s user 0,09s system 70% cpu 0,769 total
tail -20  0,00s user 0,00s system 0% cpu 0,769 total
total 21616
drwxr-xr-x  10 ~  wheel      320  2 déc.  16:25 .
drwxr-xr-x   3 ~  wheel       96  2 déc.  16:25 ..
-rw-r--r--   1 ~  wheel    17465  2 déc.  16:25 carte.json
-rw-r--r--   1 ~  wheel   882213  2 déc.  16:25 coffres.json
-rw-r--r--   1 ~  wheel  1886273  2 déc.  16:25 comptes.json
-rw-r--r--   1 ~  wheel   528278  2 déc.  16:25 demandes-chemin.json
-rw-r--r--   1 ~  wheel    20796  2 déc.  16:25 demandes-transfert.json
-rw-r--r--   1 ~  wheel  4614376  2 déc.  16:25 evenements-minuterie.json
-rw-r--r--   1 ~  wheel  3095555  2 déc.  16:25 minuteries-depart.json
-rw-r--r--   1 ~  wheel     5943  2 déc.  16:25 recherches.json
7d4fcb17a9f67f6f39f5805bfeca5462f5d0fafb  data/petite/carte.json
a49bcb8a0116894d28a3d0d2a300ab44e7a86fca  data/petite/coffres.json
ca0a322b3360e0b1d415dedd9d2db7d20cbba289  data/petite/comptes.json
7f333da3c68369e29210a08499f4720d6ff76d6e  data/petite/demandes-chemin.json
4557f72e27bd5974744dd84459908d913798fab8  data/petite/demandes-transfert.json
de6c79b91aac9e2a1fe9cb98b7975eece17c7f73  data/petite/evenements-minuterie.json
6236a52ed75029ec4c6af195b9c6a68d7e7c5e07  data/petite/minuteries-depart.json
3e7ed8abc72db01326f6be73672ad389c1c43ee8  data/petite/recherches.json
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/testeur/depot/CAHIER_DES_CHARGES.md`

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

Fichier : `<tmp-session>/scratchpad/testeur/depot/FICHE_DE_CADRAGE.md`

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

Fichier : `<tmp-session>/scratchpad/testeur/depot/README.md`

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

Fichier : `<tmp-session>/scratchpad/testeur/depot/src/contrat.ts`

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
26	// - Les arguments se vérifient dans l'ordre des paramètres, le type puis la
27	//   valeur de chacun ; viennent ensuite les vérifications d'état (déjà en
28	//   cours, déjà passée). La première faute trouvée donne l'erreur. Quand une
29	//   pièce donne plus bas son propre ordre (brique 2, brique 4), c'est le sien
30	//   qui compte.
31	// - Les chaînes se comparent avec < et > de JavaScript (ordre des codes de
32	//   caractères), jamais avec localeCompare, qui dépend de la langue de la machine.
33	// - Une pièce ne modifie jamais ce qu'on lui passe (tableaux, objets).
34	
35	// =============================================================================
36	// Les constantes du cadrage
37	// =============================================================================
38	
39	/** La graine du projet (CLAUDE.md) : même graine, mêmes fichiers de données. */
40	export const GRAINE = 2026;
41	
42	/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
43	export const NOMBRE_TOURS = 400;
44	
45	/** Le serveur recalcule le monde vingt fois par seconde. */
46	export const TOURS_PAR_SECONDE = 20;
47	
48	/** Durée d'un tour, en millisecondes : 1 000 / 20. */
49	export const DUREE_TOUR_MS = 50;
50	
51	/**
52	 * Une valeur par brique : un temps, un budget, une somme de contrôle...
53	 *
54	 * Les quatre clés suivent l'ordre du tour : les reche
[… 42201 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/testeur/depot/src/brique2-minuteries/tas.ts`

Résultat :

```
1	// Brique 2, approche A : le tas binaire avec entrées périmées (issue #4).
2	// Responsable : Louis Scarfone. Cadrage : FICHE_DE_CADRAGE.md §4, brique 2.
3	//
4	// L'idée. Les minuteries attendent dans un tas binaire : un tableau qu'on lit
5	// comme un arbre (les enfants de la case i sont les cases 2i + 1 et 2i + 2), où
6	// chaque parent passe avant ses enfants. La racine, case 0, est donc toujours
7	// la prochaine à sortir : la plus petite échéance, et à échéance égale le plus
8	// petit rang d'armement.
9	//
10	// Le problème du report et de l'annulation. Retrouver une minuterie au milieu
11	// du tas pour la déplacer ou l'enlever coûterait cher. On ne la cherche pas :
12	// - chaque minuterie en cours a une version, un numéro qui change à chaque
13	//   armement et à chaque report ;
14	// - armer ou reporter pousse une nouvelle entrée dans le tas, avec la nouvelle
15	//   version : les anciennes entrées de la minuterie deviennent périmées ;
16	// - annuler retire seulement la minuterie de la liste des minuteries en cours,
17	//   sans toucher au tas : toutes ses entrées deviennent périmées ;
18	// - à la sortie, une entrée dont la minuterie n'est plus en cours, ou dont la
19	//   version n'est plus la bonne, est sautée.
20	// Une minuterie n'a donc jamais qu'une seule entrée valide à la fois : elle ne
21	// peut pas se déclencher deux fois, ni à une ancienne échéance.
22	//
23	// Pas de compactage. Les entrées périmées restent dans le tas jusqu'à ce que
24	// leur échéance arrive et qu'on les saute : le tas grossit avec les reports.
25	// C'est voulu : la prédiction de la fiche de cadrage porte justement sur ce
26	// coût (« le tas grossit des entrées périmées laissées par les reports »), et
27	// la mesure doit le voir. Nettoyer le tas changerait l'approche mesurée.
28	
29	import type { CreerMinuteries, Minuteries } from "../contrat.ts";
30	
31	/** Une entrée du tas : une minuterie à une échéance, valable pour une version. */
32	interface Entree {
33	  echeance: number;
34	  rang: number;
35	  id: number;
36	  version: number;
37	}
38	
39	/** Ce qu'on retient d'une minuterie en cours : sa version valable et son rang. */
40	interface EtatMinuterie {
41	  version: number;
42	  rang: number;
43	}
44	
45	/**
46	 * Dit si l'entrée a doit sortir avant l'entrée b : échéance plus petite, ou
47	 * même échéance et rang plus petit (la première armée sort la première).
48	 * Complexité : O(1).
49	 */
50	function passeAvant(a: Entree, b: Entree): boolean {
51	  return a.echeance < b.echeance || (a.echeance === b.echeance && a.rang < b.rang);
52	}
53	
54	/**
55	 * Ajoute une entrée au tas. On la pose à la fin du tableau, puis on la fait
56	 * remonter tant qu'elle passe avant son parent (case (i - 1) / 2 arrondie
57	 * en dessous) : le tas reste ordonné.
58	 * @param tas le tableau du tas, modifié sur place
59	 * @param entree l'entrée à ajouter
60	 * Complexité : O(log n), la hauteur de l'arbre, n entrées dans le tas.
61	 */
62	function pousser(tas:
[… 8220 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/testeur/depot/src/brique1-recherche/levenshtein.ts`

Résultat :

```
1	// Brique 1, approche A : la distance de Levenshtein en force brute.
2	//
3	// Pour chaque saisie, on calcule la distance entre la saisie et chacun des
4	// pseudos, sans exception, et on garde les 10 plus proches. C'est l'approche
5	// exacte : elle ne rate jamais le bon compte, mais elle paie une distance par
6	// compte. C'est précisément ce coût que l'équipe veut mesurer (FICHE_DE_CADRAGE.md
7	// §4) : aucune astuce ici pour éviter un calcul (ni borne d'arrêt, ni filtre par
8	// longueur, ni retrait des décorations).
9	
10	import {
11	  type ChercheurDePseudo,
12	  type Compte,
13	  FORME_PSEUDO,
14	  LONGUEUR_MAX_SAISIE,
15	  MAX_PROPOSITIONS,
16	  type Proposition,
17	} from "../contrat.ts";
18	
19	// Les deux rangées de la table de Levenshtein, allouées une seule fois pour tout
20	// le module et réutilisées à chaque distance : 50 000 distances par recherche
21	// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
22	// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
23	// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
24	let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
25	let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
26	
27	/**
28	 * Distance de Levenshtein entre deux mots : le nombre minimal de lettres à
29	 * ajouter, retirer ou remplacer pour passer de `a` à `b`. Chaque opération
30	 * coûte 1 ; deux lettres inversées coûtent donc 2 (deux remplacements), et une
31	 * décoration oubliée coûte toutes ses lettres.
32	 *
33	 * La table complète aurait (a.length + 1) × (b.length + 1) cases, mais la case
34	 * (i, j) ne dépend que de la rangée i - 1 et de la case (i, j - 1) : deux
35	 * rangées suffisent, et on les échange à chaque lettre de `a`.
36	 *
37	 * Les lettres se comparent telles quelles : c'est à l'appelant de mettre les
38	 * deux mots en minuscules.
39	 *
40	 * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
41	 * @param b le second mot, au plus LONGUEUR_MAX_SAISIE caractères
42	 * @returns la distance, entier de 0 à max(a.length, b.length)
43	 *
44	 * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
45	 * par couple de lettres), O(b) en mémoire, déjà allouée.
46	 */
47	export function distanceLevenshtein(a: string, b: string): number {
48	  const longueurA = a.length;
49	  const longueurB = b.length;
50	
51	  // Rangée 0 : passer du mot vide aux j premières lettres de b coûte j ajouts.
52	  for (let j = 0; j <= longueurB; j++) {
53	    rangeePrecedente[j] = j;
54	  }
55	
56	  for (let i = 1; i <= longueurA; i++) {
57	    const lettreA = a.charCodeAt(i - 1);
58	    // Les trois voisines de la case (i, j) : en haut (i - 1, j), à gauche
59	    // (i, j - 1) et en diagonale (i - 1, j - 1). On garde la gauche et la
60	    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
61	    // Les indices restent entre 0 et longueurB, ce que TypeScript ne sait pas
62	    // pro
[… 8624 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/testeur/depot/src/brique3-chemins/dijkstra.ts`

Résultat :

```
1	// Brique 3, approche A : Dijkstra avec un tas, arrêté dès qu'il atteint le joueur
2	// (FICHE_DE_CADRAGE.md §4, brique 3). Responsable : Alexandre Duro.
3	//
4	// L'idée de Dijkstra : on fait grandir, depuis le monstre, une « tache » de cases
5	// dont on connaît le coût définitif, toujours par la case la moins chère encore
6	// en attente. Le tas range ces cases en attente pour donner la moins chère en
7	// O(log n). Dès que la case du joueur sort du tas, on a sa réponse : on s'arrête.
8	//
9	// La carte est rangée en tableaux compacts : un octet de coût d'entrée par case,
10	// et les quatre voisins se calculent à partir de l'indice. Pas de liste
11	// d'adjacence ni de matrice : à la moyenne échelle (262 144 cases), une matrice
12	// aurait 262 144 x 262 144 cases (fiche de cadrage).
13	//
14	// Notation des complexités : V cases, E arêtes. Chaque case a au plus quatre
15	// voisines, donc E <= 4 V.
16	
17	import { type Carte, type Chemin, type ChercheurDeChemin, COUT_ENTREE } from "../contrat.ts";
18	
19	/** Plus grande valeur d'un Uint32Array : le dernier numéro de recherche possible. */
20	const DERNIER_NUMERO = 0xffffffff;
21	
22	/**
23	 * Vérifie une dimension de la carte (largeur ou hauteur) et la rend.
24	 *
25	 * Point que le contrat ne tranche pas : il dit « RangeError » pour une
26	 * dimension qui n'est pas un entier d'au moins 1. On suit sa règle commune :
27	 * une valeur qui n'est pas un nombre du tout (chaîne, null...) a le mauvais type,
28	 * donc TypeError ; un nombre non permis (0, -1, 1.5, NaN, Infinity) a le bon type
29	 * mais une mauvaise valeur, donc RangeError.
30	 *
31	 * @param nom « largeur » ou « hauteur », pour le message
32	 * @param valeur la valeur lue dans la carte
33	 * @returns la dimension, entier d'au moins 1
34	 * Complexité : O(1).
35	 */
36	function verifierDimension(nom: string, valeur: unknown): number {
37	  if (typeof valeur !== "number") {
38	    throw new TypeError(`Brique 3 : la ${nom} de la carte doit être un nombre`);
39	  }
40	  if (!Number.isSafeInteger(valeur) || valeur < 1) {
41	    throw new RangeError(`Brique 3 : la ${nom} ${valeur} doit être un entier d'au moins 1`);
42	  }
43	  return valeur;
44	}
45	
46	/**
47	 * Valide la carte et la range dans un tableau d'un octet par case : le coût
48	 * pour ENTRER dans la case (1, 3, 5 ou 8), ou 0 si elle est infranchissable
49	 * (eau, montagne). Le tableau est rangé par indice : case (x, y) en y * largeur + x.
50	 *
51	 * Elle existe pour faire tout le travail lent une seule fois, hors du tour : la
52	 * recherche n'a plus qu'à lire un octet, sans chaîne ni dictionnaire.
53	 *
54	 * Ordre des vérifications (règle du contrat : la première faute donne l'erreur) :
55	 * l'objet, la largeur, la hauteur, le type de chaque ligne, le nombre de
56	 * lignes, puis la longueur et les lettres de chaque ligne.
57	 *
58	 * Toutes les lignes sont vérifiées AVANT de créer le moindre tableau. Ainsi,
59	 * des dimensions énormes que les lignes ne suivent pas 
[… 14187 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && cat src/brique4-transfert/glouton.ts src/brique4-transfert/valider.ts src/*/index.ts src/a-implementer.ts
```

Résultat :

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
 * les poids sont positifs. Les plafonds du contrat (POIDS_MAX_OBJET et
 * VALEUR_MAX_OBJET, 10^6 chacun) garantissent que ces produits (au plus 10^12)
 * et les sommes restent des entiers exacts, sous 2^53 ; validerDemande les a
 * vérifiés avant tout calcul.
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
fu
[… 12861 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot/data/petite && for f in *.json; do echo "== $f"; head -c 400 $f; echo; done; node -e '
const r=require("./recherches.json");const c={};for(const x of r)c[x.nature]=(c[x.nature]||0)+1;console.log(r.length,c);
const e=require("./evenements-minuterie.json");const a={};for(const x of e)a[x.action]=(a[x.action]||0)+1;console.log(e.length,a, "maxtour",e.at(-1).tour);
const d=require("./demandes-transfert.json");console.log(d.length);const ct={};for(const x of d)ct[x.monture]=(ct[x.monture]||0)+1;console.log(ct);
const dc=require("./demandes-chemin.json");console.log(dc.length);
'
```

Résultat :

```
== carte.json
{
  "largeur": 128,
  "hauteur": 128,
  "lignes": [
    "FFFFPPPPPPPFFFFFCFFFFPPPPPPPPFFFFFFFFFFFFFCCRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCCCCFFFFFFFFFFFFFFPPPPMPPPPPFFFFFCCCCCRRCCCCCCCCCCCCCC",
    "FFFFPPPPPPPFFFFFFFFFPPPPPPPPPPFFFFFFFFFFFFFCCRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCCFFFFFFFFFFFFFFPPPPMMMPPPPPFFFFFFCCCCCCCCCCFFCCCCCCC",
    "FFFFPPPPPPPPFFFFFFFFPPPPMPPPPPFFFFFFFFFFFFFFCCRRRRRRRRRRRRRRRRRRRRRRRRR
== coffres.json
[
{"id":0,"joueur":31806,"ville":"Brumecale","objets":[]},
{"id":1,"joueur":17318,"ville":"Anse-aux-Hérons","objets":[{"nom":"Amulette de l'estuaire","poids":16,"rarete":"rare","valeurs":{"Port-Vasière":52,"Sablerive":44,"Brumecale":51,"Hautgrève":47,"Anse-aux-Hérons":48}},{"nom":"Peau de loup","poids":76,"rarete":"commun","valeurs":{"Port-Vasière":81,"Sablerive":79,"Brumecale":69,"Hautgrève
== comptes.json
[
{"id":0,"pseudo":"Brumelame"},
{"id":1,"pseudo":"Brumelane"},
{"id":2,"pseudo":"lordneFire3712"},
{"id":3,"pseudo":"superixSlayer_72"},
{"id":4,"pseudo":"TankraChan"},
{"id":5,"pseudo":"ryuixSama"},
{"id":6,"pseudo":"zeroouCroc1766"},
{"id":7,"pseudo":"Shadowisoul"},
{"id":8,"pseudo":"gobusMan_42"},
{"id":9,"pseudo":"FiretaKun"},
{"id":10,"pseudo":"MegaBoy"},
{"id":11,"pseudo":"vampoKun8563"},
{
== demandes-chemin.json
[
{"tour":0,"monstre":0,"caseMonstre":2959,"caseJoueur":4128},
{"tour":0,"monstre":1,"caseMonstre":10552,"caseJoueur":10552},
{"tour":0,"monstre":2,"caseMonstre":12382,"caseJoueur":12386},
{"tour":0,"monstre":3,"caseMonstre":7114,"caseJoueur":7216},
{"tour":0,"monstre":4,"caseMonstre":10149,"caseJoueur":9614},
{"tour":0,"monstre":5,"caseMonstre":8994,"caseJoueur":8458},
{"tour":0,"monstre":6,"case
== demandes-transfert.json
[
{"tour":0,"joueur":31806,"coffre":0,"villeArrivee":"Anse-aux-Hérons","monture":"mule","capacite":4500},
{"tour":2,"joueur":17318,"coffre":1,"villeArrivee":"Brumecale","monture":"sac","capacite":500},
{"tour":4,"joueur":11128,"coffre":2,"villeArrivee":"Sablerive","monture":"boeuf","capacite":15500},
{"tour":6,"joueur":6530,"coffre":3,"villeArrivee":"Port-Vasière","monture":"sac","capacite":500}
== evenements-minuterie.json
[
{"tour":0,"action":"reporter","id":1352,"joueur":11743,"echeance":163},
{"tour":0,"action":"reporter","id":1496,"joueur":43288,"echeance":221},
{"tour":0,"action":"reporter","id":2307,"joueur":19048,"echeance":325},
{"tour":0,"action":"reporter","id":3347,"joueur":12143,"echeance":570},
{"tour":0,"action":"reporter","id":4087,"joueur":48654,"echeance":307},
{"tour":0,"action":"reporter","id":492
== minuteries-depart.json
[
{"id":0,"joueur":26890,"sorte":"recharge","echeance":20},
{"id":1,"joueur":151,"sorte":"recharge","echeance":20},
{"id":2,"joueur":14150,"sorte":"remise-a-zero","echeance":1728000},
{"id":3,"joueur":29121,"sorte":"recharge","echeance":30},
{"id":4,"joueur":35487,"sorte":"effet","echeance":6000},
{"id":5,"joueur":38078,"sorte":"recharge","echeance":199},
{"id":6,"joueur":22669,"sorte":"recharge",
== recherches.json
[
{"tour":0,"saisie":"GarouoFe
[… 536 caractères coupés à l'export]
```

### Outil : Bash

```bash
E=<tmp-session>/scratchpad/testeur/essais; D=$E/../depot; cat > $E/b1.ts <<'EOF'
import { readFileSync } from "node:fs";
const D = process.argv[2];
const { creerChercheurDePseudo } = await import(`${D}/src/brique1-recherche/index.ts`);
const comptes = JSON.parse(readFileSync(`${D}/data/petite/comptes.json`, "utf8"));
const rech = JSON.parse(readFileSync(`${D}/data/petite/recherches.json`, "utf8"));
const ch = creerChercheurDePseudo(comptes);
const byId = new Map(comptes.map((c) => [c.id, c.pseudo]));
// unicité casse
const low = new Set(); let dup = 0; for (const c of comptes) { const l = c.pseudo.toLowerCase(); if (low.has(l)) dup++; low.add(l); }
console.log("comptes", comptes.length, "doublons insensibles casse", dup);
let f = 0, fok = 0, nc = 0, ncok = 0, ex = 0, exok = 0, introuv = 0, introuvHit = 0; const rates = [];
const t0 = performance.now(); const durees = [];
for (const r of rech) {
  const t = performance.now();
  const p = ch.chercher(r.saisie);
  durees.push(performance.now() - t);
  const ids = p.map((x) => x.id);
  const hit = r.compteVise !== null && ids.includes(r.compteVise);
  if (r.nature === "faute") {
    f++; if (hit) fok++; else rates.push({ saisie: r.saisie, vise: byId.get(r.compteVise), top: p.map((x) => `${x.pseudo}:${x.distance}`).slice(0, 10).join(",") });
    const casse = r.saisie.toLowerCase() === byId.get(r.compteVise).toLowerCase();
    if (!casse) { nc++; if (hit) ncok++; }
  } else if (r.nature === "exacte") { ex++; if (hit && p[0].id === r.compteVise) exok++; }
  else { introuv++; if (low.has(r.saisie.toLowerCase())) introuvHit++; }
}
durees.sort((a, b) => a - b);
console.log(`faute: ${fok}/${f} = ${(100 * fok / f).toFixed(1)} %`);
console.log(`faute hors simple majuscule: ${ncok}/${nc} = ${(100 * ncok / nc).toFixed(1)} %`);
console.log(`exacte en tête: ${exok}/${ex}; introuvables qui existent en fait: ${introuvHit}/${introuv}`);
console.log("ratés:", rates);
console.log("durée médiane ms", durees[durees.length >> 1].toFixed(2), "p95", durees[Math.ceil(0.95 * durees.length) - 1].toFixed(2));
// saisies d'une lettre ? longueur min
console.log("longueurs saisies min/max", Math.min(...rech.map((r) => r.saisie.length)), Math.max(...rech.map((r) => r.saisie.length)));
console.log("saisies invalides FORME", rech.filter(r=>!/^[A-Za-z0-9_]{1,32}$/.test(r.saisie)).map(r=>r.saisie));
EOF
cat > $E/b4.ts <<'EOF'
import { readFileSync } from "node:fs";
const D = process.argv[2];
const { choisirObjets } = await import(`${D}/src/brique4-transfert/index.ts`);
const coffres = JSON.parse(readFileSync(`${D}/data/petite/coffres.json`, "utf8"));
const dem = JSON.parse(readFileSync(`${D}/data/petite/demandes-transfert.json`, "utf8"));
const byId = new Map(coffres.map((c) => [c.id, c]));
function pd(objets, ville, cap) { const best = new Float64Array(cap + 1); for (const o of objets) { const w = o.poids, v = o.valeurs[ville]; for (let c = cap; c >= w; c--) { const n = best[c - w] + v; if (n > best[c]) best[c] = n; } } return best[cap]; }
let ok = 0, n = 0, worst = 1, errs = 0, eqPoids = 0, cmp = 0, toutRentre = 0, plusLourd = 0, vides = 0, memeRatio = 0, mauvaiseCap = 0, villeEgale = 0; const sous = [];
for (const d of dem) {
  const c = byId.get(d.coffre);
  if (!c) { console.log("coffre inconnu", d); continue; }
  if (c.ville === d.villeArrivee) villeEgale++;
  if (c.joueur !== d.joueur) console.log("joueur différent", d.coffre);
  const capAttendue = { sac: 500, cheval: 2000, mule: 4500, boeuf: 15500 }[d.monture];
  if (capAttendue !== d.capacite) mauvaiseCap++;
  if (c.objets.length === 0) vides++;
  if (c.objets.reduce((s, o) => s + o.poids, 0) <= d.capacite && c.objets.length) toutRentre++;
  if (c.objets.some((o) => o.poids > d.capacite)) plusLourd++;
  let r;
  try { r = choisirObjets(c, d.villeArrivee, d.capacite); } catch (e) { errs++; console.log("ERREUR", d, e.message); continue; }
  const best = pd(c.objets, d.villeArrivee, d.capacite);
  // vérifier la réponse
  const pt = r.indices.reduce((s, i) => s + c.objets[i].poids, 0), vt = r.indices.reduce((s, i) => s + c.objets[i].valeurs[d.villeArrivee], 0);
  if (pt !== r.poidsTotal || vt !== r.valeurTotale || pt > d.capacite) console.log("INCOHERENT", d);
  n++; const q = best === 0 ? 1 : r.valeurTotale / best; if (q >= 0.95) ok++; else sous.push(q.toFixed(3)); if (q < worst) worst = q;
}
for (const c of coffres) for (const o of c.objets) for (const [v, val] of Object.entries(o.valeurs)) { cmp++; if (val === o.poids) eqPoids++; }
// même ratio dans un coffre (même ville quelconque)
for (const d of dem) { const c = byId.get(d.coffre); const s = new Set(); for (const o of c.objets) { const v=o.valeurs[d.villeArrivee]; const g=(a,b)=>b?g(b,a%b):a; const k=g(v,o.poids); const key=`${v/k}/${o.poids/k}`; if (s.has(key)) { memeRatio++; break; } s.add(key); } }
console.log(`glouton >= 95 %: ${ok}/${n} = ${(100 * ok / n).toFixed(1)} %, pire ${(100 * worst).toFixed(1)} %, sous 95: ${sous.join(" ")}`);
console.log({ errs, eqPoids, cmp, vides, toutRentre, plusLourd, memeRatio, mauvaiseCap, villeEgale, coffres: coffres.length });
let maxP = 0, maxV = 0, minP = 1e9; for (const c of coffres) for (const o of c.objets) { maxP = Math.max(maxP, o.poids); minP = Math.min(minP, o.poids); for (const v of Object.values(o.valeurs)) maxV = Math.max(maxV, v); }
const tailles = coffres.map(c=>c.objets.length);
console.log({ minP, maxP, maxV, tailleMin: Math.min(...tailles), tailleMax: Math.max(...tailles) });
const r = {}; let tot=0; for (const c of coffres) for (const o of c.objets) { r[o.rarete] = (r[o.rarete] || 0) + 1; tot++; } console.log(Object.fromEntries(Object.entries(r).map(([k,v])=>[k,(100*v/tot).toFixed(1)])));
EOF
cd $E && node b1.ts $D 2>&1 | tail -30; node b4.ts $D 2>&1 | tail -20
```

Résultat :

```
comptes 50000 doublons insensibles casse 0
faute: 56/56 = 100.0 %
faute hors simple majuscule: 45/45 = 100.0 %
exacte en tête: 16/16; introuvables qui existent en fait: 0/8
ratés: []
durée médiane ms 33.65 p95 42.61
longueurs saisies min/max 1 16
saisies invalides FORME []
glouton >= 95 %: 195/200 = 97.5 %, pire 71.5 %, sous 95: 0.928 0.943 0.715 0.868 0.891
{
  errs: 0,
  eqPoids: 0,
  cmp: 28660,
  vides: 1,
  toutRentre: 123,
  plusLourd: 1,
  memeRatio: 156,
  mauvaiseCap: 0,
  villeEgale: 0,
  coffres: 200
}
{ minP: 1, maxP: 600, maxV: 7128, tailleMin: 0, tailleMax: 50 }
{ rare: '27.6', commun: '61.3', epique: '9.3', legendaire: '1.8' }
```

### Outil : Bash

```bash
E=<tmp-session>/scratchpad/testeur/essais; D=$E/../depot; cat > $E/b2.ts <<'EOF'
import { readFileSync } from "node:fs";
const D = process.argv[2];
const { creerMinuteries } = await import(`${D}/src/brique2-minuteries/index.ts`);
const dep = JSON.parse(readFileSync(`${D}/data/petite/minuteries-depart.json`, "utf8"));
const evs = JSON.parse(readFileSync(`${D}/data/petite/evenements-minuterie.json`, "utf8"));
const m = creerMinuteries();
// modèle naïf
const naif = new Map(); let rang = 0;
for (const x of dep) { m.armer(x.id, x.echeance); naif.set(x.id, { e: x.echeance, r: rang++ }); }
let i = 0, errs = 0, diff = 0, total = 0, faux = { reporterFalse: 0, annulerFalse: 0 }; const vus = new Map(); let deux = 0, avance = 0, retard = 0;
const errMsgs = {};
let dernier = -1;
for (let t = 0; t < 400; t++) {
  while (i < evs.length && evs[i].tour === t) {
    const ev = evs[i++];
    // naïf
    let attenduErr = null, attenduRet;
    if (ev.action === "armer") { if (naif.has(ev.id)) attenduErr = "déjà en cours"; else if (ev.echeance <= dernier) attenduErr = "passée"; else naif.set(ev.id, { e: ev.echeance, r: rang++ }); }
    else if (ev.action === "reporter") { const s = naif.get(ev.id); if (!s) attenduRet = false; else if (ev.echeance <= dernier) attenduErr = "passée"; else { s.e = ev.echeance; attenduRet = true; } }
    else { attenduRet = naif.delete(ev.id); }
    try {
      const ret = ev.action === "armer" ? m.armer(ev.id, ev.echeance) : ev.action === "reporter" ? m.reporter(ev.id, ev.echeance) : m.annuler(ev.id);
      if (attenduErr) console.log("naïf attendait erreur", attenduErr, ev);
      if (ev.action !== "armer" && ret !== attenduRet) console.log("retour différent", ev, ret, attenduRet);
      if (ret === false) faux[ev.action === "reporter" ? "reporterFalse" : "annulerFalse"]++;
    } catch (e) { errs++; errMsgs[e.message.replace(/\d+/g, "N")] = (errMsgs[e.message.replace(/\d+/g, "N")] || 0) + 1; if (errs < 4) console.log("ERREUR brique", ev, e.message, "naïf:", attenduErr); }
  }
  const got = m.declencherTour(t); dernier = t;
  const att = [...naif.entries()].filter(([, s]) => s.e <= t).sort((a, b) => a[1].e - b[1].e || a[1].r - b[1].r);
  for (const [id] of att) naif.delete(id);
  const attIds = att.map(([id]) => id);
  for (const [id, s] of att) { if (s.e < t) retard++; }
  total += got.length;
  if (got.length !== attIds.length || got.some((x, k) => x !== attIds[k])) { diff++; if (diff < 3) console.log("DIFF tour", t, got.slice(0, 5), attIds.slice(0, 5)); }
}
console.log({ total, toursDifferents: diff, erreurs: errs, errMsgs, faux, retardNaif: retard, restantsEnCours: naif.size });
// cas limites présents ?
const ech = new Map(); let memeEch = 0; for (const x of dep) { ech.set(x.echeance, (ech.get(x.echeance) || 0) + 1); }
for (const v of ech.values()) if (v > 1) memeEch++;
console.log("échéances partagées au départ:", memeEch, "au-delà de 12000:", dep.filter(x => x.echeance >= 12000).length, "+ évts", evs.filter(e=>e.echeance!==null && e.echeance - e.tour >= 12000).length);
// échéances relatives aux tours, valeurs max
console.log("max échéance", Math.max(...dep.map(x=>x.echeance)), "ids uniques", new Set(dep.map(x=>x.id)).size, dep.length);
const sortes={}; for(const x of dep) sortes[x.sorte]=(sortes[x.sorte]||0)+1; console.log(sortes);
EOF
cd $E && node b2.ts $D 2>&1 | tail -25
```

Résultat :

```
{
  total: 35761,
  toursDifferents: 0,
  erreurs: 0,
  errMsgs: {},
  faux: { reporterFalse: 1, annulerFalse: 0 },
  retardNaif: 0,
  restantsEnCours: 49932
}
échéances partagées au départ: 4461 au-delà de 12000: 84 + évts 38
max échéance 1728000 ids uniques 50000 50000
{
  recharge: 25009,
  'remise-a-zero': 87,
  effet: 16525,
  reapparition: 4207,
  recolte: 4172
}
```

### Outil : Bash

```bash
E=<tmp-session>/scratchpad/testeur/essais; D=$E/../depot; cat > $E/b3.ts <<'EOF'
import { readFileSync } from "node:fs";
const D = process.argv[2];
const { creerChercheurDeChemin } = await import(`${D}/src/brique3-chemins/index.ts`);
const carte = JSON.parse(readFileSync(`${D}/data/petite/carte.json`, "utf8"));
const dem = JSON.parse(readFileSync(`${D}/data/petite/demandes-chemin.json`, "utf8"));
const ch = creerChercheurDeChemin(carte);
const W = carte.largeur, H = carte.hauteur, V = W * H;
const C = { P: 1, F: 3, C: 5, M: 8, E: 0, R: 0 };
const cout = new Uint8Array(V); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cout[y * W + x] = C[carte.lignes[y][x]];
// méthode naïve : Bellman-Ford par relaxations répétées (distance complète depuis s)
function naif(s) { const d = new Float64Array(V).fill(Infinity); d[s] = 0; let chg = true; while (chg) { chg = false; for (let u = 0; u < V; u++) { if (d[u] === Infinity) continue; const x = u % W; const vs = []; if (u >= W) vs.push(u - W); if (u + W < V) vs.push(u + W); if (x > 0) vs.push(u - 1); if (x < W - 1) vs.push(u + 1); for (const v of vs) { if (!cout[v] || v === s) continue; const n = d[u] + cout[v]; if (n < d[v]) { d[v] = n; chg = true; } } } } return d; }
let bad = 0, nulls = 0, nullsOk = 0, checked = 0, invalidPath = 0, memeCase = 0, infr = 0, loin = 0, plusCourtPasMoinsCher = 0;
const cache = new Map();
const t0 = performance.now(); const parTour = new Float64Array(400);
for (let k = 0; k < dem.length; k++) {
  const q = dem[k];
  const t = performance.now();
  const r = ch.chercher(q.caseMonstre, q.caseJoueur);
  parTour[q.tour] += performance.now() - t;
  if (q.caseMonstre === q.caseJoueur) memeCase++;
  if (!cout[q.caseMonstre]) infr++;
  const dx = Math.abs(q.caseMonstre % W - q.caseJoueur % W), dy = Math.abs(Math.floor(q.caseMonstre / W) - Math.floor(q.caseJoueur / W)); if (dx + dy >= 30) loin++;
  // vérifier forme du chemin
  if (r) { let s = 0; const cs = r.cases; if (cs[0] !== q.caseMonstre || cs.at(-1) !== q.caseJoueur) invalidPath++; for (let i = 1; i < cs.length; i++) { const a = cs[i - 1], b = cs[i]; const adj = (Math.abs(a - b) === W) || (Math.abs(a - b) === 1 && Math.floor(a / W) === Math.floor(b / W)); if (!adj || !cout[b]) invalidPath++; s += cout[b]; } if (s !== r.cout && cs.length > 1) invalidPath++; }
  else nulls++;
  if (k % 8 === 0 || r === null) { // échantillon 1/8 + tous les null
    let d = cache.get(q.caseMonstre); if (!d) { d = naif(q.caseMonstre); cache.set(q.caseMonstre, d); }
    const att = q.caseMonstre === q.caseJoueur ? 0 : d[q.caseJoueur];
    checked++;
    const got = r === null ? Infinity : r.cout;
    if (got !== att) { bad++; if (bad < 5) console.log("ÉCART", q, got, att); }
    if (r === null && att === Infinity) nullsOk++;
    if (r && r.cases.length - 1 > dx + dy) plusCourtPasMoinsCher++;
  }
}
const s = [...parTour].sort((a, b) => a - b);
console.log({ demandes: dem.length, verifiees: checked, ecarts: bad, nulls, nullsVerifiesInatteignables: nullsOk, invalidPath, memeCase, departInfranchissable: infr, distanceManhattanAuMoins30: loin, detours: plusCourtPasMoinsCher });
console.log("par tour médiane ms", s[200].toFixed(2), "p95", s[379].toFixed(2), "total s", ((performance.now()-t0)/1000).toFixed(1));
const arrInfr = dem.filter(q => !cout[q.caseJoueur] && q.caseJoueur!==q.caseMonstre).length; console.log("arrivées infranchissables", arrInfr);
let tiers = 0; for (let i = 0; i < V; i++) if (!cout[i]) tiers++; console.log("part infranchissable", (tiers / V).toFixed(3));
EOF
cd $E && time node b3.ts $D 2>&1 | tail -15
```

Résultat :

```
{
  demandes: 8000,
  verifiees: 1029,
  ecarts: 0,
  nulls: 37,
  nullsVerifiesInatteignables: 37,
  invalidPath: 0,
  memeCase: 1,
  departInfranchissable: 0,
  distanceManhattanAuMoins30: 0,
  detours: 489
}
par tour médiane ms 0.88 p95 1.50 total s 21.0
arrivées infranchissables 0
part infranchissable 0.330
node b3.ts $D 2>&1  20,97s user 0,27s system 100% cpu 21,111 total
tail -15  0,00s user 0,00s system 0% cpu 21,111 total
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && (npm run verifier > ../essais/verifier.log 2>&1; echo "EXIT $?" >> ../essais/verifier.log) ; tail -40 ../essais/verifier.log
```

Résultat :

```
Command running in background with ID: b5tlb46mj. Output is being written to: <tmp-session>/tasks/b5tlb46mj.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && gh api repos/RaptorZ99/nuit-blanche-studio/branches/main/protection 2>&1 | head -60; echo ---; cat .github/workflows/ci.yml; ls .github; cat .gitignore
```

Résultat :

```
{"url":"https://api.github.com/repos/RaptorZ99/nuit-blanche-studio/branches/main/protection","required_status_checks":{"url":"https://api.github.com/repos/RaptorZ99/nuit-blanche-studio/branches/main/protection/required_status_checks","strict":true,"contexts":["qualite","tests","securite"],"contexts_url":"https://api.github.com/repos/RaptorZ99/nuit-blanche-studio/branches/main/protection/required_status_checks/contexts","checks":[{"context":"qualite","app_id":15368},{"context":"tests","app_id":15368},{"context":"securite","app_id":15368}]},"required_pull_request_reviews":{"url":"https://api.github.com/repos/RaptorZ99/nuit-blanche-studio/branches/main/protection/required_pull_request_reviews","dismiss_stale_reviews":false,"require_code_owner_reviews":false,"require_last_push_approval":false,"required_approving_review_count":0},"required_signatures":{"url":"https://api.github.com/repos/RaptorZ99/nuit-blanche-studio/branches/main/protection/required_signatures","enabled":false},"enforce_admins":{"url":"https://api.github.com/repos/RaptorZ99/nuit-blanche-studio/branches/main/protection/enforce_admins","enabled":true},"required_linear_history":{"enabled":false},"allow_force_pushes":{"enabled":false},"allow_deletions":{"enabled":false},"block_creations":{"enabled":false},"required_conversation_resolution":{"enabled":false},"lock_branch":{"enabled":false},"allow_fork_syncing":{"enabled":false}}---
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

# Une nouvelle poussée sur une pull request annule l'exécution dépassée ; sur main, chaque exécution va au bout.
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  # Protège la lisibilité et la cohérence : code formaté, lint propre, types justes.
  qualite:
    name: qualite
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run types

  # Protège la justesse : tous les tests passent et la couverture tient ses seuils.
  tests:
    name: tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test

  # Protège le dépôt : aucun secret dans tout l'historique, aucune dépendance vulnérable.
  securite:
    name: securite
    runs-on: ubuntu-latest
    env:
      GITLEAKS_VERSION: 8.30.1
      # Empreinte SHA-256 de gitleaks_8.30.1_linux_x64.tar.gz, tirée du fichier checksums officiel de la relea
[… 1101 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && cat bench/generer.ts | sed -n 1,309p | grep -n -E "argv|process\.|exit|throw|Error|resolve|cwd|import.meta|dirname|mkdir|write" | head -50
```

Résultat :

```
12:import { mkdirSync, writeFileSync } from "node:fs";
13:import { join, relative, resolve } from "node:path";
33:export const RACINE = resolve(import.meta.dirname, "..");
50:export class ErreurUsage extends Error {
83: * n'est pas une Error (une chaîne, par exemple) s'affiche telle quelle.
89:  return erreur instanceof Error ? erreur.message : String(erreur);
100: * @throws ErreurUsage si ce n'est pas un entier de 0 à 2^32 - 1
105:    throw new ErreurUsage(`graine invalide « ${texte} » : un entier de 0 à 4294967295`);
115: * @throws ErreurUsage « l'échelle « moyenne » est prévue au sprint 2 » tant
121:    throw new ErreurUsage(`l'échelle « ${echelle} » est prévue au sprint 2`);
131: * @throws ErreurUsage si le nom est inconnu (la casse compte) ou si l'échelle
137:    throw new ErreurUsage(`échelle inconnue « ${texte} » : petite, moyenne ou grande`);
146: * @param args les arguments après « -- » (process.argv.slice(2))
148: * @throws ErreurUsage au premier argument qui ne va pas
152:    throw new ErreurUsage(
172: * Complexité : celle des modules ; rien de plus ici.
206: * Complexité : O(taille du texte).
222: * Complexité : O(taille totale des fichiers).
225:  mkdirSync(dossier, { recursive: true });
229:    writeFileSync(chemin, versJson(donnees[cle as keyof DonneesJeu]), "utf8");
244: * @throws ErreurUsage si l'échelle n'a pas encore de volumes ; l'erreur d'un
302:if (import.meta.main) {
303:  process.exitCode = principal(process.argv.slice(2), {
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur && grep -E "^# (tests|pass|fail|skipped|todo|duration)|EXIT|all files|ERR|error" essais/verifier.log | head; grep -A40 "start of coverage report" essais/verifier.log | head -45; grep -n -i -E "review|relecture|approuv|appro" depot/CONTRIBUTING.md | head
```

Résultat :

```
ℹ all files            |  98.74 |    96.26 |   99.28 | 
EXIT 0
ℹ start of coverage report
ℹ -------------------------------------------------------------------------------------
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ -------------------------------------------------------------------------------------
ℹ bench                |        |          |         | 
ℹ  generateur          |        |          |         | 
ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
ℹ   brique1.ts         |  98.53 |    93.51 |  100.00 | 188-191 323 455-456
ℹ   brique2.ts         | 100.00 |    97.67 |  100.00 | 
ℹ   brique3.ts         |  97.94 |    91.67 |   93.75 | 166-167 428-432 459 531-534
ℹ   brique4.ts         |  98.83 |    95.92 |  100.00 | 181-182 229-232
ℹ  generer.ts          |  97.73 |    97.14 |  100.00 | 303-309
ℹ  harness.ts          |  96.22 |    93.75 |  100.00 | 128-129 316-317 328-329 389-397
ℹ  tout.ts             |  94.14 |    92.86 |  100.00 | 274-290
ℹ src                  |        |          |         | 
ℹ  a-implementer.ts    | 100.00 |   100.00 |  100.00 | 
ℹ  brique1-recherche   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   levenshtein.ts     | 100.00 |   100.00 |  100.00 | 
ℹ  brique2-minuteries  |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   tas.ts             | 100.00 |   100.00 |  100.00 | 
ℹ  brique3-chemins     |        |          |         | 
ℹ   dijkstra.ts        |  98.61 |    97.30 |  100.00 | 38-39 332-334
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   glouton.ts         | 100.00 |    94.44 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   valider.ts         | 100.00 |   100.00 |  100.00 | 
ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  serveur             |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ -------------------------------------------------------------------------------------
ℹ all files            |  98.74 |    96.26 |   99.28 | 
ℹ -------------------------------------------------------------------------------------
ℹ end of coverage report
EXIT 0
17:9. relecture par un agent différent de l'auteur, verdict écrit dans la pull request.
44:**Fusion.** La règle de la fiche de cadrage (§6) reste entière : un ticket n'est fini que lorsque son responsable sait expliquer chaque fonction sans l'IA, et `BACKLOG.md` ne coche un ticket qu'à ce moment-là. Décision de séance du 2 décembre 2026, prise par Louis Scarfone pour l'équipe et consignée dans `docs/pilotage.md` : pour tenir la version de bout en bout demandée le soir même, l'orchestrateur fusionne une pull request dès que les quality gates et la validation gate sont passées. Une pull request fusionnée de cette façon n'est donc pas un ticket fini : elle reste « à expliquer » dans `BACKLOG.md` jusqu'à ce
[… 231 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && shasum data/petite/* > ../essais/sha1.txt && TZ=Pacific/Kiritimati LANG=tr_TR.UTF-8 LC_ALL=tr_TR.UTF-8 npm run generer -- 2026 petite >/dev/null 2>&1 && shasum data/petite/* | diff - ../essais/sha1.txt && echo "IDENTIQUE (TZ/locale tr)"; grep -rn -E "Math\.random|Date\.now|new Date|performance\.now|localeCompare|toLocale|hrtime|crypto" src bench --include=*.ts | grep -v "^\s*//" | head -20; echo ---; grep -n -E "\.sort\(" bench/generateur/*.ts src -r | head -20; echo; grep -c "" ../essais/verifier.log; grep -E "duration_ms" ../essais/verifier.log | tail -2
```

Résultat :

```
IDENTIQUE (TZ/locale tr)
(eval):1: no matches found: --include=*.ts
---
bench/generateur/brique3.ts:298:  ordre.sort((i, j) => (hauteurs[i] as number) - (hauteurs[j] as number) || i - j);
src/brique4-transfert/glouton.ts:77:  candidats.sort(comparerParRatio);

555
ℹ duration_ms 1126.780042
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && grep -rn -E "Math\.random|Date\.now|new Date|performance\.now|localeCompare|toLocale|hrtime|randomUUID" src bench | grep -v "^[^:]*:[0-9]*:\s*//" | grep -v "\* " | head -20; echo "--- bench"; (time npm run bench) 2>&1 | tail -15; ls bench/resultats/
```

Résultat :

```
bench/tout.ts:283:      horloge: performance.now.bind(performance),
bench/tout.ts:285:      horodatage: new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19),
bench/harness.ts:225:    const debut = performance.now();
bench/harness.ts:227:    dureesMs.push(performance.now() - debut);
bench/harness.ts:395:  const chemin = mesurerFonctionVide(resolve(import.meta.dirname, "resultats"), new Date());
--- bench

> nuit-blanche-studio@1.0.0 bench
> node --expose-gc --import tsx bench/harness.ts

Harness : CSV écrit dans bench/resultats/2026-12-02T15-28-06_fonction-vide.csv
npm run bench  2,15s user 0,08s system 276% cpu 0,804 total
2026-12-02T15-28-06_fonction-vide.csv
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && (time npm run tout -- petite) > ../essais/tout.log 2>&1; echo "EXIT $?"; grep -v "^ℹ\|^✔\|^  ✔\|^    ✔" ../essais/tout.log | tail -30; ls bench/resultats
```

Résultat :

```
EXIT 1
▶ les cas limites du README
▶ la reproductibilité
▶ les arguments mal formés
▶ les demandes de transfert
▶ les coffres
▶ les objets
▶ les cas limites du README
▶ la reproductibilité
▶ les arguments mal formés
▶ analyserArguments
▶ fabriquerDonnees
▶ versJson
▶ ecrireDonnees
▶ generer
▶ principal, la commande npm run generer
Harness : Node lancé sans --expose-gc, le ramasse-miettes n'est pas forcé
▶ mediane
▶ centile95
▶ les erreurs des statistiques
▶ mesurer
▶ les erreurs de mesurer
▶ ecrireCsv
▶ mesurerFonctionVide
▶ enchainer
▶ fabriquerEtapes
▶ principal, la commande npm run tout
▶ lancerCommande
[3/4] mesures
étape « mesures » pas encore écrite (issue #11) : Chargement des données : à implémenter (issue #11)
npm run tout -- petite  5,80s user 0,53s system 383% cpu 1,650 total
2026-12-02T15-28-06_fonction-vide.csv
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && for a in "" "2026" "abc petite" "-1 petite" "2026 moyenne" "2026 Petite" "2026 petite extra" "4294967296 petite" "0x10 petite" "1e3 petite" " 2026 petite" "2026.0 petite" "02026 petite"; do echo "== [$a]"; npx tsx bench/generer.ts $a 2>&1 | tail -2; echo "code $?"; done 2>&1 | head -60; echo "== autre dossier"; cd /tmp && npm --prefix <tmp-session>/scratchpad/testeur/depot run generer -- 7 petite 2>&1 | tail -1; ls /tmp/data 2>/dev/null
```

Résultat :

```
Exit code 1
== []
deux arguments attendus, la graine et l'échelle (reçu : 0)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [2026]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [abc petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [-1 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [2026 moyenne]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [2026 Petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [2026 petite extra]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [4294967296 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [0x10 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [1e3 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [ 2026 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [2026.0 petite]
deux arguments attendus, la graine et l'échelle (reçu : 1)
usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite (graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)
code 0
== [02026 petite]
deux argumen
[… 303 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && bash -c 'for a in "abc petite" "-1 petite" "2026 moyenne" "2026 Petite" "2026 petite extra" "4294967296 petite" "0x10 petite" "1e3 petite" "2026.0 petite" "02026 petite" "+2026 petite" "0 petite"; do echo "== [$a]"; out=$(node --import tsx bench/generer.ts $a 2>&1); c=$?; echo "$out" | head -1; echo "code $c"; done'; npm run generer -- 2026 petite >/dev/null 2>&1; shasum data/petite/* | diff - ../essais/sha1.txt && echo REGEN_OK
```

Résultat :

```
== [abc petite]
graine invalide « abc » : un entier de 0 à 4294967295
code 2
== [-1 petite]
graine invalide « -1 » : un entier de 0 à 4294967295
code 2
== [2026 moyenne]
l'échelle « moyenne » est prévue au sprint 2
code 2
== [2026 Petite]
échelle inconnue « Petite » : petite, moyenne ou grande
code 2
== [2026 petite extra]
deux arguments attendus, la graine et l'échelle (reçu : 3)
code 2
== [4294967296 petite]
graine invalide « 4294967296 » : un entier de 0 à 4294967295
code 2
== [0x10 petite]
graine invalide « 0x10 » : un entier de 0 à 4294967295
code 2
== [1e3 petite]
graine invalide « 1e3 » : un entier de 0 à 4294967295
code 2
== [2026.0 petite]
graine invalide « 2026.0 » : un entier de 0 à 4294967295
code 2
== [02026 petite]
données de l'échelle petite, graine 2026 : 8 fichiers dans data/petite/
code 0
== [+2026 petite]
graine invalide « +2026 » : un entier de 0 à 4294967295
code 2
== [0 petite]
données de l'échelle petite, graine 0 : 8 fichiers dans data/petite/
code 0
REGEN_OK
```

### Outil : Bash

```bash
E=<tmp-session>/scratchpad/testeur/essais; D=$E/../depot; cat > $E/casser.ts <<'EOF'
const D = process.argv[2];
const { creerChercheurDePseudo } = await import(`${D}/src/brique1-recherche/index.ts`);
const { creerMinuteries } = await import(`${D}/src/brique2-minuteries/index.ts`);
const { creerChercheurDeChemin } = await import(`${D}/src/brique3-chemins/index.ts`);
const { choisirObjets } = await import(`${D}/src/brique4-transfert/index.ts`);
function essai(nom, f, prefixe) {
  try { const r = f(); console.log("OK   ", nom, "=>", JSON.stringify(r)?.slice(0, 120)); }
  catch (e) { const bon = typeof e?.message === "string" && e.message.startsWith(prefixe); console.log(bon ? "ERR  " : "!!!! ", nom, "=>", e?.constructor?.name, e?.message?.slice(0, 110)); }
}
// Brique 1
const c1 = creerChercheurDePseudo([{ id: 0, pseudo: "Brumelame" }, { id: 1, pseudo: "abc" }]);
essai("b1 saisie İ x32", () => c1.chercher("İ".repeat(32)).map(p => p.distance), "Brique 1");
essai("b1 saisie 32 espaces", () => c1.chercher(" ".repeat(32)).length, "Brique 1");
essai("b1 saisie String obj", () => c1.chercher(new String("abc")), "Brique 1");
essai("b1 saisie emoji 16", () => c1.chercher("😀".repeat(16)).length, "Brique 1");
essai("b1 comptes sparse", () => creerChercheurDePseudo([, { id: 0, pseudo: "abc" }]), "Brique 1");
essai("b1 compte proxy getter", () => { let n = 0; const o = { get pseudo() { return n++ ? 123 : "abc"; }, id: 0 }; return creerChercheurDePseudo([o]).chercher("abc"); }, "Brique 1");
essai("b1 comptes ids dupliqués", () => creerChercheurDePseudo([{ id: 0, pseudo: "abc" }, { id: 0, pseudo: "abd" }]).chercher("abc"), "Brique 1");
essai("b1 id -0", () => creerChercheurDePseudo([{ id: -0, pseudo: "abc" }]).chercher("abc"), "Brique 1");
essai("b1 pseudo avec \\n final", () => creerChercheurDePseudo([{ id: 0, pseudo: "abc\n" }]), "Brique 1");
essai("b1 comptes = arguments-like", () => creerChercheurDePseudo({ length: 1, 0: { id: 0, pseudo: "abc" } }), "Brique 1");
essai("b1 0 comptes", () => creerChercheurDePseudo([]).chercher("abc"), "Brique 1");
// mutation après construction ?
const arr = [{ id: 0, pseudo: "abc" }]; const c1b = creerChercheurDePseudo(arr); arr[0].pseudo = "zzz"; essai("b1 mutation après création", () => c1b.chercher("abc"), "Brique 1");
// Brique 2
const m = creerMinuteries();
essai("b2 armer -0", () => { m.armer(-0, 5); return m.declencherTour(5); }, "Brique 2");
essai("b2 armer id 2^53-1", () => { m.armer(Number.MAX_SAFE_INTEGER, 6); return m.declencherTour(6); }, "Brique 2");
essai("b2 armer échéance MAX_SAFE", () => { m.armer(1, Number.MAX_SAFE_INTEGER); return m.declencherTour(Number.MAX_SAFE_INTEGER); }, "Brique 2");
essai("b2 tour après MAX", () => m.declencherTour(Number.MAX_SAFE_INTEGER), "Brique 2");
essai("b2 armer après tour MAX", () => m.armer(2, Number.MAX_SAFE_INTEGER), "Brique 2");
const m2 = creerMinuteries();
essai("b2 armer '3'", () => m2.armer("3", 4), "Brique 2");
essai("b2 armer NaN", () => m2.armer(NaN, 4), "Brique 2");
essai("b2 declencher sans arg", () => m2.declencherTour(), "Brique 2");
essai("b2 reporter absent, échéance -1", () => m2.reporter(99, -1), "Brique 2");
essai("b2 annuler null", () => m2.annuler(null), "Brique 2");
// report 1e6 fois même minuterie : taille du tas
const m3 = creerMinuteries(); m3.armer(0, 10);
const t0 = performance.now(); for (let k = 0; k < 1e6; k++) m3.reporter(0, 1e9 - k);
const mem = process.memoryUsage().heapUsed / 1e6;
essai("b2 1e6 reports puis tour 5", () => { const t = performance.now(); m3.declencherTour(5); return `${(performance.now() - t).toFixed(1)} ms, heap ${mem.toFixed(0)} Mo`; }, "Brique 2");
essai("b2 ... puis tour 1e9 (vidage 1e6 entrées)", () => { const t = performance.now(); const r = m3.declencherTour(1e9); return `${r} en ${(performance.now() - t).toFixed(1)} ms`; }, "Brique 2");
// Brique 3
const carte = { largeur: 3, hauteur: 1, lignes: ["PEP"] };
const c3 = creerChercheurDeChemin(carte);
essai("b3 -0", () => c3.chercher(-0, 0), "Brique 3");
essai("b3 1.5", () => c3.chercher(1.5, 0), "Brique 3");
essai("b3 '0'", () => c3.chercher("0", 0), "Brique 3");
essai("b3 inatteignable", () => c3.chercher(0, 2), "Brique 3");
essai("b3 départ eau", () => c3.chercher(1, 0), "Brique 3");
essai("b3 lettre __proto__? lignes [\"constructor\"]", () => creerChercheurDeChemin({ largeur: 11, hauteur: 1, lignes: ["constructor"] }), "Brique 3");
essai("b3 lettre minuscule p", () => creerChercheurDeChemin({ largeur: 1, hauteur: 1, lignes: ["p"] }), "Brique 3");
essai("b3 lignes String objet", () => creerChercheurDeChemin({ largeur: 1, hauteur: 1, lignes: [new String("P")] }), "Brique 3");
essai("b3 carte tableau-like", () => creerChercheurDeChemin({ largeur: 1, hauteur: 1, lignes: { length: 1, 0: "P" } }), "Brique 3");
essai("b3 largeur 1e6 hauteur 1e6 lignes []", () => creerChercheurDeChemin({ largeur: 1e6, hauteur: 1e6, lignes: [] }), "Brique 3");
essai("b3 largeur '3'", () => creerChercheurDeChemin({ largeur: "3", hauteur: 1, lignes: ["PPP"] }), "Brique 3");
essai("b3 carte 1x1 même case", () => creerChercheurDeChemin({ largeur: 1, hauteur: 1, lignes: ["E"] }).chercher(0, 0), "Brique 3");
essai("b3 lettre surrogate", () => creerChercheurDeChemin({ largeur: 2, hauteur: 1, lignes: ["😀"] }), "Brique 3");
// carte 4096x4096 de plaine coin à coin (allocation, temps)
essai("b3 grande carte 2048² plaine, coin à coin", () => { const L = 2048; const l = "P".repeat(L); const c = creerChercheurDeChemin({ largeur: L, hauteur: L, lignes: Array(L).fill(l) }); const t = performance.now(); const r = c.chercher(0, L * L - 1); return `${r.cout} en ${(performance.now() - t).toFixed(0)} ms`; }, "Brique 3");
// Brique 4
const coffre = { id: 0, joueur: 0, ville: "A", objets: [{ nom: "x", poids: 10, rarete: "commun", valeurs: { B: 20 } }] };
essai("b4 ville __proto__", () => choisirObjets(coffre, "__proto__", 100), "Brique 4");
essai("b4 ville toString", () => choisirObjets(coffre, "toString", 100), "Brique 4");
essai("b4 valeurs JSON __proto__", () => choisirObjets({ objets: [JSON.parse('{"poids":5,"valeurs":{"__proto__":7}}')] }, "__proto__", 100), "Brique 4");
essai("b4 capacité -0", () => choisirObjets(coffre, "B", -0), "Brique 4");
essai("b4 capacité 15500.0", () => choisirObjets(coffre, "B", 15500.0), "Brique 4");
essai("b4 capacité '100'", () => choisirObjets(coffre, "B", "100"), "Brique 4");
essai("b4 coffre tableau", () => choisirObjets([], "B", 100), "Brique 4");
essai("b4 coffre { objets: sparse }", () => choisirObjets({ objets: [, coffre.objets[0]] }, "B", 100), "Brique 4");
essai("b4 objet getter changeant", () => { let n = 0; const o = { get poids() { return n++ < 1 ? 10 : 1e15; }, valeurs: { B: 1 } }; return choisirObjets({ objets: [o] }, "B", 100); }, "Brique 4");
essai("b4 valeurs Map", () => choisirObjets({ objets: [{ poids: 1, valeurs: new Map([["B", 1]]) }] }, "B", 100), "Brique 4");
essai("b4 valeurs tableau, ville '0'", () => choisirObjets({ objets: [{ poids: 1, valeurs: [5] }] }, "0", 100), "Brique 4");
essai("b4 1e6 objets", () => { const objets = Array.from({ length: 1e6 }, (_, i) => ({ poids: 1 + (i % 50), valeurs: { B: (i * 7) % 100 } })); const t = performance.now(); const r = choisirObjets({ objets }, "B", 15500); return `${r.valeurTotale} en ${(performance.now() - t).toFixed(0)} ms`; }, "Brique 4");
essai("b4 toutes valeurs 0", () => choisirObjets({ objets: [{ poids: 1, valeurs: { B: 0 } }, { poids: 2, valeurs: { B: 0 } }] }, "B", 100), "Brique 4");
EOF
cd $E && node casser.ts $D 2>&1
```

Résultat :

```
OK    b1 saisie İ x32 => [64,64]
OK    b1 saisie 32 espaces => 2
ERR   b1 saisie String obj => TypeError Brique 1 : la saisie doit être une chaîne
OK    b1 saisie emoji 16 => 2
ERR   b1 comptes sparse => TypeError Brique 1 : le compte d'indice 0 n'est pas un objet (reçu : undefined)
!!!!  b1 compte proxy getter => TypeError compte.pseudo.toLowerCase is not a function
OK    b1 comptes ids dupliqués => [{"id":0,"pseudo":"abc","distance":0},{"id":0,"pseudo":"abd","distance":1}]
OK    b1 id -0 => [{"id":0,"pseudo":"abc","distance":0}]
ERR   b1 pseudo avec \n final => RangeError Brique 1 : le compte d'indice 0 a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiff
ERR   b1 comptes = arguments-like => TypeError Brique 1 : les comptes doivent être un tableau
OK    b1 0 comptes => []
OK    b1 mutation après création => [{"id":0,"pseudo":"abc","distance":0}]
OK    b2 armer -0 => [0]
OK    b2 armer id 2^53-1 => [9007199254740991]
OK    b2 armer échéance MAX_SAFE => [1]
ERR   b2 tour après MAX => RangeError Brique 2 : le tour 9007199254740991 n'avance pas
ERR   b2 armer après tour MAX => RangeError Brique 2 : l'échéance 9007199254740991 est déjà passée
ERR   b2 armer '3' => TypeError Brique 2 : l'identifiant doit être un nombre
ERR   b2 armer NaN => RangeError Brique 2 : l'identifiant doit être un entier positif ou nul
ERR   b2 declencher sans arg => TypeError Brique 2 : le tour doit être un nombre
ERR   b2 reporter absent, échéance -1 => RangeError Brique 2 : l'échéance doit être un entier positif ou nul
ERR   b2 annuler null => TypeError Brique 2 : l'identifiant doit être un nombre
OK    b2 1e6 reports puis tour 5 => "0.0 ms, heap 124 Mo"
OK    b2 ... puis tour 1e9 (vidage 1e6 entrées) => "0 en 101.0 ms"
OK    b3 -0 => {"cout":0,"cases":[0]}
ERR   b3 1.5 => RangeError Brique 3 : la case 1.5 est hors de la carte
ERR   b3 '0' => TypeError Brique 3 : une case doit être un nombre
OK    b3 inatteignable => null
OK    b3 départ eau => {"cout":1,"cases":[1,0]}
ERR   b3 lettre __proto__? lignes ["constructor"] => RangeError Brique 3 : la lettre « c » en (0, 0) est inconnue
ERR   b3 lettre minuscule p => RangeError Brique 3 : la lettre « p » en (0, 0) est inconnue
ERR   b3 lignes String objet => TypeError Brique 3 : la carte est mal formée
ERR   b3 carte tableau-like => TypeError Brique 3 : la carte est mal formée
ERR   b3 largeur 1e6 hauteur 1e6 lignes [] => RangeError Brique 3 : la carte a 0 lignes au lieu de 1000000 (sa hauteur)
ERR   b3 largeur '3' => TypeError Brique 3 : la largeur de la carte doit être un nombre
OK    b3 carte 1x1 même case => {"cout":0,"cases":[0]}
ERR   b3 lettre surrogate => RangeError Brique 3 : la lettre « � » en (0, 0) est inconnue
OK    b3 grande carte 2048² plaine, coin à coin => "4094 en 212 ms"
ERR   b4 ville __proto__ => RangeError Brique 4 : ville inconnue « __proto__ »
ERR   b4 ville toString => RangeError Brique 4 : ville inconnue « toString »
OK    b4 valeurs JSON __proto__ => {"indices":[0],"poidsTotal
[… 777 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot/data/petite && node -e '
const c=require("./coffres.json");const lourds=[];for(const k of c)k.objets.forEach((o,i)=>{if(o.poids>350)lourds.push([k.id,i,o.nom,o.poids,o.rarete])});console.log("objets > 35 kg:",lourds);
const e=require("./evenements-minuterie.json");const ann=new Map();let reArm=0;for(const x of e){if(x.action==="annuler")ann.set(x.id,x.tour);else if(x.action==="armer"&&ann.has(x.id)){reArm++;ann.delete(x.id)}}console.log("annuler puis réarmer:",reArm);
const per={};for(const x of e){per[x.tour]??={armer:0,reporter:0,annuler:0};per[x.tour][x.action]++}console.log("tour 0",per[0],"tour 200",per[200],"tour 399",per[399]);
' ; cd ../.. && grep -n -E "0\.6|60|1 ?000|5 ?000|reporte|annule" bench/generateur/brique2.ts | head -30
```

Résultat :

```
objets > 35 kg: [ [ 1, 43, 'Enclume de forgeron', 600, 'commun' ] ]
annuler puis réarmer: 1
tour 0 { armer: 8, reporter: 59, annuler: 8 } tour 200 { armer: 90, reporter: 53, annuler: 12 } tour 399 { armer: 83, reporter: 45, annuler: 9 }
6:// événements des 400 tours rejoués (armer, reporter, annuler). bench/generer.ts
34:// - minuterie 4 : annulée au tour 50, puis réarmée (même identifiant) au tour 60.
57:const MINUTE = 60 * TOURS_PAR_SECONDE;
58:const HEURE = 60 * MINUTE;
77: * sixième, 1 000) en réapparitions et récoltes à parts égales, moins
83:/** Part des minuteries déclenchées qui sont réarmées au tour suivant (README : 60 %). */
84:const CHANCE_REARMEMENT = 0.6;
86:/** Chance, à chaque tour, qu'une minuterie en cours soit reportée (README : 1 sur 1 000). */
89:/** Chance, à chaque tour, qu'une minuterie en cours soit annulée (README : 1 sur 5 000). */
93: * Un report donne une nouvelle échéance entre le tour suivant et 600 tours plus
96:const REPORT_MAX = 600;
110:const TOUR_REARMEMENT_APRES_ANNULATION = 60;
272: * e + 1, elle est réarmée (60 %, même identifiant, durée de sa sorte) ou
306: * À égalité, l'annulation passe : la minuterie disparaît, il n'y a plus rien à reporter.
318:        ecrire(atelier, annulation, "annuler", m, null);
324:      ecrire(atelier, report, "reporter", m, m.echeance);
354:  ecrire(atelier, TOUR_REPORT_DANS_LE_VIDE, "reporter", declenchee, echeanceDansLeVide);
356:  // 4 : annulée au tour 50, réarmée au tour 60 pour une durée d'effet ; ensuite, le hasard.
357:  const annulee = suivie(ID_ANNULE_PUIS_REARME);
358:  ecrire(atelier, TOUR_ANNULATION, "annuler", annulee, null);
359:  annulee.arme = TOUR_REARMEMENT_APRES_ANNULATION;
360:  annulee.echeance = annulee.arme + tirerDuree(atelier.alea, annulee.sorte);
361:  ecrire(atelier, annulee.arme, "armer", annulee, annulee.echeance);
362:  suivre(atelier, annulee);
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && grep -n -E "^(describe|  test|  it|test|it)\(|INSTANCE|const (COMPTES|SAISIES|MINUTERIES|CARTE|DEMANDES|COFFRE|TRANSFERTS)|instance de référence" tests/brique1.test.ts tests/brique2.test.ts tests/brique3.test.ts tests/brique4.test.ts | head -50
```

Résultat :

```
tests/brique1.test.ts:3:// D'abord l'instance de référence de la fiche de cadrage (§4, brique 1) :
tests/brique1.test.ts:48:// L'instance de référence
tests/brique1.test.ts:55:const COMPTES: readonly Compte[] = [
tests/brique1.test.ts:74: * Fabrique la proposition attendue pour un compte de l'instance de référence.
tests/brique1.test.ts:81:    throw new Error(`test mal écrit : ${pseudo} n'est pas dans l'instance de référence`);
tests/brique1.test.ts:86:describe("brique 1, instance de référence (15 comptes, 6 saisies)", () => {
tests/brique1.test.ts:111:  test("saisie exacte : Gribouille", () => {
tests/brique1.test.ts:154:  test("une lettre oubliée : Brumlame", () => {
tests/brique1.test.ts:196:  test("deux lettres inversées : Zehpyr_42", () => {
tests/brique1.test.ts:238:  test("une majuscule différente : tombefeu", () => {
tests/brique1.test.ts:297:  test("une décoration oubliée : Kraken (le bon compte n'arrive que 8e)", () => {
tests/brique1.test.ts:339:  test("saisie introuvable : Qqq reçoit quand même les 10 plus proches", () => {
tests/brique1.test.ts:355:  test("le même chercheur sert pour plusieurs saisies et rend toujours la même réponse", () => {
tests/brique1.test.ts:362:  test("la brique ne modifie pas la liste des comptes qu'on lui passe", () => {
tests/brique1.test.ts:374:describe("brique 1, cas limites", () => {
tests/brique1.test.ts:398:  test("une saisie d'une seule lettre : b", () => {
tests/brique1.test.ts:414:  test(`plus de ${MAX_PROPOSITIONS} comptes : exactement ${MAX_PROPOSITIONS} propositions`, () => {
tests/brique1.test.ts:423:  test("moins de 10 comptes : tous sont proposés", () => {
tests/brique1.test.ts:437:  test("aucun compte : aucune proposition, sans erreur", () => {
tests/brique1.test.ts:448:  test("distances égales : le pseudo en minuscules départage, pas la casse d'origine", () => {
tests/brique1.test.ts:466:  test("distances et pseudos égaux en minuscules : l'identifiant croissant départage", () => {
tests/brique1.test.ts:478:  test("saisie vide : aucune proposition", () => {
tests/brique1.test.ts:485:  test("un espace dans la saisie compte comme un caractère", () => {
tests/brique1.test.ts:492:  test(`saisie de ${LONGUEUR_MAX_SAISIE} caractères : acceptée`, () => {
tests/brique1.test.ts:499:  test(`saisie de ${LONGUEUR_MAX_SAISIE + 1} caractères : RangeError`, () => {
tests/brique1.test.ts:507:  test("saisie qui n'est pas une chaîne : TypeError", () => {
tests/brique1.test.ts:522:describe("brique 1, comptes mal formés", () => {
tests/brique1.test.ts:523:  test("comptes qui ne sont pas un tableau : TypeError", () => {
tests/brique1.test.ts:537:  test("un compte qui n'est pas un objet : TypeError qui nomme son indice", () => {
tests/brique1.test.ts:546:  test("un identifiant qui n'est pas un nombre : TypeError", () => {
tests/brique1.test.ts:556:  test("un pseudo qui n'est pas une chaîne : TypeError", () => {
tests/brique1.test.ts:566:  test("un identifiant qui n'est pas un entier d'au moins 0 : RangeError", ()
[… 1834 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/testeur/depot/tests/brique1.test.ts`

Résultat :

```
40	import {
41	  type Compte,
42	  LONGUEUR_MAX_SAISIE,
43	  MAX_PROPOSITIONS,
44	  type Proposition,
45	} from "../src/contrat.ts";
46	
47	// =============================================================================
48	// L'instance de référence
49	// =============================================================================
50	
51	// Les 15 comptes. Deux pseudos à une lettre près (Brumelame et Brumelamme), un
52	// pseudo décoré (xX_Kraken_Xx), des majuscules au milieu (MarteauNoir) et un
53	// pseudo tout en capitales (TOMBEFEU). Les douze autres sont choisis bien
54	// différents les uns des autres, et aucun ne contient la lettre q.
55	const COMPTES: readonly Compte[] = [
56	  { id: 0, pseudo: "Brumelame" },
57	  { id: 1, pseudo: "Brumelamme" },
58	  { id: 2, pseudo: "xX_Kraken_Xx" },
59	  { id: 3, pseudo: "Orvalis" },
60	  { id: 4, pseudo: "TOMBEFEU" },
61	  { id: 5, pseudo: "Sylvane" },
62	  { id: 6, pseudo: "Gribouille" },
63	  { id: 7, pseudo: "Pakoto" },
64	  { id: 8, pseudo: "Zephyr_42" },
65	  { id: 9, pseudo: "Ondine" },
66	  { id: 10, pseudo: "MarteauNoir" },
67	  { id: 11, pseudo: "Vipere" },
68	  { id: 12, pseudo: "Lunatik" },
69	  { id: 13, pseudo: "Corbeau" },
70	  { id: 14, pseudo: "Hirondelle" },
71	];
72	
73	/**
74	 * Fabrique la proposition attendue pour un compte de l'instance de référence.
75	 * Elle évite de recopier l'identifiant à la main à chaque ligne : on donne le
76	 * pseudo tel qu'il est écrit dans le compte, et la distance calculée à la main.
77	 */
78	function attendu(pseudo: string, distance: number): Proposition {
79	  const compte = COMPTES.find((c) => c.pseudo === pseudo);
80	  if (compte === undefined) {
81	    throw new Error(`test mal écrit : ${pseudo} n'est pas dans l'instance de référence`);
82	  }
83	  return { id: compte.id, pseudo: compte.pseudo, distance };
84	}
85	
86	describe("brique 1, instance de référence (15 comptes, 6 saisies)", () => {
87	  // Saisie 1, exacte : « Gribouille ».
88	  //
89	  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
90	  //      1  Gribouille       6   0      0  gribouille / gribouille
91	  //      2  Hirondelle      14   6      5  gribo-uille / -hirondelle
92	  //      3  Brumelame        0   8      6  gribouille / br-umelame
93	  //      4  Brumelamme       1   8      6  gribouille / brumelamme
94	  //      5  Ondine           9   8      7  gribouille / ----ondine
95	  //      6  Orvalis          3   8      8  gribouille / or---valis
96	  //      7  Vipere          11   8      8  gribouille / -vi---pere
97	  //      8  Corbeau         13   9      7  gribouille / ---corbeau
98	  //      9  Lunatik         12   9      8  gribouille / -lunati--k
99	  //     10  MarteauNoir     10   9      8  -gribouille / marteaunoir
100	  //     --------------------------------------------------------- fin des 10
101	  //     11  Pakoto           7   9      9  gribouille / -pako---to
102	  //     12  Sylvane          5   9      8  gribouille / ---sylvane
103
[… 883 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/testeur/depot/tests/brique2.test.ts`

Résultat :

```
38	const UN_JOUR_EN_TOURS = 24 * 3_600 * 20;
39	
40	// =============================================================================
41	// 1. L'instance de référence : 8 minuteries sur 6 tours (tours 0 à 5)
42	// =============================================================================
43	//
44	// Les identifiants sont choisis exprès pour que l'ordre des identifiants ne
45	// soit jamais l'ordre attendu : une brique qui trierait par identifiant au lieu
46	// du rang échouerait à chaque départage.
47	//
48	// Armement de départ, avant le tour 0, dans l'ordre du fichier (le rang suit) :
49	//
50	// | rang | id | sorte         | échéance  | son rôle dans l'instance                      |
51	// | ---- | -- | ------------- | --------- | --------------------------------------------- |
52	// | 0    | 7  | recharge      | 2         | même échéance que 3, armée avant lui          |
53	// | 1    | 3  | recharge      | 2         | même échéance que 7, armée après lui          |
54	// | 2    | 6  | effet         | 1         | reportée au tour 0 vers 4 (garde le rang 2)   |
55	// | 3    | 2  | effet         | 4         | même échéance que 6 après son report          |
56	// | 4    | 4  | réapparition  | 5         | annulée au tour 1, réarmée au tour 3 (rang 8) |
57	// | 5    | 5  | réapparition  | 5         | même échéance que 4                           |
58	// | 6    | 1  | récolte       | 5         | reportée au tour 3 vers le tour en cours, 3   |
59	// | 7    | 0  | remise à zéro | 1 728 000 | un jour plus tard, bien au-delà de la roue    |
60	//
61	// Événements, dans l'ordre où la boucle les applique :
62	// - tour 0 : reporter(6, 4) ;
63	// - tour 1 : annuler(4) ;
64	// - tour 3 : armer(4, 5), puis reporter(1, 3) ;
65	// - tour 4 : reporter(7, 6), alors que 7 s'est déjà déclenchée au tour 2.
66	//
67	// Le calcul à la main. Notation « id:échéance/rang » pour les minuteries en
68	// cours après les événements du tour, juste avant le déclenchement.
69	//
70	// | tour | événements du tour         | en cours avant le déclenchement            | déclenchées |
71	// | ---- | -------------------------- | ------------------------------------------ | ----------- |
72	// | 0    | reporter(6, 4) -> true     | 7:2/0 3:2/1 6:4/2 2:4/3 4:5/4 5:5/5 1:5/6  | []          |
73	// |      |                            | 0:1728000/7                                |             |
74	// | 1    | annuler(4) -> true         | 7:2/0 3:2/1 6:4/2 2:4/3 5:5/5 1:5/6 0:…/7  | []          |
75	// | 2    | aucun                      | 7:2/0 3:2/1 6:4/2 2:4/3 5:5/5 1:5/6 0:…/7  | [7, 3]      |
76	// | 3    | armer(4, 5) : rang 8 ;     | 6:4/2 2:4/3 5:5/5 1:3/6 0:…/7 4:5/8        | [1]         |
77	// |      | reporter(1, 3) -> true     |                                            |             |
78	// | 4    | reporter(7, 6) -> false    | 6:4/2 2:4/3 5:5/5 0:…/7 4:5/8              | [6, 2]      |
79	// | 5    | aucun                      | 5:5/5 0:…/7 4:5/8                          |
[… 3967 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && { echo 'export function fantome(x: number): number {'; for i in $(seq 1 200); do echo "  if (x === $i) return $((i*3));"; done; echo '  return -1;'; echo '}'; } > src/brique4-transfert/fantome.ts && npm test > ../essais/couv.log 2>&1; echo "EXIT npm test avec fichier non testé: $?"; grep -E "fantome|all files" ../essais/couv.log; rm src/brique4-transfert/fantome.ts; echo ---; cat BACKLOG.md | head -60; ls conversations-ia/*; wc -l JOURNAL_IA.md
```

Résultat :

```
EXIT npm test avec fichier non testé: 0
ℹ   fantome.ts         |   0.49 |   100.00 |    0.00 | 2-203
ℹ all files            |  95.22 |    96.26 |   98.56 | 
---
# Backlog - Les Loubards

Un ticket est une tâche qu'une personne finit en une séance au plus. Il est fini quand son test passe, que son responsable l'explique sans l'IA et que le journal IA est à jour. Chaque sprint se replanifie au début de sa séance.

## Sprint 1 - le cadrage, jusqu'au mercredi 2 décembre 2026

Objectif : le dépôt prêt, les quatre instances de référence montrées en séance.

- [ ] Le projet TypeScript : package.json, tsconfig, `npm test` (toutes, Louis)
- [ ] L'instance de référence de la brique 1 et son test (1, Louis)
- [ ] L'instance de référence de la brique 2 et son test (2, Louis)
- [ ] Le générateur, échelle petite, graine 2026 : comptes, recherches, minuteries (1 et 2, Louis)
- [ ] Le harness des ateliers repris dans `bench/` (toutes, Alexandre)
- [ ] L'instance de référence de la brique 3 et son test (3, Alexandre)
- [ ] Le générateur, échelle petite : carte et demandes de chemin (3, Alexandre)
- [ ] L'instance de référence de la brique 4 et son test (4, Maxime)
- [ ] Le générateur, échelle petite : coffres de banque et demandes de transfert (4, Maxime)

## Sprint 2 - le POC de bout en bout, décembre et janvier

Objectif : une première version qui va du générateur au tour mesuré, sans chercher à être rapide.

- [ ] Le générateur aux trois échelles, mêmes empreintes à chaque lancement
- [ ] L'approche A de chaque brique, qui passe son instance de référence
- [ ] La boucle des tours dans `src/serveur/` : rejoue les 400 tours et chronomètre chaque tour, brique par brique
- [ ] La commande unique `npm run tout -- petite`, de la génération aux CSV

## Sprint 3 - séance du lundi 8 février 2027

Objectif : les briques 1 et 2 livrées et mesurées avec leur ADR.

- [ ] Brique 1 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)
- [ ] Brique 2 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)

## Sprint 4 - séance du mardi 9 février 2027

Objectif : les briques 3 et 4 livrées, l'application assemblée et mesurée.

- [ ] Brique 3 : approche B, mesures aux trois échelles, cas extrêmes, ADR (Alexandre)
- [ ] Brique 4 : approches B et C, qualité vérifiée à la petite échelle, mesures, ADR (Maxime)
- [ ] Le tour complet avec les approches retenues : le nombre de joueurs connectés où il dépasse 50 ms (les trois)

## Sprint 5 - le rendu final, jusqu'au lundi 1er mars 2027 à 23h59

- [ ] La réponse chiffrée à la question du client, dans le README
- [ ] Le README final : la commande unique vérifiée sur un autre poste, la machine, les trois échelles
- [ ] Les conversations IA et le journal IA complets
- [ ] La préparation de l'oral et du pitch du 5 mars : chaque responsable explique et modifie sa brique en direct
issue-01-socle
issue-02-contrat
issue-03-brique1-recherche
issue-04-brique2-minuteries
issue-05-brique3-chemins
issue-06-briqu
[… 139 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && ls conversations-ia/* | head -20; ls adr docs; git status --short; ls /tmp | grep -i -E "nuit|harness|csv|loubard" | head
```

Résultat :

```
issue-01-socle
issue-02-contrat
issue-03-brique1-recherche
issue-04-brique2-minuteries
issue-05-brique3-chemins
issue-06-brique4-transfert
issue-07-generateur-briques1-2
issue-08-generateur-brique3
issue-09-generateur-brique4
issue-10-harness
adr:

docs:
pilotage.md
?? bench/resultats/2026-12-02T15-28-06_fonction-vide.csv
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/depot && find conversations-ia -type f | head -20; find conversations-ia -type f | wc -l; ls -la adr; cat .gitignore | grep -n resultats; git check-ignore -v bench/resultats/x.csv || echo "CSV non ignorés"
```

Résultat :

```
conversations-ia/.gitkeep
conversations-ia/2026-12-02-J7/issue-01-socle/agent-auteur.md
conversations-ia/2026-12-02-J7/issue-01-socle/agent-revue.md
conversations-ia/2026-12-02-J7/issue-06-brique4-transfert/agent-tests.md
conversations-ia/2026-12-02-J7/issue-06-brique4-transfert/agent-code.md
conversations-ia/2026-12-02-J7/issue-06-brique4-transfert/agent-revue.md
conversations-ia/2026-12-02-J7/issue-04-brique2-minuteries/agent-tests.md
conversations-ia/2026-12-02-J7/issue-04-brique2-minuteries/agent-code.md
conversations-ia/2026-12-02-J7/issue-04-brique2-minuteries/agent-revue.md
conversations-ia/2026-12-02-J7/issue-10-harness/agent-tests.md
conversations-ia/2026-12-02-J7/issue-10-harness/agent-code.md
conversations-ia/2026-12-02-J7/issue-10-harness/agent-revue.md
conversations-ia/2026-12-02-J7/issue-09-generateur-brique4/agent-tests.md
conversations-ia/2026-12-02-J7/issue-09-generateur-brique4/agent-code.md
conversations-ia/2026-12-02-J7/issue-09-generateur-brique4/agent-revue.md
conversations-ia/2026-12-02-J7/issue-05-brique3-chemins/agent-tests.md
conversations-ia/2026-12-02-J7/issue-05-brique3-chemins/agent-code.md
conversations-ia/2026-12-02-J7/issue-05-brique3-chemins/agent-revue.md
conversations-ia/2026-12-02-J7/issue-07-generateur-briques1-2/agent-tests.md
conversations-ia/2026-12-02-J7/issue-07-generateur-briques1-2/agent-code.md
      29
total 0
drwxr-xr-x   3 ~  wheel   96  2 déc.  16:24 .
drwxr-xr-x  24 ~  wheel  768  2 déc.  16:25 ..
-rw-r--r--   1 ~  wheel    0  2 déc.  16:24 .gitkeep
CSV non ignorés
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/testeur/essais && cat > lev.ts <<'EOF'
const { distanceLevenshtein } = await import(`${process.argv[2]}/src/brique1-recherche/levenshtein.ts`);
console.log("abc/abd", distanceLevenshtein("abc", "abd"));
console.log("a / x*40 (attendu 40)", distanceLevenshtein("a", "x".repeat(40)));
console.log("x*40 / a (attendu 40)", distanceLevenshtein("x".repeat(40), "a"));
console.log("İ*32 minuscule (64 unités) / pseudo 16 : ok car b = pseudo", distanceLevenshtein("İ".repeat(32).toLowerCase(), "abcdefghijklmnop"));
EOF
node lev.ts ../depot; grep -rn "distanceLevenshtein" ../depot/src ../depot/tests | grep -v "^../depot/src/brique1-recherche/levenshtein.ts" | head -5
```

Résultat :

```
abc/abd 1
a / x*40 (attendu 40) undefined
x*40 / a (attendu 40) 40
İ*32 minuscule (64 unités) / pseudo 16 : ok car b = pseudo 63
```

### Réponse de l'agent (15:31:34 UTC)

Je n'ai trouvé aucun faux résultat ni aucun plantage sur une entrée valide dans les quatre briques. Elles tiennent leurs critères de justesse sur les vraies données de la petite échelle, et elles acceptent toutes les données du générateur. Le seul point de gravité A est le BACKLOG, qui ne dit pas ce qui reste. Le reste relève de la documentation, de la chaîne de confiance et de pièges latents.

## Problèmes, du plus grave au moins grave

**1. Le BACKLOG ne dit pas ce qui reste : A**
- **Preuve :** dans `BACKLOG.md`, aucune case n'est cochée, alors que les 9 tickets du sprint 1 sont fusionnés. Il n'y a nulle part d'état « à expliquer », alors que `CONTRIBUTING.md` (ligne 44) dit qu'une PR fusionnée « reste "à expliquer" dans `BACKLOG.md` ». Le sprint 2 annonce comme à faire « l'approche A de chaque brique » et « le générateur », déjà en partie sur `main`.
- **Référence :** consignes de ce soir (« le BACKLOG dit ce qui reste ») ; `CONTRIBUTING.md` ligne 44.
- **Correction :** marquer chaque ticket fusionné « à expliquer », cocher seulement ceux que le responsable sait expliquer sans l'IA, et ajuster le sprint 2. Quelques minutes.

**2. Le seuil de couverture est global, un fichier non testé passe : B**
- **Preuve :** j'ai ajouté `src/brique4-transfert/fantome.ts` (200 lignes, sans test). `npm test` sort avec le code 0 : fantome.ts est à 0,49 % de lignes couvertes, mais l'ensemble reste à 95,22 % (seuil 90).
- **Référence :** consigne 8 ; `package.json`, script `test`.
- **Correction :** Node n'a pas de seuil par fichier. Il faut une petite vérification par fichier (relire la sortie de couverture), ou au minimum le dire dans `CONTRIBUTING.md`. Pas en quelques minutes pour la vraie correction.

**3. Le README promet des objets de 0,1 à 35 kg, faux : B**
- **Preuve :** l'objet 43 du coffre 1, « Enclume de forgeron », pèse 600 hg (60 kg). C'est le cas limite « objet plus lourd que l'inventaire ». Le plus petit inventaire faisant 500 hg, aucun objet de 35 kg au plus ne peut créer ce cas : les deux phrases du README se contredisent.
- **Référence :** `README.md` ligne 51 et ligne 58.
- **Correction :** écrire « de 0,1 à 35 kg, plus une enclume de 60 kg pour le cas limite ». Quelques minutes.

**4. `distanceLevenshtein`, exportée, rend `undefined` sans erreur : B, piège latent**
- **Preuve :** `distanceLevenshtein("a", "x".repeat(40))` rend `undefined` au lieu de 40 (script `essais/lev.ts`). Les rangées font `LONGUEUR_MAX_SAISIE + 1` cases (`levenshtein.ts` lignes 24-25), et l'écriture hors du `Int32Array` est ignorée en silence.
- **Pourquoi c'est un piège :** `chercher` passe toujours le pseudo (16 au plus) en second, donc rien ne casse aujourd'hui. Mais une saisie en minuscules peut faire 64 unités (« İ »). Une approche B qui réutiliserait la fonction avec les arguments inversés aurait de fausses distances, sans aucune erreur. La JSDoc (« entier de 0 à max ») est fausse dans ce cas.
- **Référence :** `contrat.ts` (une distance peut dépasser 32).
- **Correction :** agrandir les rangées à la longueur de `b` quand il le faut, ou lever une RangeError. Quelques minutes.

**5. Le critère de 95 % de la brique 4 est tenu surtout grâce aux transferts faciles : B, à dire au jury**
- **Preuve :** sur 200 transferts, 123 (61,5 %) emportent tout le coffre, et un coffre est vide. Dans ces deux cas, le glouton est forcément optimal. Sur les 76 transferts restants, le glouton atteint 95 % de la meilleure valeur pour 71 seulement, soit 93,4 %, sous les 95 %.
- **Référence :** `CAHIER_DES_CHARGES.md`, critère de la brique 4.
- **Correction :** ne rien changer sans décision de l'équipe, mais donner ce chiffre dans l'ADR. Quelques minutes.

**6. Une valeur lue deux fois, entre la vérification et le calcul : C**
- **Brique 1 :** un compte dont le `pseudo` est un accesseur qui change de valeur passe la vérification, puis plante avec `compte.pseudo.toLowerCase is not a function`, sans le préfixe « Brique 1 : » (`levenshtein.ts` ligne 176, qui relit `compte.pseudo`).
- **Brique 4 :** même chose sur `poids` : vérifié à 10, relu à 1e15 dans `rangerParRatio` (`glouton.ts` lignes 70-74), le choix rendu est faux sans erreur.
- **Correction :** lire chaque champ une seule fois dans une variable locale. Quelques minutes.

**7. Le glouton emporte des objets de valeur 0 : C**
- **Preuve :** deux objets à valeur 0 donnent `{"indices":[0,1],"poidsTotal":3,"valeurTotale":0}`. Le contrat ne l'interdit pas, mais c'est du poids porté pour rien.
- **Correction :** sauter les objets dont la valeur est 0. Une ligne.

**8. Aucune relecture humaine exigée sur `main` : C, écart assumé**
- **Preuve :** `gh api .../branches/main/protection` renvoie `required_approving_review_count: 0`. C'est documenté comme un écart assumé (`CONTRIBUTING.md` ligne 44, `docs/pilotage.md`), mais un jury le relèvera. Les trois contrôles obligatoires (`qualite`, `tests`, `securite`) sont en mode strict, avec `enforce_admins` à vrai.

**9. L'horodatage des CSV est en UTC : C**
- **Preuve :** un CSV écrit à 16 h 28 heure locale s'appelle `2026-12-02T15-28-06_fonction-vide.csv` (`harness.ts` ligne 395, `toISOString`). Deux lancements dans la même seconde s'écrasent.
- **Correction :** le dire dans le README, ou ajouter un compteur. Quelques minutes.

**10. Petits défauts du générateur : C**
- La graine `02026` est acceptée comme 2026.
- `npm run generer -- 7 petite` écrase `data/petite/` sans garder la graine utilisée nulle part.

## Les chiffres mesurés sur la petite échelle (graine 2026)

**Brique 1 (Levenshtein en force brute) :**
- Rappel sur les saisies avec faute : 56/56, soit 100 %. Hors simple faute de majuscule : 45/45, soit 100 %.
- Les 16 saisies exactes ont le bon compte en tête ; aucune des 8 introuvables n'existe en réalité.
- Temps par recherche, mesure grossière hors harness : médiane 33,7 ms, 95e centile 42,6 ms pour un budget de 5 ms. La fiche le prédisait.

**Brique 2 (tas binaire) :**
- 400 tours rejoués : 50 000 armements de départ, puis 63 514 événements (39 597 armer, 20 013 reporter, 3 904 annuler).
- 35 761 déclenchements. Comparé à mon modèle naïf : aucun tour différent, aucune erreur levée, aucun déclenchement en avance, en retard ou en double.
- Les cas limites sont là : 1 report qui rend false (minuterie déjà déclenchée), 1 annulation suivie d'un réarmement, 122 échéances au-delà de la roue, 4 461 échéances partagées au départ.

**Brique 3 (Dijkstra avec tas) :**
- Les 8 000 chemins sont bien formés : cases voisines, franchissables, somme égale au coût annoncé.
- J'en ai vérifié 1 029 contre un Bellman-Ford naïf (un sur huit, plus tous les inatteignables) : aucun écart.
- 37 demandes rendent null, et les 37 sont réellement inatteignables.
- Le cas « monstre sur la case du joueur » est présent une fois ; 489 chemins de l'échantillon font un détour.
- Temps par tour, mesure grossière : médiane 0,88 ms, 95e centile 1,50 ms.

**Brique 4 (glouton par ratio) :**
- 195/200 transferts à au moins 95 % de la meilleure valeur, soit 97,5 % : le critère est tenu.
- Les 5 en dessous : 92,8, 94,3, 71,5, 86,8 et 89,1 %.
- Aucune erreur levée ; les cas limites du README sont tous présents.

## Ce que j'ai essayé sans rien casser

- **Données :** les quatre fabriques et les 400 tours acceptent tout ce que le générateur écrit. Pas de doublon de pseudo, même sans tenir compte de la casse. Répartition des saisies : 70 % avec faute, 20 % exactes, 10 % introuvables.
- **Reproductibilité :** empreintes `shasum` identiques sur deux processus, et aussi avec `TZ=Pacific/Kiritimati LC_ALL=tr_TR.UTF-8`. Aucun `Math.random`, aucune horloge, aucun `localeCompare` dans le générateur.
- **Brique 1 :** saisie de 32 « İ » (distance 64, comme le contrat l'annonce), tableau à trous, objet qui imite un tableau, `\n`, `-0`, identifiants en double, modification des comptes après construction.
- **Brique 2 :** `-0`, `2^53-1`, NaN, chaîne, sans argument, `null`. Un million de reports sur une même minuterie : 124 Mo, et 101 ms pour vider le tas. C'est voulu et documenté.
- **Brique 3 :** `-0`, 1.5, `"0"`, `"constructor"`, lettre minuscule, emoji, `String` objet, carte annoncée en 1e6 x 1e6 sans lignes (refusée sans allouer de mémoire). Carte de 2 048² en plaine, d'un coin à l'autre : 212 ms.
- **Brique 4 :** villes `__proto__` et `toString` (y compris une clé `__proto__` créée par JSON), capacité `-0` ou `"100"`, tableau à trous, `Map` à la place de `valeurs`, un million d'objets en 258 ms.
- **Commandes :**
  - `npm run verifier` sort avec le code 0 (couverture 98,74 % des lignes, 96,26 % des branches, 99,28 % des fonctions).
  - `npm run bench` écrit son CSV.
  - `npm run tout -- petite` tourne en 1,6 s et s'arrête à « [3/4] mesures », comme prévu.
  - Les mauvais arguments de `generer` sortent avec le code 2 et un message clair ; lancé depuis un autre dossier, il écrit bien dans le `data/` du dépôt.
- **Instances de référence :** elles sont conformes à la fiche pour les briques 1 et 2 ; je n'ai pas relu celles des briques 3 et 4.

## Ce que je n'ai pas eu le temps de regarder

- Le code interne du harness (médiane, 95e centile, CSV) et de `bench/tout.ts`, au-delà de les lancer.
- Les règles de distribution fines du générateur (les 60 % de réarmement, par exemple).
- La qualité des tests : un test qui passerait sans rien vérifier.
- `docs/pilotage.md`, le modèle de PR, et l'export complet des conversations dans `conversations-ia/`.

Rien n'a été commité. Le seul fichier non suivi laissé dans le clone est le CSV de `npm run bench`. Mes scripts sont dans `<tmp-session>/scratchpad/testeur/essais/` : `b1.ts`, `b2.ts`, `b3.ts` et `b4.ts` pour les critères, `casser.ts` pour les entrées piégées, `lev.ts` pour le problème 4. Chacun se lance avec `node <script> <chemin du dépôt>`.
