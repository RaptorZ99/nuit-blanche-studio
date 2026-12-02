// Tests de la commande unique (bench/tout.ts, issue #2).
//
// La commande enchaîne quatre étapes : génération, tests, mesures, CSV. Ici on
// ne lance jamais les vraies étapes (lancer npm test depuis npm test ne
// finirait pas) : on donne à la commande de faux outils qui notent chaque
// appel dans un journal. On vérifie l'ordre, l'arrêt à la première étape qui
// échoue, l'affichage d'une étape vide et les refus d'échelle.

import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import {
  type Etape,
  enchainer,
  fabriquerEtapes,
  lancerCommande,
  type Outils,
  principal,
} from "../bench/tout.ts";
import { aImplementer } from "../src/a-implementer.ts";
import { type BilanTour, type DonneesJeu, GRAINE, NOMBRE_TOURS } from "../src/contrat.ts";

/** Une sortie qui retient ce qu'on lui écrit, à la place de la console. */
function sortie() {
  const lignes: string[] = [];
  return { lignes, ecrire: (ligne: string) => lignes.push(ligne) };
}

/** Une étape qui note son passage dans le journal. */
function etapeQuiNote(nom: string, journal: string[]): Etape {
  return { nom, lancer: () => journal.push(nom) };
}

const RACINE_FICTIVE = join(tmpdir(), "nbs-racine-fictive");

/** Des données vides : les faux outils ne les lisent pas. */
const DONNEES_VIDES: DonneesJeu = {
  comptes: [],
  recherches: [],
  minuteriesDepart: [],
  evenementsMinuterie: [],
  carte: { largeur: 1, hauteur: 1, lignes: ["P"] },
  demandesChemin: [],
  coffres: [],
  demandesTransfert: [],
};

/**
 * De faux outils qui notent chaque appel dans le journal. `remplacer` change
 * un outil, pour simuler une panne.
 */
function fauxOutils(journal: string[], remplacer: Partial<Outils> = {}): Outils {
  return {
    generer: (graine, echelle, dossier) => {
      journal.push(`generer ${graine} ${echelle} ${dossier}`);
      return [];
    },
    lancerCommande: (commande, args, dossier) => {
      journal.push(`commande ${commande} ${args.join(" ")} ${dossier}`);
      return 0;
    },
    chargerDonnees: (dossier) => {
      journal.push(`charger ${dossier}`);
      return DONNEES_VIDES;
    },
    rejouerTours: (_donnees, _briques, options) => {
      journal.push(`rejouer ${options.tours}`);
      const bilans: BilanTour[] = [];
      for (let tour = 0; tour < options.tours; tour++) {
        bilans.push({
          tour,
          dureesMs: { recherches: 1, minuteries: 1, chemins: 2, transferts: 1 },
          controles: { recherches: 1, minuteries: 2, chemins: 3, transferts: 4 },
        });
      }
      return bilans;
    },
    mesurer: (nom, fonction, options) => {
      journal.push(`mesurer ${nom} ${options.echauffement} ${options.repetitions}`);
      const controle = fonction();
      return { nom, dureesMs: [1, 2, 3], medianeMs: 2, centile95Ms: 3, controle };
    },
    ecrireCsv: (dossier, nomFichier, entete, lignes) => {
      journal.push(`csv ${dossier} ${nomFichier} ${entete[0]} ${lignes.length}`);
      return join(dossier, nomFichier);
    },
    briques: {
      creerChercheurDePseudo: aImplementer("Brique 1", 3),
      creerMinuteries: aImplementer("Brique 2", 4),
      creerChercheurDeChemin: aImplementer("Brique 3", 5),
      choisirObjets: aImplementer("Brique 4", 6),
    },
    horloge: () => 0,
    racine: RACINE_FICTIVE,
    horodatage: "2026-12-02T20-00-00",
    ...remplacer,
  };
}

