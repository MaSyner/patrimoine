# Publication et confidentialité

Le site et les fichiers JSON ou WebP déployés sont publics. Toute personne ayant leur adresse peut les consulter, les copier et les transmettre. Les directives HTML `noindex, nofollow` demandent aux robots qui les respectent de ne pas indexer les pages et de ne pas suivre leurs liens. `robots.txt` permet la lecture de ces directives. GitHub Pages ne permet pas de s’appuyer sur ces signaux pour garantir le retrait d’une copie, l’absence d’indexation des fichiers ou la confidentialité. [Directive noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

## Garde-fous de publication

- La source locale et les originaux restent sous `private/`, ignorés par Git. L’aperçu écoute en boucle locale.
- Les documents PDF, les relevés, les pièces d’identité et les autres justificatifs restent dans le stockage local. Les vues affichent des catégories de pièces à demander directement au propriétaire du dossier.
- L’export capte les champs patrimoniaux prévus par le modèle, élimine les noms et chemins des justificatifs et ne référence que les photos optimisées. Les champs libres, les adresses, les sources et ce qui apparaît dans l’image relèvent de la revue humaine.
- L’approbation enregistre les empreintes de la copie retenue. La compilation refuse une copie absente ou changée. Il faut relancer la revue après toute modification touchant aux données ou aux images.
- Le navigateur charge les ressources depuis la même origine. Le déploiement utilise un dépôt dédié et HTTPS. Le site principal de Syneria Studio conserve sa navigation.
