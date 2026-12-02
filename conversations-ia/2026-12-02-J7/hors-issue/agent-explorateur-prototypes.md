# Conversation IA - agent explorateur (Explore)

- Agent : agent explorateur (Explore)
- Effort : par défaut
- Issue : hors issue - recherche des prototypes du 29 novembre
- Agent parent : orchestrateur (Claude Fable 5.2)
- Date : 2026-12-02

Export fait par l'orchestrateur à partir de la transcription de l'agent. Les adresses et les jetons sont masqués, les chemins absolus raccourcis, les résultats d'outil de plus de 3 000 caractères coupés.

## Consigne reçue (14:20:03 UTC)

Recherche en lecture seule, profondeur « medium ». Ne modifie rien.

Contexte : le 29 novembre 2026, une équipe d'étudiants a cadré un projet (simulation du serveur d'un jeu en ligne, « Nuit Blanche Studio / Terres d'Estuaire ») avec Claude Code. Leur journal dit : « les volumes, recalés par de petits prototypes jetables (hors du dépôt) ». Je cherche ces prototypes, ou à défaut les paramètres chiffrés qu'ils utilisaient, pour écrire aujourd'hui le générateur de données sans rien inventer.

Où chercher :
1. `<cours>/` et ses sous-dossiers (hors `node_modules`, hors `.git`) : fichiers `.ts`, `.js`, `.mjs`, `.json` récents (fin novembre 2026) qui parlent de pseudos, minuteries, carte, coffres, montures.
2. `/private/tmp/claude-502/` et `/tmp` : anciens dossiers temporaires de sessions Claude (scratchpad).
3. Les transcriptions de sessions dans `~/.claude/projects/` : dossiers dont le nom contient `Algorithmie-comparative`, fichiers `.jsonl` datés autour du 29 novembre 2026. Cherche par mots-clés (`grep -l`) : `rareté`, `coefficient`, `infranchissable`, `légendaire`, `bœuf`, `syllabe`, `xX_`, `mulberry`, `prototype`. Ces fichiers sont gros : utilise `grep -o` avec un peu de contexte, ne les affiche jamais en entier.

Ce que je veux en retour, pour chaque paramètre trouvé, avec le chemin de la source :
- brique 1 (pseudos) : syllabes ou règles de fabrication des pseudos, part de pseudos décorés, types de fautes et leurs parts ;
- brique 2 (minuteries) : durées par sorte, taux de réarmement, de report, d'annulation ;
- brique 3 (carte) : méthode de fabrication de la carte, proportions de chaque terrain (plaine, forêt, colline, marais, eau, montagne), façon de faire des îles, distance monstre-joueur ;
- brique 4 (coffres) : nombre de villes et leurs noms, coefficients de rareté, fourchettes de poids, tirage de la valeur par ville, nombre de coffres ;
- le générateur de nombres pseudo-aléatoires utilisé (nom, code).

Si tu trouves le code d'un prototype, donne son chemin et colle les constantes utiles (pas tout le fichier). Si tu ne trouves rien, dis-le clairement et liste où tu as cherché. Ne rapporte aucune adresse e-mail, aucun jeton, aucune donnée personnelle. Réponse courte et structurée.

### Réponse de l'agent (14:20:06 UTC)

Je lance les recherches en parallèle sur les trois emplacements.

### Outil : Bash

```bash
cd "<cours>/" && ls -la && find . -path '*/node_modules' -prune -o -path '*/.git' -prune -o -type f \( -name '*.ts' -o -name '*.js' -o -name '*.mjs' -o -name '*.json' -o -name '*.md' \) -newermt '2026-11-20' -print 2>/dev/null | head -100
```

Résultat :

```
total 32
drwxr-xr-x@ 10 ~  staff    320 29 nov.  18:22 .
drwxr-xr-x  10 ~  staff    320  2 déc.  09:00 ..
-rw-r--r--@  1 ~  staff  14340  2 déc.  11:42 .DS_Store
drwxr-xr-x  15 ~  staff    480 13 nov.  15:40 ateliers
drwxr-xr-x@ 11 ~  staff    352  2 déc.  11:42 cours
drwxr-xr-x  16 ~  staff    512 26 nov.  17:07 efrei-logistique-perf
drwxr-xr-x   5 ~  staff    160  1 oct.  09:23 evaluations
drwxr-xr-x  15 ~  staff    480 29 nov.  18:29 nuit-blanche-studio
drwxr-xr-x  12 ~  staff    384 29 nov.  17:31 projet
drwxr-xr-x  14 ~  staff    448  9 nov.  10:34 ressources
./projet/FICHE_DE_CADRAGE_exemple.md
./projet/PROMPT_SUJET_LIBRE.md
./projet/PROMPT_GENERATEUR.md
./projet/FICHE_DE_CADRAGE.md
./nuit-blanche-studio/CAHIER_DES_CHARGES.md
./nuit-blanche-studio/JOURNAL_IA.md
./nuit-blanche-studio/README.md
./nuit-blanche-studio/BACKLOG.md
./nuit-blanche-studio/FICHE_DE_CADRAGE.md
./nuit-blanche-studio/CLAUDE.md
./ateliers/12/GRILLE-ADR-009.md
./ateliers/12/ADR-009-chargement.md
./ateliers/12/chargement.ts
./efrei-logistique-perf/adr/GRILLE-ADR-009.md
./efrei-logistique-perf/adr/ADR-009-chargement.md
./efrei-logistique-perf/bench/variantes/chargement.ts
./efrei-logistique-perf/bench/resultats/2026-11-26T16-06-50-chargement.json
./efrei-logistique-perf/bench/resultats/2026-11-26T16-06-46-chargement.json
```

### Outil : Bash

```bash
ls -la /private/tmp/claude-502/ 2>/dev/null; echo "---"; ls -la /tmp 2>/dev/null | head -50
```

Résultat :

```
total 0
drwxr-xr-x   3 ~  wheel   96  2 déc.  09:03 -Users-~-Desktop-Codyz
drwxr-xr-x   3 ~  wheel   96 26 nov.  17:04 -Users-~-Desktop-M2-EFREI-Algorithmie-comparative
drwx------   4 ~  wheel  128  2 déc.  13:48 -Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio
drwx------   6 ~  wheel  192  2 déc.  13:49 .
drwxrwxrwt  22 root          wheel  704  2 déc.  15:20 ..
drwx------   2 ~  wheel   64  2 déc.  09:01 bash-edit-diff
---
lrwxr-xr-x@ 1 root  wheel  11 13 août  04:51 /tmp -> private/tmp
```

### Outil : Bash

```bash
ls -la ~/.claude/projects/ 2>/dev/null | grep -i -E 'algorithm|nuit|estuaire'
```

Résultat :

```
drwxr-xr-x   7 ~  staff   224 29 nov.  17:34 -Users-~-Desktop-M2-EFREI-Algorithmie-comparative
drwxr-xr-x   5 ~  staff   160  2 déc.  14:55 -Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio
```

### Outil : Bash

```bash
find /private/tmp/claude-502/ -type f 2>/dev/null | head -100; echo "---"; ls -la "~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/" "~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/"
```

Résultat :

