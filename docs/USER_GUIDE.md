# Guide utilisateur

## Consulter le dossier

Ouvrir l’URL du site. L’accueil présente les chiffres clés. La navigation donne accès au profil, aux biens, à l’exploitation, à la situation financière, aux justificatifs sur demande et à la synthèse. Sur mobile, ouvrir « Rubriques ». Vous pouvez transmettre le lien direct d’une fiche en copiant l’adresse du navigateur.

Dans « Patrimoine », sélectionner une fiche pour consulter ses caractéristiques, son financement et son exploitation. Cliquer sur une photo de galerie pour l’agrandir. Quand plusieurs valeurs sont renseignées, le sélecteur au-dessus des graphiques modifie l’ordre des barres.

« À renseigner » indique une donnée manquante ou un calcul incomplet. Les valeurs communiquées, constatées et prévisionnelles sont identifiées dans leurs rubriques.

Dans « Justificatifs », consulter la disponibilité par catégorie. Demander les pièces à la personne qui a transmis le dossier.

## Enregistrer le PDF

Ouvrir « Version PDF », cliquer sur « Imprimer / Enregistrer en PDF » et sélectionner « Enregistrer au format PDF » dans le navigateur. Utiliser le format A4. Désactiver les en-têtes et pieds de page du navigateur pour conserver le gabarit du dossier.

## Modifier les informations ou les images

Modifier `private/dossier.json`, mettre à jour la date et les sources, puis exécuter `pnpm validate`. Pour ajouter un bien, créer une entrée dans `properties` avec un identifiant unique. Les vues, les graphiques et la version imprimable reprennent cette entrée automatiquement.

Pour une photo, placer le JPEG, le PNG, le WebP ou l’AVIF dans `private/photos/` et ajouter sa référence relative et un texte alternatif dans `photos` sur la fiche. La préparation produit deux variantes WebP et retire les métadonnées originales. Vérifier le rendu et ce qui apparaît dans la photo avant approbation.

Avant toute mise en ligne ou mise à jour publique, suivre le [guide de revue et de déploiement](DEPLOYMENT.md).
