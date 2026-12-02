// Le harness : le banc de mesure. Responsable : Alexandre Duro.
//
//   npm run bench      (node --expose-gc --import tsx bench/harness.ts)
//
// Repris du harness des ateliers (efrei-logistique-perf/bench/harness.ts), en ne
// gardant que ce qui sert au projet : l'échauffement, les répétitions
// chronométrées, le résultat consommé, le ramasse-miettes forcé, la médiane, le
// 95e centile et le CSV. Les sujets, les tailles croissantes, la mémoire et le
// protocole JSON du cours ne servent pas ici : la boucle des tours (issue #11)
// appellera mesurer() et ecrireCsv().
//
// Ce qu'il offre est fixé par Mesurer, Statistique et EcrireCsv dans
// src/contrat.ts. L'horloge sert à chronométrer et à nommer le fichier, jamais
// à produire des données.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  type EcrireCsv,
  type Mesurer,
  NOMBRE_TOURS,
  type ResultatMesure,
  type Statistique,
} from "../src/contrat.ts";

/** La forme d'un nom de fichier CSV permis (contrat, EcrireCsv). */
const NOM_FICHIER_PERMIS = /^[A-Za-z0-9][A-Za-z0-9._-]*\.csv$/;

/** Vrai une fois que l'absence de --expose-gc a été signalée : on ne le dit qu'une fois. */
let absenceGcSignalee = false;

// =============================================================================
// Les statistiques
// =============================================================================

/**
 * Vérifie une série de durées et en rend une copie triée par ordre croissant.
 *
 * Pourquoi une copie : le contrat interdit de modifier ce qu'on reçoit, et
 * sort() trie en place (sur un tableau gelé, il lèverait une TypeError).
 * Pourquoi (a, b) => a - b : sans comparateur, sort() compare du texte, et
 * [9, 10, 100] deviendrait [10, 100, 9].
 *
 * @param valeurs la série à vérifier
 * @returns une nouvelle série, triée, avec les mêmes valeurs
 * Erreurs : pas un tableau, TypeError ; vide ou valeur qui n'est pas un nombre
 * fini, RangeError.
 * Complexité : O(n log n), le tri.
 */
function trierCopie(valeurs: readonly number[]): number[] {
  if (!Array.isArray(valeurs)) {
    throw new TypeError(`Harness : la série doit être un tableau, reçu ${typeof valeurs}`);
  }
  if (valeurs.length === 0) {
    throw new RangeError("Harness : la série est vide, aucune statistique possible");
  }
  for (const [i, valeur] of valeurs.entries()) {
    if (typeof valeur !== "number" || !Number.isFinite(valeur)) {
      throw new RangeError(
        `Harness : la valeur ${i} de la série n'est pas un nombre fini (${String(valeur)})`,
      );
    }
  }
  return [...valeurs].sort((a, b) => a - b);
}

/**
 * La médiane : la valeur du milieu de la série triée ; pour un nombre pair de
 * valeurs, la moyenne des deux du milieu.
 *
 * Pourquoi la médiane plutôt que la moyenne : une seule répétition ralentie
 * (le système qui s'interrompt, le ramasse-miettes qui passe) tire la moyenne
 * vers le haut ; la médiane, elle, ne bouge presque pas. Elle dit « le temps
 * habituel ».
 *
 * @param valeurs la série de durées (non modifiée)
 * @returns la médiane
 * Complexité : O(n log n), le tri.
 */
export const mediane: Statistique = (valeurs) => {
  const triees = trierCopie(valeurs);
  const milieu = Math.floor(triees.length / 2);
  // La série a au moins une valeur, donc milieu et milieu - 1 (n pair, n >= 2)
  // sont des indices valides : « as number » le dit à TypeScript.
  const haut = triees[milieu] as number;
  return triees.length % 2 === 1 ? haut : ((triees[milieu - 1] as number) + haut) / 2;
};

/**
 * Le 95e centile, par la méthode du rang le plus proche : la valeur de rang
 * ceil(0,95 x n) dans la série triée, le rang comptant à partir de 1.
 *
 * Pourquoi ce chiffre : le client demande des tours de 50 ms « 95 fois sur
 * 100 ». La médiane cache les tours lents ; le 95e centile les regarde.
 * Pourquoi arrondir au-dessus : au rang ceil(0,95 x n), au moins 95 % des
 * valeurs sont inférieures ou égales à celle qu'on lit. Tronquer (n = 21 :
 * rang 19 au lieu de 20) donnerait un chiffre trop optimiste. Pour 400 tours,
 * on lit le 380e : les 20 plus lents sont les 5 % qu'on laisse passer.
 * Le « - 1 » passe du rang (compté à partir de 1) à l'indice du tableau
 * (compté à partir de 0).
 *
 * @param valeurs la série de durées (non modifiée)
 * @returns le 95e centile
 * Complexité : O(n log n), le tri.
 */
