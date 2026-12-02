# Backlog - Les Loubards

Un ticket est une tâche qu'une personne finit en une séance au plus. Il est fini quand son test passe, que son responsable l'explique sans l'IA et que le journal IA est à jour. Chaque sprint se replanifie au début de sa séance.

Une pull request fusionnée n'est pas un ticket fini (`CONTRIBUTING.md`, « Fusion ») : le ticket ne se coche que lorsque son responsable sait expliquer chaque fonction sans l'IA et que l'approbateur (le A du RACI) l'a relu. Le 2 décembre au soir, aucun ticket n'a encore été expliqué : aucun n'est coché. Chaque ticket porte son issue, sa pull request, son approbateur et son état réel.

## Ce qui reste à faire par des humains

- Chaque responsable explique chaque fonction de ses tickets sans l'IA. L'approbateur relit. Alors seulement, le ticket se coche.
- Vérifier à deux, à la main, les quatre instances de référence. Les agents les ont calculées, un second agent les a recalculées, mais la fiche (§6) demande une vérification par deux membres.
- Lancer `npm ci` puis `npm run tout -- petite` sur le poste d'Alexandre ou de Maxime. La CI l'a fait sur une machine Linux neuve ; le cours demande aussi un autre poste de l'équipe.
- Trancher l'écart avec la fiche §6 (issue #31, revue finale) : `main` n'exige aucune relecture humaine. Amender la fiche (« aucune fonction n'est commitée… ») ou revenir à une fusion après l'explication. Décision de l'équipe à la prochaine séance.
- Confirmer ou corriger les décisions de conception prises pour l'équipe (issue #2 et `docs/pilotage.md`).
- Confirmer ou retirer les exigences ajoutées par les agents des générateurs : carte d'au moins 16 x 16 et aucune taille maximale, au moins 3 demandes de chemin, au moins 2 objets par coffre, au moins 4 demandes de transfert.
- Dire ce que veut dire « le tour tient » : les quatre briques tiennent chacune leur budget (la lecture du cahier des charges retenue pour l'affichage), ou la somme des quatre tient sous 35 ms.
- Poser au professeur les trois questions de la fiche §7.

## Sprint 1 - le cadrage, jusqu'au mercredi 2 décembre 2026

Objectif : le dépôt prêt, les quatre instances de référence montrées en séance.

- [ ] Le projet TypeScript : package.json, tsconfig, `npm test` (toutes, Louis). Issue #1, PR #13, A : Alexandre. Fusionné, à expliquer.
- [ ] Le contrat entre les briques, les fonctions vides, la commande unique (toutes, Louis ; ajouté le 2 décembre). Issue #2, PR #17, A : Alexandre. Fusionné, à expliquer.
- [ ] L'instance de référence de la brique 1 et son test (1, Louis). Issue #3, PR #18, A : Alexandre. Fusionné, à expliquer ; instance à vérifier à deux.
- [ ] L'instance de référence de la brique 2 et son test (2, Louis). Issue #4, PR #14, A : Alexandre. Fusionné, à expliquer ; instance à vérifier à deux.
- [ ] Le générateur, échelle petite, graine 2026 : comptes, recherches, minuteries (1 et 2, Louis). Issue #7, PR #22, A : Alexandre. Fusionné, à expliquer.
- [ ] Le harness des ateliers repris dans `bench/` (toutes, Alexandre). Issue #10, PR #16, A : Maxime. Fusionné, à expliquer.
- [ ] L'instance de référence de la brique 3 et son test (3, Alexandre). Issue #5, PR #19, A : Maxime. Fusionné, à expliquer ; instance à vérifier à deux.
- [ ] Le générateur, échelle petite : carte et demandes de chemin (3, Alexandre). Issue #8, PR #21, A : Maxime. Fusionné, à expliquer.
- [ ] L'instance de référence de la brique 4 et son test (4, Maxime). Issue #6, PR #15, A : Louis. Fusionné, à expliquer ; instance à vérifier à deux.
- [ ] Le générateur, échelle petite : coffres de banque et demandes de transfert (4, Maxime). Issue #9, PR #20, A : Louis. Fusionné, à expliquer.
- [ ] La clôture de la séance : backlog, journal IA, exports des conversations (toutes, Louis). Issue #12, A : Maxime. Fusionné en dernier, à expliquer.
- [ ] Revue finale, brique 1 : `distanceLevenshtein`, exportée, rend `undefined` sans erreur quand son second mot dépasse 32 caractères ; un champ de compte est lu deux fois (Louis). Issue #24, PR #32. Corrigée aujourd'hui (PR #32), à expliquer.
- [ ] Revue finale, README : « objets de 0,1 à 35 kg » alors que l'enclume du cas limite pèse 60 kg (Maxime). Issue #25. Corrigée aujourd'hui (PR #23), à expliquer.

## Sprint 2 - le POC de bout en bout, décembre et janvier

Objectif : une première version qui va du générateur au tour mesuré, sans chercher à être rapide.

Le générateur aux trois échelles, mêmes empreintes à chaque lancement. Aujourd'hui, `moyenne` et `grande` sont refusées. Un ticket par module :

- [ ] Le générateur aux trois échelles : l'entrée `bench/generer.ts`, comptes, recherches, minuteries (Louis)
- [ ] Le générateur aux trois échelles : carte et demandes de chemin (Alexandre)
- [ ] Le générateur aux trois échelles : coffres et demandes de transfert (Maxime)
- [ ] L'approche A de chaque brique, qui passe son instance de référence (chaque responsable pour sa brique). Avancée le 2 décembre avec les issues #3 à #6 (PR #18, #14, #19, #15) : fusionné, à expliquer.
- [ ] La boucle des tours dans `src/serveur/` : rejoue les 400 tours et chronomètre chaque tour, brique par brique. (Maxime). Issue #11, PR #23, A : Alexandre. Fusionné, à expliquer (issue #11, PR #23), pour la petite échelle seulement.
- [ ] La commande unique `npm run tout -- petite`, de la génération aux CSV (Maxime). Issue #11, PR #23, A : Alexandre. Fusionné, à expliquer (issue #11, PR #23), pour la petite échelle seulement.
- [ ] Les mesures officielles de la petite échelle, sur secteur, sans application lourde ouverte (Maxime, qui porte la commande unique).

Suites relevées par les relecteurs et la revue finale du 2 décembre :

- [ ] Générateur, la graine et les pseudos (issue #30) : la graine s'écrit sous plusieurs formes et n'est pas conservée avec les données ; les pseudos nus saturent (66,5 % de décorés à la petite échelle, 99,5 % à la grande). Ajouter des syllabes ou une tolérance qui dépend de l'échelle, avant les trois échelles. (Louis)
- [ ] Générateur des briques 1 et 2 : vérifier sur un autre poste, par les empreintes, que `Math.log` de la loi géométrique donne le même entier ; un aléa `null` doit lever une erreur préfixée « Générateur brique N : » ; corriger le commentaire de test faux sur les annulations (chaque annulation est remplacée au même tour). (Louis)
- [ ] Générateur de la brique 3 : rendre robuste le test « marais au bord de l'eau » (80,6 % avec la graine 2026, 57,2 % avec la graine 42 pour un seuil de 60 %) et corriger le commentaire « 71 à 81 % ». (Alexandre)
- [ ] Générateur de la brique 4 : un aléa `{}` doit lever une erreur préfixée « Générateur brique 4 : » ; rendre utiles les tests « tout emporter » et « même ratio » (123 coffres sur 199 tiennent déjà dans l'inventaire, 156 ont déjà une paire au même ratio). (Maxime)
- [ ] Harness, le CSV (issue #29) : les fichiers sont nommés en UTC à la seconde ; décider la précision (aujourd'hui trois décimales de milliseconde, une fonction vide sort à `0.000`) ; une ligne par répétition comme dans le cours ; le protocole de la machine (processeur, mémoire, version de Node, système). (Alexandre)
- [ ] Harness, ce que gardent les CSV (issue #29) : ignorer `bench/resultats/*` sauf `.gitkeep` dans `.gitignore`, et commiter les mesures officielles avec `git add -f` (d'ici là, jamais de `git add .` après un lancement) ; écrire les durées de chaque rejeu, la somme de contrôle, le nombre de rejeux, la graine et la version de Node, pour pouvoir tout refaire à la main. (Alexandre)
- [ ] Boucle des tours (suites de la PR #23) : une erreur levée par une brique pendant le rejeu doit nommer la donnée fautive, pas seulement le tour et la brique ; décider où se refusent trois cas qui passent le chargement sans rien dire (une ville d'arrivée inconnue, le report d'une minuterie inconnue, un joueur qui ne renvoie à aucun compte) ; retirer les deux commentaires « à implémenter (issue #7) » de `bench/generer.ts`. (Maxime)
- [ ] Harness, les erreurs : préfixe « Harness : » sur les erreurs du système de fichiers ; refuser un guillemet dans une cellule. (Alexandre)
- [ ] Harness et contrat : une signature asynchrone pour pg_trgm (PGlite est asynchrone, la brique 1 est synchrone) et un `mesurerAsynchrone` dans le harness, avant l'approche C de la brique 1. (Louis)
- [ ] Contrat, sommes de contrôle : la somme des recherches ne voit pas la frontière entre deux recherches (`[3, 4]` puis `[5]` égale `[3]` puis `[4, 5]`) ; lire le nombre de propositions avant leurs identifiants. Avec le multiplicateur 31, `[0, 31]` et `[1, 0]` donnent la même somme. (Louis)
- [ ] Contrat, constantes : `CAPACITE_MAX` tirée de `CAPACITE_MONTURE.boeuf`, `VOLUMES` et `BUDGET_MS` gelés ; dire dans le contrat que la limite de 32 caractères se compte avant la mise en minuscules (« İ » devient deux unités). (Louis)
- [ ] Socle, écriture des données : `ecrireDonnees` laisse un fichier en trop d'une ancienne génération ; `versJson` écrit `null` pour un `NaN` sans rien dire ; tout le texte JSON est construit en mémoire, à revoir pour la grande échelle. (Louis)
- [ ] Socle, divers : écrire dans `alea.ts` l'écart d'au moins 786,8 millions de tirages entre deux flux ; trancher les scripts d'installation non approuvés signalés par `npm ci` (esbuild, fsevents). (Louis)
- [ ] Couverture (issue #26) : le seuil est global, un fichier sans test peut passer ; une fonction jamais appelée compte 100 % de branches. Un seuil par fichier, ou un contrôle équivalent. (Louis)

## Sprint 3 - séance du lundi 8 février 2027

Objectif : les briques 1 et 2 livrées et mesurées avec leur ADR.

- [ ] Brique 1 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)
- [ ] Brique 2 : approches B et C, mesures aux trois échelles, cas extrêmes, ADR (Louis)

Suites relevées par les relecteurs et la revue finale du 2 décembre :

- [ ] Brique 1, avant les approches B et C (le second mot de plus de 32 caractères est traité par l'issue #24) : écrire la complexité O(N × longueur de la saisie × longueur du pseudo), et une ligne de complexité sur la fabrique d'`index.ts`. (Louis)
- [ ] Brique 1, pour l'ADR : 11 des 56 saisies avec faute ne diffèrent que par la casse et gonflent le rappel ; la saisie « Kraken » ne place `xX_Kraken_Xx` que 8e (distance 6), limite de Levenshtein pur. (Louis)
- [ ] Brique 2 : refuser `-0` comme identifiant ; tester les deux choix documentés (reporter une minuterie absente vers une échéance passée rend `false` ; « déjà en cours » passe avant « déjà passée »). (Louis)
- [ ] Brique 2, pour l'ADR : mesurer la taille du tas (entrées périmées comprises) à côté du nombre de minuteries en cours ; noter 89 déclenchements par tour en moyenne, 165 au plus, à la petite échelle. (Louis)

## Sprint 4 - séance du mardi 9 février 2027

Objectif : les briques 3 et 4 livrées, l'application assemblée et mesurée.

- [ ] Brique 3 : approche B, mesures aux trois échelles, cas extrêmes, ADR (Alexandre)
- [ ] Brique 4 : approches B et C, qualité vérifiée à la petite échelle, mesures, ADR (Maxime)
- [ ] Le tour complet avec les approches retenues : le nombre de joueurs connectés où il dépasse 50 ms (les trois)

Suites relevées par les relecteurs et la revue finale du 2 décembre :

- [ ] Brique 3, `dijkstra.ts` : mettre à jour le commentaire sur les tampons (« déjà vue dans cette recherche » au lieu de « déjà un coût ») ; dire en une demi-phrase pourquoi les cases sortent par coût croissant (chaque pas coûte au moins 1). (Alexandre)
- [ ] Brique 3, séance A* : la borne du tas redevient 4 V + 1 ; garder un essai qui surveille sa taille. (Alexandre)
- [ ] Brique 3, pour l'ADR : à la grande échelle (2 048 x 2 048), une recherche inatteignable prend environ 320 ms et les tableaux pèsent 88 Mo (273 Mo avant l'allègement) ; 37 demandes inatteignables sur 8 000 à la petite échelle (0,46 %) ; un monstre par demande, aucun ne poursuit son joueur d'un tour à l'autre. (Alexandre)
- [ ] Brique 4, les entrées (issue #28) : les objets de valeur nulle sont emportés ; des champs sont relus après la validation ; un tableau est accepté comme `valeurs`. Quand la programmation dynamique arrive, faire viser chaque approche par son nom aux tests de l'instance de référence. (Maxime)
- [ ] Brique 4, pour l'ADR (issue #27) : le critère de 95 % tient surtout grâce aux transferts qui emportent tout le coffre. La revue finale compte 195 transferts sur 200 à 95 % (97,5 %), mais 71 sur 76 (93,4 %) quand le coffre ne rentre pas en entier. Le relecteur de la PR #20 : sur les 199 coffres non vides de la petite échelle, le glouton n'est pas optimal sur 57 transferts mais ne passe sous 95 % que sur 5, tous avec le sac seul (au pire 71,5 %). Le critère « 95 transferts sur 100 » serait tenu (194 sur 199) : à confirmer par une mesure officielle. (Maxime)

## Sprint 5 - le rendu final, jusqu'au lundi 1er mars 2027 à 23h59

- [ ] La réponse chiffrée à la question du client, dans le README
- [ ] Le README final : la commande unique vérifiée sur un autre poste, la machine, les trois échelles
- [ ] Les conversations IA et le journal IA complets
- [ ] La préparation de l'oral et du pitch du 5 mars : chaque responsable explique et modifie sa brique en direct
