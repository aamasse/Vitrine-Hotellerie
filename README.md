# Un assistant commercial pour les hôtels et les lieux de réception

**Français** · [English](README.en.md) · [Me contacter](#me-contacter)

Il lit les demandes de mariage, de séminaire et de séjour, repère ce qui manque ou pose problème, et prépare une
réponse. L'équipe relit, décide et envoie.

**[Essayer la démonstration](https://aamasse.github.io/Vitrine-Hotellerie/)** : elle s'ouvre dans le navigateur, sans rien installer.

![Écran de démonstration : une demande de mariage, l'alerte de capacité et le brouillon de réponse](images/demonstration.png)

L'établissement, les clients et les dates montrés ici sont inventés.

## À quoi il sert

| Situation courante | Ce que fait l'assistant |
|---|---|
| Une demande arrive un samedi, en plein service | Il prépare un brouillon, prêt à relire |
| Le message ne donne ni date précise ni nombre d'invités | Il pose les bonnes questions, trois au plus |
| Le groupe dépasse la capacité de la salle | Il le signale avant toute promesse |
| La date est déjà prise au calendrier | Il le signale avant la réponse |
| Le client ne répond pas | Il propose des relances, annulées dès qu'il répond |

## Ses règles

- **Aucun envoi automatique.** Une personne valide chaque texte. Toute modification annule la validation.
- **Aucun prix ni aucune disponibilité inventés.** Ce qui manque devient une question.
- **Calendrier en lecture seule.** L'assistant ne crée et ne modifie aucune réservation.

## Le parcours d'une demande

```mermaid
flowchart LR
  A[Mail ou formulaire] --> B[Lecture de la demande]
  B --> C[Contrôles : capacité, calendrier, manques]
  C --> D[Brouillon]
  D --> E{Relecture par l'équipe}
  E -- à corriger --> D
  E -- validé --> F[Envoi par l'équipe]
  F --> G[Suivi et relances]
```

## Essayer la démonstration

[Ouvrir la démonstration](https://aamasse.github.io/Vitrine-Hotellerie/). Il n'y a rien à installer, et rien de ce que vous écrivez n'est envoyé.

Le message reçu est modifiable : collez-y une demande et regardez ce que l'assistant en comprend.

## Estimer ce qui est en jeu

[Combien vous coûtent les demandes sans réponse ?](https://aamasse.github.io/Vitrine-Hotellerie/calculateur/) Entrez cinq chiffres pour obtenir un ordre de grandeur.
Vos chiffres restent dans votre navigateur.

## Ce qui est publié ici

Cette démonstration fonctionne avec des règles simples, sans IA. Elle reprend les principes d'un outil conçu pour un
lieu de séjour et de réception en France. Cet outil utilise des modèles d'IA. Son code et ses données restent privés.

Pour lancer les tests, avec Node.js : `node --test tests/`

## Me contacter

Vous dirigez un hôtel ou un lieu de réception ? Écrivez-moi : Adrien Amasse,
[amasse.adrien@gmail.com](mailto:amasse.adrien@gmail.com).

## Droits

© 2026 Adrien Amasse. Tous droits réservés. Le code est visible pour information. Sa réutilisation demande un accord écrit.
