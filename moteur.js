/* Moteur de démonstration : lit une demande, contrôle, prépare un brouillon.
   Règles simples, sans IA, sans réseau. Rien n'est envoyé ni conservé. */
(function (racine) {
  "use strict";

  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
    "septembre", "octobre", "novembre", "décembre"];

  // Établissement inventé pour la démonstration.
  const ETABLISSEMENT = {
    nom: "Domaine Exemple",
    capaciteSalle: 90,
    couchages: 24,
    relances: [4, 8],
    datesOccupees: ["2027-06-19", "2027-06-20", "2027-09-11"],
  };

  const TYPES = [
    ["mariage", /\bmari(age|er|ons)\b|\bnoces?\b/i],
    ["séminaire", /\bs[ée]minaires?\b|\bjourn[ée]e d['’][ée]tude\b|\bcomit[ée] de direction\b/i],
    ["anniversaire", /\banniversaires?\b/i],
    ["séjour de groupe", /\bs[ée]jours?\b|\bweek-?ends?\b|\bchambres?\b/i],
  ];

  const sansAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const deux = (n) => String(n).padStart(2, "0");
  const enTexte = (iso) => {
    const [a, m, j] = iso.split("-").map(Number);
    return `${j === 1 ? "1er" : j} ${MOIS[m - 1]} ${a}`;
  };

  function lireEffectif(texte) {
    const trouves = new Set();
    const mots = "personnes|pers\\b|invit[ée]e?s|convives|participants|adultes|collaborateurs";
    for (const m of texte.matchAll(new RegExp(`(\\d{1,3})\\s*(?:${mots})`, "gi"))) trouves.add(Number(m[1]));
    for (const m of texte.matchAll(/(?:nous serons|nous serions|on sera)\s+(?:environ\s+|une?\s+)?(\d{1,3})\b/gi)) trouves.add(Number(m[1]));
    return [...trouves];
  }

  function lireDate(texte) {
    const noms = MOIS.map(sansAccent).join("|");
    const t = sansAccent(texte);
    const precise = t.match(new RegExp(`(\\d{1,2})(?:er)?(?:\\s*(?:-|au|et)\\s*(\\d{1,2}))?\\s+(${noms})\\s+(\\d{4})`));
    if (precise) {
      const mois = MOIS.map(sansAccent).indexOf(precise[3]) + 1;
      const iso = (j) => `${precise[4]}-${deux(mois)}-${deux(j)}`;
      const valide = (j) => j >= 1 && j <= new Date(Number(precise[4]), mois, 0).getDate();
      const debut = Number(precise[1]);
      const fin = precise[2] ? Number(precise[2]) : null;
      if (valide(debut) && (fin === null || (valide(fin) && fin > debut))) {
        return { debut: iso(debut), fin: fin ? iso(fin) : null, texte: fin ? `du ${debut} au ${enTexte(iso(fin))}` : enTexte(iso(debut)) };
      }
    }
    const vague = t.match(new RegExp(`\\b(${noms})\\b(?:\\s+(\\d{4}))?`));
    if (vague) {
      const nom = MOIS[MOIS.map(sansAccent).indexOf(vague[1])];
      return { debut: null, fin: null, texte: vague[2] ? `${nom} ${vague[2]}` : nom };
    }
    return null;
  }

  function joursEntre(debut, fin) {
    const jours = [];
    const d = new Date(`${debut}T12:00:00Z`);
    const limite = new Date(`${fin || debut}T12:00:00Z`);
    while (d <= limite) { jours.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
    return jours;
  }

  function analyser(message, lieu = ETABLISSEMENT) {
    const texte = String(message || "");
    const type = (TYPES.find(([, motif]) => motif.test(texte)) || [null])[0];
    const effectifs = lireEffectif(texte);
    const effectif = effectifs.length === 1 ? effectifs[0] : null;
    const date = lireDate(texte);
    const hebergement = /\bchambres?\b|\bdormir\b|\bh[ée]bergements?\b|\bnuits?\b|\bcouchages?\b/i.test(texte);
    const repas = /\btraiteur\b|\bd[îi]ners?\b|\bd[ée]jeuners?\b|\brepas\b|\bbrunch\b/i.test(texte);
    const budget = /\bbudget\b|€|\beuros?\b/i.test(texte);

    const faits = [];
    if (type) faits.push(["Événement", type]);
    if (date) faits.push(["Date", date.texte]);
    if (effectif) faits.push(["Effectif", `${effectif} personnes`]);
    if (hebergement) faits.push(["Hébergement", "demandé"]);
    if (repas) faits.push(["Repas", "évoqué"]);

    const alertes = [];
    if (effectif && effectif > lieu.capaciteSalle) {
      alertes.push(`${effectif} personnes pour ${lieu.capaciteSalle} places en salle : ${effectif - lieu.capaciteSalle} de trop. Ne rien promettre avant décision.`);
    }
    if (hebergement && effectif && effectif > lieu.couchages) {
      alertes.push(`${lieu.couchages} couchages pour ${effectif} personnes : tout le monde ne pourra pas dormir sur place.`);
    }
    if (effectifs.length > 1) alertes.push(`Plusieurs effectifs dans le message (${effectifs.join(", ")}) : à faire préciser.`);
    if (date && date.debut) {
      const pris = joursEntre(date.debut, date.fin).filter((j) => lieu.datesOccupees.includes(j));
      if (pris.length) alertes.push(`Déjà occupé au calendrier : ${pris.map(enTexte).join(", ")}.`);
    }

    const questions = [];
    if (!type) questions.push("Quel type d’événement préparez-vous ?");
    if (!date) questions.push("Quelle date ou quelle période envisagez-vous ?");
    else if (!date.debut) questions.push(`Avez-vous une date précise en tête, ou plusieurs possibilités en ${date.texte} ?`);
    if (!effectif) questions.push("Combien de personnes attendez-vous au maximum en même temps ?");
    if (!hebergement) questions.push("Souhaitez-vous des chambres sur place ?");
    if (!budget) questions.push("Avez-vous une enveloppe à respecter ?");

    return { type, effectif, date, hebergement, repas, faits, alertes, questions };
  }

  function rediger(analyse, lieu = ETABLISSEMENT) {
    const { type, effectif, date, alertes } = analyse;
    const objets = { mariage: "votre mariage", "séminaire": "votre séminaire", anniversaire: "votre anniversaire", "séjour de groupe": "votre séjour" };
    const rappel = [date && (date.debut ? (date.fin ? date.texte : `le ${date.texte}`) : `en ${date.texte}`), effectif && `pour ${effectif} personnes`].filter(Boolean).join(", ");
    const lignes = ["Bonjour,", ""];
    lignes.push(`Merci d’avoir pensé au ${lieu.nom} pour ${objets[type] || "votre projet"}.`);
    if (rappel) lignes.push(`Nous avons bien noté : ${rappel}.`);
    if (alertes.length) lignes.push("", "Nous vérifions un point de faisabilité avant de vous répondre précisément.");
    const q = analyse.questions.slice(0, 3);
    if (q.length) lignes.push("", q.length > 1 ? "Pour avancer, pourriez-vous nous préciser :" : "Pour avancer, une seule question :", ...q.map((x) => `- ${x}`));
    lignes.push("", "Nous serions heureux d’en parler avec vous au téléphone ou lors d’une visite.", "", "Bien cordialement,", `L’équipe du ${lieu.nom}`);
    return lignes.join("\n");
  }

  // Relances proposées après un envoi confirmé par une personne. Une réponse du client les annule toutes.
  function relances(envoiISO, clientARepondu, lieu = ETABLISSEMENT) {
    return lieu.relances.map((n) => {
      const d = new Date(`${envoiISO}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() + n);
      return { jours: n, date: enTexte(d.toISOString().slice(0, 10)), etat: clientARepondu ? "annulée" : "à proposer" };
    });
  }

  const Moteur = { ETABLISSEMENT, analyser, rediger, relances, enTexte };
  if (typeof module !== "undefined" && module.exports) module.exports = Moteur;
  else racine.Moteur = Moteur;
})(typeof globalThis !== "undefined" ? globalThis : this);
