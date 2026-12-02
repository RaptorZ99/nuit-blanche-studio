// Tests de l'entrée du générateur (bench/generer.ts, issue #2).
//
// Les quatre modules du générateur sont encore vides : ces tests leur
// substituent de faux modules, minuscules mais qui tirent dans leur aléa. On
// vérifie ainsi ce que fait l'entrée elle-même : lire les arguments, donner à
// chaque module son propre flux, écrire un JSON par sorte d'objet, toujours à
// l'octet près, et s'arrêter proprement sur un module vide. Les fichiers sont
// écrits dans un dossier temporaire du système, jamais dans le dépôt.

import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, describe, test } from "node:test";
import { creerAlea } from "../bench/generateur/alea.ts";
import {
  analyserArguments,
  ErreurUsage,
  ecrireDonnees,
  fabriquerDonnees,
  type Generateurs,
  generer,
  principal,
  RACINE,
  versJson,
} from "../bench/generer.ts";
import { FICHIERS, VOLUMES, type Volumes } from "../src/contrat.ts";

const TEMPORAIRE = mkdtempSync(join(tmpdir(), "nbs-generer-"));
after(() => rmSync(TEMPORAIRE, { recursive: true, force: true }));

/** Un dossier neuf sous le dossier temporaire, pour qu'aucun test n'en gêne un autre. */
let compteurDossiers = 0;
function dossierNeuf(): string {
  compteurDossiers++;
  return join(TEMPORAIRE, `essai-${compteurDossiers}`);
}

const PETITE = VOLUMES.petite as Volumes;

/**
 * De faux modules : chacun tire un ou deux nombres dans son aléa, si bien que
 * leurs fichiers changent avec la graine, et note ce qu'il a reçu.
 */
function fauxGenerateurs(recu: { premierTirage: Record<string, number>; volumes: Volumes[] }) {
  const generateurs: Generateurs = {
    brique1: (alea, volumes) => {
      recu.premierTirage.brique1 = alea.reel();
      recu.volumes.push(volumes);
      return {
        comptes: [{ id: 0, pseudo: `Brume${alea.entier(0, 9999)}` }],
        recherches: [{ tour: 0, saisie: "Brum", nature: "faute", compteVise: 0 }],
      };
    },
    brique2: (alea, volumes) => {
      recu.premierTirage.brique2 = alea.reel();
      recu.volumes.push(volumes);
      return {
        minuteriesDepart: [{ id: 0, joueur: 0, sorte: "recharge", echeance: alea.entier(1, 400) }],
        evenementsMinuterie: [],
      };
    },
    brique3: (alea, volumes) => {
      recu.premierTirage.brique3 = alea.reel();
      recu.volumes.push(volumes);
      return {
        carte: { largeur: 2, hauteur: 2, lignes: [alea.choisir(["PP", "PM"]), "EP"] },
        demandesChemin: [{ tour: 0, monstre: 0, caseMonstre: 0, caseJoueur: 3 }],
      };
    },
    brique4: (alea, volumes) => {
      recu.premierTirage.brique4 = alea.reel();
      recu.volumes.push(volumes);
      return { coffres: [], demandesTransfert: [] };
    },
  };
  return generateurs;
}

/** De faux modules quand on n'a pas besoin de savoir ce qu'ils ont reçu. */
function faux(): Generateurs {
  return fauxGenerateurs({ premierTirage: {}, volumes: [] });
}

/**
 * Un faux module de générateur qui lève toujours la même erreur : la commande
 * doit s'arrêter dessus et l'afficher telle quelle.
 */
function enPanne(message: string): () => never {
  return () => {
    throw new Error(message);
  };
}

/** Une sortie qui retient ce qu'on lui écrit, à la place de la console. */
function sortie() {
  const lignes: string[] = [];
  return { lignes, ecrire: (ligne: string) => lignes.push(ligne) };
}

describe("analyserArguments", () => {
  test("une graine et une échelle", () => {
    assert.deepEqual(analyserArguments(["2026", "petite"]), { graine: 2026, echelle: "petite" });
    assert.deepEqual(analyserArguments(["0", "petite"]), { graine: 0, echelle: "petite" });
    assert.deepEqual(analyserArguments(["4294967295", "petite"]), {
      graine: 4_294_967_295,
      echelle: "petite",
    });
  });

  test("moyenne et grande sont prévues au sprint 2", () => {
    for (const echelle of ["moyenne", "grande"]) {
      assert.throws(() => analyserArguments(["2026", echelle]), {
        name: "ErreurUsage",
        message: `l'échelle « ${echelle} » est prévue au sprint 2`,
      });
    }
  });

  test("une graine qui n'est pas un entier de 0 à 2^32 - 1", () => {
    for (const graine of ["-1", "1.5", "4294967296", "abc", "", "2e3", " 2026", "0x10"]) {
      assert.throws(() => analyserArguments([graine, "petite"]), ErreurUsage, `« ${graine} »`);
    }
  });

  test("une échelle inconnue", () => {
    for (const echelle of ["geante", "Petite", ""]) {
      assert.throws(() => analyserArguments(["2026", echelle]), {
        name: "ErreurUsage",
        message: /échelle inconnue/,
      });
    }
  });

  test("trop ou pas assez d'arguments", () => {
    for (const args of [[], ["2026"], ["2026", "petite", "en-trop"]]) {
      assert.throws(() => analyserArguments(args), ErreurUsage, JSON.stringify(args));
    }
  });
});

