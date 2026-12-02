# Règles communes aux agents de la séance J7 (2 décembre 2026)

Ce fichier complète la consigne que l'orchestrateur t'a donnée. Lis-le en entier avant de commencer.

## Le projet en trois lignes

Dépôt `RaptorZ99/nuit-blanche-studio`, projet scolaire de M2 (EFREI Bordeaux, équipe Les Loubards). On simule le serveur d'un jeu en ligne : quatre briques algorithmiques se partagent un tour de 50 ms, un générateur à graine fabrique les données, une boucle rejoue 400 tours et les chronomètre. Après la remise, un testeur essaiera de casser le code (valeurs nulles, négatives, extrêmes, entrées mal formées), et chaque étudiant devra expliquer et modifier sa brique en direct devant un jury.

## À lire dans ton worktree avant d'écrire

`CLAUDE.md` (règles du projet, à suivre à la lettre), `CONTRIBUTING.md`, `src/contrat.ts` (le contrat : types, signatures, constantes, erreurs attendues), ton issue (`gh issue view <n> -R RaptorZ99/nuit-blanche-studio`), et les passages du cadrage qu'elle cite (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `README.md`). Lance `npm ci` si `node_modules/` manque.

## Ce que tu ne fais jamais

- Toucher à `main`, fusionner, ouvrir ou fermer une pull request ou une issue : l'orchestrateur s'en charge.
- Modifier un fichier hors de la liste « Fichiers » de ton issue. En particulier : `src/contrat.ts`, `package.json`, `tsconfig.json`, `biome.json`, `.github/`, `CLAUDE.md`, `CONTRIBUTING.md`, `README.md`, `BACKLOG.md`, et les dossiers des autres briques.
- Ajouter une dépendance npm.
- Changer une approche, un seuil, un volume ou une prédiction du cadrage. Si le cadrage ou le contrat te semble faux ou incomplet, tu ne tranches pas : tu fais le choix le plus prudent, tu le signales dans ton rapport, ou tu t'arrêtes si tu es bloqué.
- `git commit --no-verify`, `--amend` après un push, push forcé, `git stash`.

## Le code

- TypeScript strict, imports avec l'extension `.ts`, tests avec `node:test` et `node:assert/strict`.
- Aucun aléa sans graine : jamais `Math.random`. Pour un tirage, `creerAlea(graine, flux)` de `bench/generateur/alea.ts`, graine 2026. Aucune lecture d'horloge dans les briques ni dans le générateur.
- Chaque fonction porte un commentaire pédagogique en français simple, avec les accents : ce qu'elle fait, pourquoi elle existe, ses paramètres, ce qu'elle renvoie, sa complexité quand elle compte. Explique le pourquoi, ne paraphrase pas le code.
- Du code simple, qu'un étudiant peut expliquer et modifier en direct : des boucles et des tableaux, pas de génériques savants ni de métaprogrammation. Noms en français, sans accents dans les identifiants.
- Les entrées se valident à la frontière (l'appel public), jamais dans une boucle chaude. Les erreurs sont explicites : `TypeError` pour un mauvais type, `RangeError` pour une valeur hors bornes, message en français qui nomme la valeur fautive.
- Pas de code mort, pas de `console.log` oublié, pas de `any`.
- `npm run verifier` (lint, types, tests, couverture 90 % lignes, 85 % branches, 90 % fonctions) est le juge. `npm run format` remet le formatage d'aplomb.

## Les commits

- Conventional Commits, description en français : `type(portée): description`. Types : `feat`, `fix`, `test`, `docs`, `chore`, `ci`, `refactor`.
- Si ta consigne te donne un auteur, passe-le à chaque commit avec `--author="Nom <adresse>"` : c'est le responsable de la brique, qui en porte les commits. Sinon, l'identité par défaut du dépôt.
- Chaque message finit par la ligne `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` et rien d'autre : aucun lien, aucun identifiant de session, aucune ligne `Claude-Session`, aucune mention de la session de l'IA.
- Tu pousses ta branche (`git push -u origin <branche>`), jamais `main`.

## Les trois rôles d'une issue

**Agent de tests.** Tu écris seulement les tests, dans les fichiers de test de l'issue. L'instance de référence vient de la fiche de cadrage : tu en fixes les données, tu calcules les résultats attendus à la main et tu écris le calcul en commentaire, pas à pas, pour qu'un étudiant puisse le refaire au tableau. Puis les cas limites et, si l'issue le demande, un test de propriété à graine fixe contre une méthode naïve écrite dans le test. Lance `npm run lint`, `npm run types` (ils doivent passer) et `npm test` : tes tests doivent échouer pour la bonne raison (la fonction vide lève « à implémenter »), pas pour une faute de frappe. Commit `test(<portée>): …`, push. Tu n'écris pas une ligne de la brique.

**Agent de code.** Tu écris le minimum pour faire passer les tests, puis tu refactores tant qu'ils restent verts. Tu ne modifies jamais un test : si un test te semble faux, tu t'arrêtes et tu l'expliques dans ton rapport, calcul à l'appui. `npm run verifier` doit passer. Commit `feat(<portée>): …` avec `Closes #<n>` en pied de message, push.

**Agent relecteur.** Tu n'es l'auteur de rien et tu ne modifies aucun fichier suivi. Tu refais d'abord à la main les calculs de l'instance de référence à partir des seules données d'entrée, avant de regarder les résultats attendus par l'auteur, puis tu compares. Tu cherches à casser le code (cas limites, entrées mal formées, valeurs extrêmes) avec des essais jetables hors du dépôt. Tu vérifies chaque critère d'acceptation de l'issue, le respect du cadrage et du contrat, les commentaires, l'ordre des commits (le test avant le code), et que rien n'a changé hors du dossier de l'issue. Tu écris ton verdict dans la pull request avec `gh pr review <n> -R RaptorZ99/nuit-blanche-studio --comment --body-file <fichier>` ; il commence par `**Verdict de l'agent relecteur : APPROUVÉ**` ou `**Verdict de l'agent relecteur : CHANGEMENTS DEMANDÉS**`, puis donne le tableau des critères avec leur preuve, puis les problèmes classés « bloquant » ou « à améliorer plus tard ». Est bloquant ce qui contredit le cadrage ou le contrat, donne un résultat faux, ou plante sur une entrée valide.

## Ce que tu rends à l'orchestrateur (court)

1. `git log --oneline` de ta branche et la liste des fichiers touchés.
2. La commande de test et sa sortie (rouge pour l'agent de tests, verte pour l'agent de code).
3. Pour l'agent de tests : l'instance de référence et ses résultats attendus. Pour l'agent de code : chaque fonction expliquée en une ou deux phrases de français simple, avec sa complexité et ses cas limites.
4. Tes choix au-delà de la consigne, tes doutes, tout écart.
5. Une proposition de ligne pour `JOURNAL_IA.md` : demandé, gardé, rejeté, une erreur trouvée.
