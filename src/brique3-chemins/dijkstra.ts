// Brique 3, approche A : Dijkstra avec un tas, arrêté dès qu'il atteint le joueur
// (FICHE_DE_CADRAGE.md §4, brique 3). Responsable : Alexandre Duro.
//
// L'idée de Dijkstra : on fait grandir, depuis le monstre, une « tache » de cases
// dont on connaît le coût définitif, toujours par la case la moins chère encore
// en attente. Le tas range ces cases en attente pour donner la moins chère en
// O(log n). Dès que la case du joueur sort du tas, on a sa réponse : on s'arrête.
//
// La carte est rangée en tableaux compacts : un octet de coût d'entrée par case,
// et les quatre voisins se calculent à partir de l'indice. Pas de liste
// d'adjacence ni de matrice : à la moyenne échelle (262 144 cases), une matrice
// aurait 262 144 x 262 144 cases (fiche de cadrage).
//
// Notation des complexités : V cases, E arêtes. Chaque case a au plus quatre
// voisines, donc E <= 4 V.

import { type Carte, type Chemin, type ChercheurDeChemin, COUT_ENTREE } from "../contrat.ts";

/** Plus grande valeur d'un Uint32Array : le dernier numéro de recherche possible. */
const DERNIER_NUMERO = 0xffffffff;

/**
 * Vérifie une dimension de la carte (largeur ou hauteur) et la rend.
 *
 * Point que le contrat ne tranche pas : il dit « RangeError » pour une
 * dimension qui n'est pas un entier d'au moins 1. On suit sa règle commune :
 * une valeur qui n'est pas un nombre du tout (chaîne, null...) a le mauvais type,
 * donc TypeError ; un nombre non permis (0, -1, 1.5, NaN, Infinity) a le bon type
 * mais une mauvaise valeur, donc RangeError.
 *
 * @param nom « largeur » ou « hauteur », pour le message
 * @param valeur la valeur lue dans la carte
 * @returns la dimension, entier d'au moins 1
 * Complexité : O(1).
 */
