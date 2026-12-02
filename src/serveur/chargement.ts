// Le chargement des données d'une échelle (issue #11). Responsable : Maxime Caville.
//
// Il lit les huit fichiers JSON de FICHIERS dans un dossier data/<échelle>/ et
// vérifie leur forme avant que la boucle des tours ne s'en serve. Ce qu'il
// reçoit et rend est fixé par ChargerDonnees dans src/contrat.ts.
//
// Pourquoi vérifier : les fichiers sortent du générateur, mais un testeur peut
// les ouvrir et les modifier à la main. Sans vérification, un champ manquant
// donnerait au tour 212 une erreur incompréhensible au fond d'une brique ;
// avec, il donne tout de suite « Données : recherches.json, élément 3 : le
// champ « saisie » doit être une chaîne ».
//
// Ce qui est vérifié : la forme (chaque champ présent, du bon type, entier
// quand il doit l'être, dans la liste permise pour les sortes, actions,
// natures, raretés et montures), les tours d'au moins 0 et rangés par ordre
// croissant (la boucle avance avec un curseur et compte dessus), les
// identifiants des comptes et des coffres uniques.
// Ce qui ne l'est pas : la cohérence entre fichiers (un joueur qui renvoie à un
// compte, la longueur des lignes de la carte, le format d'un pseudo, la
// capacité d'une monture). Chaque brique vérifie ce qu'elle reçoit, et la
// boucle vérifie qu'une demande de transfert désigne un coffre qui existe.
//
// La lecture parcourt chaque fichier une seule fois : O(taille des fichiers).
// Elle reconstruit chaque objet avec ses seuls champs du contrat, si bien
// qu'un champ en trop dans le fichier est simplement ignoré.

import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  ACTIONS_MINUTERIE,
  type Carte,
  type Coffre,
  type Compte,
  type DemandeChemin,
  type DemandeTransfert,
  type DonneesJeu,
  type EvenementMinuterie,
  FICHIERS,
  type MinuterieDepart,
  MONTURES,
  type NatureSaisie,
  type Objet,
  RARETES,
  type RecherchePseudo,
  SORTES_MINUTERIE,
} from "../contrat.ts";

/** Les trois natures d'une saisie, pour les valider (le contrat n'en donne pas la liste). */
const NATURES_SAISIE: readonly NatureSaisie[] = ["exacte", "faute", "introuvable"];

// -----------------------------------------------------------------------------
// Les petites vérifications d'un champ
// -----------------------------------------------------------------------------
//
// Chacune lit un champ d'un objet, vérifie son type puis sa valeur, et rend la
// valeur typée. `ou` dit où l'on est (« comptes.json, élément 4 ») : il commence
// chaque message, pour que le testeur retrouve la ligne fautive.

/**
 * Décrit une valeur reçue pour un message d'erreur.
 * @param valeur la valeur fautive
 * @returns « absent » si le champ manque, sinon la valeur écrite en JSON
 */
function decrire(valeur: unknown): string {
  return valeur === undefined ? "absent" : JSON.stringify(valeur);
}

/**
 * Vérifie qu'une valeur est un objet JSON (ni null, ni tableau) et la rend.
 * @param valeur la valeur lue
 * @param ou où elle se trouve, pour le message
 * @returns la même valeur, vue comme un objet dont on peut lire les champs
 * @throws TypeError sinon
 */
function objet(valeur: unknown, ou: string): Record<string, unknown> {
  if (typeof valeur !== "object" || valeur === null || Array.isArray(valeur)) {
    throw new TypeError(`Données : ${ou} doit être un objet (reçu ${decrire(valeur)})`);
  }
  return valeur as Record<string, unknown>;
}

/**
 * Lit un champ qui doit être un entier d'au moins `min`.
 * @param o l'objet
 * @param champ le nom du champ
 * @param min la plus petite valeur permise
 * @param ou où est l'objet, pour le message
 * @returns la valeur du champ
 * @throws TypeError si ce n'est pas un nombre ; RangeError si ce n'est pas un
 * entier d'au moins `min` (1,5, -1, NaN...)
 */
