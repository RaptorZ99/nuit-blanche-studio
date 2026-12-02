// Tests du générateur de la brique 3 : la carte et les demandes de chemin (issue #8).
//
// Ce qu'on protège : des données qui ressemblent à ce que le cadrage décrit
// (README, « Les données » et « Les cas limites »), et qui sont les mêmes à
// chaque lancement. Une carte trop facile fausse toutes les mesures de la
// brique 3 : c'est l'erreur déjà notée dans JOURNAL_IA.md (une première carte
// de prototype à 1 à 4 % de cases infranchissables, puis 22 % dans le
// prototype du 29 novembre, au lieu d'environ un tiers).
//
// Le générateur est appelé une seule fois avec creerAlea(2026, "brique3") et
// les volumes de la petite échelle ; chaque test relit ce même résultat. Les
// vérifications n'utilisent aucun algorithme de plus court chemin : seulement
// des comptages, un remplissage de proche en proche (pour savoir quelles cases
// se touchent) et des trajets écrits à la main.

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import { genererBrique3 } from "../bench/generateur/brique3.ts";
import {
  type Alea,
  type Carte,
  COUT_ENTREE,
  type DonneesBrique3,
  LETTRE_TERRAIN,
  type LettreTerrain,
  NOMBRE_TOURS,
  VOLUMES,
  type Volumes,
} from "../src/contrat.ts";

/** La graine du projet (CLAUDE.md). */
const GRAINE = 2026;

/** Les volumes de la petite échelle : 128 x 128 cases, 20 demandes par tour. */
const PETITE = VOLUMES.petite as Volumes;

/** Copie des volumes prise avant tout appel, pour vérifier qu'ils ne sont pas modifiés. */
const PETITE_AVANT = structuredClone(PETITE);

/** Distance de Manhattan maximale, exclue : « le joueur est à moins de 30 cases ». */
const DISTANCE_MAX_EXCLUE = 30;

let resultat: DonneesBrique3 | undefined;

/**
 * Rend les données de la graine 2026, en n'appelant le générateur qu'une fois.
 *
 * Pourquoi un appel paresseux plutôt qu'un appel en tête de fichier : tant que
 * le module est vide, chaque test échoue alors sur « à implémenter », un par un,
 * au lieu d'un seul plantage au chargement du fichier.
 */
function donnees(): DonneesBrique3 {
  if (resultat === undefined) resultat = genererBrique3(creerAlea(GRAINE, "brique3"), PETITE);
  return resultat;
}

/** Le terrain de la case (x, y) ; on suppose la case dans la carte. */
function terrain(carte: Carte, x: number, y: number): LettreTerrain {
  return (carte.lignes[y] as string)[x] as LettreTerrain;
}

/** Le terrain de la case d'indice donné (indice = y * largeur + x, contrat). */
function terrainDeCase(carte: Carte, indice: number): LettreTerrain {
  return terrain(carte, indice % carte.largeur, Math.floor(indice / carte.largeur));
}

/** Vrai si le terrain se traverse (coût non nul dans COUT_ENTREE). */
function franchissable(lettre: LettreTerrain): boolean {
  return COUT_ENTREE[lettre] !== null;
}

/** Les indices des voisines d'une case (haut, bas, gauche, droite), sans sortir de la carte. */
function voisines(carte: Carte, indice: number): number[] {
  const x = indice % carte.largeur;
  const y = Math.floor(indice / carte.largeur);
  const liste: number[] = [];
  if (y > 0) liste.push(indice - carte.largeur);
  if (y < carte.hauteur - 1) liste.push(indice + carte.largeur);
  if (x > 0) liste.push(indice - 1);
  if (x < carte.largeur - 1) liste.push(indice + 1);
  return liste;
}

/** Distance de Manhattan entre deux cases : |dx| + |dy|, le nombre minimal de pas. */
function manhattan(carte: Carte, a: number, b: number): number {
  const dx = Math.abs((a % carte.largeur) - (b % carte.largeur));
  const dy = Math.abs(Math.floor(a / carte.largeur) - Math.floor(b / carte.largeur));
  return dx + dy;
}

