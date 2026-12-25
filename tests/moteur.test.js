const test = require("node:test");
const assert = require("node:assert/strict");
const { analyser, rediger, relances } = require("../moteur.js");

test("lit une demande de mariage et signale le dépassement de capacité", () => {
  const a = analyser("Nous souhaitons nous marier le 12 juin 2027 avec 110 invités.");
  assert.equal(a.type, "mariage");
  assert.equal(a.effectif, 110);
  assert.equal(a.date.debut, "2027-06-12");
  assert.match(a.alertes[0], /20 de trop/);
});

test("signale une date occupée, même au milieu d'un séjour", () => {
  const a = analyser("Séminaire du 18 au 20 juin 2027 pour 30 participants.");
  assert.match(a.alertes.join(" "), /19 juin 2027, 20 juin 2027/);
});

test("ne devine pas une date vague ni une date impossible", () => {
  assert.equal(analyser("Un mariage en août 2027").date.debut, null);
  assert.equal(analyser("Un mariage le 31 juin 2027").date.debut, null);
});

test("deux effectifs différents : aucun n'est retenu", () => {
  const a = analyser("80 invités au dîner et 120 personnes au cocktail");
  assert.equal(a.effectif, null);
  assert.match(a.alertes.join(" "), /80, 120/);
});

test("un message vide pose des questions sans rien inventer", () => {
  const a = analyser("");
  assert.deepEqual(a.faits, []);
  assert.ok(a.questions.length >= 3);
});

test("le brouillon ne donne ni prix ni promesse de disponibilité, et trois questions au plus", () => {
  for (const m of ["", "Mariage le 19 juin 2027, 110 invités, budget 10 000 €", "Séjour en mai pour 12 personnes avec chambres"]) {
    const b = rediger(analyser(m));
    assert.doesNotMatch(b, /€|euros|disponible|confirmons/i);
    assert.ok((b.match(/^- /gm) || []).length <= 3);
  }
});

test("une réponse du client annule toutes les relances", () => {
  assert.deepEqual(relances("2027-02-26", false).map((r) => r.date), ["2 mars 2027", "6 mars 2027"]);
  assert.ok(relances("2027-02-26", true).every((r) => r.etat === "annulée"));
});

test("signale le manque de couchages seulement si l'hébergement est demandé", () => {
  assert.match(analyser("Mariage, 60 invités, avec chambres").alertes.join(" "), /24 couchages pour 60/);
  assert.deepEqual(analyser("Mariage, 60 invités").alertes, []);
});
