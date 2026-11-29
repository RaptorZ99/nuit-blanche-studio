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
- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-dire le nombre d'objets rangés, varie d'un joueur à l'autre.
- Un objet a un poids, une rareté (commun, rare, épique, légendaire) et une valeur de revente, qui change d'une ville à l'autre.
- Un transfert, c'est un joueur qui prend des objets dans son coffre de la ville A pour aller les revendre en ville B.
- L'hectogramme (hg) vaut 100 grammes : les poids sont comptés en hectogrammes entiers.
- La pièce d'or est la monnaie du jeu ; la valeur d'un objet se compte en pièces d'or.
- L'inventaire est ce que le joueur porte sur lui pendant le trajet. Sa capacité, en hectogrammes, dépend de sa monture : 50 kg avec le sac seul, 200 kg avec un cheval, 450 kg avec une mule, 1 550 kg avec un bœuf de trait.

## Les quatre briques

| Brique | Ce que la plateforme doit faire | Famille | Au moins deux approches parmi |
| --- | --- | --- | --- |
| 1. Retrouver un joueur par son pseudo | Retrouver le compte dont le joueur tape le pseudo, fautes de frappe comprises, pour l'ajouter en ami ou le signaler. Critère : pour 95 tours sur 100, toutes les recherches du tour tiennent en 5 ms, et le bon compte figure parmi les 10 propositions pour au moins 95 saisies avec une faute sur 100. | Retrouver | tableau, Set, Map, dichotomie ; index inversé, index de trigrammes, distance de Levenshtein, index PostgreSQL pg_trgm |
| 2. Déclencher les minuteries à l'heure | À chaque tour, déclencher les minuteries arrivées à échéance, dans l'ordre de leur échéance puis de leur armement, alors que les joueurs en reportent et en annulent sans cesse. Critère : pour 95 tours sur 100, les minuteries du tour sont traitées en 5 ms, et aucune ne se déclenche en avance, en retard ou deux fois. | Ordonner et prioriser | tri complet, tas binaire, file à seaux ; tas de taille K, quickselect |
| 3. Faire poursuivre les joueurs par les monstres | Trouver le chemin le moins coûteux d'un monstre jusqu'au joueur qu'il poursuit, sur la carte en cases. Critère : pour 95 tours sur 100, tous les chemins demandés pendant le tour tiennent en 20 ms, et chaque chemin rendu est le moins coûteux possible ; un joueur inatteignable est signalé comme tel. | Parcourir un réseau | matrice, listes d'adjacence ou tableaux compacts ; Dijkstra simple, Dijkstra avec tas, A* |
| 4. Préparer un transfert entre deux villes | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter dans son inventaire sans dépasser ce que sa monture peut porter, pour que leur revente en ville B rapporte le plus de pièces d'or. Critère : pour 95 tours sur 100, les transferts du tour sont traités en 5 ms, et l'inventaire atteint au moins 95 % de la meilleure valeur possible pour 95 transferts sur 100, vérifié à la petite échelle. | Optimiser sous contrainte | plus proche voisin, insertion au meilleur endroit, 2-opt, recuit simulé ; glouton par ratio, programmation dynamique, backtracking |

## Les volumes et les trois échelles

Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic. La capacité de l'inventaire ne dépend pas de l'échelle : 30 % des joueurs ont le sac seul, 35 % un cheval, 25 % une mule et 10 % un bœuf de trait.

| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Recherches de pseudo par tour | Minuteries en cours | Carte | Chemins demandés par tour | Transferts par tour | Objets dans le coffre |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Petite | le serveur de test du studio | 5 000 | 50 000 | une tous les 5 tours | 50 000 | 128 x 128, soit 16 384 cases | 20 | un tous les 2 tours | 10 à 50 |
| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 | 500 000 | 2 | 500 000 | 512 x 512, soit 262 144 cases | 200 | 5 | 50 à 200 |
| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 20 | 5 000 000 | 2 048 x 2 048, soit 4 194 304 cases | 2 000 | 50 | 200 à 1 000 |

## Les données

Le générateur, à graine fixe, produit :

- Compte : identifiant, pseudo.
- Recherche : numéro du tour, texte tapé (exact, avec une faute ou introuvable), identifiant du compte visé (vide si introuvable).
- Minuterie de départ : identifiant, joueur, sorte (recharge, effet, réapparition, récolte, remise à zéro quotidienne), tour d'échéance.
- Événement de minuterie : numéro du tour, action (armer, reporter ou annuler), identifiant de la minuterie, joueur, nouveau tour d'échéance.
- Carte : largeur, hauteur, terrain de chaque case.
- Demande de chemin : numéro du tour, identifiant du monstre, case du monstre, case du joueur poursuivi.
- Coffre de banque : identifiant, joueur, ville, liste d'objets ; chaque objet a un nom, un poids en hectogrammes, une rareté et sa valeur de revente en pièces d'or dans chaque ville.
- Demande de transfert : numéro du tour, joueur, coffre de départ (ville A), ville d'arrivée B, monture, capacité de l'inventaire en hectogrammes.

Les instances de référence, écrites à la main dans tests/ :

- Brique 1 : 15 comptes et 6 saisies.
- Brique 2 : 8 minuteries sur 6 tours.
- Brique 3 : une carte de 6 x 6 cases et 3 demandes de chemin.
- Brique 4 : un coffre de 6 objets et deux demandes de transfert, avec deux capacités d'inventaire différentes.

## Ce qui reste libre

Le langage, la base, l'architecture.

## Contrôle du cadre

| Règle | Verdict | Pourquoi |
| --- | --- | --- |
| R1 | OK | Les quatre briques sont des fonctions du serveur du jeu et chacune prend une part du budget du tour : chacune pèse sur le nombre de joueurs que le serveur tient. |
| R2 | OK | D'une échelle à l'autre grandissent les comptes, les minuteries, la carte, les chemins par tour, les transferts par tour et la taille des coffres. |
| R3 | OK | La petite échelle est le serveur de test, la moyenne le pic d'aujourd'hui, la grande vaut dix fois la moyenne. |
| R4 | OK | Chaque brique a un seuil de temps tiré du budget du tour ; la qualité minimale des transferts se vérifie à la petite échelle. |
| R5 | OK | La question appelle un nombre de joueurs connectés. |
| R6 | OK | Le studio, le jeu, les pseudos et les objets sont inventés ; toutes les données sont générées. |
| R7 | OK | Un serveur de jeu en ligne n'est ni une livraison, ni une marketplace, ni une billetterie, ni un rapprochement d'offres et de candidats. |
| R8 | OK | Comptes, minuteries, carte, coffres et demandes se génèrent avec une graine fixe, sans données ouvertes. |
| R9 | OK | La valeur de revente d'un objet dépend de sa rareté, de la ville et d'un tirage à part : elle n'est jamais égale à son poids. |
