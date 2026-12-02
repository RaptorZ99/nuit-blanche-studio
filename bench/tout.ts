// La commande unique (issues #2 et #11) : npm run tout -- petite
// Responsable : Maxime Caville.
//
// Elle enchaîne cinq étapes, et s'arrête à la première qui échoue :
// 1. génération : les données de l'échelle, avec la graine 2026 ;
// 2. tests : npm test, dans un processus fils ;
// 3. mesures : les 400 tours rejoués à travers le harness avec les quatre
//    vraies briques (un rejeu d'échauffement, puis cinq rejeux mesurés), et le
//    bilan de ces rejeux (src/serveur/bilan.ts) ;
// 4. CSV : un fichier par tour et un fichier par brique, dans bench/resultats/ ;
// 5. bilan : le tableau lisible dans le terminal, et ce que ce lancement
//    montre ou ne montre pas.
//
// Elle refuse de tourner sans --expose-gc (npm run tout le passe à Node) :
// sans lui, le harness ne peut pas forcer le ramasse-miettes avant chaque
// rejeu, et les temps ne sont pas une mesure.

import { spawnSync } from "node:child_process";
import { join, relative } from "node:path";
import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
import { choisirObjets } from "../src/brique4-transfert/index.ts";
import {
  type BilanTour,
  type Briques,
  BUDGET_HORS_PROJET_MS,
  type ChargerDonnees,
  DUREE_TOUR_MS,
  type Echelle,
  type EcrireCsv,
  GRAINE,
  type Mesurer,
  NOMBRE_TOURS,
  type ParBrique,
  type RejouerTours,
  type ResultatMesure,
} from "../src/contrat.ts";
import { type LigneBrique, type ResumeRejeux, resumerRejeux } from "../src/serveur/bilan.ts";
import { chargerDonnees, rejouerTours } from "../src/serveur/index.ts";
import {
  CODE_USAGE,
  ErreurUsage,
  generer,
  lireEchelle,
  messageDe,
  RACINE,
  volumesDe,
} from "./generer.ts";
import { ecrireCsv, mesurer } from "./harness.ts";

/** Le rappel de l'usage, affiché après toute erreur d'usage. */
export const USAGE_TOUT =
  "usage : npm run tout -- <échelle>, par exemple npm run tout -- petite " +
  "(échelle : petite ; moyenne et grande sont prévues au sprint 2)";

/** Rejeux d'échauffement avant la mesure : le moteur compile le code des briques. */
export const ECHAUFFEMENT_REJEUX = 1;

/**
 * Rejeux mesurés. Pour chaque tour et chaque brique, on garde la médiane de
 * ces cinq durées : un rejeu dérangé par la machine est ainsi écarté.
 */
export const REPETITIONS_REJEUX = 5;

/**
 * Le nom de l'approche branchée pour chaque brique, écrit dans le CSV et le
 * tableau. Cette table doit suivre ce que branche l'index.ts de chaque brique
 * (src/brique1-recherche/ à src/brique4-transfert/) : quand un index.ts passe
 * à une autre approche, on change la ligne ici aussi.
 */
export const APPROCHES: Readonly<Record<keyof ParBrique, string>> = {
  recherches: "Levenshtein en force brute",
  minuteries: "tas binaire",
  chemins: "Dijkstra avec tas",
  transferts: "glouton par ratio",
};

/** L'approche affichée pour la ligne du tour complet. */
const APPROCHE_TOUR = "les quatre ensemble";

/** Une étape de la commande : un nom lisible et ce qu'elle fait. Elle lève si elle échoue. */
export interface Etape {
  nom: string;
  lancer: () => void;
}

/**
 * Tout ce dont les étapes ont besoin, rangé ensemble.
 * Pourquoi : en test, on donne de faux outils qui notent leurs appels, sans
 * générer, sans lancer npm test, sans mesurer ; en vrai, les fonctions du
 * contrat et les quatre briques de l'approche A.
 */
