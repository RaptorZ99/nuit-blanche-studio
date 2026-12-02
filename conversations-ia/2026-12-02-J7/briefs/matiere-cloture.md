# Matière de la clôture de la séance J7 (2 décembre 2026)

Rassemblée par l'orchestrateur pour l'agent de l'issue #12. Tout ce qui suit est vérifié ; n'ajoute rien qui n'y soit pas ou qui ne soit pas dans le dépôt.

## Où en est chaque ticket

Règle de `CONTRIBUTING.md` : une pull request fusionnée n'est pas un ticket fini. `BACKLOG.md` ne coche un ticket que lorsque son responsable sait expliquer chaque fonction sans l'IA et que l'approbateur (A) l'a relue. Aujourd'hui, aucun ticket n'a encore été expliqué par son responsable : aucun ne se coche. Chaque ticket porte donc son état réel : « fusionné, à expliquer ».

| Ticket du backlog | Issue | Pull request | Responsable | Approbateur | État |
| --- | --- | --- | --- | --- | --- |
| Le projet TypeScript, `npm test` | #1 | #13 | Louis | Alexandre | fusionné, à expliquer |
| Le contrat, les fonctions vides, la commande unique (ajouté par J7) | #2 | #17 | Louis | Alexandre | fusionné, à expliquer |
| Instance de référence de la brique 1 et son test ; approche A (Levenshtein en force brute) | #3 | #18 | Louis | Alexandre | fusionné, à expliquer ; instance à vérifier à deux |
| Instance de référence de la brique 2 et son test ; approche A (tas binaire) | #4 | #14 | Louis | Alexandre | fusionné, à expliquer ; instance à vérifier à deux |
| Instance de référence de la brique 3 et son test ; approche A (Dijkstra avec tas) | #5 | #19 | Alexandre | Maxime | fusionné, à expliquer ; instance à vérifier à deux |
| Instance de référence de la brique 4 et son test ; approche A (glouton par ratio) | #6 | #15 | Maxime | Louis | fusionné, à expliquer ; instance à vérifier à deux |
| Générateur, petite échelle : comptes, recherches, minuteries | #7 | #22 | Louis | Alexandre | fusionné, à expliquer |
| Générateur, petite échelle : carte et demandes de chemin | #8 | #21 | Alexandre | Maxime | fusionné, à expliquer |
| Générateur, petite échelle : coffres et demandes de transfert | #9 | #20 | Maxime | Louis | fusionné, à expliquer |
| Le harness des ateliers repris dans `bench/` | #10 | #16 | Alexandre | Maxime | fusionné, à expliquer |
| La boucle des tours et la commande unique, petite échelle (sprint 2, avancé par J7) | #11 | #23 | Maxime | Alexandre | l'orchestrateur te dira son état |
| Clôture de la séance | #12 | la tienne | Louis | Maxime | en cours |

Du sprint 2, il reste : le générateur aux trois échelles (aujourd'hui `moyenne` et `grande` sont refusées), et les mesures officielles (sur secteur, sans application lourde ouverte).

## Ce qui reste à faire par des humains (à écrire noir sur blanc dans le backlog)

- Chaque responsable explique chaque fonction de ses tickets sans l'IA ; l'approbateur relit ; alors seulement le ticket se coche.
- Vérifier à deux, à la main, les quatre instances de référence (les agents les ont calculées, un second agent les a recalculées : la fiche demande une vérification par deux membres).
- Lancer `npm ci` puis `npm run tout -- petite` sur le poste d'Alexandre ou de Maxime (la CI l'a fait sur une machine Linux neuve ; le cours demande aussi un autre poste de l'équipe).
- Trancher l'écart avec la fiche §6 : amender la fiche (« aucune fonction n'est commitée… ») ou revenir à une fusion après l'explication.
- Confirmer ou corriger les décisions de conception prises pour l'équipe (issue #2 et `docs/pilotage.md`).
- Poser au professeur les trois questions de la fiche §7.
- Lancer `/export` de la session de l'orchestrateur et le ranger dans `conversations-ia/2026-12-02-J7/00-orchestrateur.md`.

## Les suites techniques relevées par les relecteurs

Le fichier voisin `suites.md` (même dossier que cette matière, un cran au-dessus : `…/scratchpad/suites.md`) liste, pièce par pièce, les points non bloquants relevés par les relecteurs. Fais-en des tickets courts dans le backlog (une personne, une séance), rangés par sprint : ce qui touche une brique va au sprint de cette brique (briques 1 et 2 : sprint 3 ; briques 3 et 4 : sprint 4), ce qui touche le générateur aux trois échelles, le harness, le contrat et le socle va au sprint 2. Regroupe les miettes d'une même pièce dans un seul ticket.

## Ce que l'IA a bien fait aujourd'hui

