# Nuit Blanche Studio - le serveur de Terres d'Estuaire

Projet du rendu 2 d'Algorithmie comparative (M2 Dev Manager Full Stack, EFREI Bordeaux, 2026-2027), sujet libre. Équipe Les Loubards.

La question du client : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? » Le cahier des charges est dans `CAHIER_DES_CHARGES.md`, nos choix et nos prédictions dans `FICHE_DE_CADRAGE.md`.

## La commande unique

```
npm ci
npm run tout -- petite
```

Elle génère les données de l'échelle avec la graine 2026, lance les tests des instances de référence, mesure les quatre briques puis le tour complet, et écrit les CSV dans `bench/resultats/`. La petite échelle tourne en moins de dix minutes. Les deux autres échelles, `moyenne` et `grande`, sont prévues au sprint 2 : pour l'instant, la commande les refuse.

**Ce qui marche ce soir (2 décembre 2026).** La petite échelle, avec l'approche A de chaque brique (Levenshtein en force brute, tas binaire, Dijkstra avec tas, glouton par ratio), de la génération aux CSV : la commande génère `data/petite/`, lance `npm test`, rejoue les 400 tours une fois pour chauffer puis cinq fois en les chronométrant, et affiche pour chaque brique et pour les quatre ensemble (budget 35 ms) la médiane, le 95e centile, le maximum, le nombre de tours au-dessus du budget et le verdict. Elle doit être lancée par `npm run tout` (Node avec `--expose-gc`), sinon elle refuse de mesurer. Un fichier de données absent ou mal formé l'arrête avec un message qui nomme le fichier. La commande régénère `data/petite/` à chaque lancement : un fichier modifié à la main avant le lancement est écrasé.

**Ce qui ne marche pas encore.** `npm run tout -- moyenne` et `npm run tout -- grande` : leurs volumes sont prévus au sprint 2, la commande les refuse. Les autres approches de chaque brique viennent aux sprints suivants. Ce lancement n'est donc pas encore la réponse au client.

**Les CSV** s'écrivent dans `bench/resultats/`, nommés par la date et l'échelle : `<date>-petite-tours.csv` (la durée de chaque brique et le total, tour par tour) et `<date>-petite-briques.csv` (une ligne par brique et une pour le tour complet). Une mesure officielle se fait sur secteur, sans application lourde ouverte ; les temps mesurés en CI ne servent à aucune décision.

**Les autres commandes.**

- `npm run generer -- 2026 petite` : génère seulement les données, dans `data/petite/` ;
- `npm run bench` : le harness seul, sur une fonction vide ;
- `npm test` : les tests de `tests/`, avec la couverture ;
- `npm run verifier` : le lint, les types et les tests, comme la CI.

**Vérifier les empreintes.** Même graine, mêmes fichiers, sur n'importe quel poste : après la génération, à la racine du dépôt,

```
shasum -a 256 --check bench/empreintes/petite-2026.sha256
```

doit répondre `OK` pour chacun des huit fichiers (sous Linux : `sha256sum --check`, ce que fait la CI).

## Vérifier le dépôt

```
npm ci
npm test
npm run verifier
```

`npm test` lance les tests de `tests/` avec la couverture ; `npm run verifier` enchaîne le lint, les types et les tests, comme la CI. Les règles de contribution sont dans `CONTRIBUTING.md`.

## La machine

Apple M2 Pro, 16 Go de mémoire, macOS 26 (Darwin 25.6.0), Node v24.22.1, sur secteur pendant les mesures.

## Les trois échelles

| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Minuteries | Carte | Chemins par tour | Transferts par tour, objets dans le coffre |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Petite | le serveur de test | 5 000 | 50 000 | 50 000 | 128 x 128 | 20 | un tous les 2 tours, 10 à 50 objets |
| Moyenne | le pic d'aujourd'hui | 50 000 | 500 000 | 500 000 | 512 x 512 | 200 | 5 par tour, 50 à 200 objets |
| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 5 000 000 | 2 048 x 2 048 | 2 000 | 50 par tour, 200 à 1 000 objets |

Recherches de pseudo : une tous les 5 tours, 2 par tour, 20 par tour. Chaque échelle rejoue 400 tours (20 secondes au pic).

## Les données

Toutes les données sont générées par `bench/generer.ts` avec une graine fixe : aucune donnée ouverte, aucune donnée réelle. Les fichiers vont dans `data/<échelle>/`, qui n'est pas commité. Deux lancements avec la même graine donnent les mêmes empreintes (`shasum data/petite/*.json`).

Ce qui rend les données réalistes :

- Les pseudos sont faits de syllabes de jeu, souvent décorés (chiffres, tirets bas, xX_..._Xx), et beaucoup se ressemblent à une lettre près. Les saisies : 70 % avec une faute (lettre oubliée, en trop, remplacée, deux lettres inversées, majuscule), 20 % exactes, 10 % introuvables.
- Les minuteries : la moitié sont des recharges courtes (2 à 30 secondes), un tiers des effets (30 secondes à 5 minutes), le reste des réapparitions (1 à 10 minutes) et quelques remises à zéro quotidiennes. À chaque tour, 60 % des minuteries déclenchées sont réarmées, une minuterie sur 1 000 est reportée et une sur 5 000 est annulée.
- La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre.
- Les coffres de banque : des objets de 0,1 à 35 kg, sauf une enclume de 60 kg posée exprès pour le cas limite « un objet plus lourd que l'inventaire » (le plus petit inventaire, le sac seul, porte 50 kg) ; 60 % communs, 28 % rares, 10 % épiques, 2 % légendaires. La valeur de revente vaut le poids multiplié par un coefficient de rareté et par un tirage à part pour chaque ville : elle n'est donc jamais égale au poids. Les montures : 30 % sac seul (50 kg), 35 % cheval (200 kg), 25 % mule (450 kg), 10 % bœuf de trait (1 550 kg).

Les cas limites, présents dès la petite échelle :

- Brique 1 : une saisie introuvable, deux pseudos à une lettre près, une saisie d'une seule lettre.
- Brique 2 : deux minuteries à la même échéance, le report d'une minuterie déjà déclenchée, une échéance au-delà de 10 minutes, une annulation suivie d'un réarmement.
- Brique 3 : un joueur sur une île inatteignable, un monstre déjà sur la case du joueur, un chemin le plus court en cases qui n'est pas le moins coûteux.
- Brique 4 : un objet plus lourd que l'inventaire, un coffre vide, un inventaire qui emporte tout le coffre, deux objets au même ratio.

## Le dépôt

- `src/` : une brique par dossier (`brique1-recherche`, `brique2-minuteries`, `brique3-chemins`, `brique4-transfert`) et `serveur/`, la boucle des tours qui assemble les quatre briques.
- `bench/` : le générateur, le harness, les CSV et les courbes.
- `tests/` : l'instance de référence de chaque brique et les cas extrêmes.
- `adr/` : un ADR par brique.
- `conversations-ia/` et `JOURNAL_IA.md` : nos échanges avec l'IA.