export const centile95: Statistique = (valeurs) => {
  const triees = trierCopie(valeurs);
  const rang = Math.ceil(0.95 * triees.length);
  // n >= 1 donne 1 <= rang <= n : l'indice rang - 1 existe toujours.
  return triees[rang - 1] as number;
};

// =============================================================================
// La mesure
// =============================================================================

/**
 * Vérifie qu'une option de mesure est un entier d'au moins `minimum`.
 *
 * @param nom le nom de l'option, pour le message d'erreur
 * @param valeur la valeur reçue
 * @param minimum la plus petite valeur permise
 * Erreurs : pas un nombre, TypeError ; non entier ou sous le minimum, RangeError.
 * Complexité : O(1).
 */
function verifierEntier(nom: string, valeur: unknown, minimum: number): void {
  if (typeof valeur !== "number") {
    throw new TypeError(`Harness : ${nom} doit être un nombre, reçu ${typeof valeur}`);
  }
  if (!Number.isSafeInteger(valeur) || valeur < minimum) {
    throw new RangeError(
      `Harness : ${nom} doit être un entier d'au moins ${minimum}, reçu ${valeur}`,
    );
  }
}

/**
 * Appelle la fonction mesurée une fois et vérifie sa somme de contrôle.
 *
 * Pourquoi consommer le résultat : un calcul dont personne ne lit le résultat
 * peut être supprimé par le compilateur à la volée, et l'on chronométrerait du
 * vide. Ici, la somme est lue, comparée à la première, puis rendue dans le
 * résultat de la mesure : le calcul ne peut pas disparaître. La comparaison
 * attrape aussi une fonction qui ne fait pas toujours la même chose.
 *
 * @param nom le nom de la mesure, pour le message d'erreur
 * @param somme la somme rendue par cet appel
 * @param attendue la somme du premier appel (undefined au premier appel)
 * Pourquoi refuser NaN à part : NaN !== NaN, donc la comparaison dirait à tort
 * « ne rend pas la même somme » ; et avec une seule répétition il n'y aurait
 * rien à comparer, NaN passerait en silence.
 *
 * @returns la somme de contrôle à garder
 * Erreurs : pas un nombre, TypeError ; NaN, RangeError ; somme différente,
 * Error du contrat.
 * Complexité : O(1).
 */
function consommer(nom: string, somme: unknown, attendue: number | undefined): number {
  if (typeof somme !== "number") {
    throw new TypeError(`Harness : ${nom} doit rendre un nombre, reçu ${typeof somme}`);
  }
  if (Number.isNaN(somme)) {
    throw new RangeError(`Harness : ${nom} rend NaN, ce n'est pas une somme de contrôle`);
  }
  if (attendue !== undefined && somme !== attendue) {
    throw new Error(`Harness : ${nom} ne rend pas la même somme de contrôle`);
  }
  return somme;
}

/**
 * Mesure une fonction : `echauffement` appels non chronométrés, puis
 * `repetitions` appels chronométrés un par un avec performance.now().
 *
 * Pourquoi un échauffement : les premiers appels passent par l'interpréteur,
 * puis le moteur compile le code chaud. Mesurer dès le premier appel, c'est
 * mesurer la compilation, pas l'algorithme.
 * Pourquoi performance.now() et pas Date.now() : Date.now() donne l'heure
 * murale, à la milliseconde près, et elle peut reculer ou sauter quand le
 * système recale son horloge. performance.now() est monotone (elle ne recule
 * jamais) et précise sous la milliseconde : indispensable quand un appel dure
 * quelques microsecondes et qu'un tour n'a que 50 ms.
 * Pourquoi le ramasse-miettes avant chaque répétition (contrat : « avant
 * chacun ») : il passe quand il veut ; le forcer avant le chronomètre évite
 * qu'une répétition paie le ménage laissé par la précédente. Sans --expose-gc,
 * globalThis.gc n'existe pas : on le dit une fois, et on mesure quand même
 * (les tests tournent ainsi). Le lanceur, lui, refuse de mesurer sans.
 *
 * @param nom le nom de la mesure (il finit dans le CSV)
 * @param fonction la fonction à mesurer, qui rend une somme de contrôle
 * @param options le nombre d'appels de chauffe et de répétitions
 * @returns le nom, les durées en ms, leur médiane, leur 95e centile, la somme
 * Erreurs : voir Mesurer dans le contrat ; les options sont vérifiées avant le
 * premier appel.
 * Complexité : O(r log r) en plus des appels, avec r les répétitions (le tri des
 * statistiques).
 */