export interface Outils {
  /** Génère les données d'une échelle dans un dossier (bench/generer.ts). */
  generer: (graine: number, echelle: Echelle, dossier: string) => string[];
  /** Lance une commande dans un dossier et rend son code de sortie. */
  lancerCommande: (commande: string, args: string[], dossier: string) => number;
  chargerDonnees: ChargerDonnees;
  rejouerTours: RejouerTours;
  mesurer: Mesurer;
  ecrireCsv: EcrireCsv;
  /** Les briques rejouées : l'approche A de chacune aujourd'hui. */
  briques: Briques;
  /** Vrai si Node a été lancé avec --expose-gc (globalThis.gc existe). */
  gcExpose: boolean;
  /** La racine du dépôt : data/ et bench/resultats/ sont dessous. */
  racine: string;
  /** Le début du nom des CSV (date et heure), pour ne pas écraser les mesures précédentes. */
  horodatage: string;
}

/**
 * Lance une commande dans un processus fils, sa sortie mêlée à la nôtre, et
 * attend qu'elle finisse.
 *
 * Sous Windows, npm est un script (npm.cmd) qui demande un shell ; ailleurs,
 * on s'en passe. Les arguments sont fixés par le code, jamais tapés par
 * l'utilisateur.
 *
 * @param commande le programme, par exemple « npm »
 * @param args ses arguments, par exemple ["test"]
 * @param dossier le dossier où la lancer
 * @returns son code de sortie (1 si elle a été tuée par un signal)
 * @throws l'erreur du système si la commande n'a pas pu démarrer (introuvable)
 */
