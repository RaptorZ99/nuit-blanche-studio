// Tests de la brique 1 : retrouver un joueur par son pseudo (issue #3).
//
// D'abord l'instance de référence de la fiche de cadrage (§4, brique 1) :
// 15 comptes et 6 saisies, avec les propositions attendues calculées à la main.
// Ensuite les cas limites de l'issue et les erreurs annoncées par le contrat
// (`ChercheurDePseudo` et `CreerChercheurDePseudo` dans src/contrat.ts).
//
// Comment lire les calculs
// ------------------------
// La distance est celle de Levenshtein, sur la saisie et le pseudo mis en
// minuscules : ajouter, retirer ou remplacer une lettre coûte 1. Deux lettres
// inversées coûtent donc 2 (deux remplacements), et une décoration oubliée
// coûte une opération par lettre de décoration.
//
// Pour chaque saisie, un tableau donne la distance aux 15 pseudos, déjà rangés
// dans l'ordre du contrat : distance croissante, puis pseudo en minuscules
// (ordre de <), puis identifiant. Les 10 premières lignes sont les propositions
// attendues. Trois colonnes portent le raisonnement :
//
// - « alignement » : la saisie au-dessus, le pseudo en dessous, écrits colonne
//   par colonne (ici sur une ligne, séparés par « / »). Une colonne où les deux
//   lettres sont égales coûte 0 ; deux lettres différentes, 1 (remplacer) ; un
//   « - » en haut, 1 (ajouter la lettre du pseudo) ; un « - » en bas, 1
//   (retirer la lettre de la saisie). Le total de l'alignement est la distance :
//   il prouve qu'on peut passer de la saisie au pseudo en d opérations.
// - « borne » : la plus grande longueur des deux mots, moins le nombre de
//   lettres communes qu'on peut lire dans le même ordre dans les deux mots.
//   Chaque lettre du mot le plus long est soit gardée telle quelle, soit
//   remplacée, ajoutée ou retirée ; on ne peut pas garder plus de lettres que
//   ce nombre de lettres communes, donc la distance ne descend jamais sous la
//   borne. Quand borne = d, la distance est prouvée à la main.
// - Quand la borne est plus petite que d, c'est la table de programmation
//   dynamique (Wagner-Fischer) qui dit qu'on ne peut pas faire mieux que
//   l'alignement. Pour les distances qui décident du résultat (le bon compte,
//   ceux qui passent devant lui), la preuve est écrite en toutes lettres.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerChercheurDePseudo } from "../src/brique1-recherche/index.ts";
import { distanceLevenshtein } from "../src/brique1-recherche/levenshtein.ts";
import {
  type Compte,
  LONGUEUR_MAX_SAISIE,
  MAX_PROPOSITIONS,
  type Proposition,
} from "../src/contrat.ts";

// =============================================================================
// L'instance de référence
// =============================================================================

// Les 15 comptes. Deux pseudos à une lettre près (Brumelame et Brumelamme), un
// pseudo décoré (xX_Kraken_Xx), des majuscules au milieu (MarteauNoir) et un
// pseudo tout en capitales (TOMBEFEU). Les douze autres sont choisis bien
// différents les uns des autres, et aucun ne contient la lettre q.
const COMPTES: readonly Compte[] = [
  { id: 0, pseudo: "Brumelame" },
  { id: 1, pseudo: "Brumelamme" },
  { id: 2, pseudo: "xX_Kraken_Xx" },
  { id: 3, pseudo: "Orvalis" },
  { id: 4, pseudo: "TOMBEFEU" },
  { id: 5, pseudo: "Sylvane" },
  { id: 6, pseudo: "Gribouille" },
  { id: 7, pseudo: "Pakoto" },
  { id: 8, pseudo: "Zephyr_42" },
  { id: 9, pseudo: "Ondine" },
  { id: 10, pseudo: "MarteauNoir" },
  { id: 11, pseudo: "Vipere" },
  { id: 12, pseudo: "Lunatik" },
  { id: 13, pseudo: "Corbeau" },
  { id: 14, pseudo: "Hirondelle" },
];

/**
 * Fabrique la proposition attendue pour un compte de l'instance de référence.
 * Elle évite de recopier l'identifiant à la main à chaque ligne : on donne le
 * pseudo tel qu'il est écrit dans le compte, et la distance calculée à la main.
 */
function attendu(pseudo: string, distance: number): Proposition {
  const compte = COMPTES.find((c) => c.pseudo === pseudo);
  if (compte === undefined) {
    throw new Error(`test mal écrit : ${pseudo} n'est pas dans l'instance de référence`);
  }
  return { id: compte.id, pseudo: compte.pseudo, distance };
}