/**
 * Les groupes de cases franchissables qui se touchent, par remplissage de
 * proche en proche (une pile, comme le pot de peinture d'un logiciel de dessin).
 *
 * Ce n'est pas un plus court chemin : on ne regarde aucun coût, seulement
 * « on peut passer d'une case à sa voisine ». Comme toute case franchissable
 * se traverse dans les deux sens, deux cases du même groupe se rejoignent, deux
 * cases de groupes différents jamais.
 *
 * @returns pour chaque case, le numéro de son groupe, ou -1 si elle est infranchissable
 * Complexité : O(largeur x hauteur), chaque case entre une fois dans la pile.
 */
function groupes(carte: Carte): Int32Array {
  const total = carte.largeur * carte.hauteur;
  const groupe = new Int32Array(total).fill(-1);
  let numero = 0;
  for (let depart = 0; depart < total; depart++) {
    if (groupe[depart] !== -1 || !franchissable(terrainDeCase(carte, depart))) continue;
    const pile = [depart];
    groupe[depart] = numero;
    while (pile.length > 0) {
      const c = pile.pop() as number;
      for (const v of voisines(carte, c)) {
        if (groupe[v] === -1 && franchissable(terrainDeCase(carte, v))) {
          groupe[v] = numero;
          pile.push(v);
        }
      }
    }
    numero++;
  }
  return groupe;
}

/**
 * Les groupes qui sont des îles : aucune case au bord de la carte, et toute
 * case voisine qui n'est pas du groupe est de l'eau (« entièrement entouré d'eau »).
 *
 * Pourquoi exclure le bord : au-delà du bord il n'y a rien, pas de l'eau ; un
 * groupe collé au bord n'est pas une île au sens du README.
 *
 * @returns l'ensemble des numéros de groupe qui sont des îles
 * Complexité : O(largeur x hauteur).
 */
function iles(carte: Carte, groupe: Int32Array): Set<number> {
  const pasIle = new Set<number>();
  const vus = new Set<number>();
  for (let c = 0; c < groupe.length; c++) {
    const g = groupe[c] as number;
    if (g === -1) continue;
    vus.add(g);
    const x = c % carte.largeur;
    const y = Math.floor(c / carte.largeur);
    if (x === 0 || y === 0 || x === carte.largeur - 1 || y === carte.hauteur - 1) pasIle.add(g);
    for (const v of voisines(carte, c)) {
      if (groupe[v] !== g && terrainDeCase(carte, v) !== LETTRE_TERRAIN.eau) pasIle.add(g);
    }
  }
  const resultatIles = new Set<number>();
  for (const g of vus) if (!pasIle.has(g)) resultatIles.add(g);
  return resultatIles;
}

/**
 * Coût d'un trajet donné case par case : la somme des coûts d'entrée de chaque
 * case après la première (contrat : un pas coûte le terrain de la case d'arrivée).
 */
function coutTrajet(carte: Carte, trajet: number[]): number {
  let cout = 0;
  for (let i = 1; i < trajet.length; i++) {
    cout += COUT_ENTREE[terrainDeCase(carte, trajet[i] as number)] as number;
  }
  return cout;
}

/**
 * Le trajet en ligne droite de a à b, quand elles sont sur la même ligne ou la
 * même colonne : toutes les cases de a à b, bornes comprises. C'est un plus
 * court chemin en nombre de cases (autant de pas que la distance de Manhattan).
 */
function ligneDroite(carte: Carte, a: number, b: number): number[] {
  const pas = Math.floor(a / carte.largeur) === Math.floor(b / carte.largeur) ? 1 : carte.largeur;
  const sens = b > a ? pas : -pas;
  const trajet: number[] = [];
  for (let c = a; c !== b; c += sens) trajet.push(c);
  trajet.push(b);
  return trajet;
}

/**
 * Le détour « en U » à côté d'une ligne droite de a à b : on s'écarte de
 * `ecart` cases sur le côté, on longe la ligne droite, puis on revient sur b.
 * Il a 2 x ecart pas de plus que la ligne droite.
 *
 * Exemple, a et b sur la même ligne, ecart 1 vers le haut :
 *   . P P P P .
 *   . a M M b .
 * trajet : a, la case au-dessus de a, les P, la case au-dessus de b, b.
 *
 * @param cote +1 ou -1 : de quel côté de la ligne droite passe le détour
 * @returns les cases du trajet, ou null s'il sort de la carte
 */
