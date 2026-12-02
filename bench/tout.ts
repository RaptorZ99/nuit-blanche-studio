// La commande unique (issue #2) : npm run tout -- petite
//
// Elle enchaîne quatre étapes, et s'arrête à la première qui échoue :
// 1. génération : les données de l'échelle, avec la graine 2026 ;
// 2. tests : npm test, dans un processus fils ;
// 3. mesures : la boucle des tours du contrat, rejouée à travers le harness ;
// 4. CSV : les temps par tour et le résumé des rejeux, dans bench/resultats/.
//
// Tant qu'une pièce est vide, la commande s'arrête sur elle en nommant son
// issue. Le ticket #11, propriétaire de ce fichier, affinera l'affichage et le
// contenu des CSV ; l'enchaînement et les appels au contrat sont déjà là.

import { spawnSync } from "node:child_process";
import { join, relative } from "node:path";
import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
import { creerMinuteries } from "../src/brique2-minuteries/index.ts";
import { creerChercheurDeChemin } from "../src/brique3-chemins/index.ts";
import { choisirObjets } from "../src/brique4-transfert/index.ts";
import {
  type BilanTour,
  type Briques,
  type ChargerDonnees,
  type Echelle,
  type EcrireCsv,
  GRAINE,
  type Mesurer,
  NOMBRE_TOURS,
  type RejouerTours,
  type ResultatMesure,
} from "../src/contrat.ts";
import { chargerDonnees, rejouerTours } from "../src/serveur/index.ts";
import { CODE_USAGE, ErreurUsage, generer, lireEchelle, messageDe, RACINE } from "./generer.ts";
import { ecrireCsv, mesurer } from "./harness.ts";

/** Le rappel de l'usage, affiché après toute erreur d'usage. */
export const USAGE_TOUT =
  "usage : npm run tout -- <échelle>, par exemple npm run tout -- petite " +
  "(échelle : petite ; moyenne et grande sont prévues au sprint 2)";

/** Rejeux d'échauffement avant la mesure : le moteur compile le code des briques. */
export const ECHAUFFEMENT_REJEUX = 1;

/** Rejeux mesurés : la médiane et le 95e centile se calculent sur eux. */
export const REPETITIONS_REJEUX = 3;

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
  /** L'horloge des mesures, en millisecondes. */
  horloge: () => number;
  /** La racine du dépôt : data/ et bench/resultats/ sont dessous. */
  racine: string;
  /** Le début du nom des CSV, pour ne pas écraser les mesures précédentes. */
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
 * Fabrique les quatre étapes de la commande pour une échelle.
 *
 * Les étapes se passent leurs résultats par des variables partagées : les CSV
 * lisent les bilans du dernier rejeu et le résumé de la mesure.
 *
 * @param echelle l'échelle, déjà vérifiée
 * @param outils les outils (vrais ou faux)
 * @param afficher où écrire ce que les étapes ont à dire
 * @returns génération, tests, mesures, CSV, dans cet ordre
 */
export function fabriquerEtapes(
  echelle: Echelle,
  outils: Outils,
  afficher: (ligne: string) => void,
): Etape[] {
  const dossierDonnees = join(outils.racine, "data", echelle);
  const dossierResultats = join(outils.racine, "bench", "resultats");
  let bilans: BilanTour[] = [];
  let mesure: ResultatMesure | undefined;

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
      mesure = outils.mesurer(
        `rejeu ${echelle}`,
        () => {
          bilans = outils.rejouerTours(chargees, outils.briques, {
            tours: NOMBRE_TOURS,
            horloge: outils.horloge,
          });
          return sommeDesControles(bilans);
        },
        { echauffement: ECHAUFFEMENT_REJEUX, repetitions: REPETITIONS_REJEUX },
      );
      afficher(
        `rejeu complet de ${NOMBRE_TOURS} tours : médiane ${mesure.medianeMs.toFixed(1)} ms, ` +
          `95e centile ${mesure.centile95Ms.toFixed(1)} ms (${REPETITIONS_REJEUX} rejeux)`,
      );
    },
  };

  const csv: Etape = {
    nom: "CSV",
    lancer: () => {
      // Garde-fou si l'on change l'ordre des étapes : sans mesure, pas de CSV.
      if (mesure === undefined) {
        throw new Error("aucune mesure à écrire : l'étape des mesures n'a pas tourné");
      }
      const tours = outils.ecrireCsv(
        dossierResultats,
        `${outils.horodatage}-${echelle}-tours.csv`,
        ["tour", "recherches_ms", "minuteries_ms", "chemins_ms", "transferts_ms"],
        bilans.map((b) => [
          b.tour,
          b.dureesMs.recherches,
          b.dureesMs.minuteries,
          b.dureesMs.chemins,
          b.dureesMs.transferts,
        ]),
      );
      const rejeux = outils.ecrireCsv(
        dossierResultats,
        `${outils.horodatage}-${echelle}-rejeux.csv`,
        ["echelle", "repetitions", "mediane_ms", "centile95_ms", "controle"],
        [[echelle, mesure.dureesMs.length, mesure.medianeMs, mesure.centile95Ms, mesure.controle]],
      );
      afficher(`CSV : ${relative(outils.racine, tours)} et ${relative(outils.racine, rejeux)}`);
    },
  };

  return [generation, tests, mesures, csv];
}

/**
 * Lance les étapes une par une et s'arrête à la première qui lève.
 *
 * Une étape vide (« à implémenter (issue #n) ») n'est pas une panne : on
 * l'annonce comme « pas encore écrite », avec son numéro d'issue. Dans tous les
 * cas on affiche le message seul, jamais la trace de pile.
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
      const message = messageDe(erreur);
      const issue = /à implémenter \(issue #(\d+)\)/.exec(message);
      signaler(
        issue
          ? `étape « ${etape.nom} » pas encore écrite (issue #${issue[1]}) : ${message}`
          : `étape « ${etape.nom} » arrêtée : ${message}`,
      );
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
 * La commande npm run tout : lit l'échelle, puis enchaîne les quatre étapes.
 *
 * @param args les arguments après « -- » : exactement une échelle
 * @param env les outils et les sorties
 * @returns 0 si tout passe ; 1 si une étape échoue ; 2 pour une erreur d'usage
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
      horloge: performance.now.bind(performance),
      racine: RACINE,
      horodatage: new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19),
    },
    afficher: console.log,
    signaler: console.error,
  });
}