describe("brique 1, instance de référence (15 comptes, 6 saisies)", () => {
  // Saisie 1, exacte : « Gribouille ».
  //
  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
  //      1  Gribouille       6   0      0  gribouille / gribouille
  //      2  Hirondelle      14   6      5  gribo-uille / -hirondelle
  //      3  Brumelame        0   8      6  gribouille / br-umelame
  //      4  Brumelamme       1   8      6  gribouille / brumelamme
  //      5  Ondine           9   8      7  gribouille / ----ondine
  //      6  Orvalis          3   8      8  gribouille / or---valis
  //      7  Vipere          11   8      8  gribouille / -vi---pere
  //      8  Corbeau         13   9      7  gribouille / ---corbeau
  //      9  Lunatik         12   9      8  gribouille / -lunati--k
  //     10  MarteauNoir     10   9      8  -gribouille / marteaunoir
  //     --------------------------------------------------------- fin des 10
  //     11  Pakoto           7   9      9  gribouille / -pako---to
  //     12  Sylvane          5   9      8  gribouille / ---sylvane
  //     13  TOMBEFEU         4   9      8  gribouille / tomb--efeu
  //     14  Zephyr_42        8  10      9  gribouille / -zephyr_42
  //     15  xX_Kraken_Xx     2  12     10  --gribouille / xx_kraken_xx
  //
  // Le bon compte est à 0 (aucune opération) et il est le seul : tous les
  // autres pseudos diffèrent. Six comptes sont à 9 : l'ordre alphabétique des
  // minuscules garde corbeau, lunatik et marteaunoir, et laisse pakoto,
  // sylvane et tombefeu hors des 10.
  test("saisie exacte : Gribouille", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("Gribouille"), [
      attendu("Gribouille", 0),
      attendu("Hirondelle", 6),
      attendu("Brumelame", 8),
      attendu("Brumelamme", 8),
      attendu("Ondine", 8),
      attendu("Orvalis", 8),
      attendu("Vipere", 8),
      attendu("Corbeau", 9),
      attendu("Lunatik", 9),
      attendu("MarteauNoir", 9),
    ]);
  });

  // Saisie 2, une lettre oubliée : « Brumlame » (l'exemple du cahier des
  // charges, le e de Brumelame manque).
  //
  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
  //      1  Brumelame        0   1      1  brum-lame / brumelame
  //      2  Brumelamme       1   2      2  brum-la-me / brumelamme
  //      3  Orvalis          3   6      6  brumlame / orval-is
  //      4  Sylvane          5   6      5  brumlame / -sylvane
  //      5  Corbeau         13   7      6  brumlame / corbea-u
  //      6  Gribouille       6   7      6  ---brumlame / gribouil-le
  //      7  Lunatik         12   7      6  brumlame / -lunatik
  //      8  Ondine           9   7      7  brumlame / --ondine
  //      9  TOMBEFEU         4   7      6  brumlame- / -tombefeu
  //     10  Vipere          11   7      6  brumlame / --vipere
  //     --------------------------------------------------------- fin des 10
  //     11  Hirondelle      14   8      7  -br-umlame / hirondelle
  //     12  Pakoto           7   8      7  brumlame / --pakoto
  //     13  Zephyr_42        8   9      8  -brumlame / zephyr_42
  //     14  MarteauNoir     10  10      8  -br--umlame / marteaunoir
  //     15  xX_Kraken_Xx     2  10      9  brumlame---- / xx_kraken_xx
  //
  // brumlame -> brumelame : ajouter « e » après « brum ». 1 opération, et pas
  // 0 puisque les mots diffèrent : distance 1.
  // brumlame -> brumelamme : ajouter « e » après « brum », puis un second
  // « m » après « brumelam ». 2 opérations ; les longueurs diffèrent de 2
  // (8 et 10), donc il en faut au moins 2 : distance 2.
  // Le bon compte est en tête, son voisin à une lettre près juste derrière.
  test("une lettre oubliée : Brumlame", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("Brumlame"), [
      attendu("Brumelame", 1),
      attendu("Brumelamme", 2),
      attendu("Orvalis", 6),
      attendu("Sylvane", 6),
      attendu("Corbeau", 7),
      attendu("Gribouille", 7),
      attendu("Lunatik", 7),
      attendu("Ondine", 7),
      attendu("TOMBEFEU", 7),
      attendu("Vipere", 7),
    ]);
  });

  // Saisie 3, deux lettres inversées : « Zehpyr_42 » (le p et le h de
  // Zephyr_42 ont changé de place).
  //
  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
  //      1  Zephyr_42        8   2      1  zehpyr_42 / zephyr_42
  //      2  Vipere          11   7      7  zehpyr_42 / -viper--e
  //      3  Pakoto           7   8      8  zehpyr_42 / ---pakoto
  //      4  Brumelame        0   9      8  zehpyr_42 / brumelame
  //      5  Corbeau         13   9      8  zehpyr_42 / --corbeau
  //      6  Lunatik         12   9      9  zehpyr_42 / --lunatik
  //      7  Ondine           9   9      8  zehpyr_42 / ---ondine
  //      8  Orvalis          3   9      8  zehpyr_42 / --orvalis
  //      9  Sylvane          5   9      8  zehpyr_42 / --sylvane
  //     10  TOMBEFEU         4   9      8  zehpyr_42 / -tombefeu
  //     --------------------------------------------------------- fin des 10
  //     11  Brumelamme       1  10      9  -zehpyr_42 / brumelamme
  //     12  Gribouille       6  10      9  -zehpyr_42 / gribouille
  //     13  Hirondelle      14  10      8  -zehpyr_42 / hirondelle
  //     14  MarteauNoir     10  11      9  --zehpyr_42 / marteaunoir
  //     15  xX_Kraken_Xx     2  11     10  ---zehpyr_42 / xx_kraken_xx
  //
  // zehpyr_42 -> zephyr_42 : remplacer le h (3e lettre) par p, puis le p
  // (4e lettre) par h. 2 opérations. Pourquoi pas 1 : les deux mots ont la
  // même longueur (9), donc une seule opération serait un seul remplacement
  // (un ajout ou un retrait changerait la longueur) ; or ils diffèrent à deux
  // places. Distance 2 : Levenshtein pure, l'inversion n'est pas une opération.
  test("deux lettres inversées : Zehpyr_42", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("Zehpyr_42"), [
      attendu("Zephyr_42", 2),
      attendu("Vipere", 7),
      attendu("Pakoto", 8),
      attendu("Brumelame", 9),
      attendu("Corbeau", 9),
      attendu("Lunatik", 9),
      attendu("Ondine", 9),
      attendu("Orvalis", 9),
      attendu("Sylvane", 9),
      attendu("TOMBEFEU", 9),
    ]);
  });

  // Saisie 4, une majuscule différente : « tombefeu » pour TOMBEFEU.
  //
  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
  //      1  TOMBEFEU         4   0      0  tombefeu / tombefeu
  //      2  Corbeau         13   4      4  tombefeu / corbe-au
  //      3  Ondine           9   6      6  tombefeu / -ondine-
  //      4  Vipere          11   6      6  tombefeu / -vipere-
  //      5  Orvalis          3   7      7  tombefeu / -orvalis
  //      6  Sylvane          5   7      7  tombefeu / sylvane-
  //      7  Brumelame        0   8      6  -tombefeu / brumelame
  //      8  Hirondelle      14   8      7  --tombefeu / hirondelle
  //      9  Lunatik         12   8      7  tombefeu / -lunatik
  //     10  Pakoto           7   8      6  tombefeu / --pakoto
  //     --------------------------------------------------------- fin des 10
  //     11  Brumelamme       1   9      7  -tom-befeu / brumelamme
  //     12  Gribouille       6   9      8  tomb--efeu / gribouille
  //     13  Zephyr_42        8   9      8  -tombefeu / zephyr_42
  //     14  MarteauNoir     10  10      8  ---tombefeu / marteaunoir
  //     15  xX_Kraken_Xx     2  11     11  ---tombe-feu / xx_kraken_xx
  //
  // Une fois les deux côtés en minuscules, « tombefeu » et « tombefeu » sont
  // identiques : distance 0. La proposition rend le pseudo avec sa casse
  // d'origine (TOMBEFEU), pas la saisie.
  // tombefeu -> corbeau : t->c, o=o, m->r, b=b, e=e, retirer f, e->a, u=u :
  // 4 opérations ; lettres communes dans l'ordre « o b e u » (4) sur 8 lettres,
  // borne 8 - 4 = 4 : distance 4.
  test("une majuscule différente : tombefeu", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("tombefeu"), [
      attendu("TOMBEFEU", 0),
      attendu("Corbeau", 4),
      attendu("Ondine", 6),
      attendu("Vipere", 6),
      attendu("Orvalis", 7),
      attendu("Sylvane", 7),
      attendu("Brumelame", 8),
      attendu("Hirondelle", 8),
      attendu("Lunatik", 8),
      attendu("Pakoto", 8),
    ]);
  });

  // Saisie 5, une décoration oubliée : « Kraken » pour xX_Kraken_Xx.
  //
  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
  //      1  Orvalis          3   5      5  kr-aken / orvalis
  //      2  Pakoto           7   5      4  krak-en / -pakoto
  //      3  Corbeau         13   6      5  -kraken / corbeau
  //      4  Lunatik         12   6      5  -kraken / lunatik
  //      5  Ondine           9   6      5  kraken / ondine
  //      6  Sylvane          5   6      5  --kraken / sylvane-
  //      7  Vipere          11   6      4  kraken / vipere
  //      8  xX_Kraken_Xx     2   6      6  ---kraken--- / xx_kraken_xx
  //      9  Brumelame        0   7      6  krake---n / brumelame
  //     10  TOMBEFEU         4   7      7  --kraken / tombefeu
  //     --------------------------------------------------------- fin des 10
  //     11  Brumelamme       1   8      7  kr----aken / brumelamme
  //     12  Hirondelle      14   8      8  -kr-ake--n / hirondelle
  //     13  Gribouille       6   9      8  kr----aken / gribouille
  //     14  MarteauNoir     10   9      8  -kr--a--ken / marteaunoir
  //     15  Zephyr_42        8   9      8  ---kraken / zephyr_42
  //
  // kraken -> xx_kraken_xx : ajouter « x », « x », « _ » devant, puis « _ »,
  // « x », « x » derrière. 6 opérations ; les longueurs diffèrent de 6 (6 et
  // 12), donc il en faut au moins 6 : distance 6.
  // Ceux qui passent devant :
  // - kraken -> orvalis : k->o, r=r, ajouter v, a=a, k->l, e->i, n->s : 5.
  //   Lettres communes dans l'ordre « r a » (2) sur 7 : borne 5. Distance 5.
  // - kraken -> pakoto : retirer k, r->p, a=a, k=k, ajouter o, e->t, n->o : 5.
  //   Pourquoi pas 4 : les deux mots ont 6 lettres, il faut donc autant
  //   d'ajouts que de retraits. Sans ajout ni retrait, on compare place par
  //   place k/p r/a a/k k/o e/t n/o : 6 remplacements. Avec un ajout et un
  //   retrait (coût 2), il reste 5 paires de lettres, dont au plus 2 égales
  //   (« a k » sont les seules lettres communes dans l'ordre), soit au moins 3
  //   remplacements : 5. Avec deux ajouts et deux retraits (coût 4), il reste
  //   4 paires dont au plus 2 égales : au moins 6. Distance 5.
  // - Corbeau, Lunatik, Ondine, Sylvane et Vipere sont aussi à 6 : à distance
  //   égale, l'ordre des minuscules les place devant « xx_kraken_xx » (le x
  //   vient après c, l, o, s et v).
  //
  // Le bon compte n'arrive qu'en 8e position : la distance de Levenshtein
  // compte chaque lettre de décoration comme une faute, si bien que des pseudos
  // sans rapport mais de la même longueur que la saisie passent devant. C'est
  // une limite de l'approche exacte, que l'équipe veut voir : le test ne la
  // cache pas.
  test("une décoration oubliée : Kraken (le bon compte n'arrive que 8e)", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("Kraken"), [
      attendu("Orvalis", 5),
      attendu("Pakoto", 5),
      attendu("Corbeau", 6),
      attendu("Lunatik", 6),
      attendu("Ondine", 6),
      attendu("Sylvane", 6),
      attendu("Vipere", 6),
      attendu("xX_Kraken_Xx", 6),
      attendu("Brumelame", 7),
      attendu("TOMBEFEU", 7),
    ]);
  });

  // Saisie 6, introuvable : « Qqq ».
  //
  //   rang  pseudo          id   d  borne  alignement (saisie / pseudo)
  //      1  Ondine           9   6      6  ---qqq / ondine
  //      2  Pakoto           7   6      6  ---qqq / pakoto
  //      3  Vipere          11   6      6  ---qqq / vipere
  //      4  Corbeau         13   7      7  ----qqq / corbeau
  //      5  Lunatik         12   7      7  ----qqq / lunatik
  //      6  Orvalis          3   7      7  ----qqq / orvalis
  //      7  Sylvane          5   7      7  ----qqq / sylvane
  //      8  TOMBEFEU         4   8      8  -----qqq / tombefeu
  //      9  Brumelame        0   9      9  ------qqq / brumelame
  //     10  Zephyr_42        8   9      9  ------qqq / zephyr_42
  //     --------------------------------------------------------- fin des 10
  //     11  Brumelamme       1  10     10  -------qqq / brumelamme
  //     12  Gribouille       6  10     10  -------qqq / gribouille
  //     13  Hirondelle      14  10     10  -------qqq / hirondelle
  //     14  MarteauNoir     10  11     11  --------qqq / marteaunoir
  //     15  xX_Kraken_Xx     2  12     12  ---------qqq / xx_kraken_xx
  //
  // Aucun pseudo ne contient de q, et tous ont au moins 3 lettres : on
  // remplace les 3 q par 3 lettres du pseudo et on ajoute les autres, soit
  // autant d'opérations que de lettres dans le pseudo. Aucune lettre commune,
  // donc la borne vaut aussi la longueur du pseudo : distance = longueur.
  // Pas de seuil : la saisie introuvable reçoit quand même les 10 plus proches,
  // c'est-à-dire ici les 10 pseudos les plus courts.
  test("saisie introuvable : Qqq reçoit quand même les 10 plus proches", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("Qqq"), [
      attendu("Ondine", 6),
      attendu("Pakoto", 6),
      attendu("Vipere", 6),
      attendu("Corbeau", 7),
      attendu("Lunatik", 7),
      attendu("Orvalis", 7),
      attendu("Sylvane", 7),
      attendu("TOMBEFEU", 8),
      attendu("Brumelame", 9),
      attendu("Zephyr_42", 9),
    ]);
  });

  test("le même chercheur sert pour plusieurs saisies et rend toujours la même réponse", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    const premiere = chercheur.chercher("Brumlame");
    chercheur.chercher("Kraken");
    assert.deepEqual(chercheur.chercher("Brumlame"), premiere);
  });

  test("la brique ne modifie pas la liste des comptes qu'on lui passe", () => {
    const copie = COMPTES.map((c) => ({ ...c }));
    const chercheur = creerChercheurDePseudo(copie);
    chercheur.chercher("Brumlame");
    assert.deepEqual(copie, COMPTES);
  });
});

