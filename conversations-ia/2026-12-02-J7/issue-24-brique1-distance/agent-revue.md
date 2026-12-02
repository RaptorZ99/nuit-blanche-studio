# Conversation IA - agent relecteur (Claude Opus 5.5)

- Agent : agent relecteur (Claude Opus 5.5)
- Effort : high
- Issue : #24 - Brique 1 : distanceLevenshtein rend undefined sans erreur au-delà de 32 caractères
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:56:22 UTC)

Tu es l'**agent relecteur** de la pull request #18 (issue #3, brique 1 : retrouver un joueur par son pseudo) du dépôt `RaptorZ99/nuit-blanche-studio`. Tu démarres sans contexte et tu n'es l'auteur de rien. Ta relecture est la « validation gate » avant fusion. Le temps est compté : vise 8 minutes.

Lis d'abord en entier les règles communes, qui disent ce qu'est le projet, ce que fait un agent relecteur, comment publier ton verdict et ce que tu dois me rendre :
`<tmp-session>/scratchpad/briefs/regles-communes-agents.md`

## Où regarder

Worktree de la branche `feat/3-brique1-recherche` : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3` (chemin avec espaces : guillemets). Tu ne modifies aucun fichier suivi, tu ne commites rien, tu ne pousses rien. Tes essais jetables vont dans un dossier temporaire hors du dépôt (tu peux y importer le code par son chemin absolu).

La branche part de celle du contrat (issue #2, pas encore fusionnée) : la pull request montre donc aussi les commits du contrat. **Tu ne relis que `src/brique1-recherche/` et `tests/brique1.test.ts`** (commits `85a05ba` et `af5cdcc`) ; le contrat a son propre relecteur. Si tu vois une faute dans le contrat, signale-la sans la compter contre cette pull request.

## Ce que tu fais

1. `gh issue view 3 -R RaptorZ99/nuit-blanche-studio` (critères d'acceptation), la partie brique 1 de `src/contrat.ts`, `FICHE_DE_CADRAGE.md` §4 brique 1, `CLAUDE.md` (pièges de la brique 1).
2. **Refais l'instance de référence à la main avant de lire les résultats attendus.** Dans `tests/brique1.test.ts`, ne lis d'abord que les données : les 15 comptes et les 6 saisies. Pour chaque saisie, calcule toi-même la distance de Levenshtein (sur les minuscules ; ajouter, retirer, remplacer coûtent 1 ; deux lettres inversées coûtent 2) aux pseudos qui comptent, et l'ordre des 10 propositions (distance, puis pseudo en minuscules, puis identifiant). L'auteur dit lui-même que certaines distances de second rang ne sont justifiées en commentaire que par une borne : recalcule celles-là en priorité, avec la table complète si besoin. Puis compare avec ce que l'auteur attend. Dis si l'instance contient bien ce que la fiche demande : Brumelame et Brumelamme, xX_Kraken_Xx, des majuscules ; une saisie exacte, une lettre oubliée, deux lettres inversées, une majuscule différente, une décoration oubliée, une introuvable. Le résultat de « Kraken » (le bon compte seulement 8e) est-il juste ?
3. **Cherche à casser la brique** (`src/brique1-recherche/levenshtein.ts`) : les deux rangées partagées par tout le fichier posent-elles un problème (deux chercheurs créés l'un après l'autre, recherches entrelacées, saisie de 32 caractères contre pseudo de 16, saisie plus courte puis plus longue) ? Compare la distance à une version naïve à toi (toute la table) sur des milliers de mots tirés avec une graine fixe. Essaie : saisie vide, un caractère, 32 et 33 caractères, caractères accentués, émojis (une paire de substitution compte-t-elle pour un ou deux ?), espaces, casse turque (`İ`), saisie qui n'est pas une chaîne ; comptes vides, 1 compte, 10, 11, doublons de pseudo à la casse près, identifiants énormes, compte `null`, pseudo de 2 ou 17 caractères. L'ordre des ex æquo est-il toujours celui du contrat ? Une astuce évite-t-elle de calculer une distance (ce serait hors cadrage : la fiche veut la force brute) ?
4. Vérifie chaque critère d'acceptation, les messages d'erreur contre le contrat, les commentaires pédagogiques et les complexités annoncées (dont l'ordre de grandeur pour 50 000 comptes), l'ordre des commits (le test avant le code), qu'aucun fichier hors du dossier de l'issue n'a changé dans ces deux commits, et que `npm run verifier` passe.

Publie ton verdict dans la pull request #18 et rends-moi le verdict, les problèmes bloquants avec fichier et ligne, les améliorations, et ce que tu n'as pas pu vérifier.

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
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git log --oneline -8 && git show --stat 85a05ba af5cdcc | grep -E '^commit|\|' && gh issue view 3 -R RaptorZ99/nuit-blanche-studio
```

Résultat :

```
af5cdcc feat(brique1): Levenshtein en force brute
75a05cb Merge commit '5f1a713' into feat/3-brique1-recherche
85a05ba test(brique1): instance de référence et cas limites
5f1a713 fix(socle): tests lancés par Node sans tsx, pour une couverture juste
b16c775 Merge remote-tracking branch 'origin/main' into feat/2-contrat-briques-vides
26594fa feat(contrat): contrat des briques, aléa à graine, fonctions vides
95bcc25 fix(socle): couverture comptée sur le code, pas sur les commentaires
acaa147 Fusion de la PR #13 : socle TypeScript, npm test, règles de contribution et CI (#1)
commit 85a05ba49689ad9dbb93a5fc63ab5b2b57f38325
 tests/brique1.test.ts | 599 ++++++++++++++++++++++++++++++++++++++++++++++++++
commit af5cdcc97f2145c5fc1114048665c0d4f5739f4b
 src/brique1-recherche/index.ts       |  11 +-
 src/brique1-recherche/levenshtein.ts | 260 +++++++++++++++++++++++++++++++++++
title:	Brique 1 : instance de référence, puis Levenshtein en force brute
state:	OPEN
author:	RaptorZ99 ([nom affiché])
labels:	brique 1
comments:	0
assignees:	RaptorZ99 ([nom affiché])
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	3
--
## Contexte

Brique 1, « Retrouver un joueur par son pseudo » (`FICHE_DE_CADRAGE.md` §4, `CAHIER_DES_CHARGES.md`). Ticket du sprint 1 : « L'instance de référence de la brique 1 et son test », fini quand « le test échoue tant que la brique n'existe pas ». J7 demande en plus une approche branchée ce soir.

## Objectif

L'instance de référence et son test d'abord, puis l'approche A de la fiche : la distance de Levenshtein en force brute, contre tous les pseudos.

## Critères d'acceptation

- `tests/brique1.test.ts` porte l'instance de référence de la fiche : 15 comptes, dont deux pseudos à une lettre près (Brumelame et Brumelamme), un pseudo décoré (xX_Kraken_Xx) et des majuscules ; 6 saisies : une exacte, une lettre oubliée, deux lettres inversées, une majuscule différente, une décoration oubliée, une introuvable.
- Les résultats attendus sont calculés à la main : pour chaque saisie, les propositions et leurs distances, avec le calcul écrit en commentaire. Le relecteur les recalcule sans regarder ceux de l'auteur.
- Le test échoue tant que la brique est vide (preuve dans le commit `test:`).
- Cas limites testés : une saisie d'une seule lettre, une saisie introuvable, moins de 10 comptes, aucun compte, des distances égales (l'ordre du contrat départage), saisie vide, saisie trop longue, saisie qui n'est pas une chaîne.
- L'approche A est dans `src/brique1-recherche/` et respecte `src/contrat.ts` sans le modifier. La distance de Levenshtein est pure : deux lettres inversées coûtent 2, une décoration oubliée coûte ses lettres. Aucune astuce hors cadrage.
- Chaque fonction dit sa complexité (une distance, puis une recherche contre N pseudos).

## Fichiers

`src/brique1-recherche/` et `tests/brique1.test.ts`, rien d'autre.

## RACI

| Rôle | Qui |
| --- | --- |
| R (réalise) | agents Opus 5.5
[… 949 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && grep -n -i -A3 'brique 1\|Brique1\|pseudo\|Compte\|Proposition\|MAX_\|NB_\|TAILLE' src/contrat.ts | head -150
```

Résultat :

```
17:// - Les indices et les tours se comptent à partir de 0.
18-// - Les erreurs : `TypeError` quand l'argument n'a pas le bon type JavaScript
19-//   (pas un nombre, pas une chaîne, pas un tableau, pas un objet) ; `RangeError`
20-//   quand le type est bon mais la valeur n'est pas permise (non entière,
--
23://   par le nom de la pièce : « Brique 1 : », « Brique 2 : », « Harness : »...
24-//   Les messages donnés en entier ci-dessous sont à reprendre au caractère près ;
25-//   pour les autres, seul le début est imposé.
26-// - Les arguments se vérifient dans l'ordre des paramètres : la première faute
--
51: * Les quatre clés suivent l'ordre du tour : les recherches de pseudo (brique 1),
52- * les minuteries (brique 2), les chemins des monstres (brique 3), les transferts
53- * entre villes (brique 4).
54- */
--
109:  /** Comptes inscrits (brique 1). */
110:  comptes: number;
111:  /** Rythme des recherches de pseudo (brique 1). */
112-  recherches: Rythme;
113-  /** Minuteries en cours au tour 0 (brique 2). */
114-  minuteries: number;
--
137:    comptes: 50_000,
138-    recherches: { nombre: 1, tousLesTours: 5 },
139-    minuteries: 50_000,
140-    largeurCarte: 128,
--
157:// --- Brique 1 : les comptes et les recherches -------------------------------
158-
159:/** Longueur minimale d'un pseudo, en caractères. */
160:export const PSEUDO_MIN = 3;
161-
162:/** Longueur maximale d'un pseudo, en caractères. */
163:export const PSEUDO_MAX = 16;
164-
165:/** Forme d'un pseudo : de 3 à 16 lettres sans accent, chiffres ou tirets bas. */
166:export const FORME_PSEUDO = /^[A-Za-z0-9_]{3,16}$/;
167-
168-/**
169: * Un compte : un joueur inscrit.
170- *
171: * Le générateur numérote les comptes de 0 à comptes - 1, et le champ `joueur`
172: * des autres fichiers renvoie à ces identifiants. Les pseudos sont uniques sans
173: * tenir compte de la casse (« Brumelame » et « brumelame » ne coexistent pas).
174- */
175:export interface Compte {
176-  /** Identifiant, entier d'au moins 0, unique. */
177-  id: number;
178:  /** Le pseudo, de la forme FORME_PSEUDO. */
179:  pseudo: string;
180-}
181-
182-/**
--
184: * Elle sert à compter le rappel, qui se mesure sur les saisies avec faute
185: * seulement (CLAUDE.md, pièges de la brique 1). La brique ne la voit jamais.
186- */
187-export type NatureSaisie = "exacte" | "faute" | "introuvable";
188-
189:/** Une recherche de pseudo : ce qu'un joueur a tapé pendant un tour. */
190:export interface RecherchePseudo {
191-  /** Numéro du tour, de 0 à NOMBRE_TOURS - 1. */
192-  tour: number;
193-  /** Le texte tapé, tel quel (majuscules et fautes comprises). */
--
197:  /** L'identifiant du compte que le joueur cherchait ; null si introuvable. */
198:  compteVise: number | null;
199-}
200-
201-// --- Brique 2 : les minuteries ----------------------------------------------
--
219:  /** Identifiant du compte du joueur concerné. */
220-  joueur: number;
221-  /** À quoi elle sert : la brique ne s'en sert pas, la donnée rend le j
[… 3146 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && awk '/^## 4/,/^## 5/' FICHE_DE_CADRAGE.md | awk '/[Bb]rique 1/,/[Bb]rique 2/' | head -80
```

