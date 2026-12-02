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

| # | Sujet | Branche | Pilote (R) | A | Agents (effort) | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Socle, CI, règles | `chore/1-socle-typescript-ci` | Louis | Alexandre | auteur (medium), relecteur (high) | en relecture, PR #13 |
| 2 | Contrat, fonctions vides, commande unique | `feat/2-contrat-briques-vides` | Louis | Alexandre | auteur (xhigh), relecteur (xhigh) | en cours |
| 3 | Brique 1 | `feat/3-brique1-recherche` | Louis | Alexandre | tests, code, relecteur (high) | à faire |
| 4 | Brique 2 | `feat/4-brique2-minuteries` | Louis | Alexandre | tests, code, relecteur (high) | à faire |
| 5 | Brique 3 | `feat/5-brique3-chemins` | Alexandre | Maxime | tests, code, relecteur (high) | à faire |
| 6 | Brique 4 | `feat/6-brique4-transfert` | Maxime | Louis | tests, code, relecteur (high) | à faire |
| 7 | Générateur, briques 1 et 2 | `feat/7-generateur-comptes-minuteries` | Louis | Alexandre | tests, code, relecteur (high) | à faire |
| 8 | Générateur, brique 3 | `feat/8-generateur-carte-chemins` | Alexandre | Maxime | tests, code, relecteur (high) | à faire |
| 9 | Générateur, brique 4 | `feat/9-generateur-coffres-transferts` | Maxime | Louis | tests, code, relecteur (high) | à faire |
| 10 | Harness | `feat/10-harness` | Alexandre | Maxime | tests, code, relecteur (high) | à faire |
| 11 | Boucle des tours, commande unique | `feat/11-boucle-des-tours` | Maxime | Alexandre | tests, code (high), relecteur (xhigh) | à faire |
| 12 | Clôture de la séance | `docs/12-cloture-j7` | Louis | Maxime | auteur (medium), relecteur (high) | à faire |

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
| 15h36 | Relecture de la PR #13 : changements demandés (la protection de `main` n'existait pas encore au moment de la relecture ; règle de fusion à accorder avec la fiche §6 ; garde-fou contournable ; fichiers non importés absents de la couverture). |
| 15h40 | Corrections de l'agent auteur poussées (3 commits). La règle de fusion dit maintenant : fusionné ne veut pas dire fini, `BACKLOG.md` ne coche un ticket qu'après l'explication sans l'IA par son responsable. |