function verifierDimension(nom: string, valeur: unknown): number {
  if (typeof valeur !== "number") {
    throw new TypeError(`Brique 3 : la ${nom} de la carte doit être un nombre`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < 1) {
    throw new RangeError(`Brique 3 : la ${nom} ${valeur} doit être un entier d'au moins 1`);
  }
  return valeur;
}

/**
 * Valide la carte et la range dans un tableau d'un octet par case : le coût
 * pour ENTRER dans la case (1, 3, 5 ou 8), ou 0 si elle est infranchissable
 * (eau, montagne). Le tableau est rangé par indice : case (x, y) en y * largeur + x.
 *
 * Elle existe pour faire tout le travail lent une seule fois, hors du tour : la
 * recherche n'a plus qu'à lire un octet, sans chaîne ni dictionnaire.
 *
 * Ordre des vérifications (règle du contrat : la première faute donne l'erreur) :
 * l'objet, la largeur, la hauteur, le type de chaque ligne, le nombre de
 * lignes, puis la longueur et les lettres de chaque ligne.
 *
 * Toutes les lignes sont vérifiées AVANT de créer le moindre tableau. Ainsi,
 * des dimensions énormes que les lignes ne suivent pas (largeur 2^52, ou 500
 * millions pour une ligne d'une lettre) sont refusées par une erreur de la
 * brique, sans réserver de mémoire. Une fois les lignes vérifiées,
 * largeur * hauteur est le nombre de lettres réellement reçues : l'allocation
 * ne peut pas dépasser la taille de la carte elle-même.
 *
 * Les lignes se parcourent avec une boucle sur les indices, pas avec `every` :
 * `every` saute les trous d'un tableau (new Array(2) n'a aucune case remplie),
 * alors que la boucle lit undefined et refuse la carte.
 *
 * @param carte la carte reçue, jamais modifiée
 * @returns les coûts d'entrée, un octet par case
 * Complexité : O(V), on lit chaque lettre deux fois (vérification, puis rangement).
 */
function rangerCarte(carte: Carte): { largeur: number; couts: Uint8Array } {
  if (typeof carte !== "object" || carte === null || Array.isArray(carte)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  const largeur = verifierDimension("largeur", carte.largeur);
  const hauteur = verifierDimension("hauteur", carte.hauteur);
  const lignes: unknown = carte.lignes;
  if (!Array.isArray(lignes)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  for (let y = 0; y < lignes.length; y++) {
    if (typeof lignes[y] !== "string") {
      throw new TypeError("Brique 3 : la carte est mal formée");
    }
  }
  if (lignes.length !== hauteur) {
    throw new RangeError(
      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
    );
  }
  for (let y = 0; y < hauteur; y++) {
    const ligne = lignes[y] as string;
    if (ligne.length !== largeur) {
      throw new RangeError(
        `Brique 3 : la ligne ${y} a ${ligne.length} lettres au lieu de ${largeur} (la largeur)`,
      );
    }
    for (let x = 0; x < largeur; x++) {
      const lettre = ligne[x] as string;
      // Object.hasOwn et non COUT_ENTREE[lettre] !== undefined : « constructor »
      // existe sur tout objet (piège signalé dans le contrat).
      if (!Object.hasOwn(COUT_ENTREE, lettre)) {
        throw new RangeError(`Brique 3 : la lettre « ${lettre} » en (${x}, ${y}) est inconnue`);
      }
    }
  }

  // La carte est valide : on peut allouer et ranger.
  const couts = new Uint8Array(largeur * hauteur);
  for (let y = 0; y < hauteur; y++) {
    const ligne = lignes[y] as string;
    for (let x = 0; x < largeur; x++) {
      couts[y * largeur + x] = COUT_ENTREE[ligne[x] as keyof typeof COUT_ENTREE] ?? 0;
    }
  }
  return { largeur, couts };
}

/**
 * Vérifie une case demandée (départ ou arrivée) avec les erreurs exactes du
 * contrat. Deux comparaisons : rien de coûteux, on peut l'appeler à chaque recherche.
 *
 * Elle rend la case à utiliser : la même, sauf -0. Pour JavaScript, -0 est un
 * entier qui vaut 0 (-0 === 0), donc c'est la case 0 ; mais Object.is et
 * assert.deepEqual le distinguent de 0, et le chemin rendu doit contenir 0.
 * Ajouter 0 suffit : -0 + 0 donne 0, et tout autre nombre reste inchangé.
 *
 * @param c la case reçue
 * @param nombreDeCases V, le nombre de cases de la carte
 * @returns la case, -0 changé en 0
 * Complexité : O(1).
 */
function lireCase(c: unknown, nombreDeCases: number): number {
  if (typeof c !== "number") {
    throw new TypeError("Brique 3 : une case doit être un nombre");
  }
  if (!Number.isInteger(c) || c < 0 || c >= nombreDeCases) {
    throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }
  return c + 0;
}

/**
 * Fabrique de l'approche A : valide la carte une fois, la range en tableaux
 * compacts et alloue une seule fois les tableaux de travail. Elle rend l'objet
 * dont la méthode `chercher` fait un Dijkstra à chaque demande.
 *
 * Les tableaux de travail (V cases chacun) :
 * - `precedente[i]` : la case d'où l'on vient pour atteindre i au meilleur
 *   coût, pour retrouver le chemin à la fin ;
 * - `tampons[i]` : le numéro de la dernière recherche qui a vu la case i
 *   (voir plus bas) ;
 * - le tas, rangé dans deux tableaux parallèles `tasCases` et `tasCouts`.
 *
 * Pourquoi des tampons : sans eux, chaque recherche devrait effacer les marques
 * « déjà vue » de toute la carte, soit 4 millions de cases à la grande échelle,
 * même si le joueur est à trois pas (piège noté dans CLAUDE.md). À la place,
 * chaque recherche prend un nouveau numéro. Une case n'est « vue » que si
 * tampons[i] vaut le numéro de la recherche en cours ; sinon la marque date
 * d'une recherche passée et ne compte pas, et precedente[i] non plus. Changer
 * de numéro efface tout d'un coup, en O(1).
 *
 * Quand le numéro fait le tour : les tampons sont des entiers de 32 bits, donc
 * après 4 294 967 295 recherches le numéro suivant n'existe plus. On remet
 * alors, une seule fois, tous les tampons à 0 (O(V)) et on repart du numéro 1.
 * Sans cette remise, un vieux tampon pourrait reprendre le numéro en cours et
 * faire croire qu'une case a déjà un coût. À 2 000 recherches par tour et 20
 * tours par seconde, cela arrive au bout d'environ 1 200 jours de partie.
 *
 * @param carte la carte, validée ici (erreurs du contrat), jamais modifiée
 * @returns le chercheur de chemin
 * Complexité : O(V) en temps et en mémoire, une seule fois par partie.
 */
export function creerChercheurDijkstra(carte: Carte): ChercheurDeChemin {
  const { largeur, couts } = rangerCarte(carte);
  const nombreDeCases = couts.length;

  const precedente = new Int32Array(nombreDeCases);
  const tampons = new Uint32Array(nombreDeCases);
  let numero = 0;

  // Une case n'entre qu'UNE fois dans le tas, et la première fois avec son
  // coût définitif. Pourquoi : le coût d'un pas ne dépend que de la case où
  // l'on entre. Pour une case v, tous les chemins qui y entrent paient le même
  // dernier pas, coût(v) ; le meilleur vient donc de la voisine u la moins
  // chère. Or Dijkstra sort les cases par coût croissant : la première voisine
  // de v qui sort du tas est justement la moins chère, et c'est elle qui fait
  // entrer v dans le tas. Aucune voisine sortie plus tard ne peut faire mieux.
  // Conséquences : le tas n'a jamais plus de V cases, et il n'y a jamais
  // d'entrée périmée à sauter. Il suffit de savoir si une case a déjà été vue
  // dans cette recherche (son tampon), sans tableau de meilleur coût : le coût
  // d'une case voyage avec elle dans le tas.
  //
  // Avec A* (autre fichier, autre séance), ce ne sera plus vrai : le tas sort
  // les cases par coût + estimation, pas par coût seul. Une voisine moins chère
  // mais plus loin du joueur peut sortir après une autre plus chère, et trouver
  // mieux pour une case déjà dans le tas. A* aura besoin d'un tableau du
  // meilleur coût connu, de remettre une case dans le tas quand son coût baisse
  // (au plus 4 fois, 4 V + 1 places) et de sauter les entrées périmées.
  const tasCases = new Int32Array(nombreDeCases);
  const tasCouts = new Float64Array(nombreDeCases);
  let tailleTas = 0;

  /**
   * Ajoute la case `c` au tas avec le coût `cout`. On la pose au bout, puis on
   * la fait remonter tant que son parent (indice (k - 1) / 2) coûte plus cher.
   * Complexité : O(log V).
   */
  function pousser(c: number, cout: number): void {
    let k = tailleTas;
    tailleTas++;
    while (k > 0) {
      const parent = (k - 1) >> 1;
      if ((tasCouts[parent] as number) <= cout) break;
      tasCases[k] = tasCases[parent] as number;
      tasCouts[k] = tasCouts[parent] as number;
      k = parent;
    }
    tasCases[k] = c;
    tasCouts[k] = cout;
  }

  /**
   * Retire le sommet du tas (la case la moins chère) : le dernier élément prend
   * sa place puis redescend vers le plus petit de ses deux enfants (indices
   * 2k + 1 et 2k + 2) tant qu'il coûte plus cher. Le tas ne doit pas être vide.
   * Complexité : O(log V).
   */
  function retirerSommet(): void {
    tailleTas--;
    const c = tasCases[tailleTas] as number;
    const cout = tasCouts[tailleTas] as number;
    let k = 0;
    while (true) {
      let enfant = 2 * k + 1;
      if (enfant >= tailleTas) break;
      if (
        enfant + 1 < tailleTas &&
        (tasCouts[enfant + 1] as number) < (tasCouts[enfant] as number)
      ) {
        enfant++;
      }
      if ((tasCouts[enfant] as number) >= cout) break;
      tasCases[k] = tasCases[enfant] as number;
      tasCouts[k] = tasCouts[enfant] as number;
      k = enfant;
    }
    tasCases[k] = c;
    tasCouts[k] = cout;
  }

  /**
   * Regarde la voisine `v` de la case `u` (sortie du tas au coût `coutU`) : si v
   * est franchissable et pas encore vue dans cette recherche, on la marque vue,
   * on note u comme précédente et on la met dans le tas au coût coutU + coût
   * d'entrée de v. Ce coût est déjà le bon (voir la fabrique) : une case déjà
   * vue n'a jamais besoin d'être revue.
   * Complexité : O(log V).
   */
  function relacher(u: number, coutU: number, v: number): void {
    const entree = couts[v] as number;
    if (entree === 0 || tampons[v] === numero) return;
    tampons[v] = numero;
    precedente[v] = u;
    pousser(v, coutU + entree);
  }

  /**
   * Remonte les cases précédentes depuis l'arrivée jusqu'au départ, puis
   * retourne la liste pour qu'elle aille du départ à l'arrivée.
   * @param cout le coût de l'arrivée, lu quand elle est sortie du tas
   * Complexité : O(L), L le nombre de cases du chemin.
   */
  function reconstruire(depart: number, arrivee: number, cout: number): Chemin {
    const cases: number[] = [];
    let c = arrivee;
    while (c !== depart) {
      cases.push(c);
      c = precedente[c] as number;
    }
    cases.push(depart);
    cases.reverse();
    return { cout, cases };
  }

  /**
   * Cherche le chemin le moins coûteux de `depart` à `arrivee` (contrat :
   * ChercheurDeChemin.chercher).
   *
   * Règles :
   * - le coût d'un pas est celui de la case où l'on ENTRE : aller de la plaine
   *   au marais coûte 8, revenir coûte 1, le réseau est orienté ;
   * - la case de départ ne coûte rien et on en sort toujours, même si c'est de
   *   l'eau (le monstre y est déjà) ;
   * - point que le contrat ne tranche pas : si le départ et l'arrivée sont la
   *   même case, la réponse est le coût 0 et cette seule case, même si elle est
   *   infranchissable (le monstre est déjà sur place, il n'a rien à franchir) ;
   * - une arrivée infranchissable (autre que le départ) rend null tout de suite,
   *   sans parcourir la carte : on ne peut jamais y entrer.
   *
   * Quand s'arrêter : quand le joueur SORT du tas. C'est la règle générale de
   * Dijkstra : une case qui sort est la moins chère de tout le tas, et comme
   * aucun pas ne coûte moins de 1, tout autre chemin vers elle passe par une
   * case encore dans le tas et coûte au moins autant ; son coût est définitif.
   * Ici, grâce au coût porté par la case d'arrivée, il est même déjà juste
   * quand elle entre (voir la fabrique) ; on garde pourtant l'arrêt à la
   * sortie, qui reste juste quelle que soit la règle de coût et qui sera celui
   * d'A*. Il ne coûte que les cases moins chères que le joueur, encore en attente.
   *
   * Un joueur inatteignable se détecte quand le tas se vide sans l'avoir vu
   * sortir : la fonction rend null. Pour le savoir, il a fallu visiter toute la
   * région du monstre (toutes les cases qu'il peut atteindre) : à la grande
   * échelle, des millions de cases pour une seule demande.
   *
   * @param depart la case du monstre
   * @param arrivee la case du joueur
   * @returns le chemin (coût et cases), ou null si le joueur est inatteignable
   * Complexité : O((V + E) log V) au pire, soit O(V log V) puisque E <= 4 V ;
   * bien moins quand le joueur est proche, car on s'arrête dès qu'on l'atteint.
   */
  function chercher(caseDepart: number, caseArrivee: number): Chemin | null {
    const depart = lireCase(caseDepart, nombreDeCases);
    const arrivee = lireCase(caseArrivee, nombreDeCases);
    if (depart === arrivee) return { cout: 0, cases: [depart] };
    if (couts[arrivee] === 0) return null;

    // Nouveau numéro de recherche : toutes les valeurs des recherches passées
    // deviennent périmées d'un coup, sans rien effacer (voir la fabrique).
    if (numero === DERNIER_NUMERO) {
      tampons.fill(0);
      numero = 0;
    }
    numero++;

    tailleTas = 0;
    tampons[depart] = numero;
    precedente[depart] = -1;
    pousser(depart, 0);

    while (tailleTas > 0) {
      const u = tasCases[0] as number;
      const coutU = tasCouts[0] as number;
      retirerSommet();
      if (u === arrivee) return reconstruire(depart, arrivee, coutU);

      // Les quatre voisines, calculées à partir de l'indice. La carte ne boucle
      // pas : on teste le bord avant chaque voisine.
      const x = u % largeur;
      if (u >= largeur) relacher(u, coutU, u - largeur); // en haut
      if (u + largeur < nombreDeCases) relacher(u, coutU, u + largeur); // en bas
      if (x > 0) relacher(u, coutU, u - 1); // à gauche
      if (x < largeur - 1) relacher(u, coutU, u + 1); // à droite
    }
    return null;
  }

  return { chercher };
}