function entier(o: Record<string, unknown>, champ: string, min: number, ou: string): number {
  const valeur = o[champ];
  if (typeof valeur !== "number") {
    throw new TypeError(
      `Données : ${ou} : le champ « ${champ} » doit être un nombre (reçu ${decrire(valeur)})`,
    );
  }
  if (!Number.isSafeInteger(valeur) || valeur < min) {
    throw new RangeError(
      `Données : ${ou} : le champ « ${champ} » doit être un entier d'au moins ${min} (reçu ${valeur})`,
    );
  }
  return valeur;
}

/**
 * Lit un champ qui est soit null, soit un entier d'au moins `min`.
 * @returns null ou la valeur du champ
 * @throws comme `entier`, sauf pour null
 */
function entierOuNul(
  o: Record<string, unknown>,
  champ: string,
  min: number,
  ou: string,
): number | null {
  return o[champ] === null ? null : entier(o, champ, min, ou);
}

/**
 * Lit un champ qui doit être une chaîne (peut-être vide : la brique décide).
 * @returns la valeur du champ
 * @throws TypeError sinon, ou si le champ manque
 */
function chaine(o: Record<string, unknown>, champ: string, ou: string): string {
  const valeur = o[champ];
  if (typeof valeur !== "string") {
    throw new TypeError(
      `Données : ${ou} : le champ « ${champ} » doit être une chaîne (reçu ${decrire(valeur)})`,
    );
  }
  return valeur;
}

/**
 * Lit un champ qui doit être l'une des valeurs d'une liste (une sorte, une
 * action, une monture...). On rend l'élément de la liste lui-même, ce qui
 * donne à TypeScript le type exact (« sac » | « cheval »...) sans conversion.
 * @param liste les valeurs permises
 * @returns la valeur du champ
 * @throws RangeError si elle n'est pas dans la liste
 * Complexité : O(taille de la liste), au plus cinq valeurs ici.
 */
function parmi<T extends string>(
  o: Record<string, unknown>,
  champ: string,
  liste: readonly T[],
  ou: string,
): T {
  const valeur = o[champ];
  for (const permise of liste) {
    if (permise === valeur) return permise;
  }
  throw new RangeError(
    `Données : ${ou} : le champ « ${champ} » doit valoir ${liste.join(", ")} (reçu ${decrire(valeur)})`,
  );
}

/**
 * Lit un champ qui doit être un tableau.
 * @returns le tableau, dont les éléments restent à vérifier
 * @throws TypeError sinon
 */
function tableau(o: Record<string, unknown>, champ: string, ou: string): unknown[] {
  const valeur = o[champ];
  if (!Array.isArray(valeur)) {
    throw new TypeError(
      `Données : ${ou} : le champ « ${champ} » doit être un tableau (reçu ${decrire(valeur)})`,
    );
  }
  return valeur;
}

// -----------------------------------------------------------------------------
// La lecture d'un élément de chaque fichier
// -----------------------------------------------------------------------------
//
// Une fonction par sorte d'objet du contrat : elle vérifie les champs dans
// l'ordre du contrat et reconstruit l'objet. Complexité : O(1) chacune, sauf
// le coffre (O(nombre d'objets)) et la carte (O(hauteur)).

/** Lit un compte (comptes.json). */
function lireCompte(valeur: unknown, ou: string): Compte {
  const o = objet(valeur, ou);
  return { id: entier(o, "id", 0, ou), pseudo: chaine(o, "pseudo", ou) };
}

/** Lit une recherche de pseudo (recherches.json). */
function lireRecherche(valeur: unknown, ou: string): RecherchePseudo {
  const o = objet(valeur, ou);
  return {
    tour: entier(o, "tour", 0, ou),
    saisie: chaine(o, "saisie", ou),
    nature: parmi(o, "nature", NATURES_SAISIE, ou),
    compteVise: entierOuNul(o, "compteVise", 0, ou),
  };
}