export const mesurer: Mesurer = (nom, fonction, options) => {
  if (typeof nom !== "string") {
    throw new TypeError(`Harness : le nom doit être une chaîne, reçu ${typeof nom}`);
  }
  if (typeof fonction !== "function") {
    throw new TypeError(`Harness : la fonction de ${nom} n'est pas une fonction`);
  }
  if (typeof options !== "object" || options === null) {
    throw new TypeError(`Harness : les options de ${nom} doivent être un objet`);
  }
  verifierEntier("echauffement", options.echauffement, 0);
  verifierEntier("repetitions", options.repetitions, 1);

  const gc = globalThis.gc;
  if (gc === undefined && !absenceGcSignalee) {
    absenceGcSignalee = true;
    console.warn("Harness : Node lancé sans --expose-gc, le ramasse-miettes n'est pas forcé");
  }

  let controle: number | undefined;
  for (let i = 0; i < options.echauffement; i++) {
    controle = consommer(nom, fonction(), controle);
  }

  const dureesMs: number[] = [];
  for (let r = 0; r < options.repetitions; r++) {
    gc?.();
    const debut = performance.now();
    const somme = fonction();
    dureesMs.push(performance.now() - debut);
    controle = consommer(nom, somme, controle);
  }

  return {
    nom,
    dureesMs,
    medianeMs: mediane(dureesMs),
    centile95Ms: centile95(dureesMs),
    // Au moins une répétition a eu lieu (vérifié plus haut) : controle est un nombre.
    controle: controle as number,
  };
};

// =============================================================================
// Le CSV
// =============================================================================

/**
 * Vérifie une cellule et l'écrit comme le contrat le demande.
 *
 * Pourquoi refuser « ; » et les retours à la ligne : le contrat n'entoure pas
 * les cellules de guillemets, donc un « ; » ajouterait une colonne et un saut
 * de ligne une ligne. Pourquoi trois décimales fixes : toutes les durées ont
 * la même largeur, et 0,1 + 0,2 ne s'écrit pas 0.30000000000000004.
 *
 * @param cellule un texte ou un nombre (unknown : un trou de tableau se lit undefined)
 * @param ou la position, pour le message d'erreur (« ligne 2, colonne 1 »)
 * @returns le texte de la cellule
 * Erreurs : ni texte ni nombre, TypeError ; « ; », retour à la ligne ou nombre
 * qui n'est pas fini, RangeError.
 * Complexité : O(longueur de la cellule).
 */
function ecrireCellule(cellule: unknown, ou: string): string {
  if (typeof cellule === "number") {
    if (!Number.isFinite(cellule)) {
      throw new RangeError(`Harness : ${ou}, le nombre ${cellule} n'est pas fini`);
    }
    return Number.isInteger(cellule) ? String(cellule) : cellule.toFixed(3);
  }
  if (typeof cellule !== "string") {
    throw new TypeError(`Harness : ${ou}, une cellule doit être un texte ou un nombre`);
  }
  if (/[;\r\n]/.test(cellule)) {
    throw new RangeError(`Harness : ${ou}, la cellule contient « ; » ou un retour à la ligne`);
  }
  return cellule;
}

/**
 * Écrit un CSV dans un dossier et rend le chemin du fichier écrit.
 *
 * Pourquoi un CSV : « une mesure sans CSV n'est pas une mesure » (CLAUDE.md).
 * Le tableur, l'ADR et le jury relisent ce fichier, pas la console.
 * Pourquoi refuser un nom de fichier : il vient de l'appelant ; « ../x.csv »
 * ou un chemin absolu écriraient hors de bench/resultats/. Tout est vérifié
 * avant d'écrire : un CSV refusé ne laisse aucun fichier à moitié écrit.
 *
 * @param dossier le dossier où écrire, créé s'il manque
 * @param nomFichier le nom du fichier (forme du contrat, sans « .. »)
 * @param entete les noms des colonnes, au moins un
 * @param lignes les lignes, chacune avec autant de cellules que l'en-tête
 * @returns le chemin du fichier écrit
 * Erreurs : voir EcrireCsv dans le contrat.
 * Complexité : O(taille du fichier).
 */
