# Dossier patrimonial immobilier

Site statique de présentation bancaire. Les fiches, les graphiques et le dossier imprimable A4 sont rendus dans le navigateur à partir de données JSON. Le site publié sera consultable par toute personne qui accède à son URL.

## Prévisualiser le dossier localement

Prévoir Node.js 24 et pnpm 11.25.0.

~~~powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm start
~~~

Ouvrir [l’aperçu local](http://127.0.0.1:3000). Sur une copie neuve, créer `private/dossier.json` à partir de `examples/dossier.example.json`. Le dossier de travail d’origine possède déjà son inventaire privé. L’aperçu écoute uniquement sur la boucle locale.

~~~powershell
pnpm validate
pnpm test
~~~

## Préparer une publication

~~~powershell
pnpm review:prepare
pnpm review:preview
~~~

Examiner `private/review/dossier.json` et les images WebP qui l’accompagnent. Vérifier les informations que le propriétaire accepte de rendre publiques, ainsi que l’impression A4. La commande de préparation recrée la copie de revue depuis la source locale. Pour relancer une prévisualisation après modification de la copie, utiliser `pnpm review:preview`.

Après validation explicite du propriétaire :

~~~powershell
node scripts/build.js approve --confirm-public
pnpm build
~~~

La commande d’approbation prépare `publication/`, qui peut ensuite être versionné et transmis à GitHub. La compilation vérifie cette copie et génère `dist/`. Le workflow publie uniquement `dist/`.

## Fichiers et guides

- `src/` contient les composants, la navigation et les calculs du navigateur.
- `public/` contient les pages HTML, la feuille CSS et les directives d’indexation.
- `scripts/` contient la préparation, la validation et la prévisualisation locales.
- `private/` contient le dossier de référence et les originaux. Git ignore ce dossier et les aperçus générés.
- [Déploiement GitHub Pages et DNS Squarespace](docs/DEPLOYMENT.md)
- [Architecture](docs/ARCHITECTURE.md) · [Données](docs/DATA_MODEL.md) · [Calculs financiers](docs/FINANCIAL_CALCULATIONS.md)
- [Sécurité et limites de confidentialité](docs/SECURITY.md) · [Guide utilisateur](docs/USER_GUIDE.md)
- [État du projet](docs/PROJECT_STATUS.md) · [Feuille de route](docs/ROADMAP.md) · [Historique](CHANGELOG.md)
- [Règles de contribution](AGENTS.md)
