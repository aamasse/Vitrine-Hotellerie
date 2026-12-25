/* Affichage du calculateur. La logique est dans calcul.js. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const champs = ["demandes", "tardives", "signees", "panier", "minutes"];
  const euros = (n) => `${Math.round(n).toLocaleString("fr-FR")}\u00a0€`;
  const environ = (n) => euros(n >= 1000 ? Math.round(n / 100) * 100 : n);
  const nombre = (n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

  function afficher() {
    const r = window.Calcul.calculer(Object.fromEntries(champs.map((c) => [c, $(c).value])));
    champs.forEach((c) => $(c).setAttribute("aria-invalid", String(r.champ === c)));
    $("erreur").hidden = !r.erreur;
    $("resultat").hidden = Boolean(r.erreur);
    $("erreur").textContent = r.erreur || "";
    if (r.erreur) return;
    const v = r.valeurs;
    const rien = r.hautAn === 0;
    $("montant").textContent = rien ? "0 €" : `${environ(r.basAn)} à ${environ(r.hautAn)}`;
    $("legende").textContent = rien
      ? "Avec ces chiffres, aucun chiffre d’affaires n’est en jeu sur les réponses tardives."
      : "de chiffre d’affaires en jeu chaque année";
    $("detail-mois").textContent = rien ? "0 €" : `${environ(r.basMois)} à ${environ(r.hautMois)}`;
    $("detail-temps").textContent = `${nombre(r.heuresMois)}\u00a0h`;
    $("formule").textContent = `Hypothèse haute : ${nombre(v.tardives)} demandes × ${nombre(v.signees)} sur 10 × ${euros(v.panier)} × 12 mois. L’hypothèse prudente en retient la moitié.`;
  }

  champs.forEach((c) => $(c).addEventListener("input", afficher));
  afficher();
})();