export function lancerCommande(commande: string, args: string[], dossier: string): number {
  const resultat = spawnSync(commande, args, {
    cwd: dossier,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (resultat.error) throw resultat.error;
  return resultat.status ?? 1;
}

/**
 * Additionne toutes les sommes de contrôle d'un rejeu.
 * Le harness lit ce nombre : le moteur ne peut pas sauter un calcul dont il
 * dépend, et deux rejeux des mêmes données doivent donner le même.
 *
 * @param bilans les bilans des tours
 * @returns la somme des contrôles des quatre briques sur tous les tours
 * (au plus 400 x 4 x 2^32, très loin de 2^53 : un entier exact)
 * Complexité : O(nombre de tours).
 */
export function sommeDesControles(bilans: readonly BilanTour[]): number {
  let somme = 0;
  for (const { controles } of bilans) {
    somme += controles.recherches + controles.minuteries + controles.chemins + controles.transferts;
  }
  return somme;
}

/**
 * Écrit un nombre entier avec une espace tous les trois chiffres (5 000),
 * sans dépendre de la langue de la machine comme toLocaleString.
 * @param n un entier positif ou nul
 * @returns le texte, par exemple « 50 000 »
 */
function milliers(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * Le nom de l'approche d'une ligne du bilan.
 * @param ligne une ligne par brique, ou celle du tour complet
 * @returns l'approche branchée, ou « les quatre ensemble »
 */
function approcheDe(ligne: LigneBrique): string {
  return ligne.brique === "tour" ? APPROCHE_TOUR : APPROCHES[ligne.brique];
}

/**
 * Le verdict d'une ligne du bilan, tel qu'on l'écrit à l'écran et dans le CSV.
 *
 * Pourquoi la ligne des quatre ensemble n'a pas de « tient » : le budget du
 * tour est un partage des 50 ms entre les briques. Une brique qui déborde de sa
 * part n'est pas compensée par les autres, et le cahier des charges juge chaque
 * brique sur son propre budget. La ligne des quatre ensemble dit seulement si
 * leur somme reste sous 35 ms (au 95e centile), sans en tirer de verdict.
 *
 * @param ligne une ligne par brique, ou celle du tour complet
 * @returns « tient », « ne tient pas », « somme sous 35 ms » ou
 * « somme au-dessus de 35 ms »
 */
function verdictDe(ligne: LigneBrique): string {
  if (ligne.brique === "tour") {
    return `somme ${ligne.tient ? "sous" : "au-dessus de"} ${ligne.budgetMs} ms`;
  }
  return ligne.tient ? "tient" : "ne tient pas";
}

/**
 * Met en forme le tableau final, une ligne par brique et une pour le tour
 * complet, colonnes alignées avec des espaces.
 *
 * @param resume le bilan des rejeux mesurés
 * @returns les lignes du tableau, en-tête compris
 * Complexité : O(1), cinq lignes.
 */
export function formaterTableau(resume: ResumeRejeux): string[] {
  // Largeur de chaque colonne ; la dernière (le verdict) n'est pas complétée.
  const largeurs = [12, 28, 8, 10, 12, 10, 10, 0];
  /** Aligne les cellules : les nombres à droite, les textes à gauche. */
  const aligner = (cellules: string[]): string =>
    cellules
      .map((cellule, i) => {
        const largeur = largeurs[i] ?? 0;
        return i >= 2 && i <= 6 ? cellule.padStart(largeur) : cellule.padEnd(largeur);
      })
      .join(" ");
  const ms = (valeur: number): string => `${valeur.toFixed(3)} ms`;
  const lignes = [
    aligner([
      "brique",
      "approche",
      "budget",
      "médiane",
      "95e centile",
      "maximum",
      "au-dessus",
      "verdict",
    ]),
  ];
  for (const ligne of resume.briques) {
    lignes.push(
      aligner([
        ligne.brique,
        approcheDe(ligne),
        `${ligne.budgetMs} ms`,
        ms(ligne.medianeMs),
        ms(ligne.centile95Ms),
        ms(ligne.maxMs),
        String(ligne.toursAuDessus),
        verdictDe(ligne),
      ]),
    );
  }
  return lignes;
}

/**
 * La conclusion qui suit le tableau : combien de briques tiennent leur budget,
 * et pourquoi, en chiffres, chacune de celles qui ne le tiennent pas.
 *
 * « Pour 95 tours sur 100 » permet au plus 5 % des tours au-dessus du budget :
 * 20 sur 400. Une brique qui en compte plus ne tient pas, quel que soit le
 * temps laissé libre par les autres.
 *
 * Elle explique aussi une médiane trompeuse : quand l'échelle n'a pas une
 * recherche à chaque tour, la plupart des tours n'en ont aucune, et la médiane
 * des recherches vaut 0 ms alors que la brique peut déborder ; c'est le 95e
 * centile qui juge.
 *
 * @param resume le bilan des rejeux mesurés
 * @param echelle l'échelle rejouée
 * @returns les lignes de la conclusion
 * Complexité : O(1), cinq lignes de bilan.
 */
export function conclusion(resume: ResumeRejeux, echelle: Echelle): string[] {
  const tours = resume.tours.length;
  // Au plus 5 % des tours au-dessus du budget ; floor(n x 5 / 100) reste exact en entiers.
  const permis = Math.floor((tours * 5) / 100);
  const briques = resume.briques.filter((ligne) => ligne.brique !== "tour");
  const enEchec = briques.filter((ligne) => !ligne.tient);
  const lignes = [
    `${briques.length - enEchec.length} briques sur ${briques.length} tiennent leur budget.`,
  ];
  for (const ligne of enEchec) {
    lignes.push(
      `${ligne.brique} : ${ligne.toursAuDessus} tours sur ${tours} au-dessus de ` +
        `${ligne.budgetMs} ms, alors que ${permis} au plus sont permis.`,
    );
  }
  if (enEchec.length > 0) {
    lignes.push(
      "La ligne des quatre ensemble n'est que leur somme : elle ne compense pas une brique " +
        "qui déborde de sa part.",
    );
  }
  const { nombre, tousLesTours } = volumesDe(echelle).recherches;
  if (tousLesTours > 1) {
    const avecRecherche = Math.ceil(tours / tousLesTours);
    const quoi = nombre === 1 ? "une recherche" : `${nombre} recherches`;
    lignes.push(
      `La médiane des recherches peut valoir 0 ms : à la ${echelle} échelle, ${quoi} tous les ` +
        `${tousLesTours} tours, donc ${tours - avecRecherche} tours sur ${tours} sans recherche ; ` +
        "c'est le 95e centile qui juge.",
    );
  }
  return lignes;
}

/**
 * Les phrases qui suivent le tableau : ce que ce lancement montre, et ce qu'il
 * ne montre pas encore.
 *
 * @param echelle l'échelle rejouée
 * @returns trois lignes de texte
 */
export function phrasesFinales(echelle: Echelle): string[] {
  const joueurs = milliers(volumesDe(echelle).joueursConnectes);
  return [
    `Les ${BUDGET_HORS_PROJET_MS} ms restantes du tour de ${DUREE_TOUR_MS} ms (réseau, combats, ` +
      "sauvegardes) sont hors projet : les quatre briques ensemble ont 35 ms.",
    `Ce que montre ce lancement : à la ${echelle} échelle (${joueurs} joueurs connectés), avec ` +
      `l'approche A de chaque brique, le 95e centile de ${NOMBRE_TOURS} tours (médiane de ` +
      `${REPETITIONS_REJEUX} rejeux) comparé au budget de chaque brique.`,
    "Ce qu'il ne montre pas : ce n'est pas encore la réponse au client, car les échelles " +
      "moyenne et grande et les autres approches viennent aux sprints suivants ; et une " +
      "mesure officielle se fait sur secteur, sans application lourde ouverte.",
  ];
}

/**
 * Fabrique les cinq étapes de la commande pour une échelle.
 *
 * Les étapes se passent leurs résultats par des variables partagées : les CSV
 * et le bilan lisent le résumé des rejeux mesurés.
 *
 * @param echelle l'échelle, déjà vérifiée
 * @param outils les outils (vrais ou faux)
 * @param afficher où écrire ce que les étapes ont à dire
 * @returns génération, tests, mesures, CSV, bilan, dans cet ordre
 */
export function fabriquerEtapes(
  echelle: Echelle,
  outils: Outils,
  afficher: (ligne: string) => void,
): Etape[] {
  const dossierDonnees = join(outils.racine, "data", echelle);
  const dossierResultats = join(outils.racine, "bench", "resultats");
  let mesure: ResultatMesure | undefined;
  let resume: ResumeRejeux | undefined;

  /** Garde-fou si l'on change l'ordre des étapes : sans mesure, ni CSV ni bilan. */
  function resumeMesure(): ResumeRejeux {
    if (resume === undefined) {
      throw new Error("aucune mesure à écrire : l'étape des mesures n'a pas tourné");
    }
    return resume;
  }

  const generation: Etape = {
    nom: "génération",
    lancer: () => {
      outils.generer(GRAINE, echelle, dossierDonnees);
    },
  };

  const tests: Etape = {
    nom: "tests",
    lancer: () => {
      const code = outils.lancerCommande("npm", ["test"], outils.racine);
      if (code !== 0) throw new Error(`npm test a échoué (code ${code})`);
    },
  };

  const mesures: Etape = {
    nom: "mesures",
    lancer: () => {
      const chargees = outils.chargerDonnees(dossierDonnees);
      // Chaque rejeu repart de briques neuves : rejouerTours appelle les
      // fabriques à sa préparation. On garde les bilans de chaque rejeu.
      const rejeux: BilanTour[][] = [];
      mesure = outils.mesurer(
        `rejeu ${echelle}`,
        () => {
          const bilans = outils.rejouerTours(chargees, outils.briques, { tours: NOMBRE_TOURS });
          rejeux.push(bilans);
          return sommeDesControles(bilans);
        },
        { echauffement: ECHAUFFEMENT_REJEUX, repetitions: REPETITIONS_REJEUX },
      );
      // Le rejeu d'échauffement ne compte pas ; resumerRejeux lève si deux
      // rejeux mesurés n'ont pas les mêmes sommes de contrôle.
      resume = resumerRejeux(rejeux.slice(ECHAUFFEMENT_REJEUX));
      afficher(
        `rejeu complet de ${NOMBRE_TOURS} tours : médiane ${mesure.medianeMs.toFixed(1)} ms, ` +
          `95e centile ${mesure.centile95Ms.toFixed(1)} ms (${REPETITIONS_REJEUX} rejeux), ` +
          `somme de contrôle ${mesure.controle}`,
      );
    },
  };

  const csv: Etape = {
    nom: "CSV",
    lancer: () => {
      const { tours, briques } = resumeMesure();
      const fichierTours = outils.ecrireCsv(
        dossierResultats,
        `${outils.horodatage}-${echelle}-tours.csv`,
        ["tour", "recherches_ms", "minuteries_ms", "chemins_ms", "transferts_ms", "total_ms"],
        tours.map((ligne) => [
          ligne.tour,
          ligne.dureesMs.recherches,
          ligne.dureesMs.minuteries,
          ligne.dureesMs.chemins,
          ligne.dureesMs.transferts,
          ligne.totalMs,
        ]),
      );
      const fichierBriques = outils.ecrireCsv(
        dossierResultats,
        `${outils.horodatage}-${echelle}-briques.csv`,
        [
          "brique",
          "approche",
          "budget_ms",
          "mediane_ms",
          "centile95_ms",
          "max_ms",
          "tours_au_dessus",
          "verdict",
        ],
        briques.map((ligne) => [
          ligne.brique,
          approcheDe(ligne),
          ligne.budgetMs,
          ligne.medianeMs,
          ligne.centile95Ms,
          ligne.maxMs,
          ligne.toursAuDessus,
          verdictDe(ligne),
        ]),
      );
      afficher(
        `CSV : ${relative(outils.racine, fichierTours)} et ${relative(outils.racine, fichierBriques)}`,
      );
    },
  };

  const bilan: Etape = {
    nom: "bilan",
    lancer: () => {
      const resumeFinal = resumeMesure();
      afficher("");
      for (const ligne of formaterTableau(resumeFinal)) afficher(ligne);
      afficher("");
      for (const ligne of conclusion(resumeFinal, echelle)) afficher(ligne);
      afficher("");
      for (const phrase of phrasesFinales(echelle)) afficher(phrase);
    },
  };

  return [generation, tests, mesures, csv, bilan];
}

/**
 * Lance les étapes une par une et s'arrête à la première qui lève.
 *
 * On affiche le message seul, jamais la trace de pile : le message dit déjà
 * quel fichier ou quelle brique est en faute (« Données : … », « Boucle des
 * tours : … »).
 *
 * @param etapes les étapes, dans l'ordre
 * @param afficher où annoncer chaque étape
 * @param signaler où écrire l'étape qui a échoué
 * @returns 0 si toutes passent, 1 sinon
 * Complexité : celle des étapes.
 */
export function enchainer(
  etapes: readonly Etape[],
  afficher: (ligne: string) => void,
  signaler: (ligne: string) => void,
): number {
  for (const [i, etape] of etapes.entries()) {
    afficher(`[${i + 1}/${etapes.length}] ${etape.nom}`);
    try {
      etape.lancer();
    } catch (erreur) {
      signaler(`étape « ${etape.nom} » arrêtée : ${messageDe(erreur)}`);
      return 1;
    }
  }
  return 0;
}

/** Ce que la commande reçoit du monde extérieur : les outils et les sorties. */
export interface EnvironnementTout {
  outils: Outils;
  afficher: (ligne: string) => void;
  signaler: (ligne: string) => void;
}

/**
 * La commande npm run tout : lit l'échelle, vérifie --expose-gc, puis enchaîne
 * les cinq étapes.
 *
 * @param args les arguments après « -- » : exactement une échelle
 * @param env les outils et les sorties
 * @returns 0 si tout passe ; 1 sans --expose-gc ou si une étape échoue ; 2
 * pour une erreur d'usage
 */
export function principal(args: readonly string[], env: EnvironnementTout): number {
  let echelle: Echelle;
  try {
    if (args.length !== 1) {
      throw new ErreurUsage(`un argument attendu, l'échelle (reçu : ${args.length})`);
    }
    echelle = lireEchelle(args[0] as string);
  } catch (erreur) {
    env.signaler(messageDe(erreur));
    env.signaler(USAGE_TOUT);
    return CODE_USAGE;
  }
  if (!env.outils.gcExpose) {
    env.signaler(
      "Commande unique : Node n'a pas été lancé avec --expose-gc, ce ne serait pas une " +
        `mesure. Lancez-la par npm run tout -- ${echelle}.`,
    );
    return 1;
  }
  return enchainer(fabriquerEtapes(echelle, env.outils, env.afficher), env.afficher, env.signaler);
}

if (import.meta.main) {
  process.exitCode = principal(process.argv.slice(2), {
    outils: {
      generer,
      lancerCommande,
      chargerDonnees,
      rejouerTours,
      mesurer,
      ecrireCsv,
      briques: { creerChercheurDePseudo, creerMinuteries, creerChercheurDeChemin, choisirObjets },
      gcExpose: typeof globalThis.gc === "function",
      racine: RACINE,
      horodatage: new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19),
    },
    afficher: console.log,
    signaler: console.error,
  });
}
