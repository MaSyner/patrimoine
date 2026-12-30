# Modèle de données

Le fichier de travail `private/dossier.json` respecte le modèle initial `examples/dossier.example.json`. Le jeu d’essai fictif `tests/fixtures/dossier.js` détaille les biens, les crédits et les charges. La copie de revue et le JSON public contiennent une projection définie par `projectDossier` dans `scripts/build.js`.

## Dossier

| Chemin | Contenu |
| --- | --- |
| `schemaVersion` | Version du schéma, actuellement 1 |
| `updatedAt` | Date de la dernière intégration au format AAAA-MM-JJ |
| `borrower` | Nom, présentation, portrait, situation professionnelle, revenus, expérience et parcours |
| `borrower.otherMonthlyDebt`, `monthlyHouseholdExpenses` | Charges en devise du profil, hors dette et charges des biens présentés |
| `settings` | Devise de consolidation, taux documenté, pondération locative, mois et année constatés, année prévisionnelle |
| `properties` | Tableau des fiches des biens |
| `documents` | Métadonnées de travail des justificatifs |
| `outlook`, `review` | Perspectives locatives et listes des points forts, perspectives et éléments à vérifier |

## Biens

Les champs principaux sont `id`, `name`, `location`, `type`, `currency`, `area`, `rooms`, `acquiredAt`, `description`, `features` et `photos`. La date d’acquisition accepte AAAA-MM si seul le mois est connu.

| Objet | Champs |
| --- | --- |
| `investment` | `price`, `notary`, `agency`, `works`, `furniture`, `equity` |
| `valuation` | `current`, `date`, `source` |
| `loans[]` | `id`, `bank`, `reportedAmount`, `reportedMonthlyPayment`, `principal`, `rate`, `initialMonths`, `remainingMonths`, `remainingPrincipal`, `monthlyPrincipalInterest`, `monthlyInsurance`, `endsAt`, `balanceHistory` |
| `rental` | `mode`, `type`, `occupancy`, `reportedMonthlyGross`, `actualMonthlyGross`, `actualAnnualGross`, `forecastAnnualGross`, `monthlyDebtService`, `annualDebtService`, `monthlyExpenses`, `annualExpenses`, `monthlyHistory`, `annualHistory` |
| `evidence` | Objet indexé par nom de champ. Chaque entrée précise `status`, `date` et `source`. |

Les charges mensuelles et annuelles détaillent `condominium`, `propertyTax`, `insurance`, `management`, `maintenance`, `platformFees`, `shortLetFees` et `other`. Le poste courte durée exclut les commissions déjà renseignées dans `platformFees`. Les remboursements de période comprennent l’assurance emprunteur. Les séries utilisent `{ period, amount }`, avec AAAA-MM pour les mois et un entier AAAA pour les années. Taux et pourcentages sont des fractions. Le change `fx` contient `eurPerChf`, `date` et `source`.

Les statuts `actual`, `confirmed`, `estimated`, `forecast` et `pending` désignent respectivement une donnée constatée, confirmée par le propriétaire, estimée, prévisionnelle ou à confirmer. Un montant confirmé sans date de référence conserve `date: null`. Les catégories d’exploitation `long`, `short` et `other` restent à `null` tant que le mode est inconnu. Les listes vides représentent une absence confirmée.

## Photos et justificatifs

Une photo de travail comporte `id`, `file` et `alt`. Le fichier est relatif à `private/photos/`. Le portrait utilise la même structure. Le JSON publiable conserve l’identifiant, le texte alternatif, une référence générée et les dimensions des WebP. Le nom de l’original reste local.

Chaque justificatif de travail peut avoir `id`, `title`, `category`, `propertyId`, `date`, `description`, `file` et `onRequest`. Activer `onRequest: true` lorsque le propriétaire confirme que la pièce peut être fournie sur demande. Le JSON publiable utilise uniquement `category`, `propertyId` et `onRequest`. Les catégories sont `employment`, `salary`, `tax`, `loans`, `property`, `rental`, `valuation` et `other`.

Les champs libres et toutes les informations patrimoniales retenues pour le JSON publiable sont soumis à la revue du propriétaire.
