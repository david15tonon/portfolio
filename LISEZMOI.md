# Portfolio David Tonon : maquette v2

## Installation

1. Copier `index.html`, `styles.css` et `main.js` à la racine du dépôt, à côté du dossier `assets/frames/` qui existe déjà.
2. Aucune étape de compilation. GSAP, Three.js et Lenis sont chargés depuis les CDN.
3. Si une capture manque en local, le site va la chercher sur `david-tonon-draft.vercel.app`, qui l'autorise.

`apercu.html` est une version en un seul fichier, à ouvrir directement dans le navigateur.

## Ce qui change dans la v2

### Ce que tu as demandé

| Demande | Ce qui a été fait |
|---|---|
| Inverser l'ordre des projets | Partout : ruban, tuiles, index, pages projet. L'ordre est TasteCode, IConveX, tv, MultiChat, MindCare, Sulufy, AdsHub. |
| Retirer les traits entre les projets | Faits aussi dans le parcours, par cohérence. |
| Retirer les indications | Plus de « Drag, scroll or click a card », plus de curseur « Drag / Open », plus de pastille « Start with the work ». |
| Retirer le filtre | « Everything / Open source » est supprimé, ainsi que les numéros 01 à 07. |

### Animations reprises de two26.studio

Le code a été réécrit, pas copié.

- **Intro épinglée.** La section reste à l'écran pendant que la phrase s'allume lettre par lettre : chaque lettre passe du fantôme au jaune en grossissant et en penchant, puis se pose en blanc. Trois pastilles surgissent quand on a parcouru environ un tiers, deux tiers puis presque toute la section.
- **Les écrans (le « tiling »).** Les 26 captures sont réparties en deux rangées qui défilent en sens opposés :
  - le sens du défilement de la page choisit leur sens, et sa vitesse les accélère ;
  - à l'arrivée, chaque tuile s'ouvre depuis son centre en se redressant ;
  - un clic ouvre le projet directement sur cet écran ;
  - un bouton permet de mettre le mouvement en pause.
- **Bas de page.** Le grand « David Tonon » est d'abord écrasé, s'étire à mesure qu'on descend, puis se pose avec un effet ressort.
- **Liens e-mail.** Au survol, chaque lettre grossit, penche, puis se repose.

## Ce que taste-skill a corrigé

- **Sans JavaScript, tout s'affiche.** La classe `.js` est maintenant ajoutée par un script : si le script ne se charge pas, rien ne reste caché.
- **Focus au clavier sur le ruban 3D.** Un anneau jaune est dessiné directement dans la carte.
- **Si la carte graphique refuse le rendu 3D,** les cartes HTML reprennent la place.
- **Le texte courant est en blanc plein** sur le rouge profond : contraste de 9,1:1, au-dessus des 7:1 demandés par taste-skill.
- **Toutes les cibles tactiles font 44 px.**
- **Les liens des tuiles mènent à une vraie adresse.**
- **Plus aucune accroche de défilement** (`scroll-snap`) : le défilement reste celui du navigateur.
- **Les éléments qui bougent plus de 5 secondes ont un bouton pause,** ou s'arrêtent seuls : la pluie de tickets dure 5 secondes, et l'anneau de la visionneuse sert de bouton pause.
- **Le nom ne passe plus sous la barre de navigation.**
- **La pluie de tickets reste loin du texte.**
- **Les plages d'années utilisent un tiret court,** par exemple 2020–2022.

## Là où la maquette s'écarte volontairement de taste-skill

taste-skill veut une page sans effets de défilement :
- une section par écran ;
- rien qui bouge au défilement, sauf un ou deux « moments » ;
- pas d'inclinaison ni de rebond ;
- pas de défilement lissé.

Ta demande, avec Jesper et two26, va dans le sens inverse. Ce sont donc tes demandes qui ont été suivies. Les deux « moments » au sens de taste-skill sont l'intro épinglée et le reçu.

Résultat du vérificateur de taste-skill (`consistency.mjs`, à 1440 px) :
- **Avant les corrections :** 110 erreurs.
- **Après :** 76 erreurs. Presque toutes viennent de ces choix délibérés : sections épinglées, rangées qui défilent, texte centré dans l'intro.
- **Une limite de la palette :** le blanc sur rouge vif ne dépasse jamais 4,65:1. C'est assez pour le minimum légal d'accessibilité (WCAG AA), mais pas pour les 7:1 de taste-skill.

## Palette

| Couleur | Rôle |
|---|---|
| Deep Red `#861D17` | fond principal |
| Vibrant Red `#D2372F` | panneaux « Work » et « Experience », pages projet |
| Electric Yellow `#FDE417` | nom, titres, panneau des écrans, contact |
| Off-white `#FAFAFA` | texte courant, reçu |

## À savoir

- Les captures font 768 × 480 px. Il vaut mieux les refaire en 1536 × 960 px, avec les mêmes noms de fichiers.
- Les trois pastilles de l'intro (« Paid by mobile money », « Maths in French », « A model you host yourself ») résument ton paragraphe d'intro. Pour les changer, modifie le texte dans `index.html`, classe `.ipill`.
