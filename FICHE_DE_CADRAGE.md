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
| Approche B | index de trigrammes en mémoire |
| Une troisième approche | index PostgreSQL pg_trgm, dans PGlite |
| La prédiction | La force brute calcule une distance contre chaque pseudo : à la moyenne échelle, 500 000 distances d'une centaine d'opérations, soit des dizaines de millions d'opérations par recherche ; nous pensons qu'elle dépasse les 5 ms dès la petite échelle. L'index de trigrammes ne compare la saisie qu'aux pseudos qui partagent un de ses morceaux de trois lettres ; son coût suit la longueur des listes parcourues, qui grandit avec le nombre de comptes : nous pensons qu'il tient le budget à la moyenne échelle mais pas à la grande, où il faut 20 recherches par tour dans 5 millions de comptes. pg_trgm suit le même principe mais chaque recherche passe par la base : nous pensons qu'il sera plus lent que l'index en mémoire, sans en avoir la place en mémoire dans le serveur. |
| L'instance de référence | 15 comptes, dont deux pseudos à une lettre près (Brumelame et Brumelamme), un pseudo décoré (xX_Kraken_Xx) et des majuscules ; 6 saisies : une exacte, une lettre oubliée, deux lettres inversées, une majuscule différente, une décoration oubliée, une introuvable ; les résultats attendus écrits à la main. |
| Le ou la responsable | Louis Scarfone |

### Brique 2 - Ordonner et prioriser : déclencher les minuteries à l'heure

| | |
| --- | --- |
| Le besoin du client, en une phrase | À chaque tour, déclencher dans l'ordre les recharges, les effets et les réapparitions arrivés à échéance, alors que les joueurs en reportent et en annulent sans cesse. |
| Le critère d'acceptation | Pour 95 tours sur 100, les minuteries du tour traitées en moins de 5 ms ; aucune minuterie déclenchée en avance, en retard ou deux fois. |
| La taille du problème aux trois échelles | petite : 50 000 minuteries en cours ; moyenne : 500 000 ; grande : 5 000 000 |
| Approche A | tas binaire, les reports et les annulations laissant des entrées périmées qu'on saute à la sortie |
| Approche B | file à seaux, un seau par tour sur une roue de 12 000 tours (10 minutes), plus une réserve pour les échéances au-delà |
| Une troisième approche | tri complet de la liste à chaque tour, la version naïve |
| La prédiction | Les échéances sont des numéros de tour entiers et presque toutes tombent dans les 10 minutes : la file à seaux range et sort une minuterie en temps constant, nous pensons qu'elle gagne à toutes les échelles. Le tas coûte un log n par opération et grossit des entrées périmées laissées par les reports : il tiendra la moyenne échelle mais s'approchera des 5 ms à la grande. Le tri complet coûte n log n à chaque tour, 20 fois par seconde : nous pensons qu'il casse dès la petite échelle. |
| L'instance de référence | 8 minuteries sur 6 tours : deux à la même échéance (l'ordre d'armement départage), une reportée, une annulée puis réarmée, une reportée au tour en cours, une remise à zéro quotidienne au-delà de la roue ; l'ordre de déclenchement attendu écrit à la main. |
| Le ou la responsable | Louis Scarfone |

### Brique 3 - Parcourir un réseau : faire poursuivre les joueurs par les monstres

| | |
| --- | --- |
| Le besoin du client, en une phrase | Donner à chaque monstre en chasse le chemin le moins coûteux jusqu'au joueur qu'il poursuit, en tenant compte du terrain. |
| Le critère d'acceptation | Pour 95 tours sur 100, les chemins du tour en moins de 20 ms ; chaque chemin le moins coûteux possible ; un joueur inatteignable signalé. |
| La taille du problème aux trois échelles | petite : 16 384 cases, 20 chemins par tour ; moyenne : 262 144 cases, 200 chemins par tour ; grande : 4 194 304 cases, 2 000 chemins par tour |
| Approche A | Dijkstra avec tas, arrêté dès qu'il atteint le joueur |
| Approche B | A*, avec la distance de Manhattan comme estimation : chaque pas coûte au moins 1, elle ne surestime jamais |
| Une troisième approche | aucune ; la carte est rangée en tableaux compacts (un octet de terrain par case, les quatre voisins calculés). La matrice est écartée par le calcul : 262 144 x 262 144 cases à la moyenne échelle. |
| La prédiction | Le joueur poursuivi est proche du monstre : A* fonce vers lui et visite bien moins de cases que Dijkstra, qui s'étend dans toutes les directions. Nous pensons qu'A* tient les 200 chemins de la moyenne échelle et que Dijkstra ne les tient pas ; aucun des deux ne tiendra les 2 000 chemins de la grande. La taille de la carte compte peu tant que le joueur est atteignable ; un joueur inatteignable, lui, fait parcourir toute sa région de la carte : à la grande échelle, des millions de cases pour une seule demande. |
| L'instance de référence | une carte de 6 x 6 cases et 3 demandes : la ligne droite traverse un marais alors qu'un détour par la plaine coûte moins, un joueur sur une île est inatteignable, un monstre est déjà sur la case du joueur ; les coûts attendus calculés à la main. |
| Le ou la responsable | Alexandre Duro |

