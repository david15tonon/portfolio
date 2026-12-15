# Portfolio — David Tonon

Site en ligne : https://david-tonon-draft.vercel.app

Page unique, sans étape de compilation. `index.html`, `styles.css`, `main.js`
et `assets/` à la racine ; `apercu.html` est la même page en un seul fichier,
à ouvrir directement dans un navigateur.

`apercu.html` est reconstruit par `python3 construire_apercu.py` : le script
inline la feuille de style et le script, et réécrit les chemins d'assets vers
le brouillon en ligne. À relancer après toute modification de la page, sinon
l'aperçu dérive.

## Polices

Celles d'iconlabs.studio, servies en local depuis `assets/fonts/` :
**Anton** (titres) et **Inter** (texte), toutes deux sous SIL Open Font
License. Aucun appel à Google Fonts.

Les piles gardent `MD Nichrome` et `Neue Montreal` en tête, comme sur
iconlabs.studio. Le jour où les `.woff2` sous licence sont déposés dans
`assets/fonts/` et déclarés en `@font-face` dans `styles.css`, le site bascule
dessus sans autre changement.

## Captures

Les 30 vignettes de `assets/frames/` sont des écrans réels des produits,
capturés depuis leur adresse en production.

## Déploiement

Vercel, projet `david-tonon-draft`. Aucune configuration : le dépôt est servi
tel quel.