```
<tmp-session>/tasks/br3ide6tx.output
<tmp-session>/tasks/bpz08hzwy.output
<tmp-session>/images/4.jpg
<tmp-session>/images/5.png
<tmp-session>/images/6.png
<tmp-session>/scratchpad/prod.mjs
<tmp-session>/scratchpad/smoke.mjs
<tmp-session>/scratchpad/prod-portrait.mjs
<tmp-session>/scratchpad/prod-agency.png
<tmp-session>/scratchpad/lazy.mjs
<tmp-session>/scratchpad/pair.mjs
<tmp-session>/scratchpad/shot-file.mjs
<tmp-session>/scratchpad/portrait.mjs
<tmp-session>/scratchpad/prod-about.png
<tmp-session>/scratchpad/preview.log
<tmp-session>/scratchpad/outils/extraire_html.py
<tmp-session>/scratchpad/outils/extraire_images.py
<tmp-session>/scratchpad/outils/ocr.swift
<tmp-session>/scratchpad/outils/chaines.py
<tmp-session>/scratchpad/j7/J7.txt
<tmp-session>/scratchpad/j7/animations.js.txt
<tmp-session>/scratchpad/j7/animations-chaines.txt
<tmp-session>/scratchpad/founder/check.png
<tmp-session>/scratchpad/founder/preview.html
<tmp-session>/scratchpad/founder/preview.png
<tmp-session>/scratchpad/founder/src.png
<tmp-session>/scratchpad/founder/founder-240.webp
<tmp-session>/scratchpad/founder/founder.webp
<tmp-session>/scratchpad/portrait/_b.png.html
<tmp-session>/scratchpad/portrait/_c.png.html
<tmp-session>/scratchpad/portrait/method-0-light.png
<tmp-session>/scratchpad/portrait/contact-dark.png
<tmp-session>/scratchpad/portrait/contact-light.png
<tmp-session>/scratchpad/portrait/about-light.png
<tmp-session>/scratchpad/portrait/method-2-dark.png
<tmp-session>/scratchpad/portrait/hero-card-light.png
<tmp-session>/scratchpad/portrait/_e.png.html
<tmp-session>/scratchpad/portrait/_d.png.html
<tmp-session>/scratchpad/portrait/_d.png
<tmp-session>/scratchpad/portrait/_e.png
<tmp-session>/scratchpad/portrait/method-2-light.png
<tmp-session>/scratchpad/portrait/about-dark.png
<tmp-session>/scratchpad/portrait/_b.png
<tmp-session>/scratchpad/portrait/_c.png
<tmp-session>/scratchpad/portrait/_a.png.html
<tmp-session>/scratchpad/portrait/_a.png
<tmp-session>/scratchpad/portrait/hero-card-dark.png
<tmp-session>/scratchpad/portrait/method-0-dark.png
<tmp-session>/scratchpad/portrait/craft-dark.png
<tmp-session>/scratchpad/portrait/craft-light.png
<tmp-session>/scratchpad/txt/rendu1.txt
<tmp-session>/scratchpad/txt/rendu2.txt
<tmp-session>/scratchpad/txt/J6_projet.txt
<tmp-session>/scratchpad/projet/EFREI_AlgoComparative_CDC4_FestivalDesQuais.txt
<tmp-session>/scratchpad/projet/EFREI_AlgoComparative_CDC2_RiveDroiteExpress.txt
<tmp-session>/scratchpad/projet/EFREI_AlgoComparative_Rendu2_Projet_v3.txt
<tmp-session>/scratchpad/projet/EFREI_AlgoComparative_CDC3_PanierGirondin.txt
<tmp-session>/scratchpad/projet/EFREI_AlgoComparative_CDC5_TremplinAlternance.txt
<tmp-session>/scratchpad/projet/EFREI_AlgoComparative_CDC1_SujetLibre.txt
<tmp-session>/scratchpad/sondes/sonde4b-butin-rarete.ts
<tmp-session>/scratchpad/sondes/sonde5-pgtrgm.ts
<tmp-session>/scratchpad/sondes/sonde4-butin.ts
<tmp-session>/scratchpad/sondes/alea.ts
<tmp-session>/scratchpad/sondes/sonde2-minu
[… 2718 caractères coupés à l'export]
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio" && ls -la && git log --oneline -20 2>/dev/null; find . -path ./node_modules -prune -o -path ./.git -prune -o -type f -print | head -80
```

Résultat :

```
total 112
drwxr-xr-x  15 ~  staff    480 29 nov.  18:29 .
drwxr-xr-x@ 10 ~  staff    320 29 nov.  18:22 ..
drwxr-xr-x  12 ~  staff    384 29 nov.  18:57 .git
-rw-r--r--   1 ~  staff     30 29 nov.  18:14 .gitignore
drwxr-xr-x   3 ~  staff     96 29 nov.  18:12 adr
-rw-r--r--   1 ~  staff   2791 29 nov.  18:56 BACKLOG.md
drwxr-xr-x   3 ~  staff     96 29 nov.  18:12 bench
-rw-r--r--   1 ~  staff   9473 29 nov.  18:56 CAHIER_DES_CHARGES.md
-rw-r--r--   1 ~  staff   5075 29 nov.  18:56 CLAUDE.md
drwxr-xr-x   3 ~  staff     96 29 nov.  18:12 conversations-ia
-rw-r--r--   1 ~  staff  12741 29 nov.  18:56 FICHE_DE_CADRAGE.md
-rw-r--r--   1 ~  staff   1497 29 nov.  18:56 JOURNAL_IA.md
-rw-r--r--   1 ~  staff   4410 29 nov.  18:56 README.md
drwxr-xr-x   7 ~  staff    224 29 nov.  18:56 src
drwxr-xr-x   3 ~  staff     96 29 nov.  18:12 tests
a27dfd9 Brique 4 : transfert entre deux villes, coffre et inventaire modulables
df45634 Cadrage du sujet libre : cahier des charges et fiche de cadrage
./CAHIER_DES_CHARGES.md
./JOURNAL_IA.md
./README.md
./.gitignore
./BACKLOG.md
./FICHE_DE_CADRAGE.md
./CLAUDE.md
./adr/.gitkeep
./tests/.gitkeep
./conversations-ia/.gitkeep
./bench/resultats/.gitkeep
./src/brique3-chemins/.gitkeep
./src/brique4-transfert/.gitkeep
./src/serveur/.gitkeep
./src/brique1-recherche/.gitkeep
./src/brique2-minuteries/.gitkeep
```

### Réponse de l'agent (14:20:17 UTC)

Les prototypes sont dans un scratchpad (`sondes/`). Je les lis.

### Outil : Bash

```bash
cd "<tmp-session>/scratchpad/sondes/" && ls -la && wc -l *
```

Résultat :

```
total 88
drwxr-xr-x  10 ~  wheel   320 29 nov.  18:55 .
drwxr-xr-x   5 ~  wheel   160  1 déc.  00:07 ..
-rw-r--r--   1 ~  wheel   594 29 nov.  18:05 alea.ts
-rw-r--r--   1 ~  wheel  5455 29 nov.  18:05 sonde1-pseudos.ts
-rw-r--r--   1 ~  wheel  4928 29 nov.  18:06 sonde2-minuteries.ts
-rw-r--r--   1 ~  wheel  4321 29 nov.  18:07 sonde3-carte.ts
-rw-r--r--   1 ~  wheel  2745 29 nov.  18:07 sonde4-butin.ts
-rw-r--r--   1 ~  wheel  2849 29 nov.  18:08 sonde4b-butin-rarete.ts
-rw-r--r--   1 ~  wheel  2351 29 nov.  18:10 sonde5-pgtrgm.ts
-rw-r--r--   1 ~  wheel  3514 29 nov.  18:55 sonde6-transfert.ts
       7 alea.ts
      68 sonde1-pseudos.ts
      48 sonde2-minuteries.ts
      35 sonde3-carte.ts
      21 sonde4-butin.ts
      21 sonde4b-butin-rarete.ts
      21 sonde5-pgtrgm.ts
      26 sonde6-transfert.ts
     247 total
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/alea.ts`

Résultat :

```
1	export function graine(s: number) {
2	  let a = s >>> 0;
3	  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
4	}
5	export function chrono(fn: () => void): number { const t = performance.now(); fn(); return performance.now() - t; }
6	export function p95(v: number[]) { const s = v.slice().sort((a, b) => a - b); return s[Math.floor(s.length * 0.95)]; }
7	export function med(v: number[]) { const s = v.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; }
8	
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde1-pseudos.ts`

Résultat :