- Le contrat d'abord : neuf tickets menés en parallèle, chacun dans son dossier, sans un seul conflit git à la fusion.
- Les tests avant le code, par un agent différent de celui qui code : chaque commit `test:` est rouge pour la bonne raison, et l'agent de code n'a modifié aucun test.
- Les instances de référence calculées à la main avec le calcul écrit, puis recalculées par un relecteur qui ne regardait pas le résultat.
- Les relecteurs ont trouvé de vraies fautes avant la fusion (voir plus bas), et les agents ont signalé leurs doutes au lieu de trancher seuls (une dizaine d'ambiguïtés du contrat remontées).
- La reproductibilité est prouvée : mêmes empreintes sur deux lancements, et sur deux systèmes (macOS puis Linux en CI).

## Ce que l'IA a mal fait aujourd'hui

- **La couverture, deux fois.** Le premier réglage (tests lancés par `tsx` avec les cartes de source) comptait les commentaires comme du code non couvert. Le correctif d'un autre agent (sans les cartes de source) donnait des chiffres faux : une fonction jamais appelée ne coûtait que 2 lignes sur 18. Il a fallu que l'orchestrateur mesure trois réglages sur un fichier jetable pour trancher : les tests passent par Node seul.
- **Une option que personne n'avait demandée.** L'agent du socle a ajouté `noUncheckedIndexedAccess` à `tsconfig.json`. Elle a forcé une quarantaine de conversions `as` et des gardes `=== undefined` jusque dans des boucles chaudes. Retirée après la relecture du contrat.
- **Un contrat qui se contredisait sur six points** (ordre des vérifications, case de départ infranchissable, `TypeError` ou `RangeError`, « .. » dans un nom de fichier). Ce sont les agents des briques et le relecteur qui l'ont vu.
- **Une formule fausse donnée par l'orchestrateur.** La somme de contrôle de la boucle des tours ne voyait pas un 0 en tête : un chemin de coût nul passait pour un tour sans travail. C'est l'agent de code de la boucle qui l'a trouvé.
- **Un commentaire faux dans Dijkstra** : il disait qu'une case pouvait entrer deux fois dans le tas avec un meilleur coût. Impossible quand le coût d'un pas est celui de la case d'arrivée. Le relecteur l'a montré ; le tas est passé de 4 V + 1 à V places et la mémoire à la grande échelle de 273 Mo à 88 Mo.
- **Des produits en croix inexacts.** Le glouton comparait des ratios par produits en croix sans plafond sur les valeurs : au-delà de 2^53, l'ordre était faussé sans aucune erreur. Le contrat plafonne maintenant le poids et la valeur.
- **Des exigences ajoutées sans le dire** : une carte d'au moins 16 x 16, au moins 3 demandes de chemin, au moins 4 demandes de transfert, au moins 2 objets par coffre. Raisonnables, mais à valider par l'équipe.
- **Une affirmation écrite avant d'être vraie** : `CONTRIBUTING.md` disait que `main` était protégée alors qu'elle ne l'était pas encore. Le relecteur l'a vérifié par l'API.
- **Un script de l'orchestrateur écrit trop vite** : la première série de fusions lisait l'état des pull requests avant que GitHub l'ait recalculé. GitHub a refusé cinq fusions ; la protection de `main` a fait son travail.
- **Le prototype du 29 novembre**, écrit par l'IA, contredisait le cadrage sur deux points : 22 % de cases infranchissables à la petite échelle au lieu d'un tiers, et un joueur jusqu'à 60 pas de son monstre alors que le README dit « à moins de 30 cases ».

## La règle à ajouter à `CLAUDE.md`

Dans « Les règles du code » ou dans une section « Ce que la séance du 2 décembre nous a appris », une seule règle, tirée de la couverture fausse et de la formule fausse :

« Un contrôle se prouve avant de servir. Avant de s'appuyer sur un seuil, un test ou une formule, on le fait échouer exprès sur un exemple jetable : une fonction jamais appelée pour la couverture, un zéro en tête pour une somme de contrôle, un fichier cassé pour un chargement. Un contrôle qu'on n'a jamais vu échouer ne protège de rien. »

## Le journal IA, brique par brique

Chaque agent a fini son rapport par une « proposition de ligne pour JOURNAL_IA.md ». Elles sont dans les exports déjà commités : `conversations-ia/2026-12-02-J7/issue-NN-…/agent-*.md` (cherche « JOURNAL_IA »). Sers-t'en pour remplir, pour chaque brique, les quatre rubriques du journal (Demandé, Gardé, Rejeté, Une erreur de l'IA trouvée) : la brique 1 avec les issues 3 et 7, la brique 2 avec les issues 4 et 7, la brique 3 avec les issues 5 et 8, la brique 4 avec les issues 6 et 9. Reste court : deux ou trois phrases par rubrique, les faits les plus utiles à l'oral. Ajoute une section pour les pièces communes (socle, contrat, harness, boucle des tours) et une section « La séance du 2 décembre » avec ce que l'IA a bien fait et mal fait (ci-dessus).

Faits utiles à ne pas oublier dans le journal :
- brique 1 : la saisie « Kraken » ne place `xX_Kraken_Xx` que 8e (distance 6) : c'est la limite de Levenshtein pur, pas une faute ; 11 des 56 saisies avec faute ne diffèrent que par la casse et gonflent le rappel ;
- brique 2 : le tas a passé 20 000 opérations aléatoires contre un modèle naïf sans un écart ; le contrat ne disait pas l'ordre des erreurs ;
- brique 3 : voir le commentaire faux et le tas allégé ci-dessus ; 37 demandes inatteignables sur 8 000 ;
- brique 4 : sur l'instance, le glouton rend 410 pièces d'or sur 550 (74,5 %) ; sur les 199 coffres non vides de la petite échelle, il ne passe sous 95 % que sur 5 transferts, tous avec le sac seul.
