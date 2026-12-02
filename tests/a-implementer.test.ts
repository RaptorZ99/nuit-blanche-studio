// Tests de l'aide des fonctions vides (issue #2).
//
// Tant qu'une pièce n'est pas écrite, sa fonction existe déjà, typée par le
// contrat, mais elle lève une erreur qui dit qui doit l'écrire. Ces tests fixent
// le message au caractère près : la commande unique et les autres tests s'y
// fient pour reconnaître une étape « pas encore faite ».

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { aImplementer } from "../src/a-implementer.ts";

describe("aImplementer, l'aide des fonctions vides", () => {
  test("fabriquer la fonction vide ne lève rien", () => {
    assert.equal(typeof aImplementer("Brique 1", 3), "function");
  });

  test("l'appeler lève une erreur qui nomme la pièce et son issue", () => {
    const vide = aImplementer("Brique 1", 3);
    assert.throws(() => vide(), {
      name: "Error",
      message: "Brique 1 : à implémenter (issue #3)",
    });
  });

  test("les arguments donnés à la fonction vide ne changent rien", () => {
    // La fonction vide remplace des fonctions qui prennent des paramètres :
    // on l'appelle donc comme elles, avec des arguments.
    const vide = aImplementer("Brique 4", 6) as (...args: unknown[]) => never;
    assert.throws(() => vide({ objets: [] }, "Port-Brume", 500), {
      message: "Brique 4 : à implémenter (issue #6)",
    });
  });

  test("chaque pièce garde son propre nom et son propre numéro", () => {
    const harness = aImplementer("Harness", 10);
    const boucle = aImplementer("Boucle des tours", 11);
    assert.throws(() => harness(), { message: "Harness : à implémenter (issue #10)" });
    assert.throws(() => boucle(), { message: "Boucle des tours : à implémenter (issue #11)" });
  });
});