```
1	import { graine, p95, med } from "./alea.ts";
2	const N = Number(process.argv[2] ?? 500000);
3	const r = graine(2026);
4	const debuts = ["dark","shadow","draco","drako","lune","brume","kro","zel","mira","nox","sky","fire","ice","lord","kill","pro","noob","wolf","loup","ange","demon","neko","kaze","ryu","gob","orc","elfe","mage","rogue","tank","heal","pixel","garou","vamp","zero","alpha","omega","storm","black","red","blue","king","queen","sir","dame","petit","grand","super","mega","ultra"];
5	const milieux = ["", "", "", "a","o","i","y","ou","ax","ix","or","an","el","us","ka","ra","ta","mo","ne","li"];
6	const fins = ["fire","feu","slayer","hunter","killer","master","lord","sama","kun","chan","man","boy","girl","star","blade","lame","heart","coeur","soul","ame","fang","croc","wing","aile","bane","x","z","",""];
7	const vus = new Set<string>(); const pseudos: string[] = [];
8	const cap = (s: string) => (s && r() < 0.5 ? s[0].toUpperCase() + s.slice(1) : s);
9	while (pseudos.length < N) {
10	  let p = cap(debuts[Math.floor(r() * debuts.length)]) + milieux[Math.floor(r() * milieux.length)] + cap(fins[Math.floor(r() * fins.length)]);
11	  const x = r();
12	  if (x < 0.35) p += String(Math.floor(r() * 10000));
13	  else if (x < 0.45) p = "xX_" + p + "_Xx";
14	  else if (x < 0.55) p = p + "_" + String(Math.floor(r() * 100));
15	  if (p.length < 3 || vus.has(p)) continue;
16	  vus.add(p); pseudos.push(p);
17	}
18	// fautes
19	function faute(s: string): string {
20	  const i = Math.floor(r() * s.length), k = r();
21	  if (k < 0.25 && s.length > 3) return s.slice(0, i) + s.slice(i + 1);
22	  if (k < 0.5) return s.slice(0, i) + "abcdefghijklmnopqrstuvwxyz"[Math.floor(r() * 26)] + s.slice(i);
23	  if (k < 0.75) return s.slice(0, i) + "abcdefghijklmnopqrstuvwxyz"[Math.floor(r() * 26)] + s.slice(i + 1);
24	  if (i < s.length - 1) return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);
25	  return s.toLowerCase();
26	}
27	const Q = 300; const cibles: number[] = []; const saisies: string[] = [];
28	for (let q = 0; q < Q; q++) { const c = Math.floor(r() * N); cibles.push(c); saisies.push(faute(pseudos[c])); }
29	const norm = (s: string) => s.toLowerCase();
30	// Levenshtein force brute
31	function lev(a: string, b: string, buf: Int32Array): number {
32	  const m = b.length; for (let j = 0; j <= m; j++) buf[j] = j;
33	  for (let i = 1; i <= a.length; i++) { let diag = buf[0]; buf[0] = i; const ca = a.charCodeAt(i - 1);
34	    for (let j = 1; j <= m; j++) { const tmp = buf[j]; buf[j] = Math.min(buf[j] + 1, buf[j - 1] + 1, diag + (ca === b.charCodeAt(j - 1) ? 0 : 1)); diag = tmp; } }
35	  return buf[m];
36	}
37	const low = pseudos.map(norm);
38	if (N <= 500000) {
39	  const buf = new Int32Array(64); const tb: number[] = []; let ok = 0;
40	  for (let q = 0; q < 20; q++) { const s = norm(saisies[q]); const t = performance.now(); let best = 1e9, bi = -1;
41	    for (let i = 0; i < N; i++) { const d = lev(s, low[i], buf); if (d < best) { best = d; bi = i; } }
42	   
[… 2652 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde2-minuteries.ts`

Résultat :

```
1	import { graine, p95, med } from "./alea.ts";
2	// N minuteries actives ; à chaque tour : on déclenche celles qui arrivent à échéance (dans l'ordre échéance puis armement),
3	// 60 % sont réarmées (recharge), on reporte R minuteries au hasard (prolonger/retarder), on en annule C (déconnexions).
4	const N = Number(process.argv[2] ?? 500000); const TOURS = 2000;
5	function duree(r: () => number) { const x = r(); if (x < 0.5) return 40 + Math.floor(r() * 560); if (x < 0.85) return 600 + Math.floor(r() * 5400); return 1200 + Math.floor(r() * 10800); }
6	function scenario(seed: number) { return graine(seed); }
7	const HORIZON = 12000;
8	interface File { armer(id: number, ech: number): void; reporter(id: number, ech: number): void; annuler(id: number): void; declencher(t: number, f: (id: number) => void): void; taille(): number }
9	// tas binaire, entrées périmées repérées par un numéro de version
10	function tas(cap: number): File {
11	  let ech = new Int32Array(cap * 2), seq = new Float64Array(cap * 2), ids = new Int32Array(cap * 2), ver = new Int32Array(cap * 2); let n = 0;
12	  const version = new Int32Array(cap); const vivant = new Uint8Array(cap); let s = 0;
13	  const avant = (a: number, b: number) => ech[a] < ech[b] || (ech[a] === ech[b] && seq[a] < seq[b]);
14	  const ech4 = (a: number, b: number) => { let t = ech[a]; ech[a] = ech[b]; ech[b] = t; let u = seq[a]; seq[a] = seq[b]; seq[b] = u; t = ids[a]; ids[a] = ids[b]; ids[b] = t; t = ver[a]; ver[a] = ver[b]; ver[b] = t; };
15	  const grandir = () => { const g = (x: any, C: any) => { const y = new C(x.length * 2); y.set(x); return y; }; ech = g(ech, Int32Array); seq = g(seq, Float64Array); ids = g(ids, Int32Array); ver = g(ver, Int32Array); };
16	  const pousser = (id: number, e: number) => { if (n === ech.length) grandir(); let i = n++; ech[i] = e; seq[i] = s++; ids[i] = id; ver[i] = version[id];
17	    while (i > 0) { const p = (i - 1) >> 1; if (!avant(i, p)) break; ech4(i, p); i = p; } };
18	  const retirer = () => { n--; ech4(0, n); let i = 0; while (2 * i + 1 < n) { let c = 2 * i + 1; if (c + 1 < n && avant(c + 1, c)) c++; if (!avant(c, i)) break; ech4(i, c); i = c; } };
19	  return { armer(id, e) { version[id]++; vivant[id] = 1; pousser(id, e); }, reporter(id, e) { if (!vivant[id]) return; version[id]++; pousser(id, e); },
20	    annuler(id) { vivant[id] = 0; version[id]++; },
21	    declencher(t, f) { while (n > 0 && ech[0] <= t) { const id = ids[0], v = ver[0]; retirer(); if (v === version[id] && vivant[id]) { vivant[id] = 0; f(id); } } }, taille: () => n };
22	}
23	// file à seaux : un seau par tour sur une roue de HORIZON tours, plus un débordement au-delà
24	function seaux(cap: number): File {
25	  const roue: number[][] = Array.from({ length: HORIZON }, () => []); const deb: [number, number, number][] = [];
26	  const version = new Int32Array(cap); const vivant = new Uint8Array(cap); const echeance = new Int32Array(cap); let maintenant = 0; let n = 0;
27	  const poser = (id: numb
[… 2044 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde3-carte.ts`

Résultat :

```
1	import { graine, p95, med } from "./alea.ts";
2	// Carte en cases, terrain par bruit de valeur à graine ; coût d'un pas = coût de la case où l'on entre ; 4 voisins.
3	const COTE = Number(process.argv[2] ?? 512); const V = COTE * COTE; const r = graine(42);
4	function bruit(echelle: number) { const g = Math.ceil(COTE / echelle) + 2; const grille = new Float64Array(g * g).map(() => r());
5	  const out = new Float64Array(V); for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) { const gx = x / echelle, gy = y / echelle, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
6	    const a = grille[y0 * g + x0], b = grille[y0 * g + x0 + 1], c = grille[(y0 + 1) * g + x0], d = grille[(y0 + 1) * g + x0 + 1]; out[y * COTE + x] = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy; } return out; }
7	const b1 = bruit(32), b2 = bruit(8); const cout = new Uint8Array(V); // 0 = infranchissable
8	for (let i = 0; i < V; i++) { const h = 0.7 * b1[i] + 0.3 * b2[i]; cout[i] = h < 0.36 ? 0 : h < 0.42 ? 8 : h < 0.55 ? 1 : h < 0.62 ? 3 : h < 0.66 ? 5 : 0; }
9	let mur = 0; for (let i = 0; i < V; i++) if (cout[i] === 0) mur++;
10	// tas binaire de (priorité, noeud)
11	let hp = new Float64Array(1 << 16), hn = new Int32Array(1 << 16), hs = 0;
12	function push(p: number, v: number) { if (hs === hp.length) { const a = new Float64Array(hs * 2); a.set(hp); hp = a; const b = new Int32Array(hs * 2); b.set(hn); hn = b; }
13	  let i = hs++; while (i > 0) { const q = (i - 1) >> 1; if (hp[q] <= p) break; hp[i] = hp[q]; hn[i] = hn[q]; i = q; } hp[i] = p; hn[i] = v; }
14	function pop(): number { const v = hn[0]; hs--; const p = hp[hs], n = hn[hs]; let i = 0; while (2 * i + 1 < hs) { let c = 2 * i + 1; if (c + 1 < hs && hp[c + 1] < hp[c]) c++; if (hp[c] >= p) break; hp[i] = hp[c]; hn[i] = hn[c]; i = c; } hp[i] = p; hn[i] = n; return v; }
15	const dist = new Float64Array(V); const tampon = new Uint32Array(V); let generation = 0;
16	function chemin(dep: number, arr: number, aEtoile: boolean, reinitNaive: boolean): [number, number] {
17	  generation++; if (reinitNaive) dist.fill(Infinity); hs = 0; const ax = arr % COTE, ay = (arr / COTE) | 0;
18	  const h = (v: number) => aEtoile ? Math.abs(v % COTE - ax) + Math.abs(((v / COTE) | 0) - ay) : 0;
19	  const get = (v: number) => reinitNaive ? dist[v] : (tampon[v] === generation ? dist[v] : Infinity);
20	  const set = (v: number, d: number) => { dist[v] = d; tampon[v] = generation; };
21	  set(dep, 0); push(h(dep), dep); let vus = 0;
22	  while (hs > 0) { const pr = hp[0]; const u = pop(); const du = get(u); if (pr - h(u) > du) continue; vus++; if (u === arr) return [du, vus];
23	    const x = u % COTE; const vs = [x > 0 ? u - 1 : -1, x < COTE - 1 ? u + 1 : -1, u >= COTE ? u - COTE : -1, u + COTE < V ? u + COTE : -1];
24	    for (const v of vs) { if (v < 0 || cout[v] === 0) continue; const d = du + cout[v]; if (d < get(v)) { set(v, d); push(d + h(v), v); } } }
25	  return [Infinity, vus];
26	}
27	// req
[… 1411 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde4-butin.ts`