/** Lit une minuterie de départ (minuteries-depart.json). */
function lireMinuterieDepart(valeur: unknown, ou: string): MinuterieDepart {
  const o = objet(valeur, ou);
  return {
    id: entier(o, "id", 0, ou),
    joueur: entier(o, "joueur", 0, ou),
    sorte: parmi(o, "sorte", SORTES_MINUTERIE, ou),
    echeance: entier(o, "echeance", 0, ou),
  };
}

/**
 * Lit un événement de minuterie (evenements-minuterie.json).
 * Armer et reporter ont besoin d'une échéance : null n'est permis que pour
 * annuler (pour annuler, l'échéance est ignorée par la boucle).
 * @throws en plus, RangeError si armer ou reporter n'a pas d'échéance
 */
function lireEvenement(valeur: unknown, ou: string): EvenementMinuterie {
  const o = objet(valeur, ou);
  const tour = entier(o, "tour", 0, ou);
  const action = parmi(o, "action", ACTIONS_MINUTERIE, ou);
  const id = entier(o, "id", 0, ou);
  const joueur = entier(o, "joueur", 0, ou);
  const echeance = entierOuNul(o, "echeance", 0, ou);
  if (echeance === null && action !== "annuler") {
    throw new RangeError(`Données : ${ou} : « ${action} » demande une échéance, pas null`);
  }
  return { tour, action, id, joueur, echeance };
}

/** Lit une demande de chemin (demandes-chemin.json). */
function lireDemandeChemin(valeur: unknown, ou: string): DemandeChemin {
  const o = objet(valeur, ou);
  return {
    tour: entier(o, "tour", 0, ou),
    monstre: entier(o, "monstre", 0, ou),
    caseMonstre: entier(o, "caseMonstre", 0, ou),
    caseJoueur: entier(o, "caseJoueur", 0, ou),
  };
}

/**
 * Lit un objet rangé dans un coffre. Ses valeurs de revente forment un objet
 * « ville -> pièces d'or » : chaque valeur doit être un entier d'au moins 0.
 */
function lireObjet(valeur: unknown, ou: string): Objet {
  const o = objet(valeur, ou);
  const nom = chaine(o, "nom", ou);
  const poids = entier(o, "poids", 1, ou);
  const rarete = parmi(o, "rarete", RARETES, ou);
  const brutes = objet(o.valeurs, `${ou}, champ « valeurs »`);
  const valeurs: Record<string, number> = {};
  for (const ville of Object.keys(brutes)) valeurs[ville] = entier(brutes, ville, 0, ou);
  return { nom, poids, rarete, valeurs };
}

/** Lit un coffre (coffres.json) et chacun de ses objets. */
function lireCoffre(valeur: unknown, ou: string): Coffre {
  const o = objet(valeur, ou);
  const id = entier(o, "id", 0, ou);
  const joueur = entier(o, "joueur", 0, ou);
  const ville = chaine(o, "ville", ou);
  const objets: Objet[] = [];
  for (const [j, brut] of tableau(o, "objets", ou).entries()) {
    objets.push(lireObjet(brut, `${ou}, objet ${j}`));
  }
  return { id, joueur, ville, objets };
}

/** Lit une demande de transfert (demandes-transfert.json). */
function lireDemandeTransfert(valeur: unknown, ou: string): DemandeTransfert {
  const o = objet(valeur, ou);
  return {
    tour: entier(o, "tour", 0, ou),
    joueur: entier(o, "joueur", 0, ou),
    coffre: entier(o, "coffre", 0, ou),
    villeArrivee: chaine(o, "villeArrivee", ou),
    monture: parmi(o, "monture", MONTURES, ou),
    capacite: entier(o, "capacite", 0, ou),
  };
}

/**
 * Lit la carte (carte.json), le seul fichier qui contient un objet et pas un
 * tableau. Les lettres et la longueur des lignes sont vérifiées par la brique 3.
 */