// =============================================================================
// Les cas limites
// =============================================================================

describe("brique 1, cas limites", () => {
  // Saisie d'une seule lettre : « b ». Pour un pseudo de L lettres, on garde
  // le b s'il en contient un et on ajoute les L - 1 autres lettres (distance
  // L - 1) ; sinon on remplace le b par une lettre et on ajoute les L - 1
  // autres (distance L). Pseudos avec un b : Brumelame (9 -> 8), Brumelamme
  // (10 -> 9), TOMBEFEU (8 -> 7), Gribouille (10 -> 9), Corbeau (7 -> 6).
  //
  //   rang  pseudo          id   d
  //      1  Corbeau         13   6   7 lettres, un b
  //      2  Ondine           9   6   6 lettres, pas de b
  //      3  Pakoto           7   6   6 lettres, pas de b
  //      4  Vipere          11   6   6 lettres, pas de b
  //      5  Lunatik         12   7   7 lettres, pas de b
  //      6  Orvalis          3   7   7 lettres, pas de b
  //      7  Sylvane          5   7   7 lettres, pas de b
  //      8  TOMBEFEU         4   7   8 lettres, un b
  //      9  Brumelame        0   8   9 lettres, un b
  //     10  Brumelamme       1   9   10 lettres, un b
  //     ------------------------------------------- fin des 10
  //     11  Gribouille       6   9   10 lettres, un b (après brumelamme)
  //     12  Zephyr_42        8   9   9 lettres, pas de b
  //     13  Hirondelle      14  10   10 lettres, pas de b
  //     14  MarteauNoir     10  11   11 lettres, pas de b
  //     15  xX_Kraken_Xx     2  12   12 lettres, pas de b
  test("une saisie d'une seule lettre : b", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("b"), [
      attendu("Corbeau", 6),
      attendu("Ondine", 6),
      attendu("Pakoto", 6),
      attendu("Vipere", 6),
      attendu("Lunatik", 7),
      attendu("Orvalis", 7),
      attendu("Sylvane", 7),
      attendu("TOMBEFEU", 7),
      attendu("Brumelame", 8),
      attendu("Brumelamme", 9),
    ]);
  });

  test(`plus de ${MAX_PROPOSITIONS} comptes : exactement ${MAX_PROPOSITIONS} propositions`, () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.equal(chercheur.chercher("Ondine").length, MAX_PROPOSITIONS);
  });

  // Moins de 10 comptes : les 3 sont proposés, dans l'ordre du contrat. Aucun
  // des trois pseudos ne contient de z : comme pour « Qqq », on remplace les
  // 3 z et on ajoute les autres lettres, la distance est la longueur du pseudo.
  //   Ondine 6, Pakoto 6 (ondine < pakoto), puis Brumelame 9.
  test("moins de 10 comptes : tous sont proposés", () => {
    const comptes: Compte[] = [
      { id: 0, pseudo: "Brumelame" },
      { id: 1, pseudo: "Pakoto" },
      { id: 2, pseudo: "Ondine" },
    ];
    const chercheur = creerChercheurDePseudo(comptes);
    assert.deepEqual(chercheur.chercher("zzz"), [
      { id: 2, pseudo: "Ondine", distance: 6 },
      { id: 1, pseudo: "Pakoto", distance: 6 },
      { id: 0, pseudo: "Brumelame", distance: 9 },
    ]);
  });

  test("aucun compte : aucune proposition, sans erreur", () => {
    const chercheur = creerChercheurDePseudo([]);
    assert.deepEqual(chercheur.chercher("Brumlame"), []);
  });

  // Distances égales : « Zeta », « beta » et « alfa » ont 4 lettres et aucun
  // q, ils sont donc tous à 4 de « qqqq » (4 remplacements). Comparés tels
  // quels, « Zeta » viendrait en premier (Z, code 90, passe avant a, code 97) ;
  // le contrat compare les pseudos en minuscules : alfa < beta < zeta. Les
  // identifiants sont dans l'ordre inverse, pour qu'ils ne départagent pas à
  // la place du pseudo.
  test("distances égales : le pseudo en minuscules départage, pas la casse d'origine", () => {
    const comptes: Compte[] = [
      { id: 0, pseudo: "Zeta" },
      { id: 1, pseudo: "beta" },
      { id: 2, pseudo: "alfa" },
    ];
    const chercheur = creerChercheurDePseudo(comptes);
    assert.deepEqual(chercheur.chercher("qqqq"), [
      { id: 2, pseudo: "alfa", distance: 4 },
      { id: 1, pseudo: "beta", distance: 4 },
      { id: 0, pseudo: "Zeta", distance: 4 },
    ]);
  });

  // Le contrat dit que l'unicité des pseudos n'est pas vérifiée par la brique
  // et que, si deux pseudos se confondaient en minuscules, l'identifiant
  // départagerait. « Abc » et « aBC » sont à 0 de « abc » ; l'identifiant 3
  // passe avant l'identifiant 7, quel que soit l'ordre dans la liste.
  test("distances et pseudos égaux en minuscules : l'identifiant croissant départage", () => {
    const comptes: Compte[] = [
      { id: 7, pseudo: "Abc" },
      { id: 3, pseudo: "aBC" },
    ];
    const chercheur = creerChercheurDePseudo(comptes);
    assert.deepEqual(chercheur.chercher("abc"), [
      { id: 3, pseudo: "aBC", distance: 0 },
      { id: 7, pseudo: "Abc", distance: 0 },
    ]);
  });

  test("saisie vide : aucune proposition", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher(""), []);
  });

  // Le contrat ne retire que la casse : un espace compte comme une lettre.
  // « Ondine » suivi d'un espace -> ondine : retirer l'espace, distance 1.
  test("un espace dans la saisie compte comme un caractère", () => {
    const chercheur = creerChercheurDePseudo([{ id: 9, pseudo: "Ondine" }]);
    assert.deepEqual(chercheur.chercher("Ondine "), [{ id: 9, pseudo: "Ondine", distance: 1 }]);
  });

  // 32 caractères est la limite permise : « q » répété 32 fois, aucun q dans
  // Ondine, donc 6 remplacements et 26 retraits : distance 32.
  test(`saisie de ${LONGUEUR_MAX_SAISIE} caractères : acceptée`, () => {
    const chercheur = creerChercheurDePseudo([{ id: 9, pseudo: "Ondine" }]);
    assert.deepEqual(chercheur.chercher("q".repeat(LONGUEUR_MAX_SAISIE)), [
      { id: 9, pseudo: "Ondine", distance: 32 },
    ]);
  });

  test(`saisie de ${LONGUEUR_MAX_SAISIE + 1} caractères : RangeError`, () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.throws(() => chercheur.chercher("q".repeat(LONGUEUR_MAX_SAISIE + 1)), {
      name: "RangeError",
      message: "Brique 1 : la saisie dépasse 32 caractères",
    });
  });

  test("saisie qui n'est pas une chaîne : TypeError", () => {
    const chercheur = creerChercheurDePseudo(COMPTES);
    for (const saisie of [42, null, undefined, ["Ondine"], { pseudo: "Ondine" }]) {
      assert.throws(() => chercheur.chercher(saisie as unknown as string), {
        name: "TypeError",
        message: "Brique 1 : la saisie doit être une chaîne",
      });
    }
  });
});