export const ecrireCsv: EcrireCsv = (dossier, nomFichier, entete, lignes) => {
  if (typeof dossier !== "string") {
    throw new TypeError(`Harness : le dossier doit être une chaîne, reçu ${typeof dossier}`);
  }
  if (typeof nomFichier !== "string") {
    throw new TypeError(
      `Harness : le nom de fichier doit être une chaîne, reçu ${typeof nomFichier}`,
    );
  }
  if (!NOM_FICHIER_PERMIS.test(nomFichier) || nomFichier.includes("..")) {
    throw new RangeError(`Harness : nom de fichier refusé (« ${nomFichier} »)`);
  }
  // Ordre du contrat : tout l'en-tête est vérifié avant de regarder les lignes.
  if (!Array.isArray(entete)) {
    throw new TypeError("Harness : l'en-tête doit être un tableau");
  }
  if (entete.length === 0) {
    throw new RangeError("Harness : l'en-tête est vide");
  }
  const colonnes: string[] = [];
  for (let j = 0; j < entete.length; j++) {
    const colonne = entete[j];
    if (typeof colonne !== "string") {
      throw new TypeError(`Harness : en-tête, colonne ${j + 1}, le nom doit être un texte`);
    }
    colonnes.push(ecrireCellule(colonne, `en-tête, colonne ${j + 1}`));
  }
  if (!Array.isArray(lignes)) {
    throw new TypeError("Harness : les lignes doivent être un tableau");
  }

  const texte: string[] = [colonnes.join(";")];
  for (let i = 0; i < lignes.length; i++) {
    const ligne = lignes[i];
    if (!Array.isArray(ligne)) {
      throw new TypeError(`Harness : la ligne ${i + 1} doit être un tableau`);
    }
    if (ligne.length !== entete.length) {
      throw new RangeError(
        `Harness : la ligne ${i + 1} a ${ligne.length} cellules, l'en-tête en a ${entete.length}`,
      );
    }
    // Une boucle par indice, pas map : map saute les trous d'un tableau
    // ([1, <trou>, 3]), qui s'écriraient « 1;;3 ». Ici un trou se lit undefined,
    // et ecrireCellule le refuse.
    const cellules: string[] = [];
    for (let j = 0; j < ligne.length; j++) {
      cellules.push(ecrireCellule(ligne[j], `ligne ${i + 1}, colonne ${j + 1}`));
    }
    texte.push(cellules.join(";"));
  }

  mkdirSync(dossier, { recursive: true });
  const chemin = join(dossier, nomFichier);
  writeFileSync(chemin, `${texte.join("\n")}\n`, "utf8");
  return chemin;
};

// =============================================================================
// Le lanceur de npm run bench
// =============================================================================

/**
 * Mesure une fonction vide et écrit le CSV : le « fini » du ticket (fiche de
 * cadrage §5, « il mesure une fonction vide et écrit un CSV »).
 *
 * Pourquoi une fonction vide : elle mesure le harness lui-même (le coût d'un
 * appel et de performance.now()), le plancher sous lequel aucune brique ne
 * descendra. 400 répétitions, comme les 400 tours ; 200 appels de chauffe,
 * comme dans le cours.
 * Pourquoi l'horodatage en paramètre : l'horloge ne sert qu'à nommer le
 * fichier, et l'appelant la lit.
 *
 * @param dossier le dossier des résultats
 * @param maintenant l'instant de la mesure, pour le nom du fichier
 * @returns le chemin du CSV écrit
 * Complexité : O(r log r), avec r = 400 répétitions.
 */
export function mesurerFonctionVide(dossier: string, maintenant: Date): string {
  const r: ResultatMesure = mesurer("fonction-vide", () => 0, {
    echauffement: 200,
    repetitions: NOMBRE_TOURS,
  });
  // 2026-12-02T15:04:05.123Z -> 2026-12-02T15-04-05 : ni « : » ni « . » dans le nom.
  const horodatage = maintenant.toISOString().replace(/[:.]/g, "-").slice(0, 19);
  return ecrireCsv(
    dossier,
    `${horodatage}_fonction-vide.csv`,
    ["nom", "repetitions", "mediane_ms", "p95_ms", "controle"],
    [[r.nom, r.dureesMs.length, r.medianeMs, r.centile95Ms, r.controle]],
  );
}

// Lancé directement (npm run bench), pas importé par un test. Sans --expose-gc,
// le ramasse-miettes n'est pas maîtrisé : ce n'est pas une mesure, on s'arrête.
if (import.meta.main) {
  if (globalThis.gc === undefined) {
    console.error(
      "Harness : lancez Node avec --expose-gc (npm run bench), sinon ce n'est pas une mesure.",
    );
    process.exit(1);
  }
  const chemin = mesurerFonctionVide(resolve(import.meta.dirname, "resultats"), new Date());
  console.log(`Harness : CSV écrit dans ${relative(process.cwd(), chemin)}`);
}
