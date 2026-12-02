// L'entrée du générateur (issue #2) : npm run generer -- 2026 petite
//
// Elle lit la graine et l'échelle, appelle les quatre modules du générateur
// (bench/generateur/brique1.ts à brique4.ts), chacun avec son propre flux
// d'aléa, puis écrit un fichier JSON par sorte d'objet dans data/<échelle>/.
// Elle n'invente aucune donnée elle-même : tout vient des modules.
//
// Même graine, mêmes fichiers, à l'octet près : les modules ne tirent que dans
// leur flux, et l'écriture suit toujours le même format. On le vérifie avec
// shasum data/petite/*.json, lancé deux fois.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  type DonneesJeu,
  ECHELLES,
  type Echelle,
  FICHIERS,
  type GenererBrique1,
  type GenererBrique2,
  type GenererBrique3,
  type GenererBrique4,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";
import { creerAlea } from "./generateur/alea.ts";
import { genererBrique1 } from "./generateur/brique1.ts";
import { genererBrique2 } from "./generateur/brique2.ts";
import { genererBrique3 } from "./generateur/brique3.ts";
import { genererBrique4 } from "./generateur/brique4.ts";

/** La racine du dépôt, trouvée à partir de ce fichier : la commande marche d'où qu'on la lance. */
export const RACINE = resolve(import.meta.dirname, "..");

/** Le rappel de l'usage, affiché après toute erreur d'usage. */
export const USAGE_GENERER =
  "usage : npm run generer -- <graine> <échelle>, par exemple npm run generer -- 2026 petite " +
  "(graine : entier de 0 à 4294967295 ; échelle : petite, moyenne ou grande)";

/** Code de sortie d'une erreur d'usage (mauvais arguments), comme le font les outils Unix. */
export const CODE_USAGE = 2;

/**
 * Une erreur d'usage : la commande a été mal appelée.
 *
 * Pourquoi une classe à part : la commande doit distinguer « vous l'avez mal
 * appelée » (on rappelle l'usage, code 2) de « elle a échoué en route » (un
 * module vide, code 1). Un `instanceof ErreurUsage` suffit à les séparer.
 */
export class ErreurUsage extends Error {
  /** @param message ce qui ne va pas dans les arguments, en français */
  constructor(message: string) {
    super(message);
    this.name = "ErreurUsage";
  }
}

/**
 * Les quatre modules du générateur, rangés ensemble.
 * Pourquoi en paramètre : les tests donnent de faux modules, sans attendre
 * que les vrais soient écrits.
 */
export interface Generateurs {
  brique1: GenererBrique1;
  brique2: GenererBrique2;
  brique3: GenererBrique3;
  brique4: GenererBrique4;
}

/** Les vrais modules, ceux de bench/generateur/. */
export const GENERATEURS: Generateurs = {
  brique1: genererBrique1,
  brique2: genererBrique2,
  brique3: genererBrique3,
  brique4: genererBrique4,
};

/**
 * Le texte d'une erreur, quelle qu'elle soit, sans sa trace de pile.
 *
 * Pourquoi : la personne qui lance la commande veut lire « Générateur brique 1 :
 * à implémenter (issue #7) », pas vingt lignes de pile. Une valeur levée qui
 * n'est pas une Error (une chaîne, par exemple) s'affiche telle quelle.
 *
 * @param erreur ce qui a été levé
 * @returns le message à afficher
 */
export function messageDe(erreur: unknown): string {
  return erreur instanceof Error ? erreur.message : String(erreur);
}

/**
 * Lit une graine écrite en chiffres décimaux, de 0 à 4294967295.
 *
 * Pourquoi seulement des chiffres : Number(" 2026") ou Number("2e3") donneraient
 * un nombre, et une faute de frappe passerait en silence pour une autre graine.
 *
 * @param texte l'argument tapé
 * @returns la graine
 * @throws ErreurUsage si ce n'est pas un entier de 0 à 2^32 - 1
 */
