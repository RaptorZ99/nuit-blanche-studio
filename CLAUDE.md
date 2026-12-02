# CLAUDE.md - Nuit Blanche Studio

Projet du rendu 2 d'Algorithmie comparative (M2 EFREI Bordeaux), équipe Les Loubards. Client fictif : Nuit Blanche Studio, qui exploite le jeu en ligne Terres d'Estuaire. Question du client : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? »

On livre une simulation côté serveur, pas un jeu jouable. Elle comprend quatre briques, un générateur de données et une boucle qui rejoue 400 tours et les chronomètre.

Les références, dans cet ordre : `CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `BACKLOG.md`. On les suit à la lettre.

## Les briques

| Brique | Responsable | Budget par tour | Approches |
| --- | --- | --- | --- |
| 1. Retrouver un joueur par son pseudo (`src/brique1-recherche/`) | Louis Scarfone | 5 ms | Levenshtein en force brute, index de trigrammes, pg_trgm (PGlite) |
| 2. Déclencher les minuteries (`src/brique2-minuteries/`) | Louis Scarfone | 5 ms | tas binaire, file à seaux, tri complet |
| 3. Poursuite des monstres sur la carte (`src/brique3-chemins/`) | Alexandre Duro | 20 ms | Dijkstra avec tas, A* (Manhattan) |
| 4. Préparer un transfert entre deux villes (`src/brique4-transfert/`) | Maxime Caville | 5 ms | glouton par ratio, programmation dynamique, backtracking |

Le reste du tour (15 ms) est hors projet. La boucle des tours (`src/serveur/`) est commune aux trois. Les échelles (petite, moyenne, grande) et les critères d'acceptation sont dans le cahier des charges.

## Les commandes

- `npm test` : les tests de `tests/` ;
- `npm run generer -- 2026 petite` : le générateur ;
- `npm run bench` : le harness ;
- `npm run tout -- petite` : la commande unique (génération, tests, mesures, CSV). Elle doit tourner en moins de 10 minutes.

Ces commandes se créent au fil des tickets. Quand une commande change, on met le README à jour.

## Comment travailler

- Un seul ticket du `BACKLOG.md` à la fois, rien en plus.
- On ne change jamais une approche, un seuil, un volume ou une prédiction sans décision de l'équipe : on le signale.
- Pour une brique, son instance de référence et son test dans `tests/` viennent d'abord.
- `npm test` passe avant de dire que c'est fini.
- On explique en français simple ce qui a été fait (ce que fait chaque fonction, sa complexité, ses cas limites), et on propose la ligne du `JOURNAL_IA.md`.
- Chacun reste dans le dossier de sa brique. Un changement dans un fichier commun (`package.json`, harness, générateur, `src/serveur/`) se signale.
- La règle du cours : « ne modifie que le dossier de ta brique ». Chaque fichier partagé a un propriétaire, listé dans `CONTRIBUTING.md` (« Propriétaires des fichiers partagés ») ; on ne le modifie que par un ticket dédié.
- On ne commite pas sans qu'on le demande. Les messages sont courts, en français, et ne mentionnent jamais la session de l'IA.

## Les règles du code

- TypeScript, Node 24 : les scripts (`generer`, `bench`, `tout`) passent par `tsx` ; les tests (`node:test`) passent par Node seul, qui retire lui-même les types, pour une couverture juste.
- Le code des ateliers du cours sert de modèle (`../efrei-logistique-perf/bench/`) : on l'adapte et on le comprend avant de le reprendre.
- Aucun aléa sans graine : pas de `Math.random()`, pas d'heure. La graine est 2026.
- Le générateur (`bench/generer.ts`) n'écrit que des données : un JSON par sorte d'objet dans `data/<échelle>/`, qui n'est pas commité. Même graine, mêmes empreintes. Les volumes sont ceux du cahier des charges, et les cas limites du README sont là dès la petite échelle.
- Les mesures passent par le harness lancé avec `--expose-gc` : échauffement, répétitions, résultat consommé, médiane et 95e centile, CSV dans `bench/resultats/`. Une mesure sans CSV n'est pas une mesure. On mesure sur secteur, sans application lourde ouverte.
- Un ADR par brique dans `adr/`, sur le modèle du carnet d'ADR, avec en plus la prédiction de la fiche confrontée à la mesure.
- Du code simple : le responsable doit pouvoir le modifier en direct devant le jury.
- Aucune donnée réelle, aucun secret. Un paquet npm se vérifie avant d'être installé.
- Un contrôle se prouve avant de servir. Avant de s'appuyer sur un seuil, un test ou une formule, on le fait échouer exprès sur un exemple jetable : une fonction jamais appelée pour la couverture, un zéro en tête pour une somme de contrôle, un fichier cassé pour un chargement. Un contrôle qu'on n'a jamais vu échouer ne protège de rien.

## Les pièges déjà repérés

- Brique 1 : normaliser la casse ; le rappel se compte sur les saisies avec faute.
- Brique 2 : à échéance égale, l'ordre d'armement départage ; reporter ou annuler puis réarmer ne doit jamais déclencher deux fois (une version par minuterie) ; une échéance au-delà de la roue passe par la réserve.
- Brique 3 : le coût d'un pas est celui de la case d'arrivée, donc le réseau est orienté. Pas de remise à zéro d'un tableau de toute la carte à chaque recherche. Un joueur inatteignable se détecte, sinon il fait parcourir toute la région.
- Brique 4 : les poids sont en hectogrammes entiers et la valeur n'est jamais égale au poids. La taille du coffre et la capacité de l'inventaire varient (de 500 à 15 500 hg selon la monture), donc la table de la programmation dynamique dépend de la monture. Le backtracking a besoin d'un plafond de noeuds. La qualité se compare au résultat exact.

## L'IA

- Elle est autorisée sur tout le projet depuis le 29 novembre 2026, à condition que l'équipe comprenne.
- Chaque conversation s'exporte avec `/export` dans `conversations-ia/`, nommée par date et par brique, et se commite à chaque séance.
- On écrit en français, avec les accents.