function detourEnU(
  carte: Carte,
  a: number,
  b: number,
  ecart: number,
  cote: number,
): number[] | null {
  const ax = a % carte.largeur;
  const ay = Math.floor(a / carte.largeur);
  const bx = b % carte.largeur;
  const by = Math.floor(b / carte.largeur);
  const memeLigne = ay === by;
  // Le décalage sur le côté : en y si la ligne droite est horizontale, en x sinon.
  const ox = memeLigne ? 0 : cote * ecart;
  const oy = memeLigne ? cote * ecart : 0;
  const coins = [
    [ax + ox, ay + oy],
    [bx + ox, by + oy],
  ];
  for (const [x, y] of coins) {
    if ((x as number) < 0 || (y as number) < 0) return null;
    if ((x as number) >= carte.largeur || (y as number) >= carte.hauteur) return null;
  }
  const coinA = ay * carte.largeur + ax + oy * carte.largeur + ox;
  const coinB = by * carte.largeur + bx + oy * carte.largeur + ox;
  const trajet = ligneDroite(carte, a, coinA);
  trajet.push(...ligneDroite(carte, coinA, coinB).slice(1));
  trajet.push(...ligneDroite(carte, coinB, b).slice(1));
  return trajet;
}

/**
 * Cherche dans les demandes le motif « le plus court en cases n'est pas le
 * moins coûteux » : monstre et joueur sur la même ligne ou la même colonne, à
 * au moins 2 cases ; toutes les cases entre eux sont des marais ; et un détour
 * en U (écart de 1 à 3 cases, d'un côté ou de l'autre) dont toutes les cases
 * intérieures sont de la plaine coûte moins cher que la ligne droite.
 *
 * Calcul type, motif de longueur 4 (a, M, M, M, b avec b en plaine), écart 1 :
 * ligne droite : 8 + 8 + 8 + 1 = 25 ; détour : 1 (monter) + 4 x 1 (longer)
 * + 1 (descendre sur b) = 6. Le détour a 6 pas contre 4, mais coûte 6 contre 25.
 *
 * @returns la demande trouvée et les coûts des deux trajets, ou null
 */
function trouverMotifDetour(
  carte: Carte,
  demandes: DonneesBrique3["demandesChemin"],
): { coutDroit: number; coutDetour: number; pasDroit: number; pasDetour: number } | null {
  for (const d of demandes) {
    const a = d.caseMonstre;
    const b = d.caseJoueur;
    const memeLigne = Math.floor(a / carte.largeur) === Math.floor(b / carte.largeur);
    const memeColonne = a % carte.largeur === b % carte.largeur;
    if ((!memeLigne && !memeColonne) || manhattan(carte, a, b) < 2) continue;
    const droit = ligneDroite(carte, a, b);
    const entre = droit.slice(1, -1);
    if (!entre.every((c) => terrainDeCase(carte, c) === LETTRE_TERRAIN.marais)) continue;
    for (let ecart = 1; ecart <= 3; ecart++) {
      for (const cote of [1, -1]) {
        const detour = detourEnU(carte, a, b, ecart, cote);
        if (detour === null) continue;
        const interieur = detour.slice(1, -1);
        if (!interieur.every((c) => terrainDeCase(carte, c) === LETTRE_TERRAIN.plaine)) continue;
        const coutDroit = coutTrajet(carte, droit);
        const coutDetour = coutTrajet(carte, detour);
        if (coutDetour < coutDroit) {
          return {
            coutDroit,
            coutDetour,
            pasDroit: droit.length - 1,
            pasDetour: detour.length - 1,
          };
        }
      }
    }
  }
  return null;
}

/** Vrai si toute valeur numérique de l'objet, à toute profondeur, est un entier. */
function queDesEntiers(valeur: unknown): boolean {
  if (typeof valeur === "number") return Number.isSafeInteger(valeur);
  if (Array.isArray(valeur)) return valeur.every(queDesEntiers);
  if (typeof valeur === "object" && valeur !== null) {
    return Object.values(valeur).every(queDesEntiers);
  }
  return true;
}

