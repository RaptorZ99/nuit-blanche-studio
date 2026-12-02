# Journal de pilotage

Tenu par l'orchestrateur (Claude Fable 5.2, session de Louis Scarfone). Les agents qui écrivent, testent et relisent sont des Claude Opus 5.5. `BACKLOG.md` reste la référence des tickets ; ce journal ne porte que le pilotage : qui a fait quoi, dans quel ordre, et les décisions prises.

## Séance J7, mercredi 2 décembre 2026

### Décisions de l'équipe (Louis Scarfone, 15h15)

| Sujet | Décision |
| --- | --- |
| Qui pilote | Tout se fait depuis la session de Louis, pour les trois membres. Les commits d'une brique portent le nom de son responsable (auteur git) ; Louis en est le « committer ». |
| Fusion | L'orchestrateur fusionne quand toutes les gates sont passées. J7 recommande une fusion humaine : l'équipe délègue le geste, pas la responsabilité. Le responsable (A du RACI) relit ensuite et doit savoir expliquer chaque fonction sans l'IA. |
| Conversations | Dans `conversations-ia/2026-12-02-J7/`, comme le veut le cadrage, avec un dossier par issue. |
| Instances de référence | Rédigées par l'agent de tests avec le calcul écrit, recalculées par l'agent relecteur. La vérification « à deux » par des humains reste à faire. |
| Générateur | Le cadrage date d'avant J7 : on s'adapte. `bench/generer.ts` est l'entrée (un propriétaire), avec un module par brique dans `bench/generateur/`. |
| Dépôt | Rendu public pour pouvoir protéger `main` (GitHub le refuse sur un dépôt privé gratuit). |
| Couverture | 90 % des lignes, 85 % des branches, 90 % des fonctions. |

### Décisions de l'orchestrateur, sur mandat de l'équipe

- Rôles non attribués par le cadrage : Louis possède le socle, le contrat, la CI, l'entrée du générateur et l'aléa ; Alexandre le harness ; Maxime la boucle des tours, la commande unique et le README. L'approbateur tourne : Alexandre pour Louis, Maxime pour Alexandre, Louis pour Maxime.
- Les issues 3 à 6 réunissent le ticket « instance de référence et test » (sprint 1) et « approche A » (sprint 2, avancé par J7) : le commit `test:` rouge prouve que le test échoue sans la brique, la pull request fusionne verte.
- Aujourd'hui, la petite échelle seulement. `moyenne` et `grande` sont refusées avec un message clair.
- Fusion par commit de fusion, sans squash, pour que `main` montre le test avant le code.
- Sémantique que le cadrage ne tranchait pas (ordre des propositions, événements avant déclenchement, rang gardé au report, etc.) : écrite dans l'issue #2 et dans `src/contrat.ts`, à confirmer par chaque responsable.
- Distance monstre-joueur : le README dit « à moins de 30 cases ». Le prototype du 29 novembre tirait dans un carré de côté 61, soit jusqu'à 60 pas. On suit le README : moins de 30 pas (distance de Manhattan). La prédiction de la brique 3 a été calibrée sur le prototype : à revoir à la mesure.

### Écarts assumés par rapport au plan validé

- Issue 2 : un seul agent auteur (xhigh) écrit les tests puis le code, en deux phases, au lieu d'un agent de tests séparé. Raison : le contrat est sur le chemin critique et l'échéance est à 17h30. Le relecteur reste un agent distinct (xhigh).
- Les branches des issues 3 à 10 partent de la branche du contrat avant sa fusion, pour gagner du temps. Elles ne changent pas d'historique : la fusion reste propre.

### Les issues

