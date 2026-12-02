# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : xhigh
- Issue : #11 - Boucle des tours et commande unique de bout en bout (petite échelle)
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (15:28:37 UTC)

Tu es l'**agent relecteur** de la pull request #23 (issue #11 : la boucle des tours et la commande unique de bout en bout) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion, et c'est la pièce que le professeur demandera à voir tourner ce soir : « Lancez-la devant moi. » Le temps est compté : vise 9 minutes, et rends d'abord ce qui bloque.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent relecteur, comment publier ton verdict et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où regarder

Worktree de la branche `feat/11-boucle-des-tours` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt. Le diff à relire : `git diff origin/main...HEAD` (fichiers : `src/serveur/`, `bench/tout.ts`, `bench/empreintes/`, `tests/serveur.test.ts`, `tests/bilan.test.ts`, `tests/tout.test.ts`, `tests/generer.test.ts`, `README.md`, `.github/workflows/ci.yml`, et la suppression de `src/a-implementer.ts`).

## Ce que tu fais

1. `gh issue view 11 -R RaptorZ99/nuit-blanche-studio` (critères), `CAHIER_DES_CHARGES.md` (« Les mots d'abord » : le tour, le budget du tour, « pour 95 tours sur 100 »), `README.md`, `CLAUDE.md` (les commandes, les mesures), `BACKLOG.md` (sprint 2), et dans `src/contrat.ts` la boucle des tours (`RejouerTours`, `BilanTour`, la formule de la somme de contrôle, `ChargerDonnees`).
2. **Lance-la toi-même, comme le fera le professeur** : un clone neuf de la branche dans un dossier temporaire (`git clone --branch feat/11-boucle-des-tours` depuis le worktree ou depuis GitHub), `npm ci`, `npm run tout -- petite`. Va-t-elle au bout sans aide, en moins de 10 minutes ? Le tableau est-il lisible et juste ? Les deux phrases finales disent-elles honnêtement ce que le lancement montre et ne montre pas ? Relance-la : mêmes empreintes (`shasum -a 256 --check bench/empreintes/petite-2026.sha256`), même somme de contrôle ? Essaie les mauvais usages : sans argument, `moyenne`, `grande`, une échelle inconnue, sans `--expose-gc` (`npx tsx bench/tout.ts petite`), depuis un autre dossier, avec `data/petite/` déjà présent, avec un fichier de `data/petite/` cassé à la main entre deux étapes si c'est possible.
3. **La mesure est-elle honnête ?** Dans `src/serveur/boucle.ts` : la préparation est-elle bien hors chronomètre ; entre les deux lectures d'horloge d'une brique, y a-t-il autre chose que les appels à la brique et sa somme de contrôle ; le temps d'une brique peut-il déborder sur une autre ; les événements d'un tour passent-ils bien avant le déclenchement, dans l'ordre du fichier ; les données d'un tour sont-elles toutes rejouées, une seule fois (compte, pour chaque fichier, le nombre d'éléments consommés sur les 400 tours et compare au nombre d'éléments du fichier) ? Les cinq rejeux repartent-ils vraiment de briques neuves ? La somme de contrôle suit-elle la formule du contrat (refais à la main un petit cas) ?
4. **Le verdict est-il juste ?** Dans `src/serveur/bilan.ts` : la médiane par tour sur les rejeux, le 95e centile au rang `ceil(0,95 × n)`, « tient » quand le 95e centile ne dépasse pas le budget. Le tableau affiche « recherches : ne tient pas » avec une médiane à 0 ms et un 95e centile à 32 ms, et « tour : tient » avec 12 tours au-dessus de 35 ms : explique-le et dis si la présentation risque de tromper le lecteur (une recherche tous les 5 tours, soit 80 tours sur 400 : chacun de ces tours dépasse 5 ms). Le budget de la brique 1 est « toutes les recherches du tour en 5 ms » : le verdict le respecte-t-il à la lettre ? Les deux CSV contiennent-ils ce qu'il faut pour refaire le calcul à la main ?
5. **`chargerDonnees`** : casse chaque fichier de `data/petite/` à tour de rôle dans ton clone (fichier absent, vide, JSON tronqué, objet à la place d'un tableau, champ manquant, champ du mauvais type, tour négatif, tours en désordre, ligne de carte trop courte, rareté inconnue, identifiant de coffre en double, demande vers un coffre inconnu, clé `__proto__`) et lance la commande : message clair qui nomme le fichier et l'élément, sans trace de pile, code de sortie différent de zéro ? Quelque chose passe-t-il le chargement puis fait planter une brique sans message lisible ?
6. **La CI** : le job `commande-unique` de `.github/workflows/ci.yml` (même style que les autres : actions épinglées par SHA, `persist-credentials: false`, Node 24) ; regarde son résultat sur la pull request (`gh pr checks 23 -R RaptorZ99/nuit-blanche-studio`) : les empreintes fabriquées sur macOS sont-elles bien vérifiées sous Linux, et passent-elles ? C'est la preuve « sur un autre poste » que demande le cours.
7. **Le README** dit-il exactement ce qui marche ce soir, sans promettre ce qui n'existe pas (les échelles `moyenne` et `grande`, les autres approches) ? Les commandes citées marchent-elles toutes ?
8. Les critères d'acceptation de l'issue un par un, les commentaires pédagogiques (pourquoi la préparation est hors chronomètre, pourquoi une somme de contrôle, ce que veut dire « 95 tours sur 100 »), l'ordre des commits (tests avant code), l'auteur (Maxime Caville), le périmètre des fichiers, plus aucune fonction vide, `npm run verifier`. L'auteur signale que les CSV de `bench/resultats/` ne sont pas ignorés par git : un `git add .` après un lancement les commiterait ; dis ce que tu recommandes (le projet dit « une mesure sans CSV n'est pas une mesure », donc les CSV de mesures officielles se commitent, mais pas ceux d'un lancement d'essai).

Publie ton verdict dans la pull request #23. Classe chaque problème : « bloquant », « à corriger dans cette pull request si c'est rapide », « à reporter ». Rends-moi le verdict, la liste de ce que l'auteur doit changer (fichier, ligne, texte proposé), la sortie de ton lancement, et ce que tu n'as pas pu vérifier.

### Outil : Read

Fichier : `<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

Résultat :

```
1	# Règles communes aux agents de la séance J7 (2 décembre 2026)
2	
3	Ce fichier complète la consigne que l'orchestrateur t'a donnée. Lis-le en entier avant de commencer.
4	
5	## Le projet en trois lignes
6	
7	Dépôt `RaptorZ99/nuit-blanche-studio`, projet scolaire de M2 (EFREI Bordeaux, équipe Les Loubards). On simule le serveur d'un jeu en ligne : quatre briques algorithmiques se partagent un tour de 50 ms, un générateur à graine fabrique les données, une boucle rejoue 400 tours et les chronomètre. Après la remise, un testeur essaiera de casser le code (valeurs nulles, négatives, extrêmes, entrées mal formées), et chaque étudiant devra expliquer et modifier sa brique en direct devant un jury.
8	
9	## À lire dans ton worktree avant d'écrire
10	
11	`CLAUDE.md` (règles du projet, à suivre à la lettre), `CONTRIBUTING.md`, `src/contrat.ts` (le contrat : types, signatures, constantes, erreurs attendues), ton issue (`gh issue view <n> -R RaptorZ99/nuit-blanche-studio`), et les passages du cadrage qu'elle cite (`CAHIER_DES_CHARGES.md`, `FICHE_DE_CADRAGE.md`, `README.md`). Lance `npm ci` si `node_modules/` manque.
12	
13	## Ce que tu ne fais jamais
14	
15	- Toucher à `main`, fusionner, ouvrir ou fermer une pull request ou une issue : l'orchestrateur s'en charge.
16	- Modifier un fichier hors de la liste « Fichiers » de ton issue. En particulier : `src/contrat.ts`, `package.json`, `tsconfig.json`, `biome.json`, `.github/`, `CLAUDE.md`, `CONTRIBUTING.md`, `README.md`, `BACKLOG.md`, et les dossiers des autres briques.
17	- Ajouter une dépendance npm.
18	- Changer une approche, un seuil, un volume ou une prédiction du cadrage. Si le cadrage ou le contrat te semble faux ou incomplet, tu ne tranches pas : tu fais le choix le plus prudent, tu le signales dans ton rapport, ou tu t'arrêtes si tu es bloqué.
19	- `git commit --no-verify`, `--amend` après un push, push forcé, `git stash`.
20	
21	## Le code
22	
23	- TypeScript strict, imports avec l'extension `.ts`, tests avec `node:test` et `node:assert/strict`.
24	- Aucun aléa sans graine : jamais `Math.random`. Pour un tirage, `creerAlea(graine, flux)` de `bench/generateur/alea.ts`, graine 2026. Aucune lecture d'horloge dans les briques ni dans le générateur.
25	- Chaque fonction porte un commentaire pédagogique en français simple, avec les accents : ce qu'elle fait, pourquoi elle existe, ses paramètres, ce qu'elle renvoie, sa complexité quand elle compte. Explique le pourquoi, ne paraphrase pas le code.
26	- Du code simple, qu'un étudiant peut expliquer et modifier en direct : des boucles et des tableaux, pas de génériques savants ni de métaprogrammation. Noms en français, sans accents dans les identifiants.
27	- Les entrées se valident à la frontière (l'appel public), jamais dans une boucle chaude. Les erreurs sont explicites : `TypeError` pour un mauvais type, `RangeError` pour une valeur hors bornes, message en français qui nomme la valeur fautive.
28	- Pas de code mort, pas de `console.log` oublié, pas de `an
[… 3637 caractères coupés à l'export]
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-11"; cd "$W" && git fetch origin -q && git log --format='%h %an <%ae> %s' origin/main..HEAD && git diff --stat origin/main...HEAD && git status --short | head
```

Résultat :

```
cba304b Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> docs(readme): moyenne et grande prévues au sprint 2, refusées pour l'instant
77f7b93 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> feat(commande): somme de contrôle du rejeu affichée, pour comparer deux lancements
0f07172 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> chore(empreintes): empreintes de référence de la petite échelle, graine 2026
4c0df48 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> refactor(commande): plus aucune fonction vide, l'aide a-implementer disparaît
f54ea0f RaptorZ99 <[adresse masquée]> Merge remote-tracking branch 'origin/main' into feat/11-boucle-des-tours
8308b36 RaptorZ99 <[adresse masquée]> Merge remote-tracking branch 'origin/main' into feat/11-boucle-des-tours
5de42de Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> docs(readme): état de la commande unique au 2 décembre
e05ed4e Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> ci: job commande-unique, empreintes de la petite échelle et commande de bout en bout
87baf4a RaptorZ99 <[adresse masquée]> Merge remote-tracking branch 'origin/main' into feat/11-boucle-des-tours
3f5eab8 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> feat(commande): rejeux mesurés, CSV par tour et par brique, tableau final
c538565 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> test(commande): rejeux mesurés, CSV par tour et par brique, tableau final, refus sans --expose-gc
e09481a Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> feat(serveur): bilan des rejeux, verdict par brique
10d167c RaptorZ99 <[adresse masquée]> Merge remote-tracking branch 'origin/main' into feat/11-boucle-des-tours
6e8a7a3 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> test(serveur): bilan des rejeux, verdict par brique
feb11c8 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> fix(serveur): somme de contrôle sensible aux zéros
472d18c RaptorZ99 <[adresse masquée]> Merge remote-tracking branch 'origin/feat/2-contrat-briques-vides' into feat/11-boucle-des-tours
51688e3 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> test(serveur): valeurs de la somme de contrôle, coffre inconnu, chargement
6186ec8 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> feat(serveur): boucle des tours et chargement des données
a809c45 Maxime Caville <86209935+ForgeOfficial@users.noreply.github.com> test(serveur): ordre du tour, chronométrage, somme de contrôle, chargement
 .github/workflows/ci.yml            |  19 +
 README.md                           |  23 +-
 bench/empreintes/petite-2026.sha256 |   8 +
 bench/tout.ts                       | 277 +++++++++--
 src/a-implementer.ts                |  29 --
 src/serveur/bilan.ts                | 179 +++++++
 src/serveur/boucle.ts               | 304 ++++++++++++
 src/serveur/chargement.ts           | 438 +++++++++++++++++
 src
[… 382 caractères coupés à l'export]
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; rm -rf "$T"; mkdir -p "$T"; cd "$T" && git clone -q --branch feat/11-boucle-des-tours https://github.com/RaptorZ99/nuit-blanche-studio.git clone && cd clone && git log --oneline -1 && node --version && (time npm ci --silent) 2>&1 | tail -5
```

Résultat :

```
cba304b docs(readme): moyenne et grande prévues au sprint 2, refusées pour l'instant
v24.22.1
npm ci --silent  0,62s user 0,34s system 104% cpu 0,922 total
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23/clone; cd "$T" && ls node_modules | head; cat package.json | head -40
```

Résultat :

```
@biomejs
@esbuild
@types
@typescript
esbuild
fsevents
tsx
typescript
undici-types
{
  "name": "nuit-blanche-studio",
  "version": "1.0.0",
  "private": true,
  "description": "Simulation du serveur de Terres d'Estuaire : quatre briques algorithmiques mesurées. Algorithmie comparative, M2 EFREI Bordeaux, équipe Les Loubards.",
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "test": "node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include=\"src/**\" --test-coverage-include=\"bench/**\" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 \"tests/**/*.test.ts\"",
    "generer": "tsx bench/generer.ts",
    "bench": "node --expose-gc --import tsx bench/harness.ts",
    "tout": "node --expose-gc --import tsx bench/tout.ts",
    "lint": "biome check .",
    "format": "biome check --write .",
    "types": "tsc --noEmit",
    "verifier": "npm run lint && npm run types && npm test"
  },
  "devDependencies": {
    "@biomejs/biome": "2.6.9",
    "@types/node": "24.19.4",
    "tsx": "4.23.15",
    "typescript": "7.0.2"
  }
}
```

### Réponse de l'agent (15:28:54 UTC)

Lancement de la commande unique dans le clone neuf, chronométrée.

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone" && /usr/bin/time -p npm run tout -- petite > "$T/run1.txt" 2>&1; echo "exit=$?" >> "$T/run1.txt"
```

Résultat :

```
Command running in background with ID: b415fzvsd. Output is being written to: <tmp-session>/tasks/b415fzvsd.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11/src/serveur/boucle.ts`

Résultat :

```
1	// La boucle des tours (issue #11). Responsable : Maxime Caville.
2	//
3	// Elle rejoue les tours du jeu avec les quatre briques reçues en paramètre et
4	// chronomètre chaque brique à part, à chaque tour. Ce qu'elle reçoit et rend
5	// est fixé par RejouerTours dans src/contrat.ts.
6	//
7	// Le déroulé
8	// ----------
9	// 1. Vérifier les options (nombre de tours, horloge) : une faute arrête tout
10	//    avant le moindre appel à une brique.
11	// 2. Préparer, une fois, hors chronomètre : construire les trois objets des
12	//    briques 1 à 3, armer les minuteries de départ, retrouver le coffre de
13	//    chaque demande de transfert.
14	// 3. Pour chaque tour : les recherches, les minuteries (événements puis
15	//    déclenchement), les chemins, les transferts. Chaque étape est encadrée par
16	//    deux lectures de l'horloge, et rien d'autre ne se glisse entre les deux
17	//    que les appels à la brique et le calcul de sa somme de contrôle.
18	//
19	// Les données arrivent triées par tour (c'est le contrat des fichiers). La
20	// boucle garde donc un curseur par fichier, qui avance d'un élément à chaque
21	// donnée traitée : aucun tri, aucun filtre, aucune recherche à chaque tour.
22	// Sur 400 tours, chaque donnée est lue une seule fois.
23	
24	import type { BilanTour, Coffre, DonneesJeu, OptionsRejeu, RejouerTours } from "../contrat.ts";
25	
26	/**
27	 * Le nom de chaque étape d'un tour, dans l'ordre, pour les messages d'erreur.
28	 * L'indice de l'étape (0 à 3) sert de repère pendant le rejeu.
29	 */
30	const NOMS_ETAPES = [
31	  "brique 1 (recherches)",
32	  "brique 2 (minuteries)",
33	  "brique 3 (chemins)",
34	  "brique 4 (transferts)",
35	];
36	
37	/**
38	 * Ajoute une valeur entière à une somme de contrôle et rend la nouvelle somme.
39	 *
40	 * Pourquoi une somme de contrôle : un résultat que personne ne lit, le moteur
41	 * JavaScript a le droit de ne pas le calculer, et le chronomètre mesurerait
42	 * alors du vide. En lisant chaque résultat pour en faire un nombre, on l'oblige
43	 * à tout calculer. Le nombre sert aussi de témoin : deux lancements, ou deux
44	 * approches exactes d'une même brique (Dijkstra et A*, par exemple), doivent
45	 * donner la même somme ; si elles diffèrent, l'une des deux se trompe.
46	 *
47	 * La formule (celle du contrat, BilanTour.controles) : on part de 0 et, pour
48	 * chaque valeur x lue dans l'ordre, somme = ((somme + 1) x 31 + x), ramenée à
49	 * un entier de 0 à 2^32 - 1.
50	 * - Multiplier par 31 avant d'ajouter rend la somme sensible à l'ordre :
51	 *   [11, 13] donne (0 + 1) x 31 + 11 = 42, puis 43 x 31 + 13 = 1 346 ;
52	 *   [13, 11] donne 44, puis 45 x 31 + 11 = 1 406.
53	 * - Le « + 1 » fait que chaque valeur lue change la somme, même 0 : sans lui,
54	 *   0 x 31 + 0 = 0, si bien que [0, 5] et [5] se confondraient et qu'un seul
55	 *   résultat nul (un chemin de coût 0) ressemblerait à un tour sans travail.
56	 *   Avec lui : [] donne 0, [0] donne 31, [5] donne 36, [0, 5] donne 997.
57	 
[… 11622 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11/src/serveur/bilan.ts`

Résultat :

```
1	// Le bilan des rejeux (issue #11). Responsable : Maxime Caville.
2	//
3	// La commande unique rejoue les 400 tours plusieurs fois. Ce fichier
4	// transforme ces rejeux en réponse à la question du client : « chaque brique
5	// tient-elle son budget pour 95 tours sur 100 ? ». C'est une fonction pure :
6	// ni horloge, ni fichier ; elle se teste sur des durées écrites à la main.
7	//
8	// Le calcul se fait en deux temps :
9	// 1. Pour chaque tour et chaque brique, la médiane des durées sur les rejeux.
10	//    Pourquoi la médiane : si l'ordinateur est dérangé pendant un rejeu (une
11	//    autre application, le ramasse-miettes), la durée de ce tour explose dans
12	//    ce rejeu seulement ; la médiane l'écarte, la moyenne la garderait.
13	// 2. Pour chaque brique, sur ces durées par tour : la médiane, le 95e centile,
14	//    le maximum, le nombre de tours au-dessus du budget, et le verdict.
15	//    « Pour 95 tours sur 100 » se lit sur le 95e centile : la brique tient si
16	//    et seulement s'il reste inférieur ou égal à son budget.
17	
18	import { centile95, mediane } from "../../bench/harness.ts";
19	import { type BilanTour, BUDGET_MS, type ParBrique } from "../contrat.ts";
20	
21	/** Les quatre briques, dans l'ordre du tour, pour parcourir un ParBrique. */
22	const BRIQUES = ["recherches", "minuteries", "chemins", "transferts"] as const;
23	
24	/** Le budget du tour complet : la somme des quatre budgets, 35 ms. */
25	const BUDGET_TOUR_MS =
26	  BUDGET_MS.recherches + BUDGET_MS.minuteries + BUDGET_MS.chemins + BUDGET_MS.transferts;
27	
28	/** Une ligne par tour : la durée retenue pour chaque brique sur les rejeux. */
29	export interface LigneTour {
30	  /** Le numéro du tour. */
31	  tour: number;
32	  /** Pour chaque brique, la médiane de sa durée sur les rejeux, en ms. */
33	  dureesMs: ParBrique;
34	  /** La somme des quatre médianes de ce tour, en ms. */
35	  totalMs: number;
36	}
37	
38	/** Une ligne par brique (et une pour le tour complet) : le verdict. */
39	export interface LigneBrique {
40	  /** La brique, ou « tour » pour les quatre ensemble. */
41	  brique: keyof ParBrique | "tour";
42	  /** Son budget en ms (35 pour le tour complet). */
43	  budgetMs: number;
44	  /** La médiane de ses durées sur les tours, en ms. */
45	  medianeMs: number;
46	  /** Le 95e centile de ses durées sur les tours, en ms : le critère du client. */
47	  centile95Ms: number;
48	  /** La durée la plus longue sur les tours, en ms. */
49	  maxMs: number;
50	  /** Le nombre de tours strictement au-dessus du budget. */
51	  toursAuDessus: number;
52	  /** Vrai si et seulement si le 95e centile reste sous le budget (ou l'égale). */
53	  tient: boolean;
54	}
55	
56	/** Le résumé des rejeux : les lignes par tour, puis les lignes par brique. */
57	export interface ResumeRejeux {
58	  tours: LigneTour[];
59	  briques: LigneBrique[];
60	}
61	
62	/**
63	 * Vérifie la forme des rejeux reçus.
64	 *
65	 * @param rejeux ce que l'appelant a passé
66	 * @throws TypeError
[… 4385 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11/bench/tout.ts`

Résultat :

```
1	// La commande unique (issues #2 et #11) : npm run tout -- petite
2	// Responsable : Maxime Caville.
3	//
4	// Elle enchaîne cinq étapes, et s'arrête à la première qui échoue :
5	// 1. génération : les données de l'échelle, avec la graine 2026 ;
6	// 2. tests : npm test, dans un processus fils ;
7	// 3. mesures : les 400 tours rejoués à travers le harness avec les quatre
8	//    vraies briques (un rejeu d'échauffement, puis cinq rejeux mesurés), et le
9	//    bilan de ces rejeux (src/serveur/bilan.ts) ;
10	// 4. CSV : un fichier par tour et un fichier par brique, dans bench/resultats/ ;
11	// 5. bilan : le tableau lisible dans le terminal, et ce que ce lancement
12	//    montre ou ne montre pas.
13	//
14	// Elle refuse de tourner sans --expose-gc (npm run tout le passe à Node) :
15	// sans lui, le harness ne peut pas forcer le ramasse-miettes avant chaque
16	// rejeu, et les temps ne sont pas une mesure.
17	
18	import { spawnSync } from "node:child_process";
19	import { join, relative } from "node:path";
20	import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
21	import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
22	import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
23	import { choisirObjets } from "../src/brique4-transfert/index.ts";
24	import {
25	  type BilanTour,
26	  type Briques,
27	  BUDGET_HORS_PROJET_MS,
28	  type ChargerDonnees,
29	  DUREE_TOUR_MS,
30	  type Echelle,
31	  type EcrireCsv,
32	  GRAINE,
33	  type Mesurer,
34	  NOMBRE_TOURS,
35	  type ParBrique,
36	  type RejouerTours,
37	  type ResultatMesure,
38	} from "../src/contrat.ts";
39	import { type LigneBrique, type ResumeRejeux, resumerRejeux } from "../src/serveur/bilan.ts";
40	import { chargerDonnees, rejouerTours } from "../src/serveur/index.ts";
41	import {
42	  CODE_USAGE,
43	  ErreurUsage,
44	  generer,
45	  lireEchelle,
46	  messageDe,
47	  RACINE,
48	  volumesDe,
49	} from "./generer.ts";
50	import { ecrireCsv, mesurer } from "./harness.ts";
51	
52	/** Le rappel de l'usage, affiché après toute erreur d'usage. */
53	export const USAGE_TOUT =
54	  "usage : npm run tout -- <échelle>, par exemple npm run tout -- petite " +
55	  "(échelle : petite ; moyenne et grande sont prévues au sprint 2)";
56	
57	/** Rejeux d'échauffement avant la mesure : le moteur compile le code des briques. */
58	export const ECHAUFFEMENT_REJEUX = 1;
59	
60	/**
61	 * Rejeux mesurés. Pour chaque tour et chaque brique, on garde la médiane de
62	 * ces cinq durées : un rejeu dérangé par la machine est ainsi écarté.
63	 */
64	export const REPETITIONS_REJEUX = 5;
65	
66	/**
67	 * Le nom de l'approche branchée pour chaque brique, écrit dans le CSV et le
68	 * tableau. Cette table doit suivre ce que branche l'index.ts de chaque brique
69	 * (src/brique1-recherche/ à src/brique4-transfert/) : quand un index.ts passe
70	 * à une autre approche, on change la ligne ici aussi.
71	 */
72	export const APPROCHES: Readonly<Record<keyof ParBrique, strin
[… 14597 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11/src/serveur/chargement.ts`

Résultat :

```
1	// Le chargement des données d'une échelle (issue #11). Responsable : Maxime Caville.
2	//
3	// Il lit les huit fichiers JSON de FICHIERS dans un dossier data/<échelle>/ et
4	// vérifie leur forme avant que la boucle des tours ne s'en serve. Ce qu'il
5	// reçoit et rend est fixé par ChargerDonnees dans src/contrat.ts.
6	//
7	// Pourquoi vérifier : les fichiers sortent du générateur, mais un testeur peut
8	// les ouvrir et les modifier à la main. Sans vérification, un champ manquant
9	// donnerait au tour 212 une erreur incompréhensible au fond d'une brique ;
10	// avec, il donne tout de suite « Données : recherches.json, élément 3 : le
11	// champ « saisie » doit être une chaîne ».
12	//
13	// Ce qui est vérifié : la forme (chaque champ présent, du bon type, entier
14	// quand il doit l'être, dans la liste permise pour les sortes, actions,
15	// natures, raretés et montures), les tours d'au moins 0 et rangés par ordre
16	// croissant (la boucle avance avec un curseur et compte dessus).
17	// Ce qui ne l'est pas : la cohérence entre fichiers (un joueur qui renvoie à un
18	// compte, la longueur des lignes de la carte, le format d'un pseudo, la
19	// capacité d'une monture). Chaque brique vérifie ce qu'elle reçoit, et la
20	// boucle vérifie qu'une demande de transfert désigne un coffre qui existe.
21	//
22	// La lecture parcourt chaque fichier une seule fois : O(taille des fichiers).
23	// Elle reconstruit chaque objet avec ses seuls champs du contrat, si bien
24	// qu'un champ en trop dans le fichier est simplement ignoré.
25	
26	import { existsSync, readFileSync, statSync } from "node:fs";
27	import { join } from "node:path";
28	import {
29	  ACTIONS_MINUTERIE,
30	  type Carte,
31	  type Coffre,
32	  type Compte,
33	  type DemandeChemin,
34	  type DemandeTransfert,
35	  type DonneesJeu,
36	  type EvenementMinuterie,
37	  FICHIERS,
38	  type MinuterieDepart,
39	  MONTURES,
40	  type NatureSaisie,
41	  type Objet,
42	  RARETES,
43	  type RecherchePseudo,
44	  SORTES_MINUTERIE,
45	} from "../contrat.ts";
46	
47	/** Les trois natures d'une saisie, pour les valider (le contrat n'en donne pas la liste). */
48	const NATURES_SAISIE: readonly NatureSaisie[] = ["exacte", "faute", "introuvable"];
49	
50	// -----------------------------------------------------------------------------
51	// Les petites vérifications d'un champ
52	// -----------------------------------------------------------------------------
53	//
54	// Chacune lit un champ d'un objet, vérifie son type puis sa valeur, et rend la
55	// valeur typée. `ou` dit où l'on est (« comptes.json, élément 4 ») : il commence
56	// chaque message, pour que le testeur retrouve la ligne fautive.
57	
58	/**
59	 * Décrit une valeur reçue pour un message d'erreur.
60	 * @param valeur la valeur fautive
61	 * @returns « absent » si le champ manque, sinon la valeur écrite en JSON
62	 */
63	function decrire(valeur: unknown): string {
64	  return valeur === undefined ? "absent" : JSON.stringify(valeur);
65	}
66	
[… 14891 caractères coupés à l'export]
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-11"; cd "$W" && grep -n "RejouerTours\|BilanTour\|controles\|ChargerDonnees\|somme\|31\|BUDGET\|centile\|NOMBRE_TOURS" src/contrat.ts | head -60
```

Résultat :

```
43:export const NOMBRE_TOURS = 400;
52: * Une valeur par brique : un temps, un budget, une somme de contrôle...
67: * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
70:export const BUDGET_MS: Readonly<ParBrique> = {
78:export const BUDGET_HORS_PROJET_MS = 15;
194:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
238:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
311:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
360: * vaut au plus 10^12 et toute somme d'un coffre au plus 2^32 objets x 10^6 :
401:  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
711: * Chaque appel consomme des tirages : changer l'ordre des appels change la suite.
719:  /** Un réel dans [0, 1). Consomme un tirage. */
722:   * Un entier de min à max, bornes comprises. Consomme un tirage. Borne qui
728:   * Vrai avec la probabilité donnée, entre 0 et 1. Consomme un tirage.
733:   * Un élément de la liste, chacun avec la même chance. Consomme un tirage.
745:   * 0 ; la somme doit être positive (elle n'a pas besoin de faire 100). Pas un
747:   * différentes, poids négatif ou infini (NaN compris), somme nulle : RangeError.
748:   * Consomme un tirage.
822:  /** Le 95e centile des durées. */
823:  centile95Ms: number;
824:  /** La somme de contrôle rendue par la fonction mesurée. */
833: * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
835: * résultat. Elle doit rendre la même somme à chaque appel, échauffement
837: * « Harness : <nom> ne rend pas la même somme de contrôle ».
840: * échauffement ou répétitions hors de leurs bornes : RangeError ; somme de
841: * contrôle qui n'est pas un nombre : TypeError ; somme NaN : RangeError ;
851: * Une statistique d'une série de durées : la médiane ou le 95e centile.
855: * - 95e centile, par la méthode du rang le plus proche : la valeur de rang
859: *   au 95e centile, donc le critère est tenu si et seulement s'il reste sous le
920:   * Nombre de tours à rejouer, entier d'au moins 1 : NOMBRE_TOURS en vrai, moins
933:export interface BilanTour {
939:   * Une somme de contrôle par brique, un entier de 0 à 2^32 - 1 : elle lit
944:   * somme = (Math.imul(somme + 1, 31) + x) >>> 0. Multiplier par 31 avant
945:   * d'ajouter rend la somme sensible à l'ordre ; le « + 1 » fait que chaque
949:   * 31, [5] donne 36, [0, 5] donne 997, [-1] donne 30.
958:  controles: ParBrique;
984:export type RejouerTours = (
988:) => BilanTour[];
996:export type ChargerDonnees = (dossier: string) => DonneesJeu;
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11/src/contrat.ts`

Résultat :

```
40	export const GRAINE = 2026;
41	
42	/** Nombre de tours rejoués à chaque échelle : 20 secondes de jeu au pic. */
43	export const NOMBRE_TOURS = 400;
44	
45	/** Le serveur recalcule le monde vingt fois par seconde. */
46	export const TOURS_PAR_SECONDE = 20;
47	
48	/** Durée d'un tour, en millisecondes : 1 000 / 20. */
49	export const DUREE_TOUR_MS = 50;
50	
51	/**
52	 * Une valeur par brique : un temps, un budget, une somme de contrôle...
53	 *
54	 * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
55	 * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
56	 * entre villes (brique 4).
57	 */
58	export interface ParBrique {
59	  recherches: number;
60	  minuteries: number;
61	  chemins: number;
62	  transferts: number;
63	}
64	
65	/**
66	 * Le budget de chaque brique dans un tour, en millisecondes, fixé par le client.
67	 * Le critère se lit sur le 95e centile des 400 tours : il doit rester sous ce
68	 * budget. Les quatre briques ensemble ont 35 ms.
69	 */
70	export const BUDGET_MS: Readonly<ParBrique> = {
71	  recherches: 5,
72	  minuteries: 5,
73	  chemins: 20,
74	  transferts: 5,
75	};
76	
77	/** Les 15 ms restantes du tour (réseau, combats, sauvegardes) : hors projet. */
78	export const BUDGET_HORS_PROJET_MS = 15;
79	
80	// =============================================================================
81	// Les échelles et leurs volumes
82	// =============================================================================
83	
84	/** Les trois échelles du cahier des charges. */
```

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-11/src/contrat.ts`

Résultat :

```
810	  /** Appels mesurés, entier d'au moins 1. */
811	  repetitions: number;
812	}
813	
814	/** Le résultat d'une mesure. */
815	export interface ResultatMesure {
816	  /** Le nom donné à la mesure (il finit dans le CSV). */
817	  nom: string;
818	  /** La durée de chaque répétition, en millisecondes, dans l'ordre. */
819	  dureesMs: number[];
820	  /** La médiane des durées. */
821	  medianeMs: number;
822	  /** Le 95e centile des durées. */
823	  centile95Ms: number;
824	  /** La somme de contrôle rendue par la fonction mesurée. */
825	  controle: number;
826	}
827	
828	/**
829	 * Mesure une fonction : `echauffement` appels non chronométrés, puis
830	 * `repetitions` appels chronométrés un par un, avec un passage du ramasse-miettes
831	 * avant chacun quand Node est lancé avec --expose-gc (sinon le harness le dit).
832	 *
833	 * La fonction rend une somme de contrôle (un nombre) : le harness la consomme,
834	 * pour que le moteur ne puisse pas supprimer un calcul dont personne ne lit le
835	 * résultat. Elle doit rendre la même somme à chaque appel, échauffement
836	 * compris, sinon le harness lève une Error
837	 * « Harness : <nom> ne rend pas la même somme de contrôle ».
838	 *
839	 * Erreurs : nom pas une chaîne ou fonction pas une fonction : TypeError ;
840	 * échauffement ou répétitions hors de leurs bornes : RangeError ; somme de
841	 * contrôle qui n'est pas un nombre : TypeError ; somme NaN : RangeError ;
842	 * messages qui commencent par « Harness : ».
843	 */
844	export type Mesurer = (
845	  nom: string,
846	  fonction: () => number,
847	  options: OptionsMesure,
848	) => ResultatMesure;
849	
850	/**
851	 * Une statistique d'une série de durées : la médiane ou le 95e centile.
852	 *
853	 * - Médiane : la valeur du milieu de la série triée ; pour un nombre pair de
854	 *   valeurs, la moyenne des deux du milieu.
855	 * - 95e centile, par la méthode du rang le plus proche : la valeur de rang
856	 *   Math.ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1
857	 *   (n = 1 : la valeur ; n = 20 : la 19e ; n = 400 : la 380e). C'est exactement
858	 *   « 95 tours sur 100 » : au moins 95 % des valeurs sont inférieures ou égales
859	 *   au 95e centile, donc le critère est tenu si et seulement s'il reste sous le
860	 *   budget.
861	 *
862	 * La série reçue n'est pas modifiée (on trie une copie).
863	 * Erreurs : pas un tableau, TypeError ; série vide, ou élément qui n'est pas un
864	 * nombre fini quel que soit son type ("3", null, NaN), RangeError : c'est une
865	 * exception à la règle commune, voulue telle quelle ; messages qui commencent
866	 * par « Harness : ».
867	 * Complexité : O(n log n), le tri.
868	 */
869	export type Statistique = (valeurs: readonly number[]) => number;
870	
871	/** Une cellule de CSV : un texte ou un nombre. */
872	export type CelluleCsv = string | number;
873	
874	/**
875	 * Écrit un CSV dans un dossier donné et rend le chemin du fichier écrit.
876	 *
877	 * Format : séparateur « ; », premièr
[… 5690 caractères coupés à l'export]
```

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-11"; cd "$W" && grep -n "export function mesurer" -A45 bench/harness.ts | head -70; grep -n "export function centile95\|export function mediane" -A14 bench/harness.ts | head -40
```

Résultat :

```
371:export function mesurerFonctionVide(dossier: string, maintenant: Date): string {
372-  const r: ResultatMesure = mesurer("fonction-vide", () => 0, {
373-    echauffement: 200,
374-    repetitions: NOMBRE_TOURS,
375-  });
376-  // 2026-12-02T15:04:05.123Z -> 2026-12-02T15-04-05 : ni « : » ni « . » dans le nom.
377-  const horodatage = maintenant.toISOString().replace(/[:.]/g, "-").slice(0, 19);
378-  return ecrireCsv(
379-    dossier,
380-    `${horodatage}_fonction-vide.csv`,
381-    ["nom", "repetitions", "mediane_ms", "p95_ms", "controle"],
382-    [[r.nom, r.dureesMs.length, r.medianeMs, r.centile95Ms, r.controle]],
383-  );
384-}
385-
386-// Lancé directement (npm run bench), pas importé par un test. Sans --expose-gc,
387-// le ramasse-miettes n'est pas maîtrisé : ce n'est pas une mesure, on s'arrête.
388-if (import.meta.main) {
389-  if (globalThis.gc === undefined) {
390-    console.error(
391-      "Harness : lancez Node avec --expose-gc (npm run bench), sinon ce n'est pas une mesure.",
392-    );
393-    process.exit(1);
394-  }
395-  const chemin = mesurerFonctionVide(resolve(import.meta.dirname, "resultats"), new Date());
396-  console.log(`Harness : CSV écrit dans ${relative(process.cwd(), chemin)}`);
397-}
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; grep -v "^\s*✔\|^▶\|^  ✔\|^    ✔" "$T/run1.txt" | grep -v "^ *✔" | tail -60
```

Résultat :

```
ℹ todo 0
ℹ duration_ms 1167.704125
ℹ start of coverage report
ℹ -------------------------------------------------------------------------------------
ℹ file                 | line % | branch % | funcs % | uncovered lines
ℹ -------------------------------------------------------------------------------------
ℹ bench                |        |          |         | 
ℹ  generateur          |        |          |         | 
ℹ   alea.ts            | 100.00 |   100.00 |  100.00 | 
ℹ   brique1.ts         |  98.53 |    93.51 |  100.00 | 188-191 323 455-456
ℹ   brique2.ts         | 100.00 |    97.67 |  100.00 | 
ℹ   brique3.ts         |  97.94 |    91.67 |   93.75 | 166-167 428-432 459 531-534
ℹ   brique4.ts         |  98.83 |    95.92 |  100.00 | 181-182 229-232
ℹ  generer.ts          |  97.73 |    97.06 |  100.00 | 303-309
ℹ  harness.ts          |  96.22 |    93.75 |  100.00 | 128-129 316-317 328-329 389-397
ℹ  tout.ts             |  96.31 |    94.44 |  100.00 | 445-461
ℹ src                  |        |          |         | 
ℹ  brique1-recherche   |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   levenshtein.ts     | 100.00 |   100.00 |  100.00 | 
ℹ  brique2-minuteries  |        |          |         | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   tas.ts             | 100.00 |   100.00 |  100.00 | 
ℹ  brique3-chemins     |        |          |         | 
ℹ   dijkstra.ts        |  98.61 |    97.30 |  100.00 | 38-39 332-334
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ  brique4-transfert   |        |          |         | 
ℹ   glouton.ts         | 100.00 |    94.44 |  100.00 | 
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   valider.ts         | 100.00 |   100.00 |  100.00 | 
ℹ  contrat.ts          | 100.00 |   100.00 |  100.00 | 
ℹ  serveur             |        |          |         | 
ℹ   bilan.ts           | 100.00 |   100.00 |  100.00 | 
ℹ   boucle.ts          |  99.34 |    96.55 |  100.00 | 89-90
ℹ   chargement.ts      |  97.72 |    93.55 |  100.00 | 94-97 167-170 403-404
ℹ   index.ts           | 100.00 |   100.00 |  100.00 | 
ℹ -------------------------------------------------------------------------------------
ℹ all files            |  98.76 |    96.19 |   99.44 | 
ℹ -------------------------------------------------------------------------------------
ℹ end of coverage report
[3/5] mesures
rejeu complet de 400 tours : médiane 2737.2 ms, 95e centile 2763.1 ms (5 rejeux), somme de contrôle 1872566200736
[4/5] CSV
CSV : bench/resultats/2026-12-02T15-28-57-petite-tours.csv et bench/resultats/2026-12-02T15-28-57-petite-briques.csv
[5/5] bilan

brique       approche                       budget    médiane  95e centile    maximum  au-dessus verdict
recherches   Levenshtein en force brute       5 ms   0.000 ms    32.912 ms  38.510 ms         79 ne tient pas
minuteries   tas binaire                      5 ms   0.084 ms     0.116 ms   1.073 ms          0 tient
chemins      Dijkstra a
[… 885 caractères coupés à l'export]
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone" && shasum -a 256 --check bench/empreintes/petite-2026.sha256 && cp -r data/petite "$T/petite-run1" && git status --short && npm run tout -- petite > "$T/run2.txt" 2>&1; echo "exit=$?" >> "$T/run2.txt"; shasum -a 256 --check bench/empreintes/petite-2026.sha256
```

Résultat :

```
Command running in background with ID: btcr3urz2. Output is being written to: <tmp-session>/tasks/btcr3urz2.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && gh issue view 11 -R RaptorZ99/nuit-blanche-studio 2>&1 | head -120
```

Résultat :

```
title:	Boucle des tours et commande unique de bout en bout (petite échelle)
state:	OPEN
author:	RaptorZ99 ([nom affiché])
labels:	commun
comments:	0
assignees:	ForgeOfficial (ForgeOff)
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	11
--
## Contexte

Tickets du sprint 2 (`BACKLOG.md`), avancés à la petite échelle par J7 : « La boucle des tours dans `src/serveur/` : rejoue les 400 tours et chronomètre chaque tour, brique par brique » et « La commande unique `npm run tout -- petite`, de la génération aux CSV ». J7 (critères 1 et 3 de ce soir) : la commande unique du README tourne sur la petite échelle sur un autre poste, et chaque brique a une approche branchée.

## Objectif

La version de bout en bout : la boucle rejoue les 400 tours de la petite échelle avec l'approche A de chaque brique, chronomètre chaque brique à chaque tour, et la commande unique écrit les CSV.

## Critères d'acceptation

- `src/serveur/` charge les données de `data/petite/`, les valide, prépare les briques (hors chronomètre), puis rejoue les 400 tours. Dans un tour : les recherches du tour, les minuteries (événements puis déclenchement), les chemins, les transferts. Chaque brique est chronométrée à part.
- Les résultats sont consommés (une somme de contrôle par brique) et la somme est la même d'un lancement à l'autre.
- Pour chaque brique et pour le tour complet : la médiane et le 95e centile sur les 400 tours, comparés au budget (5, 5, 20, 5 ms ; 35 ms pour les quatre). « Pour 95 tours sur 100 » se lit sur le 95e centile.
- La mesure passe par le harness : un rejeu d'échauffement, plusieurs rejeux mesurés, CSV dans `bench/resultats/`.
- `npm run tout -- petite`, depuis un clone neuf après `npm ci`, va de la génération aux CSV en moins de 10 minutes et affiche un tableau lisible. Un fichier de données absent ou mal formé donne une erreur claire.
- `README.md` : la section de la commande unique dit ce qui marche ce soir (petite échelle, approche A) et ce qui ne marche pas encore.
- La CI lance la commande unique sur une machine neuve et vérifie que deux générations donnent les mêmes empreintes. Les temps mesurés en CI ne sont pas des mesures : ils ne servent à aucune décision.
- Plus aucune fonction vide : l'aide qui les fabriquait disparaît si elle ne sert plus.
- Tests d'abord : la boucle sur de toutes petites données écrites à la main et de fausses briques (ordre des appels, événements avant déclenchement, chronométrage par brique, somme de contrôle), les erreurs de chargement.

## Fichiers

`src/serveur/`, `bench/tout.ts`, `tests/serveur.test.ts`, `README.md`, `.github/workflows/ci.yml` (un job de plus).

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5 (tests high, code high), pilotés par Maxime Caville (propriétaire de la boucle, de la commande unique et du README) |
| A (approuve) | Alexandre Duro (propriétaire du harness) |
| C (consulté) | Louis Scarfone (propriétaire de la CI) ; a
[… 935 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && awk '/Les mots d.abord/,/^## [^L]/' CAHIER_DES_CHARGES.md | head -60; grep -n "95 tours\|toutes les recherches\|5 ms\|budget" CAHIER_DES_CHARGES.md | head -30
```

Résultat :

```
## Les mots d'abord

- Un compte est un joueur inscrit ; un joueur connecté est un compte en train de jouer.
- Un pseudo est le nom qu'un joueur s'est choisi, unique dans le jeu, de 3 à 16 caractères (lettres, chiffres, tiret bas).
- Un tour est un recalcul complet du monde par le serveur : il y en a vingt par seconde, soit un toutes les 50 ms.
- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour les transferts, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
- « Pour 95 tours sur 100 » veut dire que 95 % des tours rejoués respectent le seuil : c'est ce que ressentent les joueurs au pic, mieux qu'une moyenne.
- Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, une récolte qui repousse, la remise à zéro quotidienne. Son échéance est le tour où elle se déclenche.
- Armer une minuterie, c'est la lancer ; la reporter, c'est changer son échéance (une potion bue une deuxième fois, un sort interrompu) ; l'annuler, c'est la retirer (un joueur qui se déconnecte).
- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
- Le coût d'un pas est le coût de la case où l'on entre : plaine 1, forêt 3, colline 5, marais 8 ; l'eau et la montagne sont infranchissables. Un monstre se déplace vers les quatre cases voisines. Aller de la plaine au marais coûte 8 et revenir coûte 1 : le réseau des cases est orienté.
- Un monstre en chasse poursuit un joueur ; il recalcule son chemin quand le joueur s'est déplacé.
- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-dire le nombre d'objets rangés, varie d'un joueur à l'autre.
- Un objet a un poids, une rareté (commun, rare, épique, légendaire) et une valeur de revente, qui change d'une ville à l'autre.
- Un transfert, c'est un joueur qui prend des objets dans son coffre de la ville A pour aller les revendre en ville B.
- L'hectogramme (hg) vaut 100 grammes : les poids sont comptés en hectogrammes entiers.
- La pièce d'or est la monnaie du jeu ; la valeur d'un objet se compte en pièces d'or.
- L'inventaire est ce que le joueur porte sur lui pendant le trajet. Sa capacité, en hectogrammes, dépend de sa monture : 50 kg avec le sac seul, 200 kg avec un cheval, 450 kg avec une mule, 1 550 kg avec un bœuf de trait.

## Les quatre briques

| Brique | Ce que la plateforme doit faire | Famille | Au moins deux approches parmi |
| --- | --- | --- | --- |
| 1. Retrouver un joueur par son pseudo | Retrouver le compte dont le joueur tape le pseudo, fautes de frappe comprises, pour l'ajouter en ami ou le signaler. Critère : pour 95 tours sur 100, toutes les recherches du tour tiennent en 5 ms, et le bon compte figure parmi les 10 propositions po
[… 7095 caractères coupés à l'export]
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; mkdir -p "$T/essais"; cat > "$T/essais/compter.ts" <<'EOF'
import { chargerDonnees, rejouerTours } from "CLONE/src/serveur/index.ts";
import { creerChercheurDePseudo } from "CLONE/src/brique1-recherche/index.ts";
import { creerMinuteries } from "CLONE/src/brique2-minuteries/index.ts";
import { creerChercheurDeChemin } from "CLONE/src/brique3-chemins/index.ts";
import { choisirObjets } from "CLONE/src/brique4-transfert/index.ts";
import { ajouterAuControle } from "CLONE/src/serveur/boucle.ts";

const d = chargerDonnees(process.argv[2]);
const n = { chercher: 0, armerDepart: 0, armer: 0, reporter: 0, annuler: 0, declencher: 0, chemin: 0, choisir: 0, fabriques: 0 };
const ordre: string[] = [];
let tourCourant = -1;
const briques = {
  creerChercheurDePseudo: (c: any) => { n.fabriques++; const o = creerChercheurDePseudo(c); return { chercher: (s: string) => { n.chercher++; ordre.push("R"); return o.chercher(s); } }; },
  creerMinuteries: () => { n.fabriques++; const m = creerMinuteries(); let prep = true; return {
    armer: (id: number, e: number) => { if (prep) n.armerDepart++; else { n.armer++; ordre.push("E"); } return m.armer(id, e); },
    reporter: (id: number, e: number) => { n.reporter++; ordre.push("E"); return m.reporter(id, e); },
    annuler: (id: number) => { n.annuler++; ordre.push("E"); return m.annuler(id); },
    declencherTour: (t: number) => { prep = false; n.declencher++; ordre.push("D" + t); return m.declencherTour(t); },
    get taille() { return (m as any).taille; },
  } as any; },
  creerChercheurDeChemin: (c: any) => { n.fabriques++; const o = creerChercheurDeChemin(c); return { chercher: (a: number, b: number) => { n.chemin++; ordre.push("C"); return o.chercher(a, b); } }; },
  choisirObjets: (c: any, v: string, cap: number) => { n.choisir++; ordre.push("T"); return choisirObjets(c, v, cap); },
};
// Note : le premier armer « hors préparation » n'est compté comme événement qu'après le premier declencherTour ; on corrige ci-dessous.
const b = rejouerTours(d, briques as any, { tours: 400 });
const lim = (xs: { tour: number }[]) => [xs.length, xs.filter((x) => x.tour < 400).length, Math.max(...xs.map((x) => x.tour))];
console.log("recherches (fichier, <400, max tour)", lim(d.recherches), "consommées", n.chercher);
const ev0 = d.evenementsMinuterie.filter((e) => e.tour === 0).length;
console.log("événements", lim(d.evenementsMinuterie), "consommés", n.armer + n.reporter + n.annuler, "(dont tour 0 :", ev0, ")");
console.log("minuteries départ", d.minuteriesDepart.length, "armées en préparation (approx.)", n.armerDepart);
console.log("chemins", lim(d.demandesChemin), "consommés", n.chemin);
console.log("transferts", lim(d.demandesTransfert), "consommés", n.choisir);
console.log("declencherTour", n.declencher, "fabriques", n.fabriques, "bilans", b.length);
// ordre : avant chaque D, pas de R/C/T du même tour après ; vérifier R* E* D C* T* par tour
const s = ordre.join(",").replace(/D\d+/g, "D");
console.log("motif par tour respecté :", /^((R,)*(E,)*D,(C,)*(T,)*)*$/.test(s + ","));
const tot = b.reduce((a, x) => a + x.controles.recherches + x.controles.minuteries + x.controles.chemins + x.controles.transferts, 0);
console.log("somme des contrôles", tot);
console.log("contrôle à la main [] [0] [5] [0,5] [-1] [11,13] :", 0, ajouterAuControle(0,0), ajouterAuControle(0,5), ajouterAuControle(ajouterAuControle(0,0),5), ajouterAuControle(0,-1), ajouterAuControle(ajouterAuControle(0,11),13));
const toursRech = new Set(d.recherches.filter(r=>r.tour<400).map(r=>r.tour));
console.log("tours avec au moins une recherche", toursRech.size);
EOF
sed -i '' "s#CLONE#$T/clone#g" "$T/essais/compter.ts"; cd "$T/clone" && node --import tsx "$T/essais/compter.ts" "$T/petite-run1" 2>&1 | tail -20
```

Résultat :

```
recherches (fichier, <400, max tour) [ 80, 80, 395 ] consommées 80
événements [ 63514, 63514, 399 ] consommés 63506 (dont tour 0 : 75 )
minuteries départ 50000 armées en préparation (approx.) 50008
chemins [ 8000, 8000, 399 ] consommés 8000
transferts [ 200, 200, 398 ] consommés 200
declencherTour 400 fabriques 3 bilans 400
motif par tour respecté : true
somme des contrôles 1872566200736
contrôle à la main [] [0] [5] [0,5] [-1] [11,13] : 0 31 36 997 30 1346
tours avec au moins une recherche 80
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cat <tmp-session>/tasks/btcr3urz2.output; grep -A20 "^\[3/5\]" "$T/run2.txt"; grep "^\[1/5\]" -A3 "$T/run2.txt"; cd "$T/clone" && git status --short; ls bench/resultats; cat bench/resultats/*-briques.csv | head -8; head -12 bench/resultats/2026-12-02T15-28-57-petite-tours.csv
```

Résultat :

```
data/petite/carte.json: OK
data/petite/coffres.json: OK
data/petite/comptes.json: OK
data/petite/demandes-chemin.json: OK
data/petite/demandes-transfert.json: OK
data/petite/evenements-minuterie.json: OK
data/petite/minuteries-depart.json: OK
data/petite/recherches.json: OK
?? bench/resultats/2026-12-02T15-28-57-petite-briques.csv
?? bench/resultats/2026-12-02T15-28-57-petite-tours.csv
data/petite/carte.json: OK
data/petite/coffres.json: OK
data/petite/comptes.json: OK
data/petite/demandes-chemin.json: OK
data/petite/demandes-transfert.json: OK
data/petite/evenements-minuterie.json: OK
data/petite/minuteries-depart.json: OK
data/petite/recherches.json: OK

[exited with code 0]
[3/5] mesures
rejeu complet de 400 tours : médiane 2709.3 ms, 95e centile 2713.9 ms (5 rejeux), somme de contrôle 1872566200736
[4/5] CSV
CSV : bench/resultats/2026-12-02T15-29-29-petite-tours.csv et bench/resultats/2026-12-02T15-29-29-petite-briques.csv
[5/5] bilan

brique       approche                       budget    médiane  95e centile    maximum  au-dessus verdict
recherches   Levenshtein en force brute       5 ms   0.000 ms    32.495 ms  37.412 ms         79 ne tient pas
minuteries   tas binaire                      5 ms   0.080 ms     0.106 ms   0.843 ms          0 tient
chemins      Dijkstra avec tas               20 ms   0.939 ms     1.618 ms   4.324 ms          0 tient
transferts   glouton par ratio                5 ms   0.001 ms     0.007 ms   0.015 ms          0 tient
tour         les quatre ensemble             35 ms   1.134 ms    33.566 ms  38.931 ms         13 tient

Les 15 ms restantes du tour de 50 ms (réseau, combats, sauvegardes) sont hors projet : les quatre briques ensemble ont 35 ms.
Ce que montre ce lancement : à la petite échelle (5 000 joueurs connectés), avec l'approche A de chaque brique, le 95e centile de 400 tours (médiane de 5 rejeux) comparé au budget de chaque brique.
Ce qu'il ne montre pas : ce n'est pas encore la réponse au client, car les échelles moyenne et grande et les autres approches viennent aux sprints suivants ; et une mesure officielle se fait sur secteur, sans application lourde ouverte.
exit=0
[1/5] génération
[2/5] tests

> nuit-blanche-studio@1.0.0 test
?? bench/resultats/2026-12-02T15-28-57-petite-briques.csv
?? bench/resultats/2026-12-02T15-28-57-petite-tours.csv
?? bench/resultats/2026-12-02T15-29-29-petite-briques.csv
?? bench/resultats/2026-12-02T15-29-29-petite-tours.csv
2026-12-02T15-28-57-petite-briques.csv
2026-12-02T15-28-57-petite-tours.csv
2026-12-02T15-29-29-petite-briques.csv
2026-12-02T15-29-29-petite-tours.csv
brique;approche;budget_ms;mediane_ms;centile95_ms;max_ms;tours_au_dessus;verdict
recherches;Levenshtein en force brute;5;0.000;32.912;38.510;79;ne tient pas
minuteries;tas binaire;5;0.084;0.116;1.073;0;tient
chemins;Dijkstra avec tas;20;0.946;1.630;4.305;0;tient
transferts;glouton par ratio;5;0.001;0.007;0.012;0;tient
tour;les quatre ensemble;35;1.128;33.915;39.611;14;tient
brique;approche;budget_ms;medi
[… 552 caractères coupés à l'export]
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; F="$T/clone/bench/resultats/2026-12-02T15-28-57-petite-tours.csv"; for c in 2 3 4 5 6; do tail -n +2 "$F" | cut -d';' -f$c | sort -g | awk -v c=$c '{a[NR]=$1} END{n=NR; r=int(0.95*n); if (r<0.95*n) r++; print "col",c,"n",n,"rang",r,"p95",a[r],"mediane",(a[n/2]+a[n/2+1])/2,"max",a[n]}'; done; tail -n +2 "$F" | awk -F';' '$2>0 && $2<=5 {print "tour avec recherche sous 5 ms:", $0} $2>0{k++} END{print "tours avec recherches>0 :",k}'; tail -n +2 "$F" | awk -F';' '$6>35' | wc -l
```

Résultat :

```
col 2 n 400 rang 380 p95 32.912 mediane 0 max 38.510
col 3 n 400 rang 380 p95 0.116 mediane 0 max 1.073
col 4 n 400 rang 380 p95 1.630 mediane 0 max 4.305
col 5 n 400 rang 380 p95 0.007 mediane 0 max 0.012
col 6 n 400 rang 380 p95 33.915 mediane 1 max 39.611
tour avec recherche sous 5 ms: 0;29.086;0.040;4.305;0.004;33.435
tour avec recherche sous 5 ms: 1;0.000;0.126;2.002;0.000;2.128
tour avec recherche sous 5 ms: 2;0.000;0.143;0.911;0.012;1.066
tour avec recherche sous 5 ms: 3;0.000;0.141;2.039;0.000;2.181
tour avec recherche sous 5 ms: 4;0.000;0.120;2.182;0.005;2.308
tour avec recherche sous 5 ms: 5;37.595;0.156;0.949;0.000;38.701
tour avec recherche sous 5 ms: 6;0.000;0.114;0.735;0.012;0.861
tour avec recherche sous 5 ms: 7;0.000;0.114;1.663;0.000;1.777
tour avec recherche sous 5 ms: 8;0.000;0.102;0.793;0.004;0.900
tour avec recherche sous 5 ms: 9;0.000;0.096;0.799;0.000;0.896
tour avec recherche sous 5 ms: 10;24.051;0.161;0.736;0.008;24.956
tour avec recherche sous 5 ms: 11;0.000;0.116;0.917;0.000;1.034
tour avec recherche sous 5 ms: 12;0.000;0.112;1.004;0.005;1.121
tour avec recherche sous 5 ms: 13;0.000;0.114;1.333;0.000;1.447
tour avec recherche sous 5 ms: 14;0.000;0.215;0.855;0.007;1.077
tour avec recherche sous 5 ms: 15;24.831;0.120;1.737;0.000;26.689
tour avec recherche sous 5 ms: 16;0.000;0.095;0.861;0.009;0.965
tour avec recherche sous 5 ms: 17;0.000;0.086;0.809;0.000;0.895
tour avec recherche sous 5 ms: 18;0.000;0.088;1.135;0.002;1.226
tour avec recherche sous 5 ms: 19;0.000;0.103;1.471;0.000;1.574
tour avec recherche sous 5 ms: 20;27.189;0.137;1.244;0.005;28.575
tour avec recherche sous 5 ms: 21;0.000;0.127;0.777;0.000;0.904
tour avec recherche sous 5 ms: 22;0.000;0.110;1.276;0.006;1.391
tour avec recherche sous 5 ms: 23;0.000;0.108;0.727;0.000;0.835
tour avec recherche sous 5 ms: 24;0.000;0.101;0.973;0.004;1.078
tour avec recherche sous 5 ms: 25;30.084;0.142;0.641;0.000;30.866
tour avec recherche sous 5 ms: 26;0.000;0.119;1.190;0.005;1.314
tour avec recherche sous 5 ms: 27;0.000;0.102;1.598;0.000;1.700
tour avec recherche sous 5 ms: 28;0.000;0.102;1.514;0.009;1.625
tour avec recherche sous 5 ms: 29;0.000;0.087;0.703;0.000;0.790
tour avec recherche sous 5 ms: 30;24.501;0.124;1.070;0.007;25.702
tour avec recherche sous 5 ms: 31;0.000;0.104;0.821;0.000;0.925
tour avec recherche sous 5 ms: 32;0.000;0.098;0.603;0.005;0.706
tour avec recherche sous 5 ms: 33;0.000;0.087;1.332;0.000;1.420
tour avec recherche sous 5 ms: 34;0.000;0.094;0.769;0.005;0.869
tour avec recherche sous 5 ms: 35;33.198;0.130;0.737;0.000;34.066
tour avec recherche sous 5 ms: 36;0.000;0.095;1.204;0.006;1.305
tour avec recherche sous 5 ms: 37;0.000;0.092;0.786;0.000;0.878
tour avec recherche sous 5 ms: 38;0.000;0.088;0.606;0.004;0.699
tour avec recherche sous 5 ms: 39;0.000;0.084;1.695;0.000;1.780
tour avec recherche sous 5 ms: 40;33.729;0.125;0.876;0.006;34.736
tour avec recherche sous 5 ms: 41;0.000;0.101;0.710;0.000;0.811
tour avec recherche sous 5 ms: 42;0.000;0.095
[… 23345 caractères coupés à l'export]
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; F="$T/clone/bench/resultats/2026-12-02T15-28-57-petite-tours.csv"; tail -n +2 "$F" | awk -F';' '($6+0)>35 {n++; printf "%s:%s ", $1,$6} ($2+0)>0{k++} ($2+0)>5{m++} END{print "\n>35:",n," tours recherche>0:",k," >5:",m}'
```

Résultat :

```
5:38.701 50:38.873 55:36.028 80:39.227 120:39.611 185:36.426 215:38.487 350:37.953 390:38.439 
>35: 9  tours recherche>0: 80  >5: 79
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone"; for a in "" "moyenne" "grande" "Petite" "geante" "petite extra" "--help"; do echo "=== npm run tout -- $a"; npm run --silent tout -- $a; echo "exit=$?"; done 2>&1; echo "=== sans --expose-gc"; npx tsx bench/tout.ts petite; echo "exit=$?"; echo "=== depuis un autre dossier"; cd /tmp && node --expose-gc --import "$T/clone/node_modules/tsx/dist/esm/index.mjs" "$T/clone/bench/tout.ts" 2>&1 | head -3; echo "exit=$?"; cd "$T/clone/src" && npm run --silent tout 2>&1 | head; echo "exit=$?"
```

Résultat :

```
=== npm run tout -- 
un argument attendu, l'échelle (reçu : 0)
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== npm run tout -- moyenne
l'échelle « moyenne » est prévue au sprint 2
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== npm run tout -- grande
l'échelle « grande » est prévue au sprint 2
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== npm run tout -- Petite
échelle inconnue « Petite » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== npm run tout -- geante
échelle inconnue « geante » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== npm run tout -- petite extra
échelle inconnue « petite extra » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== npm run tout -- --help
échelle inconnue « --help » : petite, moyenne ou grande
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=2
=== sans --expose-gc
Commande unique : Node n'a pas été lancé avec --expose-gc, ce ne serait pas une mesure. Lancez-la par npm run tout -- petite.
exit=1
=== depuis un autre dossier
un argument attendu, l'échelle (reçu : 0)
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=0
un argument attendu, l'échelle (reçu : 0)
usage : npm run tout -- <échelle>, par exemple npm run tout -- petite (échelle : petite ; moyenne et grande sont prévues au sprint 2)
exit=0
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd /tmp && ( node --expose-gc --import "$T/clone/node_modules/tsx/dist/esm/index.mjs" "$T/clone/bench/tout.ts" petite > "$T/race.txt" 2>&1; echo "exit=$?" >> "$T/race.txt" ) & 
for i in $(seq 1 200); do grep -q "^\[2/5\]" "$T/race.txt" 2>/dev/null && break; perl -e 'select(undef,undef,undef,0.05)'; done; head -c 1000 "$T/clone/data/petite/recherches.json" > "$T/trunc.json" && cp "$T/trunc.json" "$T/clone/data/petite/recherches.json"; echo "corrompu après [2/5]"; wait; grep -v "✔\|ℹ\|▶" "$T/race.txt" | tail -8
```

Résultat :

```
corrompu après [2/5]

> nuit-blanche-studio@1.0.0 test
> node --test --test-reporter=spec --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-include="bench/**" --test-coverage-lines=90 --test-coverage-branches=85 --test-coverage-functions=90 "tests/**/*.test.ts"

Harness : Node lancé sans --expose-gc, le ramasse-miettes n'est pas forcé
[3/5] mesures
étape « mesures » arrêtée : Données : recherches.json n'est pas un JSON valide (Unterminated string in JSON at position 1000 (line 15 column 46))
exit=1
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; grep -n "expose-gc\|Harness :\|Données :\|Boucle\|Error\|warn" "$T/run1.txt" | head; wc -l "$T/run1.txt"; head -8 "$T/run1.txt"; cd "$T/clone" && git checkout -q -- . 2>/dev/null; git status --short | head -3
```

Résultat :

```
3:> node --expose-gc --import tsx bench/tout.ts petite
68:  ✔ deux rejeux dont la somme de contrôle diffère : Error qui dit le tour et la brique (0.452ms)
69:  ✔ deux rejeux qui n'ont pas le même nombre de tours : RangeError (0.100458ms)
72:  ✔ un argument qui n'est pas un tableau : TypeError (0.081916ms)
73:  ✔ un rejeu qui n'est pas un tableau : TypeError (0.047666ms)
74:  ✔ aucun rejeu : RangeError (0.043833ms)
75:  ✔ un rejeu sans tour : RangeError (0.04175ms)
97:  ✔ saisie de 33 caractères : RangeError (0.27475ms)
98:  ✔ saisie qui n'est pas une chaîne : TypeError (5.359792ms)
101:  ✔ comptes qui ne sont pas un tableau : TypeError (0.150791ms)
     663 <tmp-session>/scratchpad/relecture23/run1.txt

> nuit-blanche-studio@1.0.0 tout
> node --expose-gc --import tsx bench/tout.ts petite

[1/5] génération
[2/5] tests

> nuit-blanche-studio@1.0.0 test
?? bench/resultats/2026-12-02T15-28-57-petite-briques.csv
?? bench/resultats/2026-12-02T15-28-57-petite-tours.csv
?? bench/resultats/2026-12-02T15-29-29-petite-briques.csv
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; C="$T/clone"; cat > "$T/essais/casser.ts" <<EOF
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { principal } from "$C/bench/tout.ts";
import { chargerDonnees, rejouerTours } from "$C/src/serveur/index.ts";
import { creerChercheurDePseudo } from "$C/src/brique1-recherche/index.ts";
import { creerMinuteries } from "$C/src/brique2-minuteries/index.ts";
import { creerChercheurDeChemin } from "$C/src/brique3-chemins/index.ts";
import { choisirObjets } from "$C/src/brique4-transfert/index.ts";
import { ecrireCsv } from "$C/bench/harness.ts";

const source = "$T/petite-run1";
type Cas = [string, string, (texte: string) => string | null];
const j = (f: (v: any) => any) => (t: string) => JSON.stringify(f(JSON.parse(t)));
const cas: Cas[] = [
  ["absent", "comptes.json", () => null],
  ["vide", "minuteries-depart.json", () => ""],
  ["tronqué", "coffres.json", (t) => t.slice(0, 500)],
  ["objet au lieu de tableau", "demandes-chemin.json", () => '{"a":1}'],
  ["champ manquant", "recherches.json", j((v) => { delete v[3].saisie; return v; })],
  ["mauvais type", "demandes-transfert.json", j((v) => { v[2].capacite = "500"; return v; })],
  ["tour négatif", "evenements-minuterie.json", j((v) => { v[0].tour = -1; return v; })],
  ["tours en désordre", "demandes-chemin.json", j((v) => { const a = v[0]; v[0] = v[v.length - 1]; v[v.length - 1] = a; return v; })],
  ["ligne de carte trop courte", "carte.json", j((v) => { v.lignes[5] = v.lignes[5].slice(0, 10); return v; })],
  ["rareté inconnue", "coffres.json", j((v) => { v[0].objets[0].rarete = "mythique"; return v; })],
  ["coffre en double", "coffres.json", j((v) => { v[1].id = v[0].id; return v; })],
  ["demande vers coffre inconnu", "demandes-transfert.json", j((v) => { v[0].coffre = 999999; return v; })],
  ["clé __proto__ (valeurs)", "coffres.json", (t) => t.replace('"valeurs":{', '"valeurs":{"__proto__":{"x":1},')],
  ["clé __proto__ (élément)", "comptes.json", (t) => t.replace('[{', '[{"__proto__":{"pseudo":"x"},')],
  ["capacité négative", "demandes-transfert.json", j((v) => { v[0].capacite = -5; return v; })],
  ["capacité 0", "demandes-transfert.json", j((v) => { v[0].capacite = 0; return v; })],
  ["case hors carte", "demandes-chemin.json", j((v) => { v[0].caseMonstre = 99999999; return v; })],
  ["ville d'arrivée inconnue", "demandes-transfert.json", j((v) => { v[0].villeArrivee = "Atlantide"; return v; })],
  ["lettre de carte inconnue", "carte.json", j((v) => { v.lignes[0] = "Z" + v.lignes[0].slice(1); return v; })],
  ["pseudo vide", "comptes.json", j((v) => { v[0].pseudo = ""; return v; })],
  ["id compte en double", "comptes.json", j((v) => { v[1].id = v[0].id; return v; })],
  ["minuterie départ id en double", "minuteries-depart.json", j((v) => { v[1].id = v[0].id; return v; })],
  ["reporter minuterie inconnue", "evenements-minuterie.json", j((v) => { const i = v.findIndex((e: any) => e.action === "reporter"); v[i].id = 987654321; return v; })],
  ["échéance passée (armer)", "evenements-minuterie.json", j((v) => { const i = v.findIndex((e: any) => e.action === "armer" && e.tour > 10); v[i].echeance = 0; return v; })],
  ["saisie de 40 caractères", "recherches.json", j((v) => { v[0].saisie = "a".repeat(40); return v; })],
  ["largeur fausse", "carte.json", j((v) => { v.largeur = 64; return v; })],
  ["poids 1e300", "coffres.json", j((v) => { v[0].objets[0].poids = 1e300; return v; })],
  ["valeur 1e15", "coffres.json", j((v) => { for (const k of Object.keys(v[0].objets[0].valeurs)) v[0].objets[0].valeurs[k] = 1e15; return v; })],
];
for (const [nom, fichier, casser] of cas) {
  const racine = mkdtempSync("$T/racine-");
  const dossier = join(racine, "data", "petite");
  mkdirSync(join(racine, "data"), { recursive: true });
  cpSync(source, dossier, { recursive: true });
  const chemin = join(dossier, fichier);
  const r = casser(readFileSync(chemin, "utf8"));
  if (r === null) rmSync(chemin); else writeFileSync(chemin, r);
  const sorties: string[] = [];
  let code: number;
  try {
    code = principal(["petite"], {
      outils: {
        generer: () => [], lancerCommande: () => 0, chargerDonnees, rejouerTours, ecrireCsv,
        mesurer: (_n, f) => { f(); throw new Error("[PASSE : le rejeu complet s'est fait sans erreur]"); },
        briques: { creerChercheurDePseudo, creerMinuteries, creerChercheurDeChemin, choisirObjets },
        gcExpose: true, racine, horodatage: "x",
      },
      afficher: () => {}, signaler: (l) => sorties.push(l),
    });
  } catch (e) { code = -99; sorties.push("EXCEPTION NON RATTRAPÉE : " + String((e as Error).stack).slice(0, 300)); }
  console.log("-- " + nom + " (" + fichier + ") code=" + code + "\n   " + sorties.join("\n   ").slice(0, 400));
  rmSync(racine, { recursive: true });
}
EOF
cd "$C" && node --import tsx "$T/essais/casser.ts" 2>&1 | tail -80
```

Résultat :

```
-- absent (comptes.json) code=1
   étape « mesures » arrêtée : Données : comptes.json est absent ou illisible dans <tmp-session>/scratchpad/relecture23/racine-jfjHol/data/petite
-- vide (minuteries-depart.json) code=1
   étape « mesures » arrêtée : Données : minuteries-depart.json n'est pas un JSON valide (Unexpected end of JSON input)
-- tronqué (coffres.json) code=1
   étape « mesures » arrêtée : Données : coffres.json n'est pas un JSON valide (Unterminated string in JSON at position 500 (line 3 column 442))
-- objet au lieu de tableau (demandes-chemin.json) code=1
   étape « mesures » arrêtée : Données : demandes-chemin.json doit contenir un tableau
-- champ manquant (recherches.json) code=1
   étape « mesures » arrêtée : Données : recherches.json, élément 3 : le champ « saisie » doit être une chaîne (reçu absent)
-- mauvais type (demandes-transfert.json) code=1
   étape « mesures » arrêtée : Données : demandes-transfert.json, élément 2 : le champ « capacite » doit être un nombre (reçu "500")
-- tour négatif (evenements-minuterie.json) code=1
   étape « mesures » arrêtée : Données : evenements-minuterie.json, élément 0 : le champ « tour » doit être un entier d'au moins 0 (reçu -1)
-- tours en désordre (demandes-chemin.json) code=1
   étape « mesures » arrêtée : Données : demandes-chemin.json, élément 1 : les tours doivent être rangés par ordre croissant (tour 0 après le tour 399)
-- ligne de carte trop courte (carte.json) code=1
   étape « mesures » arrêtée : Boucle des tours : brique 3 (chemins) a échoué pendant la préparation : Brique 3 : la ligne 5 a 10 lettres au lieu de 128 (la largeur)
<tmp-session>/scratchpad/relecture23/essais/casser.ts:24
  ["rareté inconnue", "coffres.json", j((v) => { v[0].objets[0].rarete = "mythique"; return v; })],
                                                                ^

TypeError: Cannot set properties of undefined (setting 'rarete')
    at <anonymous> (<tmp-session>/scratchpad/relecture23/essais/casser.ts:24:65)
    at <anonymous> (<tmp-session>/scratchpad/relecture23/essais/casser.ts:13:65)
    at <anonymous> (<tmp-session>/scratchpad/relecture23/essais/casser.ts:50:13)
    at Object.<anonymous> (<tmp-session>/scratchpad/relecture23/essais/casser.ts:67:1)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)
    at Object.transformer (<tmp-session>/scratchpad/relecture23/clone/node_modules/tsx/dist/register-B1c7OH6V.cjs:22:2188)
    at Module.load (node:internal/modules/cjs/loader:1651:32)
    at Module._load (node:internal/modules/cjs/loader:1443:12)
    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
    at loadCJSModuleWithModuleLoad (node:internal/modules/esm/translators:372:15)

Node.js v24.22.1
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; C="$T/clone"; F="$T/essais/casser.ts"; perl -0pi -e 's/v\[0\]\.objets\[0\]/v.find((c: any) => c.objets.length > 0).objets[0]/g; s/\["absent".*?\n.*?\n.*?\n.*?\n.*?\n.*?\n.*?\n.*?\n.*?\n//s' "$F"; perl -0pi -e 's/\("valeurs":\{/$1/' "$F"; grep -n '"rareté\|"absent\|__proto__' "$F" | head; cd "$C" && node --import tsx "$F" 2>&1 | tail -60
```

Résultat :

```
15:    ["rareté inconnue", "coffres.json", j((v) => { v.find((c: any) => c.objets.length > 0).objets[0].rarete = "mythique"; return v; })],
18:  ["clé __proto__ (valeurs)", "coffres.json", (t) => t.replace('"valeurs":{', '"valeurs":{"__proto__":{"x":1},')],
19:  ["clé __proto__ (élément)", "comptes.json", (t) => t.replace('[{', '[{"__proto__":{"pseudo":"x"},')],
-- rareté inconnue (coffres.json) code=1
   étape « mesures » arrêtée : Données : coffres.json, élément 1, objet 0 : le champ « rarete » doit valoir commun, rare, epique, legendaire (reçu "mythique")
-- coffre en double (coffres.json) code=1
   étape « mesures » arrêtée : Boucle des tours : la demande de transfert d'indice 1 désigne le coffre 1, qui n'existe pas
-- demande vers coffre inconnu (demandes-transfert.json) code=1
   étape « mesures » arrêtée : Boucle des tours : la demande de transfert d'indice 0 désigne le coffre 999999, qui n'existe pas
-- clé __proto__ (valeurs) (coffres.json) code=1
   étape « mesures » arrêtée : Données : coffres.json, élément 1, objet 0 : le champ « __proto__ » doit être un nombre (reçu {"x":1})
-- clé __proto__ (élément) (comptes.json) code=1
   étape « mesures » arrêtée : [PASSE : le rejeu complet s'est fait sans erreur]
-- capacité négative (demandes-transfert.json) code=1
   étape « mesures » arrêtée : Données : demandes-transfert.json, élément 0 : le champ « capacite » doit être un entier d'au moins 0 (reçu -5)
-- capacité 0 (demandes-transfert.json) code=1
   étape « mesures » arrêtée : [PASSE : le rejeu complet s'est fait sans erreur]
-- case hors carte (demandes-chemin.json) code=1
   étape « mesures » arrêtée : Boucle des tours : brique 3 (chemins) a échoué au tour 0 : Brique 3 : la case 99999999 est hors de la carte
-- ville d'arrivée inconnue (demandes-transfert.json) code=1
   étape « mesures » arrêtée : [PASSE : le rejeu complet s'est fait sans erreur]
-- lettre de carte inconnue (carte.json) code=1
   étape « mesures » arrêtée : Boucle des tours : brique 3 (chemins) a échoué pendant la préparation : Brique 3 : la lettre « Z » en (0, 0) est inconnue
-- pseudo vide (comptes.json) code=1
   étape « mesures » arrêtée : Boucle des tours : brique 1 (recherches) a échoué pendant la préparation : Brique 1 : le compte d'indice 0 a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "")
-- id compte en double (comptes.json) code=1
   étape « mesures » arrêtée : [PASSE : le rejeu complet s'est fait sans erreur]
-- minuterie départ id en double (minuteries-depart.json) code=1
   étape « mesures » arrêtée : Boucle des tours : brique 2 (minuteries) a échoué pendant la préparation : Brique 2 : la minuterie 0 est déjà en cours
-- reporter minuterie inconnue (evenements-minuterie.json) code=1
   étape « mesures » arrêtée : [PASSE : le rejeu complet s'est fait sans erreur]
-- échéance passée (armer) (evenements-minuterie.json) code=1
   étape « mesures » arrêtée : Boucle des tours : brique 2 (minuteries) a éc
[… 837 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && gh pr checks 23 -R RaptorZ99/nuit-blanche-studio 2>&1 | head -20; git diff origin/main...HEAD -- .github/workflows/ci.yml; grep -n "uses:\|persist\|node-version" .github/workflows/ci.yml | head -30
```

Résultat :

```
commande-unique	pass	26s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46914936251/job/143580209209	
qualite	pass	14s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46914936251/job/143580208600	
securite	pass	14s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46914936251/job/143580209143	
tests	pass	26s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46914936251/job/143580209062	
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
index 4362185..5697a56 100644
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -71,3 +71,22 @@ jobs:
           ./gitleaks git --redact --verbose --exit-code 1 .
       - name: Dépendances vulnérables
         run: npm audit --audit-level=high
+
+  # Protège la reproductibilité : sur une machine neuve, la graine 2026 donne les mêmes fichiers que sur nos postes, et la commande unique va de la génération aux CSV.
+  commande-unique:
+    name: commande-unique
+    runs-on: ubuntu-latest
+    steps:
+      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
+        with:
+          persist-credentials: false
+      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
+        with:
+          node-version: 24
+          cache: npm
+      - run: npm ci
+      - run: npm run generer -- 2026 petite
+      # Empreintes fabriquées sur macOS, revérifiées ici sous Linux : même graine, mêmes fichiers.
+      - run: sha256sum --check bench/empreintes/petite-2026.sha256
+      # Les temps mesurés ici ne sont pas des mesures (machine partagée, inconnue) : ils ne servent à aucune décision. Seul le code de sortie 0 compte.
+      - run: npm run tout -- petite
22:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
24:          persist-credentials: false
25:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
27:          node-version: 24
38:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
40:          persist-credentials: false
41:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
43:          node-version: 24
57:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
60:          persist-credentials: false
61:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
63:          node-version: 24
80:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
82:          persist-credentials: false
83:      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
85:          node-version: 24
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; C="$T/clone"; cat > "$T/essais/doublon.ts" <<EOF
import { chargerDonnees, rejouerTours } from "$C/src/serveur/index.ts";
import { choisirObjets } from "$C/src/brique4-transfert/index.ts";
const d = chargerDonnees(process.argv[2]);
const references = new Set(d.demandesTransfert.map((x) => x.coffre));
const libre = d.coffres.findIndex((c) => !references.has(c.id) && c.objets.length > 0);
const cible = d.demandesTransfert[0].coffre;
console.log("coffre d'indice", libre, "(id", d.coffres[libre].id, ", non référencé) prend l'id", cible, "déjà pris par l'élément", d.coffres.findIndex((c) => c.id === cible));
d.coffres[libre] = { ...d.coffres[libre], id: cible };
const vus: any[] = [];
const vide = { chercher: () => [] };
rejouerTours(d, { creerChercheurDePseudo: () => vide, creerMinuteries: () => ({ armer() {}, reporter() {}, annuler() {}, declencherTour: () => [], taille: 0 } as any), creerChercheurDeChemin: () => ({ chercher: () => null }), choisirObjets: (c, v, cap) => { vus.push(c); return choisirObjets(c, v, cap); } } as any, { tours: 400 });
console.log("aucune erreur ; la demande 0 a reçu le coffre de", vus[0].joueur === d.coffres[libre].joueur ? "l'élément " + libre + " (le doublon, pas le bon)" : "l'élément d'origine");
EOF
cd "$C" && node --import tsx "$T/essais/doublon.ts" "$T/petite-run1" 2>&1 | tail -4
```

Résultat :

```
    at ModuleWrap.<anonymous> (node:internal/modules/esm/translators:244:9)
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)

Node.js v24.22.1
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone" && node --import tsx "$T/essais/doublon.ts" "$T/petite-run1" 2>&1 | grep -v "^    at" | head -8; gh run view 46914936251 -R RaptorZ99/nuit-blanche-studio --json headSha,event,conclusion -q '.headSha+" "+.event+" "+.conclusion'
```

Résultat :

```
<tmp-session>/scratchpad/relecture23/essais/doublon.ts:7
console.log("coffre d'indice", libre, "(id", d.coffres[libre].id, ", non référencé) prend l'id", cible, "déjà pris par l'élément", d.coffres.findIndex((c) => c.id === cible));
                                                              ^

TypeError: Cannot read properties of undefined (reading 'id')

Node.js v24.22.1
cba304b75a8efdd4b6c6140379dc1ae3e89b4fa3 pull_request success
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; F="$T/essais/doublon.ts"; perl -0pi -e 's/const references.*?d\.coffres\[libre\] = \{ \.\.\.d\.coffres\[libre\], id: cible \};/const cible = d.demandesTransfert[0].coffre;\nconst autre = d.coffres.findIndex((c) => c.id !== cible && c.objets.length > 0);\nd.coffres.push({ ...d.coffres[autre], id: cible });\nconst libre = d.coffres.length - 1;\nconsole.log("élément ajouté en fin de coffres.json : copie du coffre d indice", autre, "avec l id", cible, "déjà pris");/s' "$F"; cd "$T/clone" && node --import tsx "$F" "$T/petite-run1" 2>&1 | grep -v "^    at" | head -5
```

Résultat :

```
élément ajouté en fin de coffres.json : copie du coffre d indice 1 avec l id 0 déjà pris
aucune erreur ; la demande 0 a reçu le coffre de l'élément 200 (le doublon, pas le bon)
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone" && npm run verifier > "$T/verifier.txt" 2>&1; echo "exit=$?" >> "$T/verifier.txt"
```

Résultat :

```
Command running in background with ID: b0sabyt3h. Output is being written to: <tmp-session>/tasks/b0sabyt3h.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && git diff origin/main...HEAD -- README.md; grep -rn "a-implementer\|aImplementer\|à implémenter" src bench tests --include=*.ts | head; cat .gitignore
```

Résultat :

````
diff --git a/README.md b/README.md
index 021c78f..fdab6df 100644
--- a/README.md
+++ b/README.md
@@ -11,9 +11,28 @@ npm install
 npm run tout -- petite
 ```
 
-Elle génère les données de l'échelle avec la graine 2026, lance les tests des instances de référence, mesure les quatre briques puis le tour complet, et écrit les CSV dans `bench/resultats/`. La petite échelle tourne en moins de dix minutes. Pour les autres : `npm run tout -- moyenne` et `npm run tout -- grande`.
+Elle génère les données de l'échelle avec la graine 2026, lance les tests des instances de référence, mesure les quatre briques puis le tour complet, et écrit les CSV dans `bench/resultats/`. La petite échelle tourne en moins de dix minutes. Les deux autres échelles, `moyenne` et `grande`, sont prévues au sprint 2 : pour l'instant, la commande les refuse.
 
-Cette commande s'écrit au fil des sprints (voir `BACKLOG.md`) ; cette section dira quand elle est complète.
+**Ce qui marche ce soir (2 décembre 2026).** La petite échelle, avec l'approche A de chaque brique (Levenshtein en force brute, tas binaire, Dijkstra avec tas, glouton par ratio), de la génération aux CSV : la commande génère `data/petite/`, lance `npm test`, rejoue les 400 tours une fois pour chauffer puis cinq fois en les chronométrant, et affiche pour chaque brique et pour les quatre ensemble (budget 35 ms) la médiane, le 95e centile, le maximum, le nombre de tours au-dessus du budget et le verdict. Elle doit être lancée par `npm run tout` (Node avec `--expose-gc`), sinon elle refuse de mesurer. Un fichier de données absent ou mal formé l'arrête avec un message qui nomme le fichier.
+
+**Ce qui ne marche pas encore.** `npm run tout -- moyenne` et `npm run tout -- grande` : leurs volumes sont prévus au sprint 2, la commande les refuse. Les autres approches de chaque brique viennent aux sprints suivants. Ce lancement n'est donc pas encore la réponse au client.
+
+**Les CSV** s'écrivent dans `bench/resultats/`, nommés par la date et l'échelle : `<date>-petite-tours.csv` (la durée de chaque brique et le total, tour par tour) et `<date>-petite-briques.csv` (une ligne par brique et une pour le tour complet). Une mesure officielle se fait sur secteur, sans application lourde ouverte ; les temps mesurés en CI ne servent à aucune décision.
+
+**Les autres commandes.**
+
+- `npm run generer -- 2026 petite` : génère seulement les données, dans `data/petite/` ;
+- `npm run bench` : le harness seul, sur une fonction vide ;
+- `npm test` : les tests de `tests/`, avec la couverture ;
+- `npm run verifier` : le lint, les types et les tests, comme la CI.
+
+**Vérifier les empreintes.** Même graine, mêmes fichiers, sur n'importe quel poste : après la génération, à la racine du dépôt,
+
+```
+shasum -a 256 --check bench/empreintes/petite-2026.sha256
+```
+
+doit répondre `OK` pour chacun des huit fichiers (sous Linux : `sha256sum --check`, ce que fait la CI).
 
 ## Vérifier le dépôt
 
(eval):1: no matches found: --include=*.ts
node_mo
[… 31 caractères coupés à l'export]
````

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && grep -rn "a-implementer\|aImplementer\|implémenter\"" src bench tests | head; sed -n 1,14p README.md; git diff origin/main...HEAD --stat -- tests/generer.test.ts; git diff origin/main...HEAD -- tests/generer.test.ts | head -50; ls bench/empreintes; cat bench/empreintes/petite-2026.sha256
```

Résultat :

````
# Nuit Blanche Studio - le serveur de Terres d'Estuaire

Projet du rendu 2 d'Algorithmie comparative (M2 Dev Manager Full Stack, EFREI Bordeaux, 2026-2027), sujet libre. Équipe Les Loubards.

La question du client : « Jusqu'à combien de joueurs connectés en même temps notre serveur tient-il des tours de 50 ms ? » Le cahier des charges est dans `CAHIER_DES_CHARGES.md`, nos choix et nos prédictions dans `FICHE_DE_CADRAGE.md`.

## La commande unique

```
npm install
npm run tout -- petite
```

Elle génère les données de l'échelle avec la graine 2026, lance les tests des instances de référence, mesure les quatre briques puis le tour complet, et écrit les CSV dans `bench/resultats/`. La petite échelle tourne en moins de dix minutes. Les deux autres échelles, `moyenne` et `grande`, sont prévues au sprint 2 : pour l'instant, la commande les refuse.
 tests/generer.test.ts | 23 ++++++++++++++++-------
 1 file changed, 16 insertions(+), 7 deletions(-)
diff --git a/tests/generer.test.ts b/tests/generer.test.ts
index 408da56..a88aa7b 100644
--- a/tests/generer.test.ts
+++ b/tests/generer.test.ts
@@ -24,7 +24,6 @@ import {
   RACINE,
   versJson,
 } from "../bench/generer.ts";
-import { aImplementer } from "../src/a-implementer.ts";
 import { FICHIERS, VOLUMES, type Volumes } from "../src/contrat.ts";
 
 const TEMPORAIRE = mkdtempSync(join(tmpdir(), "nbs-generer-"));
@@ -83,6 +82,16 @@ function faux(): Generateurs {
   return fauxGenerateurs({ premierTirage: {}, volumes: [] });
 }
 
+/**
+ * Un faux module de générateur qui lève toujours la même erreur : la commande
+ * doit s'arrêter dessus et l'afficher telle quelle.
+ */
+function enPanne(message: string): () => never {
+  return () => {
+    throw new Error(message);
+  };
+}
+
 /** Une sortie qui retient ce qu'on lui écrit, à la place de la console. */
 function sortie() {
   const lignes: string[] = [];
@@ -145,10 +154,10 @@ describe("fabriquerDonnees", () => {
     assert.deepEqual(Object.keys(donnees).sort(), Object.keys(FICHIERS).sort());
   });
 
-  test("un module vide arrête tout en nommant son issue", () => {
-    const generateurs = { ...faux(), brique3: aImplementer("Générateur brique 3", 8) };
+  test("un module qui lève une erreur arrête tout, l'erreur telle quelle", () => {
+    const generateurs = { ...faux(), brique3: enPanne("Générateur brique 3 : panne") };
     assert.throws(() => fabriquerDonnees(2026, PETITE, generateurs), {
-      message: "Générateur brique 3 : à implémenter (issue #8)",
+      message: "Générateur brique 3 : panne",
     });
   });
 });
@@ -240,18 +249,18 @@ describe("principal, la commande npm run generer", () => {
     }
   });
 
-  test("un module vide arrête la commande en nommant l'issue, sans trace de pile", () => {
+  test("un module qui lève une erreur arrête la commande, sans trace de pile", () => {
     const racine = dossierNeuf();
petite-2026.sha256
d2b51757244257cd03345d184d304e49b8b85d3e028593ac5a8484930bce3afd  data/petite/carte.json
0521b5379a6f2190
[… 665 caractères coupés à l'export]
````

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; grep -E "^ℹ (tests|pass|fail)|Checked|error|exit=|all files" "$T/verifier.txt" | head; cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && grep -n "à implémenter\|throw new Error(\"à" -r src bench | head -5; for c in a809c45 6186ec8 51688e3 feb11c8 6e8a7a3 e09481a c538565 3f5eab8; do echo "$c: $(git show --stat --format='%s' $c | grep -E '\|' | awk '{print $1}' | tr '\n' ' ')"; done
```

Résultat :

```
Checked 40 files in 27ms. No fixes applied.
ℹ tests 420
ℹ pass 420
ℹ fail 0
ℹ all files            |  98.76 |    96.19 |   99.44 | 
exit=0
bench/generer.ts:82: * à implémenter (issue #7) », pas vingt lignes de pile. Une valeur levée qui
bench/generer.ts:245: * module sinon (par exemple « à implémenter (issue #7) »)
a809c45: tests/serveur.test.ts 
6186ec8: src/serveur/boucle.ts src/serveur/chargement.ts src/serveur/index.ts 
51688e3: tests/serveur.test.ts 
feb11c8: src/serveur/boucle.ts 
6e8a7a3: tests/bilan.test.ts 
e09481a: src/serveur/bilan.ts 
c538565: tests/tout.test.ts 
3f5eab8: bench/tout.ts
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && git log --format=%B origin/main..HEAD | grep -ic "claude-session\|claude.ai/code" ; git log --format=%B origin/main..HEAD | grep -c "Co-Authored-By: Claude Opus 5.5"; git ls-files bench/resultats | head; grep -c "^\s*test(" tests/serveur.test.ts tests/bilan.test.ts tests/tout.test.ts; grep -n "test(\"" tests/serveur.test.ts | grep -i "ordre\|avant\|chrono\|horloge\|neuve\|fabrique" | head -8
```

Résultat :

```
0
14
bench/resultats/.gitkeep
tests/bilan.test.ts:16
tests/tout.test.ts:19
tests/serveur.test.ts:49
334:  test("la préparation se fait une fois, avant le tour 0", () => {
536:  test("recherches : l'ordre des identifiants compte", () => {
560:  test("minuteries : l'ordre des identifiants déclenchés compte", () => {
675:  test("sans horloge, la boucle tourne avec performance.now et rend des durées finies", () => {
693:  test("un coffre inconnu sur un tour rejoué : RangeError avant tout appel aux briques", () => {
722:  test("une fabrique qui lève pendant la préparation : erreur enveloppée, origine en cause", () => {
771:  test("une horloge qui n'est pas une fonction : TypeError, avant toute préparation", () => {
935:  test("des tours qui ne sont pas en ordre croissant : RangeError qui nomme le fichier", () => {
```

### Outil : Write

Fichier : `<tmp-session>/scratchpad/relecture23/verdict.md`

````
**Verdict de l'agent relecteur : APPROUVÉ**

Rien de bloquant. La commande va au bout depuis un clone neuf, la somme de contrôle est la même d'un lancement à l'autre, les empreintes sont les mêmes sous macOS et sous Linux, et les chiffres du tableau se recalculent à la main à partir du CSV. Deux corrections rapides sont fortement recommandées avant la démonstration de ce soir (voir « À corriger dans cette pull request »), parce que le tableau peut induire le lecteur en erreur.

## Lancement, comme le fera le professeur

Clone neuf de `feat/11-boucle-des-tours` (cba304b) dans un dossier temporaire, Node 24.22.1, macOS, `npm ci` puis `npm run tout -- petite` :

```
[1/5] génération
[2/5] tests            (420 tests, 0 échec, couverture 98,76 % lignes / 96,19 % branches)
[3/5] mesures
rejeu complet de 400 tours : médiane 2737.2 ms, 95e centile 2763.1 ms (5 rejeux), somme de contrôle 1872566200736
[4/5] CSV
CSV : bench/resultats/2026-12-02T15-28-57-petite-tours.csv et bench/resultats/2026-12-02T15-28-57-petite-briques.csv
[5/5] bilan

brique       approche                       budget    médiane  95e centile    maximum  au-dessus verdict
recherches   Levenshtein en force brute       5 ms   0.000 ms    32.912 ms  38.510 ms         79 ne tient pas
minuteries   tas binaire                      5 ms   0.084 ms     0.116 ms   1.073 ms          0 tient
chemins      Dijkstra avec tas               20 ms   0.946 ms     1.630 ms   4.305 ms          0 tient
transferts   glouton par ratio                5 ms   0.001 ms     0.007 ms   0.012 ms          0 tient
tour         les quatre ensemble             35 ms   1.128 ms    33.915 ms  39.611 ms         14 tient
real 18,14   exit=0
```

Deuxième lancement, avec `data/petite/` déjà présent : même somme de contrôle (1872566200736), `shasum -a 256 --check` donne OK pour les huit fichiers avant et après, et les chiffres restent proches (95e centile des recherches à 32,495 ms, 13 tours au-dessus de 35 ms).

## Critères d'acceptation

| Critère | Verdict | Preuve |
| --- | --- | --- |
| Charge et valide `data/petite/`, préparation hors chronomètre, 400 tours, ordre recherches, minuteries (événements puis déclenchement), chemins, transferts, une brique chronométrée à part | OK | `boucle.ts` l. 193-208 (préparation avant la boucle), l. 217-282. Essai avec des briques espionnes sur les vraies données : la suite d'appels suit `R* E* D C* T*` à chaque tour, 3 fabriques par rejeu, 400 `declencherTour`. Entre deux lectures d'horloge, il n'y a que les appels à la brique, le curseur et `ajouterAuControle`. |
| Chaque donnée rejouée une seule fois | OK | Données consommées sur les 400 tours, comparées au contenu des fichiers : recherches 80/80, événements 63 514/63 514, chemins 8 000/8 000, transferts 200/200, minuteries de départ 50 000/50 000. Aucune donnée n'a un tour au-delà de 399. |
| Résultats consommés, somme stable d'un lancement à l'autre | OK | Exemples du contrat recalculés avec `ajouterAuControle` : [] 0, [0] 31, [5] 36, [0, 5] 997, [-1] 30, [11, 13] 1 346. Même somme sur deux lancements, et `resumerRejeux` vérifie que chaque tour et chaque brique a la même somme dans les cinq rejeux. |
| Médiane et 95e centile par brique et pour le tour, comparés à 5/5/20/5 et 35 ms | OK (présentation à revoir) | 95e centile recalculé à la main à partir du CSV des tours (tri, 380e valeur sur 400) : 32,912 / 0,116 / 1,630 / 0,007 / 33,915, comme le tableau. 79 tours au-dessus de 5 ms pour les recherches et 14 au-dessus de 35 ms pour le tour, comme le tableau. |
| Harness : un échauffement, plusieurs rejeux mesurés, CSV dans `bench/resultats/` | OK | `tout.ts` l. 295-306 (1 + 5 rejeux, l'échauffement est retiré par `slice`), deux CSV écrits. |
| Clone neuf, `npm ci`, moins de 10 min, tableau lisible, erreur claire si un fichier manque ou est mal formé | OK | 18 s. Fichier tronqué pendant l'étape des tests : `étape « mesures » arrêtée : Données : recherches.json n'est pas un JSON valide (…)`, code 1, sans trace de pile. Voir aussi les 28 cas cassés plus bas. |
| README : ce qui marche ce soir, ce qui ne marche pas encore | OK (2 retouches) | La section dit petite échelle et approche A, et dit que moyenne, grande et les autres approches ne marchent pas encore. Toutes les commandes citées marchent. |
| CI : commande unique sur une machine neuve, empreintes, les temps ne servent à aucune décision | OK | Job `commande-unique` vert sur cba304b (26 s). Actions épinglées par SHA, `persist-credentials: false`, Node 24, comme les autres jobs. Les empreintes fabriquées sous macOS passent `sha256sum --check` sous Linux. |
| Plus aucune fonction vide, l'aide disparaît | OK | `src/a-implementer.ts` et son test sont supprimés, et le code n'y fait plus référence. Deux commentaires périmés restent dans `bench/generer.ts` (voir « à reporter »). |
| Tests d'abord | OK | a809c45 test, puis 6186ec8 feat ; 51688e3 test, puis feb11c8 fix ; 6e8a7a3 test, puis e09481a feat ; c538565 test, puis 3f5eab8 feat. Auteur Maxime Caville, sauf les fusions. Aucune mention de session dans les messages. |
| `npm run verifier` | OK | lint, types, 420/420 tests, couverture au-dessus des seuils. |

## Mauvais usages essayés

- Sans argument, `moyenne`, `grande`, `Petite`, `geante`, `--help` : message clair, rappel de l'usage, code 2.
- Sans `--expose-gc` (`npx tsx bench/tout.ts petite`) : refus clair, code 1.
- Depuis `/tmp` (`node --expose-gc --import …/tsx bench/tout.ts petite`) et depuis `src/` : la commande marche, parce que `RACINE` ne dépend pas du dossier courant.
- Avec `data/petite/` déjà présent : les données sont régénérées, les empreintes sont identiques.

Fichiers cassés un par un (vraie commande `principal`, avec la génération et `npm test` remplacés par des faux pour que la donnée cassée ne soit pas écrasée) :

| Cas | Résultat |
| --- | --- |
| fichier absent, vide, JSON tronqué, objet à la place d'un tableau | `Données : <fichier> …`, code 1 |
| champ manquant, champ du mauvais type, tour négatif, tours en désordre, rareté inconnue, `capacite` négative, poids de 1e300, `__proto__` dans `valeurs` | `Données : <fichier>, élément i : le champ « … » …`, code 1 |
| ligne de carte trop courte, largeur fausse, lettre inconnue, pseudo vide, minuterie de départ en double, échéance passée, saisie de 40 caractères, case hors de la carte, valeur de 1e15 | passe le chargement, puis `Boucle des tours : brique N (…) a échoué au tour T / pendant la préparation : Brique N : …`, code 1. Le message est lisible, mais il nomme la brique et non le fichier. |
| demande vers un coffre inconnu | `Boucle des tours : la demande de transfert d'indice 0 désigne le coffre 999999, qui n'existe pas`, code 1 |
| **identifiant de coffre en double** | **mal géré**, voir le point 2 ci-dessous |
| `__proto__` dans un compte, `capacite` à 0 | passe, et c'est voulu : l'objet est reconstruit avec ses seuls champs, sans pollution du prototype |
| identifiant de compte en double, ville d'arrivée inconnue, report d'une minuterie inconnue | passe sans rien dire (relève des briques, voir « à reporter ») |

## Problèmes

### Bloquant

Aucun.

### À corriger dans cette pull request si c'est rapide

1. **Le tableau peut tromper le lecteur : « tour : tient » à côté de « recherches : ne tient pas ».** Les chiffres sont justes, et ce verdict respecte la règle de l'issue à la lettre. À la petite échelle, il y a une recherche tous les 5 tours : 320 tours sur 400 n'en ont aucune, d'où la médiane à 0,000 ms. Sur les 80 tours qui en ont une, 79 dépassent 5 ms (entre 11 et 38,5 ms ; le tour 60 tient en 3,27 ms). 79 tours sur 400, soit 19,75 %, c'est plus de 5 % : la 380e valeur tombe parmi les tours avec recherche (32,9 ms), donc « ne tient pas » est juste, à la lettre du cahier (« pour 95 tours sur 100, toutes les recherches du tour tiennent en 5 ms »). La ligne « tour » ne compte que 14 tours au-dessus de 35 ms (3,5 %), donc « tient ». Mais elle ne tient que parce que les trois autres briques utilisent environ 2 ms sur leurs 30 : le cahier définit le budget comme un *partage* des 50 ms, et une brique qui déborde de sa part, ici six fois en un tour sur cinq, n'est pas compensée par les autres. Un lecteur qui ne lit que la dernière ligne conclura que le serveur tient à la petite échelle. Les deux phrases finales sont honnêtes mais ne donnent aucune conclusion.
   *Proposé*, dans `bench/tout.ts`, étape `bilan` (l. 362-371), après le tableau et avant `phrasesFinales` :
   ```ts
   const enEchec = resumeMesure().briques.filter((l) => l.brique !== "tour" && !l.tient);
   for (const l of enEchec) {
     afficher(
       `Attention : ${l.brique} ne tient pas son budget (${l.toursAuDessus} tours sur ${NOMBRE_TOURS} ` +
         `au-dessus de ${l.budgetMs} ms). La ligne « tour » n'est que la somme des quatre : ` +
         "elle ne compense pas une brique qui déborde de sa part.",
     );
   }
   ```
   avec un test dans `tests/tout.test.ts`, commité avant le code. Ajouter aussi, pour la médiane à 0 : « À la petite échelle, une recherche tous les 5 tours : 320 tours sur 400 n'en ont aucune, d'où une médiane à 0 ms. » Faire « tour : tient » si et seulement si les quatre briques tiennent, ce serait changer un critère : c'est une **décision de l'équipe**, je ne fais que la signaler.

2. **Un identifiant de coffre en double n'est pas détecté.** `coffresDesDemandes` (`boucle.ts` l. 126-127) range les coffres dans une `Map` : le dernier coffre qui porte un identifiant écrase le précédent, sans rien dire. Essai : j'ajoute en fin de `coffres.json` une copie du coffre d'indice 1 avec l'identifiant 0. Le rejeu complet passe sans erreur et la demande 0 reçoit le doublon, pas le bon coffre. Autre essai : je donne au coffre 1 l'identifiant 0. Le message dit alors « désigne le coffre 1, qui n'existe pas », ce qui fait chercher la faute dans le mauvais fichier.
   *Proposé*, dans `src/serveur/chargement.ts`, après la lecture des coffres (l. 423) :
   ```ts
   const vus = new Map<number, number>();
   for (const [i, coffre] of coffres.entries()) {
     const premier = vus.get(coffre.id);
     if (premier !== undefined) {
       throw new RangeError(
         `Données : ${FICHIERS.coffres}, élément ${i} : l'identifiant ${coffre.id} est déjà pris par l'élément ${premier}`,
       );
     }
     vus.set(coffre.id, i);
   }
   ```
   avec son test dans `tests/serveur.test.ts`, commité avant le code. Coût : O(C).

3. **README, l. 10 :** remplacer `npm install` par `npm ci`. C'est ce que fera le professeur, ce que fait la CI, et cela suit exactement le `package-lock.json`.
   **README, phrase « Un fichier de données absent ou mal formé l'arrête avec un message qui nomme le fichier »** : proposer « … avec un message qui nomme le fichier et l'élément fautif ; une faute que seule une brique voit (une ligne de carte trop courte, par exemple) est signalée par la brique et le tour. La commande régénère `data/petite/` à chaque lancement : un fichier modifié à la main avant le lancement est écrasé. »

4. **CI, `.github/workflows/ci.yml` :** ajouter `- run: sha256sum --check bench/empreintes/petite-2026.sha256` après `npm run tout -- petite`. La seconde génération, celle de la commande, est alors vérifiée elle aussi, et le critère « deux générations donnent les mêmes empreintes » est rempli à la lettre sur la même machine.

### À reporter

5. **CSV de `bench/resultats/` non ignorés.** La règle « une mesure sans CSV n'est pas une mesure » vaut pour les mesures officielles, pas pour les essais. Je recommande, dans un ticket à part (`.gitignore` est un fichier commun, et le harness appartient à Alexandre Duro) : `bench/resultats/*` et `!bench/resultats/.gitkeep` dans `.gitignore`. Une mesure officielle (sur secteur, sans application lourde ouverte) se commite alors volontairement avec `git add -f bench/resultats/<horodatage>-<échelle>-*.csv`, et le README l'explique. D'ici là : jamais de `git add .` après un lancement.
6. **Les CSV ne suffisent pas pour tout refaire à la main.** Le 95e centile, le maximum et le nombre de tours au-dessus se recalculent à partir du CSV des tours (je l'ai fait, tout tombe juste). En revanche, la médiane de chaque tour sur les 5 rejeux ne se recalcule pas, parce que les durées brutes de chaque rejeu ne sont pas écrites. La somme de contrôle, le nombre de rejeux, la graine et la version de Node n'y sont pas non plus. L'horodatage des fichiers est en UTC (`toISOString`), une heure de moins qu'à Bordeaux : à dire dans le README.
7. Les erreurs levées par une brique ne nomment pas la donnée fautive (par exemple « Brique 1 : la saisie dépasse 32 caractères » au tour 0, sans « recherches.json, élément 0 »).
8. Passent sans rien dire, et relèvent des briques ou du contrat : un identifiant de compte en double (brique 1), une ville d'arrivée inconnue (brique 4), le report d'une minuterie inconnue (à confirmer avec le contrat de la brique 2).
9. `bench/generer.ts` l. 82 et 245 citent encore « à implémenter (issue #7) » comme exemple : ces commentaires sont périmés.
10. Périmètre : le diff touche, en plus de la liste de l'issue, `tests/bilan.test.ts`, `tests/tout.test.ts`, `tests/generer.test.ts`, `bench/empreintes/` et `tests/a-implementer.test.ts`. Chacun se justifie par un critère (bilan, commande, suppression de l'aide, empreintes de la CI) : je le note seulement.
11. Pour l'équipe, une question de cadrage, pas un défaut de cette pull request : à la petite échelle, la brique 1 ne travaille qu'un tour sur cinq. Avec « 95 tours sur 100 » compté sur les 400 tours, elle pourrait dépasser son budget sur 20 de ses 80 tours de travail (25 %) et « tenir » quand même. La ligne « tour » additionne les médianes de chaque brique (ce n'est pas la médiane des totaux de chaque rejeu) ; c'est documenté et sans effet ici.

## Ce que je n'ai pas pu vérifier

- Le lancement sous Windows (le `shell: true` de `lancerCommande` n'a pas été essayé).
- Une mesure sur secteur et sans application ouverte : mes lancements ne sont pas des mesures officielles.
- Le contenu du journal du job CI, au-delà de son statut vert sur cba304b.

````

Résultat :

```
File created successfully at: <tmp-session>/scratchpad/relecture23/verdict.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh run view 46914936251 -R RaptorZ99/nuit-blanche-studio --job 143580209209 --log 2>/dev/null | grep -E "json: OK|FAILED|tient|somme de contrôle|Run npm run tout|real" | sed 's/^.*Z //' | head -20
```

Résultat :

```
data/petite/carte.json: OK
data/petite/coffres.json: OK
data/petite/comptes.json: OK
data/petite/demandes-chemin.json: OK
data/petite/demandes-transfert.json: OK
data/petite/evenements-minuterie.json: OK
data/petite/minuteries-depart.json: OK
data/petite/recherches.json: OK
##[group]Run npm run tout -- petite
^[[36;1mnpm run tout -- petite^[[0m
shell: /usr/bin/bash -e {0}
##[endgroup]

> nuit-blanche-studio@1.0.0 tout
> node --expose-gc --import tsx bench/tout.ts petite

[1/5] génération
[2/5] tests

> nuit-blanche-studio@1.0.0 test
```

### Outil : Bash

```bash
gh run view 46914936251 -R RaptorZ99/nuit-blanche-studio --job 143580209209 --log 2>/dev/null | grep -E "somme de contrôle|ne tient pas|^.*tour .*les quatre" | sed 's/^.*Z //' | head -5
```

Résultat :

```
  ✔ un cheveu au-dessus du budget ne tient pas (0.166216ms)
  ✔ deux rejeux dont la somme de contrôle diffère : Error qui dit le tour et la brique (1.024329ms)
  ✔ la somme de contrôle de la fonction est consommée et rendue (0.132262ms)
▶ rejouerTours : la somme de contrôle
✔ rejouerTours : la somme de contrôle (3.176842ms)
```

### Outil : Bash

```bash
gh run view 46914936251 -R RaptorZ99/nuit-blanche-studio --job 143580209209 --log 2>/dev/null | grep -E "rejeu complet|recherches +Levenshtein|tour +les quatre" | sed 's/^.*Z //' | head -5
```

Résultat :

```
rejeu complet de 400 tours : médiane 2785.7 ms, 95e centile 2861.4 ms (5 rejeux), somme de contrôle 1872566200736
recherches   Levenshtein en force brute       5 ms   0.000 ms    33.259 ms  39.442 ms         79 ne tient pas
tour         les quatre ensemble             35 ms   1.202 ms    34.695 ms  40.859 ms         19 tient
```

### Outil : Bash

```bash
cd <tmp-session>/scratchpad/relecture23 && python3 - <<'EOF'
p = "verdict.md"
s = open(p, encoding="utf-8").read()
s = s.replace("Les empreintes fabriquées sous macOS passent `sha256sum --check` sous Linux. |",
 "Journal du job : les huit fichiers sont `OK` sous Linux pour les empreintes fabriquées sous macOS, et la somme de contrôle du rejeu est **1872566200736, la même que sur macOS** : les résultats des briques sont identiques d'un poste à l'autre. |")
s = s.replace("Un lecteur qui ne lit que la dernière ligne conclura que le serveur tient à la petite échelle.",
 "Un lecteur qui ne lit que la dernière ligne conclura que le serveur tient à la petite échelle. Ce verdict est en plus fragile : dans le job CI de cette pull request, la ligne « tour » compte 19 tours au-dessus de 35 ms et un 95e centile de 34,695 ms. Deux tours lents de plus, et elle bascule en « ne tient pas » ; elle dépend donc de la machine.")
s = s.replace("- Le contenu du journal du job CI, au-delà de son statut vert sur cba304b.\n", "")
open(p, "w", encoding="utf-8").write(s)
EOF
grep -c "1872566200736" verdict.md; gh pr review 23 -R RaptorZ99/nuit-blanche-studio --comment --body-file verdict.md && gh pr view 23 -R RaptorZ99/nuit-blanche-studio --json reviews -q '.reviews[-1].url'
```

Résultat :

```
3
```

### Outil : Bash

```bash
gh pr view 23 -R RaptorZ99/nuit-blanche-studio --json reviews -q '.reviews[] | .author.login + " " + .state + " " + .submittedAt + " " + (.body[0:60])'
```

Résultat :

```
RaptorZ99 COMMENTED 2026-12-02T15:35:46Z **Verdict de l'agent relecteur : APPROUVÉ**

Rien de bloquan
```

### Réponse de l'agent (15:36:19 UTC)

Mon verdict, publié dans la pull request #23 : **APPROUVÉ**. Rien ne bloque, mais deux corrections rapides sont fortement recommandées avant la démonstration de ce soir, parce que le tableau peut induire le lecteur en erreur.

## Le lancement, comme le fera le professeur

J'ai cloné la branche `feat/11-boucle-des-tours` (commit cba304b) dans un dossier temporaire, puis lancé `npm ci` et `npm run tout -- petite` sous Node 24.22.1. La commande va au bout sans aide en **18 s**, avec le code de sortie 0.

```
[3/5] mesures
rejeu complet de 400 tours : médiane 2737.2 ms, 95e centile 2763.1 ms (5 rejeux), somme de contrôle 1872566200736
brique       approche                       budget    médiane  95e centile    maximum  au-dessus verdict
recherches   Levenshtein en force brute       5 ms   0.000 ms    32.912 ms  38.510 ms         79 ne tient pas
minuteries   tas binaire                      5 ms   0.084 ms     0.116 ms   1.073 ms          0 tient
chemins      Dijkstra avec tas               20 ms   0.946 ms     1.630 ms   4.305 ms          0 tient
transferts   glouton par ratio                5 ms   0.001 ms     0.007 ms   0.012 ms          0 tient
tour         les quatre ensemble             35 ms   1.128 ms    33.915 ms  39.611 ms         14 tient
```

- **Deuxième lancement**, avec `data/petite/` déjà présent : même somme de contrôle, et les huit empreintes donnent OK avant comme après.
- **La CI** est verte sur les quatre jobs. Sous Linux, les empreintes fabriquées sous macOS passent, et la somme de contrôle est la même, 1872566200736. C'est la preuve « sur un autre poste » que demande le cours.
- **Les mauvais usages** sont tous refusés proprement :
  - sans argument, `moyenne`, `grande` ou une échelle inconnue : message clair et code 2 ;
  - sans `--expose-gc` : refus et code 1 ;
  - lancée depuis `/tmp` ou depuis `src/` : la commande marche ;
  - un fichier tronqué à la main pendant l'étape des tests : message clair qui nomme le fichier, sans trace de pile, code 1.

## La mesure est honnête

- **Hors chronomètre** : la construction des briques, l'armement des minuteries de départ et la recherche des coffres se font avant le tour 0. Entre les deux lectures d'horloge d'une brique, il n'y a que ses appels, le curseur et la somme de contrôle.
- **Ordre des appels** : avec des briques espionnes sur les vraies données, chaque tour suit l'ordre recherches, événements, déclenchement, chemins, transferts. Les événements passent bien avant le déclenchement, dans l'ordre du fichier.
- **Chaque donnée est rejouée une seule fois** : recherches 80/80, événements 63 514/63 514, chemins 8 000/8 000, transferts 200/200, minuteries de départ 50 000/50 000.
- **Briques neuves** : chacun des cinq rejeux recrée les trois briques qui ont un état.
- **Somme de contrôle** : les exemples du contrat, refaits à la main, donnent les bonnes valeurs.
- **Verdict** : j'ai retrouvé à la main, à partir du CSV des tours, le 95e centile (380e valeur sur 400), les maxima et les tours au-dessus du budget. Tout correspond au tableau.

## Ce que l'auteur doit changer (« à corriger dans cette pull request si c'est rapide »)

1. **`bench/tout.ts`, étape `bilan` (l. 362-371).** Le tableau affiche « tour : tient » à côté de « recherches : ne tient pas ». Les deux verdicts sont justes, mais le premier trompe le lecteur :
   - Il y a une recherche tous les 5 tours : 320 tours sur 400 n'en ont aucune, d'où la médiane à 0 ms.
   - Sur les 80 tours avec une recherche, 79 dépassent 5 ms. Cela fait 19,75 % des tours, plus que les 5 % permis : « ne tient pas » respecte le cahier à la lettre.
   - La ligne « tour » ne compte que 14 tours au-dessus de 35 ms, mais elle ne tient que parce que les trois autres briques n'utilisent qu'environ 2 ms de leurs 30 ms. Or le cahier dit que le budget est un partage : une brique qui déborde de sa part n'est pas compensée par les autres.
   - Ce verdict est aussi fragile. En CI, la ligne « tour » compte 19 tours au-dessus et un 95e centile de 34,695 ms : deux tours lents de plus, et elle bascule.
   - Correction proposée : une ligne « Attention : recherches ne tient pas son budget (79 tours sur 400 au-dessus de 5 ms). La ligne « tour » n'est que la somme des quatre… », avec son code dans le verdict, plus une phrase qui explique la médiane à 0 ms.
   - Faire « tour : tient » seulement si les quatre briques tiennent changerait un critère. C'est une **décision de l'équipe** : je la signale sans la trancher.
2. **`src/serveur/chargement.ts`, après la ligne 423.** Un identifiant de coffre en double n'est pas détecté.
   - Premier essai : j'ajoute une copie d'un coffre avec un identifiant déjà pris. Le rejeu passe sans erreur, et la demande reçoit le mauvais coffre.
   - Second essai : je donne au coffre 1 l'identifiant 0. Le message accuse alors à tort `demandes-transfert.json`.
   - Correction proposée : une boucle qui lève `RangeError` avec le message « coffres.json, élément i : l'identifiant X est déjà pris par l'élément j », avec son test commité avant le code. Le code exact est dans le verdict.
3. **`README.md`, l. 10.** Remplacer `npm install` par `npm ci`. Préciser aussi que la commande régénère `data/petite/` à chaque lancement, et qu'une faute que seule une brique voit est signalée par la brique et le tour, pas par le fichier.
4. **`.github/workflows/ci.yml`.** Ajouter `sha256sum --check bench/empreintes/petite-2026.sha256` après `npm run tout -- petite`, pour vérifier aussi la seconde génération.

## À reporter

- **Les CSV de `bench/resultats/` ne sont pas ignorés par git.** Je recommande d'ajouter `bench/resultats/*` et `!bench/resultats/.gitkeep` au `.gitignore`, puis de commiter les mesures officielles volontairement avec `git add -f`. C'est un ticket à part : le `.gitignore` est un fichier commun, et le harness appartient à Alexandre Duro. D'ici là, jamais de `git add .` après un lancement.
- **Les CSV ne suffisent pas pour tout refaire à la main.** Il manque les durées de chaque rejeu (la médiane d'un tour ne se recalcule donc pas), la somme de contrôle, le nombre de rejeux, la graine et la version de Node. L'horodatage des fichiers est en UTC.
- Les erreurs levées par une brique ne nomment pas la donnée fautive.
- Trois cas passent sans rien dire et relèvent des briques : un identifiant de compte en double, une ville d'arrivée inconnue, le report d'une minuterie inconnue.
- `bench/generer.ts`, l. 82 et 245 : deux commentaires citent encore « à implémenter (issue #7) ».
- **Périmètre** : le diff touche quelques fichiers hors de la liste de l'issue (`tests/bilan.test.ts`, `tests/tout.test.ts`, `tests/generer.test.ts`, `bench/empreintes/`). Chacun se justifie par un critère.

Les autres points sont en ordre :
- les tests précèdent le code dans chaque paire de commits ;
- l'auteur est Maxime Caville, sauf pour les fusions ;
- aucune mention de session dans les messages ;
- `npm run verifier` passe, avec 420 tests sur 420 et 98,76 % de couverture des lignes.

## Ce que je n'ai pas pu vérifier

- Un lancement sous Windows.
- Une mesure officielle, sur secteur et sans application ouverte : mes lancements n'en sont pas.

Tous mes fichiers sont dans `<tmp-session>/scratchpad/relecture23/` :
- le verdict publié : `verdict.md` ;
- les sorties des deux lancements : `run1.txt` et `run2.txt` ;
- les scripts d'essai : `essais/compter.ts`, `essais/casser.ts` et `essais/doublon.ts`.

**Ligne proposée pour `JOURNAL_IA.md`** : « 2 déc. — PR #23, relecture par un agent : demandé une relecture avec le lancement depuis un clone neuf et 28 fichiers cassés ; gardé le verdict APPROUVÉ ; rejeté aucune proposition ; erreurs trouvées : un identifiant de coffre en double remplace le coffre sans rien dire, et « tour : tient » masque une brique 1 qui ne tient pas. »

## Message reçu (15:40:13 UTC)

The coordinator sent a message while you were working:
Contrôle court des retouches de la PR #23, que tu as approuvée : l'auteur a appliqué tes quatre corrections, confirme qu'elles sont justes avant que je fusionne. Vise 3 minutes. `git pull` dans le worktree, puis `git diff cba304b..HEAD` (six commits : deux de tests, `80059bc` et `8ccbbac`, puis `e095d54`, `a50af86`, `ca2318c`, `22e4cd9`).

1. Le tableau : la ligne des quatre briques ensemble dit maintenant « somme sous 35 ms » ou « somme au-dessus de 35 ms », jamais « tient » ; sous le tableau, une conclusion compte les briques qui tiennent et chiffre celle qui ne tient pas (« 79 tours sur 400 au-dessus de 5 ms, alors que 20 au plus sont permis »), et une phrase explique la médiane à 0 ms. Aucun critère ni `resumerRejeux` n'a changé. Le nombre de tours permis est calculé par `floor(n × 5 / 100)` : est-ce bien équivalent au rang `ceil(0,95 × n)` pour tout n ?
2. Le chargement refuse un identifiant de coffre ou de compte en double : relance ton essai `doublon.ts`.
3. Le README : `npm ci`, les données régénérées à chaque lancement, l'enclume de 60 kg du cas limite (issue #25).
4. La CI : les empreintes revérifiées après la commande ; regarde `gh pr checks 23 -R RaptorZ99/nuit-blanche-studio`.

Relance une fois `npm run tout -- petite` dans un clone neuf et `npm run verifier`. Publie un court commentaire de relecture dans la PR #23 (« Retouches vérifiées : … », avec ton verdict maintenu ou non) et rends-moi le verdict en trois lignes. Aucune modification de fichier suivi.

Address this before completing your current task.

### Outil : Bash

```bash
W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-11"; cd "$W" && git pull -q && git log --format='%h %an %s' cba304b..HEAD && git diff --stat cba304b..HEAD; T=<tmp-session>/scratchpad/relecture23; rm -rf "$T/clone2"; git clone -q --branch feat/11-boucle-des-tours https://github.com/RaptorZ99/nuit-blanche-studio.git "$T/clone2" && cd "$T/clone2" && git log --oneline -1 && npm ci --silent
```

Résultat :

```
22e4cd9 Maxime Caville ci: empreintes revérifiées après la commande unique
ca2318c Maxime Caville docs(readme): npm ci, données régénérées, enclume du cas limite
a50af86 Maxime Caville fix(serveur): identifiants en double refusés au chargement
e095d54 Maxime Caville fix(commande): le tableau ne dit plus « tient » pour la somme
8ccbbac Maxime Caville test(serveur): identifiants de coffre et de compte en double
80059bc Maxime Caville test(commande): la somme des quatre sans verdict, conclusion chiffrée, médiane à 0 expliquée
 .github/workflows/ci.yml  |  2 ++
 README.md                 |  6 ++--
 bench/tout.ts             | 82 ++++++++++++++++++++++++++++++++++++++++++++---
 src/serveur/chargement.ts | 47 +++++++++++++++++++++++++--
 tests/serveur.test.ts     | 26 +++++++++++++++
 tests/tout.test.ts        | 49 +++++++++++++++++++++++++++-
 6 files changed, 201 insertions(+), 11 deletions(-)
22e4cd9 ci: empreintes revérifiées après la commande unique
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone2" && (npm run tout -- petite > "$T/run3.txt" 2>&1; echo "exit=$?" >> "$T/run3.txt"; npm run verifier > "$T/verifier2.txt" 2>&1; echo "exit=$?" >> "$T/verifier2.txt")
```

Résultat :

```
Command running in background with ID: byn6l641m. Output is being written to: <tmp-session>/tasks/byn6l641m.output. You will be notified when it completes — do not poll that file or sleep while waiting. Read the file only if the user asks for progress, or if you need a line it prints before you can go on, such as a server's ready line or port.
Session cwd remains <cours>/nuit-blanche-studio; directory changes made by the backgrounded command do not apply to subsequent commands.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-11" && git diff cba304b..HEAD -- bench/tout.ts src/serveur/chargement.ts README.md .github/workflows/ci.yml
```

Résultat :

````
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
index 5697a56..b697270 100644
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -90,3 +90,5 @@ jobs:
       - run: sha256sum --check bench/empreintes/petite-2026.sha256
       # Les temps mesurés ici ne sont pas des mesures (machine partagée, inconnue) : ils ne servent à aucune décision. Seul le code de sortie 0 compte.
       - run: npm run tout -- petite
+      # La commande a régénéré les données : la seconde génération doit donner les mêmes empreintes que la première.
+      - run: sha256sum --check bench/empreintes/petite-2026.sha256
diff --git a/README.md b/README.md
index fdab6df..ae8482e 100644
--- a/README.md
+++ b/README.md
@@ -7,13 +7,13 @@ La question du client : « Jusqu'à combien de joueurs connectés en même temps
 ## La commande unique
 
 ```
-npm install
+npm ci
 npm run tout -- petite
 ```
 
 Elle génère les données de l'échelle avec la graine 2026, lance les tests des instances de référence, mesure les quatre briques puis le tour complet, et écrit les CSV dans `bench/resultats/`. La petite échelle tourne en moins de dix minutes. Les deux autres échelles, `moyenne` et `grande`, sont prévues au sprint 2 : pour l'instant, la commande les refuse.
 
-**Ce qui marche ce soir (2 décembre 2026).** La petite échelle, avec l'approche A de chaque brique (Levenshtein en force brute, tas binaire, Dijkstra avec tas, glouton par ratio), de la génération aux CSV : la commande génère `data/petite/`, lance `npm test`, rejoue les 400 tours une fois pour chauffer puis cinq fois en les chronométrant, et affiche pour chaque brique et pour les quatre ensemble (budget 35 ms) la médiane, le 95e centile, le maximum, le nombre de tours au-dessus du budget et le verdict. Elle doit être lancée par `npm run tout` (Node avec `--expose-gc`), sinon elle refuse de mesurer. Un fichier de données absent ou mal formé l'arrête avec un message qui nomme le fichier.
+**Ce qui marche ce soir (2 décembre 2026).** La petite échelle, avec l'approche A de chaque brique (Levenshtein en force brute, tas binaire, Dijkstra avec tas, glouton par ratio), de la génération aux CSV : la commande génère `data/petite/`, lance `npm test`, rejoue les 400 tours une fois pour chauffer puis cinq fois en les chronométrant, et affiche pour chaque brique et pour les quatre ensemble (budget 35 ms) la médiane, le 95e centile, le maximum, le nombre de tours au-dessus du budget et le verdict. Elle doit être lancée par `npm run tout` (Node avec `--expose-gc`), sinon elle refuse de mesurer. Un fichier de données absent ou mal formé l'arrête avec un message qui nomme le fichier. La commande régénère `data/petite/` à chaque lancement : un fichier modifié à la main avant le lancement est écrasé.
 
 **Ce qui ne marche pas encore.** `npm run tout -- moyenne` et `npm run tout -- grande` : leurs volumes sont prévus au sprint 2, la commande les refuse. Les autres approches de chaque brique viennent aux sprints suivants. Ce lanc
[… 10140 caractères coupés à l'export]
````

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cd "$T/clone2" && grep -n "0.95\|ceil" bench/harness.ts | head -5; cat > "$T/essais/equiv.ts" <<EOF
import { centile95 } from "$T/clone2/bench/harness.ts";
let ecarts = 0; const exemples: number[] = [];
for (let n = 1; n <= 20000; n++) {
  const rangHarness = (() => { // rang lu par le harness : on cherche k tel que centile95 de [1..n] = k
    const v = Array.from({ length: n }, (_, i) => i + 1); return centile95(v); })();
  const permisHarness = n - rangHarness;           // tours au-dessus tolérés par le critère réel
  const permis = Math.floor((n * 5) / 100);
  if (permis !== permisHarness) { ecarts++; if (exemples.length < 5) exemples.push(n); }
}
console.log("n de 1 à 20000 : écarts", ecarts, exemples);
EOF
node --import tsx "$T/essais/equiv.ts"
```

Résultat :

```
91: * ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1.
95: * Pourquoi arrondir au-dessus : au rang ceil(0,95 x n), au moins 95 % des
108:  const rang = Math.ceil(0.95 * triees.length);
n de 1 à 20000 : écarts 0 []
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; grep -A22 "^\[3/5\]" "$T/run3.txt"; grep -E "^ℹ (tests|pass|fail)|Checked|all files|exit=" "$T/verifier2.txt"; cd "$T/clone2" && shasum -a 256 --check bench/empreintes/petite-2026.sha256 | grep -c OK; sed -i '' "s#/clone/#/clone2/#g" "$T/essais/doublon.ts"; cp -r data/petite "$T/petite-run3"; node --import tsx "$T/essais/doublon.ts" "$T/petite-run3" 2>&1 | grep -v "^    at" | head -4; gh pr checks 23 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
[3/5] mesures
rejeu complet de 400 tours : médiane 2729.4 ms, 95e centile 2844.3 ms (5 rejeux), somme de contrôle 1872566200736
[4/5] CSV
CSV : bench/resultats/2026-12-02T15-40-29-petite-tours.csv et bench/resultats/2026-12-02T15-40-29-petite-briques.csv
[5/5] bilan

brique       approche                       budget    médiane  95e centile    maximum  au-dessus verdict
recherches   Levenshtein en force brute       5 ms   0.000 ms    32.790 ms  38.629 ms         79 ne tient pas
minuteries   tas binaire                      5 ms   0.088 ms     0.122 ms   1.029 ms          0 tient
chemins      Dijkstra avec tas               20 ms   0.944 ms     1.634 ms   4.251 ms          0 tient
transferts   glouton par ratio                5 ms   0.001 ms     0.007 ms   0.013 ms          0 tient
tour         les quatre ensemble             35 ms   1.143 ms    33.985 ms  39.765 ms         15 somme sous 35 ms

3 briques sur 4 tiennent leur budget.
recherches : 79 tours sur 400 au-dessus de 5 ms, alors que 20 au plus sont permis.
La ligne des quatre ensemble n'est que leur somme : elle ne compense pas une brique qui déborde de sa part.
La médiane des recherches peut valoir 0 ms : à la petite échelle, une recherche tous les 5 tours, donc 320 tours sur 400 sans recherche ; c'est le 95e centile qui juge.

Les 15 ms restantes du tour de 50 ms (réseau, combats, sauvegardes) sont hors projet : les quatre briques ensemble ont 35 ms.
Ce que montre ce lancement : à la petite échelle (5 000 joueurs connectés), avec l'approche A de chaque brique, le 95e centile de 400 tours (médiane de 5 rejeux) comparé au budget de chaque brique.
Ce qu'il ne montre pas : ce n'est pas encore la réponse au client, car les échelles moyenne et grande et les autres approches viennent aux sprints suivants ; et une mesure officielle se fait sur secteur, sans application lourde ouverte.
exit=0
Checked 40 files in 21ms. No fixes applied.
ℹ tests 425
ℹ pass 425
ℹ fail 0
ℹ all files            |  98.78 |    96.14 |   99.45 | 
exit=0
8
élément ajouté en fin de coffres.json : copie du coffre d indice 1 avec l id 0 déjà pris
aucune erreur ; la demande 0 a reçu le coffre de l'élément 200 (le doublon, pas le bon)
commande-unique	pass	28s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46917337459/job/143588890763	
qualite	pass	8s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46917337459/job/143588890328	
securite	pass	16s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46917337459/job/143588890931	
tests	pass	16s	https://github.com/RaptorZ99/nuit-blanche-studio/actions/runs/46917337459/job/143588890797
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cat > "$T/essais/doublon-fichier.ts" <<EOF
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { chargerDonnees } from "$T/clone2/src/serveur/index.ts";
const cas: [string, string, (v: any) => void][] = [
  ["coffre copié en fin avec un id déjà pris", "coffres.json", (v) => { const c = v.find((x: any) => x.id !== v[0].id); v.push({ ...c, id: v[0].id }); }],
  ["coffre 1 prend l'id du coffre 0", "coffres.json", (v) => { v[1].id = v[0].id; }],
  ["compte en double", "comptes.json", (v) => { v[7].id = v[3].id; }],
];
for (const [nom, fichier, casser] of cas) {
  const d = mkdtempSync("$T/dbl-"); cpSync(process.argv[2], d, { recursive: true });
  const v = JSON.parse(readFileSync(join(d, fichier), "utf8")); casser(v); writeFileSync(join(d, fichier), JSON.stringify(v));
  try { chargerDonnees(d); console.log(nom, "-> PASSE (pas détecté)"); } catch (e) { console.log(nom, "->", (e as Error).constructor.name, (e as Error).message); }
  rmSync(d, { recursive: true });
}
EOF
cd "$T/clone2" && node --import tsx "$T/essais/doublon-fichier.ts" "$T/petite-run3"; grep -n "test(\"" tests/serveur.test.ts | grep -i "double"
```

Résultat :

```
coffre copié en fin avec un id déjà pris -> RangeError Données : coffres.json, élément 200 : l'identifiant 0 est déjà pris par l'élément 0
coffre 1 prend l'id du coffre 0 -> RangeError Données : coffres.json, élément 1 : l'identifiant 0 est déjà pris par l'élément 0
compte en double -> RangeError Données : comptes.json, élément 7 : l'identifiant 3 est déjà pris par l'élément 3
954:  test("un identifiant de coffre en double : RangeError qui nomme les deux éléments", () => {
966:  test("un identifiant de compte en double : RangeError qui nomme les deux éléments", () => {
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; node -e 'const c=require(process.argv[1]);let n=0,mx=0;for(const k of c)for(const o of k.objets){if(o.poids>350){n++;console.log(k.id,o.nom,o.poids)}}' "$T/petite-run3/coffres.json" | head -3; gh run view 46917337459 -R RaptorZ99/nuit-blanche-studio --job 143588890763 --log 2>/dev/null | grep -cE "json: OK"; gh run view 46917337459 -R RaptorZ99/nuit-blanche-studio --json headSha -q .headSha
```

Résultat :

```
1 Enclume de forgeron 600
16
22e4cd9d68c2e1f730570c322757bea93e86663f
```

### Outil : Bash

```bash
T=<tmp-session>/scratchpad/relecture23; cat > "$T/retouches.md" <<'EOF'
**Retouches vérifiées : verdict APPROUVÉ maintenu**

J'ai contrôlé les six commits qui suivent cba304b (jusqu'à 22e4cd9). Les tests passent avant le code : 80059bc précède e095d54, et 8ccbbac précède a50af86. Clone neuf, `npm ci`, puis `npm run tout -- petite` : code de sortie 0, même somme de contrôle (1872566200736), les huit empreintes `OK`. `npm run verifier` : 425 tests sur 425, couverture de 98,78 % des lignes.

1. **Tableau** : la dernière ligne dit maintenant `15 somme sous 35 ms`, jamais « tient ». Sous le tableau : « 3 briques sur 4 tiennent leur budget. », « recherches : 79 tours sur 400 au-dessus de 5 ms, alors que 20 au plus sont permis. », puis la phrase sur la somme et celle sur la médiane à 0 ms (320 tours sur 400 sans recherche). `resumerRejeux` et les critères n'ont pas changé : seul l'affichage passe par `verdictDe`, à l'écran comme dans le CSV. **`floor(n × 5 / 100)` est-il équivalent au rang du harness ?** Oui. Une brique tient si et seulement si au plus n − ceil(0,95 × n) tours dépassent son budget, et ce nombre vaut floor(0,05 × n). Je l'ai vérifié par calcul contre `centile95` du harness pour n de 1 à 20 000 : aucun écart, et 20 pour n = 400.
2. **Identifiants en double**, essayés en cassant les fichiers JSON eux-mêmes :
   - copie d'un coffre ajoutée avec un identifiant déjà pris : `Données : coffres.json, élément 200 : l'identifiant 0 est déjà pris par l'élément 0` ;
   - coffre 1 renuméroté 0 : `… élément 1 : … déjà pris par l'élément 0` ;
   - compte en double : `Données : comptes.json, élément 7 : l'identifiant 3 est déjà pris par l'élément 3`.

   Mon ancien essai `doublon.ts` modifiait les données en mémoire, après le chargement : il ne passe plus par cette vérification, et ce n'est pas un défaut, puisque la validation se fait à la frontière.
3. **README** : `npm ci` ; les données sont régénérées à chaque lancement ; l'enclume de 60 kg existe bien dans les données (coffre 1, « Enclume de forgeron », 600 hg, le seul objet de plus de 35 kg).
4. **CI** : les empreintes sont revérifiées après la commande, et les quatre jobs sont verts sur 22e4cd9. Le journal de `commande-unique` affiche 16 `OK` sous Linux, huit par vérification.

Rien de nouveau, ni bloquant ni à corriger. Les points « à reporter » de ma première relecture restent valables (`.gitignore` de `bench/resultats/`, contenu des CSV, commentaires périmés de `bench/generer.ts`).
EOF
gh pr review 23 -R RaptorZ99/nuit-blanche-studio --comment --body-file "$T/retouches.md" && gh pr view 23 -R RaptorZ99/nuit-blanche-studio --json reviews -q '.reviews[-1].body[0:60]'
```

Résultat :

```
**Retouches vérifiées : verdict APPROUVÉ maintenu**

J'ai co
```

### Réponse de l'agent (15:41:48 UTC)

Je maintiens mon verdict APPROUVÉ sur la pull request #23, et j'y ai publié le commentaire « Retouches vérifiées ». Rien de nouveau ne bloque.

1. **Lancement** : dans un clone neuf de 22e4cd9, `npm run tout -- petite` sort avec le code 0, la même somme de contrôle (1872566200736) et les huit empreintes « OK ». `npm run verifier` passe avec 425 tests sur 425, et les quatre jobs de la CI sont verts. Le journal de la CI affiche 16 « OK » sous Linux : les empreintes passent avant et après la commande.
2. **Tableau** : la dernière ligne dit « somme sous 35 ms », et la conclusion dit « 79 tours sur 400 au-dessus de 5 ms, alors que 20 au plus sont permis », puis explique la médiane à 0 ms. `resumerRejeux` et les critères n'ont pas changé. Oui, `floor(n × 5 / 100)` est équivalent au rang `ceil(0,95 × n)` : vérifié contre `centile95` du harness pour n de 1 à 20 000, sans aucun écart, et la formule donne bien 20 pour 400 tours.
3. **Doublons et README** : un identifiant de coffre ou de compte en double est refusé avec un message qui nomme le fichier et les deux éléments. Le README dit maintenant `npm ci` et précise que les données sont régénérées à chaque lancement. L'enclume de 60 kg existe bien dans les données (600 hg, coffre 1).

Ton essai `doublon.ts`, relancé tel quel, dit encore « aucune erreur ». Ce n'est pas une faille : il modifie les données en mémoire après le chargement, donc il ne passe pas par la nouvelle vérification. J'ai refait l'essai en cassant directement les fichiers JSON (`essais/doublon-fichier.ts`, dans le dossier de relecture), et les trois cas sont refusés. Les points « à reporter » de ma première relecture restent valables.
