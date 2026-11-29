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
- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour le butin, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
- « Pour 95 tours sur 100 » veut dire que 95 % des tours rejoués respectent le seuil : c'est ce que ressentent les joueurs au pic, mieux qu'une moyenne.
- Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, un coffre qui se remplit, la remise à zéro quotidienne. Son échéance est le tour où elle se déclenche.
- Armer une minuterie, c'est la lancer ; la reporter, c'est changer son échéance (une potion bue une deuxième fois, un sort interrompu) ; l'annuler, c'est la retirer (un joueur qui se déconnecte).
- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
- Le coût d'un pas est le coût de la case où l'on entre : plaine 1, forêt 3, colline 5, marais 8 ; l'eau et la montagne sont infranchissables. Un monstre se déplace vers les quatre cases voisines. Aller de la plaine au marais coûte 8 et revenir coûte 1 : le réseau des cases est orienté.
- Un monstre en chasse poursuit un joueur ; il recalcule son chemin quand le joueur s'est déplacé.
- Un coffre contient le butin d'un monstre vaincu : des objets qui ont chacun un poids, une valeur et une rareté (commun, rare, épique, légendaire).
- L'hectogramme (hg) vaut 100 grammes : les poids sont comptés en hectogrammes entiers.
- La pièce d'or est la monnaie du jeu ; la valeur d'un objet se compte en pièces d'or.
- La place restante du sac est le poids, en hectogrammes, qu'un joueur peut encore porter ; un sac vide porte 50 kg.
- Un boss du monde est un monstre géant combattu par des centaines de joueurs à la fois ; il arrive avec l'extension Grande Marée.

## Les quatre briques

| Brique | Ce que la plateforme doit faire | Famille | Au moins deux approches parmi |
| --- | --- | --- | --- |
| 1. Retrouver un joueur par son pseudo | Retrouver le compte dont le joueur tape le pseudo, fautes de frappe comprises, pour l'ajouter en ami ou le signaler. Critère : pour 95 tours sur 100, toutes les recherches du tour tiennent en 5 ms, et le bon compte figure parmi les 10 propositions pour au moins 95 saisies avec une faute sur 100. | Retrouver | tableau, Set, Map, dichotomie ; index inversé, index de trigrammes, distance de Levenshtein, index PostgreSQL pg_trgm |
| 2. Déclencher les minuteries à l'heure | À chaque tour, déclencher les minuteries arrivées à échéance, dans l'ordre de leur échéance puis de leur armement, alors que les joueurs en reportent et en annulent sans cesse. Critère : pour 95 tours sur 100, les minuteries du tour sont traitées en 5 ms, et aucune ne se déclenche en avance, en retard ou deux fois. | Ordonner et prioriser | tri complet, tas binaire, file à seaux ; tas de taille K, quickselect |
| 3. Faire poursuivre les joueurs par les monstres | Trouver le chemin le moins coûteux d'un monstre jusqu'au joueur qu'il poursuit, sur la carte en cases. Critère : pour 95 tours sur 100, tous les chemins demandés pendant le tour tiennent en 20 ms, et chaque chemin rendu est le moins coûteux possible ; un joueur inatteignable est signalé comme tel. | Parcourir un réseau | matrice, listes d'adjacence ou tableaux compacts ; Dijkstra simple, Dijkstra avec tas, A* |
| 4. Ramasser le butin d'un coffre | Choisir les objets du coffre qui tiennent dans la place restante du sac et rapportent le plus de pièces d'or. Critère : pour 95 tours sur 100, les coffres ouverts pendant le tour sont traités en 5 ms, et le sac atteint au moins 95 % de la meilleure valeur possible pour 95 coffres sur 100, vérifié à la petite échelle. | Optimiser sous contrainte | plus proche voisin, insertion au meilleur endroit, 2-opt, recuit simulé ; glouton par ratio, programmation dynamique, backtracking |

## Les volumes et les trois échelles

Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic.

| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Recherches de pseudo par tour | Minuteries en cours | Carte | Chemins demandés par tour | Coffres ouverts par tour | Objets par coffre |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Petite | le serveur de test du studio | 5 000 | 50 000 | une tous les 5 tours | 50 000 | 128 x 128, soit 16 384 cases | 20 | 2 | 20 |
| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 | 500 000 | 2 | 500 000 | 512 x 512, soit 262 144 cases | 200 | 20 | 100 |
| Grande | l'extension Grande Marée et ses boss du monde | 500 000 | 5 000 000 | 20 | 5 000 000 | 2 048 x 2 048, soit 4 194 304 cases | 2 000 | 200 | 1 000 |

## Les données

Le générateur, à graine fixe, produit :

- Compte : identifiant, pseudo.
- Recherche : numéro du tour, texte tapé (exact, avec une faute ou introuvable), identifiant du compte visé (vide si introuvable).
- Minuterie de départ : identifiant, joueur, sorte (recharge, effet, réapparition, coffre, remise à zéro quotidienne), tour d'échéance.
- Événement de minuterie : numéro du tour, action (armer, reporter ou annuler), identifiant de la minuterie, joueur, nouveau tour d'échéance.
- Carte : largeur, hauteur, terrain de chaque case.
- Demande de chemin : numéro du tour, identifiant du monstre, case du monstre, case du joueur poursuivi.
- Coffre : identifiant, liste d'objets ; chaque objet a un nom, un poids en hectogrammes, une valeur en pièces d'or et une rareté.
- Ouverture de coffre : numéro du tour, joueur, identifiant du coffre, place restante du sac en hectogrammes.

Les instances de référence, écrites à la main dans tests/ :

- Brique 1 : 15 comptes et 6 saisies.
- Brique 2 : 8 minuteries sur 6 tours.
- Brique 3 : une carte de 6 x 6 cases et 3 demandes de chemin.
- Brique 4 : un coffre de 6 objets et un sac de 10 kg.

## Ce qui reste libre

Le langage, la base, l'architecture.

## Contrôle du cadre

| Règle | Verdict | Pourquoi |
| --- | --- | --- |
| R1 | OK | Les quatre briques sont des fonctions du serveur du jeu et chacune prend une part du budget du tour : chacune pèse sur le nombre de joueurs que le serveur tient. |
| R2 | OK | D'une échelle à l'autre grandissent les comptes, les minuteries, la carte, les chemins par tour, les coffres par tour et leurs objets. |
| R3 | OK | La petite échelle est le serveur de test, la moyenne le pic d'aujourd'hui, la grande vaut dix fois la moyenne. |
| R4 | OK | Chaque brique a un seuil de temps tiré du budget du tour ; la qualité minimale du butin se vérifie à la petite échelle. |
| R5 | OK | La question appelle un nombre de joueurs connectés. |
| R6 | OK | Le studio, le jeu, les pseudos et les objets sont inventés ; toutes les données sont générées. |
| R7 | OK | Un serveur de jeu en ligne n'est ni une livraison, ni une marketplace, ni une billetterie, ni un rapprochement d'offres et de candidats. |
| R8 | OK | Comptes, minuteries, carte, demandes et coffres se génèrent avec une graine fixe, sans données ouvertes. |
| R9 | OK | La valeur d'un objet dépend de sa rareté et d'un tirage à part : elle n'est jamais égale à son poids. |
