# Publication GitHub Pages et DNS Squarespace

La publication est prévue dans le dépôt dédié MaSyner/patrimoine, sur la branche main. Le propriétaire doit confirmer explicitement le contenu exact à rendre public avant l’approbation du paquet, le premier commit de publication et le push.

## 1. Choisir le dépôt et vérifier l’offre

1. Dans les paramètres GitHub du futur propriétaire du dépôt, consulter la rubrique de facturation et vérifier le nom de l’offre active. Vérifier aussi les politiques de l’organisation si elle est propriétaire.
2. Avec GitHub Free, utiliser un dépôt public. Les offres GitHub qui incluent déjà Pages pour les dépôts privés permettent également ce choix. Le site Pages destiné à cette procédure est public dans les deux cas. [Compatibilité des offres GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).
3. Créer le dépôt distinct et utiliser `main` comme branche de publication. Dans le dépôt, ouvrir **Settings → Pages → Build and deployment → Source** et choisir **GitHub Actions**. Le workflow fournit l’artefact statique et utilise l’environnement `github-pages`. [Workflows GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Le compte connecté MaSyner correspond au propriétaire demandé. Un dépôt public est compatible avec GitHub Free. Le projet peut être publié avec GitHub Free et un dépôt public, sous réserve des limites d’usage de GitHub Pages. [Limites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## 2. Valider le contenu public

1. Vérifier les données locales avec `pnpm validate` et les calculs avec `pnpm test`.
2. Régénérer la copie avec `pnpm review:prepare`.
3. Examiner `private/review/dossier.json` et les fichiers dans `private/review/media/`. Ajuster les champs autorisés à la publication, y compris les adresses précises, les revenus, les sources et les légendes. Enlever une image en supprimant sa référence dans le JSON. Les images restantes doivent correspondre à des variantes WebP générées par le projet.
4. Exécuter `pnpm review:preview`. Vérifier les trois fiches, les graphiques, les justificatifs sur demande et la version A4. Obtenir l’autorisation explicite du propriétaire.
5. Exécuter `node scripts/build.js approve --confirm-public`, puis `pnpm build`. La première commande constitue la copie de publication. La seconde valide les empreintes des fichiers approuvés et génère `dist/`.
6. Examiner les fichiers qui seront commités. Le code et la copie approuvée `publication/` peuvent être poussés vers le dépôt dédié. Conserver les originaux et le dossier local dans `private/`. Le workflow publie automatiquement les mises à jour approuvées poussées sur `main`. Sans fichier d’approbation, le workflow exécute les tests et omet le déploiement.

## 3. Associer le domaine personnalisé

1. Dans les paramètres du compte ou de l’organisation propriétaire, ouvrir **Pages → Add a domain** pour vérifier `patrimoine.syneria-studio.com` si le domaine applicable n’est pas déjà vérifié. GitHub affiche le nom et la valeur exacts du TXT. Ajouter ce TXT dans Squarespace puis utiliser **Verify** dans GitHub. [Vérification d’un domaine GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).
2. Dans **Settings → Pages** du dépôt, renseigner **Custom domain** avec `patrimoine.syneria-studio.com` et enregistrer. Relever le nom d’hôte GitHub Pages par défaut du propriétaire affiché par GitHub. La cible prend la forme `<propriétaire>.github.io`, avec la valeur exacte fournie par GitHub. Le fichier `CNAME` livré contient le domaine personnalisé. Le réglage GitHub Pages reste nécessaire pour un workflow personnalisé. [Configuration du domaine GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. Dans Squarespace, ouvrir **Domains → syneria-studio.com → DNS → DNS Settings → Custom Records → Add record**. Ajouter cet enregistrement pour le sous-domaine :

| Champ | Valeur |
| --- | --- |
| Type | CNAME |
| Hôte | `patrimoine` |
| Cible | `masyner.github.io` |
| TTL | Valeur par défaut |

Les enregistrements racine, `www` et messagerie du site principal restent en place. Vérifier si une entrée existe déjà pour `patrimoine` avant tout remplacement. [Ajout d’un CNAME dans Squarespace](https://support.squarespace.com/hc/en-us/articles/31119879125645-DNS-records-for-web-hosting).

4. Attendre la propagation du CNAME et le contrôle DNS dans GitHub. Dès que le certificat est disponible, sélectionner **Enforce HTTPS** dans **Settings → Pages**. Vérifier le domaine, la redirection HTTPS, les adresses directes des fiches, la page 404 et l’absence de justificatifs téléchargeables.

## 4. Mettre à jour ou retirer

Modifier la source locale, refaire la revue, obtenir l’approbation et pousser les fichiers approuvés. Pour corriger une publication, déployer une copie corrigée ou utiliser **Unpublish site** dans GitHub Pages. Vérifier également l’historique Git, les artefacts et les copies qui auraient déjà été téléchargées. [Gestion d’un site GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages).
