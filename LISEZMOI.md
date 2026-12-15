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

## Suivi

Deux choses distinctes.

**Qui visite, et avec quoi** — Vercel Web Analytics, activé sur le projet et
appelé par deux balises dans `index.html`. Le tableau de bord (onglet
*Analytics* du projet) donne le pays, le **système** (Android, iOS, Windows…),
le **type d'appareil** et le navigateur, sans cookie ni identifiant qui
survive à la journée. Speed Insights, déjà actif, mesure en plus le temps de
chargement réellement vécu sur ces appareils.

**Ce qui casse** — `suivi.js`, chargé avant `main.js` et sans `type="module"`,
pour pouvoir rapporter l'erreur qui empêche justement le site de démarrer. Il
remonte à Sentry : les erreurs non rattrapées, les promesses rejetées, chaque
module d'animation qui tombe dans le filet `safe()` de `main.js`, et les deux
replis volontaires (`gsap-indisponible`, `webgl-absent`). Chaque envoi porte un
contexte `appareil` : WebGL disponible ou non, définition d'écran, pointeur
tactile ou souris, mémoire, cœurs, qualité du réseau — de quoi distinguer un
bug d'un téléphone trop juste.

**Ce que ça coûte : rien.** Web Analytics sur Hobby, c'est 50 000 événements
par mois inclus, et un compte Hobby ne *peut pas* acheter d'événements
supplémentaires : au-delà, la collecte se met en pause jusqu'au cycle suivant.
Speed Insights est gratuit sur tous les plans, 10 000 événements sur 30 jours
glissants, même logique de pause. Sentry, plan Developer : 5 000 erreurs par
mois, 30 jours d'historique, un seul utilisateur ; le dépassement n'est
facturé que si le paiement à l'usage a été activé, ce qui demande une carte.

Le DSN se déclare dans `index.html` :

    <meta name="sentry-dsn" content="https://…@….ingest.sentry.io/…">

Laissé vide, **rien ne sort du navigateur** : les pannes restent en mémoire et
se lisent dans la console par `pannes()`. L'aperçu en un seul fichier, lui, est
toujours construit sans aucune de ces balises.

## Déploiement

Vercel, projet `david-tonon-draft`. Aucune configuration : le dépôt est servi
tel quel.