// =============================================================================
// Les comptes mal formés (à la construction)
// =============================================================================

describe("brique 1, comptes mal formés", () => {
  test("comptes qui ne sont pas un tableau : TypeError", () => {
    for (const comptes of [null, undefined, "Brumelame", 15, { 0: { id: 0, pseudo: "Ondine" } }]) {
      assert.throws(() => creerChercheurDePseudo(comptes as unknown as Compte[]), {
        name: "TypeError",
        message: "Brique 1 : les comptes doivent être un tableau",
      });
    }
  });

  // Le premier compte est toujours valide : le message doit nommer l'indice 1,
  // celui du compte fautif.
  const valide: Compte = { id: 0, pseudo: "Ondine" };
  const debut = /^Brique 1 : le compte d'indice 1/;

  test("un compte qui n'est pas un objet : TypeError qui nomme son indice", () => {
    for (const compte of [null, undefined, 5, "Ondine"]) {
      assert.throws(() => creerChercheurDePseudo([valide, compte as unknown as Compte]), {
        name: "TypeError",
        message: debut,
      });
    }
  });

  test("un identifiant qui n'est pas un nombre : TypeError", () => {
    for (const id of ["1", null, undefined]) {
      const compte = { id, pseudo: "Pakoto" } as unknown as Compte;
      assert.throws(() => creerChercheurDePseudo([valide, compte]), {
        name: "TypeError",
        message: debut,
      });
    }
  });

  test("un pseudo qui n'est pas une chaîne : TypeError", () => {
    for (const pseudo of [42, null, undefined]) {
      const compte = { id: 1, pseudo } as unknown as Compte;
      assert.throws(() => creerChercheurDePseudo([valide, compte]), {
        name: "TypeError",
        message: debut,
      });
    }
  });

  test("un identifiant qui n'est pas un entier d'au moins 0 : RangeError", () => {
    for (const id of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53]) {
      assert.throws(() => creerChercheurDePseudo([valide, { id, pseudo: "Pakoto" }]), {
        name: "RangeError",
        message: debut,
      });
    }
  });

  test("un pseudo qui n'a pas la forme permise : RangeError", () => {
    // Trop court, trop long (17), espace, accent, tiret, vide.
    for (const pseudo of ["ab", "a".repeat(17), "Brume lame", "Vipère", "Zephyr-42", ""]) {
      assert.throws(() => creerChercheurDePseudo([valide, { id: 1, pseudo }]), {
        name: "RangeError",
        message: debut,
      });
    }
  });

  test("les pseudos de 3 et de 16 caractères sont permis", () => {
    const chercheur = creerChercheurDePseudo([
      { id: 0, pseudo: "Abc" },
      { id: 1, pseudo: "A".repeat(16) },
    ]);
    assert.equal(chercheur.chercher("abc").length, 2);
  });

  test("la première faute trouvée donne l'erreur", () => {
    // L'indice 1 a un id négatif (RangeError), l'indice 2 n'est pas un objet
    // (TypeError) : c'est l'indice 1 qui doit être signalé.
    const comptes = [valide, { id: -1, pseudo: "Pakoto" }, null] as unknown as Compte[];
    assert.throws(() => creerChercheurDePseudo(comptes), { name: "RangeError", message: debut });
  });
});