Résultat :

```
### Brique 1 - Retrouver : retrouver un joueur par son pseudo

| | |
| --- | --- |
| Le besoin du client, en une phrase | Retrouver le compte dont un joueur tape le pseudo, même avec une faute, pour l'ajouter en ami ou le signaler. |
| Le critère d'acceptation | Pour 95 tours sur 100, les recherches du tour en moins de 5 ms ; le bon compte parmi les 10 propositions pour 95 saisies avec une faute sur 100. |
| La taille du problème aux trois échelles | petite : 50 000 comptes, une recherche tous les 5 tours ; moyenne : 500 000 comptes, 2 recherches par tour ; grande : 5 000 000 de comptes, 20 recherches par tour |
| Approche A | distance de Levenshtein en force brute, contre tous les pseudos |
| Approche B | index de trigrammes en mémoire |
| Une troisième approche | index PostgreSQL pg_trgm, dans PGlite |
| La prédiction | La force brute calcule une distance contre chaque pseudo : à la moyenne échelle, 500 000 distances d'une centaine d'opérations, soit des dizaines de millions d'opérations par recherche ; nous pensons qu'elle dépasse les 5 ms dès la petite échelle. L'index de trigrammes ne compare la saisie qu'aux pseudos qui partagent un de ses morceaux de trois lettres ; son coût suit la longueur des listes parcourues, qui grandit avec le nombre de comptes : nous pensons qu'il tient le budget à la moyenne échelle mais pas à la grande, où il faut 20 recherches par tour dans 5 millions de comptes. pg_trgm suit le même principe mais chaque recherche passe par la base : nous pensons qu'il sera plus lent que l'index en mémoire, sans en avoir la place en mémoire dans le serveur. |
| L'instance de référence | 15 comptes, dont deux pseudos à une lettre près (Brumelame et Brumelamme), un pseudo décoré (xX_Kraken_Xx) et des majuscules ; 6 saisies : une exacte, une lettre oubliée, deux lettres inversées, une majuscule différente, une décoration oubliée, une introuvable ; les résultats attendus écrits à la main. |
| Le ou la responsable | Louis Scarfone |

### Brique 2 - Ordonner et prioriser : déclencher les minuteries à l'heure
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && sed -n 440,500p src/contrat.ts; grep -n 'brique1\|Brique 1' src/contrat.ts | tail -5; cat src/brique1-recherche/index.ts
```

Résultat :

```
export interface Proposition {
  /** Identifiant du compte. */
  id: number;
  /** Son pseudo, tel qu'il est écrit dans le compte (casse d'origine). */
  pseudo: string;
  /**
   * Distance de Levenshtein entre la saisie et le pseudo, tous deux en
   * minuscules : insérer, supprimer ou remplacer une lettre coûte 1 ; deux
   * lettres inversées coûtent 2. Toutes les approches rendent cette distance.
   */
  distance: number;
}

/** L'objet de recherche de pseudo, construit une fois pour toute la partie. */
export interface ChercheurDePseudo {
  /**
   * Cherche les comptes dont le pseudo ressemble à la saisie.
   *
   * - La casse est normalisée des deux côtés avec toLowerCase ; aucune autre
   *   transformation (les espaces comptent comme des caractères).
   * - Rend au plus MAX_PROPOSITIONS propositions, triées par distance
   *   croissante, puis par pseudo en minuscules (ordre de <), puis par
   *   identifiant croissant.
   * - Aucun seuil de distance : même une saisie introuvable reçoit les comptes
   *   les plus proches. S'il y a moins de 10 comptes, ils sont tous proposés.
   * - L'approche exacte (force brute) rend les 10 plus proches ; une approche
   *   par index peut en manquer : c'est ce que mesure le rappel.
   * - Saisie vide : aucune proposition (tableau vide).
   *
   * Erreurs :
   * - saisie qui n'est pas une chaîne : TypeError
   *   « Brique 1 : la saisie doit être une chaîne » ;
   * - saisie de plus de 32 caractères : RangeError
   *   « Brique 1 : la saisie dépasse 32 caractères ».
   *
   * @param saisie le texte tapé par le joueur
   * @returns les propositions, dans l'ordre ci-dessus
   */
  chercher(saisie: string): Proposition[];
}

/**
 * Fabrique de la brique 1 : reçoit tous les comptes une fois, hors du tour (un
 * index peut s'y construire), et rend l'objet de recherche.
 *
 * Erreurs :
 * - comptes qui n'est pas un tableau : TypeError
 *   « Brique 1 : les comptes doivent être un tableau » ;
 * - un compte mal formé : TypeError (pas un objet, id pas un nombre, pseudo pas
 *   une chaîne) ou RangeError (id pas un entier d'au moins 0, pseudo qui n'a pas
 *   la forme FORME_PSEUDO), avec un message qui commence par
 *   « Brique 1 : le compte d'indice <i> ».
 * L'unicité des pseudos est garantie par le générateur, pas vérifiée ici ; si
 * jamais deux pseudos se confondaient, l'identifiant départagerait.
 */
export type CreerChercheurDePseudo = (comptes: readonly Compte[]) => ChercheurDePseudo;

// --- Brique 2 : déclencher les minuteries à l'heure (issue #4) ---------------

/**
 * L'objet des minuteries, qui garde toutes les minuteries en cours.
473:   *   « Brique 1 : la saisie dépasse 32 caractères ».
487: *   « Brique 1 : les comptes doivent être un tableau » ;
491: *   « Brique 1 : le compte d'indice <i> ».
682:// --- Les modules du générateur (bench/generateur/brique1.ts à brique4.ts) ----
684:// Chaque module reçoit son propre flux d'aléa (creerAlea(graine, "brique1")...)
// Brique 1 : retrouver un joueur 
[… 734 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && grep -n -B2 -A2 'pseudo:\|saisie\b\|const COMPTES\|const SAISIES\|texte:' tests/brique1.test.ts | head -120
```

Résultat :

```
8-// Comment lire les calculs
9-// ------------------------
10:// La distance est celle de Levenshtein, sur la saisie et le pseudo mis en
11-// minuscules : ajouter, retirer ou remplacer une lettre coûte 1. Deux lettres
12-// inversées coûtent donc 2 (deux remplacements), et une décoration oubliée
13-// coûte une opération par lettre de décoration.
14-//
15:// Pour chaque saisie, un tableau donne la distance aux 15 pseudos, déjà rangés
16-// dans l'ordre du contrat : distance croissante, puis pseudo en minuscules
17-// (ordre de <), puis identifiant. Les 10 premières lignes sont les propositions
18-// attendues. Trois colonnes portent le raisonnement :
19-//
20:// - « alignement » : la saisie au-dessus, le pseudo en dessous, écrits colonne
21-//   par colonne (ici sur une ligne, séparés par « / »). Une colonne où les deux
22-//   lettres sont égales coûte 0 ; deux lettres différentes, 1 (remplacer) ; un
23-//   « - » en haut, 1 (ajouter la lettre du pseudo) ; un « - » en bas, 1
24://   (retirer la lettre de la saisie). Le total de l'alignement est la distance :
25://   il prouve qu'on peut passer de la saisie au pseudo en d opérations.
26-// - « borne » : la plus grande longueur des deux mots, moins le nombre de
27-//   lettres communes qu'on peut lire dans le même ordre dans les deux mots.
--
53-// pseudo tout en capitales (TOMBEFEU). Les douze autres sont choisis bien
54-// différents les uns des autres, et aucun ne contient la lettre q.
55:const COMPTES: readonly Compte[] = [
56:  { id: 0, pseudo: "Brumelame" },
57:  { id: 1, pseudo: "Brumelamme" },
58:  { id: 2, pseudo: "xX_Kraken_Xx" },
59:  { id: 3, pseudo: "Orvalis" },
60:  { id: 4, pseudo: "TOMBEFEU" },
61:  { id: 5, pseudo: "Sylvane" },
62:  { id: 6, pseudo: "Gribouille" },
63:  { id: 7, pseudo: "Pakoto" },
64:  { id: 8, pseudo: "Zephyr_42" },
65:  { id: 9, pseudo: "Ondine" },
66:  { id: 10, pseudo: "MarteauNoir" },
67:  { id: 11, pseudo: "Vipere" },
68:  { id: 12, pseudo: "Lunatik" },
69:  { id: 13, pseudo: "Corbeau" },
70:  { id: 14, pseudo: "Hirondelle" },
71-];
72-
--
76- * pseudo tel qu'il est écrit dans le compte, et la distance calculée à la main.
77- */
78:function attendu(pseudo: string, distance: number): Proposition {
79-  const compte = COMPTES.find((c) => c.pseudo === pseudo);
80-  if (compte === undefined) {
81-    throw new Error(`test mal écrit : ${pseudo} n'est pas dans l'instance de référence`);
82-  }
83:  return { id: compte.id, pseudo: compte.pseudo, distance };
84-}
85-
--
87-  // Saisie 1, exacte : « Gribouille ».
88-  //
89:  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
90-  //      1  Gribouille       6   0      0  gribouille / gribouille
91-  //      2  Hirondelle      14   6      5  gribo-uille / -hirondelle
--
109-  // minuscules garde corbeau, lunatik et marteaunoir, et laisse pakoto,
110-  // sylvane et tombefeu hors des 10.
111:  test("saisie exacte : Gribouille", () => {
112-    const chercheur = creerChercheurDePseudo(COMPTES);
1
[… 2986 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && grep -n 'chercher(' tests/brique1.test.ts
```

Résultat :

```
113:    assert.deepEqual(chercheur.chercher("Gribouille"), [
156:    assert.deepEqual(chercheur.chercher("Brumlame"), [
198:    assert.deepEqual(chercheur.chercher("Zehpyr_42"), [
240:    assert.deepEqual(chercheur.chercher("tombefeu"), [
299:    assert.deepEqual(chercheur.chercher("Kraken"), [
341:    assert.deepEqual(chercheur.chercher("Qqq"), [
357:    const premiere = chercheur.chercher("Brumlame");
358:    chercheur.chercher("Kraken");
359:    assert.deepEqual(chercheur.chercher("Brumlame"), premiere);
365:    chercheur.chercher("Brumlame");
400:    assert.deepEqual(chercheur.chercher("b"), [
416:    assert.equal(chercheur.chercher("Ondine").length, MAX_PROPOSITIONS);
430:    assert.deepEqual(chercheur.chercher("zzz"), [
439:    assert.deepEqual(chercheur.chercher("Brumlame"), []);
455:    assert.deepEqual(chercheur.chercher("qqqq"), [
472:    assert.deepEqual(chercheur.chercher("abc"), [
480:    assert.deepEqual(chercheur.chercher(""), []);
487:    assert.deepEqual(chercheur.chercher("Ondine "), [{ id: 9, pseudo: "Ondine", distance: 1 }]);
494:    assert.deepEqual(chercheur.chercher("q".repeat(LONGUEUR_MAX_SAISIE)), [
501:    assert.throws(() => chercheur.chercher("q".repeat(LONGUEUR_MAX_SAISIE + 1)), {
510:      assert.throws(() => chercheur.chercher(saisie as unknown as string), {
590:    assert.equal(chercheur.chercher("abc").length, 2);
```

### Réponse de l'agent (14:56:42 UTC)

