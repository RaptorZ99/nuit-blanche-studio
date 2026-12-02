// La boucle des tours (issue #11). Responsable : Maxime Caville.
//
// Elle rejoue les tours du jeu avec les quatre briques reçues en paramètre et
// chronomètre chaque brique à part, à chaque tour. Ce qu'elle reçoit et rend
// est fixé par RejouerTours dans src/contrat.ts.
//
// Le déroulé
// ----------
// 1. Vérifier les options (nombre de tours, horloge) : une faute arrête tout
//    avant le moindre appel à une brique.
// 2. Préparer, une fois, hors chronomètre : construire les trois objets des
//    briques 1 à 3, armer les minuteries de départ, retrouver le coffre de
//    chaque demande de transfert.
// 3. Pour chaque tour : les recherches, les minuteries (événements puis
//    déclenchement), les chemins, les transferts. Chaque étape est encadrée par
//    deux lectures de l'horloge, et rien d'autre ne se glisse entre les deux
//    que les appels à la brique et le calcul de sa somme de contrôle.
//
// Les données arrivent triées par tour (c'est le contrat des fichiers). La
// boucle garde donc un curseur par fichier, qui avance d'un élément à chaque
// donnée traitée : aucun tri, aucun filtre, aucune recherche à chaque tour.
// Sur 400 tours, chaque donnée est lue une seule fois.

import type { BilanTour, Coffre, DonneesJeu, OptionsRejeu, RejouerTours } from "../contrat.ts";

/**
 * Le nom de chaque étape d'un tour, dans l'ordre, pour les messages d'erreur.
 * L'indice de l'étape (0 à 3) sert de repère pendant le rejeu.
 */
const NOMS_ETAPES = [
  "brique 1 (recherches)",
  "brique 2 (minuteries)",
  "brique 3 (chemins)",
  "brique 4 (transferts)",
];

/**
 * Ajoute une valeur entière à une somme de contrôle et rend la nouvelle somme.
 *
 * Pourquoi une somme de contrôle : un résultat que personne ne lit, le moteur
 * JavaScript a le droit de ne pas le calculer, et le chronomètre mesurerait
 * alors du vide. En lisant chaque résultat pour en faire un nombre, on l'oblige
 * à tout calculer. Le nombre sert aussi de témoin : deux lancements, ou deux
 * approches exactes d'une même brique (Dijkstra et A*, par exemple), doivent
 * donner la même somme ; si elles diffèrent, l'une des deux se trompe.
 *
 * La formule (celle du contrat, BilanTour.controles) : on part de 0 et, pour
 * chaque valeur x lue dans l'ordre, somme = ((somme + 1) x 31 + x), ramenée à
 * un entier de 0 à 2^32 - 1.
 * - Multiplier par 31 avant d'ajouter rend la somme sensible à l'ordre :
 *   [11, 13] donne (0 + 1) x 31 + 11 = 42, puis 43 x 31 + 13 = 1 346 ;
 *   [13, 11] donne 44, puis 45 x 31 + 11 = 1 406.
 * - Le « + 1 » fait que chaque valeur lue change la somme, même 0 : sans lui,
 *   0 x 31 + 0 = 0, si bien que [0, 5] et [5] se confondraient et qu'un seul
 *   résultat nul (un chemin de coût 0) ressemblerait à un tour sans travail.
 *   Avec lui : [] donne 0, [0] donne 31, [5] donne 36, [0, 5] donne 997.
 * - Math.imul fait la multiplication sur 32 bits, et « >>> 0 » ramène le
 *   résultat entre 0 et 2^32 - 1 : la somme reste un entier exact, même après
 *   des milliers de valeurs (un simple somme * 31 finirait par perdre des
 *   chiffres au-delà de 2^53).
 * - Une valeur négative (le -1 d'un joueur inatteignable) donne une autre
 *   somme que 0 : [-1] donne 31 - 1 = 30, [0] donne 31.
 *
 * @param somme la somme jusqu'ici, entier de 0 à 2^32 - 1
 * @param valeur la valeur lue, entier (négatif permis)
 * @returns la nouvelle somme, entier de 0 à 2^32 - 1
 * Complexité : O(1).
 */
export function ajouterAuControle(somme: number, valeur: number): number {
  return (Math.imul(somme + 1, 31) + valeur) >>> 0;
}

/**
 * Vérifie les options du rejeu et rend l'horloge à utiliser.
 *
 * Elle est appelée avant toute préparation : une option fausse ne doit
 * déclencher aucun appel aux briques (sinon on paierait la construction des
 * index pour rien, et une brique pourrait avoir été à moitié préparée).
 *
 * @param options ce que l'appelant a passé, pas encore vérifié
 * @returns l'horloge reçue, ou performance.now si l'appelant n'en a pas donné
 * @throws TypeError si options n'est pas un objet, si tours n'est pas un nombre
 * ou si l'horloge n'est pas une fonction ; RangeError si tours n'est pas un
 * entier d'au moins 1
 * Complexité : O(1).
 */
