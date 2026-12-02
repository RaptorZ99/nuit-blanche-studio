// Tests du générateur de la brique 1 : les comptes et les recherches de pseudo (issue #7).
//
// Le générateur ne contient aucune réponse de la brique : ces tests vérifient
// donc les données elles-mêmes, avec de petites fonctions écrites ici, sans
// calcul de distance générale (pas de Levenshtein) : on compare les chaînes
// caractère par caractère, ce qu'un étudiant refait au tableau.
//
// Ce qu'on attend à la petite échelle (VOLUMES.petite, graine 2026, flux « brique1 ») :
// - 50 000 comptes, numérotés de 0 à 49 999 (contrat, Compte) ;
// - une recherche tous les 5 tours sur 400 tours : 400 / 5 = 80 recherches,
//   aux tours 0, 5, 10... 395 ;
// - 70 % de saisies avec faute, 20 % exactes, 10 % introuvables. Sur 80 :
//   0,70 x 80 = 56, 0,20 x 80 = 16, 0,10 x 80 = 8 (56 + 16 + 8 = 80). On peut
//   compter, donc les parts sont exactes, sans tolérance.
//
// La génération de 50 000 comptes coûte un peu : on la fait une seule fois
// (fonction donnees()), et seulement au premier test qui en a besoin. Tant que
// le module est vide, chaque test échoue sur « à implémenter (issue #7) ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique1 } from "../bench/generateur/brique1.ts";
import {
  type DonneesBrique1,
  FORME_PSEUDO,
  GRAINE,
  NOMBRE_TOURS,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

const PETITE = VOLUMES.petite as Volumes;

/** Le début imposé des messages d'erreur du module (règle commune du contrat). */
const PREFIXE_ERREUR = /^Générateur brique 1 : /;

let enCache: DonneesBrique1 | null = null;

/**
 * Les données de la petite échelle, générées une seule fois pour tout le fichier.
 * On ne garde le résultat qu'en cas de succès : tant que le module est vide,
 * chaque test qui l'appelle échoue sur la même erreur « à implémenter ».
 */
function donnees(): DonneesBrique1 {
  if (enCache === null) enCache = genererBrique1(creerAlea(GRAINE, "brique1"), PETITE);
  return enCache;
}

/** Le pseudo en minuscules : l'unicité et les comparaisons ignorent la casse. */
function minuscules(texte: string): string {
  return texte.toLowerCase();
}

/** Le texte sans son caractère d'indice i. */
function sansLeCaractere(texte: string, i: number): string {
  return texte.slice(0, i) + texte.slice(i + 1);
}

/** Les cinq sortes de faute de frappe du cadrage. */
type SorteFaute = "oubli" | "ajout" | "remplacement" | "inversion" | "majuscule";

/**
 * Dit quelle faute unique transforme le pseudo en la saisie, ou null s'il n'y
 * en a pas exactement une.
 *
 * Pourquoi pas une distance d'édition : on veut savoir laquelle des cinq fautes
 * du cadrage a été faite, et chacune se reconnaît à la longueur et aux places où
 * les deux chaînes diffèrent :
 * - une lettre de moins : on retrouve la saisie en ôtant un caractère du pseudo ;
 * - une lettre de plus : on retrouve le pseudo en ôtant un caractère de la saisie ;
 * - même longueur, une seule place différente : majuscule changée si c'est la
 *   même lettre dans l'autre casse, lettre remplacée sinon ;
 * - même longueur, deux places voisines i et i + 1 croisées : lettres inversées.
 *
 * Complexité : O(n²) pour un oubli ou un ajout (n essais d'une copie de n
 * caractères), O(n) sinon ; n vaut au plus 17, c'est négligeable.
 */
function sorteDeFaute(saisie: string, pseudo: string): SorteFaute | null {
  if (saisie.length === pseudo.length - 1) {
    for (let i = 0; i < pseudo.length; i++) {
      if (sansLeCaractere(pseudo, i) === saisie) return "oubli";
    }
    return null;
  }
  if (saisie.length === pseudo.length + 1) {
    for (let i = 0; i < saisie.length; i++) {
      if (sansLeCaractere(saisie, i) === pseudo) return "ajout";
    }
    return null;
  }
  if (saisie.length !== pseudo.length) return null;
  const places: number[] = [];
  for (let i = 0; i < pseudo.length; i++) {
    if (saisie[i] !== pseudo[i]) places.push(i);
  }
  if (places.length === 1) {
    const i = places[0] as number;
    const a = saisie[i] as string;
    const b = pseudo[i] as string;
    return minuscules(a) === minuscules(b) ? "majuscule" : "remplacement";
  }
  if (places.length === 2) {
    const i = places[0] as number;
    const j = places[1] as number;
    if (j === i + 1 && saisie[i] === pseudo[j] && saisie[j] === pseudo[i]) return "inversion";
  }
  return null;
}

/**
 * Compte les pseudos qui ont au moins un voisin « à une lettre près » parmi les
 * comptes : même pseudo, casse ignorée, à une lettre remplacée, ajoutée ou ôtée.
 *
 * Pourquoi pas une comparaison de toutes les paires : 50 000 pseudos font plus
 * d'un milliard de paires. À la place, on fabrique pour chaque pseudo ses
 * « gabarits » : le pseudo avec une étoile à la place de la lettre i
 * (« br*me » pour « brume »). Deux pseudos de même longueur qui ne diffèrent que
 * par la lettre i ont le même gabarit. Pour une lettre de plus ou de moins, on
 * regarde si le pseudo privé de sa lettre i est lui-même un pseudo existant.
 * Les pseudos n'ont jamais d'étoile (FORME_PSEUDO) : un gabarit ne se confond
 * pas avec un pseudo.
 *
 * Complexité : O(N x L²) avec L au plus 16, sans paire comparée.
 */
function pseudosAvecVoisin(pseudos: readonly string[]): number {
  const tous = new Set<string>();
  for (const p of pseudos) tous.add(minuscules(p));
  const parGabarit = new Map<string, number>();
  for (const p of tous) {
    for (let i = 0; i < p.length; i++) {
      const gabarit = `${p.slice(0, i)}*${p.slice(i + 1)}`;
      parGabarit.set(gabarit, (parGabarit.get(gabarit) ?? 0) + 1);
    }
  }
  let avecVoisin = 0;
  for (const p of tous) {
    let trouve = false;
    for (let i = 0; i < p.length && !trouve; i++) {
      const gabarit = `${p.slice(0, i)}*${p.slice(i + 1)}`;
      if ((parGabarit.get(gabarit) ?? 0) > 1) trouve = true;
      if (tous.has(sansLeCaractere(p, i))) trouve = true;
    }
    if (trouve) avecVoisin++;
  }
  return avecVoisin;
}

/**
 * Parcourt toutes les valeurs d'un objet JSON et rend les nombres qui ne sont
 * pas des entiers sûrs (1.5, NaN, Infinity...). Le cadrage interdit les nombres
 * à virgule dans les données.
 */
function nombresNonEntiers(valeur: unknown, trouves: number[] = []): number[] {
  if (typeof valeur === "number") {
    if (!Number.isSafeInteger(valeur)) trouves.push(valeur);
  } else if (Array.isArray(valeur)) {
    for (const v of valeur) nombresNonEntiers(v, trouves);
  } else if (typeof valeur === "object" && valeur !== null) {
    for (const v of Object.values(valeur)) nombresNonEntiers(v, trouves);
  }
  return trouves;
}

describe("Générateur brique 1 : les comptes", () => {
  test("autant de comptes que le volume, numérotés de 0 à comptes - 1", () => {
    const { comptes } = donnees();
    assert.equal(comptes.length, PETITE.comptes);
    for (let i = 0; i < comptes.length; i++) {
      assert.equal(comptes[i]?.id, i, `le compte d'indice ${i} doit avoir l'identifiant ${i}`);
    }
  });

  test("chaque pseudo a la forme du contrat : 3 à 16 lettres, chiffres ou tirets bas", () => {
    for (const { id, pseudo } of donnees().comptes) {
      assert.match(pseudo, FORME_PSEUDO, `pseudo du compte ${id} : « ${pseudo} »`);
    }
  });

  test("les pseudos sont uniques sans tenir compte de la casse", () => {
    const vus = new Map<string, number>();
    for (const { id, pseudo } of donnees().comptes) {
      const cle = minuscules(pseudo);
      assert.equal(
        vus.has(cle),
        false,
        `« ${pseudo} » (compte ${id}) double le compte ${vus.get(cle)}`,
      );
      vus.set(cle, id);
    }
  });

  // Le prototype du 29 novembre décore 55 % des pseudos : 35 % d'un nombre à la
  // fin, 10 % en xX_..._Xx, 10 % d'un tiret bas et d'un nombre. Un pseudo nu
  // n'est fait que de syllabes, donc de lettres seules. La borne de 16
  // caractères peut faire écarter des pseudos décorés trop longs et déplacer un
  // peu ces parts : on demande donc une fourchette large (40 à 70 % de décorés,
  // au moins 2 % pour chaque décoration), qui dit « souvent décorés » sans
  // dépendre de la façon dont le module traite les pseudos trop longs.
  test("une part visible des pseudos est décorée, avec chacune des trois décorations", () => {
    const { comptes } = donnees();
    let decores = 0;
    let xX = 0;
    let tiretNombre = 0;
    let nombreFinal = 0;
    for (const { pseudo } of comptes) {
      if (/[0-9_]/.test(pseudo)) decores++;
      if (pseudo.startsWith("xX_") && pseudo.endsWith("_Xx")) xX++;
      else if (/_[0-9]+$/.test(pseudo)) tiretNombre++;
      else if (/[A-Za-z][0-9]+$/.test(pseudo)) nombreFinal++;
    }
    const n = comptes.length;
    assert.ok(decores >= 0.4 * n && decores <= 0.7 * n, `${decores} pseudos décorés sur ${n}`);
    assert.ok(xX >= 0.02 * n, `${xX} pseudos en xX_..._Xx sur ${n}`);
    assert.ok(tiretNombre >= 0.02 * n, `${tiretNombre} pseudos en _nombre sur ${n}`);
    assert.ok(nombreFinal >= 0.02 * n, `${nombreFinal} pseudos finis par un nombre sur ${n}`);
  });

  // « Beaucoup se ressemblant à une lettre près » (README) : avec des syllabes
  // communes (« Darkafire », « Darkofire ») et des nombres de fin (« nox12 »,
  // « nox13 »), le hasard en produit des milliers. On demande au moins 1 % des
  // comptes, soit 500 : c'est la paire fabriquée exprès, plus de quoi rendre la
  // recherche difficile. Le cas limite du README (au moins une paire) est inclus.
  test("beaucoup de pseudos ont un voisin à une lettre près (le cas limite compris)", () => {
    const { comptes } = donnees();
    const avecVoisin = pseudosAvecVoisin(comptes.map((c) => c.pseudo));
    assert.ok(avecVoisin >= 2, "aucune paire de pseudos à une lettre près");
    assert.ok(avecVoisin >= 0.01 * comptes.length, `${avecVoisin} pseudos ont un voisin`);
  });
});

describe("Générateur brique 1 : les recherches", () => {
  test("une recherche tous les 5 tours, triées par tour, aux tours 0, 5... 395", () => {
    const { recherches } = donnees();
    const { nombre, tousLesTours } = PETITE.recherches;
    // 400 tours, une tous les 5 : ceil(400 / 5) x 1 = 80 recherches.
    const attendues = Math.ceil(NOMBRE_TOURS / tousLesTours) * nombre;
    assert.equal(recherches.length, attendues);
    assert.equal(attendues, 80);
    for (let i = 0; i < recherches.length; i++) {
      const tour = recherches[i]?.tour as number;
      assert.ok(Number.isSafeInteger(tour) && tour >= 0 && tour < NOMBRE_TOURS, `tour ${tour}`);
      assert.equal(tour % tousLesTours, 0, `la recherche ${i} tombe au tour ${tour}`);
      if (i > 0) assert.ok(tour >= (recherches[i - 1]?.tour as number), "recherches non triées");
    }
    const parTour = new Map<number, number>();
    for (const { tour } of recherches) parTour.set(tour, (parTour.get(tour) ?? 0) + 1);
    for (let tour = 0; tour < NOMBRE_TOURS; tour += tousLesTours) {
      assert.equal(parTour.get(tour), nombre, `nombre de recherches au tour ${tour}`);
    }
  });

  test("parts exactes des natures : 56 avec faute, 16 exactes, 8 introuvables", () => {
    const compte = { faute: 0, exacte: 0, introuvable: 0 };
    for (const { nature } of donnees().recherches) compte[nature]++;
    assert.deepEqual(compte, { faute: 56, exacte: 16, introuvable: 8 });
  });

  test("une saisie exacte est le pseudo du compte visé, casse comprise", () => {
    const { comptes, recherches } = donnees();
    for (const r of recherches) {
      if (r.nature !== "exacte") continue;
      assert.ok(r.compteVise !== null, `saisie exacte « ${r.saisie} » sans compte visé`);
      const vise = comptes[r.compteVise];
      assert.ok(vise !== undefined, `compte visé ${r.compteVise} inexistant`);
      assert.equal(r.saisie, vise.pseudo);
    }
  });

  // Attention à la majuscule changée : « darkFire » pour « DarkFire » redevient
  // le pseudo visé une fois la casse ignorée (la brique normalise la casse). La
  // règle « une saisie avec faute n'est jamais un pseudo existant » se lit donc
  // ainsi : la saisie n'est le pseudo exact d'aucun compte, et, casse ignorée,
  // elle ne retombe que sur le compte visé, et seulement pour une majuscule.
  test("une saisie avec faute vise un compte, à une seule faute de son pseudo, et n'est aucun pseudo", () => {
    const { comptes, recherches } = donnees();
    const exacts = new Set<string>();
    const parMinuscules = new Map<string, number>();
    for (const { id, pseudo } of comptes) {
      exacts.add(pseudo);
      parMinuscules.set(minuscules(pseudo), id);
    }
    for (const r of recherches) {
      if (r.nature !== "faute") continue;
      assert.ok(r.compteVise !== null, `saisie avec faute « ${r.saisie} » sans compte visé`);
      const vise = comptes[r.compteVise];
      assert.ok(vise !== undefined, `compte visé ${r.compteVise} inexistant`);
      assert.notEqual(r.saisie, vise.pseudo);
      assert.equal(exacts.has(r.saisie), false, `« ${r.saisie} » est le pseudo d'un compte`);
      const sorte = sorteDeFaute(r.saisie, vise.pseudo);
      assert.ok(sorte !== null, `« ${r.saisie} » n'est pas à une faute de « ${vise.pseudo} »`);
      const confondu = parMinuscules.get(minuscules(r.saisie));
      if (sorte === "majuscule") assert.equal(confondu, vise.id);
      else assert.equal(confondu, undefined, `« ${r.saisie} » est le pseudo du compte ${confondu}`);
    }
  });

  // Les cinq sortes sont à parts égales : 56 / 5 = 11,2 saisies chacune en
  // moyenne. Tirées au hasard, l'écart type vaut racine(56 x 0,2 x 0,8) ≈ 3 ;
  // la fourchette de 4 à 20 laisse plus de deux écarts types de chaque côté.
  test("les cinq sortes de faute sont présentes, à parts à peu près égales", () => {
    const { comptes, recherches } = donnees();
    const compte: Record<SorteFaute, number> = {
      oubli: 0,
      ajout: 0,
      remplacement: 0,
      inversion: 0,
      majuscule: 0,
    };
    for (const r of recherches) {
      if (r.nature !== "faute" || r.compteVise === null) continue;
      const vise = comptes[r.compteVise];
      if (vise === undefined) continue;
      const sorte = sorteDeFaute(r.saisie, vise.pseudo);
      if (sorte !== null) compte[sorte]++;
    }
    for (const [sorte, n] of Object.entries(compte)) {
      assert.ok(n >= 4 && n <= 20, `${n} fautes de sorte « ${sorte} » sur 56`);
    }
  });

  test("une saisie introuvable n'a pas de compte visé et n'est aucun pseudo, casse ignorée", () => {
    const { comptes, recherches } = donnees();
    const tous = new Set<string>();
    for (const { pseudo } of comptes) tous.add(minuscules(pseudo));
    for (const r of recherches) {
      assert.ok(r.saisie.length >= 1, "saisie vide");
      if (r.nature !== "introuvable") continue;
      assert.equal(r.compteVise, null);
      assert.equal(tous.has(minuscules(r.saisie)), false, `« ${r.saisie} » existe`);
    }
  });

  // Cas limite du README : une saisie d'une seule lettre. Un pseudo a au moins
  // 3 caractères : elle est forcément introuvable.
  test("cas limite : une saisie d'une seule lettre, introuvable", () => {
    const courtes = donnees().recherches.filter((r) => r.saisie.length === 1);
    assert.ok(courtes.length >= 1, "aucune saisie d'une seule lettre");
    for (const r of courtes) {
      assert.match(r.saisie, /^[A-Za-z]$/);
      assert.equal(r.nature, "introuvable");
      assert.equal(r.compteVise, null);
    }
  });
});

describe("Générateur brique 1 : reproductibilité et format", () => {
  // Le second appel reçoit une copie des volumes : on vérifie au passage que le
  // module ne modifie pas ce qu'on lui passe (règle commune du contrat).
  test("même graine, même flux : données identiques, volumes reçus intacts", () => {
    const volumes = structuredClone(PETITE);
    const deuxieme = genererBrique1(creerAlea(GRAINE, "brique1"), volumes);
    assert.deepStrictEqual(deuxieme, donnees());
    assert.deepStrictEqual(volumes, PETITE);
  });

  test("une autre graine donne d'autres données", () => {
    const autre = genererBrique1(creerAlea(GRAINE + 1, "brique1"), PETITE);
    assert.notDeepStrictEqual(autre.comptes, donnees().comptes);
  });

  test("aucun nombre à virgule dans les données", () => {
    assert.deepEqual(nombresNonEntiers(donnees()), []);
  });
});

// Le contrat ne détaille pas les erreurs du générateur : on applique ses règles
// communes. Mauvais type (volumes absents) : TypeError ; bon type mais valeur
// interdite (négative, non entière) : RangeError ; le message commence par le
// nom de la pièce, « Générateur brique 1 : », comme l'erreur « à implémenter ».
describe("Générateur brique 1 : arguments mal formés", () => {
  const alea = () => creerAlea(GRAINE, "brique1");

  test("volumes absents : TypeError", () => {
    for (const volumes of [undefined, null, 42]) {
      assert.throws(() => genererBrique1(alea(), volumes as unknown as Volumes), {
        name: "TypeError",
        message: PREFIXE_ERREUR,
      });
    }
  });

  test("nombre de comptes négatif ou non entier : RangeError", () => {
    for (const comptes of [-1, 1.5, Number.NaN]) {
      assert.throws(() => genererBrique1(alea(), { ...PETITE, comptes }), {
        name: "RangeError",
        message: PREFIXE_ERREUR,
      });
    }
  });

  test("rythme des recherches négatif ou nul : RangeError", () => {
    for (const recherches of [
      { nombre: -1, tousLesTours: 5 },
      { nombre: 1, tousLesTours: 0 },
    ]) {
      assert.throws(() => genererBrique1(alea(), { ...PETITE, recherches }), {
        name: "RangeError",
        message: PREFIXE_ERREUR,
      });
    }
  });
});