export function lireGraine(texte: string): number {
  const graine = Number(texte);
  if (!/^\d+$/.test(texte) || graine > 0xffff_ffff) {
    throw new ErreurUsage(`graine invalide « ${texte} » : un entier de 0 à 4294967295`);
  }
  return graine;
}

/**
 * Rend les volumes d'une échelle, ou refuse une échelle qui n'en a pas encore.
 *
 * @param echelle petite, moyenne ou grande
 * @returns ses volumes (VOLUMES du contrat)
 * @throws ErreurUsage « l'échelle « moyenne » est prévue au sprint 2 » tant
 * que le contrat ne donne pas ses volumes
 */
export function volumesDe(echelle: Echelle): Volumes {
  const volumes = VOLUMES[echelle];
  if (volumes === undefined) {
    throw new ErreurUsage(`l'échelle « ${echelle} » est prévue au sprint 2`);
  }
  return volumes;
}

/**
 * Lit un nom d'échelle et vérifie qu'elle a ses volumes.
 *
 * @param texte l'argument tapé
 * @returns l'échelle
 * @throws ErreurUsage si le nom est inconnu (la casse compte) ou si l'échelle
 * est prévue au sprint 2
 */
export function lireEchelle(texte: string): Echelle {
  const echelle = ECHELLES.find((e) => e === texte);
  if (echelle === undefined) {
    throw new ErreurUsage(`échelle inconnue « ${texte} » : petite, moyenne ou grande`);
  }
  volumesDe(echelle);
  return echelle;
}

/**
 * Lit les arguments de npm run generer : exactement une graine puis une échelle.
 *
 * @param args les arguments après « -- » (process.argv.slice(2))
 * @returns la graine et l'échelle
 * @throws ErreurUsage au premier argument qui ne va pas
 */
export function analyserArguments(args: readonly string[]): { graine: number; echelle: Echelle } {
  if (args.length !== 2) {
    throw new ErreurUsage(
      `deux arguments attendus, la graine et l'échelle (reçu : ${args.length})`,
    );
  }
  // La longueur vient d'être vérifiée : les deux arguments existent.
  const [texteGraine, texteEchelle] = args as [string, string];
  return { graine: lireGraine(texteGraine), echelle: lireEchelle(texteEchelle) };
}

/**
 * Fabrique toutes les données d'une échelle en appelant les quatre modules.
 *
 * Chaque module reçoit son propre flux, creerAlea(graine, "brique1")... : ce
 * qu'il tire ne décale pas les tirages des autres. Les modules sont appelés
 * dans l'ordre des briques ; le premier qui lève arrête tout.
 *
 * @param graine la graine, déjà vérifiée
 * @param volumes les volumes de l'échelle
 * @param generateurs les quatre modules
 * @returns les données, une propriété par fichier à écrire
 * Complexité : celle des modules ; rien de plus ici.
 */
export function fabriquerDonnees(
  graine: number,
  volumes: Volumes,
  generateurs: Generateurs,
): DonneesJeu {
  const brique1 = generateurs.brique1(creerAlea(graine, "brique1"), volumes);
  const brique2 = generateurs.brique2(creerAlea(graine, "brique2"), volumes);
  const brique3 = generateurs.brique3(creerAlea(graine, "brique3"), volumes);
  const brique4 = generateurs.brique4(creerAlea(graine, "brique4"), volumes);
  return {
    comptes: brique1.comptes,
    recherches: brique1.recherches,
    minuteriesDepart: brique2.minuteriesDepart,
    evenementsMinuterie: brique2.evenementsMinuterie,
    carte: brique3.carte,
    demandesChemin: brique3.demandesChemin,
    coffres: brique4.coffres,
    demandesTransfert: brique4.demandesTransfert,
  };
}

/**
 * Écrit une valeur en JSON, toujours de la même façon.
 *
 * - Un tableau : un élément par ligne. Le fichier reste compact (pas
 *   d'indentation pour 50 000 comptes) et se lit ligne à ligne.
 * - Un objet (la carte) : indenté de deux espaces, si bien que chaque ligne
 *   de la carte occupe sa propre ligne et que la carte se voit dans l'éditeur.
 * Le texte finit par un retour à la ligne. Même valeur, mêmes octets.
 *
 * @param valeur ce qu'il faut écrire
 * @returns le texte JSON
 * Complexité : O(taille du texte).
 */
