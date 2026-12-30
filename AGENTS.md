# Règles du projet

Le dossier est consacré à Gyllis et s’adresse aux établissements bancaires. Limiter les évolutions au périmètre du dossier et conserver les formulations prudentes de la synthèse.

- Conserver les données de travail, les originaux, les justificatifs et les attentes de tests réelles dans le stockage local ignoré par Git. Employer des jeux anonymes pour les tests versionnés.
- Utiliser GitHub Pages comme hébergement statique. Considérer chaque fichier déployé comme public. Employer des chemins relatifs aux ressources et conserver les directives d’indexation sur les pages HTML.
- Obtenir une validation explicite du propriétaire avant d’approuver, de versionner ou de publier des données personnelles et des photographies. Réserver `publication/` aux fichiers issus de la copie de revue approuvée. Le workflow publie seulement `dist/`.
- Garder les pièces confidentielles hors des exports. Présenter les catégories des justificatifs à demander directement au propriétaire. Convertir les photos en WebP et contrôler les originaux et la copie traitée avant approbation.
- Représenter les inconnues par `null`, avec un affichage « À renseigner ». Réserver zéro et les listes vides aux absences confirmées. Renseigner les statuts, périodes et sources dans la mesure disponible.
- Séparer crédits communiqués, principal initial confirmé et capital restant dû. Séparer loyers communiqués, extrapolés, constatés et prévisionnels. Appliquer le taux documenté aux conversions EUR/CHF.
- Mettre les calculs dans `src/finance.js`. Employer les mêmes calculs dans les pages et à l’impression.
- Exécuter `pnpm test` et `pnpm validate` lorsqu’un dossier local existe. Vérifier les vues concernées sur ordinateur et mobile.
- Maintenir les pages de documentation, `CHANGELOG.md` et `docs/PROJECT_STATUS.md` à chaque évolution.
- Obtenir une validation explicite avant modification DNS ou publication. Utiliser un dépôt indépendant du site principal et une offre GitHub déjà disponible.