describe("la carte", () => {
  test("a les dimensions des volumes : 128 x 128 à la petite échelle", () => {
    const { carte } = donnees();
    assert.equal(carte.largeur, PETITE.largeurCarte);
    assert.equal(carte.hauteur, PETITE.hauteurCarte);
    assert.equal(carte.largeur, 128);
    assert.equal(carte.hauteur, 128);
  });

  test("a autant de lignes que sa hauteur, chacune de la largeur de la carte", () => {
    const { carte } = donnees();
    assert.equal(carte.lignes.length, carte.hauteur);
    for (const ligne of carte.lignes) assert.equal(ligne.length, carte.largeur);
  });

  test("n'a que des lettres du contrat, et les six terrains y sont", () => {
    const { carte } = donnees();
    const comptes = new Map<string, number>();
    for (const ligne of carte.lignes) {
      for (const c of ligne) {
        assert.ok(Object.hasOwn(COUT_ENTREE, c), `lettre inconnue « ${c} »`);
        comptes.set(c, (comptes.get(c) ?? 0) + 1);
      }
    }
    for (const lettre of Object.values(LETTRE_TERRAIN)) {
      assert.ok((comptes.get(lettre) ?? 0) > 0, `le terrain ${lettre} manque`);
    }
  });

  test("a environ un tiers de cases infranchissables (eau et montagne)", () => {
    // Tolérance : 1/3 à 3 points près, soit de 30,3 % à 36,3 % (491 cases sur
    // 16 384). Les parts de terrain sont coupées aux quantiles du bruit, donc
    // exactes ; seules les îles et le motif du détour, posés ensuite, déplacent
    // quelques dizaines de cases. 3 points laissent de la marge à ces motifs
    // et rejettent net les deux erreurs connues (1 à 4 %, puis 22 %).
    const { carte } = donnees();
    let infranchissables = 0;
    for (const ligne of carte.lignes) {
      for (const c of ligne) if (!franchissable(c as LettreTerrain)) infranchissables++;
    }
    const part = infranchissables / (carte.largeur * carte.hauteur);
    assert.ok(Math.abs(part - 1 / 3) <= 0.03, `part infranchissable ${part}, attendu 1/3 ± 0,03`);
  });

  test("a ses marais au bord de l'eau", () => {
    // Critère : un marais est « au bord de l'eau » s'il y a de l'eau à 2 pas au
    // plus (distance de Manhattan 1 ou 2 : il touche l'eau par un côté, ou une
    // seule case l'en sépare). Il en faut au moins 60 %.
    //
    // Pourquoi 2 pas et 60 % : coupé aux quantiles, le marais est la bande juste
    // au-dessus de l'eau, mais une bande, pas un liseré d'une case ; là où le
    // relief est plat, elle s'élargit. Sur le bruit du prototype (128 x 128,
    // 8 % de marais, 20 % d'eau), 42 à 49 % des marais touchent l'eau, 71 à 81 %
    // sont à 2 pas au plus, selon la graine. 60 % laisse cette marge et refuse
    // un marais rangé ailleurs dans l'ordre des bandes.
    //
    // Et pour refuser un tirage case par case (où tout terrain finit près de
    // l'eau), on compare avec la forêt, deux bandes plus haut : elle doit être
    // nettement moins souvent près de l'eau que le marais.
    const { carte } = donnees();
    const prochesDeLEau = (lettre: LettreTerrain): number => {
      let total = 0;
      let proches = 0;
      for (let y = 0; y < carte.hauteur; y++) {
        for (let x = 0; x < carte.largeur; x++) {
          if (terrain(carte, x, y) !== lettre) continue;
          total++;
          let eau = false;
          for (let dy = -2; dy <= 2 && !eau; dy++) {
            for (let dx = -2; dx <= 2 && !eau; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              if (nx < 0 || ny < 0 || nx >= carte.largeur || ny >= carte.hauteur) continue;
              if (terrain(carte, nx, ny) === LETTRE_TERRAIN.eau) eau = true;
            }
          }
          if (eau) proches++;
        }
      }
      return proches / total;
    };
    const marais = prochesDeLEau(LETTRE_TERRAIN.marais);
    const foret = prochesDeLEau(LETTRE_TERRAIN.foret);
    assert.ok(marais >= 0.6, `${marais} des marais à 2 pas de l'eau, attendu au moins 0,6`);
    assert.ok(foret <= marais / 2, `forêt près de l'eau ${foret}, marais ${marais}`);
  });

  test("forme des régions, pas un bruit case par case", () => {
    // Si chaque case était tirée seule, une case aurait une voisine du même
    // terrain avec une chance d'environ 1 - (5/6)^4 ≈ 52 % (six terrains à parts
    // égales, quatre voisines). Avec des régions, presque toutes en ont une
    // (99,8 % et plus sur le bruit du prototype). On exige 90 %.
    const { carte } = donnees();
    let avecVoisineSemblable = 0;
    const total = carte.largeur * carte.hauteur;
    for (let c = 0; c < total; c++) {
      const t = terrainDeCase(carte, c);
      if (voisines(carte, c).some((v) => terrainDeCase(carte, v) === t)) avecVoisineSemblable++;
    }
    const part = avecVoisineSemblable / total;
    assert.ok(part >= 0.9, `${part} des cases ont une voisine du même terrain, attendu 0,9`);
  });

  test("a au moins une île : un groupe franchissable entièrement entouré d'eau", () => {
    const { carte } = donnees();
    assert.ok(iles(carte, groupes(carte)).size >= 1, "aucune île sur la carte");
  });
});