Je calcule l'instance de référence avec ma propre table complète (indépendante du code de l'auteur), avant de lire ses attendus.

### Outil : Bash

```bash
mkdir -p /private/tmp/claude-502/relecteur18 && cd /private/tmp/claude-502/relecteur18 && cat > ref.mjs <<'EOF'
function lev(a,b){const m=a.length,n=b.length;const t=[];for(let i=0;i<=m;i++){t.push(new Array(n+1).fill(0));t[i][0]=i}for(let j=0;j<=n;j++)t[0][j]=j;
for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)t[i][j]=Math.min(t[i-1][j]+1,t[i][j-1]+1,t[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return t[m][n]}
const P=["Brumelame","Brumelamme","xX_Kraken_Xx","Orvalis","TOMBEFEU","Sylvane","Gribouille","Pakoto","Zephyr_42","Ondine","MarteauNoir","Vipere","Lunatik","Corbeau","Hirondelle"];
for(const s of ["Gribouille","Brumlame","Zehpyr_42","tombefeu","Kraken","Qqq","b"]){
 const r=P.map((p,id)=>({id,p,d:lev(s.toLowerCase(),p.toLowerCase())})).sort((x,y)=>x.d-y.d||(x.p.toLowerCase()<y.p.toLowerCase()?-1:x.p.toLowerCase()>y.p.toLowerCase()?1:0)||x.id-y.id);
 console.log(s+": "+r.map((x,i)=>`${i+1}.${x.p}(${x.id})=${x.d}`).join(" "));}
EOF
node ref.mjs
```

Résultat :

```
Gribouille: 1.Gribouille(6)=0 2.Hirondelle(14)=6 3.Brumelame(0)=8 4.Brumelamme(1)=8 5.Ondine(9)=8 6.Orvalis(3)=8 7.Vipere(11)=8 8.Corbeau(13)=9 9.Lunatik(12)=9 10.MarteauNoir(10)=9 11.Pakoto(7)=9 12.Sylvane(5)=9 13.TOMBEFEU(4)=9 14.Zephyr_42(8)=10 15.xX_Kraken_Xx(2)=12
Brumlame: 1.Brumelame(0)=1 2.Brumelamme(1)=2 3.Orvalis(3)=6 4.Sylvane(5)=6 5.Corbeau(13)=7 6.Gribouille(6)=7 7.Lunatik(12)=7 8.Ondine(9)=7 9.TOMBEFEU(4)=7 10.Vipere(11)=7 11.Hirondelle(14)=8 12.Pakoto(7)=8 13.Zephyr_42(8)=9 14.MarteauNoir(10)=10 15.xX_Kraken_Xx(2)=10
Zehpyr_42: 1.Zephyr_42(8)=2 2.Vipere(11)=7 3.Pakoto(7)=8 4.Brumelame(0)=9 5.Corbeau(13)=9 6.Lunatik(12)=9 7.Ondine(9)=9 8.Orvalis(3)=9 9.Sylvane(5)=9 10.TOMBEFEU(4)=9 11.Brumelamme(1)=10 12.Gribouille(6)=10 13.Hirondelle(14)=10 14.MarteauNoir(10)=11 15.xX_Kraken_Xx(2)=11
tombefeu: 1.TOMBEFEU(4)=0 2.Corbeau(13)=4 3.Ondine(9)=6 4.Vipere(11)=6 5.Orvalis(3)=7 6.Sylvane(5)=7 7.Brumelame(0)=8 8.Hirondelle(14)=8 9.Lunatik(12)=8 10.Pakoto(7)=8 11.Brumelamme(1)=9 12.Gribouille(6)=9 13.Zephyr_42(8)=9 14.MarteauNoir(10)=10 15.xX_Kraken_Xx(2)=11
Kraken: 1.Orvalis(3)=5 2.Pakoto(7)=5 3.Corbeau(13)=6 4.Lunatik(12)=6 5.Ondine(9)=6 6.Sylvane(5)=6 7.Vipere(11)=6 8.xX_Kraken_Xx(2)=6 9.Brumelame(0)=7 10.TOMBEFEU(4)=7 11.Brumelamme(1)=8 12.Hirondelle(14)=8 13.Gribouille(6)=9 14.MarteauNoir(10)=9 15.Zephyr_42(8)=9
Qqq: 1.Ondine(9)=6 2.Pakoto(7)=6 3.Vipere(11)=6 4.Corbeau(13)=7 5.Lunatik(12)=7 6.Orvalis(3)=7 7.Sylvane(5)=7 8.TOMBEFEU(4)=8 9.Brumelame(0)=9 10.Zephyr_42(8)=9 11.Brumelamme(1)=10 12.Gribouille(6)=10 13.Hirondelle(14)=10 14.MarteauNoir(10)=11 15.xX_Kraken_Xx(2)=12
b: 1.Corbeau(13)=6 2.Ondine(9)=6 3.Pakoto(7)=6 4.Vipere(11)=6 5.Lunatik(12)=7 6.Orvalis(3)=7 7.Sylvane(5)=7 8.TOMBEFEU(4)=7 9.Brumelame(0)=8 10.Brumelamme(1)=9 11.Gribouille(6)=9 12.Zephyr_42(8)=9 13.Hirondelle(14)=10 14.MarteauNoir(10)=11 15.xX_Kraken_Xx(2)=12
```

### Réponse de l'agent (14:56:51 UTC)

