# Calculs financiers

Le moteur conserve les valeurs manquantes à `null`. Un total ou un ratio qui dépend d’une donnée inconnue s’affiche « À renseigner ». Une somme vide vaut zéro lorsque l’inventaire ou l’absence de prêts est confirmé. Les ratios avec dénominateur nul sont indisponibles.

## Biens et exploitation

| Indicateur | Méthode |
| --- | --- |
| Coût d’acquisition | Prix + frais de notaire + frais d’agence |
| Montant investi | Coût d’acquisition + travaux + mobilier et équipements |
| Évolution de valeur | Valorisation courante − prix d’acquisition. Le taux rapporte cet écart au prix d’acquisition. |
| Plus-value latente indicative | Valorisation courante − montant investi, avant fiscalité et frais de cession. Le calcul exige le prix d’acquisition et les autres éléments du montant investi. |
| Patrimoine immobilier net | Valorisation courante − capital restant dû confirmé |
| Rentabilité brute | Revenus bruts annuels constatés ÷ coût total investi |
| Résultat d’exploitation | Revenus bruts constatés − toutes charges d’exploitation |
| Rentabilité nette avant fiscalité | Résultat d’exploitation annuel ÷ coût total investi |
| Cashflow | Résultat d’exploitation du mois ou de l’année − remboursements de la même période, assurance comprise |
| Revenus courte durée après commissions | Revenus bruts constatés − commissions des plateformes |

Les périodes saisies dans `settings.actualMonth`, `settings.actualYear` et `settings.forecastYear` doivent correspondre aux données de tous les biens. Une série consolidée s’affiche uniquement pour les périodes dont les contributions de tous les biens sont connues. Reporter un zéro explicite uniquement si la période sans revenu ou charge est documentée.

## Chiffres communiqués

Le capital restant dû provient du solde confirmé pour chaque emprunt. Le prix d’achat, le principal initial et la part d’assurance restent des champs indépendants. Les mensualités et loyers confirmés par le propriétaire peuvent servir aux comparaisons courantes avec leur propre statut de preuve. L’annualisation correspond à une multiplication par douze. L’excédent avant charges et fiscalité correspond à la différence entre loyers et échéances communiqués, mensuelle ou annualisée. Le rendement brut sur valorisation rapporte le loyer annualisé à la valorisation courante. La couverture des mensualités rapporte les loyers communiqués aux échéances communiquées. Les loyers annualisés restent une extrapolation. L’historique des encaissements constatés et la composition des échéances dépendent de leurs justificatifs.

## Consolidation indicative

- La conversion utilise le taux documenté EUR pour 1 CHF. Multiplier un montant CHF vers EUR et diviser dans l’autre sens. Conserver la précision de calcul jusqu’à l’affichage.
- Le ratio dette sur valorisation rapporte le capital restant dû confirmé à la valorisation.
- La part nette rapporte le patrimoine immobilier net à la valorisation.
- Taux d’endettement : mensualités totales confirmées, assurance et autres crédits compris, ÷ revenus mensuels nets retenus. Les revenus retenus additionnent les revenus professionnels, les revenus complémentaires et les loyers annuels constatés divisés par douze, pondérés par `rentalIncomeWeight`.
- Charges récurrentes mensuelles : charges locatives annuelles divisées par douze + charges mensuelles du foyer.
- Reste à vivre : revenus professionnels et complémentaires nets + loyers constatés annuels divisés par douze − mensualités totales − charges récurrentes. Ce calcul indicatif dépend du périmètre des charges saisies.

La pondération des loyers relève de l’hypothèse choisie pour le dossier. Les critères de décision et la méthode d’analyse appartiennent à chaque établissement.
