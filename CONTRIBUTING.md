# Contribuer à Nuit Blanche Studio

Les règles communes de l'équipe Les Loubards. Elles complètent `CLAUDE.md`, qui reste la référence pour le code et l'IA.

## Définition de fini (par issue)

Les mêmes neuf points que la checklist du modèle de pull request (`.github/pull_request_template.md`), dans le même ordre :

1. critères d'acceptation remplis ;
2. tests écrits avant le code (un commit `test:` précède le commit de code) et verts ;
3. chaque fonction porte son commentaire pédagogique ;
4. entrées validées, erreurs explicites ;
5. CI verte : `qualite`, `tests`, `securite` ;
6. conversations des agents exportées dans `conversations-ia/` ;
7. documentation à jour ;
8. RACI renseigné ;
9. relecture par un agent différent de l'auteur, verdict écrit dans la pull request.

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

Un seul job rouge bloque la fusion : la branche `main` est protégée. On n'y pousse pas directement, tout passe par une pull request ; les contrôles `qualite`, `tests` et `securite` sont requis pour fusionner ; la règle s'applique aussi aux administrateurs.

Pourquoi ce seuil de couverture : notre code est fait de fonctions pures, sans entrées-sorties, donc une couverture haute coûte peu. Les branches de validation des entrées se testent : c'est justement là qu'un testeur attaquera. La marge sous 100 % couvre les gardes défensives qu'on ne peut pas atteindre par l'interface publique, et évite d'écrire des tests sans valeur sur le code des scripts de lancement.

La couverture de Node ne compte que les fichiers chargés pendant les tests. Pour qu'un fichier sans test fasse quand même baisser le chiffre, `tests/depot.test.ts` importe chaque fichier `.ts` de `src/` et de `bench/`.

Les tests passent par Node seul, sans `tsx` : Node 24 retire lui-même les types, sans rien déplacer, donc la couverture compte les vraies lignes du `.ts` (avec `tsx`, elle comptait des commentaires ou numérotait le code transpilé). `erasableSyntaxOnly`, dans `tsconfig.json`, refuse la syntaxe que Node ne sait pas retirer (énumérations, propriétés de paramètre) ; `tsx` reste pour les scripts `generer`, `bench` et `tout`.

## Validation gate (avant fusion)

Un agent relecteur, différent de l'agent auteur, relit la pull request. Il vérifie que le travail suit le cadrage (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `BACKLOG.md`) et la définition de fini, puis il écrit son verdict dans la pull request.

**Fusion.** La règle de la fiche de cadrage (§6) reste entière : un ticket n'est fini que lorsque son responsable sait expliquer chaque fonction sans l'IA, et `BACKLOG.md` ne coche un ticket qu'à ce moment-là. Décision de séance du 2 décembre 2026, prise par Louis Scarfone pour l'équipe et consignée dans `docs/pilotage.md` : pour tenir la version de bout en bout demandée le soir même, l'orchestrateur fusionne une pull request dès que les quality gates et la validation gate sont passées. Une pull request fusionnée de cette façon n'est donc pas un ticket fini : elle reste « à expliquer » dans `BACKLOG.md` jusqu'à ce que son responsable l'ait expliquée sans l'IA et que l'approbateur (le A du RACI) l'ait relue. Le support de cours J7 recommande une fusion humaine : cette décision est un écart assumé, que l'équipe réexamine à la séance suivante.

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
- Un fichier lancé en ligne de commande protège son lancement par `if (import.meta.main) { … }` : un test peut alors l'importer sans qu'il s'exécute.
- Pas de code mort.
- Pas de dépendance inutile.

## Traçabilité

Chaque conversation d'agent est exportée en Markdown, un fichier par conversation, dans `conversations-ia/<date>-<séance>/issue-NN-<brique ou sujet>/`, par exemple `conversations-ia/2026-12-02-J7/issue-01-socle/`, avec un en-tête : agent, effort, issue, agent parent, date. La fiche de cadrage (§6) demande un nom par date et par brique : la date est dans le dossier de séance, la brique dans le dossier de l'issue.
