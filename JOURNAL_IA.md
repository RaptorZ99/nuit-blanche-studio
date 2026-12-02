# Journal IA - Les Loubards

Le 29 novembre 2026, M. Stoppini nous a autorisés à travailler avec l'IA sur tout le projet, à condition de comprendre ce qui est fait, et a repoussé au 29 novembre au soir le choix du sujet. Les conversations complètes sont dans `conversations-ia/`.

## Le cadrage (29 novembre 2026, Claude Code)

- Demandé : relire les documents du rendu 2, proposer des idées de sujet libre qui respectent le cadre, puis rédiger le cahier des charges, la fiche de cadrage et le squelette du dépôt.
- Gardé : le serveur d'un jeu en ligne, parce que les quatre familles y sont naturelles et qu'elles pèsent toutes sur le même budget de 50 ms ; les volumes, recalés par de petits prototypes jetables (hors du dépôt).
- Rejeté : une appli de randonnée (moins proche de nous) et une radio d'ambiance (le réseau des titres aurait été une brique plaquée).
- Une erreur de l'IA trouvée : sa première carte de prototype n'avait que 1 à 4 % de cases infranchissables, ce qui rendait les chemins trop faciles ; corrigée à environ un tiers.

Le 2 décembre 2026 (séance J7), un orchestrateur (Claude Fable 5.2) a piloté des agents Claude Opus 5.5 depuis la session de Louis. Pour les briques, les générateurs, le harness et la boucle des tours, trois agents : un écrit les tests, un autre le code, un troisième relit. Pour le socle, le contrat et la clôture, deux agents : un auteur et un relecteur. Les exports sont dans `conversations-ia/2026-12-02-J7/`, un dossier par issue.

## Brique 1 - retrouver un joueur

Issues #3 (PR #18) et #7 (PR #22).

- Demandé : l'instance de référence (15 comptes, 6 saisies) avec les distances calculées à la main ; l'approche A, Levenshtein en force brute sur deux rangées, les 10 meilleurs dans l'ordre du contrat ; le générateur des comptes et des recherches.
- Gardé : un petit tableau trié de 10 places au lieu d'un tri des 50 000 comptes ; les syllabes et les décorations du prototype ; des parts de saisies exactes ; les cas limites posés à la main (comptes 0 et 1).
- Rejeté : une borne d'arrêt ou un filtre par longueur (hors cadrage) ; choisir des pseudos qui avantagent « Kraken » dans l'instance ; comparer toutes les paires de pseudos dans le test du générateur (plus d'un milliard), remplacé par des gabarits.
- Une erreur de l'IA trouvée : avec l'unicité sans tenir compte de la casse, les syllabes du prototype ne suffisent pas pour les pseudos nus (66,5 % de décorés à la petite échelle, 99,5 % à la grande). À dire aussi à l'oral : la saisie « Kraken » ne place `xX_Kraken_Xx` que 8e (distance 6), c'est la limite de Levenshtein pur, pas une faute ; 11 des 56 saisies avec faute ne diffèrent que par la casse et gonflent le rappel.
- Revue finale : le bon compte est dans les 10 propositions pour 56 saisies avec faute sur 56, et 45 sur 45 hors simples fautes de majuscule. Une recherche prend environ 34 ms pour un budget de 5 ms, comme la fiche le prédisait. Issue #24 : `distanceLevenshtein` rendait `undefined` sans erreur au-delà de 32 caractères ; corrigée par la PR #32.

## Brique 2 - les minuteries

Issues #4 (PR #14) et #7 (PR #22).

- Demandé : l'instance de référence (8 minuteries, 6 tours) avec l'ordre calculé à la main, les cas limites et un test de propriété contre un modèle naïf ; l'approche A, un tas binaire avec une version par minuterie ; le générateur des minuteries.
- Gardé : un tas en tableau avec ses deux fonctions de remontée et de descente, une table des minuteries en cours avec leur version et leur rang, sans compactage ; une histoire par minuterie tirée par loi géométrique. Le tas a passé 20 000 opérations aléatoires contre le modèle naïf sans un écart.
- Rejeté : un compteur de versions propre à chaque minuterie, remplacé par un compteur commun pour qu'aucune version ne revienne ; simuler une file de minuteries dans le générateur.
- Une erreur de l'IA trouvée : le contrat écrit par l'IA ne disait pas l'ordre des erreurs de `armer` et `reporter`, ni ce que rend le report d'une minuterie inconnue vers une échéance passée. Le relecteur a aussi trouvé `-0` accepté comme identifiant et rendu tel quel.
- Revue finale : 400 tours rejoués avec la vraie brique, 63 514 événements, 35 761 déclenchements, aucun en avance, en retard ou en double par rapport à un modèle naïf.

## Brique 3 - la poursuite des monstres

Issues #5 (PR #19) et #8 (PR #21).

- Demandé : l'instance de référence (résultats attendus 7, null, 0) ; Dijkstra avec tas sur des tableaux compacts (un octet de coût par case, voisins calculés, numéros de recherche au lieu d'une remise à zéro) ; la carte en bruit de valeur coupée aux quantiles, les îles, le motif du détour, les demandes.
- Gardé : la sortie immédiate sur une arrivée infranchissable ; le relief entièrement en entiers ; les quantiles (33,0 % de cases infranchissables) ; l'allègement proposé par la relecture (une case n'entre qu'une fois dans le tas), vérifié contre une méthode naïve sur 54 240 recherches.
- Rejeté : une liste d'adjacence ; le remplissage du tableau des coûts à chaque recherche ; les seuils fixes et le tirage dans un carré de 61 cases du prototype.
- Une erreur de l'IA trouvée : un commentaire de Dijkstra disait qu'une case pouvait entrer deux fois dans le tas avec un meilleur coût. C'est impossible quand le coût d'un pas est celui de la case d'arrivée. Le relecteur l'a montré ; le tas est passé de 4 V + 1 à V places, et la mémoire à la grande échelle de 273 Mo à 88 Mo. À la petite échelle, 37 demandes sur 8 000 sont inatteignables.
- Revue finale : les 8 000 chemins sont bien formés ; 1 029 vérifiés contre une méthode naïve, aucun écart ; les 37 demandes inatteignables sont toutes signalées.

