# Architecture statique

GitHub Pages sert des fichiers HTML, CSS, JavaScript, JSON et WebP. Les modules JavaScript natifs chargent les données approuvées, calculent les indicateurs et réutilisent les mêmes composants sur toutes les rubriques et dans le dossier A4.

| Emplacement | Rôle |
| --- | --- |
| `src/site.js` | Navigation par fragment, chargement des données, interactions et impression |
| `src/finance.js`, `src/model.js` | Calculs purs et catégories de données utilisées dans le navigateur |
| `src/views/` | Composants existants réutilisés pour le rendu |
| `src/storage.js` | Lecture et validation de la source locale pour les outils de préparation |
| `public/` | Entrée HTML, page 404, styles et directives d’indexation |
| `scripts/build.js` | Projection des champs, traitement des photos, approbation et compilation |
| `scripts/preview.js` | Aperçu des fichiers statiques sur la boucle locale |
| `private/` | Sources de travail, originaux, justificatifs et copie de revue ignorés par Git |
| `publication/` | Copie des données et images approuvées et empreintes de contrôle |
| `dist/` | Artefact construit pour GitHub Pages |

La navigation utilise les adresses `#/profil`, `#/patrimoine/<id>` et les autres fragments. Le document HTML et ses ressources sont chargés à des chemins relatifs. Cette structure permet un accès direct aux rubriques sur le domaine personnalisé et sous le préfixe du dépôt GitHub Pages.

Node.js et Sharp sont utilisés à la préparation. Les images sont normalisées par orientation, redimensionnées en variantes WebP et rendues avec `srcset` et `loading="lazy"`. Les justificatifs sont représentés par catégorie et disponibilité sur demande. L’application Web charge son JSON et les ressources visuelles depuis la même origine.
