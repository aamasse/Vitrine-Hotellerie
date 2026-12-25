/* Affichage de la démonstration. La logique est dans moteur.js. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const { analyser, rediger, relances } = window.Moteur;

  const DEMANDES = [
    ["Mariage", "Bonjour,\n\nNous préparons notre mariage et votre domaine nous plaît beaucoup. Nous pensons au 12 juin 2027, avec 110 invités.\n\nEst-il possible de dormir sur place ?\n\nCamille et Noé"],
    ["Séminaire", "Bonjour,\n\nNous cherchons un lieu pour un séminaire du 18 au 20 juin 2027, pour 22 participants, avec chambres et repas.\n\nNotre budget est de 9 000 €.\n\nSacha, assistante de direction"],
    ["Séjour", "Bonjour,\n\nNous aimerions passer un week-end entre amis au mois de mai. Avez-vous encore des chambres ?\n\nMerci,\nAlix"],
  ];

  let valide = null;   // texte exact validé, sinon null
  let envoye = null;   // date de l'envoi déclaré, sinon null

  const element = (balise, texte, classe) => {
    const e = document.createElement(balise);
    e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  };

  function afficherEtat() {
    const etat = envoye ? ["Envoyé par vous", "ok"] : valide !== null ? ["Validé", "ok"] : ["À relire", "attente"];
    $("etat").textContent = etat[0];
    $("etat").className = `etat ${etat[1]}`;
    $("valider").disabled = valide !== null || !$("brouillon").value.trim();
    $("envoye").disabled = valide === null || envoye !== null;
    $("brouillon").readOnly = envoye !== null;
    $("aide").textContent = envoye
      ? "Le texte envoyé est conservé tel quel."
      : valide !== null
        ? "Si vous modifiez le texte, il faudra le valider à nouveau."
        : "Relisez, corrigez si besoin, puis validez.";
    $("suivi").hidden = envoye === null;
    if (envoye) {
      $("relances").replaceChildren(...relances(envoye, $("repondu").checked).map((r) => {
        const li = element("li", `Relance à ${r.jours} jours, le ${r.date} : `);
        li.append(element("strong", r.etat));
        if (r.etat === "annulée") li.className = "annulee";
        return li;
      }));
    }
  }

  function relire() {
    const a = analyser($("message").value);
    $("faits").replaceChildren(...(a.faits.length ? a.faits : [["Rien de certain", "l’assistant pose des questions"]]).flatMap(([nom, valeur]) => [element("dt", nom), element("dd", valeur)]));
    $("alertes").replaceChildren(...a.alertes.map((t) => element("p", t, "alerte")));
    $("brouillon").value = rediger(a);
    valide = null; envoye = null; $("repondu").checked = false;
    afficherEtat();
  }

  function choisir(i) {
    [...$("choix").children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    $("message").value = DEMANDES[i][1];
    relire();
  }

  $("choix").replaceChildren(...DEMANDES.map(([nom], i) => {
    const b = element("button", nom);
    b.type = "button";
    b.addEventListener("click", () => choisir(i));
    return b;
  }));
  $("message").addEventListener("input", relire);
  $("brouillon").addEventListener("input", () => { valide = null; afficherEtat(); });
  $("valider").addEventListener("click", () => { valide = $("brouillon").value; afficherEtat(); });
  $("envoye").addEventListener("click", () => {
    const d = new Date();
    envoye = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    afficherEtat();
  });
  $("repondu").addEventListener("change", afficherEtat);
  choisir(0);
})();
