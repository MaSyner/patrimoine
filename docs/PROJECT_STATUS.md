# État du projet

## Dossier en production

La copie de revue reprend les trois fiches, les capitaux restants dus confirmés, les valeurs nettes et les ratios dérivés. Les valeurs d’achat, taux, montants initiaux et dates de situation bancaire restent à compléter. Les loyers annualisés sont extrapolés sur douze mois. Le calcul du cashflow reste en attente des charges et de la ventilation des échéances.

Les photos d’origine ont été conservées. Les galeries de travail, la copie de revue et l’aperçu restent dans le stockage local ignoré par Git. Une vue du séjour ouvre chaque fiche. Les justificatifs sont présentés par catégorie et disponibilité sur demande.

## Vérifications finales

- Dix tests automatisés réussis. Le jeu privé vérifie les totaux, les ratios, les trois valeurs nettes, l’absence d’estimation des montants inconnus et le nombre de photographies.
- Vingt photographies associées aux trois fiches. Quarante variantes WebP vérifiées, sans EXIF, XMP, IPTC ni profil ICC. Le contrôle visuel des galeries a été effectué sur ordinateur et mobile.
- Consultation, graphiques et version imprimable vérifiés dans Edge à 320, 390, 768 et 1 440 px.
- PDF de revue A4 de neuf pages généré et inspecté, avec une photo principale par fiche. La copie locale se trouve sous private/output/pdf/.
- Artefact statique de revue compilé sous private/preview-site/ à partir de private/review/. Les justificatifs et les fichiers de travail sont absents de l’artefact.
- La compilation de production correspond à la copie approuvée. Le contrôle par empreinte a vérifié les 51 fichiers servis, dont les 40 WebP. Le marqueur de compilation local est géré par GitHub Pages. Le PDF de revue et les justificatifs restent dans le stockage local.

## Première publication

- Confirmation explicite obtenue pour la copie auditée, puis compilation publique et push du commit `98827ab` sur `main`.
- [Dépôt public MaSyner/patrimoine](https://github.com/MaSyner/patrimoine) et [exécution GitHub Actions réussie](https://github.com/MaSyner/patrimoine/actions/runs/52779785138).
- [Site de production](https://patrimoine.syneria-studio.com/) disponible avec certificat GitHub Pages approuvé, HTTPS imposé et redirection HTTP vérifiée.
- DNS existant validé. Le CNAME de `patrimoine` cible déjà `masyner.github.io`. Aucun changement dans Squarespace.
- La [procédure de déploiement](DEPLOYMENT.md) décrit la revue obligatoire pour les mises à jour.