describe("fabriquerDonnees", () => {
  test("chaque module reçoit son propre flux et les volumes de l'échelle", () => {
    const recu = { premierTirage: {} as Record<string, number>, volumes: [] as Volumes[] };
    fabriquerDonnees(2026, PETITE, fauxGenerateurs(recu));
    for (const flux of ["brique1", "brique2", "brique3", "brique4"]) {
      assert.equal(recu.premierTirage[flux], creerAlea(2026, flux).reel(), flux);
    }
    assert.deepEqual(recu.volumes, [PETITE, PETITE, PETITE, PETITE]);
  });

  test("le résultat a une propriété par fichier", () => {
    const donnees = fabriquerDonnees(2026, PETITE, faux());
    assert.deepEqual(Object.keys(donnees).sort(), Object.keys(FICHIERS).sort());
  });

  test("un module qui lève une erreur arrête tout, l'erreur telle quelle", () => {
    const generateurs = { ...faux(), brique3: enPanne("Générateur brique 3 : panne") };
    assert.throws(() => fabriquerDonnees(2026, PETITE, generateurs), {
      message: "Générateur brique 3 : panne",
    });
  });
});

describe("versJson", () => {
  test("un tableau s'écrit un élément par ligne", () => {
    assert.equal(versJson([{ a: 1 }, { a: 2 }]), '[\n{"a":1},\n{"a":2}\n]\n');
    assert.equal(versJson([]), "[]\n");
  });

  test("un objet s'écrit indenté : la carte se lit ligne par ligne", () => {
    const carte = { largeur: 2, hauteur: 2, lignes: ["PP", "EM"] };
    const texte = versJson(carte);
    assert.ok(texte.includes('\n    "PP",\n    "EM"\n'));
    assert.ok(texte.endsWith("}\n"));
    assert.deepEqual(JSON.parse(texte), carte);
  });
});

describe("ecrireDonnees", () => {
  test("écrit exactement un fichier par sorte d'objet, dans un dossier créé au besoin", () => {
    const dossier = join(dossierNeuf(), "sous", "dossier");
    const donnees = fabriquerDonnees(2026, PETITE, faux());
    const chemins = ecrireDonnees(dossier, donnees);
    assert.deepEqual(readdirSync(dossier).sort(), Object.values(FICHIERS).sort());
    assert.equal(chemins.length, Object.keys(FICHIERS).length);
    const relu = JSON.parse(readFileSync(join(dossier, FICHIERS.comptes), "utf8"));
    assert.deepEqual(relu, donnees.comptes);
  });

  test("même graine, mêmes octets ; autre graine, autres octets", () => {
    const lire = (graine: number): string[] => {
      const dossier = dossierNeuf();
      ecrireDonnees(dossier, fabriquerDonnees(graine, PETITE, faux()));
      return Object.values(FICHIERS).map((nom) => readFileSync(join(dossier, nom), "utf8"));
    };
    assert.deepEqual(lire(2026), lire(2026));
    assert.notDeepEqual(lire(2026), lire(2027));
  });
});

describe("generer", () => {
  test("fabrique puis écrit les données d'une échelle dans un dossier", () => {
    const dossier = dossierNeuf();
    const chemins = generer(2026, "petite", dossier, faux());
    assert.equal(chemins.length, Object.keys(FICHIERS).length);
    assert.ok(existsSync(join(dossier, FICHIERS.carte)));
  });

  test("refuse une échelle sans volumes, sans rien écrire", () => {
    const dossier = dossierNeuf();
    assert.throws(() => generer(2026, "moyenne", dossier, faux()), /prévue au sprint 2/);
    assert.equal(existsSync(dossier), false);
  });
});

describe("principal, la commande npm run generer", () => {
  test("le dossier par défaut est data/<échelle>/ à la racine du dépôt", () => {
    assert.equal(RACINE, resolve(import.meta.dirname, ".."));
    const racine = dossierNeuf();
    const afficher = sortie();
    const signaler = sortie();
    const code = principal(["2026", "petite"], {
      generateurs: faux(),
      racine,
      afficher: afficher.ecrire,
      signaler: signaler.ecrire,
    });
    assert.equal(code, 0);
    assert.deepEqual(signaler.lignes, []);
    assert.deepEqual(
      readdirSync(join(racine, "data", "petite")).sort(),
      Object.values(FICHIERS).sort(),
    );
    assert.match(afficher.lignes.join("\n"), /8 fichiers/);
  });

  test("une erreur d'usage donne le message, l'usage et le code 2", () => {
    for (const args of [["2026"], ["2026", "moyenne"], ["deux-mille", "petite"]]) {
      const signaler = sortie();
      const code = principal(args, {
        generateurs: faux(),
        racine: dossierNeuf(),
        afficher: () => {},
        signaler: signaler.ecrire,
      });
      assert.equal(code, 2, JSON.stringify(args));
      assert.match(signaler.lignes.join("\n"), /usage : npm run generer -- <graine> <échelle>/);
    }
  });

  test("un module qui lève une erreur arrête la commande, sans trace de pile", () => {
    const racine = dossierNeuf();
    const signaler = sortie();
    const code = principal(["2026", "petite"], {
      generateurs: { ...faux(), brique1: enPanne("Générateur brique 1 : panne") },
      racine,
      afficher: () => {},
      signaler: signaler.ecrire,
    });
    assert.equal(code, 1);
    const texte = signaler.lignes.join("\n");
    assert.match(texte, /Générateur brique 1 : panne/);
    assert.doesNotMatch(texte, /\n\s+at /);
    assert.equal(existsSync(join(racine, "data")), false);
  });

  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
    const signaler = sortie();
    const code = principal(["2026", "petite"], {
      generateurs: {
        ...faux(),
        brique2: () => {
          throw "panne sans Error";
        },
      },
      racine: dossierNeuf(),
      afficher: () => {},
      signaler: signaler.ecrire,
    });
    assert.equal(code, 1);
    assert.match(signaler.lignes.join("\n"), /panne sans Error/);
  });
});