| # | Sujet | Pilote (R) | A | Agents (effort) | Pull request | État en fin de séance |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Socle, CI, règles | Louis | Alexandre | auteur (medium), relecteur (high) | #13 | fusionnée, à expliquer |
| 2 | Contrat, fonctions vides, commande unique | Louis | Alexandre | auteur (xhigh), relecteur (xhigh) | #17 | fusionnée, à expliquer |
| 3 | Brique 1 | Louis | Alexandre | tests, code, relecteur (high) | #18 | fusionnée, à expliquer |
| 4 | Brique 2 | Louis | Alexandre | tests, code, relecteur (high) | #14 | fusionnée, à expliquer |
| 5 | Brique 3 | Alexandre | Maxime | tests, code, relecteur (high) | #19 | fusionnée, à expliquer |
| 6 | Brique 4 | Maxime | Louis | tests, code, relecteur (high) | #15 | fusionnée, à expliquer |
| 7 | Générateur, briques 1 et 2 | Louis | Alexandre | tests, code, relecteur (high) | #22 | fusionnée, à expliquer |
| 8 | Générateur, brique 3 | Alexandre | Maxime | tests, code, relecteur (high) | #21 | fusionnée, à expliquer |
| 9 | Générateur, brique 4 | Maxime | Louis | tests, code, relecteur (high) | #20 | fusionnée, à expliquer |
| 10 | Harness | Alexandre | Maxime | tests, code, relecteur (high) | #16 | fusionnée, à expliquer |
| 11 | Boucle des tours, commande unique | Maxime | Alexandre | tests, code (high), relecteur (xhigh) | #23 | fusionnée, à expliquer |
| 12 | Clôture de la séance | Louis | Maxime | auteur (medium), relecteur (high) | #33 | fusionnée en dernier, à expliquer |

Issues de la revue finale (agent testeur, xhigh) :

| # | Sujet | Décision |
| --- | --- | --- |
| 24 | Brique 1 : distance sans erreur au-delà de 32 caractères | corrigée aujourd'hui (PR #32) |
| 25 | README : objets de 0,1 à 35 kg et enclume de 60 kg | corrigée aujourd'hui (dans la PR #23) |
| 26 | Couverture : seuil global | reportée au sprint 2 |
| 27 | Brique 4 : critère de 95 % et transferts faciles | reportée au sprint 4 (ADR) |
| 28 | Brique 4 : valeur nulle, champs relus | reportée au sprint 4 |
| 29 | Harness : CSV en UTC, précision, protocole | reportée au sprint 2 |
| 30 | Générateur : graine, pseudos qui saturent | reportée au sprint 2 |
| 31 | `main` sans relecture humaine, fiche §6 | décision de l'équipe |

Chaque issue est passée par les mêmes étapes : issue, branche, test rouge commité d'abord, code, export des conversations, pull request, CI, relecture par un agent distinct, fusion par commit de fusion. Deux écarts au plan validé sont notés plus haut (un seul auteur pour le contrat ; branches parties de la branche du contrat avant sa fusion).

### Le fil de la séance

