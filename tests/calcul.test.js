const test = require("node:test");
const assert = require("node:assert/strict");
const { calculer, lire } = require("../calculateur/calcul.js");
const base = { demandes: "40", tardives: "6", signees: "2", panier: "3000", minutes: "20" };

test("calcule la fourchette et le temps", () => {
  const r = calculer(base);
  assert.equal(r.hautMois, 3600);
  assert.equal(r.basAn, 21600);
  assert.equal(r.hautAn, 43200);
  assert.equal(r.heuresMois.toFixed(2), "13.33");
});
test("lit les nombres écrits à la française", () => {
  assert.equal(lire("3 000 €"), 3000);
  assert.equal(lire("3\u202f000"), 3000);
  assert.equal(lire("1,5"), 1.5);
});
test("refuse un champ vide, un texte ou un nombre négatif", () => {
  for (const v of ["", "abc", "-5"]) assert.equal(calculer({ ...base, panier: v }).champ, "panier");
});
test("refuse plus de demandes tardives que de demandes", () => {
  assert.equal(calculer({ ...base, tardives: "41" }).champ, "tardives");
});
test("refuse plus de dix réservations sur dix", () => {
  assert.equal(calculer({ ...base, signees: "11" }).champ, "signees");
});
test("donne zéro quand toutes les demandes ont une réponse", () => {
  assert.equal(calculer({ ...base, tardives: "0" }).hautAn, 0);
});
