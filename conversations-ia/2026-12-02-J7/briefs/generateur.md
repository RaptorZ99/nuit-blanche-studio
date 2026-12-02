# Consignes communes aux trois tickets du générateur (issues #7, #8, #9)

À lire après `regles-communes-agents.md`. Le générateur est fait d'une entrée (`bench/generer.ts`, hors de ton ticket) et d'un module par brique dans `bench/generateur/`. Ton module respecte la signature du contrat : il reçoit un aléa et les volumes de l'échelle, il rend les objets ; il n'écrit aucun fichier et ne lit aucune horloge.

## Les règles du générateur

- Même graine, mêmes données, à l'octet près. Tous les tirages passent par l'aléa reçu, dans un ordre fixe. Pas d'ordre qui dépende d'un `Set` ou d'un objet parcouru au hasard, pas de nombre à virgule dans les données (poids, valeurs, tours, cases : des entiers).
- Il n'écrit que des données : aucun algorithme des briques, aucun index, aucune structure de recherche. Le générateur ne doit pas contenir la réponse d'une brique.
- Les volumes viennent de `VOLUMES` (contrat) : petite échelle seulement aujourd'hui. Ne mets aucun volume en dur.
- Les parts annoncées par le cadrage (README, « Les données ») sont respectées exactement quand on peut compter (56 saisies avec faute sur 80), à la tolérance du hasard sinon : les tests fixent une tolérance raisonnable et la justifient.
- Chaque cas limite du README est présent dès la petite échelle, fabriqué exprès, à un endroit connu, pas laissé à la chance. Un cas limite a le droit de sortir des fourchettes normales : c'est ce qui en fait un cas limite. Dis-le en commentaire.
- Les paramètres que le cadrage ne fixe pas sont des constantes nommées et commentées en tête de module, avec d'où elles viennent.
- La petite échelle se génère en quelques secondes. Pense à la grande échelle (cent fois plus) : pas d'algorithme quadratique.

## Les prototypes du 29 novembre

L'équipe a calé les volumes du cahier des charges avec de petits prototypes jetables. Une copie est ici, en lecture seule :
`<tmp-session>/scratchpad/prototypes/`
(`sonde1-pseudos.ts`, `sonde2-minuteries.ts`, `sonde3-carte.ts`, `sonde6-transfert.ts`). Reprends-en les paramètres chiffrés, pas le code : ce sont des brouillons, ils ne respectent pas tout le cadrage. Quand un prototype et le cadrage se contredisent, le cadrage gagne. Les écarts connus sont listés ci-dessous.

## Brique 1 : comptes et recherches (issue #7)

- Pseudos : les listes de syllabes (débuts, milieux, fins) et les décorations du prototype (35 % un nombre à la fin, 10 % `xX_…_Xx`, 10 % `_` et un nombre, 45 % nus). Le prototype ne vérifiait pas la borne de 16 caractères ni la forme du contrat : toi, si. Unicité sans tenir compte de la casse.
- Saisies : 70 % avec une faute, 20 % exactes, 10 % introuvables (le prototype ne faisait que des fautes). Cinq sortes de faute à parts égales : lettre oubliée, lettre en trop, lettre remplacée, deux lettres inversées, majuscule changée. Une saisie avec faute n'est jamais elle-même un pseudo existant ; une saisie introuvable non plus.
- Cas limites : une saisie d'une seule lettre (introuvable, puisqu'un pseudo a 3 caractères au moins), deux pseudos à une lettre près (une paire fabriquée exprès, en plus de celles que le hasard produit), une saisie introuvable.

## Brique 2 : minuteries (issue #7)

