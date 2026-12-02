# Contribuer à Nuit Blanche Studio

Les règles communes de l'équipe Les Loubards. Elles complètent `CLAUDE.md`, qui reste la référence pour le code et l'IA.

## Définition de fini (par issue)

Une issue est finie quand :

- ses critères d'acceptation sont remplis ;
- ses tests ont été écrits avant le code et sont verts ;
- chaque fonction porte son commentaire ;
- la CI est verte (`qualite`, `tests`, `securite`) ;
- l'export des conversations des agents est dans `conversations-ia/` ;
- la documentation est à jour (README, ADR, `JOURNAL_IA.md` si besoin) ;
- le RACI de l'issue est renseigné.

## Quality gates (automatiques, en CI)

Le workflow `.github/workflows/ci.yml` vérifie à chaque pull request :

| Gate | Job | Commande |
| --- | --- | --- |
| lint et formatage | `qualite` | `npm run lint` |
| types | `qualite` | `npm run types` |
| tests | `tests` | `npm test` |
| couverture : 90 % des lignes, 85 % des branches, 90 % des fonctions, sur `src/` et `bench/` | `tests` | `npm test` |
| détection de secrets sur tout l'historique | `securite` | gitleaks |
| dépendances vulnérables (niveau élevé et plus) | `securite` | `npm audit --audit-level=high` |

Un seul job rouge bloque la fusion : la branche `main` est protégée.

Pourquoi ce seuil de couverture : notre code est fait de fonctions pures, sans entrées-sorties, donc une couverture haute coûte peu. Les branches qui restent non couvertes sont celles de la validation des entrées, et c'est justement là qu'un testeur attaquera. On ne vise pas 100 % pour ne pas pousser à écrire des tests sans valeur sur la colle des lanceurs.

Une limite à connaître : la couverture de Node ne compte que les fichiers chargés par un test. Un fichier que personne n'importe n'apparaît pas dans le rapport, il ne fait donc pas baisser le chiffre.

## Validation gate (avant fusion)

Un agent relecteur, différent de l'agent auteur, relit la pull request. Il vérifie que le travail suit le cadrage (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `BACKLOG.md`) et la définition de fini, puis il écrit son verdict dans la pull request.

Décision de l'équipe du 2 décembre 2026 : l'orchestrateur fusionne quand toutes les gates sont passées. Le support de cours J7 recommande une fusion humaine ; l'équipe a délégué ce geste, mais pas la responsabilité. Le responsable (le A du RACI) relit ensuite et doit savoir expliquer chaque fonction sans l'IA (`FICHE_DE_CADRAGE.md` §6).

## Le flow d'un ticket

1. Une issue : contexte, objectif, critères d'acceptation, DoD, RACI.
2. Une branche `<type>/<n°>-<description>`, par exemple `chore/1-socle-typescript-ci`.
3. Le test d'abord : un commit `test:` qui échoue.
4. Le code minimal qui le fait passer, puis la refactorisation.
5. L'export des conversations.
6. Le commit, puis la pull request (le modèle reprend la DoD).
7. La CI, puis la validation gate.
8. La fusion par commit de fusion, sans squash : l'historique doit montrer le test avant le code.

## Commits

- Conventional Commits, description en français : `type(portée): description`.
- Types : `feat`, `fix`, `test`, `docs`, `chore`, `ci`, `refactor`.
- `Closes #n` dans le dernier commit du ticket.
- Jamais de mention de la session de l'IA.

## Propriétaires des fichiers partagés

Chaque fichier partagé a un seul propriétaire. On le modifie par un ticket dédié.

| Propriétaire | Fichiers |
| --- | --- |
| Louis Scarfone | `package.json`, `tsconfig.json`, `biome.json`, `.github/`, `CONTRIBUTING.md`, `CLAUDE.md`, `src/contrat.ts`, `bench/generer.ts`, `bench/generateur/alea.ts`, `BACKLOG.md`, `JOURNAL_IA.md` |
| Alexandre Duro | `bench/harness.ts` |
| Maxime Caville | `src/serveur/`, `bench/tout.ts`, `README.md` |

Chaque responsable de brique possède `src/briqueN-*/`, `tests/briqueN*.test.ts` et `bench/generateur/briqueN.ts`.

## Qualité du code

- Un commentaire pédagogique sur chaque fonction : le pourquoi, pas la paraphrase du code.
- La validation des entrées aux frontières, jamais dans les boucles chaudes.
- Aucun aléa sans graine (le test `tests/depot.test.ts` y veille).
- Pas de code mort.
- Pas de dépendance inutile.

## Traçabilité

Chaque conversation d'agent est exportée en Markdown dans `conversations-ia/2026-12-02-J7/issue-NN-<slug>/`, avec un en-tête : agent, effort, issue, agent parent, date.