| Heure | Événement |
| --- | --- |
| 14h50 | Exploration : les 6 fichiers `.md` du projet, J7 (27 diapositives et la démonstration), le sujet du rendu 2, le prompt du générateur. |
| 15h15 | Validation du découpage et décisions de l'équipe. |
| 15h19 | `gh` basculé sur RaptorZ99 ; historique sans secret (gitleaks) ; dépôt rendu public. |
| 15h22 | Issue 1 créée, agent auteur lancé (worktree `.claude/worktrees/issue-1`). |
| 15h26 | Issues 2 à 12 créées. Prototypes du 29 novembre retrouvés dans un dossier temporaire par un agent explorateur. |
| 15h29 | PR #13 ouverte (issue 1) ; relecteur lancé ; agent du contrat lancé sur une branche qui part du socle. |
| 15h31 | CI de la PR #13 verte : `qualite`, `tests`, `securite`. |
| 15h32 | `main` protégée : pull request obligatoire, contrôles `qualite`, `tests`, `securite` requis, administrateurs compris. |
| 15h33 | Relecture de la PR #13 : changements demandés (la protection de `main` n'existait pas encore au moment de la relecture ; règle de fusion à accorder avec la fiche §6 ; garde-fou contournable ; fichiers non importés absents de la couverture). |
| 15h36 | Corrections de l'agent auteur poussées (3 commits). La règle de fusion dit maintenant : fusionné ne veut pas dire fini, `BACKLOG.md` ne coche un ticket qu'après l'explication sans l'IA par son responsable. |
| 15h39 | PR #13 fusionnée après un second verdict « approuvé » ; issue 1 fermée. La protection de `main` exige maintenant des branches à jour. |
| 15h43 | Issue 2, phase 1 poussée : `src/contrat.ts`, l'aléa à graine, une fonction vide par pièce. |
| 15h45 | Couverture : l'orchestrateur mesure trois façons de lancer les tests. `tsx` avec les cartes de source compte les commentaires comme non couverts ; `tsx` sans elles donne des chiffres faux ; Node seul donne les vraies lignes. Les tests passent donc par Node sans `tsx` (correctif `5f1a713`). |
| 15h46 | Agents de tests lancés en parallèle : briques 1 à 4 et harness, chacun dans son worktree, sur une branche qui part du contrat. |
| 15h51 | Les cinq instances de référence sont écrites et rouges pour la bonne raison. Agents de code lancés. |
| 15h55 | Les cinq agents de code ont fini : briques 1 à 4 et harness, `npm run verifier` vert dans chaque worktree. PR #14 (brique 2), #15 (brique 4), #16 (harness), #17 (contrat), #18 (brique 1), #19 (brique 3) ouvertes. Issue 2, phase 2 poussée : entrée du générateur et commande unique. |
| 15h56 | Relecteurs lancés sur les six PR. Agents de tests lancés pour le générateur (issues 7, 8, 9) et la boucle des tours (issue 11). |
| 16h00 | Verdicts : brique 2 approuvée ; brique 4, changements demandés (produits en croix inexacts au-delà de 2^53, branches de validation non testées) ; harness, changements demandés (ordre des vérifications d'`ecrireCsv`). |
| 16h01 | Verdicts : brique 1 approuvée (90 distances recalculées) ; brique 3, changements demandés (deux messages d'erreur contraires au contrat sur des cartes mal formées extrêmes). Le relecteur montre aussi qu'avec ce modèle de coût une case n'entre jamais deux fois dans le tas : le commentaire de l'agent de code était faux. |
| 16h03 | Harness approuvé au second passage. Tests du générateur (issues 7, 8, 9) et de la boucle (issue 11) écrits et rouges ; agents de code lancés. |
| 16h06 | Relecture du contrat (xhigh) : changements demandés, tous de texte. Six contradictions à lever, écrites comme les briques le font déjà. Décisions de l'orchestrateur : plafonds `POIDS_MAX_OBJET` et `VALEUR_MAX_OBJET` à un million (tous les produits et toutes les sommes restent des entiers exacts), retrait de `noUncheckedIndexedAccess` (une quarantaine de conversions et des gardes mortes dans les boucles chaudes), formule de la somme de contrôle écrite dans le contrat. |
| 16h07 | Générateur des briques 3 et 4 codé : PR #21 et #20 ouvertes, relecteurs lancés. Conversations des issues 3, 4 et 10 exportées. |
| 16h09 | Boucle des tours, phase 1 : l'agent de code signale un défaut de la formule de somme de contrôle donnée par l'orchestrateur (un 0 en tête ne changeait rien). Formule corrigée : `(imul(somme + 1, 31) + x) >>> 0`, écrite dans le contrat avec cinq exemples. |
| 16h14 | Contrat approuvé au second passage : PR #17 fusionnée, issue 2 fermée. |
| 16h16 | Première série de fusions refusée par GitHub : le script de l'orchestrateur avait lu l'état des PR avant la fin du recalcul, les branches n'étaient pas à jour. La protection de `main` a bloqué. Script corrigé. |
| 16h17 | PR #16 (harness) fusionnée après vérification de `npm run bench` sur la branche à jour. |
| 16h19 | PR #14 (brique 2) et #18 (brique 1) fusionnées. Verdicts : générateur des briques 1 et 2 approuvé ; générateur de la brique 3 approuvé ; brique 4 approuvée au second passage (plafonds du contrat vérifiés contre un glouton exact en `BigInt` sur 3 000 coffres). |
| 16h19 | Boucle des tours, phase 2 lancée : bilan des rejeux, commande unique de bout en bout, README, job de CI et empreintes de référence. |
| 16h23 | Toutes les pull requests approuvées sont fusionnées : briques 1 à 4, générateur complet, harness. Issues 1 à 10 fermées. |
| 16h24 | `main` vérifié par l'orchestrateur : 346 tests verts, couverture 98,74 % des lignes ; `npm run generer -- 2026 petite` écrit les 8 fichiers en 0,35 s ; deux générations donnent les mêmes empreintes. |
| 16h25 | Revue finale lancée (agent testeur, xhigh) sur un clone neuf de `main`. Fin de la phase 2 de la boucle des tours relancée, le générateur étant maintenant complet. |
| 16h27 | Boucle des tours : `npm run tout -- petite` tourne de bout en bout depuis un clone neuf en 18 secondes ; empreintes et sommes de contrôle identiques d'un lancement à l'autre. PR #23 ouverte. |
| 16h32 | Revue finale rendue : aucun faux résultat ni plantage sur une entrée valide ; critères de justesse du cahier des charges tenus à la petite échelle. Neuf constats, huit issues (#24 à #31) ; le neuvième, « le BACKLOG ne dit pas ce qui reste », est l'issue 12. |
| 16h37 | Issue 24 (distance de Levenshtein sur des mots longs) : test rouge puis correctif, PR #32 ouverte. |
| 16h38 | PR #23 approuvée par le relecteur (xhigh), qui a relancé la commande depuis un clone neuf et cassé 28 fichiers de données. Quatre retouches demandées avant fusion : le tableau ne dit plus « tient » pour la somme des quatre briques, les identifiants en double sont refusés au chargement, le README, la CI. |
| 16h39 | PR #32 (issue 24) approuvée puis fusionnée : la distance de Levenshtein est juste pour toutes les longueurs. |
| 16h40 | PR #23 : les quatre retouches du relecteur sont poussées (425 tests verts). Contrôle des retouches demandé au même relecteur avant fusion. |
| 16h41 | Incident : le premier export de la session de l'orchestrateur, poussé sur la branche de clôture (jamais sur `main`), contenait des fragments d'un autre compte de la machine, repris de ses propres commandes de contrôle. Masquage renforcé, fichier régénéré, commit réécrit sur la branche. Signalé à Louis. |
| 16h42 | PR #33 (clôture) ouverte, relecteur lancé. |
| 16h44 | PR #23 fusionnée après le contrôle des retouches par le relecteur : issues 11 et 25 fermées. Le job `commande-unique` rejoint les contrôles requis de `main`. |
| 16h45 | `main` vérifié par l'orchestrateur : `npm run tout -- petite` va de la génération aux CSV en 18 secondes, code de sortie 0, somme de contrôle 1872566200736 (la même que sous Linux en CI), huit empreintes conformes. Trois briques sur quatre tiennent leur budget ; la recherche par force brute ne tient pas (95e centile vers 32 ms pour 5 ms), comme la fiche le prédisait. Machine chargée : ce n'est pas une mesure. |
| 16h49 | Relecture de la PR #33 : changements demandés. L'export de l'orchestrateur citait encore, dans ses propres commandes de contrôle, des noms d'autres projets de la machine ; une ligne du backlog demandait un point déjà fait ; les exports de l'issue 12 manquaient. Masquage renforcé (autres comptes, autres projets, identifiants de session, nom d'utilisateur), commit de la branche réécrit, tous les exports de la séance régénérés avec ce masquage. |
| 16h53 | Corrections poussées. La PR #33 fusionne en dernier, après le contrôle des retouches par le relecteur : son heure de fusion se lit sur GitHub. |
| 16h57 | PR #33 fusionnée, issue 12 fermée. Toutes les pull requests de la séance sont fusionnées (#13 à #23, #32, #33) ; issues 1 à 12, 24 et 25 fermées ; 26 à 31 ouvertes (reportées ou décision d'équipe). `main` : 437 tests verts, couverture 98,78 % des lignes, CI verte. Worktrees et branches fusionnées supprimés. |
| 17h07 | À la demande de Louis, export final de la session de l'orchestrateur, en dernier commit. Les réponses arrêtées par le filtre de sécurité de l'outil sont exclues de l'export : leur contenu avait été retiré de la session. |

Les heures sont celles de l'horloge de la machine au moment où l'orchestrateur a noté l'événement, à une ou deux minutes près ; les heures de fusion sont celles de GitHub.