function verifierOptions(options: OptionsRejeu): () => number {
  if (typeof options !== "object" || options === null) {
    throw new TypeError("Boucle des tours : les options doivent être un objet");
  }
  const { tours, horloge } = options;
  if (typeof tours !== "number") {
    throw new TypeError("Boucle des tours : le nombre de tours doit être un nombre");
  }
  if (!Number.isSafeInteger(tours) || tours < 1) {
    throw new RangeError(
      `Boucle des tours : le nombre de tours doit être un entier d'au moins 1 (reçu ${tours})`,
    );
  }
  if (horloge === undefined) return () => performance.now();
  if (typeof horloge !== "function") {
    throw new TypeError("Boucle des tours : l'horloge doit être une fonction");
  }
  return horloge;
}

/**
 * Retrouve, pour chaque demande de transfert, le coffre qu'elle désigne.
 *
 * Une demande désigne son coffre par son identifiant, qui n'est pas sa place
 * dans le fichier. On range d'abord les coffres dans une table (Map) par
 * identifiant, puis on note le coffre de chaque demande dans un tableau rangé
 * comme les demandes : pendant le tour, la boucle lit coffres[i] sans rien
 * chercher, et le chronomètre de la brique 4 ne mesure que la brique 4.
 *
 * Les demandes des tours qui ne seront pas rejoués sont ignorées, comme partout
 * ailleurs : leur case reste vide (undefined) et n'est jamais lue.
 *
 * @param donnees les données du rejeu (non modifiées)
 * @param tours le nombre de tours rejoués
 * @returns un tableau de même longueur que donnees.demandesTransfert
 * @throws RangeError si une demande rejouée désigne un coffre inconnu
 * Complexité : O(C + D), C coffres et D demandes.
 */
function coffresDesDemandes(donnees: DonneesJeu, tours: number): (Coffre | undefined)[] {
  const parIdentifiant = new Map<number, Coffre>();
  for (const coffre of donnees.coffres) parIdentifiant.set(coffre.id, coffre);
  const coffres: (Coffre | undefined)[] = [];
  for (const [i, demande] of donnees.demandesTransfert.entries()) {
    const coffre = demande.tour < tours ? parIdentifiant.get(demande.coffre) : undefined;
    if (coffre === undefined && demande.tour < tours) {
      throw new RangeError(
        `Boucle des tours : la demande de transfert d'indice ${i} désigne le coffre ` +
          `${demande.coffre}, qui n'existe pas`,
      );
    }
    coffres.push(coffre);
  }
  return coffres;
}

/**
 * Enveloppe l'erreur d'une brique dans une erreur qui dit où elle s'est produite.
 *
 * Sur 400 tours et quatre briques, « la case 9 999 est hors de la carte » ne
 * suffit pas pour retrouver la donnée fautive : on ajoute le tour et la brique,
 * et l'on garde l'erreur d'origine en `cause` (sa classe et sa pile restent
 * lisibles).
 *
 * @param erreur ce que la brique a levé
 * @param tour le tour en cours, ou -1 pendant la préparation
 * @param etape l'indice de l'étape dans NOMS_ETAPES
 * @returns une Error à lever
 * Complexité : O(1).
 */
function envelopper(erreur: unknown, tour: number, etape: number): Error {
  const quand = tour < 0 ? "pendant la préparation" : `au tour ${tour}`;
  const origine = erreur instanceof Error ? erreur.message : String(erreur);
  return new Error(`Boucle des tours : ${NOMS_ETAPES[etape]} a échoué ${quand} : ${origine}`, {
    cause: erreur,
  });
}

/**
 * Rejoue les tours et chronomètre chaque brique à part. Voir RejouerTours dans
 * le contrat.
 *
 * Pourquoi la préparation est hors chronomètre : construire un index de
 * trigrammes ou allouer les tableaux de la carte se fait une fois, au
 * démarrage du serveur, pas pendant un tour. La compter dans le tour 0 en
 * ferait un faux tour lent, et la question du client porte sur la durée d'un
 * tour de jeu.
 *
 * Les durées rendues : `dureesMs` donne, pour chaque tour, le temps passé dans
 * chaque brique. Le client demande que la brique tienne son budget « pour 95
 * tours sur 100 » : sur les 400 bilans, on trie les durées d'une brique et l'on
 * lit le 95e centile (la 380e valeur). Si elle est sous le budget, au moins 380
 * tours sur 400 l'ont tenu ; les 20 tours les plus lents peuvent le dépasser.
 * Ce calcul est celui du harness et de la commande unique, pas de la boucle.
 *
 * @param donnees les données d'une échelle, triées par tour (jamais modifiées)
 * @param briques les quatre briques à rejouer
 * @param options le nombre de tours et l'horloge (facultative : performance.now)
 * @returns un bilan par tour, du tour 0 au tour options.tours - 1
 * @throws TypeError ou RangeError si les options sont mal formées ;
 * RangeError si une demande de transfert désigne un coffre inconnu ;
 * Error enveloppant l'erreur d'une brique (tour et brique dans le message,
 * erreur d'origine en `cause`)
 * Complexité : O(T + N) pour la boucle elle-même, T tours et N données, plus
 * le coût des briques.
 */