function lireCarte(valeur: unknown, ou: string): Carte {
  const o = objet(valeur, ou);
  const largeur = entier(o, "largeur", 1, ou);
  const hauteur = entier(o, "hauteur", 1, ou);
  const lignes: string[] = [];
  for (const [y, ligne] of tableau(o, "lignes", ou).entries()) {
    if (typeof ligne !== "string") {
      throw new TypeError(`Données : ${ou} : la ligne ${y} doit être une chaîne`);
    }
    lignes.push(ligne);
  }
  return { largeur, hauteur, lignes };
}

// -----------------------------------------------------------------------------
// La lecture des fichiers
// -----------------------------------------------------------------------------

/**
 * Lit un fichier JSON du dossier et rend son contenu, pas encore vérifié.
 *
 * @param dossier le dossier data/<échelle>/
 * @param fichier le nom du fichier, tiré de FICHIERS
 * @returns la valeur JSON lue
 * @throws Error qui nomme le fichier s'il est absent, illisible, ou si son
 * contenu n'est pas du JSON (l'erreur du système ou de JSON.parse en `cause`)
 * Complexité : O(taille du fichier).
 */
function lireJson(dossier: string, fichier: string): unknown {
  let texte: string;
  try {
    texte = readFileSync(join(dossier, fichier), "utf8");
  } catch (erreur) {
    throw new Error(`Données : ${fichier} est absent ou illisible dans ${dossier}`, {
      cause: erreur,
    });
  }
  try {
    return JSON.parse(texte);
  } catch (erreur) {
    const detail = erreur instanceof Error ? erreur.message : String(erreur);
    throw new Error(`Données : ${fichier} n'est pas un JSON valide (${detail})`, { cause: erreur });
  }
}

/**
 * Lit un fichier qui doit contenir un tableau, et chacun de ses éléments avec
 * la fonction de lecture de sa sorte (lireCompte, lireRecherche...).
 *
 * @param dossier le dossier data/<échelle>/
 * @param fichier le nom du fichier
 * @param lireElement lit et vérifie un élément ; reçoit « fichier, élément i »
 * @returns les éléments vérifiés, dans l'ordre du fichier
 * @throws TypeError si le fichier ne contient pas un tableau ; sinon les
 * erreurs de lireJson et de lireElement
 * Complexité : O(taille du fichier).
 */
function lireListe<T>(
  dossier: string,
  fichier: string,
  lireElement: (valeur: unknown, ou: string) => T,
): T[] {
  const contenu = lireJson(dossier, fichier);
  if (!Array.isArray(contenu)) {
    throw new TypeError(`Données : ${fichier} doit contenir un tableau`);
  }
  const elements: T[] = [];
  for (const [i, valeur] of contenu.entries()) {
    elements.push(lireElement(valeur, `${fichier}, élément ${i}`));
  }
  return elements;
}

/**
 * Vérifie que les éléments d'un fichier sont rangés par tour croissant.
 *
 * Pourquoi : la boucle des tours avance dans chaque fichier avec un curseur,
 * sans trier ni filtrer. Un fichier en désordre lui ferait traiter une donnée
 * au mauvais tour, sans erreur : on le refuse ici, une fois pour toutes.
 *
 * @param elements les éléments déjà vérifiés (tours entiers d'au moins 0)
 * @param fichier le nom du fichier, pour le message
 * @returns les mêmes éléments
 * @throws RangeError qui nomme le premier élément hors d'ordre
 * Complexité : O(nombre d'éléments).
 */
function verifierTri<T extends { tour: number }>(elements: T[], fichier: string): T[] {
  let precedent = 0;
  for (const [i, element] of elements.entries()) {
    if (element.tour < precedent) {
      throw new RangeError(
        `Données : ${fichier}, élément ${i} : les tours doivent être rangés par ordre ` +
          `croissant (tour ${element.tour} après le tour ${precedent})`,
      );
    }
    precedent = element.tour;
  }
  return elements;
}