// =============================================================================
// La distance sur des mots longs, et les champs lus une seule fois (issue #24)
// =============================================================================

describe("brique 1, distanceLevenshtein sur des mots de n'importe quelle longueur", () => {
  /**
   * Vérifie que la distance de `a` à `b` vaut `attendue`, que c'est bien un
   * entier (jamais undefined), et qu'elle est la même dans les deux sens : on
   * passe de `a` à `b` en défaisant à l'envers les opérations qui mènent de
   * `b` à `a` (un ajout devient un retrait, un remplacement reste un
   * remplacement), donc la distance est symétrique.
   */
  function verifierDistance(a: string, b: string, attendue: number): void {
    const aller = distanceLevenshtein(a, b);
    const retour = distanceLevenshtein(b, a);
    assert.ok(Number.isInteger(aller), `distance de ${a.length} à ${b.length} lettres : ${aller}`);
    assert.ok(
      Number.isInteger(retour),
      `distance de ${b.length} à ${a.length} lettres : ${retour}`,
    );
    assert.equal(aller, attendue);
    assert.equal(retour, attendue);
  }

  // « a » contre 40 « x » : on remplace le a par un x, puis on ajoute les 39
  // autres x : 40 opérations. Les longueurs diffèrent de 39 et le a n'est pas
  // un x, donc on ne peut pas faire mieux : distance 40. C'est l'exemple de
  // l'issue : le second mot dépasse 32 caractères.
  test("« a » contre 40 « x » vaut 40, dans un sens comme dans l'autre", () => {
    assert.equal(distanceLevenshtein("a", "x".repeat(40)), 40);
    assert.equal(distanceLevenshtein("x".repeat(40), "a"), 40);
  });

  // 49 « a » puis un « b », contre 50 « a » : même longueur, une seule place
  // différente (la dernière) : un remplacement, b -> a. Distance 1.
  test("deux mots de 50 caractères qui diffèrent d'une lettre valent 1", () => {
    verifierDistance(`${"a".repeat(49)}b`, "a".repeat(50), 1);
  });

  // Le mot vide contre 100 « z » : 100 ajouts, et il en faut au moins 100
  // puisque les longueurs diffèrent de 100. Distance 100.
  test("le mot vide contre un mot de 100 caractères vaut 100", () => {
    verifierDistance("", "z".repeat(100), 100);
  });

  // Trois couples de longueurs très différentes, calculés à la main :
  // - « brumelame » (9) contre « brumelame » suivi de 31 tirets bas (40) :
  //   on garde les 9 lettres et on ajoute les 31 tirets bas ; les longueurs
  //   diffèrent de 31 : distance 31.
  // - « abc » (3) contre « abc » répété 20 fois (60) : on garde le premier
  //   « abc » et on ajoute les 57 autres lettres ; les longueurs diffèrent de
  //   57 : distance 57.
  // - « xyz » (3) contre 64 « a » : aucune lettre commune, on remplace x, y, z
  //   par trois a et on ajoute les 61 autres ; chacune des 64 lettres du long
  //   mot coûte une opération (aucune ne peut être gardée) : distance 64.
  test("la distance est la même dans les deux sens, même entre un mot court et un mot long", () => {
    verifierDistance("brumelame", `brumelame${"_".repeat(31)}`, 31);
    verifierDistance("abc", "abc".repeat(20), 57);
    verifierDistance("xyz", "a".repeat(64), 64);
  });

  // Les rangées de travail sont partagées entre deux appels : un calcul sur un
  // mot de 100 caractères ne doit rien laisser qui fausse le suivant. On refait
  // juste après deux distances de l'instance de référence : zehpyr_42 ->
  // zephyr_42 vaut 2 (deux remplacements), kraken -> xx_kraken_xx vaut 6 (six
  // ajouts) ; et la recherche « Brumlame » rend toujours Brumelame à 1.
  test("après un mot de 100 caractères, un mot court donne encore le bon résultat", () => {
    distanceLevenshtein("a", "x".repeat(100));
    distanceLevenshtein("x".repeat(100), "a");
    assert.equal(distanceLevenshtein("zehpyr_42", "zephyr_42"), 2);
    assert.equal(distanceLevenshtein("kraken", "xx_kraken_xx"), 6);
    const chercheur = creerChercheurDePseudo(COMPTES);
    assert.deepEqual(chercheur.chercher("Brumlame")[0], attendu("Brumelame", 1));
  });
});