## Brique 4 - les transferts entre villes

Issues #6 (PR #15) et #9 (PR #20).

- Demandé : l'instance de référence (une épée de 60 hg qui piège le glouton avec 100 hg de capacité) ; l'approche A, le glouton par ratio ; le générateur des coffres et des demandes de transfert.
- Gardé : un tri par produits en croix sur des entiers (à ratio égal, la plus grande valeur puis le plus petit indice), une validation commune aux approches dans `valider.ts` ; les cas limites du générateur aux tours 0, 2, 4 et 6. Sur l'instance, le glouton rend 410 pièces d'or sur 550 (74,5 %).
- Rejeté : des ratios en nombres à virgule (deux ratios égaux pourraient différer d'un arrondi) ; figer les identifiants des cas limites dans les tests du générateur.
- Une erreur de l'IA trouvée : les produits en croix n'avaient pas de plafond sur les valeurs. Au-delà de 2^53, l'ordre était faussé sans aucune erreur. Le contrat plafonne maintenant le poids et la valeur. Le prototype bornait aussi le poids à 349 hg, alors que le README dit 35 kg (350 hg). Sur les 199 coffres non vides de la petite échelle, le glouton ne passe sous 95 % que sur 5 transferts, tous avec le sac seul.
- Revue finale : 195 transferts sur 200 atteignent 95 % de la meilleure valeur (97,5 %), le critère est tenu. Mais quand le coffre ne rentre pas en entier, c'est 71 sur 76 (93,4 %) : issue #27. Issue #28 : objets de valeur nulle emportés, champs relus après la validation, tableau accepté comme `valeurs`.

## Les pièces communes

Le socle (issue #1, PR #13), le contrat (issue #2, PR #17), le harness (issue #10, PR #16), la boucle des tours et la commande unique (issue #11, PR #23).

- Demandé : `package.json`, `tsconfig`, `npm test` avec couverture, Biome, une CI à trois jobs, `CONTRIBUTING.md`, le garde-fou aléa et horloge ; le contrat entre les briques et les fonctions vides ; le harness repris du cours (médiane, 95e centile, CSV) ; la boucle qui rejoue les 400 tours.
- Gardé : la couverture native de Node, gitleaks vérifié par empreinte, les actions de la CI épinglées ; pour le harness, l'échauffement, les répétitions, le résultat consommé, le ramasse-miettes forcé avant chaque répétition.
- Rejeté : `@types/node` 26 (on garde la ligne 24 pour Node 24) ; l'option `noUncheckedIndexedAccess`, ajoutée sans demande puis retirée ; pour le harness, les sujets, les tailles croissantes, la mémoire et le protocole JSON du cours.
- Une erreur de l'IA trouvée : la couverture a été mal réglée deux fois (détail plus bas). La somme de contrôle donnée par l'orchestrateur pour la boucle ne voyait pas un 0 en tête. Dans le harness, `map` sautait les trous d'un tableau, donc une case vide s'écrivait en silence « 1;;3 ».
- Premier lancement de bout en bout (issue #11, clone neuf, 16h27) : `npm run tout -- petite` va de la génération aux CSV en 18 secondes. Ce n'est pas une mesure officielle : la machine était chargée par d'autres agents. 95e centile sur 400 tours, médiane de 5 rejeux : recherches 32,3 ms pour 5 ms (ne tient pas : 79 des 80 tours avec une recherche dépassent) ; minuteries 0,11 ms pour 5 ms ; chemins 1,6 ms pour 20 ms ; transferts 0,006 ms pour 5 ms. Les empreintes des données, fabriquées sur macOS, sont revérifiées sous Linux par le job de CI `commande-unique`, qui passe.

La boucle des tours et la commande unique (issue #11, PR #23), en détail :

- Demandé : la boucle, le chargement validé des données, le bilan des rejeux, la commande unique, le job de CI.
- Gardé : un curseur par fichier ; la préparation hors chronomètre ; la médiane de cinq rejeux, puis le 95e centile sur les tours ; les empreintes de référence revérifiées sous Linux.
- Rejeté : un mécanisme générique de validation par schéma, remplacé par de petites fonctions par champ ; un faux tableau faute de données, quand le générateur n'était pas encore fusionné.
- Une erreur de l'IA trouvée : la formule de somme de contrôle donnée par l'orchestrateur ne voyait pas un 0 en tête ; le tableau disait « tour : tient » à côté d'une brique qui ne tenait pas ; un identifiant de coffre en double remplaçait le coffre sans rien dire.
- Relecture (effort xhigh) : la commande relancée depuis un clone neuf (18 secondes, code de sortie 0) ; chaque donnée rejouée une seule fois (80 recherches, 63 514 événements, 8 000 chemins, 200 transferts) ; 28 fichiers de données cassés à la main. Quatre retouches faites avant la fusion : plus de « tient » pour la somme quand une brique déborde, identifiants en double refusés au chargement, `npm ci` dans le README, empreintes revérifiées après la commande.

## La revue finale (2 décembre 2026, 16h25 à 16h32)

Un agent testeur (Claude Opus 5.5, effort xhigh) a essayé de casser `main` sur un clone neuf.

- Verdict : aucun faux résultat ni plantage sur une entrée valide dans les quatre briques ; elles acceptent toutes les données du générateur. Le problème le plus grave : le backlog ne disait pas ce qui restait.
- Critères vérifiés sur la petite échelle, graine 2026 (justesse seulement, pas de mesure de temps officielle) : brique 1, 56 sur 56 ; brique 2, aucun déclenchement faux sur 35 761 ; brique 3, aucun écart sur 1 029 chemins ; brique 4, 195 sur 200 (97,5 %).
- Reproductibilité : mêmes empreintes dans deux processus, y compris avec un autre fuseau horaire et une autre langue du système.
- Chaque constat est devenu une issue, avec l'étiquette « revue finale » :
  - #24, brique 1, `distanceLevenshtein` au-delà de 32 caractères : corrigée aujourd'hui (PR #32, relue : 30 000 couples de 0 à 200 caractères comparés à une table naïve, aucune allocation de plus dans la recherche) ;
  - #25, README, l'enclume de 60 kg pour des objets « de 0,1 à 35 kg » : corrigée aujourd'hui, dans la PR #23 ;
  - #26, couverture au seuil global : sprint 2 (Louis) ;
  - #27, critère de 95 % de la brique 4 porté par les coffres emportés en entier : sprint 4 (Maxime) ;
  - #28, entrées de la brique 4 : sprint 4 (Maxime) ;
  - #29, nom, précision et protocole des CSV du harness : sprint 2 (Alexandre) ;
  - #30, graine du générateur et pseudos qui saturent : sprint 2 (Louis) ;
  - #31, aucune relecture humaine exigée sur `main`, écart avec la fiche §6 : décision de l'équipe à la prochaine séance.

## La séance du 2 décembre 2026 : ce que l'IA a bien fait, ce qu'elle a mal fait

Ce qu'elle a bien fait :

- Le contrat d'abord : neuf tickets menés en parallèle, chacun dans son dossier, sans un seul conflit git à la fusion.
- Les tests avant le code, par un agent différent de celui qui code. Chaque commit `test:` est rouge pour la bonne raison, et l'agent de code n'a modifié aucun test.
- Les instances de référence calculées à la main avec le calcul écrit, puis recalculées par un relecteur qui ne regardait pas le résultat.
- Les relecteurs ont trouvé de vraies fautes avant la fusion. Les agents ont signalé leurs doutes au lieu de trancher seuls : une dizaine d'ambiguïtés du contrat remontées.
- La reproductibilité est prouvée : mêmes empreintes sur deux lancements, et sur deux systèmes (macOS puis Linux en CI).

Ce qu'elle a mal fait :

- La couverture, deux fois. Le premier réglage (tests lancés par `tsx` avec les cartes de source) comptait les commentaires comme du code non couvert. Le correctif d'un autre agent (sans les cartes de source) donnait des chiffres faux : une fonction jamais appelée ne coûtait que 2 lignes sur 18. L'orchestrateur a mesuré trois réglages sur un fichier jetable pour trancher : les tests passent par Node seul.
- Une option que personne n'avait demandée. L'agent du socle a ajouté `noUncheckedIndexedAccess` à `tsconfig.json`. Elle a forcé une quarantaine de conversions `as` et des gardes `=== undefined` jusque dans des boucles chaudes. Retirée après la relecture du contrat.
- Un contrat qui se contredisait sur six points : ordre des vérifications, case de départ infranchissable, `TypeError` ou `RangeError`, « .. » dans un nom de fichier. Ce sont les agents des briques et le relecteur qui l'ont vu.
- Une formule fausse donnée par l'orchestrateur. La somme de contrôle de la boucle des tours ne voyait pas un 0 en tête : un chemin de coût nul passait pour un tour sans travail. L'agent de code de la boucle l'a trouvé.
- Un commentaire faux dans Dijkstra (voir la brique 3).
- Des produits en croix inexacts au-delà de 2^53 (voir la brique 4).
- Des exigences ajoutées sans le dire : une carte d'au moins 16 x 16, au moins 3 demandes de chemin, au moins 4 demandes de transfert, au moins 2 objets par coffre. À valider par l'équipe.
- Une affirmation écrite avant d'être vraie : `CONTRIBUTING.md` disait que `main` était protégée alors qu'elle ne l'était pas encore. Le relecteur l'a vérifié par l'API.
- Un script de l'orchestrateur écrit trop vite : la première série de fusions lisait l'état des pull requests avant que GitHub l'ait recalculé. GitHub a refusé cinq fusions ; la protection de `main` a fait son travail.
- Le prototype du 29 novembre, écrit par l'IA, contredisait le cadrage sur deux points : 22 % de cases infranchissables à la petite échelle au lieu d'un tiers, et un joueur jusqu'à 60 pas de son monstre alors que le README dit « à moins de 30 cases ».

La règle tirée de cette séance est dans `CLAUDE.md` : un contrôle se prouve avant de servir.