Mes résultats indépendants sont prêts. Je lis maintenant les attendus de l'auteur et le reste du test.

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3/tests/brique1.test.ts`

Résultat :

```
20	// - « alignement » : la saisie au-dessus, le pseudo en dessous, écrits colonne
21	//   par colonne (ici sur une ligne, séparés par « / »). Une colonne où les deux
22	//   lettres sont égales coûte 0 ; deux lettres différentes, 1 (remplacer) ; un
23	//   « - » en haut, 1 (ajouter la lettre du pseudo) ; un « - » en bas, 1
24	//   (retirer la lettre de la saisie). Le total de l'alignement est la distance :
25	//   il prouve qu'on peut passer de la saisie au pseudo en d opérations.
26	// - « borne » : la plus grande longueur des deux mots, moins le nombre de
27	//   lettres communes qu'on peut lire dans le même ordre dans les deux mots.
28	//   Chaque lettre du mot le plus long est soit gardée telle quelle, soit
29	//   remplacée, ajoutée ou retirée ; on ne peut pas garder plus de lettres que
30	//   ce nombre de lettres communes, donc la distance ne descend jamais sous la
31	//   borne. Quand borne = d, la distance est prouvée à la main.
32	// - Quand la borne est plus petite que d, c'est la table de programmation
33	//   dynamique (Wagner-Fischer) qui dit qu'on ne peut pas faire mieux que
34	//   l'alignement. Pour les distances qui décident du résultat (le bon compte,
35	//   ceux qui passent devant lui), la preuve est écrite en toutes lettres.
36	
37	import assert from "node:assert/strict";
38	import { describe, test } from "node:test";
39	import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
40	import {
41	  type Compte,
42	  LONGUEUR_MAX_SAISIE,
43	  MAX_PROPOSITIONS,
44	  type Proposition,
45	} from "../src/contrat.ts";
46	
47	// =============================================================================
48	// L'instance de référence
49	// =============================================================================
50	
51	// Les 15 comptes. Deux pseudos à une lettre près (Brumelame et Brumelamme), un
52	// pseudo décoré (xX_Kraken_Xx), des majuscules au milieu (MarteauNoir) et un
53	// pseudo tout en capitales (TOMBEFEU). Les douze autres sont choisis bien
54	// différents les uns des autres, et aucun ne contient la lettre q.
55	const COMPTES: readonly Compte[] = [
56	  { id: 0, pseudo: "Brumelame" },
57	  { id: 1, pseudo: "Brumelamme" },
58	  { id: 2, pseudo: "xX_Kraken_Xx" },
59	  { id: 3, pseudo: "Orvalis" },
60	  { id: 4, pseudo: "TOMBEFEU" },
61	  { id: 5, pseudo: "Sylvane" },
62	  { id: 6, pseudo: "Gribouille" },
63	  { id: 7, pseudo: "Pakoto" },
64	  { id: 8, pseudo: "Zephyr_42" },
65	  { id: 9, pseudo: "Ondine" },
66	  { id: 10, pseudo: "MarteauNoir" },
67	  { id: 11, pseudo: "Vipere" },
68	  { id: 12, pseudo: "Lunatik" },
69	  { id: 13, pseudo: "Corbeau" },
70	  { id: 14, pseudo: "Hirondelle" },
71	];
72	
73	/**
74	 * Fabrique la proposition attendue pour un compte de l'instance de référence.
75	 * Elle évite de recopier l'identifiant à la main à chaque ligne : on donne le
76	 * pseudo tel qu'il est écrit dans le compte, et la distance calculée à la main.
77	 */
78	function attendu(pseudo: string, distance
[… 26369 caractères coupés à l'export]
```

### Réponse de l'agent (14:57:01 UTC)

Les 7 classements de l'auteur (6 saisies + « b ») sont identiques aux miens. Je vérifie aussi mécaniquement chaque alignement et chaque borne écrits en commentaire.

### Outil : Bash

```bash
cd /private/tmp/claude-502/relecteur18 && cat > align.mjs <<'EOF'
import fs from 'node:fs';
const src=fs.readFileSync(process.argv[2],'utf8').split('\n');
function lev(a,b){const m=a.length,n=b.length;const t=[];for(let i=0;i<=m;i++){t.push(new Array(n+1).fill(0));t[i][0]=i}for(let j=0;j<=n;j++)t[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)t[i][j]=Math.min(t[i-1][j]+1,t[i][j-1]+1,t[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return t[m][n]}
function lcs(a,b){const t=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)t[i][j]=a[i-1]===b[j-1]?t[i-1][j-1]+1:Math.max(t[i-1][j],t[i][j-1]);return t[a.length][b.length]}
let saisie=null,n=0,bad=0;
for(const [k,l] of src.entries()){
 const ms=l.match(/chercher\("([^"]+)"\), \[/); 
 const m=l.match(/^\s*\/\/\s+(\d+)\s+(\S+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\S+) \/ (\S+)\s*$/);
 if(m){const [,rang,p,id,d,b,top,bot]=m;const s=top.replace(/-/g,''),q=bot.replace(/-/g,'');
  let cost=0;for(let i=0;i<top.length;i++)cost+=top[i]===bot[i]?0:1;
  const ok=top.length===bot.length&&q===p.toLowerCase()&&cost==d&&lev(s,q)==d&&(Math.max(s.length,q.length)-lcs(s,q))==b;
  n++; if(!ok){bad++;console.log('L'+(k+1),l.trim(),{len:top.length===bot.length,mot:q===p.toLowerCase(),cost,lev:lev(s,q),borne:Math.max(s.length,q.length)-lcs(s,q)})}}
}
console.log(n,'lignes vérifiées,',bad,'fausses');
EOF
node align.mjs "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3/tests/brique1.test.ts"
```

Résultat :

```
90 lignes vérifiées, 0 fausses
```

### Réponse de l'agent (14:57:12 UTC)

Les 90 lignes de tableaux sont justes (alignement de coût d, d égale la vraie distance, borne = longueur max moins LCS). Je lis le code.

### Outil : Read

Fichier : `<cours>/nuit-blanche-studio/.claude/worktrees/issue-3/src/brique1-recherche/levenshtein.ts`

Résultat :

```
1	// Brique 1, approche A : la distance de Levenshtein en force brute.
2	//
3	// Pour chaque saisie, on calcule la distance entre la saisie et chacun des
4	// pseudos, sans exception, et on garde les 10 plus proches. C'est l'approche
5	// exacte : elle ne rate jamais le bon compte, mais elle paie une distance par
6	// compte. C'est précisément ce coût que l'équipe veut mesurer (FICHE_DE_CADRAGE.md
7	// §4) : aucune astuce ici pour éviter un calcul (ni borne d'arrêt, ni filtre par
8	// longueur, ni retrait des décorations).
9	
10	import {
11	  type ChercheurDePseudo,
12	  type Compte,
13	  FORME_PSEUDO,
14	  LONGUEUR_MAX_SAISIE,
15	  MAX_PROPOSITIONS,
16	  type Proposition,
17	} from "../contrat.ts";
18	
19	// Les deux rangées de la table de Levenshtein, allouées une seule fois pour tout
20	// le module et réutilisées à chaque distance : 50 000 distances par recherche
21	// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
22	// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
23	// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
24	let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
25	let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
26	
27	/**
28	 * Distance de Levenshtein entre deux mots : le nombre minimal de lettres à
29	 * ajouter, retirer ou remplacer pour passer de `a` à `b`. Chaque opération
30	 * coûte 1 ; deux lettres inversées coûtent donc 2 (deux remplacements), et une
31	 * décoration oubliée coûte toutes ses lettres.
32	 *
33	 * La table complète aurait (a.length + 1) × (b.length + 1) cases, mais la case
34	 * (i, j) ne dépend que de la rangée i - 1 et de la case (i, j - 1) : deux
35	 * rangées suffisent, et on les échange à chaque lettre de `a`.
36	 *
37	 * Les lettres se comparent telles quelles : c'est à l'appelant de mettre les
38	 * deux mots en minuscules.
39	 *
40	 * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
41	 * @param b le second mot, au plus LONGUEUR_MAX_SAISIE caractères
42	 * @returns la distance, entier de 0 à max(a.length, b.length)
43	 *
44	 * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
45	 * par couple de lettres), O(b) en mémoire, déjà allouée.
46	 */
47	export function distanceLevenshtein(a: string, b: string): number {
48	  const longueurA = a.length;
49	  const longueurB = b.length;
50	
51	  // Rangée 0 : passer du mot vide aux j premières lettres de b coûte j ajouts.
52	  for (let j = 0; j <= longueurB; j++) {
53	    rangeePrecedente[j] = j;
54	  }
55	
56	  for (let i = 1; i <= longueurA; i++) {
57	    const lettreA = a.charCodeAt(i - 1);
58	    // Les trois voisines de la case (i, j) : en haut (i - 1, j), à gauche
59	    // (i, j - 1) et en diagonale (i - 1, j - 1). On garde la gauche et la
60	    // diagonale dans des variables ; seule celle du haut se lit dans la rangée.
61	    // Les indices restent entre 0 et longueurB, ce que TypeScript ne sait pas
62	    // pro
[… 8624 caractères coupés à l'export]
```

### Réponse de l'agent (14:57:24 UTC)

Le code est lu. Je lance maintenant les essais pour casser la brique (comparaison avec une version naïve sur des milliers de mots à graine fixe, puis les cas limites).

### Outil : Bash

```bash
cd /private/tmp/claude-502/relecteur18 && W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && cat > fuzz.ts <<EOF
import { distanceLevenshtein, creerChercheurLevenshtein } from "$W/src/brique1-recherche/levenshtein.ts";
import { creerChercheurDePseudo } from "$W/src/brique1-recherche/index.ts";
function mulberry(a:number){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const r=mulberry(2026);
function lev(a:string,b:string){const t:number[][]=[];for(let i=0;i<=a.length;i++){t.push(new Array(b.length+1).fill(0));t[i]![0]=i}for(let j=0;j<=b.length;j++)t[0]![j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)t[i]![j]=Math.min(t[i-1]![j]!+1,t[i]![j-1]!+1,t[i-1]![j-1]!+(a[i-1]===b[j-1]?0:1));return t[a.length]![b.length]!}
const AL="abcAB_1é";
function mot(min:number,max:number,al=AL){const n=min+Math.floor(r()*(max-min+1));let s="";for(let i=0;i<n;i++)s+=al[Math.floor(r()*al.length)];return s}
let bad=0;
for(let k=0;k<20000;k++){const a=mot(0,32),b=mot(0,16);if(distanceLevenshtein(a,b)!==lev(a,b)){bad++;if(bad<5)console.log("diff",a,b)}}
// entrelacement court/long
for(let k=0;k<5000;k++){const a=mot(0,32),b=mot(0,32);const d1=distanceLevenshtein(a,b);if(d1!==lev(a,b)){bad++;if(bad<10)console.log("diff32",a,b,d1,lev(a,b))}}
console.log("distance: écarts",bad);
// chercher vs naïf
const PAL="abcdeABCDE_09";
let bad2=0;
function cmp(x:any,y:any){return x.distance-y.distance||(x.min<y.min?-1:x.min>y.min?1:0)||x.id-y.id}
for(let k=0;k<1500;k++){
 const n=Math.floor(r()*25);const comptes=[];for(let i=0;i<n;i++){comptes.push({id:Math.floor(r()*1000),pseudo:mot(3,16,PAL)})}
 // doublons à la casse près
 if(n>2&&r()<0.3)comptes.push({id:Math.floor(r()*1000),pseudo:comptes[0]!.pseudo.toUpperCase()});
 const c1=creerChercheurLevenshtein(comptes), c2=creerChercheurDePseudo(comptes);
 for(let q=0;q<4;q++){const s=mot(0,32,PAL+" ");const got=(q%2?c1:c2).chercher(s);
  const exp=s.length===0?[]:comptes.map(c=>({id:c.id,pseudo:c.pseudo,min:c.pseudo.toLowerCase(),distance:lev(s.toLowerCase(),c.pseudo.toLowerCase())})).sort(cmp).slice(0,10).map(({id,pseudo,distance})=>({id,pseudo,distance}));
  if(JSON.stringify(got)!==JSON.stringify(exp)){bad2++;if(bad2<4)console.log("DIFF",s,JSON.stringify(got),JSON.stringify(exp))}}}
console.log("chercher: écarts",bad2);
EOF
node fuzz.ts 2>&1 | tail -15
```

Résultat :

```
distance: écarts 0
chercher: écarts 0
```

### Réponse de l'agent (14:57:38 UTC)

Aucun écart sur 25 000 distances et 6 000 recherches. Cas limites maintenant.

### Outil : Bash

```bash
cd /private/tmp/claude-502/relecteur18 && W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && cat > limites.ts <<EOF
import { distanceLevenshtein } from "$W/src/brique1-recherche/levenshtein.ts";
import { creerChercheurDePseudo as C } from "$W/src/brique1-recherche/index.ts";
const t=(nom:string,f:()=>unknown)=>{try{console.log(nom,"->",JSON.stringify(f()))}catch(e:any){console.log(nom,"-> THROW",e.name,":",e.message)}};
const base=[{id:0,pseudo:"Ondine"},{id:1,pseudo:"Pakoto"}];
const c=C(base);
t("vide",()=>c.chercher(""));
t("1 car",()=>c.chercher("o"));
t("32",()=>c.chercher("o".repeat(32)).length);
t("33",()=>c.chercher("o".repeat(33)));
t("accent é",()=>c.chercher("Ondiné"));
t("emoji (2 unités)",()=>c.chercher("Ondine😀"));
t("16 emojis = 32 unités",()=>c.chercher("😀".repeat(16)).length);
t("17 emojis = 34 unités",()=>c.chercher("😀".repeat(17)));
t("espaces",()=>c.chercher("   "));
t("İ turc x32 (toLowerCase double)",()=>c.chercher("İ".repeat(32)));
t("İ turc vs Ondine",()=>C([{id:0,pseudo:"Iii"}]).chercher("İİİ"));
t("saisie String objet",()=>c.chercher(new String("Ondine") as any));
t("saisie Symbol",()=>c.chercher(Symbol("x") as any));
t("comptes vide",()=>C([]).chercher("abc"));
t("1 compte",()=>C([{id:5,pseudo:"abc"}]).chercher("abd"));
const mk=(n:number)=>Array.from({length:n},(_,i)=>({id:n-i,pseudo:"p"+String(i).padStart(3,"0")}));
t("10 comptes",()=>C(mk(10)).chercher("zzz").length);
t("11 comptes",()=>C(mk(11)).chercher("p010").map(p=>p.pseudo));
t("id énorme",()=>C([{id:Number.MAX_SAFE_INTEGER,pseudo:"abc"}]).chercher("abc"));
t("id 2^53",()=>C([{id:2**53,pseudo:"abc"}]));
t("id -0",()=>C([{id:-0,pseudo:"abc"}]).chercher("abc"));
t("compte null",()=>C([null as any]));
t("pseudo 2",()=>C([{id:0,pseudo:"ab"}]));
t("pseudo 17",()=>C([{id:0,pseudo:"a".repeat(17)}]));
t("pseudo 'abc\\\\n'",()=>C([{id:0,pseudo:"abc\n"}]));
t("tableau creux",()=>C([,{id:0,pseudo:"abc"}] as any));
t("doublon même id",()=>C([{id:1,pseudo:"abc"},{id:1,pseudo:"ABC"}]).chercher("abc"));
t("compte avec getter qui lance",()=>C([{get id(){throw new Error("boom")},pseudo:"abc"} as any]));
// rangées partagées : deux chercheurs, entrelacés
const a=C([{id:0,pseudo:"a".repeat(16)}]), b=C([{id:0,pseudo:"abc"}]);
t("entrelacé 1",()=>[a.chercher("b".repeat(32))[0]!.distance,b.chercher("ab")[0]!.distance,a.chercher("a")[0]!.distance,b.chercher("x".repeat(32))[0]!.distance]);
t("distance export b de 40 (hors contrat)",()=>distanceLevenshtein("a","b".repeat(40)));
t("distance export a de 100",()=>distanceLevenshtein("a".repeat(100),"aaa"));
t("pas de mutation du résultat partagé",()=>{const r1=c.chercher("Ondine");r1[0]!.distance=99;return c.chercher("Ondine")[0];});
EOF
node limites.ts 2>&1
```

Résultat :

```
vide -> []
1 car -> [{"id":0,"pseudo":"Ondine","distance":5},{"id":1,"pseudo":"Pakoto","distance":5}]
32 -> 2
33 -> THROW RangeError : Brique 1 : la saisie dépasse 32 caractères
accent é -> [{"id":0,"pseudo":"Ondine","distance":1},{"id":1,"pseudo":"Pakoto","distance":6}]
emoji (2 unités) -> [{"id":0,"pseudo":"Ondine","distance":2},{"id":1,"pseudo":"Pakoto","distance":8}]
16 emojis = 32 unités -> 2
17 emojis = 34 unités -> THROW RangeError : Brique 1 : la saisie dépasse 32 caractères
espaces -> [{"id":0,"pseudo":"Ondine","distance":6},{"id":1,"pseudo":"Pakoto","distance":6}]
İ turc x32 (toLowerCase double) -> [{"id":0,"pseudo":"Ondine","distance":63},{"id":1,"pseudo":"Pakoto","distance":64}]
İ turc vs Ondine -> [{"id":0,"pseudo":"Iii","distance":3}]
saisie String objet -> THROW TypeError : Brique 1 : la saisie doit être une chaîne
saisie Symbol -> THROW TypeError : Brique 1 : la saisie doit être une chaîne
comptes vide -> []
1 compte -> [{"id":5,"pseudo":"abc","distance":1}]
10 comptes -> 10
11 comptes -> ["p010","p000","p001","p002","p003","p004","p005","p006","p007","p008"]
id énorme -> [{"id":9007199254740991,"pseudo":"abc","distance":0}]
id 2^53 -> THROW RangeError : Brique 1 : le compte d'indice 0 a un id qui n'est pas un entier d'au moins 0 (reçu : 9007199254740992)
id -0 -> [{"id":0,"pseudo":"abc","distance":0}]
compte null -> THROW TypeError : Brique 1 : le compte d'indice 0 n'est pas un objet (reçu : null)
pseudo 2 -> THROW RangeError : Brique 1 : le compte d'indice 0 a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "ab")
pseudo 17 -> THROW RangeError : Brique 1 : le compte d'indice 0 a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "aaaaaaaaaaaaaaaaa")
pseudo 'abc\n' -> THROW RangeError : Brique 1 : le compte d'indice 0 a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "abc
")
tableau creux -> THROW TypeError : Brique 1 : le compte d'indice 0 n'est pas un objet (reçu : undefined)
doublon même id -> [{"id":1,"pseudo":"abc","distance":0},{"id":1,"pseudo":"ABC","distance":0}]
compte avec getter qui lance -> THROW Error : boom
entrelacé 1 -> [32,1,15,32]
distance export b de 40 (hors contrat) -> undefined
distance export a de 100 -> 97
pas de mutation du résultat partagé -> {"id":0,"pseudo":"Ondine","distance":0}
```

### Réflexion

```
La seule anomalie relevée est `distanceLevenshtein` : exportée, elle renvoie silencieusement `undefined` quand `b` dépasse 32 caractères, hors du chemin du contrat. Je vérifie maintenant les commits, le périmètre et `npm run verifier`.


```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git status --short && git log --format='%h %an <%ae> %ad%n%B---' -3 85a05ba af5cdcc 2>/dev/null | head -60; git show --stat 75a05cb | tail -5; git fetch -q origin && git diff --stat origin/feat/2-contrat-briques-vides...HEAD; grep -rn distanceLevenshtein --include=*.ts . | grep -v node_modules | grep -v '^./src/brique1-recherche/levenshtein.ts'
```

Résultat :

```
af5cdcc RaptorZ99 <[adresse masquée]> Wed Dec 2 15:54:35 2026 +0100
feat(brique1): Levenshtein en force brute

Approche A de la fiche de cadrage : la saisie en minuscules est comparée
à chaque pseudo avec la distance de Levenshtein (deux rangées réutilisées),
et les 10 plus proches sont gardés dans l'ordre du contrat.

Closes #3

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
---
75a05cb RaptorZ99 <[adresse masquée]> Wed Dec 2 15:51:39 2026 +0100
Merge commit '5f1a713' into feat/3-brique1-recherche
---
85a05ba RaptorZ99 <[adresse masquée]> Wed Dec 2 15:50:50 2026 +0100
test(brique1): instance de référence et cas limites

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
---

 CONTRIBUTING.md | 2 ++
 package.json    | 2 +-
 tsconfig.json   | 1 +
 3 files changed, 4 insertions(+), 1 deletion(-)
 src/brique1-recherche/index.ts       |  11 +-
 src/brique1-recherche/levenshtein.ts | 260 +++++++++++++++
 tests/brique1.test.ts                | 599 +++++++++++++++++++++++++++++++++++
 3 files changed, 865 insertions(+), 5 deletions(-)
(eval):1: no matches found: --include=*.ts
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && npm run verifier 2>&1 | grep -E 'brique1|levenshtein|# (tests|pass|fail)|error|Error|✖|all files|Checked|Found|seuil|threshold|ERR' | head -30; echo "exit=${PIPESTATUS[0]}"
```

Résultat :

```
Checked 21 files in 28ms. No fixes applied.
  ✔ saisie de 33 caractères : RangeError (0.289625ms)
  ✔ saisie qui n'est pas une chaîne : TypeError (0.118625ms)
  ✔ comptes qui ne sont pas un tableau : TypeError (0.138708ms)
  ✔ un compte qui n'est pas un objet : TypeError qui nomme son indice (0.162084ms)
  ✔ un identifiant qui n'est pas un nombre : TypeError (0.088667ms)
  ✔ un pseudo qui n'est pas une chaîne : TypeError (0.089042ms)
  ✔ un identifiant qui n'est pas un entier d'au moins 0 : RangeError (0.121833ms)
  ✔ un pseudo qui n'a pas la forme permise : RangeError (0.124333ms)
ℹ   brique1.ts         | 100.00 |   100.00 |  100.00 | 
ℹ  brique1-recherche   |        |          |         | 
ℹ   levenshtein.ts     | 100.00 |   100.00 |  100.00 | 
ℹ all files            | 100.00 |   100.00 |  100.00 | 
exit=
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && npm run verifier > /private/tmp/claude-502/relecteur18/verif.log 2>&1; echo "exit=$?"; grep -E '^ℹ (tests|pass|fail)' /private/tmp/claude-502/relecteur18/verif.log; grep -rn distanceLevenshtein src tests bench 2>/dev/null | grep -v 'src/brique1-recherche/levenshtein.ts'; git show 85a05ba:src/brique1-recherche/index.ts | tail -8; sed -n 1,8p tests/brique1.test.ts
```

Résultat :

```
exit=0
ℹ tests 63
ℹ pass 63
ℹ fail 0
import { aImplementer } from "../a-implementer.ts";
import type { CreerChercheurDePseudo } from "../contrat.ts";

/**
 * Fabrique de la brique 1 : reçoit les comptes une fois et rend l'objet qui
 * cherche une saisie. Voir CreerChercheurDePseudo dans le contrat.
 */
export const creerChercheurDePseudo: CreerChercheurDePseudo = aImplementer("Brique 1", 3);
// Tests de la brique 1 : retrouver un joueur par son pseudo (issue #3).
//
// D'abord l'instance de référence de la fiche de cadrage (§4, brique 1) :
// 15 comptes et 6 saisies, avec les propositions attendues calculées à la main.
// Ensuite les cas limites de l'issue et les erreurs annoncées par le contrat
// (`ChercheurDePseudo` et `CreerChercheurDePseudo` dans src/contrat.ts).
//
// Comment lire les calculs
```

### Réponse de l'agent (14:58:25 UTC)

`npm run verifier` est vert (63/63, couverture 100 % sur la brique). Je vérifie que les tests du commit `test:` échouent bien pour la bonne raison sur la brique vide.

### Outil : Bash

```bash
D=/private/tmp/claude-502/relecteur18/rouge && rm -rf $D && mkdir -p $D && cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git archive 85a05ba | tar -x -C $D && ln -s "$PWD/node_modules" $D/node_modules && cd $D && node --test tests/brique1.test.ts 2>&1 | grep -E '^ℹ (tests|pass|fail)|implémenter' | sort | uniq -c | head
```

Résultat :

```
   7     actual: Error: Brique 1 : à implémenter (issue #3)
   7   +   message: 'Brique 1 : à implémenter (issue #3)',
  20   Error: Brique 1 : à implémenter (issue #3)
   1 ℹ fail 27
   1 ℹ pass 0
   1 ℹ tests 27
```

### Réponse de l'agent (14:58:38 UTC)

Tout est vérifié. Je rédige et publie le verdict dans la pull request #18.

### Outil : Write

Fichier : `/private/tmp/claude-502/relecteur18/verdict.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Périmètre relu : `src/brique1-recherche/` et `tests/brique1.test.ts` (commits `85a05ba` et `af5cdcc`). Les commits du contrat (issue #2) ne sont pas comptés ici.

## Instance de référence, refaite avant de lire les attendus

J'ai recalculé les 15 distances de chaque saisie avec ma propre table complète (Wagner-Fischer, toutes les cases, sur les minuscules) et les ai rangées dans l'ordre du contrat. Ensuite seulement, j'ai comparé avec les attendus de l'auteur.

| Saisie | Mon classement (10 premiers) | Auteur |
| --- | --- | --- |
| Gribouille (exacte) | Gribouille 0, Hirondelle 6, Brumelame 8, Brumelamme 8, Ondine 8, Orvalis 8, Vipere 8, Corbeau 9, Lunatik 9, MarteauNoir 9 | identique |
| Brumlame (lettre oubliée) | Brumelame 1, Brumelamme 2, Orvalis 6, Sylvane 6, Corbeau 7, Gribouille 7, Lunatik 7, Ondine 7, TOMBEFEU 7, Vipere 7 | identique |
| Zehpyr_42 (inversion) | Zephyr_42 2, Vipere 7, Pakoto 8, Brumelame 9, Corbeau 9, Lunatik 9, Ondine 9, Orvalis 9, Sylvane 9, TOMBEFEU 9 | identique |
| tombefeu (casse) | TOMBEFEU 0, Corbeau 4, Ondine 6, Vipere 6, Orvalis 7, Sylvane 7, Brumelame 8, Hirondelle 8, Lunatik 8, Pakoto 8 | identique |
| Kraken (décoration) | Orvalis 5, Pakoto 5, Corbeau 6, Lunatik 6, Ondine 6, Sylvane 6, Vipere 6, **xX_Kraken_Xx 6 (8e)**, Brumelame 7, TOMBEFEU 7 | identique |
| Qqq (introuvable) | Ondine 6, Pakoto 6, Vipere 6, Corbeau 7, Lunatik 7, Orvalis 7, Sylvane 7, TOMBEFEU 8, Brumelame 9, Zephyr_42 9 | identique |
| b (cas limite) | Corbeau 6, Ondine 6, Pakoto 6, Vipere 6, Lunatik 7, Orvalis 7, Sylvane 7, TOMBEFEU 7, Brumelame 8, Brumelamme 9 | identique |

- **Les distances justifiées seulement par une borne** (borne < d) : j'ai vérifié mécaniquement les **90 lignes** des tableaux en commentaire. Chaque alignement est bien formé, son coût vaut d, d est la vraie distance, et la borne vaut bien « longueur max moins plus longue sous-suite commune ». Aucune erreur.
- **Kraken 8e** : c'est juste. kraken→orvalis = 5 et kraken→pakoto = 5 (preuve de l'auteur relue, elle tient). Cinq pseudos sont à 6 comme le bon compte, et « xx_kraken_xx » vient après c, l, o, s, v dans l'ordre des minuscules.
- **L'instance contient bien ce que demande la fiche (§4)** : Brumelame et Brumelamme, xX_Kraken_Xx, des majuscules (TOMBEFEU, MarteauNoir), et les six saisies demandées.

## Critères d'acceptation

| Critère | Preuve | |
| --- | --- | --- |
| Instance de la fiche : 15 comptes et 6 saisies | `tests/brique1.test.ts` l. 55-71 et l. 86-353 | OK |
| Attendus calculés à la main, avec le calcul en commentaire | tableaux rang / d / borne / alignement, recalculés plus haut sans écart | OK |
| Le test échoue tant que la brique est vide | `git archive 85a05ba` puis `node --test` : 27 tests, 27 en échec, tous sur « Brique 1 : à implémenter (issue #3) » | OK |
| Cas limites : une lettre, introuvable, moins de 10, aucun compte, égalités, vide, trop longue, pas une chaîne | l. 398, 339, 423, 437, 448 et 466, 478, 499, 507 | OK |
| Approche A dans `src/brique1-recherche/`, contrat non modifié | diff `af5cdcc` limité à `index.ts` et `levenshtein.ts` | OK |
| Levenshtein pure, sans astuce hors cadrage | aucune borne d'arrêt ni filtre : `distanceLevenshtein` est appelée pour chaque compte (l. 217-218) ; l'élagage du top 10 se fait après la distance | OK |
| Complexité de chaque fonction | l. 44-45 (O(a×b)), l. 195-201 (O(N×L²), environ 5 M de cases pour 50 000 comptes, jusqu'à 25,6 M pour 32×16) : chiffres justes | OK |
| Messages d'erreur du contrat | « la saisie doit être une chaîne », « la saisie dépasse 32 caractères », « les comptes doivent être un tableau » au caractère près ; « le compte d'indice <i> » en préfixe | OK |
| Test avant le code | `85a05ba test:` précède `af5cdcc feat:` | OK |
| Aucun fichier hors périmètre | `git diff origin/feat/2-contrat-briques-vides...HEAD --stat` : 3 fichiers, tous dans le périmètre | OK |
| `npm run verifier` | sortie 0 ; 63 tests, 63 passent ; `levenshtein.ts` à 100 % en lignes, branches et fonctions | OK |

## Essais pour casser la brique (jetables, hors dépôt)

- **Distance contre une table complète naïve**, graine fixe 2026 : 25 000 couples (saisie de 0 à 32 caractères, pseudo de 0 à 32, alphabet avec majuscules, `_`, chiffres et `é`). **0 écart.**
- **`chercher` contre un tri naïf complet**, sur 1 500 jeux de 0 à 25 comptes (identifiants au hasard, doublons à la casse près) et 6 000 saisies, en alternant deux chercheurs créés l'un après l'autre : **0 écart**, ordre des ex æquo compris.
- **Les deux rangées partagées** : pas de problème. JavaScript n'exécute qu'un fil, la fonction est synchrone, la rangée 0 est réécrite jusqu'à `longueurB`, et chaque rangée suivante est écrite en entier avant d'être lue. J'ai entrelacé deux chercheurs (saisie de 32 contre pseudo de 16, puis 2 contre 3, puis 1 contre 16, puis 32 contre 3) : les résultats sont justes.
- **Les cas limites, tous conformes** :
  - saisies : vide, 1 caractère, 32 (acceptée), 33 (RangeError), accent (`é` compte pour 1), espaces ;
  - émojis : une paire de substitution compte pour **2**, ce qui est cohérent avec « `.length` » du contrat ; 16 émojis passent, 17 donnent une RangeError ;
  - mauvais type de saisie : `new String(...)` et `Symbol` donnent une TypeError ;
  - nombre de comptes : 0, 1, 10, 11 ;
  - identifiants : `Number.MAX_SAFE_INTEGER` est accepté, `2**53` donne une RangeError ;
  - comptes mal formés : compte `null`, tableau creux, pseudo de 2 ou 17 caractères, pseudo avec `\n` donnent l'erreur attendue ;
  - le résultat rendu peut être modifié par l'appelant sans fausser la recherche suivante.

## Problèmes

### Bloquants
Aucun.

### À améliorer plus tard
1. **`src/brique1-recherche/levenshtein.ts` l. 19-25 et 40-41 : `distanceLevenshtein` est exportée, mais rend `undefined` en silence si `b` dépasse 32 caractères.** Au-delà de leur taille, un `Int32Array` ignore les écritures et rend `undefined` aux lectures. Essai : `distanceLevenshtein("a", "b".repeat(40))` donne `undefined`. Dans `chercher`, `b` est toujours le pseudo (16 au plus), donc la brique est juste. Mais seule la longueur de `b` compte, pas celle de `a`, alors que le commentaire borne les deux. Et `toLowerCase` peut allonger une saisie : « İ » donne « i̇ », deux unités, donc 32 « İ » font 64 unités. Si l'approche B ou C réutilise cette fonction en inversant les arguments, l'erreur sera muette. Il suffirait de corriger le commentaire (« b au plus 32, a de toute longueur ») ou d'agrandir les rangées au besoin.
2. **l. 195** : « O(N × L²) » serait plus parlant écrit O(N × longueur de la saisie × longueur du pseudo), au plus N × 32 × 16. Les chiffres qui suivent sont justes.
3. **Commit `85a05ba`** : le message ne montre pas la sortie rouge. Le commit est bien rouge (vérifié : 27 sur 27), mais le critère parle d'une « preuve dans le commit `test:` ».
4. **`index.ts`** : l'alias n'a pas de ligne de complexité. Ce n'est qu'un renvoi, mais la DoD dit « chaque fonction ».

### Pour le relecteur du contrat (ne compte pas contre cette PR)
- `LONGUEUR_MAX_SAISIE` se compte avant `toLowerCase`, qui peut doubler la longueur (« İ »). Une distance peut donc dépasser 32, et même la longueur de la saisie tapée (32 « İ » contre Ondine donnent 63). C'est conforme à la lettre du contrat. Une phrase dans le contrat éviterait la surprise pour les approches B et C.

## Ce que je n'ai pas vérifié
- Le temps à 50 000 comptes et la prédiction de la fiche : le harness n'est pas là, rien n'a été mesuré.
- La CI GitHub (`qualite`, `tests`, `securite`) : seul `npm run verifier` a été lancé, en local.
- L'export des conversations dans `conversations-ia/2026-12-02-J7/` (hors des deux commits relus).

```

Résultat :

```
File created successfully at: /private/tmp/claude-502/relecteur18/verdict.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh pr review 18 -R RaptorZ99/nuit-blanche-studio --comment --body-file /private/tmp/claude-502/relecteur18/verdict.md && gh pr view 18 -R RaptorZ99/nuit-blanche-studio --json reviews --jq '.reviews[-1] | .state + " " + .url' 2>/dev/null || gh pr view 18 -R RaptorZ99/nuit-blanche-studio --json url --jq .url
```

Résultat :

```
COMMENTED
```

### Réponse de l'agent (14:59:32 UTC)

**Verdict : APPROUVÉ.** Je l'ai publié comme relecture de type commentaire sur la PR #18. Le texte est aussi dans `/private/tmp/claude-502/relecteur18/verdict.md`.

## Instance de référence
J'ai recalculé les 6 saisies et la saisie « b » avec ma propre table complète, avant de lire les attendus de l'auteur. Les classements et les distances sont identiques aux siens.
- **Distances justifiées par une seule borne** : j'ai vérifié par script les 90 lignes des tableaux en commentaire. Chaque alignement coûte bien d, d est bien la vraie distance, et la borne vaut bien la longueur la plus grande moins la plus longue suite de lettres communes. Aucune erreur.
- **« Kraken », le bon compte 8e** : c'est juste. Orvalis et Pakoto sont à 5. Cinq autres pseudos sont à 6, comme xX_Kraken_Xx, et passent devant lui dans l'ordre des minuscules, car le x vient après c, l, o, s et v.
- **Ce que demande la fiche** : l'instance contient tout : Brumelame et Brumelamme, xX_Kraken_Xx, des majuscules (TOMBEFEU, MarteauNoir) et les six sortes de saisie.

## Essais pour casser la brique
- **Distance** : comparée à une table naïve sur 25 000 couples tirés avec la graine 2026, aucun écart.
- **Recherche** : comparée à un tri naïf sur 6 000 saisies, avec deux chercheurs en alternance, des doublons à la casse près et des ex æquo, aucun écart.
- **Les deux rangées partagées** ne posent pas de problème. JavaScript n'exécute qu'un fil, la rangée 0 est réécrite à chaque appel, et chaque rangée est écrite en entier avant d'être lue.
- **Cas limites** : tous se comportent comme le contrat le dit. Un émoji compte pour 2, ce qui suit le « `.length` » du contrat. Aucune astuce n'évite de calculer une distance : elle est calculée pour chaque compte avant le tri des 10 meilleurs.
- **Critères et commits** : tous les critères d'acceptation sont remplis. Les messages d'erreur sont ceux du contrat au caractère près.
  - Le commit de test passe avant le code, et il échoue bien sur la brique vide : 27 tests sur 27 échouent avec « à implémenter ».
  - Seuls 3 fichiers ont changé, tous dans le périmètre.
- **`npm run verifier`** passe : 63 tests sur 63, `levenshtein.ts` couvert à 100 %.

## Bloquants
Aucun.

## À améliorer plus tard
1. **`src/brique1-recherche/levenshtein.ts`, l. 19-25 et 40-41** : `distanceLevenshtein` est exportée, mais elle rend `undefined` sans erreur si le second mot dépasse 32 caractères (essai : `distanceLevenshtein("a", "b".repeat(40))`). La brique reste juste, parce que le second mot est toujours le pseudo, de 16 caractères au plus. Le danger est pour la suite :
   - le commentaire borne les deux mots, alors que seul le second compte ;
   - `toLowerCase` peut doubler la longueur d'une saisie (« İ » devient deux unités) ;
   - si l'approche B ou C réutilise la fonction en inversant les arguments, l'erreur passera inaperçue.
2. **l. 195** : il serait plus clair d'écrire la complexité O(N × longueur de la saisie × longueur du pseudo) plutôt que « O(N × L²) ». Les chiffres donnés pour 50 000 comptes sont justes : environ 5 millions de cases, jusqu'à 25,6 millions.
3. **Commit `85a05ba`** : le message ne montre pas la sortie en échec que le critère appelle « preuve dans le commit `test:` ». Le commit lui-même échoue bien.
4. **`index.ts`** : la fabrique exportée n'a pas de ligne de complexité, alors que la définition de fini dit « chaque fonction ».

## Pour le relecteur du contrat (ne compte pas contre cette PR)
La limite de 32 caractères se compte avant `toLowerCase`. Une distance peut donc dépasser 32 : 32 « İ » contre Ondine donnent 63. C'est conforme au contrat à la lettre, mais une phrase dans le contrat éviterait la surprise aux approches B et C.

## Ce que je n'ai pas vérifié
- Le temps de calcul à 50 000 comptes et la prédiction de la fiche : le harness n'existe pas encore.
- La CI GitHub : seul `npm run verifier` a tourné, en local.
- L'export des conversations dans `conversations-ia/`.

Je n'ai modifié aucun fichier suivi. Mes scripts d'essai sont dans `/private/tmp/claude-502/relecteur18/`.

## Message reçu (15:37:26 UTC)

The coordinator sent a message while you were working:
Relecture courte de la pull request #32 (issue #24, un correctif de la brique 1 que tu connais) : c'est le point que tu avais toi-même relevé comme « à améliorer plus tard », retrouvé ensuite par la revue finale. Vise 4 minutes.

Ton worktree de tout à l'heure a changé de branche : il est sur `fix/24-brique1-distance-longue`, qui part de `main` (`git pull` d'abord). Le diff : `git diff origin/main...HEAD` (deux commits, `cb90950` pour les tests puis `2b4bdda` pour le code ; fichiers `tests/brique1.test.ts` et `src/brique1-recherche/levenshtein.ts`). `gh issue view 24 -R RaptorZ99/nuit-blanche-studio` pour les critères.

Ce qui a changé : `distanceLevenshtein` agrandit ses deux rangées quand le second mot ne tient pas dedans, au lieu de rendre `undefined` ; la fabrique lit `id` et `pseudo` une seule fois (`lireCompte`) ; les conversions et la garde écrites pour l'option `noUncheckedIndexedAccess` sont retirées.

Ce que j'attends de toi :
1. La distance est-elle maintenant juste pour toutes les longueurs ? Relance ta comparaison à ta table naïve, avec des mots de 0 à 200 caractères, dans les deux sens, en alternant mots longs et mots courts (les rangées agrandies gardent-elles quelque chose d'un appel à l'autre ?).
2. Le chemin chaud paie-t-il le correctif ? La recherche contre 50 000 pseudos fait-elle une allocation de plus ?
3. La fabrique lit-elle chaque champ une seule fois ? Les messages d'erreur et leur ordre sont-ils restés ceux du contrat (relance tes essais de comptes mal formés) ?
4. La garde gardée (`dernier !== undefined`) protège-t-elle vraiment quelque chose ? Reste-t-il une conversion qui cache un risque ?
5. L'ordre des commits, le périmètre des fichiers, `npm run verifier`.

Publie ton verdict dans la pull request #32 (`gh pr review 32 -R RaptorZ99/nuit-blanche-studio --comment --body-file <fichier>`, même format) et rends-moi le verdict avec ce qui reste. Aucune modification de fichier suivi.

Address this before completing your current task.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git status --short --branch | head -3 && git pull -q && git log --oneline origin/main..HEAD && git diff --stat origin/main...HEAD && gh issue view 24 -R RaptorZ99/nuit-blanche-studio | sed -n '/Critères/,/Fichiers/p'
```

Résultat :

```
## fix/24-brique1-distance-longue...origin/fix/24-brique1-distance-longue
2b4bdda fix(brique1): distance juste sur des mots longs, champs lus une seule fois
cb90950 test(brique1): distance sur des mots longs, champ lu une seule fois
 src/brique1-recherche/levenshtein.ts |  57 +++++++++++-------
 tests/brique1.test.ts                | 111 +++++++++++++++++++++++++++++++++++
 2 files changed, 147 insertions(+), 21 deletions(-)
## Critères d'acceptation

- La distance est juste pour deux mots de n'importe quelle longueur, ou la fonction lève une `RangeError` de la brique : jamais `undefined`.
- Chaque champ d'un compte est lu une seule fois.
- Test d'abord (rouge), puis le correctif ; `src/contrat.ts` n'est pas modifié.

## Décision

Corrigée aujourd'hui : elle entre dans le périmètre de la séance (une approche branchée par brique, qui tienne face au testeur).

## RACI

R : agents Opus 5.5 (tests, code), pilotés par Louis Scarfone. A : Alexandre Duro. C : agent relecteur. I : Maxime Caville.
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git diff origin/main...HEAD -- src/ && grep -n noUncheckedIndexedAccess tsconfig.json; git show origin/main:tsconfig.json | grep -n noUnchecked
```

Résultat :

```
diff --git a/src/brique1-recherche/levenshtein.ts b/src/brique1-recherche/levenshtein.ts
index 8c67504..1f7f3b1 100644
--- a/src/brique1-recherche/levenshtein.ts
+++ b/src/brique1-recherche/levenshtein.ts
@@ -18,9 +18,10 @@ import {
 
 // Les deux rangées de la table de Levenshtein, allouées une seule fois pour tout
 // le module et réutilisées à chaque distance : 50 000 distances par recherche
-// ne doivent pas créer 100 000 petits tableaux. Leur taille suffit pour un mot
-// de LONGUEUR_MAX_SAISIE caractères, la plus longue chaîne qu'on leur passe
-// (une saisie fait au plus 32 caractères, un pseudo au plus 16).
+// ne doivent pas créer 100 000 petits tableaux. Elles ont une case par lettre
+// du second mot, plus une. Leur taille de départ suffit à la recherche, qui leur
+// passe un pseudo (16 caractères au plus) ; distanceLevenshtein les agrandit si
+// on lui donne un second mot plus long.
 let rangeePrecedente = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
 let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
 
@@ -37,17 +38,28 @@ let rangeeCourante = new Int32Array(LONGUEUR_MAX_SAISIE + 1);
  * Les lettres se comparent telles quelles : c'est à l'appelant de mettre les
  * deux mots en minuscules.
  *
- * @param a le premier mot, au plus LONGUEUR_MAX_SAISIE caractères
- * @param b le second mot, au plus LONGUEUR_MAX_SAISIE caractères
+ * @param a le premier mot, de n'importe quelle longueur
+ * @param b le second mot, de n'importe quelle longueur
  * @returns la distance, entier de 0 à max(a.length, b.length)
  *
  * Complexité : O(a × b) en temps pour deux mots de longueurs a et b (une case
- * par couple de lettres), O(b) en mémoire, déjà allouée.
+ * par couple de lettres), O(b) en mémoire, déjà allouée dans le cas courant.
  */
 export function distanceLevenshtein(a: string, b: string): number {
   const longueurA = a.length;
   const longueurB = b.length;
 
+  // Un tableau typé ne grandit pas tout seul, et une écriture au-delà de sa
+  // fin est ignorée sans erreur (une lecture rend undefined) : sans ce test,
+  // un second mot trop long donnerait une distance fausse ou undefined. On
+  // agrandit donc les deux rangées, une fois, à la taille du mot. Dans la
+  // recherche, le second mot est un pseudo de 16 caractères au plus : ce test
+  // ne coûte qu'une comparaison par distance et n'alloue jamais rien.
+  if (longueurB + 1 > rangeePrecedente.length) {
+    rangeePrecedente = new Int32Array(longueurB + 1);
+    rangeeCourante = new Int32Array(longueurB + 1);
+  }
+
   // Rangée 0 : passer du mot vide aux j premières lettres de b coûte j ajouts.
   for (let j = 0; j <= longueurB; j++) {
     rangeePrecedente[j] = j;
@@ -58,13 +70,11 @@ export function distanceLevenshtein(a: string, b: string): number {
     // Les trois voisines de la case (i, j) : en haut (i - 1, j), à gauche
     // (i, j - 1) et en diagonale (i - 1, j - 1). On garde la gauche et la
     // diagonale dans des variables ; seule celle du haut se lit dans 
[… 4358 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd /private/tmp/claude-502/relecteur18 && W="<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && cat > pr32.ts <<EOF
let allocs=0; const Orig=Int32Array;
(globalThis as any).Int32Array=class extends Orig{constructor(...a:any[]){super(...(a as [number]));allocs++}};
const { distanceLevenshtein, creerChercheurLevenshtein:C } = await import("$W/src/brique1-recherche/levenshtein.ts");
console.log("allocs au chargement",allocs);
function mulberry(a:number){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const r=mulberry(2026);
function lev(a:string,b:string){const t:number[][]=[];for(let i=0;i<=a.length;i++){t.push(new Array(b.length+1).fill(0));t[i]![0]=i}for(let j=0;j<=b.length;j++)t[0]![j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)t[i]![j]=Math.min(t[i-1]![j]!+1,t[i]![j-1]!+1,t[i-1]![j-1]!+(a[i-1]===b[j-1]?0:1));return t[a.length]![b.length]!}
const AL="abcA_é😀";
function mot(min:number,max:number){const n=min+Math.floor(r()*(max-min+1));let s="";for(let i=0;i<n;i++)s+=AL[Math.floor(r()*AL.length)];return s}
let bad=0,n=0;
for(let k=0;k<6000;k++){
 const long=k%2===0; const a=long?mot(0,200):mot(0,5), b=long?mot(0,200):mot(0,5);
 for(const [x,y] of [[a,b],[b,a],[a,"x"],["",b],[b,""]] as [string,string][]){n++;const d=distanceLevenshtein(x,y);if(d!==lev(x,y)){bad++;if(bad<5)console.log("diff",x.length,y.length,d,lev(x,y))}}
}
console.log("distance 0..200, deux sens, alterné :",n,"couples,",bad,"écarts; allocs cumulées",allocs);
// chemin chaud : 50 000 pseudos, rangées déjà grandes ou non
const mk=(i:number)=>"p"+i.toString(36).padStart(4,"a");
const comptes=Array.from({length:50000},(_,i)=>({id:i,pseudo:mk(i)}));
const c=C(comptes);
const a0=allocs; for(let q=0;q<20;q++)c.chercher("brumlame"+q); console.log("Int32Array alloués pendant 20 recherches x 50 000 :",allocs-a0);
// mauvais comptes
const t=(nom:string,f:()=>unknown)=>{try{console.log(nom,"->",JSON.stringify(f()))}catch(e:any){console.log(nom,"->",e.name,":",e.message)}};
let lectures={id:0,pseudo:0};
const espion={get id(){lectures.id++;return lectures.id===1?1:-5},get pseudo(){lectures.pseudo++;return lectures.pseudo===1?"Ondine":"x y"}};
t("accesseurs changeants",()=>C([espion as any]).chercher("ondine"));console.log("lectures",JSON.stringify(lectures));
for(const [nom,v] of [["null",null],["5",5],["id '1'",{id:"1",pseudo:"abc"}],["id -1",{id:-1,pseudo:"abc"}],["id 2^53",{id:2**53,pseudo:"abc"}],["pseudo 42",{id:1,pseudo:42}],["pseudo ab",{id:1,pseudo:"ab"}],["id -1 + pseudo 42",{id:-1,pseudo:42}],["id '1' + pseudo ab",{id:"1",pseudo:"ab"}]] as [string,unknown][]) t(nom,()=>C([{id:0,pseudo:"Ondine"},v as any]));
t("non tableau",()=>C("x" as any)); t("saisie 33",()=>c.chercher("q".repeat(33))); t("saisie 42",()=>c.chercher(42 as any));
EOF
node pr32.ts 2>&1
```

Résultat :

```
allocs au chargement 2
distance 0..200, deux sens, alterné : 30000 couples, 0 écarts; allocs cumulées 18
Int32Array alloués pendant 20 recherches x 50 000 : 0
accesseurs changeants -> [{"id":1,"pseudo":"Ondine","distance":0}]
lectures {"id":1,"pseudo":1}
null -> TypeError : Brique 1 : le compte d'indice 1 n'est pas un objet (reçu : null)
5 -> TypeError : Brique 1 : le compte d'indice 1 n'est pas un objet (reçu : 5)
id '1' -> TypeError : Brique 1 : le compte d'indice 1 a un id qui n'est pas un nombre (reçu : 1)
id -1 -> RangeError : Brique 1 : le compte d'indice 1 a un id qui n'est pas un entier d'au moins 0 (reçu : -1)
id 2^53 -> RangeError : Brique 1 : le compte d'indice 1 a un id qui n'est pas un entier d'au moins 0 (reçu : 9007199254740992)
pseudo 42 -> TypeError : Brique 1 : le compte d'indice 1 a un pseudo qui n'est pas une chaîne (reçu : 42)
pseudo ab -> RangeError : Brique 1 : le compte d'indice 1 a un pseudo qui n'a pas la forme permise, de 3 à 16 lettres sans accent, chiffres ou tirets bas (reçu : "ab")
id -1 + pseudo 42 -> RangeError : Brique 1 : le compte d'indice 1 a un id qui n'est pas un entier d'au moins 0 (reçu : -1)
id '1' + pseudo ab -> TypeError : Brique 1 : le compte d'indice 1 a un id qui n'est pas un nombre (reçu : 1)
non tableau -> TypeError : Brique 1 : les comptes doivent être un tableau
saisie 33 -> RangeError : Brique 1 : la saisie dépasse 32 caractères
saisie 42 -> TypeError : Brique 1 : la saisie doit être une chaîne
```

### Réponse de l'agent (15:38:03 UTC)

Tous les essais sont verts. Il reste à vérifier les commits, le test rouge et `npm run verifier`.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio/.claude/worktrees/issue-3" && git show --stat --format='%h %s' cb90950 2b4bdda | grep -E '^[0-9a-f]{7}|\|'; grep -rn noUnchecked tsconfig.json; npm run verifier > /private/tmp/claude-502/relecteur18/verif32.log 2>&1; echo "exit=$?"; grep -E '^ℹ (tests|pass|fail)|levenshtein.ts' /private/tmp/claude-502/relecteur18/verif32.log; D=/private/tmp/claude-502/relecteur18/rouge32 && rm -rf $D && mkdir -p $D && git archive cb90950 | tar -x -C $D && ln -s "$PWD/node_modules" $D/node_modules && (cd $D && node --test tests/brique1.test.ts 2>&1 | grep -E '^ℹ (tests|pass|fail)|^not ok|^  not ok|✖' | head -8); git diff origin/main...cb90950 -- tests/brique1.test.ts | grep '^+  test\|^+describe' 
```

Résultat :

```
cb90950 test(brique1): distance sur des mots longs, champ lu une seule fois
 tests/brique1.test.ts | 111 ++++++++++++++++++++++++++++++++++++++++++++++++++
2b4bdda fix(brique1): distance juste sur des mots longs, champs lus une seule fois
 src/brique1-recherche/levenshtein.ts | 57 +++++++++++++++++++++++-------------
exit=0
ℹ tests 353
ℹ pass 353
ℹ fail 0
ℹ   levenshtein.ts     | 100.00 |   100.00 |  100.00 | 
  ✖ « a » contre 40 « x » vaut 40, dans un sens comme dans l'autre (0.507916ms)
  ✖ deux mots de 50 caractères qui diffèrent d'une lettre valent 1 (0.567625ms)
  ✖ le mot vide contre un mot de 100 caractères vaut 100 (0.081375ms)
  ✖ la distance est la même dans les deux sens, même entre un mot court et un mot long (0.078625ms)
✖ brique 1, distanceLevenshtein sur des mots de n'importe quelle longueur (1.41275ms)
  ✖ un pseudo qui change entre deux lectures : la valeur vérifiée est gardée (0.109083ms)
  ✖ un identifiant qui change entre deux lectures : la valeur vérifiée est gardée (0.351625ms)
✖ brique 1, chaque champ d'un compte est lu une seule fois (0.506375ms)
+describe("brique 1, distanceLevenshtein sur des mots de n'importe quelle longueur", () => {
+  test("« a » contre 40 « x » vaut 40, dans un sens comme dans l'autre", () => {
+  test("deux mots de 50 caractères qui diffèrent d'une lettre valent 1", () => {
+  test("le mot vide contre un mot de 100 caractères vaut 100", () => {
+  test("la distance est la même dans les deux sens, même entre un mot court et un mot long", () => {
+  test("après un mot de 100 caractères, un mot court donne encore le bon résultat", () => {
+describe("brique 1, chaque champ d'un compte est lu une seule fois", () => {
+  test("un pseudo qui change entre deux lectures : la valeur vérifiée est gardée", () => {
+  test("un identifiant qui change entre deux lectures : la valeur vérifiée est gardée", () => {
```

### Outil : Bash

```bash
cd /private/tmp/claude-502/relecteur18/rouge32 && node --test tests/brique1.test.ts 2>&1 | grep -E "^\s+(actual|expected|error):" | sort | uniq -c | head; node --test tests/brique1.test.ts 2>&1 | grep -E '^ℹ (tests|pass|fail)'
```

Résultat :

```
   1     actual: [ { id: -1, pseudo: 'Ondine', distance: 0 } ],
   3     actual: false,
   1     actual: undefined,
   1     expected: [ { id: 9, pseudo: 'Ondine', distance: 0 } ],
   1     expected: 40,
   3     expected: true,
ℹ tests 34
ℹ pass 28
ℹ fail 6
```

### Outil : Write

Fichier : `/private/tmp/claude-502/relecteur18/verdict32.md`

```
**Verdict de l'agent relecteur : APPROUVÉ**

Périmètre relu : `git diff origin/main...HEAD`, soit les commits `cb90950` (tests) et `2b4bdda` (code), dans `tests/brique1.test.ts` et `src/brique1-recherche/levenshtein.ts`.

## Critères d'acceptation (issue #24)

| Critère | Preuve | |
| --- | --- | --- |
| Distance juste pour deux mots de n'importe quelle longueur, jamais `undefined` | Comparée à ma table naïve complète : 30 000 couples de 0 à 200 caractères (alphabet avec `é` et émoji), testés dans les deux sens, contre `""` et contre `"x"`, en alternant un tour de mots longs et un tour de mots courts. **0 écart** | OK |
| Chaque champ d'un compte lu une seule fois | Compte espion dont les accesseurs changent de valeur à la deuxième lecture : `id` est lu 1 fois, `pseudo` 1 fois, et ce sont les valeurs vérifiées qui sont rendues | OK |
| Test d'abord (rouge), puis le correctif ; contrat inchangé | À `cb90950` : 6 échecs sur 34, pour la bonne raison (`undefined` au lieu de 40, `false` au lieu de `true`, `id: -1` entré sans vérification). Le diff ne touche que les 2 fichiers de l'issue | OK |
| `npm run verifier` | sortie 0 ; 353 tests, 353 passent ; `levenshtein.ts` à 100 % en lignes, branches et fonctions | OK |

## Les questions de l'orchestrateur

1. **Les rangées agrandies ne gardent rien d'un appel à l'autre.**
   - La rangée 0 est réécrite de 0 à `longueurB`.
   - Chaque rangée suivante est écrite en entier avant d'être lue.
   - Les deux rangées s'agrandissent ensemble, donc l'échange les garde de même taille.
   - Les cases en trop, au-delà de `longueurB`, ne sont jamais lues.
   - Les rangées ne rétrécissent jamais. C'est voulu et sans risque : au pire, 2 × 201 entiers dans mes essais.
2. **Le chemin chaud ne paie pas le correctif.** J'ai remplacé `Int32Array` par une version qui compte les allocations. Après les 2 allocations du chargement, 20 recherches contre 50 000 pseudos n'allouent **0** tableau. Le seul coût ajouté est une comparaison par distance.
3. **Erreurs et ordre inchangés.** Mes essais de comptes mal formés donnent les mêmes messages qu'avant, dans l'ordre objet, puis id, puis pseudo :
   - `null` et `5` : « n'est pas un objet » ;
   - id `"1"` : TypeError ;
   - id `-1` et `2**53` : RangeError ;
   - pseudo `42` : TypeError ;
   - pseudo `"ab"` : RangeError ;
   - id `-1` avec pseudo `42` : c'est l'id qui est signalé ;
   - comptes non tableau, saisie de 33 caractères, saisie de type nombre : les messages exacts du contrat.
4. **La garde `dernier !== undefined` sert vraiment.** Tant que la liste n'est pas pleine, `meilleurs[9]` vaut `undefined` : c'est elle qui fait entrer les 10 premiers comptes. Retirée, la recherche planterait. La garde retirée sur `voisin` ne servait à rien, car `place > 0` garantit un voisin.
   - **Conversions restantes** : il n'en reste qu'une, `compte as { id: unknown; pseudo: unknown }`, et elle est sans risque. `unknown` force chaque champ à passer par un `typeof` avant usage.
   - **Lectures de rangées sans `as number`** : elles restent dans les bornes, puisque `longueurB + 1 ≤ length` est maintenant garanti.
5. **Commits et périmètre** : le commit `test:` précède le commit `fix:`, et seuls les deux fichiers de l'issue changent.

## Problèmes

### Bloquants
Aucun.

### À améliorer plus tard
1. **Message ambigu pour un id qui n'est pas un nombre** : `String("1")` affiche « (reçu : 1) », et on croit que l'id était le nombre 1. Ce défaut existait avant cette PR. `JSON.stringify` ou des guillemets lèveraient l'ambiguïté. Cela ne compte pas contre la PR.
2. **Test « après un mot de 100 caractères, un mot court donne encore le bon résultat »** : il passe déjà sur l'ancien code. C'est un garde-fou de non-régression, il est utile, mais il ne fait pas partie de la preuve rouge.

## Ce que je n'ai pas vérifié
- La CI GitHub : seul `npm run verifier` a tourné, en local.
- Le temps de la recherche : je n'ai compté que les allocations, rien n'a été chronométré.

```

Résultat :

```
File created successfully at: /private/tmp/claude-502/relecteur18/verdict32.md (file state is current in your context — no need to Read it back)
```

### Outil : Bash

```bash
gh pr review 32 -R RaptorZ99/nuit-blanche-studio --comment --body-file /private/tmp/claude-502/relecteur18/verdict32.md && echo publié
```

Résultat :

```
publié
```

### Réponse de l'agent (15:38:42 UTC)

**Verdict PR #32 : APPROUVÉ.** Je l'ai publié comme relecture de type commentaire sur la PR #32. Le texte est aussi dans `/private/tmp/claude-502/relecteur18/verdict32.md`.

1. **La distance est maintenant juste pour toutes les longueurs.** J'ai relancé la comparaison à ma table naïve sur 30 000 couples de 0 à 200 caractères, dans les deux sens, contre le mot vide et contre `"x"`, en alternant mots longs et mots courts : aucun écart.
   - Les rangées agrandies ne gardent rien d'un appel à l'autre. La rangée 0 est réécrite à chaque appel, chaque rangée est écrite en entier avant d'être lue, et les deux s'agrandissent ensemble.
   - Elles ne rétrécissent jamais, ce qui est sans risque.
2. **Le chemin chaud ne paie pas le correctif.** J'ai compté les créations de `Int32Array` : aucune pendant 20 recherches contre 50 000 pseudos. Le seul coût ajouté est une comparaison par distance.
3. **La fabrique lit chaque champ une seule fois.** Un compte piégé, dont `id` et `pseudo` changent de valeur à la deuxième lecture, est lu une fois par champ, et c'est la valeur vérifiée qui est gardée. Mes essais de comptes mal formés donnent les mêmes messages qu'avant, dans l'ordre objet, puis id, puis pseudo, comme le contrat le demande.
4. **La garde `dernier !== undefined` sert vraiment.** C'est elle qui laisse entrer les 10 premiers comptes tant que la liste n'est pas pleine ; sans elle, la recherche planterait. Celle qu'on a retirée sur `voisin` ne servait à rien.
   - Il ne reste qu'une conversion, `compte as { id: unknown; pseudo: unknown }`, et elle ne cache aucun risque : chaque champ passe par un `typeof` avant d'être utilisé.
5. **Commits, périmètre et `npm run verifier` sont en ordre.**
   - Le commit de tests `cb90950` passe avant le code `2b4bdda`. Il échoue bien sur l'ancien code (6 tests sur 34) et pour la bonne raison : `undefined` au lieu de 40, et un id de -1 qui entrait sans vérification.
   - Seuls les deux fichiers de l'issue ont changé.
   - `npm run verifier` passe : 353 tests sur 353, `levenshtein.ts` couvert à 100 %.

**Ce qui reste, sans bloquer :**
- Le message d'erreur d'un id qui n'est pas un nombre affiche « (reçu : 1) » pour la chaîne `"1"`, ce qui est ambigu. Le défaut existait avant cette PR.
- Un des 7 nouveaux tests passe déjà sur l'ancien code. Il protège contre une régression, mais ne compte pas dans la preuve en rouge.
- Je n'ai pas vu la CI GitHub, et je n'ai rien chronométré : j'ai seulement compté les allocations.

Je n'ai modifié aucun fichier suivi. Le worktree a été mis à jour avec `git pull`.
