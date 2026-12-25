/* Calcul du chiffre d'affaires en jeu. Aucune donnée n'est envoyée ni enregistrée. */
(function (racine) {
  "use strict";

  const CHAMPS = {
    demandes: { nom: "le nombre de demandes", min: 1, max: 10000 },
    tardives: { nom: "le nombre de demandes sans réponse", min: 0, max: 10000 },
    signees: { nom: "le nombre de réservations sur 10 demandes", min: 0, max: 10 },
    panier: { nom: "le montant moyen", min: 1, max: 1000000 },
    minutes: { nom: "le temps par réponse", min: 0, max: 600 },
  };

  const lire = (v) => {
    const t = String(v).replace(/[\s\u00a0\u202f€]/g, "").replace(",", ".");
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  };

  // Hypothèse haute : ces demandes se seraient signées au même rythme que les autres.
  // Hypothèse prudente : deux fois moins souvent.
  function calculer(saisie) {
    const v = {};
    for (const [cle, c] of Object.entries(CHAMPS)) {
      v[cle] = lire(saisie[cle]);
      if (!(v[cle] >= c.min && v[cle] <= c.max)) {
        return { erreur: `Vérifiez ${c.nom} : un nombre entre ${c.min} et ${c.max.toLocaleString("fr-FR")}.`, champ: cle };
      }
    }
    if (v.tardives > v.demandes) {
      return { erreur: "Les demandes sans réponse ne peuvent pas dépasser le total des demandes.", champ: "tardives" };
    }
    const hautMois = (v.tardives * v.signees * v.panier) / 10;
    return {
      hautMois, basMois: hautMois / 2,
      hautAn: hautMois * 12, basAn: hautMois * 6,
      heuresMois: (v.demandes * v.minutes) / 60,
      valeurs: v,
    };
  }

  const Calcul = { calculer, lire };
  if (typeof module !== "undefined" && module.exports) module.exports = Calcul;
  else racine.Calcul = Calcul;
})(typeof globalThis !== "undefined" ? globalThis : this);