Résultat :

```
1	import { graine, med, p95 } from "./alea.ts";
2	// Sac : capacité restante tirée entre 5 et 50 kg (en hectogrammes), n objets au sol, poids et valeur tirés à part.
3	const n = Number(process.argv[2] ?? 100); const r = graine(9); const ESSAIS = 200;
4	function tirage() { const w = new Int32Array(n), v = new Int32Array(n);
5	  for (let i = 0; i < n; i++) { const k = r(); w[i] = k < 0.5 ? 1 + Math.floor(r() * 20) : k < 0.85 ? 20 + Math.floor(r() * 80) : 100 + Math.floor(r() * 250); v[i] = 1 + Math.floor(r() * r() * 2000); }
6	  return { w, v, C: 50 + Math.floor(r() * 451) }; }
7	function glouton(w: Int32Array, v: Int32Array, C: number) { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[b] / w[b] - v[a] / w[a]); let c = 0, s = 0; for (const i of o) if (c + w[i] <= C) { c += w[i]; s += v[i]; } return s; }
8	function dyn(w: Int32Array, v: Int32Array, C: number) { const t = new Int32Array(C + 1); const marques = new Uint8Array(n * (C + 1));
9	  for (let i = 0; i < n; i++) for (let c = C; c >= w[i]; c--) { const a = t[c - w[i]] + v[i]; if (a > t[c]) { t[c] = a; marques[i * (C + 1) + c] = 1; } }
10	  return t[C]; }
11	function retour(w: Int32Array, v: Int32Array, C: number) { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[b] / w[b] - v[a] / w[a]); const W = o.map(i => w[i]), Vv = o.map(i => v[i]);
12	  let best = 0, noeuds = 0; const borne = (k: number, c: number, s: number) => { for (; k < n; k++) { if (W[k] <= c) { c -= W[k]; s += Vv[k]; } else return s + Vv[k] * c / W[k]; } return s; };
13	  const rec = (k: number, c: number, s: number) => { noeuds++; if (noeuds > 5e6) return; if (s > best) best = s; if (k === n || borne(k, c, s) <= best) return; if (W[k] <= c) rec(k + 1, c - W[k], s + Vv[k]); rec(k + 1, c, s); };
14	  rec(0, C, 0); return { best, noeuds }; }
15	const tg: number[] = [], td: number[] = [], tb: number[] = []; let ratio = 1, ratioMoy = 0, nMax = 0, plafond = 0;
16	for (let e = 0; e < ESSAIS; e++) { const { w, v, C } = tirage();
17	  let a = performance.now(); const g = glouton(w, v, C); tg.push(performance.now() - a);
18	  a = performance.now(); const d = dyn(w, v, C); td.push(performance.now() - a);
19	  a = performance.now(); const b = retour(w, v, C); tb.push(performance.now() - a); nMax = Math.max(nMax, b.noeuds); if (b.noeuds > 5e6) plafond++;
20	  ratio = Math.min(ratio, g / d); ratioMoy += g / d / ESSAIS; }
21	console.log(`n=${n}: glouton med ${med(tg).toFixed(3)} ms ; dynamique med ${med(td).toFixed(3)} ms p95 ${p95(td).toFixed(3)} ; backtracking med ${med(tb).toFixed(3)} ms p95 ${p95(tb).toFixed(3)} max ${Math.max(...tb).toFixed(1)} ms, ${nMax} noeuds au pire, ${plafond} plafonnés ; glouton = ${(100 * ratioMoy).toFixed(1)} % de l'optimum en moyenne, ${(100 * ratio).toFixed(1)} % au pire`);
22	
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde4b-butin-rarete.ts`

Résultat :

```
1	import { graine, med, p95 } from "./alea.ts";
2	// Sac : capacité restante tirée entre 5 et 50 kg (en hectogrammes), n objets au sol, poids et valeur tirés à part.
3	const n = Number(process.argv[2] ?? 100); const r = graine(9); const ESSAIS = 200;
4	function tirage() { const w = new Int32Array(n), v = new Int32Array(n);
5	  for (let i = 0; i < n; i++) { const k = r(); w[i] = k < 0.5 ? 1 + Math.floor(r() * 20) : k < 0.85 ? 20 + Math.floor(r() * 80) : 100 + Math.floor(r() * 250); { const q = r(); const rang = q < 0.6 ? 1 : q < 0.88 ? 3 : q < 0.98 ? 8 : 20; v[i] = Math.max(1, Math.round(w[i] * rang * (0.9 + 0.2 * r()))); } }
6	  return { w, v, C: 50 + Math.floor(r() * 451) }; }
7	function glouton(w: Int32Array, v: Int32Array, C: number) { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[b] / w[b] - v[a] / w[a]); let c = 0, s = 0; for (const i of o) if (c + w[i] <= C) { c += w[i]; s += v[i]; } return s; }
8	function dyn(w: Int32Array, v: Int32Array, C: number) { const t = new Int32Array(C + 1); const marques = new Uint8Array(n * (C + 1));
9	  for (let i = 0; i < n; i++) for (let c = C; c >= w[i]; c--) { const a = t[c - w[i]] + v[i]; if (a > t[c]) { t[c] = a; marques[i * (C + 1) + c] = 1; } }
10	  return t[C]; }
11	function retour(w: Int32Array, v: Int32Array, C: number) { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[b] / w[b] - v[a] / w[a]); const W = o.map(i => w[i]), Vv = o.map(i => v[i]);
12	  let best = 0, noeuds = 0; const borne = (k: number, c: number, s: number) => { for (; k < n; k++) { if (W[k] <= c) { c -= W[k]; s += Vv[k]; } else return s + Vv[k] * c / W[k]; } return s; };
13	  const rec = (k: number, c: number, s: number) => { noeuds++; if (noeuds > 5e6) return; if (s > best) best = s; if (k === n || borne(k, c, s) <= best) return; if (W[k] <= c) rec(k + 1, c - W[k], s + Vv[k]); rec(k + 1, c, s); };
14	  rec(0, C, 0); return { best, noeuds }; }
15	const tg: number[] = [], td: number[] = [], tb: number[] = []; let ratio = 1, ratioMoy = 0, nMax = 0, plafond = 0;
16	for (let e = 0; e < ESSAIS; e++) { const { w, v, C } = tirage();
17	  let a = performance.now(); const g = glouton(w, v, C); tg.push(performance.now() - a);
18	  a = performance.now(); const d = dyn(w, v, C); td.push(performance.now() - a);
19	  a = performance.now(); const b = retour(w, v, C); tb.push(performance.now() - a); nMax = Math.max(nMax, b.noeuds); if (b.noeuds > 5e6) plafond++;
20	  ratio = Math.min(ratio, g / d); ratioMoy += g / d / ESSAIS; }
21	console.log(`n=${n}: glouton med ${med(tg).toFixed(3)} ms ; dynamique med ${med(td).toFixed(3)} ms p95 ${p95(td).toFixed(3)} ; backtracking med ${med(tb).toFixed(3)} ms p95 ${p95(tb).toFixed(3)} max ${Math.max(...tb).toFixed(1)} ms, ${nMax} noeuds au pire, ${plafond} plafonnés ; glouton = ${(100 * ratioMoy).toFixed(1)} % de l'optimum en moyenne, ${(100 * ratio).toFixed(1)} % au pire`);
22	
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde6-transfert.ts`

Résultat :

```
1	import { graine, med, p95 } from "./alea.ts";
2	// Transfert banque A -> ville B : n objets dans le coffre (taille modulable), capacité modulable (sac seul, cheval, mule, boeuf).
3	const [nMin, nMax, parTour] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4])];
4	const r = graine(11); const ESSAIS = 150;
5	const montures = [[0.3, 500], [0.35, 2000], [0.25, 4500], [0.1, 15500]];
6	function capacite() { let x = r(); for (const [p, c] of montures) { if (x < p) return c; x -= p; } return 500; }
7	function tirage() { const n = nMin + Math.floor(r() * (nMax - nMin + 1)); const w = new Int32Array(n), v = new Int32Array(n);
8	  for (let i = 0; i < n; i++) { const k = r(); w[i] = k < 0.5 ? 1 + Math.floor(r() * 20) : k < 0.85 ? 20 + Math.floor(r() * 80) : 100 + Math.floor(r() * 250);
9	    const q = r(); const rang = q < 0.6 ? 1 : q < 0.88 ? 3 : q < 0.98 ? 8 : 20; v[i] = Math.max(1, Math.round(w[i] * rang * (0.9 + 0.2 * r()))); }
10	  return { n, w, v, C: capacite() }; }
11	function glouton(n: number, w: Int32Array, v: Int32Array, C: number) { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[b] / w[b] - v[a] / w[a]); let c = 0, s = 0; for (const i of o) if (c + w[i] <= C) { c += w[i]; s += v[i]; } return s; }
12	function dyn(n: number, w: Int32Array, v: Int32Array, C: number) { let tot = 0; for (let i = 0; i < n; i++) tot += w[i]; const Ce = Math.min(C, tot);
13	  const t = new Int32Array(Ce + 1); const m = new Uint8Array(n * (Ce + 1));
14	  for (let i = 0; i < n; i++) for (let c = Ce; c >= w[i]; c--) { const a = t[c - w[i]] + v[i]; if (a > t[c]) { t[c] = a; m[i * (Ce + 1) + c] = 1; } } return t[Ce]; }
15	function retour(n: number, w: Int32Array, v: Int32Array, C: number) { const o = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[b] / w[b] - v[a] / w[a]); const W = o.map(i => w[i]), V = o.map(i => v[i]);
16	  let best = 0, noeuds = 0; const borne = (k: number, c: number, s: number) => { for (; k < n; k++) { if (W[k] <= c) { c -= W[k]; s += V[k]; } else return s + V[k] * c / W[k]; } return s; };
17	  const rec = (k: number, c: number, s: number) => { if (++noeuds > 2e6) return; if (s > best) best = s; if (k === n || borne(k, c, s) <= best) return; if (W[k] <= c) rec(k + 1, c - W[k], s + V[k]); rec(k + 1, c, s); };
18	  rec(0, C, 0); return { best, noeuds }; }
19	const tg: number[] = [], td: number[] = [], tb: number[] = []; let ok95 = 0, pire = 1, plafond = 0, nMaxNoeuds = 0;
20	for (let e = 0; e < ESSAIS; e++) { const { n, w, v, C } = tirage();
21	  let a = performance.now(); const g = glouton(n, w, v, C); tg.push(performance.now() - a);
22	  a = performance.now(); const d = dyn(n, w, v, C); td.push(performance.now() - a);
23	  a = performance.now(); const b = retour(n, w, v, C); tb.push(performance.now() - a); if (b.noeuds > 2e6) plafond++; nMaxNoeuds = Math.max(nMaxNoeuds, b.noeuds);
24	  if (g >= 0.95 * d) ok95++; pire = Math.min(pire, g / d); }
25	const moy = (t: number[]) => t.reduce((x, y) => x + 
[… 583 caractères coupés à l'export]
```

### Outil : Read

Fichier : `<tmp-session>/scratchpad/sondes/sonde5-pgtrgm.ts`

Résultat :

```
1	import { PGlite } from "<cours>/efrei-logistique-perf/node_modules/@electric-sql/pglite/dist/index.js";
2	import { pg_trgm } from "<cours>/efrei-logistique-perf/node_modules/@electric-sql/pglite/dist/contrib/pg_trgm.js";
3	import { graine, med, p95 } from "./alea.ts";
4	const N = Number(process.argv[2] ?? 50000); const r = graine(2026);
5	const a = ["dark","shadow","draco","lune","brume","kro","zel","mira","nox","sky","fire","ice","lord","kill","pro","wolf","loup","ange","demon","neko","kaze","ryu","gob","orc","elfe","mage","tank","heal","pixel","garou"];
6	const b = ["","a","o","i","ou","ax","or","an","el","us","ka","ra"]; const c = ["fire","feu","slayer","hunter","master","lord","sama","star","blade","lame","heart","soul","fang","wing","x",""];
7	const vus = new Set<string>(); const ps: string[] = [];
8	while (ps.length < N) { let p = a[Math.floor(r() * a.length)] + b[Math.floor(r() * b.length)] + c[Math.floor(r() * c.length)]; const x = r(); if (x < 0.5) p += Math.floor(r() * 10000); else if (x < 0.6) p = "xx_" + p + "_xx"; if (!vus.has(p)) { vus.add(p); ps.push(p); } }
9	let t = performance.now();
10	const db = await PGlite.create({ extensions: { pg_trgm } });
11	await db.exec("CREATE EXTENSION pg_trgm; CREATE TABLE comptes (id int PRIMARY KEY, pseudo text NOT NULL);");
12	await db.query("COPY comptes (id, pseudo) FROM '/dev/blob'", [], { blob: new Blob([ps.map((p, i) => i + "\t" + p).join("\n") + "\n"]) });
13	const tCharge = performance.now() - t; t = performance.now();
14	await db.exec("CREATE INDEX comptes_trgm ON comptes USING gist (pseudo gist_trgm_ops);");
15	const tIndex = performance.now() - t;
16	const tq: number[] = []; let ok = 0;
17	for (let q = 0; q < 100; q++) { const k = Math.floor(r() * N); const s = ps[k]; const i = Math.floor(r() * s.length); const f = s.slice(0, i) + s.slice(i + 1);
18	  const d = performance.now(); const res = await db.query<{ id: number }>("SELECT id FROM comptes ORDER BY pseudo <-> $1 LIMIT 10", [f]); tq.push(performance.now() - d);
19	  if (res.rows.some(x => Number(x.id) === k)) ok++; }
20	console.log(`pg_trgm N=${N}: chargement ${(tCharge / 1000).toFixed(1)} s, index GiST ${(tIndex / 1000).toFixed(1)} s, requête med ${med(tq).toFixed(2)} ms p95 ${p95(tq).toFixed(2)} ms, top10 ${ok}/100`);
21	await db.close();
22	
```

### Réponse de l'agent (14:20:33 UTC)

Les prototypes sont trouvés. Je vérifie maintenant dans les transcriptions et les documents du dépôt ce qui manque (noms de terrains, îles, villes, rareté « légendaire », nombre de coffres).

### Outil : Bash

```bash
cd ~/.claude/projects/; for k in 'rareté' 'coefficient' 'infranchissable' 'légendaire' 'bœuf' 'syllabe' 'xX_' 'mulberry' 'prototype' 'sondes/' 'îles' 'île'; do echo "== $k"; grep -l -- "$k" -- */*.jsonl 2>/dev/null | grep -i algorithm; done
```

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio" && cat JOURNAL_IA.md; echo "======"; grep -n -i -E 'sonde|prototype|plaine|forêt|colline|marais|eau|montagne|île|ville|rareté|légendaire|coffre|monture|cheval|mule|bœuf|boeuf|pseudo|faute|minuter|réarm|report|annul|graine|mulberry|%' CAHIER_DES_CHARGES.md FICHE_DE_CADRAGE.md README.md BACKLOG.md CLAUDE.md | head -120
```

Résultat :

```
== rareté
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== coefficient
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== infranchissable
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== légendaire
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== bœuf
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== syllabe
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== xX_
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== mulberry
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== prototype
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/43d3f993-3270-45eb-8049-367a5926631f.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== sondes/
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== îles
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
== île
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative-nuit-blanche-studio/fc88b5d0-590a-4430-8179-eb7f8e495cb0.jsonl
-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl
```

Résultat :

```
# Journal IA - Les Loubards

Le 29 novembre 2026, M. Stoppini nous a autorisés à travailler avec l'IA sur tout le projet, à condition de comprendre ce qui est fait, et a repoussé au 29 novembre au soir le choix du sujet. Les conversations complètes sont dans `conversations-ia/`.

## Le cadrage (29 novembre 2026, Claude Code)

- Demandé : relire les documents du rendu 2, proposer des idées de sujet libre qui respectent le cadre, puis rédiger le cahier des charges, la fiche de cadrage et le squelette du dépôt.
- Gardé : le serveur d'un jeu en ligne, parce que les quatre familles y sont naturelles et qu'elles pèsent toutes sur le même budget de 50 ms ; les volumes, recalés par de petits prototypes jetables (hors du dépôt).
- Rejeté : une appli de randonnée (moins proche de nous) et une radio d'ambiance (le réseau des titres aurait été une brique plaquée).
- Une erreur de l'IA trouvée : sa première carte de prototype n'avait que 1 à 4 % de cases infranchissables, ce qui rendait les chemins trop faciles ; corrigée à environ un tiers.

## Brique 1 - retrouver un joueur

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :

## Brique 2 - les minuteries

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :

## Brique 3 - la poursuite des monstres

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :

## Brique 4 - les transferts entre villes

- Demandé :
- Gardé :
- Rejeté :
- Une erreur de l'IA trouvée :
======
BACKLOG.md:12:- [ ] Le générateur, échelle petite, graine 2026 : comptes, recherches, minuteries (1 et 2, Louis)
BACKLOG.md:17:- [ ] Le générateur, échelle petite : coffres de banque et demandes de transfert (4, Maxime)
CAHIER_DES_CHARGES.md:17:- Un pseudo est le nom qu'un joueur s'est choisi, unique dans le jeu, de 3 à 16 caractères (lettres, chiffres, tiret bas).
CAHIER_DES_CHARGES.md:19:- Le budget du tour est le partage des 50 ms fixé par le studio : 20 ms pour les chemins des monstres, 5 ms pour les recherches de pseudo, 5 ms pour les minuteries, 5 ms pour les transferts, et 15 ms réservées au reste du jeu (réseau, combats, sauvegardes), hors de ce projet.
CAHIER_DES_CHARGES.md:20:- « Pour 95 tours sur 100 » veut dire que 95 % des tours rejoués respectent le seuil : c'est ce que ressentent les joueurs au pic, mieux qu'une moyenne.
CAHIER_DES_CHARGES.md:21:- Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, une récolte qui repousse, la remise à zéro quotidienne. Son échéance est le tour où elle se déclenche.
CAHIER_DES_CHARGES.md:22:- Armer une minuterie, c'est la lancer ; la reporter, c'est changer son échéance (une potion bue une deuxième fois, un sort interrompu) ; l'annuler, c'est la retirer (un joueur qui se déconnecte).
CAHIER_DES_CHARGES.md:23:- La carte est découpée en cases carrées ; chaque case a un terrain : plaine, forêt, colline, marais, eau ou montagne.
CAHIER_DES_CHARGES.md:24:- Le coût d'un pas est le coût de la case où l
[… 18430 caractères coupés à l'export]
```

### Réponse de l'agent (14:21:03 UTC)

Le README du dépôt résume les paramètres des prototypes. Je cherche dans la transcription du 29 novembre les mesures de la carte, les villes et les points que les prototypes ne couvrent pas.

### Outil : Bash

```bash
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"; grep -o -E '.{0,200}% infranchissable.{0,300}' "$F" | sort -u | head -20
```

Résultat :

```
ugrep: error: error at position 95
:[^\n\x80-\xbf][\x80-\xbf]*){0,300}
      exceeds complexity limits___/
```

### Outil : Bash

```bash
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"; grep -o -E '.{0,250}(îles?|[Vv]illes? (de|du|d.Estuaire|:)|noms? des villes|mulberry).{0,250}' "$F" | sort -u | head -30
```

Résultat :

```
ugrep: error: error at position 173
^\n\x80-\xbf][\x80-\xbf]*){0,250}
    exceeds complexity limits___/
```

### Outil : Bash

```bash
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"; LC_ALL=C /usr/bin/grep -o -E '.{0,200}% infranchissable.{0,300}' "$F" | sort -u | head -20
```

Résultat :

```
grep: maximum repetition exceeds 255
```

### Outil : Bash

```bash
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"; LC_ALL=C /usr/bin/grep -o -E '.{0,200}(mulberry|Mulberry).{0,200}' "$F" | sort -u | head -10; echo ====; LC_ALL=C /usr/bin/grep -o -E '.{0,200}(nombre de villes|[0-9]+ villes|villes :|Villes :).{0,250}' "$F" | sort -u | head -20
```

Résultat :

```
[… earlier output omitted; full output: <tmp-session>/tasks/buhq9jk0k.output]
e à la mesure dans l'ADR.","-- Aucune source d'aléa sans graine : pas de `Math.random()`, pas d'heure, pas de `Date.now()` dans les données. On utilise un générateur pseudo-aléatoire à graine (mulberry32 par exemple). La graine du projet est 2026.","-- Le générateur n'écrit que des données : un fichier JSON par sorte d'objet dans `data/<échelle>/`, aucun index et aucun algorithme des briques. 
e à la mesure dans l'ADR.","+- Aucune source d'aléa sans graine : pas de `Math.random()`, pas d'heure, pas de `Date.now()` dans les données. On utilise un générateur pseudo-aléatoire à graine (mulberry32 par exemple). La graine du projet est 2026.","+- Le générateur n'écrit que des données : un fichier JSON par sorte d'objet dans `data/<échelle>/`, aucun index et aucun algorithme des briques. 
nte à la mesure dans l'ADR.\n- Aucune source d'aléa sans graine : pas de `Math.random()`, pas d'heure, pas de `Date.now()` dans les données. On utilise un générateur pseudo-aléatoire à graine (mulberry32 par exemple). La graine du projet est 2026.\n- Le générateur n'écrit que des données : un fichier JSON par sorte d'objet dans `data/<échelle>/`, aucun index et aucun algorithme des briques. De
umber[], journal?: (p: PasRecuit) => void, tousLes = 500, reglages: Reglages = RECUIT): { ordre: number[]; iterations: number } {\n   121\t  const k = depart.length, route = [0, ...depart, 0], alea = mulberry32(reglages.graine);\n   122\t  let courant = longueur(d, depart), meilleur = courant, meilleureRoute = route.slice();\n   123\t  let T = reglages.temperature;\n   124\t  if (k < 3) return { ordre: de
====
Command did not complete within its 120s timeout and was moved to the background (ID: buhq9jk0k). Output is being written to: <tmp-session>/tasks/buhq9jk0k.output. You will be notified when it completes. It is running now: do not start a second copy while it runs. If it is no longer needed, stop it with TaskStop. To check interim output, use Read on that file path.
```

### Outil : Bash

```bash
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"; LC_ALL=C /usr/bin/grep -o -E '(dijkstra|a\*) [0-9]+x[0-9]+ \([0-9]+ cases, [0-9]+ % infranchissable\)[^"]{0,200}' "$F" | sort -u | head -20
```

Résultat :

```
dijkstra 128x128 (16384 cases, 1 % infranchissable): atteignables med 0.101 ms p95 0.480 ms, 2188 cases visitées en moyenne ; inatteignables 0, 0 ms chacune\na* 128x128 (16384 cases, 1 % infranchissable): atteignables med 0.019 ms p95 0.183 ms, 420 c
dijkstra 128x128 (16384 cases, 22 % infranchissable): atteignables med 0.082 ms p95 0.531 ms, moyenne 0.133 ms, 1785 cases visitées ; inatteignables 0, 0 ms en moyenne, pire 0.0 ms\na* 128x128 (16384 cases, 22 % infranchissable): atteignables med 0.02
dijkstra 2048x2048 (4194304 cases, 33 % infranchissable): atteignables med 0.097 ms p95 0.841 ms, moyenne 0.302 ms, 3372 cases visitées ; inatteignables 1, 244.6 ms en moyenne, pire 244.6 ms\na* 2048x2048 (4194304 cases, 33 % infranchissable): atteignable
dijkstra 2048x2048 (4194304 cases, 4 % infranchissable): atteignables med 0.145 ms p95 0.921 ms, 3145 cases visitées en moyenne ; inatteignables 0, 0 ms chacune\na* 2048x2048 (4194304 cases, 4 % infranchissable): atteignables med 0.026 ms p95 0.254 ms, 6
dijkstra 512x512 (262144 cases, 3 % infranchissable): atteignables med 0.122 ms p95 0.923 ms, 3188 cases visitées en moyenne ; inatteignables 0, 0 ms chacune\na* 512x512 (262144 cases, 3 % infranchissable): atteignables med 0.024 ms p95 0.292 ms, 713 
dijkstra 512x512 (262144 cases, 33 % infranchissable): atteignables med 0.099 ms p95 0.854 ms, moyenne 0.223 ms, 2589 cases visitées ; inatteignables 1, 13.8 ms en moyenne, pire 13.8 ms\na* 512x512 (262144 cases, 33 % infranchissable): atteignables med
```

### Outil : Bash

```bash
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"; LC_ALL=C /usr/bin/grep -o -E '.{0,200}(1 a 4|1 à 4|1 \xc3\xa0 4) %.{0,200}' "$F" | sort -u | head -8
```

Résultat :

```
Command did not complete within its 60s timeout and was moved to the background (ID: bg6jy673m). Output is being written to: <tmp-session>/tasks/bg6jy673m.output. You will be notified when it completes. It is running now: do not start a second copy while it runs. If it is no longer needed, stop it with TaskStop. No output had been read from it when it was moved. A program that buffers its output, or a pipe into one such as tail, can keep the output file empty until the command finishes. To check interim output, use Read on that file path.
```

### Outil : Bash

```bash
F=<tmp-session>/tasks/buhq9jk0k.output; awk '/^====/{f=1;next} f' "$F" | cut -c1-500 | head -20
```

Résultat :

```
[exited with code 0]
```

### Outil : TaskStop

```json
{
  "task_id": "bg6jy673m"
}
```

Résultat :

```
{"message":"Successfully stopped task: bg6jy673m (F=\"~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl\"; LC_ALL=C /usr/bin/grep -o -E '.{0,200}(1 a 4|1 à 4|1 \\xc3\\xa0 4) %.{0,200}' \"$F\" | sort -u | head -8)","task_id":"bg6jy673m","task_type":"local_bash","command":"F=\"~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl\"; LC_ALL=C /usr/bin/grep -o -E '.{0,200}(1 a 4|1 à 4|1 \\xc3\\xa0 4) %.{0,200}' \"$F\" | sort -u | head -8"}
```

### Outil : Bash

```bash
python3 -I -c '
import re,sys
F="~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl"
s=open(F,encoding="utf-8",errors="replace").read()
for k in ["villes","Ville ","îles","remise à zéro quotidienne","quotidienne","sonde3","sonde4b","coefficient de rareté","rang","nombre de coffres","coffres par","un coffre par"]:
    seen=set(); out=[]
    for m in re.finditer(re.escape(k),s):
        c=s[max(0,m.start()-160):m.end()+220].replace("\\n"," ")
        key=c[100:260]
        if key in seen: continue
        seen.add(key); out.append(c)
    print("=====",k,len(out))
    for c in out[:6]: print("  >",c)
' | cut -c1-420 | head -120
```

Résultat :

```
===== villes 16
  > in d'un monstre vaincu : des objets qui ont chacun un poids, une valeur et une rareté (commun, rare, épique, légendaire).\ \",  \"- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-dire le nombre d'objets rangés, varie d'un joueur à l'autre.\ - Un objet a un poids, une rareté (c
  >  sac atteint au moins 95 % de la meilleure valeur possible pour 95 coffres sur 100, vérifié à la petite échelle. |\",  \"| 4. Préparer un transfert entre deux villes | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter dans son inventaire sans dépasser ce que sa monture peut porter, pour que leur revente en ville B rapporte le plus de pièces d'or. Cri
  > type":"user","message":{"role":"user","content":[{"tool_use_id":"toolu_01PKcZNAZCMVpDyBHkoUFEDb","type":"tool_result","content":"26:- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-di 28:- Un transfert, c'est un joueur qui prend des objets dans son coffre de la ville A pour alle
  >  Un transfert, c'est un joueur qui prend des objets dans son coffre de la ville A pour aller les revendre en ville B. 40:| 4. Préparer un transfert entre deux villes | Choisir, dans le coffre du joueur à la banque de la ville A, les objets à emporter dans son inventaire sans dé 46:| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Recherches de pseudo par tour | Minu
  > _error":false}]},"uuid":"d8999414-4e61-4a66-bab7-4db59b8621b4","timestamp":"2026-11-29T17:56:09.814Z","toolUseResult":{"stdout":"26:- Le monde compte plusieurs villes. Chaque ville a une banque où chaque joueur a son coffre, dans lequel il range ses objets. La taille du coffre, c'est-à-di 28:- Un transfert, c'est un joueur qui prend des objets dans son coffre de la ville A pour alle
  > coding=\"utf-8\").write(s)  maj(\"FICHE_DE_CADRAGE.md\", [ (\"| Maxime Caville | Brique 4, le butin |\", \"| Maxime Caville | Brique 4, les transferts entre villes |\"), (\"la carte et les demandes de chemin, les coffres et leurs ouvertures.\", \"la carte et les demandes de chemin, les coffres de banque et les demandes de transfert.\"), (\"5 ms pour les minuteries, 5 ms pour le 
===== Ville  0
===== îles 1
  > 00 est reportée et une sur 5 000 est annulée. - La carte : environ un tiers de cases infranchissables (eau et montagne), des marais au bord de l'eau, quelques îles. Le joueur poursuivi est à moins de 30 cases de son monstre. - Les coffres : des poids de 0,1 à 35 kg ; 60 % d'objets communs, 28 % rares, 10 % épiques, 2 % légendaires ; la valeur vaut le poids multiplié par un coeffi
===== remise à zéro quotidienne 11
  > ne. - Une minuterie est un compte à rebours du monde : la recharge d'un sort, l'effet d'une potion, la réapparition d'un monstre, un coffre qui se remplit, la remise à zéro quotidienne. Son échéanc
[… 13267 caractères coupés à l'export]
```

### Réponse de l'agent (14:24:48 UTC)

Il me reste à lire les tableaux d'échelles (volumes) dans le cahier des charges et le README, et à vérifier le dernier commit.

### Outil : Bash

```bash
cd "<cours>/nuit-blanche-studio" && sed -n '42,72p' CAHIER_DES_CHARGES.md; echo =====; sed -n '20,32p' README.md; echo =====; git show --stat a27dfd9 | head -20
```

Résultat :

```
## Les volumes et les trois échelles

Chaque échelle rejoue 400 tours, soit 20 secondes de jeu au pic. La capacité de l'inventaire ne dépend pas de l'échelle : 30 % des joueurs ont le sac seul, 35 % un cheval, 25 % une mule et 10 % un bœuf de trait.

| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Recherches de pseudo par tour | Minuteries en cours | Carte | Chemins demandés par tour | Transferts par tour | Objets dans le coffre |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Petite | le serveur de test du studio | 5 000 | 50 000 | une tous les 5 tours | 50 000 | 128 x 128, soit 16 384 cases | 20 | un tous les 2 tours | 10 à 50 |
| Moyenne | le pic du vendredi soir aujourd'hui | 50 000 | 500 000 | 2 | 500 000 | 512 x 512, soit 262 144 cases | 200 | 5 | 50 à 200 |
| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 20 | 5 000 000 | 2 048 x 2 048, soit 4 194 304 cases | 2 000 | 50 | 200 à 1 000 |

## Les données

Le générateur, à graine fixe, produit :

- Compte : identifiant, pseudo.
- Recherche : numéro du tour, texte tapé (exact, avec une faute ou introuvable), identifiant du compte visé (vide si introuvable).
- Minuterie de départ : identifiant, joueur, sorte (recharge, effet, réapparition, récolte, remise à zéro quotidienne), tour d'échéance.
- Événement de minuterie : numéro du tour, action (armer, reporter ou annuler), identifiant de la minuterie, joueur, nouveau tour d'échéance.
- Carte : largeur, hauteur, terrain de chaque case.
- Demande de chemin : numéro du tour, identifiant du monstre, case du monstre, case du joueur poursuivi.
- Coffre de banque : identifiant, joueur, ville, liste d'objets ; chaque objet a un nom, un poids en hectogrammes, une rareté et sa valeur de revente en pièces d'or dans chaque ville.
- Demande de transfert : numéro du tour, joueur, coffre de départ (ville A), ville d'arrivée B, monture, capacité de l'inventaire en hectogrammes.

Les instances de référence, écrites à la main dans tests/ :

- Brique 1 : 15 comptes et 6 saisies.
- Brique 2 : 8 minuteries sur 6 tours.
- Brique 3 : une carte de 6 x 6 cases et 3 demandes de chemin.
- Brique 4 : un coffre de 6 objets et deux demandes de transfert, avec deux capacités d'inventaire différentes.

## Ce qui reste libre
=====
Apple M2 Pro, 16 Go de mémoire, macOS 26 (Darwin 25.6.0), Node v24.22.1, sur secteur pendant les mesures.

## Les trois échelles

| Échelle | Ce qu'elle représente | Joueurs connectés | Comptes | Minuteries | Carte | Chemins par tour | Transferts par tour, objets dans le coffre |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Petite | le serveur de test | 5 000 | 50 000 | 50 000 | 128 x 128 | 20 | un tous les 2 tours, 10 à 50 objets |
| Moyenne | le pic d'aujourd'hui | 50 000 | 500 000 | 500 000 | 512 x 512 | 200 | 5 par tour, 50 à 200 objets |
| Grande | l'extension Grande Marée | 500 000 | 5 000 000 | 5 000 000 | 2 048 x 2 048 | 2 000 | 50 par tour, 200 à 1 000 objets |

Recherches de pseudo : une tou
[… 1177 caractères coupés à l'export]
```

### Réponse de l'agent (14:25:38 UTC)

J'ai retrouvé les prototypes. Ils sont hors du dépôt, dans le scratchpad de la session Claude du 29 novembre (fichiers écrits entre 18 h 05 et 18 h 55) :

`<tmp-session>/scratchpad/sondes/`

Fichiers : `alea.ts`, `sonde1-pseudos.ts`, `sonde2-minuteries.ts`, `sonde3-carte.ts`, `sonde4-butin.ts`, `sonde4b-butin-rarete.ts`, `sonde5-pgtrgm.ts`, `sonde6-transfert.ts`. Ce dossier est dans `/tmp` : un redémarrage peut l'effacer, il vaut mieux le copier rapidement.

Le README du dépôt (`.../nuit-blanche-studio/README.md`, lignes 38 à 41) résume ces paramètres en clair. La transcription correspondante est `~/.claude/projects/-Users-~-Desktop-M2-EFREI-Algorithmie-comparative/e76273df-11a0-469f-ab6d-47358c6526e5.jsonl`.

## Générateur pseudo-aléatoire (`alea.ts`)
C'est mulberry32 (constante `0x6d2b79f5`), sous le nom `graine` :
```ts
export function graine(s: number) {
  let a = s >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
```
Chaque prototype a sa propre graine : 2026 pour les pseudos, 7 pour les minuteries, 42 pour la carte, 9 pour le butin, 11 pour le transfert. La graine du projet est 2026.

## Brique 1, pseudos (`sonde1-pseudos.ts`)
```ts
const debuts = ["dark","shadow","draco","drako","lune","brume","kro","zel","mira","nox","sky","fire","ice","lord","kill","pro","noob","wolf","loup","ange","demon","neko","kaze","ryu","gob","orc","elfe","mage","rogue","tank","heal","pixel","garou","vamp","zero","alpha","omega","storm","black","red","blue","king","queen","sir","dame","petit","grand","super","mega","ultra"];
const milieux = ["", "", "", "a","o","i","y","ou","ax","ix","or","an","el","us","ka","ra","ta","mo","ne","li"];
const fins = ["fire","feu","slayer","hunter","killer","master","lord","sama","kun","chan","man","boy","girl","star","blade","lame","heart","coeur","soul","ame","fang","croc","wing","aile","bane","x","z","",""];
```
- **Fabrication** : début + milieu + fin. Le début et la fin prennent une majuscule une fois sur deux.
- **Décorations** :
  - 35 % reçoivent un nombre de 0 à 9999 à la fin ;
  - 10 % sont entourés de `xX_…_Xx` ;
  - 10 % reçoivent `_` et un nombre de 0 à 99 ;
  - 45 % restent nus.
  - Les doublons et les pseudos de moins de 3 caractères sont rejetés.
- **Fautes** (une par saisie, position au hasard) : 25 % de lettre oubliée (seulement si la longueur dépasse 3), 25 % de lettre en trop, 25 % de lettre remplacée, 25 % de deux lettres inversées. Si l'inversion tombe sur la dernière lettre, le pseudo passe en minuscules.
- **Parts des saisies** : le README annonce 70 % avec une faute, 20 % exactes et 10 % introuvables. Le prototype, lui, ne fait que des saisies avec faute (300).
- **À noter** : le cahier des charges limite les pseudos à 16 caractères, mais le prototype ne vérifie pas cette borne.
- `sonde5-pgtrgm.ts` utilise une version réduite de ces listes (50 % de chiffres, 10 % de `xx_…_xx` en minuscules).

## Brique 2, minuteries (`sonde2-minuteries.ts`)
Les durées sont en tours, à 20 tours par seconde :
```ts
function duree(r) { const x = r(); if (x < 0.5) return 40 + Math.floor(r() * 560); if (x < 0.85) return 600 + Math.floor(r() * 5400); return 1200 + Math.floor(r() * 10800); }
const HORIZON = 12000;
```
- **Durées par sorte** :
  - recharge : 50 %, de 2 à 30 s ;
  - effet : 35 %, de 30 s à 5 min ;
  - réapparition : 15 %, de 1 à 10 min.
- **Réarmement** : 60 % des minuteries déclenchées sont réarmées. Les autres sont remplacées par une nouvelle minuterie.
- **Report** : `round(N/1000)` minuteries par tour, nouvelle échéance à `t+1+floor(r*600)`.
- **Annulation** : `round(N/5000)` minuteries par tour, chacune suivie de l'armement d'une nouvelle.
- **Absent du prototype** : les sortes « récolte » et « remise à zéro quotidienne », pourtant prévues par le cahier des charges.

## Brique 3, carte (`sonde3-carte.ts`)
La carte vient d'un bruit de valeur à deux niveaux (interpolation bilinéaire), à l'échelle 32 avec un poids de 0,7 et à l'échelle 8 avec un poids de 0,3 :
```ts
const h = 0.7 * b1[i] + 0.3 * b2[i];
cout[i] = h < 0.36 ? 0 : h < 0.42 ? 8 : h < 0.55 ? 1 : h < 0.62 ? 3 : h < 0.66 ? 5 : 0;
```
- **Terrains par seuil** : eau sous 0,36, puis marais (coût 8), plaine (1), forêt (3), colline (5), et montagne à partir de 0,66.
- **Première version rejetée** (seuils 0.22 / 0.32 / 0.55 / 0.7 / 0.8) : seulement 1 à 4 % de cases infranchissables.
- **Mesuré dans la transcription** : 22 % d'infranchissable en 128x128, 33 % en 512x512 et en 2048x2048.
- **Part de chaque terrain** : elle n'a jamais été mesurée ni notée. Seul le total infranchissable l'est.
- **Îles** : rien ne les fabrique explicitement, elles sortent du bruit. Sur 400 demandes, une seule était inatteignable en 512 comme en 2048.
- **Distance monstre-joueur** : `R = 30`, avec dx et dy tirés chacun dans [-30, 30], sur 400 demandes. Le commentaire du code parle de distance de Manhattan, mais le tirage forme un carré : la distance de Manhattan peut aller jusqu'à 60.

## Brique 4, coffres (`sonde6-transfert.ts`, qui reprend `sonde4b`)
```ts
const montures = [[0.3, 500], [0.35, 2000], [0.25, 4500], [0.1, 15500]];
w[i] = k < 0.5 ? 1 + Math.floor(r() * 20) : k < 0.85 ? 20 + Math.floor(r() * 80) : 100 + Math.floor(r() * 250);
const rang = q < 0.6 ? 1 : q < 0.88 ? 3 : q < 0.98 ? 8 : 20;
v[i] = Math.max(1, Math.round(w[i] * rang * (0.9 + 0.2 * r())));
```
- **Poids** : 50 % de 1 à 20 hg, 35 % de 20 à 99 hg, 15 % de 100 à 349 hg.
- **Rareté et coefficients** : commun 60 % (×1), rare 28 % (×3), épique 10 % (×8), légendaire 2 % (×20).
- **Valeur** : poids × coefficient × un tirage entre 0,9 et 1,1. Le prototype ne calcule qu'une seule valeur, sans villes. Le README dit « un tirage à part pour chaque ville », mais ce n'est pas codé.
- **Taille du coffre** : tirage uniforme entre deux bornes passées en arguments (10 à 50, 50 à 200, 200 à 1 000 objets).
- **Montures** : sac seul 500 hg, cheval 2 000, mule 4 500, bœuf de trait 15 500.
- **Version abandonnée** (`sonde4-butin.ts`) : valeur `1+floor(r*r*2000)`, sans lien avec le poids, et sac de 5 à 50 kg.

## Ce qui n'existe nulle part
- **Villes** : ni nombre, ni noms. Le cahier des charges dit seulement « plusieurs villes ».
- **Nombre total de coffres** : non fixé. Le prototype tire un coffre neuf par transfert, 150 au total.
- **Part de chaque terrain**, comme dit plus haut.
- **Durées** de la récolte et de la remise à zéro quotidienne.

Pour ces points, il faut décider. Les sources ne permettent pas de les retrouver.

## Où j'ai cherché
- **Dossier du cours** : rien d'utile. Le dépôt `nuit-blanche-studio` ne contient que des documents et des `.gitkeep`.
- **`/private/tmp/claude-502/`** : les prototypes sont là.
- **Transcriptions** : dans `.../projects/...-Algorithmie-comparative/`, la session `e76273df` contient tous les mots-clés. La session `fc88b5d0` est celle d'aujourd'hui, je ne l'ai pas fouillée.