describe("les demandes de chemin", () => {
  test("20 par tour sur 400 tours : 8 000, triées par tour", () => {
    // NOMBRE_TOURS x nombre / tousLesTours = 400 x 20 / 1 = 8 000.
    const { demandesChemin } = donnees();
    const parTour = PETITE.chemins.nombre / PETITE.chemins.tousLesTours;
    assert.equal(
      demandesChemin.length,
      (NOMBRE_TOURS * PETITE.chemins.nombre) / PETITE.chemins.tousLesTours,
    );
    assert.equal(demandesChemin.length, 8_000);
    const compte = new Array<number>(NOMBRE_TOURS).fill(0);
    let precedent = 0;
    for (const d of demandesChemin) {
      assert.ok(Number.isSafeInteger(d.tour), `tour ${d.tour} non entier`);
      assert.ok(d.tour >= 0 && d.tour < NOMBRE_TOURS, `tour ${d.tour} hors de [0, 400)`);
      assert.ok(d.tour >= precedent, `tour ${d.tour} après le tour ${precedent} : pas trié`);
      precedent = d.tour;
      compte[d.tour] = (compte[d.tour] as number) + 1;
    }
    for (let t = 0; t < NOMBRE_TOURS; t++) assert.equal(compte[t], parTour, `tour ${t}`);
  });

  test("monstre et joueur sur des cases franchissables de la carte", () => {
    const { carte, demandesChemin } = donnees();
    const total = carte.largeur * carte.hauteur;
    for (const d of demandesChemin) {
      for (const c of [d.caseMonstre, d.caseJoueur]) {
        assert.ok(Number.isSafeInteger(c) && c >= 0 && c < total, `case ${c} hors de la carte`);
        assert.ok(franchissable(terrainDeCase(carte, c)), `case ${c} infranchissable`);
      }
    }
  });

  test("le joueur est à moins de 30 cases de son monstre (Manhattan < 30)", () => {
    const { carte, demandesChemin } = donnees();
    for (const d of demandesChemin) {
      const distance = manhattan(carte, d.caseMonstre, d.caseJoueur);
      assert.ok(distance < DISTANCE_MAX_EXCLUE, `distance ${distance} au tour ${d.tour}`);
    }
  });

  test("les identifiants de monstre sont des entiers d'au moins 0", () => {
    for (const d of donnees().demandesChemin) {
      assert.ok(Number.isSafeInteger(d.monstre) && d.monstre >= 0, `monstre ${d.monstre}`);
    }
  });
});

describe("les cas limites du README", () => {
  test("un joueur sur une île inatteignable depuis son monstre", () => {
    // Le remplissage de proche en proche part de la case du monstre ; s'il
    // n'atteint pas la case du joueur, et que le groupe du joueur est une île,
    // c'est le cas cherché.
    const { carte, demandesChemin } = donnees();
    const groupe = groupes(carte);
    const lesIles = iles(carte, groupe);
    const trouve = demandesChemin.some((d) => {
      const gJoueur = groupe[d.caseJoueur] as number;
      return groupe[d.caseMonstre] !== gJoueur && lesIles.has(gJoueur);
    });
    assert.ok(trouve, "aucune demande vers un joueur sur une île inatteignable");
  });

  test("un monstre déjà sur la case du joueur", () => {
    const trouve = donnees().demandesChemin.some((d) => d.caseMonstre === d.caseJoueur);
    assert.ok(trouve, "aucune demande où le monstre est déjà sur la case du joueur");
  });

  test("un chemin le plus court en cases qui n'est pas le moins coûteux", () => {
    const { carte, demandesChemin } = donnees();
    const motif = trouverMotifDetour(carte, demandesChemin);
    assert.ok(motif !== null, "aucune ligne droite de marais doublée d'un détour de plaine");
    assert.ok(motif.pasDetour > motif.pasDroit, "le détour doit avoir plus de pas");
    assert.ok(motif.coutDetour < motif.coutDroit, "le détour doit coûter moins cher");
  });
});