### Brique 4 - Optimiser sous contrainte : préparer un transfert entre deux villes

| | |
| --- | --- |
| Le besoin du client, en une phrase | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter sans dépasser ce que sa monture peut porter, pour que leur revente en ville B rapporte le plus de pièces d'or. |
| Le critère d'acceptation | Pour 95 tours sur 100, les transferts du tour en moins de 5 ms ; au moins 95 % de la meilleure valeur pour 95 transferts sur 100, vérifié à la petite échelle. |
| La taille du problème aux trois échelles | petite : coffres de 10 à 50 objets, un transfert tous les 2 tours ; moyenne : 50 à 200 objets, 5 transferts par tour ; grande : 200 à 1 000 objets, 50 transferts par tour. À toutes les échelles, l'inventaire porte de 500 à 15 500 hg selon la monture. |
| Approche A | glouton par ratio, la valeur divisée par le poids |
| Approche B | programmation dynamique, la capacité de l'inventaire comptée en hectogrammes |
| Une troisième approche | backtracking avec une borne et un plafond de noeuds, pour avoir le meilleur choix exact |
| La prédiction | Le glouton trie les objets, n log n, et sera le plus rapide à toutes les échelles ; mais un objet légendaire lourd qui ne rentre plus après les petits objets le piège : nous pensons qu'il passera sous les 95 % sur quelques transferts. La programmation dynamique trouve toujours le meilleur choix, mais sa table compte objets fois hectogrammes : son coût dépend de la monture plus que du coffre. Avec un bœuf de trait (15 500 hg) et 1 000 objets, c'est 15 millions de cases pour un seul transfert ; nous pensons qu'elle tient la petite échelle, qu'elle casse à la moyenne à cause des grosses montures, et qu'on peut l'alléger quand tout le coffre rentre dans l'inventaire. Le backtracking est exact et rapide quand la borne coupe, mais certains coffres le font exploser : il lui faut un plafond. |
| L'instance de référence | un coffre de 6 objets et deux transferts : l'un avec un inventaire de 10 kg, où une épée légendaire lourde piège le glouton, l'autre avec une mule qui emporte tout le coffre ; deux objets au même ratio, un objet plus lourd que l'inventaire de 10 kg ; la valeur n'est jamais égale au poids ; le meilleur choix vérifié par force brute (64 combinaisons). |
| Le ou la responsable | Maxime Caville |

## 5. Le premier sprint, jusqu'au 2 décembre

| Ticket | Brique | Qui | Fini quand |
| --- | --- | --- | --- |
| Le projet TypeScript : package.json, tsconfig, la commande `npm test` | toutes | Louis | Alexandre clone le dépôt et lance `npm test` sans aide |
| L'instance de référence de la brique 1 et son test | 1 | Louis | le test échoue tant que la brique n'existe pas |
| L'instance de référence de la brique 2 et son test | 2 | Louis | l'ordre attendu est écrit à la main, vérifié à deux |
| Le générateur, échelle petite, graine 2026 : les comptes, les recherches et les minuteries | 1, 2 | Louis | deux lancements donnent la même empreinte `shasum` |
| Le harness des ateliers repris dans `bench/` | toutes | Alexandre | il mesure une fonction vide et écrit un CSV |
| L'instance de référence de la brique 3 et son test | 3 | Alexandre | les coûts attendus sont calculés à la main, vérifiés à deux |
| Le générateur, échelle petite : la carte et les demandes de chemin | 3 | Alexandre | deux lancements donnent la même empreinte `shasum` |
| L'instance de référence de la brique 4 et son test | 4 | Maxime | le meilleur choix est vérifié par force brute |
| Le générateur, échelle petite : les coffres de banque et les demandes de transfert | 4 | Maxime | deux lancements donnent la même empreinte `shasum` |

Les sprints suivants se planifient dans `BACKLOG.md`, au début de chaque séance.

## 6. L'IA dans l'équipe

- Les outils : Claude Code.
- Le fichier de contexte : `CLAUDE.md`, à la racine du dépôt.
- L'export des conversations : `conversations-ia/`, un fichier par conversation, nommé par date et par brique, commité à chaque séance.
- Notre règle : aucune fonction n'est commitée tant que son responsable ne sait pas l'expliquer sans l'IA.

## 7. Nos questions pour le 2 décembre

- Les minuteries de la brique 2 pourraient tenir leur budget jusqu'à la grande échelle : si c'est le cas, suffit-il de donner le volume où la plus rapide casserait ?
- Si pg_trgm dans PGlite ne tient pas en mémoire avec 5 millions de comptes, peut-on estimer la grande échelle par la complexité ?
- Peut-on garder le backlog dans `BACKLOG.md` et ouvrir aussi des tickets sur la plateforme du dépôt ?
