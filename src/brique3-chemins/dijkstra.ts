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
 * l'objet, la largeur, la hauteur, puis les lignes.
 *
 * @param carte la carte reçue, jamais modifiée
 * @returns les coûts d'entrée, un octet par case
 * Complexité : O(V), on lit chaque lettre une fois.
 */
function rangerCarte(carte: Carte): { largeur: number; couts: Uint8Array } {
  if (typeof carte !== "object" || carte === null || Array.isArray(carte)) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  const largeur = verifierDimension("largeur", carte.largeur);
  const hauteur = verifierDimension("hauteur", carte.hauteur);
  const lignes: unknown = carte.lignes;
  if (!Array.isArray(lignes) || !lignes.every((ligne) => typeof ligne === "string")) {
    throw new TypeError("Brique 3 : la carte est mal formée");
  }
  if (lignes.length !== hauteur) {
    throw new RangeError(
      `Brique 3 : la carte a ${lignes.length} lignes au lieu de ${hauteur} (sa hauteur)`,
    );
  }
  const couts = new Uint8Array(largeur * hauteur);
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
      couts[y * largeur + x] = COUT_ENTREE[lettre as keyof typeof COUT_ENTREE] ?? 0;
    }
  }
  return { largeur, couts };
}

/**
 * Vérifie une case demandée (départ ou arrivée) avec les erreurs exactes du
 * contrat. Deux comparaisons : rien de coûteux, on peut l'appeler à chaque recherche.
 *
 * @param c la case reçue
 * @param nombreDeCases V, le nombre de cases de la carte
 * Complexité : O(1).
 */
function verifierCase(c: unknown, nombreDeCases: number): asserts c is number {
  if (typeof c !== "number") {
    throw new TypeError("Brique 3 : une case doit être un nombre");
  }
  if (!Number.isInteger(c) || c < 0 || c >= nombreDeCases) {
    throw new RangeError(`Brique 3 : la case ${c} est hors de la carte`);
  }
}

/**
 * Fabrique de l'approche A : valide la carte une fois, la range en tableaux
 * compacts et alloue une seule fois les tableaux de travail. Elle rend l'objet
 * dont la méthode `chercher` fait un Dijkstra à chaque demande.
 *
 * Les tableaux de travail (V cases) :
 * - `meilleur[i]` : le meilleur coût connu pour aller du départ à la case i ;
 * - `precedente[i]` : la case d'où l'on vient pour atteindre i à ce coût, pour
 *   retrouver le chemin à la fin ;
 * - `tampons[i]` : le numéro de la recherche qui a écrit meilleur[i] et
 *   precedente[i] (voir plus bas).
 * Et le tas, rangé dans deux tableaux parallèles `tasCases` et `tasCouts`.
 *
 * Pourquoi des tampons : sans eux, chaque recherche devrait remettre meilleur à
 * « infini » sur toute la carte, soit 4 millions de cases à la grande échelle,
 * même si le joueur est à trois pas (piège noté dans CLAUDE.md). À la place,
 * chaque recherche prend un nouveau numéro. Une valeur de meilleur[i] ne compte
 * que si tampons[i] vaut le numéro de la recherche en cours ; sinon elle date
 * d'une recherche passée et la case est « jamais vue », comme si elle valait
 * l'infini. Changer de numéro efface tout d'un coup, en O(1).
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

  const meilleur = new Float64Array(nombreDeCases);
  const precedente = new Int32Array(nombreDeCases);
  const tampons = new Uint32Array(nombreDeCases);
  let numero = 0;

  // Le tas peut contenir plusieurs fois la même case : quand on trouve mieux
  // pour une case déjà dans le tas, on la remet avec son nouveau coût au lieu de
  // chercher l'ancienne pour la modifier (plus simple). L'ancienne, périmée,
  // sera ignorée quand elle sortira. Une case n'entre dans le tas que si son
  // coût baisse, et seule une voisine qui sort du tas peut le faire baisser :
  // au plus 4 entrées par case, plus le départ. 4 V + 1 places suffisent.
  const tailleMaxTas = 4 * nombreDeCases + 1;
  const tasCases = new Int32Array(tailleMaxTas);
  const tasCouts = new Float64Array(tailleMaxTas);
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
   * Regarde la voisine `v` de la case `u` (atteinte au coût `coutU`) : si entrer
   * dans v depuis u coûte moins que tout ce qu'on connaît pour v dans cette
   * recherche, on retient ce coût, on note u comme précédente et on met v dans
   * le tas. Une case infranchissable (octet 0) n'est jamais entrée.
   * Complexité : O(log V).
   */
  function relacher(u: number, coutU: number, v: number): void {
    const entree = couts[v] as number;
    if (entree === 0) return;
    const parU = coutU + entree;
    if (tampons[v] === numero && (meilleur[v] as number) <= parU) return;
    tampons[v] = numero;
    meilleur[v] = parU;
    precedente[v] = u;
    pousser(v, parU);
  }

  /**
   * Remonte les cases précédentes depuis l'arrivée jusqu'au départ, puis
   * retourne la liste pour qu'elle aille du départ à l'arrivée.
   * Complexité : O(L), L le nombre de cases du chemin.
   */
  function reconstruire(depart: number, arrivee: number): Chemin {
    const cases: number[] = [];
    let c = arrivee;
    while (c !== depart) {
      cases.push(c);
      c = precedente[c] as number;
    }
    cases.push(depart);
    cases.reverse();
    return { cout: meilleur[arrivee] as number, cases };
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
   * Pourquoi s'arrêter quand le joueur SORT du tas, et pas quand il y entre :
   * quand une case entre dans le tas, on connaît un chemin vers elle, pas
   * forcément le meilleur ; un détour encore en attente peut faire moins cher
   * (la ligne droite par le marais entre la première, le détour par la plaine
   * gagne ensuite). Quand elle sort, c'est la moins chère de tout le tas ; comme
   * aucun pas ne coûte moins de 1, tout autre chemin passe par une case du tas
   * et coûte au moins autant : son coût est définitif.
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
  function chercher(depart: number, arrivee: number): Chemin | null {
    verifierCase(depart, nombreDeCases);
    verifierCase(arrivee, nombreDeCases);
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
    meilleur[depart] = 0;
    precedente[depart] = -1;
    pousser(depart, 0);

    while (tailleTas > 0) {
      const u = tasCases[0] as number;
      const coutU = tasCouts[0] as number;
      retirerSommet();
      // Entrée périmée : on a trouvé mieux pour u depuis qu'elle a été poussée.
      if (coutU > (meilleur[u] as number)) continue;
      if (u === arrivee) return reconstruire(depart, arrivee);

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