describe("la reproductibilité", () => {
  test("même graine et même flux donnent des données identiques", () => {
    const deuxieme = genererBrique3(creerAlea(GRAINE, "brique3"), PETITE);
    assert.deepEqual(deuxieme, donnees());
    assert.equal(JSON.stringify(deuxieme), JSON.stringify(donnees()));
  });

  test("une autre graine donne une autre carte", () => {
    const autre = genererBrique3(creerAlea(GRAINE + 1, "brique3"), PETITE);
    assert.notDeepEqual(autre.carte.lignes, donnees().carte.lignes);
  });

  test("aucun nombre à virgule dans les données", () => {
    assert.ok(queDesEntiers(donnees()));
  });

  test("les volumes reçus ne sont pas modifiés", () => {
    donnees();
    assert.deepEqual(PETITE, PETITE_AVANT);
  });
});

describe("les arguments mal formés", () => {
  // Le contrat (règles communes) : TypeError pour un mauvais type, RangeError
  // pour une valeur interdite, message qui commence par le nom de la pièce ;
  // les arguments se vérifient dans l'ordre des paramètres.
  const typeError = { name: "TypeError", message: /^Générateur brique 3 : / };
  const rangeError = { name: "RangeError", message: /^Générateur brique 3 : / };
  const alea = (): Alea => creerAlea(GRAINE, "brique3");
  const avec = (changement: Record<string, unknown>): Volumes =>
    ({ ...PETITE, ...changement }) as unknown as Volumes;

  test("un aléa qui n'est pas un objet : TypeError", () => {
    assert.throws(() => genererBrique3(null as unknown as Alea, PETITE), typeError);
    assert.throws(() => genererBrique3(2026 as unknown as Alea, PETITE), typeError);
  });

  test("des volumes qui ne sont pas un objet : TypeError", () => {
    assert.throws(() => genererBrique3(alea(), null as unknown as Volumes), typeError);
    assert.throws(() => genererBrique3(alea(), "petite" as unknown as Volumes), typeError);
  });

  test("l'aléa se vérifie avant les volumes", () => {
    assert.throws(
      () => genererBrique3(undefined as unknown as Alea, null as unknown as Volumes),
      typeError,
    );
  });

  test("une dimension de carte qui n'est pas un nombre : TypeError", () => {
    assert.throws(() => genererBrique3(alea(), avec({ largeurCarte: "128" })), typeError);
    assert.throws(() => genererBrique3(alea(), avec({ hauteurCarte: undefined })), typeError);
  });

  test("une dimension de carte qui n'est pas un entier d'au moins 1 : RangeError", () => {
    for (const mauvaise of [0, -128, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => genererBrique3(alea(), avec({ largeurCarte: mauvaise })), rangeError);
      assert.throws(() => genererBrique3(alea(), avec({ hauteurCarte: mauvaise })), rangeError);
    }
  });

  test("un rythme de demandes mal formé : TypeError ou RangeError", () => {
    assert.throws(() => genererBrique3(alea(), avec({ chemins: null })), typeError);
    assert.throws(() => genererBrique3(alea(), avec({ chemins: 20 })), typeError);
    assert.throws(
      () => genererBrique3(alea(), avec({ chemins: { nombre: 0, tousLesTours: 1 } })),
      rangeError,
    );
    assert.throws(
      () => genererBrique3(alea(), avec({ chemins: { nombre: 20, tousLesTours: 0 } })),
      rangeError,
    );
    assert.throws(
      () => genererBrique3(alea(), avec({ chemins: { nombre: 2.5, tousLesTours: 1 } })),
      rangeError,
    );
  });
});