- Durées en tours (20 tours par seconde) : recharges de 2 à 30 secondes, effets de 30 secondes à 5 minutes, réapparitions et récoltes de 1 à 10 minutes, remises à zéro quotidiennes jusqu'à 24 heures (donc au-delà de la roue de 12 000 tours). Parts : la moitié de recharges, un tiers d'effets, le reste en réapparitions et récoltes, et quelques remises à zéro (une constante). Le prototype ignorait la récolte et la remise à zéro.
- Au tour 0, une minuterie en cours a déjà commencé : son échéance est tirée entre 1 et sa durée.
- Événements : 60 % des minuteries déclenchées sont réarmées (même identifiant), les autres sont remplacées par une minuterie neuve, pour que le nombre de minuteries en cours reste proche du volume. Un réarmement ou un remplacement arrive au tour qui suit le déclenchement : dans un tour, les événements passent avant le déclenchement, et le contrat interdit d'armer une minuterie encore en cours. À chaque tour, une minuterie en cours sur 1 000 est reportée (nouvelle échéance entre le tour suivant et 600 tours plus tard) et une sur 5 000 est annulée.
- Sans structure de recherche : chaque minuterie écrit sa propre histoire. Pour une minuterie armée au tour `a` avec l'échéance `e`, on tire le tour de son prochain report et de sa prochaine annulation (loi géométrique de paramètre 1/1 000 et 1/5 000) ; s'ils tombent avant `e`, on écrit l'événement et on continue l'histoire ; sinon elle se déclenche au tour `e`, et on tire son réarmement. Tous les événements sont triés à la fin par tour, puis par ordre de création.
- Les événements respectent le contrat : jamais d'armement d'une minuterie en cours, jamais d'échéance passée. Le test rejoue les événements avec un petit modèle naïf pour le prouver.
- Cas limites, à des identifiants connus : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée (le seul événement volontairement « dans le vide »), une échéance au-delà de 12 000 tours, une annulation suivie d'un réarmement du même identifiant.

## Brique 3 : carte et demandes de chemin (issue #8)

- La carte vient d'un bruit de valeur à deux niveaux, comme le prototype (interpolation bilinéaire, échelle 32 de poids 0,7 et échelle 8 de poids 0,3). Mais le prototype coupait à des seuils fixes et ne donnait que 22 % de cases infranchissables en 128 x 128, alors que le README dit « environ un tiers » (le journal IA note déjà une erreur de ce genre). Coupe donc aux quantiles du bruit : les parts de terrain sont alors exactes à toutes les échelles. Ordre des bandes, du plus bas au plus haut : eau, marais (au bord de l'eau), plaine, forêt, colline, montagne. Les parts sont des constantes commentées ; eau et montagne font ensemble un tiers environ.
- Quelques îles fabriquées exprès : un petit carré de plaine entouré d'un anneau d'eau, posé à des endroits connus. C'est ainsi qu'on connaît un joueur inatteignable sans calculer de chemin.
- Demandes : 20 par tour. Le monstre et le joueur sont sur des cases franchissables. Le joueur est à moins de 30 pas du monstre : distance de Manhattan strictement inférieure à 30. Le prototype tirait dans un carré de 61 cases de côté (jusqu'à 60 pas) alors que son commentaire et le README disent « moins de 30 cases » : on suit le README.
- Cas limites, à des endroits connus : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux (un petit motif posé exprès : une ligne droite de marais entre deux cases, avec un détour de plaine plus long mais moins cher).

## Brique 4 : coffres et demandes de transfert (issue #9)

- Poids : 50 % de 1 à 20 hg, 35 % de 20 à 99 hg, 15 % de 100 à 350 hg (0,1 à 35 kg). Raretés : 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires, de coefficients 1, 3, 8 et 20.
- Valeur dans une ville : le poids multiplié par le coefficient de rareté et par un tirage à part pour chaque ville, entre 0,9 et 1,1, arrondi à l'entier, au moins 1. Le prototype ne tirait qu'une valeur, sans villes. La valeur n'est jamais égale au poids (règle R9 du cahier des charges) : avec un coefficient 1, l'arrondi retombe souvent sur le poids, il faut donc l'écarter exprès, d'une façon simple et dite en commentaire.
- Les villes : le cadrage dit « plusieurs villes », sans nombre ni noms. Prends cinq villes de l'estuaire aux noms inventés (une constante). La ville d'arrivée n'est jamais celle du coffre.
- Un coffre par demande de transfert, de 10 à 50 objets à la petite échelle (les bornes viennent des volumes). Montures : 30 % sac, 35 % cheval, 25 % mule, 10 % bœuf ; la capacité de la demande est celle de la monture (contrat).
- Cas limites, à des identifiants connus : un coffre vide, un objet plus lourd que l'inventaire (une enclume de 60 kg dans le coffre d'un joueur à pied : seul objet hors de la fourchette), un inventaire qui emporte tout le coffre, deux objets au même ratio.