/**
 * Vérifie que chaque élément d'un fichier a son propre identifiant.
 *
 * Pourquoi : la boucle range les coffres dans une table par identifiant. Avec
 * deux coffres de même identifiant, le second remplacerait le premier sans
 * rien dire, et la demande de transfert recevrait le mauvais coffre. De même,
 * le champ `joueur` des autres fichiers renvoie à l'identifiant d'un compte,
 * qui doit donc désigner un seul compte.
 *
 * @param elements les éléments déjà vérifiés (identifiants entiers d'au moins 0)
 * @param fichier le nom du fichier, pour le message
 * @returns les mêmes éléments
 * @throws RangeError qui nomme l'élément en double et celui qui avait déjà
 * l'identifiant
 * Complexité : O(nombre d'éléments), une table des identifiants déjà vus.
 */
function verifierIdentifiantsUniques<T extends { id: number }>(
  elements: T[],
  fichier: string,
): T[] {
  const dejaVus = new Map<number, number>();
  for (const [i, element] of elements.entries()) {
    const premier = dejaVus.get(element.id);
    if (premier !== undefined) {
      throw new RangeError(
        `Données : ${fichier}, élément ${i} : l'identifiant ${element.id} est déjà pris ` +
          `par l'élément ${premier}`,
      );
    }
    dejaVus.set(element.id, i);
  }
  return elements;
}

/**
 * Lit et vérifie les huit fichiers d'un dossier data/<échelle>/. Voir
 * ChargerDonnees dans le contrat.
 *
 * Les fichiers se lisent dans l'ordre de FICHIERS : la première faute trouvée
 * donne l'erreur. C'est du chargement, fait une fois avant les tours : il n'est
 * pas chronométré.
 *
 * @param dossier le chemin du dossier, par exemple data/petite
 * @returns les données, prêtes pour rejouerTours
 * @throws TypeError si le dossier n'est pas une chaîne ; Error si le dossier ou
 * un fichier est absent, ou si un JSON est illisible ; TypeError ou RangeError
 * si un contenu est mal formé. Tous les messages commencent par « Données : »
 * et nomment le fichier (et l'élément fautif quand il y en a un).
 * Complexité : O(taille totale des fichiers).
 */
export function chargerDonnees(dossier: string): DonneesJeu {
  if (typeof dossier !== "string") {
    throw new TypeError("Données : le dossier doit être une chaîne");
  }
  if (!existsSync(dossier) || !statSync(dossier).isDirectory()) {
    throw new Error(`Données : le dossier ${dossier} est introuvable`);
  }
  const comptes = verifierIdentifiantsUniques(
    lireListe(dossier, FICHIERS.comptes, lireCompte),
    FICHIERS.comptes,
  );
  const recherches = verifierTri(
    lireListe(dossier, FICHIERS.recherches, lireRecherche),
    FICHIERS.recherches,
  );
  const minuteriesDepart = lireListe(dossier, FICHIERS.minuteriesDepart, lireMinuterieDepart);
  const evenementsMinuterie = verifierTri(
    lireListe(dossier, FICHIERS.evenementsMinuterie, lireEvenement),
    FICHIERS.evenementsMinuterie,
  );
  const carte = lireCarte(lireJson(dossier, FICHIERS.carte), FICHIERS.carte);
  const demandesChemin = verifierTri(
    lireListe(dossier, FICHIERS.demandesChemin, lireDemandeChemin),
    FICHIERS.demandesChemin,
  );
  const coffres = verifierIdentifiantsUniques(
    lireListe(dossier, FICHIERS.coffres, lireCoffre),
    FICHIERS.coffres,
  );
  const demandesTransfert = verifierTri(
    lireListe(dossier, FICHIERS.demandesTransfert, lireDemandeTransfert),
    FICHIERS.demandesTransfert,
  );
  return {
    comptes,
    recherches,
    minuteriesDepart,
    evenementsMinuterie,
    carte,
    demandesChemin,
    coffres,
    demandesTransfert,
  };
}