export function versJson(valeur: unknown): string {
  if (Array.isArray(valeur)) {
    if (valeur.length === 0) return "[]\n";
    return `[\n${valeur.map((element) => JSON.stringify(element)).join(",\n")}\n]\n`;
  }
  return `${JSON.stringify(valeur, null, 2)}\n`;
}

/**
 * Écrit un fichier JSON par sorte d'objet dans un dossier, créé s'il manque.
 *
 * @param dossier où écrire (data/<échelle>/ en vrai, un dossier temporaire en test)
 * @param donnees les données d'une échelle
 * @returns les chemins écrits, dans l'ordre de FICHIERS
 * Complexité : O(taille totale des fichiers).
 */
export function ecrireDonnees(dossier: string, donnees: DonneesJeu): string[] {
  mkdirSync(dossier, { recursive: true });
  const chemins: string[] = [];
  for (const [cle, nom] of Object.entries(FICHIERS)) {
    const chemin = join(dossier, nom);
    writeFileSync(chemin, versJson(donnees[cle as keyof DonneesJeu]), "utf8");
    chemins.push(chemin);
  }
  return chemins;
}

/**
 * Génère les données d'une échelle et les écrit dans un dossier.
 * Rien n'est écrit si un module échoue : on fabrique tout avant d'écrire.
 *
 * @param graine la graine
 * @param echelle l'échelle
 * @param dossier où écrire
 * @param generateurs les quatre modules ; par défaut les vrais
 * @returns les chemins écrits
 * @throws ErreurUsage si l'échelle n'a pas encore de volumes ; l'erreur d'un
 * module sinon (par exemple « à implémenter (issue #7) »)
 */
export function generer(
  graine: number,
  echelle: Echelle,
  dossier: string,
  generateurs: Generateurs = GENERATEURS,
): string[] {
  const donnees = fabriquerDonnees(graine, volumesDe(echelle), generateurs);
  return ecrireDonnees(dossier, donnees);
}

/**
 * Ce que la commande reçoit du monde extérieur.
 * Pourquoi : en test, on donne de faux modules, un dossier temporaire et des
 * sorties qui retiennent les messages ; en vrai, les modules, le dépôt et la console.
 */
export interface EnvironnementGenerer {
  generateurs: Generateurs;
  /** La racine sous laquelle écrire data/<échelle>/. */
  racine: string;
  /** Où écrire les messages normaux. */
  afficher: (ligne: string) => void;
  /** Où écrire les erreurs. */
  signaler: (ligne: string) => void;
}

/**
 * La commande npm run generer : lit les arguments, génère, écrit, et rend le
 * code de sortie.
 *
 * @param args les arguments après « -- »
 * @param env les modules, la racine et les sorties
 * @returns 0 si tout est écrit ; 2 pour une erreur d'usage (avec l'usage) ;
 * 1 si la génération échoue (un module vide, par exemple), sans trace de pile
 */
export function principal(args: readonly string[], env: EnvironnementGenerer): number {
  try {
    const { graine, echelle } = analyserArguments(args);
    const dossier = join(env.racine, "data", echelle);
    const chemins = generer(graine, echelle, dossier, env.generateurs);
    env.afficher(
      `données de l'échelle ${echelle}, graine ${graine} : ${chemins.length} fichiers ` +
        `dans ${relative(env.racine, dossier)}/`,
    );
    return 0;
  } catch (erreur) {
    if (erreur instanceof ErreurUsage) {
      env.signaler(erreur.message);
      env.signaler(USAGE_GENERER);
      return CODE_USAGE;
    }
    env.signaler(`génération arrêtée : ${messageDe(erreur)}`);
    return 1;
  }
}

if (import.meta.main) {
  process.exitCode = principal(process.argv.slice(2), {
    generateurs: GENERATEURS,
    racine: RACINE,
    afficher: console.log,
    signaler: console.error,
  });
}