describe("enchainer", () => {
  test("lance les étapes dans l'ordre et rend 0 si toutes passent", () => {
    const journal: string[] = [];
    const afficher = sortie();
    const etapes = ["a", "b", "c"].map((nom) => etapeQuiNote(nom, journal));
    assert.equal(
      enchainer(etapes, afficher.ecrire, () => {}),
      0,
    );
    assert.deepEqual(journal, ["a", "b", "c"]);
    assert.match(afficher.lignes.join("\n"), /\[1\/3\] a[\s\S]*\[3\/3\] c/);
  });

  test("s'arrête à la première étape qui échoue et dit laquelle", () => {
    const journal: string[] = [];
    const signaler = sortie();
    const etapes: Etape[] = [
      etapeQuiNote("a", journal),
      {
        nom: "b",
        lancer: () => {
          throw new Error("panne de b");
        },
      },
      etapeQuiNote("c", journal),
    ];
    assert.equal(
      enchainer(etapes, () => {}, signaler.ecrire),
      1,
    );
    assert.deepEqual(journal, ["a"]);
    assert.match(signaler.lignes.join("\n"), /« b ».*panne de b/);
  });

  test("une étape vide s'affiche avec son numéro d'issue, sans trace de pile", () => {
    const signaler = sortie();
    const etapes: Etape[] = [{ nom: "mesures", lancer: aImplementer("Boucle des tours", 11) }];
    assert.equal(
      enchainer(etapes, () => {}, signaler.ecrire),
      1,
    );
    const texte = signaler.lignes.join("\n");
    assert.match(texte, /« mesures » pas encore écrite \(issue #11\)/);
    assert.match(texte, /Boucle des tours : à implémenter \(issue #11\)/);
    assert.doesNotMatch(texte, /\n\s+at /);
  });

  test("une erreur qui n'est pas une Error s'affiche aussi", () => {
    const signaler = sortie();
    const etapes: Etape[] = [
      {
        nom: "x",
        lancer: () => {
          throw "panne sans Error";
        },
      },
    ];
    assert.equal(
      enchainer(etapes, () => {}, signaler.ecrire),
      1,
    );
    assert.match(signaler.lignes.join("\n"), /panne sans Error/);
  });
});

describe("fabriquerEtapes", () => {
  test("quatre étapes : génération, tests, mesures, CSV", () => {
    const etapes = fabriquerEtapes("petite", fauxOutils([]), () => {});
    assert.deepEqual(
      etapes.map((e) => e.nom),
      ["génération", "tests", "mesures", "CSV"],
    );
  });

  test("l'étape des CSV refuse de tourner sans mesure", () => {
    const journal: string[] = [];
    const csv = fabriquerEtapes("petite", fauxOutils(journal), () => {})[3];
    assert.throws(() => csv?.lancer(), /aucune mesure à écrire/);
    assert.deepEqual(journal, []);
  });
});

describe("principal, la commande npm run tout", () => {
  test("enchaîne génération, tests, mesures et CSV avec la graine 2026", () => {
    const journal: string[] = [];
    const afficher = sortie();
    const signaler = sortie();
    const code = principal(["petite"], {
      outils: fauxOutils(journal),
      afficher: afficher.ecrire,
      signaler: signaler.ecrire,
    });
    assert.equal(code, 0, signaler.lignes.join("\n"));
    const donnees = join(RACINE_FICTIVE, "data", "petite");
    const resultats = join(RACINE_FICTIVE, "bench", "resultats");
    assert.deepEqual(journal, [
      `generer ${GRAINE} petite ${donnees}`,
      `commande npm test ${RACINE_FICTIVE}`,
      `charger ${donnees}`,
      "mesurer rejeu petite 1 3",
      `rejouer ${NOMBRE_TOURS}`,
      `csv ${resultats} 2026-12-02T20-00-00-petite-tours.csv tour ${NOMBRE_TOURS}`,
      `csv ${resultats} 2026-12-02T20-00-00-petite-rejeux.csv echelle 1`,
    ]);
  });

  test("des tests rouges arrêtent la commande avant les mesures", () => {
    const journal: string[] = [];
    const signaler = sortie();
    const code = principal(["petite"], {
      outils: fauxOutils(journal, { lancerCommande: () => 1 }),
      afficher: () => {},
      signaler: signaler.ecrire,
    });
    assert.equal(code, 1);
    assert.equal(
      journal.some((ligne) => ligne.startsWith("charger")),
      false,
    );
    assert.match(signaler.lignes.join("\n"), /« tests ».*npm test.*code 1/);
  });

  test("refuse moyenne et grande, prévues au sprint 2, avec le code 2", () => {
    for (const echelle of ["moyenne", "grande"]) {
      const journal: string[] = [];
      const signaler = sortie();
      const code = principal([echelle], {
        outils: fauxOutils(journal),
        afficher: () => {},
        signaler: signaler.ecrire,
      });
      assert.equal(code, 2);
      assert.deepEqual(journal, []);
      assert.match(signaler.lignes.join("\n"), /prévue au sprint 2/);
    }
  });

  test("refuse tout le reste avec l'usage et le code 2", () => {
    for (const args of [[], ["geante"], ["petite", "en-trop"], ["2026", "petite"]]) {
      const journal: string[] = [];
      const signaler = sortie();
      const code = principal(args, {
        outils: fauxOutils(journal),
        afficher: () => {},
        signaler: signaler.ecrire,
      });
      assert.equal(code, 2, JSON.stringify(args));
      assert.deepEqual(journal, []);
      assert.match(signaler.lignes.join("\n"), /usage : npm run tout -- <échelle>/);
    }
  });
});

describe("lancerCommande", () => {
  test("rend le code de sortie du processus fils", () => {
    assert.equal(lancerCommande(process.execPath, ["-e", "process.exit(3)"], tmpdir()), 3);
    assert.equal(lancerCommande(process.execPath, ["-e", ""], tmpdir()), 0);
  });

  test("une commande introuvable lève une erreur", () => {
    assert.throws(() => lancerCommande("commande-introuvable-nbs", [], tmpdir()));
  });
});
