#!/usr/bin/env python3
"""Reconstruit apercu.html : la même page en un seul fichier.

index.html + styles.css + main.js, avec les chemins d'assets (polices et
captures) réécrits vers le brouillon en ligne, qui renvoie
Access-Control-Allow-Origin: *. Le fichier s'ouvre donc directement dans un
navigateur, sans serveur local.

    python3 construire_apercu.py
"""
import io
import os
import sys

BASE = 'https://david-tonon-draft.vercel.app/'
RACINE = os.path.dirname(os.path.abspath(__file__))


def lire(nom):
    with io.open(os.path.join(RACINE, nom), encoding='utf-8') as f:
        return f.read()


def remplacer_une_fois(texte, avant, apres, quoi):
    if texte.count(avant) != 1:
        sys.exit('construire_apercu : %s introuvable ou en double dans index.html' % quoi)
    return texte.replace(avant, apres, 1)


html = lire('index.html')
css = lire('styles.css').replace('url("assets/', 'url("' + BASE + 'assets/')
js = lire('main.js').replace('`assets/frames/${id}-${n}.jpg`',
                             '`' + BASE + 'assets/frames/${id}-${n}.jpg`')

html = remplacer_une_fois(
    html, '<link rel="stylesheet" href="styles.css">',
    '<style>\n' + css + '\n</style>', 'le lien vers styles.css')
html = remplacer_une_fois(
    html, '<script type="module" src="main.js"></script>',
    '<script type="module">\n' + js + '\n</script>', 'le script main.js')

# L'aperçu est un fichier local : pas de télémétrie. On retire le suivi des
# pannes et la mesure d'audience, qui n'auraient de toute façon rien à mesurer.
SUIVI = (
    '<!-- Suivi des pannes', '<meta name="sentry-dsn"', '<script src="suivi.js">',
    '<!-- Mesure d\'audience Vercel', 'window.va = window.va', '/_vercel/insights/',
    '/_vercel/speed-insights/',
)
html = '\n'.join(l for l in html.splitlines() if not any(m in l for m in SUIVI)) + '\n'

# Polices préchargées et captures : des adresses absolues.
html = html.replace('href="assets/fonts/', 'href="' + BASE + 'assets/fonts/')
html = html.replace('src="assets/frames/', 'src="' + BASE + 'assets/frames/')

# Garde-fou : plus aucune référence relative ne doit subsister.
RELATIFS = ('href="assets/', 'src="assets/', 'url("assets/')
restes = [l.strip() for l in html.splitlines() if any(m in l for m in RELATIFS)]
if restes:
    sys.exit('construire_apercu : chemins relatifs non réécrits :\n' + '\n'.join(restes[:5]))

sortie = os.environ.get('APERCU_SORTIE', os.path.join(RACINE, 'apercu.html'))
with io.open(sortie, 'w', encoding='utf-8') as f:
    f.write(html)
print('apercu.html reconstruit (%d Ko)' % (len(html.encode('utf-8')) // 1024))