describe("brique 1, chaque champ d'un compte est lu une seule fois", () => {
  // Un compte dont le pseudo est un accesseur : il rend « Ondine » à la
  // première lecture, puis 42. La brique doit lire le champ une fois, vérifier
  // cette valeur et la garder : la fabrique ne plante pas (surtout pas avec une
  // erreur sans le préfixe « Brique 1 : ») et le chercheur retrouve Ondine.
  test("un pseudo qui change entre deux lectures : la valeur vérifiée est gardée", () => {
    let lectures = 0;
    const compte = {
      id: 9,
      get pseudo(): unknown {
        lectures++;
        return lectures === 1 ? "Ondine" : 42;
      },
    } as unknown as Compte;
    const chercheur = creerChercheurDePseudo([compte]);
    assert.deepEqual(chercheur.chercher("Ondine"), [{ id: 9, pseudo: "Ondine", distance: 0 }]);
  });

  // Même chose pour l'identifiant : 9 à la première lecture, puis -1. La
  // proposition doit porter l'identifiant vérifié, 9.
  test("un identifiant qui change entre deux lectures : la valeur vérifiée est gardée", () => {
    let lectures = 0;
    const compte = {
      get id(): unknown {
        lectures++;
        return lectures === 1 ? 9 : -1;
      },
      pseudo: "Ondine",
    } as unknown as Compte;
    const chercheur = creerChercheurDePseudo([compte]);
    assert.deepEqual(chercheur.chercher("Ondine"), [{ id: 9, pseudo: "Ondine", distance: 0 }]);
  });
});