export const rejouerTours: RejouerTours = (donnees, briques, options) => {
  const horloge = verifierOptions(options);
  const { tours } = options;
  const coffres = coffresDesDemandes(donnees, tours);
  const { recherches, evenementsMinuterie, demandesChemin, demandesTransfert } = donnees;

  // Où en est le rejeu, pour dire dans le message d'erreur où une brique a planté.
  let tour = -1;
  let etape = 0;
  try {
    // La préparation, hors chronomètre.
    const chercheurDePseudo = briques.creerChercheurDePseudo(donnees.comptes);
    etape = 1;
    const minuteries = briques.creerMinuteries();
    for (const depart of donnees.minuteriesDepart) minuteries.armer(depart.id, depart.echeance);
    etape = 2;
    const chercheurDeChemin = briques.creerChercheurDeChemin(donnees.carte);

    // Un curseur par fichier : l'indice de la prochaine donnée à traiter.
    let iRecherche = 0;
    let iEvenement = 0;
    let iChemin = 0;
    let iTransfert = 0;
    const bilans: BilanTour[] = [];

    for (tour = 0; tour < tours; tour++) {
      // 1. Les recherches de pseudo du tour.
      etape = 0;
      let controleRecherches = 0;
      const debutRecherches = horloge();
      while (iRecherche < recherches.length) {
        const recherche = recherches[iRecherche];
        if (recherche.tour > tour) break;
        for (const proposition of chercheurDePseudo.chercher(recherche.saisie)) {
          controleRecherches = ajouterAuControle(controleRecherches, proposition.id);
        }
        iRecherche++;
      }
      const finRecherches = horloge();

      // 2. Les minuteries : les événements du tour, puis le déclenchement,
      //    appelé à chaque tour même sans événement.
      etape = 1;
      let controleMinuteries = 0;
      const debutMinuteries = horloge();
      while (iEvenement < evenementsMinuterie.length) {
        const evenement = evenementsMinuterie[iEvenement];
        if (evenement.tour > tour) break;
        // L'échéance vaut null seulement pour annuler (contrat, vérifié au
        // chargement) ; si on nous passe quand même null, la brique le refuse.
        if (evenement.action === "armer") {
          minuteries.armer(evenement.id, evenement.echeance as number);
        } else if (evenement.action === "reporter") {
          minuteries.reporter(evenement.id, evenement.echeance as number);
        } else {
          minuteries.annuler(evenement.id);
        }
        iEvenement++;
      }
      for (const id of minuteries.declencherTour(tour)) {
        controleMinuteries = ajouterAuControle(controleMinuteries, id);
      }
      const finMinuteries = horloge();

      // 3. Les chemins des monstres : le coût, ou -1 pour un joueur inatteignable.
      etape = 2;
      let controleChemins = 0;
      const debutChemins = horloge();
      while (iChemin < demandesChemin.length) {
        const demande = demandesChemin[iChemin];
        if (demande.tour > tour) break;
        const chemin = chercheurDeChemin.chercher(demande.caseMonstre, demande.caseJoueur);
        controleChemins = ajouterAuControle(controleChemins, chemin === null ? -1 : chemin.cout);
        iChemin++;
      }
      const finChemins = horloge();

      // 4. Les transferts : le coffre de chaque demande a été retrouvé à la préparation.
      etape = 3;
      let controleTransferts = 0;
      const debutTransferts = horloge();
      while (iTransfert < demandesTransfert.length) {
        const demande = demandesTransfert[iTransfert];
        const coffre = coffres[iTransfert];
        // Une case vide n'arrive qu'au-delà des tours rejoués (coffresDesDemandes).
        if (demande.tour > tour || coffre === undefined) break;
        const choix = briques.choisirObjets(coffre, demande.villeArrivee, demande.capacite);
        controleTransferts = ajouterAuControle(controleTransferts, choix.valeurTotale);
        iTransfert++;
      }
      const finTransferts = horloge();

      bilans.push({
        tour,
        dureesMs: {
          recherches: finRecherches - debutRecherches,
          minuteries: finMinuteries - debutMinuteries,
          chemins: finChemins - debutChemins,
          transferts: finTransferts - debutTransferts,
        },
        controles: {
          recherches: controleRecherches,
          minuteries: controleMinuteries,
          chemins: controleChemins,
          transferts: controleTransferts,
        },
      });
    }
    return bilans;
  } catch (erreur) {
    throw envelopper(erreur, tour, etape);
  }
};
