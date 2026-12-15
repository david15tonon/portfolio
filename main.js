/* =========================================================
   David Tonon — portfolio (maquette) : toutes les animations
   Dépendances (CDN) : GSAP 3 (global), Three.js r160 (import map), Lenis (optionnel).
   Chaque module est indépendant : si l'un échoue, les autres tournent.

   Emprunts à jesperlandberg.com (voir l'analyse) :
   ruban WebGL en S (cabrage, essorage, dôme au survol), carte qui devient page,
   index avec vignette qui suit le curseur + contre-atténuation, rouleaux « machine à sous »,
   pills à disque, icônes redessinées trait par trait, texte qui se déroule, courbe « maison ».
   Signatures propres au portfolio : volet « dither » (trame ordonnée de pixels),
   visionneuse « denoise » (l'écran suivant émerge du bruit, comme un modèle de diffusion),
   reçu imprimé au défilement.
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Les captures : chemin relatif au site, avec repli sur le brouillon en ligne (qui renvoie Access-Control-Allow-Origin: *).
const BASE = document.documentElement.dataset.base || '';
const FALLBACK = 'https://david-tonon-draft.vercel.app/';
const framePath = (id, n) => `assets/frames/${id}-${n}.jpg`;
function setImg(el, path) {
  el.onerror = () => { el.onerror = null; if (!/^https?:/.test(BASE)) el.src = FALLBACK + path; };
  el.src = BASE + path;
}

const gsap = await new Promise((res) => {
  const t0 = performance.now();
  const check = () => (window.gsap ? res(window.gsap) : performance.now() - t0 > 8000 ? res(null) : setTimeout(check, 20));
  check();
});
if (!gsap) {
  document.documentElement.classList.remove('js');
  $('#loader')?.remove(); document.body.classList.remove('is-loading');
  window.signalerDegrade?.('gsap-indisponible');
  throw new Error('GSAP indisponible : page affichée sans animation');
}

/* La courbe « maison » relevée dans le code de jesperlandberg.com */
const SEGS = [[0, 0, .094, .026, .124, .127, .157, .29], [.157, .29, .197, .486, .254, .8, .348, .884], [.348, .884, .42, .949, .374, 1, 1, 1]];
const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
const LUT = (() => {
  const n = 512, out = new Float32Array(n + 1);
  for (let k = 0; k <= n; k++) {
    const x = k / n; let y = x;
    for (const [x0, y0, x1, y1, x2, y2, x3, y3] of SEGS) {
      if (x > x3) continue;
      let lo = 0, hi = 1;
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bez(m, x0, x1, x2, x3) < x) lo = m; else hi = m; }
      y = bez((lo + hi) / 2, y0, y1, y2, y3); break;
    }
    out[k] = y;
  }
  return out;
})();
const maison = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; const f = t * 512, i = Math.floor(f); return lerp(LUT[i], LUT[i + 1], f - i); };

/* ---------------------------------------------------------
   Données : textes repris tels quels du brouillon en ligne
   --------------------------------------------------------- */
const PROJECTS = [
  {
    id: 'adshub', name: 'AdsHub', kind: 'Application IA · Création publicitaire', year: '2026', frames: 4, open: false,
    live: 'https://adshub-pi.vercel.app', addr: 'adshub-pi.vercel.app', source: null,
    claim: 'Une photo de produit. Trois visuels publicitaires prêts à publier.',
    body: [
      'Créer des visuels publicitaires adaptés à plusieurs plateformes peut demander du temps, des compétences graphiques et plusieurs outils.',
      'AdsHub simplifie ce processus. Un marchand ajoute une photo de son produit, choisit un style et obtient trois déclinaisons visuelles adaptées aux formats utilisés sur les réseaux sociaux.',
      'L\'application génère les visuels, adapte leur cadrage et intègre l\'identité de la marque.',
      'Le parcours de paiement prend également en compte les réalités des utilisateurs qui souhaitent payer par mobile money.',
    ],
    stack: 'Next.js · Prisma · PostgreSQL · Cloudflare R2 · fal.ai · Moneroo · Resend',
    details: '3 formats publicitaires générés à partir d\'une seule opération de génération.',
    cta: 'Essayer AdsHub',
  },
  {
    id: 'sulufy', name: 'Sulufy', kind: 'EdTech · Intelligence artificielle', year: '2025 – 2026', frames: 4, open: true,
    live: 'https://sulufy-beta.vercel.app', addr: 'sulufy-beta.vercel.app', source: 'https://github.com/david15tonon/sulufy_demo',
    claim: 'Rendre la révision des mathématiques plus interactive et plus engageante.',
    body: [
      'Réviser les mathématiques demande de la régularité, de la pratique et une bonne compréhension de ses propres difficultés.',
      'Sulufy est une application conçue pour aider les étudiants à réviser les mathématiques grâce à des exercices interactifs, des quiz personnalisés et un suivi de progression.',
      'L\'objectif est de rendre la révision plus accessible et de proposer une expérience qui encourage les étudiants à pratiquer régulièrement.',
      'Ce projet est également au cœur de mon mémoire de licence en informatique à l\'Université d\'Abomey-Calavi.',
    ],
    stack: 'Intelligence artificielle · Développement web · Apprentissage adaptatif',
    details: 'Bêta en accès anticipé.',
    cta: 'Essayer Sulufy',
  },
  {
    id: 'mindcare', name: 'MindCare', kind: 'Application IA · Bien-être numérique', year: '2025', frames: 3, open: true,
    live: 'https://mind-care-seven.vercel.app', addr: 'mind-care-seven.vercel.app', source: 'https://github.com/david15tonon/MindCare',
    claim: 'Un espace de bien-être numérique avec un modèle que vous contrôlez.',
    body: [
      'MindCare explore une approche plus privée des outils numériques dédiés au bien-être.',
      'L\'application propose des points de suivi, des recommandations personnalisées, des exercices de respiration et de méditation ainsi qu\'un espace de discussion.',
      'Son architecture repose sur un modèle exécuté localement avec Ollama. Cette approche permet de garder le traitement sous le contrôle de l\'utilisateur, plutôt que de dépendre systématiquement d\'une API externe.',
      'Le projet explore ainsi une question importante : comment concevoir des applications intégrant l\'IA tout en accordant une place centrale à la confidentialité ?',
    ],
    stack: 'Python · FastAPI · Ollama · Pydantic · Uvicorn',
    cta: 'Découvrir MindCare',
  },
  {
    id: 'multichat', name: 'MultiChat', kind: 'Application IA · Traduction multilingue', year: '2026', frames: 4, open: true,
    live: 'https://multichat-app.vercel.app', addr: 'multichat-app.vercel.app', source: 'https://github.com/david15tonon/multichat',
    claim: 'Communiquer dans une autre langue sans perdre le ton de la conversation.',
    body: [
      'Une traduction ne devrait pas seulement transmettre les mots. Elle devrait aussi préserver l\'intention et le registre de la personne qui écrit.',
      'MultiChat permet à deux interlocuteurs de communiquer dans leurs langues respectives, tout en conservant le ton choisi : familier, standard ou formel.',
      'L\'application prend en charge neuf langues et permet de choisir un modèle compatible avec une API de type OpenAI. Cette architecture rend le système adaptable à différents fournisseurs et à différents budgets.',
    ],
    stack: 'React · TypeScript · FastAPI · API compatibles OpenAI',
    details: '9 langues · 3 registres de communication · 18 étoiles GitHub',
    cta: 'Essayer MultiChat',
  },
  {
    id: 'tv', name: 'tv', kind: 'Outil développeur · CLI', year: '2026', frames: 4, open: true,
    live: 'https://tv-cli.vercel.app', addr: 'tv-cli.vercel.app', source: 'https://github.com/david15tonon/tv-cli',
    claim: 'Garder ses notes de développement privées, sans encombrer ses dépôts.',
    body: [
      'Les assistants de programmation génèrent souvent des notes de session, des tâches et des informations utiles directement dans les dépôts de code.',
      'Ces informations sont précieuses pour continuer à travailler, mais elles n\'ont pas toujours leur place dans un dépôt partagé.',
      'tv propose une solution simple : centraliser ces fichiers dans un espace Git privé, tout en conservant leur accès depuis chaque projet. L\'outil configure également les exclusions nécessaires pour éviter que ces notes soient ajoutées par erreur au dépôt partagé.',
      'Un petit outil en ligne de commande conçu pour résoudre un problème précis, sans dépendances supplémentaires.',
    ],
    stack: 'Bash · Git · Linux',
    details: '143 lignes de Bash · Aucune dépendance · Licence MIT',
    cta: 'Découvrir tv',
  },
  {
    id: 'iconvex', name: 'IConveX', kind: 'Outil BIM · Développement web', year: '2026', frames: 3, open: true,
    live: 'https://iconvex.vercel.app', addr: 'iconvex.vercel.app', source: 'https://github.com/david15tonon/IConveX',
    claim: 'Convertir des fichiers BIM directement depuis un navigateur.',
    body: [
      'La conversion de fichiers IFC vers le format XKT nécessitait auparavant de passer par un environnement local et des outils en ligne de commande.',
      'IConveX simplifie cette opération : l\'utilisateur dépose son fichier IFC depuis son navigateur et récupère le fichier XKT converti.',
      'Le projet met l\'accent sur une expérience simple côté utilisateur et sur un processus de déploiement capable de préserver la version fonctionnelle de l\'application lorsqu\'une nouvelle mise à jour échoue aux tests.',
    ],
    stack: 'Express · JavaScript · Vercel · Render · xeokit',
    cta: 'Ouvrir IConveX',
  },
  {
    id: 'tastecode', name: 'TasteCode', kind: 'Contribution open source · Linux', year: '2026', frames: 4, open: true,
    live: 'https://github.com/david15tonon/tastecode', addr: 'github.com/david15tonon/tastecode', source: 'https://github.com/david15tonon/tastecode/commits/linux-build/',
    claim: 'Rendre un outil de développement accessible aux utilisateurs Linux.',
    body: [
      'TasteCode est un environnement de travail pour les agents de programmation, développé par Leonxlnx. À l\'origine, son application de bureau ciblait Windows et macOS.',
      'J\'ai contribué à ajouter une cible de compilation AppImage pour Linux et à documenter les étapes nécessaires à sa construction et à son utilisation.',
      'Une contribution ciblée, avec un objectif simple : permettre à davantage de développeurs d\'utiliser cet outil sur leur environnement de travail.',
    ],
    stack: 'AppImage · Linux · Build tooling',
    cta: 'Voir la contribution sur GitHub',
  },
  {
    id: 'expobooster', name: 'Exponentiel Booster', kind: 'Produit SaaS · Paiement et services SMM', year: '2026', frames: 4, open: true,
    live: 'https://expobooster.vercel.app', addr: 'expobooster.vercel.app', source: null,
    claim: 'Acheter sa premi\u00e8re visibilit\u00e9 en francs CFA, aussi simplement qu\u2019un achat en ligne.',
    body: [
      'Un cr\u00e9ateur ou un commer\u00e7ant qui d\u00e9bute publie souvent sans \u00eatre vu : sans audience de d\u00e9part, l\u2019algorithme ne relaie rien, et sans relais, il n\u2019y a pas de cr\u00e9dibilit\u00e9.',
      'Exponentiel Booster vend cette premi\u00e8re visibilit\u00e9 comme un produit. On choisit un r\u00e9seau \u2014 TikTok, Instagram ou Facebook \u2014, un service parmi vingt-deux, puis une quantit\u00e9 : le prix se calcule en francs CFA au fur et \u00e0 mesure, et la commande tient en un lien de compte, un nom et une adresse.',
      'Derri\u00e8re la page, une passerelle relie le paiement mobile au fournisseur qui ex\u00e9cute la commande : cr\u00e9ation du paiement, v\u00e9rification par webhook, passage de l\u2019ordre, puis suivi de son avancement. C\u2019est l\u00e0 que se joue la fiabilit\u00e9 du produit.',
      'Le reste du travail tient \u00e0 la confiance : prix affich\u00e9s dans la monnaie des clients, d\u00e9lai annonc\u00e9 de 24 \u00e0 48 heures, et conditions pos\u00e9es avant la commande plut\u00f4t qu\u2019apr\u00e8s.',
    ],
    stack: 'FastAPI \u00b7 Vercel \u00b7 Moneroo \u00b7 API fournisseur SMM \u00b7 Tailwind',
    details: '22 services command\u00e9s en francs CFA, livr\u00e9s en 24 \u00e0 48 heures.',
    cta: 'Ouvrir Exponentiel Booster',
  },
];
// Ordre affiché : l'inverse du brouillon, du plus récent au plus ancien.
PROJECTS.reverse();
const byId = (id) => PROJECTS.findIndex((p) => p.id === id);
const pad2 = (n) => String(n).padStart(2, '0');

/* ---------------------------------------------------------
   Utilitaires
   --------------------------------------------------------- */
const loadImg = (src) => new Promise((res) => {
  const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async';
  i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
});
const frameCache = new Map();
function loadFrame(id, n) {
  const path = framePath(id, n);
  if (!frameCache.has(path)) {
    frameCache.set(path, loadImg(BASE + path).then((img) => img || (/^https?:/.test(BASE) ? null : loadImg(FALLBACK + path))));
  }
  return frameCache.get(path);
}
function drawCover(ctx, img, X, Y, w, h, s = 1) {
  if (!img) return;
  const ir = img.width / img.height, r = w / h;
  let dw, dh;
  if (ir > r) { dh = h * s; dw = dh * ir; } else { dw = w * s; dh = dw / ir; }
  ctx.drawImage(img, X + (w - dw) / 2, Y + (h - dh) / 2, dw, dh);
}
function roundRect(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// Défilement : position, delta par image, vitesse lissée (-1..1)
const scroll = { y: scrollY, d: 0, sv: 0 };
gsap.ticker.add(() => {
  const y = scrollY; scroll.d = y - scroll.y; scroll.y = y;
  scroll.sv = lerp(scroll.sv, clamp(scroll.d / 50, -1, 1), 0.12);
});

let lenis = null, locks = 0;
function lockScroll(on) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  document.body.classList.toggle('is-locked', locked);
  if (lenis) locked ? lenis.stop() : lenis.start();
}
function scrollToEl(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4, easing: maison });
  else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
}

/* ---------------------------------------------------------
   Texte : mots masqués, révélation ligne par ligne (déroulé + légère rotation)
   --------------------------------------------------------- */
function splitWords(root) {
  if (root._split) return; root._split = true;
  const walk = (node) => {
    [...node.childNodes].forEach((ch) => {
      if (ch.nodeType === 3) {
        const parts = ch.textContent.split(/([ \n\t\r]+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^[ \n\t\r]+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.className = 'w__i'; i.textContent = p;
          w.appendChild(i); frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1 && !ch.classList.contains('w')) walk(ch);
    });
  };
  walk(root);
}
function assignLines(root) {
  let line = -1, lastTop = -1e9, idx = 0;
  $$('.w', root).forEach((w) => {
    const top = Math.round(w.offsetTop);
    if (Math.abs(top - lastTop) > 4) { line++; idx = 0; lastTop = top; }
    w.firstChild.dataset.l = line; w.firstChild.dataset.i = idx++;
  });
}
function reveal(root, { delay = 0, dur = 1.25, stagger = 0.075, lag = 0.022 } = {}) {
  if (!root || root._revealed) return; root._revealed = true;
  splitWords(root);
  const ws = $$('.w__i', root);
  if (RM) { gsap.set(ws, { y: 0, yPercent: 0, rotate: 0 }); return; }
  assignLines(root);
  ws.forEach((w) => {
    const l = +w.dataset.l || 0, i = +w.dataset.i || 0;
    gsap.fromTo(w, { y: 0, yPercent: 118, rotate: 5 }, { y: 0, yPercent: 0, rotate: 0, duration: dur, ease: 'expo.out', delay: delay + l * stagger + i * lag, overwrite: true });
  });
}
const resetText = (root) => { root._revealed = false; root._split = false; };
function setText(el, text) { resetText(el); el.textContent = text; splitWords(el); gsap.set($$('.w__i', el), { y: 0, yPercent: 118, rotate: 5 }); }

// Le nom du hero : une lettre par masque
function splitChars(el) {
  const t = el.textContent; el.textContent = '';
  [...t].forEach((c) => {
    if (c === ' ') { el.appendChild(document.createTextNode(' ')); return; }
    const o = document.createElement('span'); o.className = 'ch';
    const i = document.createElement('span'); i.className = 'ch__i'; i.textContent = c;
    o.appendChild(i); el.appendChild(o);
  });
}
// Liens « rouleau »
function buildRoll(el) {
  if (el._roll) return; el._roll = true;
  const t = el.textContent; el.setAttribute('aria-label', t.trim()); el.textContent = '';
  const inner = document.createElement('span'); inner.className = 'roll__in'; inner.setAttribute('aria-hidden', 'true'); el.appendChild(inner);
  [...t].forEach((c, i) => {
    const s = document.createElement('span'); s.className = 'rc';
    s.textContent = c; s.dataset.c = c; s.style.setProperty('--i', i); inner.appendChild(s);
  });
}
function openBox(el, delay = 0) {
  if (RM) { gsap.set(el, { clipPath: 'inset(0% 0% 0% 0% round 14px)' }); return; }
  gsap.fromTo(el, { clipPath: 'inset(50% 50% 50% 50% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.3, ease: 'expo.inOut', delay });
}

/* ---------------------------------------------------------
   Icônes dessinées trait par trait (flèche et croix)
   --------------------------------------------------------- */
const ARROW_G = '<g class="ia"><path pathLength="1" d="M4 12H20"/><path pathLength="1" d="M14 6L20 12"/><path pathLength="1" d="M14 18L20 12"/></g>';
const CROSS_G = '<g class="ix"><path pathLength="1" d="M7 7L17 17"/><path pathLength="1" d="M17 7L7 17"/></g>';
const ICON = (g) => `<svg viewBox="0 0 24 24" aria-hidden="true">${g}${g}</svg>`;
function initMarks(host) {
  $$('svg', host).forEach((svg) => {
    const [g1, g2] = svg.children;
    gsap.set(g1.children, { strokeDashoffset: 0 }); gsap.set(g2.children, { strokeDashoffset: 1 });
  });
}
function swapMark(host) {
  if (RM) return;
  const cur = host._mark || 0; host._mark = 1 - cur;
  $$('svg', host).forEach((svg) => {
    const groups = [...svg.children], out = groups[cur], inn = groups[1 - cur];
    gsap.killTweensOf([out, inn, ...out.children, ...inn.children]);
    gsap.set([out, inn], { x: 0, y: 0 });
    if (!out.classList.contains('ix')) {
      gsap.set(out.children, { strokeDashoffset: 0 });
      gsap.to(out, { x: 26, duration: 0.75, ease: 'expo.out', onComplete: () => { gsap.set(out.children, { strokeDashoffset: 1 }); gsap.set(out, { x: 0 }); } });
      const [shaft, b1, b2] = inn.children;
      gsap.fromTo(shaft, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'expo.out', delay: 0.04 });
      gsap.fromTo([b1, b2], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'expo.out', delay: 0.16, stagger: 0.07 });
    } else {
      const [l1, l2] = out.children, [n1, n2] = inn.children;
      gsap.set([...out.children, ...inn.children], { strokeDashoffset: 0, x: 0, y: 0 });
      gsap.to(l1, { x: 20, y: 20, duration: 0.75, ease: 'expo.out' });
      gsap.to(l2, { x: -20, y: 20, duration: 0.75, ease: 'expo.out', delay: 0.06, onComplete: () => gsap.set([l1, l2], { strokeDashoffset: 1, x: 0, y: 0 }) });
      gsap.fromTo(n1, { x: -20, y: -20 }, { x: 0, y: 0, duration: 1, ease: 'expo.out' });
      gsap.fromTo(n2, { x: 20, y: -20 }, { x: 0, y: 0, duration: 1, ease: 'expo.out', delay: 0.06 });
    }
  });
}

/* Pills : un disque s'ouvre depuis le centre, la flèche sort et se redessine */
function buildPill(el) {
  if (el._built) return; el._built = true;
  const label = el.textContent.trim();
  const ico = el.hasAttribute('data-arrow') ? `<span class="pill__ico">${ICON(ARROW_G)}</span>` : '';
  el.innerHTML = `<span class="pill__base"><span class="pill__label">${label}</span>${ico}</span><span class="pill__hover" aria-hidden="true"><span class="pill__label">${label}</span>${ico}</span>`;
  if (ico) initMarks(el);
  const enter = () => {
    const r = el.getBoundingClientRect();
    gsap.to(el, { '--r': `${Math.hypot(r.width, r.height) / 2 + 4}px`, duration: RM ? 0.01 : 0.7, ease: 'expo.out', overwrite: 'auto' });
    if (!RM) gsap.to(el, { y: -1, scaleX: 1.02, scaleY: 1.04, duration: 0.7, ease: 'expo.out', overwrite: 'auto' });
    if (ico) swapMark(el);
  };
  const leave = () => {
    gsap.to(el, { '--r': '0px', duration: RM ? 0.01 : 0.5, ease: 'expo.out', overwrite: 'auto' });
    if (!RM) gsap.to(el, { y: 0, scaleX: 1, scaleY: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
    if (ico) swapMark(el);
  };
  if (FINE) { el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave); }
  el.addEventListener('focus', enter); el.addEventListener('blur', leave);
  if (!RM) {
    el.addEventListener('pointerdown', () => gsap.to(el, { y: 1, scaleX: 0.985, scaleY: 0.985, duration: 0.09, ease: 'power2.out', overwrite: 'auto' }));
    el.addEventListener('pointerup', () => gsap.to(el, { y: FINE ? -1 : 0, scaleX: FINE ? 1.02 : 1, scaleY: FINE ? 1.04 : 1, duration: 0.3, ease: 'expo.out', overwrite: 'auto' }));
  }
}
/* Bouton rond : le fond se vide, il reste le filet */
function buildRound(el) {
  if (el._built) return; el._built = true;
  const cross = el.hasAttribute('data-cross');
  el.insertAdjacentHTML('beforeend', `<span class="round__ico">${ICON(cross ? CROSS_G : ARROW_G)}</span>`); initMarks(el);
  const enter = () => { gsap.to(el, { '--h': `${el.getBoundingClientRect().width / 2 - 1.5}px`, duration: RM ? 0.01 : 0.6, ease: 'expo.out', overwrite: 'auto' }); el.classList.add('is-hollow'); swapMark(el); };
  const leave = () => { gsap.to(el, { '--h': '0px', duration: RM ? 0.01 : 0.5, ease: 'expo.out', overwrite: 'auto' }); el.classList.remove('is-hollow'); swapMark(el); };
  if (FINE) { el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave); }
  el.addEventListener('focus', enter); el.addEventListener('blur', leave);
}

/* ---------------------------------------------------------
   Rouleaux « machine à sous » : flou de mouvement proportionnel à la vitesse
   --------------------------------------------------------- */
function buildReels(el, value, blur = 'rgba(253,228,23,.35)') {
  if (!el) return;
  el.textContent = ''; el.classList.add('reels'); el.setAttribute('aria-label', value); el._slots = []; el._blur = blur;
  [...String(value)].forEach((ch) => {
    if (/\d/.test(ch)) {
      const slot = document.createElement('span'); slot.className = 'reel'; slot.setAttribute('aria-hidden', 'true');
      const strip = document.createElement('span'); strip.className = 'reel__strip';
      strip.innerHTML = Array.from({ length: 20 }, (_, k) => `<span>${k % 10}</span>`).join('');
      slot.appendChild(strip); el.appendChild(slot);
      const d = Number(ch), s = { strip, p: d, last: d, blur };
      el._slots.push(s); setReel(s, d);
    } else {
      const s = document.createElement('span'); s.className = 'reel__sym'; s.textContent = ch; s.setAttribute('aria-hidden', 'true'); el.appendChild(s);
    }
  });
}
function setReel(s, p) {
  const m = ((p % 10) + 10) % 10;
  s.strip.style.transform = `translateY(${-m}em)`;
  const speed = Math.abs(p - s.last); s.last = p; s.p = p;
  const b = Math.min(speed * 0.8, 0.4);
  s.strip.style.textShadow = b > 0.02 ? `0 ${b.toFixed(3)}em 0 ${s.blur}, 0 ${(-b).toFixed(3)}em 0 ${s.blur}` : 'none';
}
function rollReels(el, value, { dur = 2.2, stagger = 0.09, delay = 0, laps = 1 } = {}) {
  if (!el || !el._slots) return;
  if (!el._slots || el._slots.length !== String(value).replace(/\D/g, '').length) buildReels(el, value, el._blur);
  el.setAttribute('aria-label', value);
  const digits = [...String(value)].filter((c) => /\d/.test(c)).map(Number);
  el._slots.forEach((s, k) => {
    const d = digits[k] ?? 0, cur = s.p, m = ((cur % 10) + 10) % 10;
    let target;
    if (laps) target = Math.floor(cur / 10) * 10 + laps * 10 + d;
    else { let delta = ((d - Math.round(m)) % 10 + 10) % 10; if (delta > 5) delta -= 10; target = Math.round(cur) + delta; }
    if (RM) { setReel(s, target); s.last = target; setReel(s, target); return; }
    const o = { p: cur };
    gsap.to(o, { p: target, duration: dur, ease: 'expo.out', delay: delay + k * stagger, overwrite: true, onUpdate: () => setReel(s, o.p), onComplete: () => { s.last = target; setReel(s, target); } });
  });
}
/* Libellé qui bascule verticalement */
function flipText(el, text) {
  if (el.textContent === text) return;
  if (RM) { el.textContent = text; return; }
  gsap.timeline().to(el, { rotateX: 90, duration: 0.18, ease: 'power2.in' }).add(() => { el.textContent = text; }).fromTo(el, { rotateX: -90 }, { rotateX: 0, duration: 0.5, ease: 'expo.out' });
}

/* ---------------------------------------------------------
   VOLET « DITHER » : la signature de transition.
   Une trame ordonnée (matrice de Bayer 4×4) recouvre l'écran en diagonale ;
   les pixels qui viennent de s'allumer sont jaunes, comme un front de balayage.
   --------------------------------------------------------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
const Dither = {
  cv: $('#dither'), ctx: null, w: 0, h: 0,
  init() { this.ctx = this.cv.getContext('2d'); this.resize(); },
  resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    this.w = innerWidth; this.h = innerHeight;
    this.cv.width = this.w * dpr; this.cv.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },
  play(phase, { color = '#861D17', edge = '#FDE417', dur = 0.75 } = {}) {
    const { ctx, w, h } = this;
    if (RM) {
      return new Promise((res) => {
        const o = { a: phase === 'cover' ? 0 : 1 };
        gsap.to(o, { a: phase === 'cover' ? 1 : 0, duration: 0.25, onUpdate: () => { ctx.clearRect(0, 0, w, h); ctx.globalAlpha = o.a; ctx.fillStyle = color; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }, onComplete: res });
      });
    }
    const cell = Math.ceil(Math.max(w, h) / 34), cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    return new Promise((res) => {
      const o = { p: 0 };
      gsap.to(o, {
        p: 1, duration: dur, ease: 'power2.inOut',
        onUpdate: () => {
          ctx.clearRect(0, 0, w, h);
          const front = lerp(-0.4, 1.4, o.p), body = new Path2D(), fresh = new Path2D();
          for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
              const th = (i / cols) * 0.72 + (j / rows) * 0.28 + (BAYER[(j % 4) * 4 + (i % 4)] - 0.5) * 0.34;
              const on = phase === 'cover' ? th < front : th >= front;
              if (!on) continue;
              const near = Math.abs(front - th) < 0.07;
              (near ? fresh : body).rect(i * cell, j * cell, cell + 0.6, cell + 0.6);
            }
          }
          ctx.fillStyle = color; ctx.fill(body);
          ctx.fillStyle = edge; ctx.fill(fresh);
        },
        onComplete: () => { ctx.clearRect(0, 0, w, h); if (phase === 'cover') { ctx.fillStyle = color; ctx.fillRect(0, 0, w, h); } res(); },
      });
    });
  },
};

/* ---------------------------------------------------------
   VISIONNEUSE « DENOISE » de la page projet.
   L'écran courant se noie dans un bruit aux couleurs de la palette,
   puis le suivant en émerge pas à pas, en blocs de plus en plus fins.
   --------------------------------------------------------- */
const NOISE_COLS = [[134, 29, 23], [210, 55, 47], [253, 228, 23], [250, 250, 250], [52, 10, 8]];
const NOISE_W = [0.34, 0.3, 0.18, 0.1, 0.08];
class Stage {
  constructor() {
    this.fig = $('#stage'); this.cv = $('#stageCv'); this.ctx = this.cv.getContext('2d');
    this.small = document.createElement('canvas'); this.sctx = this.small.getContext('2d');
    this.noise = document.createElement('canvas'); this.noise.width = 96; this.noise.height = 60; this.nctx = this.noise.getContext('2d');
    this.label = $('#stageStep'); this.thumbs = $('#stageThumbs'); this.count = $('#stageCount'); this.total = $('#stageTotal');
    this.imgs = []; this.i = 0; this.trans = null; this.elapsed = 0; this.dur = 4.6; this.paused = false; this.lastK = -1;
    // l'anneau était l'autre bouton pause: retiré. La minuterie reste, sans sa trace dessinée.
    this.ring = { head: null, tail: null, track: null, p: 0, out: 1, tailEnd: 0 };
    this.held = false;
    this.fig.addEventListener('pointerenter', () => { this.paused = true; });
    this.fig.addEventListener('pointerleave', () => { this.paused = false; });
    $('#sheet').addEventListener('focusin', (e) => { this.paused = !!e.target.closest('.stage__thumbs'); });
    this.fig.addEventListener('click', () => this.next());
    buildReels(this.count, '01');
  }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2), r = this.fig.getBoundingClientRect();
    this.w = r.width; this.h = r.height;
    this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  async set(p, start = 0) {
    this.p = p; this.i = clamp(start, 0, p.frames - 1); this.trans = null; this.elapsed = 0; this.ring.p = 0; this.ring.tailEnd = 0;
    this.imgs = Array(p.frames).fill(null);
    buildReels(this.count, pad2(this.i + 1));
    this.thumbs.innerHTML = '';
    for (let n = 1; n <= p.frames; n++) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Screen ${n} of ${p.frames}`);
      const im = document.createElement('img'); im.alt = ''; setImg(im, framePath(p.id, n));
      b.appendChild(im); b.addEventListener('click', () => this.go(n - 1)); this.thumbs.appendChild(b);
    }
    this.mark();
    $('#stageImg').alt = `A screen of ${p.name}`;
    this.resize();
    const s0 = this.i, first = await loadFrame(p.id, s0 + 1); if (this.p === p) this.imgs[s0] = first;
    for (let n = 1; n <= p.frames; n++) if (n !== s0 + 1) loadFrame(p.id, n).then((im) => { if (this.p === p) this.imgs[n - 1] = im; });
  }
  mark() { [...this.thumbs.children].forEach((b, k) => { b.classList.toggle('is-on', k === this.i); b.setAttribute('aria-current', k === this.i ? 'true' : 'false'); }); }
  next() { if (this.p) this.go((this.i + 1) % this.p.frames); }
  prev() { if (this.p) this.go((this.i - 1 + this.p.frames) % this.p.frames); }
  go(n) {
    if (this.trans || n === this.i || !this.imgs[n]) return;
    this.trans = { from: this.i, to: n, p: 0 }; this.lastK = -1;
    gsap.to(this.trans, { p: 1, duration: RM ? 0.4 : 1.25, ease: 'none', onComplete: () => { this.i = n; this.trans = null; this.label.classList.remove('is-on'); } });
    this.i = n; this.mark(); this.i = this.trans.from;
    rollReels(this.count, pad2(n + 1), { dur: 1.1, stagger: 0.06, laps: 0 });
    this.ring.tailEnd = clamp(this.ring.p, 0, 1);
    gsap.fromTo(this.ring, { out: 0 }, { out: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
    this.elapsed = 0; this.ring.p = 0;
  }
  regenNoise() {
    const d = this.nctx.createImageData(96, 60), a = d.data;
    for (let k = 0; k < a.length; k += 4) {
      let r = Math.random(), c = 0;
      while (c < NOISE_W.length - 1 && r > NOISE_W[c]) { r -= NOISE_W[c]; c++; }
      const col = NOISE_COLS[c]; a[k] = col[0]; a[k + 1] = col[1]; a[k + 2] = col[2]; a[k + 3] = 255;
    }
    this.nctx.putImageData(d, 0, 0);
  }
  pixelate(img, b) {
    const { ctx, w, h } = this;
    if (b <= 1) { drawCover(ctx, img, 0, 0, w, h); return; }
    const sw = Math.max(1, Math.ceil(w / b)), sh = Math.max(1, Math.ceil(h / b));
    this.small.width = sw; this.small.height = sh;
    drawCover(this.sctx, img, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(this.small, 0, 0, sw, sh, 0, 0, sw * b, sh * b); ctx.imageSmoothingEnabled = true;
  }
  drawRing() {
    const r = this.ring;
    if (!r.head) return;
    r.head.style.strokeDasharray = `${clamp(r.p, 0, 1)} 1`;
    const a = r.out * r.tailEnd, len = Math.max(r.tailEnd - a, 0);
    r.tail.style.strokeDasharray = `${len} 1`; r.tail.style.strokeDashoffset = `${-a}`; r.tail.style.opacity = len > 0.002 ? 1 : 0;
  }
  render(dt) {
    if (!Sheet.isOpen || !this.p) return;
    const { ctx, w, h } = this;
    if (!this.trans && !this.paused && !this.held && !document.hidden && this.imgs[(this.i + 1) % this.p.frames]) {
      this.elapsed += dt; this.ring.p = this.elapsed / this.dur;
      if (this.ring.p >= 1) this.next();
    }
    this.drawRing();
    ctx.fillStyle = '#861D17'; ctx.fillRect(0, 0, w, h);
    if (!this.trans) { drawCover(ctx, this.imgs[this.i], 0, 0, w, h); return; }
    const from = this.imgs[this.trans.from], to = this.imgs[this.trans.to];
    if (RM) { drawCover(ctx, from, 0, 0, w, h); ctx.globalAlpha = this.trans.p; drawCover(ctx, to, 0, 0, w, h); ctx.globalAlpha = 1; return; }
    // 6 pas pour noyer l'image, 14 pour en faire émerger la suivante
    const N = 20, k = Math.min(N, Math.floor(this.trans.p * N)), fwd = k < 6;
    const s = fwd ? k / 6 : 1 - (k - 6) / 14;
    this.pixelate(fwd ? from : to, Math.max(1, Math.round(1 + s * s * 40)));
    if (s > 0.01) {
      if (k !== this.lastK) this.regenNoise();
      ctx.globalAlpha = Math.min(1, s * 1.08); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.noise, 0, 0, w, h); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1;
    }
    if (k !== this.lastK) {
      this.label.textContent = fwd ? `adding noise · ${pad2(k + 1)}/06` : `denoising · step ${pad2(k - 5)}/14`;
      this.label.classList.add('is-on'); this.lastK = k;
    }
  }
}

/* ---------------------------------------------------------
   RUBAN WebGL des projets (Three.js)
   Courbe en S en profondeur, cabrage et essorage à la vitesse,
   survol qui creuse le centre, carte qui devient la page projet.
   --------------------------------------------------------- */
const VERT = /* glsl */`
uniform vec2 u_size; uniform vec3 u_center; uniform float u_W; uniform float u_vel; uniform float u_hover;
uniform float u_flip; uniform vec2 u_view; uniform float u_small; uniform float u_inset;
varying vec2 vUv; varying float vDepth; varying float vSlope; varying float vEdge;
#define PI 3.14159265
float sCurve(float q){ return -sin(PI * (q + 0.18)) * exp(-1.2 * q * q); }
float bowl(float q){ return -0.9 * q * q * exp(-0.4 * q * q); }
float ramp(float q){ float s = clamp(q, -1.0, 1.0); return 1.5 * s - 0.5 * s * s * s; }
float depthAt(float q, float D){ return D * mix(sCurve(q), bowl(q), u_small) - 0.12 * u_W * ramp(q) * (1.0 - u_small); }
void main(){
  vUv = uv;
  vec2 lp = position.xy * u_size;
  float wx = lp.x + u_center.x;
  float q = wx / u_W;
  float V = u_vel; float aV = abs(V);
  float D = u_W * 0.2 * (1.0 + 1.1 * aV);
  float z = depthAt(q, D);
  float e = 0.01;
  vSlope = (depthAt(q + e, D) - depthAt(q - e, D)) / (2.0 * e * u_W);
  vec2 c = uv - 0.5;
  z -= u_hover * (1.0 - 4.0 * c.x * c.x) * (1.0 - 4.0 * c.y * c.y) * u_size.y * 0.09;
  float wr = sign(q) * 1.15 * V * smoothstep(0.3, 0.95, abs(q));
  float y = lp.y * cos(wr);
  z += lp.y * sin(wr);
  float left = 1.0 - smoothstep(-0.95, 0.1, q);
  y += aV * left * u_W * 0.05;
  z += aV * left * u_W * 0.14;
  vec3 ribbon = vec3(wx, u_center.y + y, z);
  vec3 sheet = vec3(position.x * (u_view.x - 2.0 * u_inset), position.y * (u_view.y - 2.0 * u_inset), 0.0);
  vec3 p = mix(ribbon, sheet, u_flip);
  vDepth = z * (1.0 - u_flip);
  vEdge = q;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const FRAG = /* glsl */`
uniform sampler2D u_tex; uniform vec2 u_size; uniform vec2 u_view; uniform float u_flip; uniform float u_alpha;
uniform float u_radius; uniform float u_W; uniform vec3 u_bg; uniform vec3 u_wash; uniform float u_inset; uniform float u_focus;
varying vec2 vUv; varying float vDepth; varying float vSlope; varying float vEdge;
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main(){
  vec2 full = u_view - 2.0 * u_inset;
  vec2 size = mix(u_size, full, u_flip);
  vec2 p = (vUv - 0.5) * size;
  float d = sdBox(p, size * 0.5, u_radius);
  float aa = max(fwidth(d), 0.5);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  float ta = u_size.x / u_size.y, ca = size.x / size.y;
  vec2 uv = vUv - 0.5;
  if (ca > ta) uv.y *= ta / ca; else uv.x *= ca / ta;
  vec3 col = texture2D(u_tex, uv + 0.5).rgb;
  float far = clamp(-vDepth / (u_W * 0.28), 0.0, 1.0);
  col = mix(col, u_bg, far * 0.62);
  vec3 n = normalize(vec3(-vSlope, 0.0, 1.0));
  vec3 h = normalize(vec3(-0.6, 0.0, 1.8));
  col += pow(max(dot(n, h), 0.0), 60.0) * 0.2 * (1.0 - u_flip);
  float edge = 1.0 - smoothstep(1.2, 1.5, abs(vEdge));
  col = mix(col, u_wash, smoothstep(0.12, 0.72, u_flip));
  float ring = u_focus * (1.0 - smoothstep(0.0, aa, abs(d + 7.0) - 3.0)) * (1.0 - u_flip);
  col = mix(col, vec3(0.992, 0.894, 0.09), ring);
  gl_FragColor = vec4(col, mask * u_alpha * mix(edge, 1.0, u_flip));
}`;
const FLOOR_VERT = /* glsl */`
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FLOOR_FRAG = /* glsl */`
uniform float u_alpha; uniform float u_cell;
varying vec3 vW;
void main(){
  vec2 g = vW.xz / u_cell;
  vec2 gr = abs(fract(g - 0.5) - 0.5) / fwidth(g);
  float line = 1.0 - min(min(gr.x, gr.y), 1.0);
  float fade = smoothstep(-2600.0, -150.0, vW.z) * (1.0 - smoothstep(120.0, 260.0, vW.z));
  float la = line * 0.16 * fade;
  float contact = exp(-abs(vW.z + 20.0) / 110.0) * 0.34 * (1.0 - smoothstep(0.0, 1.0, abs(vW.x) / 2600.0));
  vec3 col = la > contact * 0.3 ? vec3(0.992, 0.894, 0.09) : vec3(0.2, 0.03, 0.02);
  gl_FragColor = vec4(col, max(la, contact) * u_alpha);
}`;

async function cardTexture(T, p, i, n) {
  const W = 1280, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#D2372F'; x.fillRect(0, 0, W, H);
  const IW = W - 64, IH = IW / 1.6;
  x.save(); roundRect(x, 32, 32, IW, IH, 18); x.clip();
  x.fillStyle = '#861D17'; x.fillRect(32, 32, IW, IH);
  drawCover(x, await loadFrame(p.id, 1), 32, 32, IW, IH);
  x.restore();
  const cond = 'fontStretch' in x;
  x.textBaseline = 'alphabetic';
  x.font = "400 26px Inter, system-ui, sans-serif";
  x.fillStyle = '#FAFAFA'; x.textAlign = 'right'; x.fillText(p.kind, W - 40, IH + 84);
  x.textAlign = 'left';
  if (cond) x.fontStretch = 'condensed';
  if ('letterSpacing' in x) x.letterSpacing = '-3px';
  x.font = `700 ${cond ? 128 : 100}px Anton, Impact, sans-serif`; x.fillStyle = '#FAFAFA';
  x.fillText(p.name, 34, H - 44);
  if ('letterSpacing' in x) x.letterSpacing = '0px';
  if (cond) x.fontStretch = 'normal';
  const tex = new T.CanvasTexture(c);
  tex.anisotropy = 8; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true;
  return tex;
}

class Ribbon {
  constructor(T, root) {
    this.T = T; this.root = root; this.cards = $$('.rcard', root);
    T.ColorManagement.enabled = false;
    const r = this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setClearColor(0x000000, 0);
    r.outputColorSpace = T.LinearSRGBColorSpace;
    this.cv = r.domElement; this.cv.className = 'gl'; this.cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(this.cv);
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(40, 1, 1, 20000);
    this.geo = new T.PlaneGeometry(1, 1, 64, 24);
    this.items = []; this.x = 0; this.tx = 0; this.px = 0; this.V = 0;
    this.busy = false; this.dragging = false; this.hovered = null; this.drawn = false; this.ready = false;
    this.resize();
  }
  async build() {
    await document.fonts.ready;
    await Promise.all([document.fonts.load("700 120px 'Instrument Sans'"), document.fonts.load("500 26px 'Geist Mono'")]).catch(() => {});
    const T = this.T;
    const texes = await Promise.all(PROJECTS.map((p, i) => cardTexture(T, p, i, PROJECTS.length)));
    for (let k = 0; k < 2; k++) PROJECTS.forEach((p, i) => this.items.push(this.makeCard(texes[i], p, i)));
    this.floor = new T.Mesh(new T.PlaneGeometry(9000, 3000), new T.ShaderMaterial({
      uniforms: { u_alpha: { value: 0 }, u_cell: { value: 74 } }, vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG,
      transparent: true, depthTest: false, depthWrite: false,
    }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.renderOrder = 0; this.floor.frustumCulled = false;
    this.scene.add(this.floor);
    this.items.forEach((it) => { it.u.u_alpha.value = 0; });
    let bad = false;
    this.renderer.debug.onShaderError = () => { bad = true; };
    this.layout(); this.renderer.compile(this.scene, this.cam);
    if (bad) { this.cv.remove(); throw new Error('shader refusé'); }
    this.bind();
    document.documentElement.classList.add('has-gl');
    this.ready = true;
  }
  // L'arrivée : les cartes déboulent de la droite, la vitesse les fait cabrer puis elles se posent.
  arrive(delay = 0) {
    this.x = this.px = innerWidth * 1.5; this.tx = 0;
    gsap.to(this.floor.material.uniforms.u_alpha, { value: 1, duration: 1.2, ease: 'power2.out', delay: delay + 0.3 });
    this.items.forEach((it) => gsap.to(it.u.u_alpha, { value: 1, duration: 0.6, delay }));
  }
  makeCard(tex, p, i) {
    const T = this.T;
    const mat = new T.ShaderMaterial({
      uniforms: {
        u_tex: { value: tex }, u_size: { value: new T.Vector2(1, 1) }, u_center: { value: new T.Vector3() }, u_W: { value: 1 },
        u_vel: { value: 0 }, u_hover: { value: 0 }, u_flip: { value: 0 }, u_view: { value: new T.Vector2(1, 1) }, u_alpha: { value: 1 },
        u_small: { value: 0 }, u_radius: { value: 20 }, u_inset: { value: 0 }, u_focus: { value: 0 },
        u_bg: { value: new T.Color('#861D17') }, u_wash: { value: new T.Color('#D2372F') },
      },
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    });
    mat.extensions = { derivatives: true };
    const mesh = new T.Mesh(this.geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 1;
    this.scene.add(mesh);
    return { mesh, u: mat.uniforms, p, i, base: 0, sx: 0, push: 0 };
  }
  layout() {
    const vw = innerWidth, small = vw < 760, rh = this.root.getBoundingClientRect().height;
    this.small = small;
    this.cw = small ? vw * 0.74 : clamp(vw * 0.3, 300, 500);
    this.cw = Math.min(this.cw, (rh - 70) * 1.25);
    this.ch = this.cw / 1.25; this.gap = small ? 16 : 28;
    this.step = this.cw + this.gap; this.total = this.items.length * this.step;
    this.items.forEach((it, k) => {
      it.base = k * this.step;
      it.u.u_size.value.set(this.cw, this.ch); it.u.u_small.value = small ? 1 : 0; it.u.u_radius.value = small ? 16 : 20;
    });
  }
  resize() {
    const vw = innerWidth, vh = innerHeight;
    this.vw = vw; this.vh = vh;
    this.renderer.setSize(vw, vh, false);
    this.cam.aspect = vw / vh;
    this.cam.position.set(0, 0, (vh / 2) / Math.tan(this.T.MathUtils.degToRad(this.cam.fov / 2)));
    this.cam.updateProjectionMatrix();
    if (this.items.length) this.layout();
  }
  itemAt(clientX, clientY) {
    const rect = this.root.getBoundingClientRect(), cy = rect.top + (rect.height - 34) / 2;
    if (Math.abs(clientY - cy) > this.ch / 2 + 10) return null;
    const px = clientX - this.vw / 2;
    return this.items.find((it) => Math.abs(it.sx - px) < this.cw / 2) || null;
  }
  setHover(it) {
    if (it === this.hovered) return;
    if (this.hovered) gsap.to(this.hovered.u.u_hover, { value: 0, duration: 0.5, ease: 'expo.out', overwrite: true });
    this.hovered = it;
    if (it && !RM) gsap.to(it.u.u_hover, { value: 1, duration: 0.5, ease: 'expo.out', overwrite: true });
  }
  bind() {
    const root = this.root;
    let lastX = 0, lastT = 0, vel = 0, moved = 0;
    root.addEventListener('pointerdown', (e) => {
      if (this.busy || e.button !== 0) return;
      this.dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); vel = 0;
      root.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove', (e) => {
      if (this.dragging) {
        const dx = e.clientX - lastX, now = performance.now();
        this.tx += dx * 1.15; moved += Math.abs(dx);
        vel = dx / Math.max(1, now - lastT) * 16; lastX = e.clientX; lastT = now;
      } else if (FINE && !this.busy) this.setHover(this.itemAt(e.clientX, e.clientY));
    });
    const end = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      if (moved < 6) { const it = this.itemAt(e.clientX, e.clientY); if (it) this.open(it); }
      else this.tx += vel * 16;
    };
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
    root.addEventListener('pointerleave', () => { if (!this.dragging) this.setHover(null); });
    root.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { e.preventDefault(); this.tx -= (e.deltaX || e.deltaY) * 1.1; }
    }, { passive: false });
    // Clavier : la carte qui reçoit le focus vient au centre, Entrée l'ouvre
    this.cards.forEach((card) => {
      const ci = byId(card.dataset.id);
      const nearest = () => this.items.filter((it) => it.i === ci).sort((a, b) => Math.abs(a.sx) - Math.abs(b.sx))[0];
      card.addEventListener('focus', () => { const it = nearest(); if (it) { this.tx -= it.sx; this.setHover(it); this.focused = it; it.u.u_focus.value = 1; } });
      card.addEventListener('blur', () => { this.setHover(null); if (this.focused) this.focused.u.u_focus.value = 0; this.focused = null; });
      card.addEventListener('click', (e) => { e.preventDefault(); const it = nearest(); if (it) this.open(it); });
    });
  }
  open(it) {
    if (this.busy || Sheet.isOpen) return;
    this.busy = true; this.active = it; this.setHover(null);
    this.cv.style.zIndex = 65; it.mesh.renderOrder = 10;
    lockScroll(true);
    this.items.forEach((o) => {
      if (o === it) return;
      gsap.to(o, { push: 1, duration: 1, ease: maison });
      gsap.to(o.u.u_alpha, { value: 0.25, duration: 0.6 });
    });
    gsap.to(this.floor.material.uniforms.u_alpha, { value: 0, duration: 0.4 });
    gsap.to(it.u.u_radius, { value: 0, duration: RM ? 0.3 : 1, ease: RM ? 'none' : maison });
    gsap.to(it.u.u_flip, { value: 1, duration: RM ? 0.3 : 1, ease: RM ? 'none' : maison });
    gsap.delayedCall(RM ? 0.3 : 0.62, () => Sheet.open(it.p.id, { from: 'ribbon' }));
  }
  close(instant = false) {
    const it = this.active; if (!it) return;
    const d = instant ? 0 : 1;
    const done = () => { it.mesh.renderOrder = 1; this.busy = false; this.cv.style.zIndex = ''; this.active = null; lockScroll(false); };
    gsap.to(it.u.u_flip, { value: 0, duration: RM ? 0.3 * d : d, ease: RM ? 'none' : maison, onComplete: done });
    gsap.to(it.u.u_radius, { value: this.small ? 16 : 20, duration: d, ease: maison });
    this.items.forEach((o) => {
      if (o === it) return;
      gsap.to(o, { push: 0, duration: d, ease: maison });
      gsap.to(o.u.u_alpha, { value: 1, duration: 0.8 * d, delay: 0.2 * d });
    });
    gsap.to(this.floor.material.uniforms.u_alpha, { value: 1, duration: 0.8 * d, delay: 0.4 * d });
  }
  update() {
    if (!this.ready) return;
    const rect = this.root.getBoundingClientRect();
    const visible = rect.bottom > -150 && rect.top < this.vh + 150;
    if (Sheet.covering) return;
    if (!visible && !this.busy) { if (this.drawn) { this.renderer.clear(); this.drawn = false; } return; }
    if (!this.busy && !this.dragging) this.tx -= scroll.d * 0.45;
    this.x += (this.tx - this.x) * (this.dragging ? 0.35 : 0.075);
    const v = this.x - this.px; this.px = this.x;
    let Vt = Math.tanh(v / 38); Vt *= Math.abs(Vt);
    this.V += (Vt - this.V) * 0.12;
    if (RM) this.V = 0;
    const cy = -(rect.top + (rect.height - 34) / 2 - this.vh / 2);
    const W = this.vw / 2, half = this.total / 2;
    this.items.forEach((it) => {
      let x = ((it.base + this.x + half) % this.total + this.total) % this.total - half;
      x += Math.sign(x || 1) * it.push * this.vw * 0.55;
      it.sx = x;
      it.u.u_center.value.set(x, cy, 0);
      it.u.u_W.value = W; it.u.u_vel.value = this.V; it.u.u_view.value.set(this.vw, this.vh);
    });
    this.floor.position.set(0, cy - this.ch / 2 - 34, -1250);
    this.renderer.render(this.scene, this.cam); this.drawn = true;
  }
}


/* ---------------------------------------------------------
   PAGE PROJET (la carte ou la vignette devient cette page)
   --------------------------------------------------------- */
let stage = null;
const Sheet = {
  el: $('#sheet'), isOpen: false, covering: false, from: null, idx: 0, lastFocus: null, busy: false,
  fill(i, frame = 0) {
    const p = PROJECTS[i]; this.idx = i;
    setText($('#sheetTitle'), p.name);
    $('#sheetKind').innerHTML = `<span>${p.kind}</span><span>${p.year}</span>`;
    setText($('#sheetClaim'), p.claim);
    $('#sheetBody').innerHTML = p.body.map((t) => `<p>${t}</p>`).join('');
    $('#sheetStack').innerHTML = p.stack + (p.details ? `<span class="sheet__details">${p.details}</span>` : '');
    const acts = $('#sheetActions');
    acts.innerHTML = `<a class="pill pill--yellow" href="${p.live}" target="_blank" rel="noopener" data-arrow>${p.cta}</a>`
      + (p.source ? `<a class="pill pill--paper" href="${p.source}" target="_blank" rel="noopener" data-arrow>Voir le code source</a>` : '');
    $$('.pill', acts).forEach(buildPill);
    const nx = PROJECTS[(i + 1) % PROJECTS.length];
    $('#sheetNextName').textContent = nx.name;
    stage?.set(p, frame);
  },
  prime() {
    // états de départ posés AVANT d'afficher la page, sinon le contenu clignote une image
    gsap.set(['#sheetKind', '#sheetBody p', '#sheetStack', '#sheetActions', '.stage__bar'], { opacity: 0, y: 22 });
    gsap.set('.sheet__close', { opacity: 0, scale: 0.6 });
    if (!RM) gsap.set('#stage', { clipPath: 'inset(50% 50% 50% 50% round 999px)' });
  },
  play() {
    requestAnimationFrame(() => {
      stage?.resize();
      reveal($('#sheetTitle'), { delay: 0.05, stagger: 0.06 });
      reveal($('#sheetClaim'), { delay: 0.3, dur: 1.1, stagger: 0.06, lag: 0.01 });
      gsap.fromTo(['#sheetKind'], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', delay: 0.2 });
      gsap.fromTo(['#sheetBody p', '#sheetStack', '#sheetActions', '.stage__bar'], { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.42 });
      gsap.fromTo('.sheet__close', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out', delay: 0.2 });
      openBox($('#stage'), 0.12);
    });
  },
  async open(id, { from = 'link', frame = 0 } = {}) {
    const i = byId(id); if (i < 0 || this.isOpen || this.busy) return;
    this.busy = true; this.from = from; this.lastFocus = document.activeElement;
    lockScroll(true);
    if (from === 'link') await Dither.play('cover');
    this.fill(i, frame); this.prime();
    this.el.hidden = false; $('.sheet__scroll', this.el).scrollTop = 0; gsap.set($('.sheet__scroll', this.el), { opacity: 1 });
    this.isOpen = true; this.covering = true;
    $$('main, #nav').forEach((el) => { el.inert = true; });
    this.play();
    $('.sheet__close', this.el).focus({ preventScroll: true });
    if (from === 'link') await Dither.play('reveal');
    this.busy = false;
  },
  async next() {
    if (!this.isOpen || this.busy) return;
    this.busy = true;
    await Dither.play('cover', { dur: 0.65 });
    // l'origine (ruban ou index) est remise en place sous le volet
    if (this.from === 'ribbon' && ribbon) ribbon.close(true);
    if (this.from === 'index' && work) work.unblast(true);
    this.from = 'link';
    this.fill((this.idx + 1) % PROJECTS.length); this.prime();
    $('.sheet__scroll', this.el).scrollTop = 0;
    this.play();
    await Dither.play('reveal', { dur: 0.65 });
    this.busy = false;
  },
  async close() {
    if (!this.isOpen || this.busy) return;
    this.busy = true;
    const from = this.from;
    if (from === 'link') {
      await Dither.play('cover');
      this.finish();
      await Dither.play('reveal');
    } else {
      gsap.to('.sheet__close', { opacity: 0, duration: 0.2 });
      await gsap.to($('.sheet__scroll', this.el), { opacity: 0, duration: 0.3, ease: 'power1.out' });
      this.finish();
    }
    this.busy = false;
  },
  finish() {
    const from = this.from;
    this.el.hidden = true; this.isOpen = false; this.covering = false;
    $$('main, #nav').forEach((el) => { el.inert = false; });
    lockScroll(false);
    if (from === 'ribbon' && ribbon) ribbon.close();
    if (from === 'index' && work) work.unblast();
    this.lastFocus?.focus?.({ preventScroll: true });
  },
};

/* ---------------------------------------------------------
   LE TRAVAIL : index, vignette qui suit le curseur (avec retard, inclinée
   dans le sens du trajet, captures qui défilent), contre-atténuation,
   lignes qui s'écartent du curseur, « blast » au clic, filtre.
   --------------------------------------------------------- */
class WorkIndex {
  constructor() {
    this.sec = $('#work'); this.ul = $('#index');
    this.rows = $$('li', this.ul).map((li) => ({ li, a: $('a', li), name: $('.index__name', li), id: $('a', li).dataset.id, cy: 0, h: 0, on: false }));
    this.vig = $('#vignette'); this.card = $('.vignette__card'); this.wash = $('.vignette__wash');
    this.imgs = [$('.vignette__a'), $('.vignette__b')]; this.front = 0;
    this.imgs.forEach((im) => setImg(im, framePath(this.rows[0].id, 1)));
    this.pos = { x: innerWidth / 2, y: innerHeight / 2 }; this.t = { ...this.pos }; this.prev = { ...this.pos };
    this.rot = { x: 0, y: 0, z: 0 }; this.shown = false; this.active = null; this.blasting = false; this.inside = false;
    this.frame = 1; this.since = 0;
    this.rows.forEach((r) => r.a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); this.blast(r); }));
    if (!FINE) return;
    this.ul.addEventListener('pointerenter', () => { this.inside = true; this.measure(); });
    this.ul.addEventListener('pointermove', (e) => {
      if (this.blasting) return;
      this.t.x = e.clientX; this.t.y = e.clientY;
      const a = e.target.closest('a'); const r = a && this.rows.find((o) => o.a === a);
      if (r) this.activate(r, e);
    });
    this.ul.addEventListener('pointerleave', () => { this.inside = false; if (!this.blasting) this.hide(); });
    addEventListener('scroll', () => { if (this.shown && !this.blasting) this.hide(); }, { passive: true });
    gsap.ticker.add((t, dt) => this.tick(dt / 1000));
  }
  measure() {
    this.rows.forEach((r) => { gsap.set(r.name, { x: 0, y: 0, skewX: 0 }); r.on = false; });
    this.rows.forEach((r) => { const b = r.name.getBoundingClientRect(); r.cy = b.top + b.height / 2 + scrollY; r.h = b.height; r.l = b.left; r.r = b.right; });
  }
  show(path) {
    const back = this.imgs[1 - this.front], frontImg = this.imgs[this.front];
    setImg(back, path); back.style.zIndex = 1; frontImg.style.zIndex = 0;
    const fade = () => gsap.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out', overwrite: true });
    if (back.complete && back.naturalWidth) fade(); else back.onload = fade;
    this.front = 1 - this.front;
  }
  activate(r, e) {
    if (r === this.active) return;
    this.active?.a.classList.remove('is-active');
    this.active = r; r.a.classList.add('is-active');
    this.frame = 1; this.since = 0; this.show(framePath(r.id, 1));
    if (!this.shown) {
      this.shown = true;
      this.pos.x = this.prev.x = e.clientX; this.pos.y = this.prev.y = e.clientY;
      gsap.fromTo(this.card, { scale: 0, borderRadius: 120 }, { scale: 1, borderRadius: 14, duration: RM ? 0.01 : 0.6, ease: 'power2.out', overwrite: 'auto' });
    }
  }
  hide() {
    if (!this.shown) return;
    this.shown = false; this.active?.a.classList.remove('is-active'); this.active = null;
    gsap.to(this.card, { scale: 0, borderRadius: 120, duration: 0.3, ease: 'power1.out', overwrite: 'auto' });
    this.rows.forEach((r) => { r.name.classList.remove('is-dim'); if (r.on) { gsap.to(r.name, { x: 0, y: 0, skewX: 0, duration: 0.7, ease: 'expo.out' }); r.on = false; } });
  }
  tick(dt) {
    if (this.blasting) { this.vig.style.transform = `translate3d(${this.pos.x}px,${this.pos.y}px,0)`; return; }
    if (!this.shown && !this.inside) return;
    this.pos.x = lerp(this.pos.x, this.t.x, 0.16); this.pos.y = lerp(this.pos.y, this.t.y, 0.16);
    const vx = this.pos.x - this.prev.x, vy = this.pos.y - this.prev.y; this.prev.x = this.pos.x; this.prev.y = this.pos.y;
    const k = RM ? 0 : 1;
    this.rot.y = lerp(this.rot.y, clamp(vx * 1.1, -18, 18) * k, 0.12);
    this.rot.x = lerp(this.rot.x, clamp(-vy * 1.1, -14, 14) * k, 0.12);
    this.rot.z = lerp(this.rot.z, clamp(vx * 0.22, -6, 6) * k, 0.12);
    this.vig.style.transform = `translate3d(${this.pos.x}px,${this.pos.y}px,0)`;
    gsap.set(this.card, { rotationY: this.rot.y, rotationX: this.rot.x, rotationZ: this.rot.z });
    if (!this.shown) return;
    // les captures du projet défilent dans la vignette
    this.since += dt;
    if (this.active && this.since > 0.9) {
      const p = PROJECTS[byId(this.active.id)]; this.since = 0;
      this.frame = this.frame % p.frames + 1; this.show(framePath(p.id, this.frame));
    }
    const cr = this.card.getBoundingClientRect(), R = 200;
    this.rows.forEach((r) => {
      const cy = r.cy - scrollY;
      const under = r !== this.active && r.r > cr.left && r.l < cr.right && cy + r.h / 2 > cr.top && cy - r.h / 2 < cr.bottom;
      r.name.classList.toggle('is-dim', under);
      if (RM) return;
      // les lignes proches s'écartent du curseur et penchent selon sa position
      const dy = cy - this.t.y, d = Math.abs(dy);
      if (d < R || r === this.active) {
        const f = r === this.active ? 1 : (1 - d / R) ** 2;
        gsap.set(r.name, { x: r === this.active ? 22 : 0, y: r === this.active ? 0 : Math.sign(dy) * f * 9, skewX: -((this.t.x - innerWidth / 2) / innerWidth) * f * 8 });
        r.on = true;
      } else if (r.on) { gsap.to(r.name, { x: 0, y: 0, skewX: 0, duration: 0.7, ease: 'expo.out' }); r.on = false; }
    });
  }
  blast(r) {
    if (!FINE || RM || !this.shown || Sheet.isOpen) { Sheet.open(r.id, { from: 'link' }); return; }
    this.blasting = true;
    document.body.appendChild(this.vig); this.vig.style.zIndex = 69;   // sort de la section pour passer devant tout
    lockScroll(true);
    const cr = this.card.getBoundingClientRect(), cy = cr.top + cr.height / 2;
    this.rows.forEach((o) => {
      const b = o.name.getBoundingClientRect(), dy = b.top + b.height / 2 - cy;
      if (o === r) gsap.to(o.name, { opacity: 0, duration: 0.25 });
      else gsap.to(o.name, { y: `+=${Math.sign(dy || 1) * 160}`, skewX: Math.sign(dy || 1) * -10, opacity: 0, duration: 0.7, ease: 'expo.out' });
    });
    const tw = innerWidth, th = innerHeight;
    gsap.to(this.pos, { x: innerWidth / 2, y: innerHeight / 2, duration: 0.9, ease: maison });
    gsap.to(this.card, { width: tw, height: th, left: -tw / 2, top: -th / 2, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1, borderRadius: 0, duration: 0.9, ease: maison });
    gsap.to(this.wash, { opacity: 1, duration: 0.45, delay: 0.15, ease: 'power1.in' });
    gsap.delayedCall(0.62, () => { lockScroll(false); Sheet.open(r.id, { from: 'index' }); });
  }
  unblast(instant = false) {
    const d = instant ? 0 : 1;
    gsap.to(this.wash, { opacity: 0, duration: 0.5 * d });
    gsap.to(this.card, {
      width: 360, height: 225, left: -180, top: -112, borderRadius: 14, scale: 0, duration: 0.8 * d, ease: maison,
      onComplete: () => { this.vig.style.zIndex = ''; this.sec.prepend(this.vig); this.blasting = false; this.shown = false; this.active?.a.classList.remove('is-active'); this.active = null; },
    });
    this.rows.forEach((o) => { o.name.classList.remove('is-dim'); o.on = false; gsap.to(o.name, { x: 0, y: 0, skewX: 0, opacity: 1, duration: 0.9 * d, ease: 'expo.out', delay: d * (0.2 + Math.random() * 0.15) }); });
  }
}

/* ---------------------------------------------------------
   LE REÇU : défilement épinglé ; le papier sort de la fente
   et chaque chiffre « s'imprime » en tournant au passage de la tête.
   --------------------------------------------------------- */
function initReceipt() {
  const sec = $('#receipt'), rc = $('#rcpt'), bars = $('#rcptBars');
  if (!sec) return;
  // code-barres déterministe
  const rnd = seeded(1501); let x = 0, svg = '';
  while (x < 300) { const w = 1 + Math.floor(rnd() * 4); svg += `<rect x="${x}" y="0" width="${w}" height="48"/>`; x += w + 1 + Math.floor(rnd() * 3); }
  bars.innerHTML = svg;
  // les chiffres sont posés en clair: le rouleau laissait lire 0123456789 dans le texte de la page
  $$('.rcpt__n', rc).forEach((el) => { el.textContent = el.dataset.num; });
  if (RM) { rc.style.setProperty('--feed', 1); return; }
  let p = 0;
  gsap.ticker.add(() => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const pinned = getComputedStyle($('.receipt__pin')).position === 'sticky';
    let target;
    if (pinned) target = clamp(-r.top / ((r.height - innerHeight) * 0.85), 0, 1);
    else { const f = $('.printer').getBoundingClientRect(); target = clamp((innerHeight * 0.95 - f.top) / (f.height * 1.1), 0, 1); }
    p = lerp(p, target, 0.14);
    // petit tremblement mécanique tant que le papier avance
    const moving = Math.abs(target - p) > 0.002;
    rc.style.setProperty('--feed', p.toFixed(4));
    rc.style.marginLeft = moving ? `${(Math.random() - 0.5) * 0.8}px` : '0px';
    // la tête d'impression : la limite basse du papier déjà sorti
  });
}

/* Panneaux de couleur : les coins arrondis se tendent quand le panneau arrive en haut */
function initPanels() {
  const panels = $$('.panel');
  gsap.ticker.add(() => {
    panels.forEach((p) => {
      const top = p.getBoundingClientRect().top;
      if (top > innerHeight || top < -50) return;
      p.style.setProperty('--pr', `${(RM ? 0 : 56 * clamp(top / (innerHeight * 0.75), 0, 1)).toFixed(1)}px`);
    });
  });
}

/* ---------------------------------------------------------
   CONTACT : pluie lente de tickets de caisse
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   Flocons de Koch : le contour est construit par récursion
   (chaque segment voit son tiers du milieu remplacé par deux
   côtés d'un triangle équilatéral), puis simplement dessiné à
   l'échelle. Trois profondeurs suffisent à les distinguer.
   --------------------------------------------------------- */
const kochCache = new Map();
function kochPath(depth) {
  if (kochCache.has(depth)) return kochCache.get(depth);
  const c = Math.cos(Math.PI / 6);
  let pts = [[0, -1], [c, 0.5], [-c, 0.5]];
  for (let d = 0; d < depth; d++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3;
      const p1 = [a[0] + dx, a[1] + dy], p3 = [a[0] + 2 * dx, a[1] + 2 * dy];
      const ang = Math.atan2(dy, dx) - Math.PI / 3, len = Math.hypot(dx, dy);
      out.push(a, p1, [p1[0] + Math.cos(ang) * len, p1[1] + Math.sin(ang) * len], p3);
    }
    pts = out;
  }
  kochCache.set(depth, pts);
  return pts;
}

class Snow {
  constructor(cv) {
    this.cv = cv; this.ctx = cv.getContext('2d'); this.visible = false;
    this.resize();
    const n = innerWidth < 760 ? 9 : 18;
    this.items = Array.from({ length: n }, () => this.spawn(true));
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '120px' }).observe(cv);
    addEventListener('resize', () => this.resize(), { passive: true });
  }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2), r = this.cv.getBoundingClientRect();
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.cv.width = this.w * dpr; this.cv.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  spawn(init) {
    return {
      x: Math.random() * this.w,
      y: init ? Math.random() * this.h : -60 - Math.random() * 160,
      r: 7 + Math.random() * 20,            // rayon du flocon
      vy: 11 + Math.random() * 22,          // chute, en px/s
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.5,
      ph: Math.random() * 6.28,             // phase de la dérive latérale
      sw: 14 + Math.random() * 20,          // amplitude de la dérive
      a: 0.10 + Math.random() * 0.16,       // discret : le texte passe devant
      d: 1 + Math.floor(Math.random() * 3), // profondeur de récursion
    };
  }
  render(dt) {
    if (!this.visible || RM) return;
    const { ctx: x, w, h } = this;
    x.clearRect(0, 0, w, h);
    for (const f of this.items) {
      f.y += f.vy * dt; f.rot += f.vr * dt; f.ph += dt * 0.6;
      if (f.y - f.r > h + 40) Object.assign(f, this.spawn(false));
      const px = f.x + Math.sin(f.ph) * f.sw;
      const pts = kochPath(f.d);
      x.save();
      x.translate(px, f.y); x.rotate(f.rot); x.scale(f.r, f.r);
      x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
      x.closePath();
      x.fillStyle = `rgba(250,250,250,${(f.a * 0.35).toFixed(3)})`; x.fill();
      x.lineWidth = 1.1 / f.r; x.lineJoin = 'round';
      x.strokeStyle = `rgba(250,250,250,${f.a.toFixed(3)})`; x.stroke();
      x.restore();
    }
  }
}

class Rain {
  constructor(cv) {
    this.cv = cv; this.ctx = cv.getContext('2d'); this.visible = false;
    this.resize();
    this.items = Array.from({ length: innerWidth < 760 ? 6 : 11 }, () => this.spawn(true));
    this.life = 0;   // la pluie dure 5 s, les derniers tickets finissent leur chute puis tout s'arrête
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(cv);
  }
  resize() {
    const dpr = Math.min(devicePixelRatio, 2), r = this.cv.getBoundingClientRect();
    this.w = r.width; this.h = r.height; this.cv.width = r.width * dpr; this.cv.height = r.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  spawn(init) {
    const wide = this.w > 960;
    return { x: wide ? this.w * (0.62 + Math.random() * 0.36) : (Math.random() < 0.5 ? Math.random() * 0.14 : 0.86 + Math.random() * 0.14) * this.w, y: init ? Math.random() * this.h : -120 - Math.random() * 200, vy: 20 + Math.random() * 30, vr: (Math.random() - 0.5) * 0.6, r: Math.random() * 6.28, s: 1.1 + Math.random() * 1.1, ph: Math.random() * 6.28, lines: 2 + Math.floor(Math.random() * 3) };
  }
  slip(x, o) {
    const W = 34, H = 52;
    x.beginPath(); x.moveTo(-W / 2, -H / 2); x.lineTo(W / 2, -H / 2); x.lineTo(W / 2, H / 2);
    for (let k = 0; k < 6; k++) { const xx = W / 2 - (k + 0.5) * (W / 6); x.lineTo(xx, H / 2 + (k % 2 ? 0 : 4)); }
    x.lineTo(-W / 2, H / 2); x.closePath();
    x.fillStyle = '#FAFAFA'; x.fill(); x.lineWidth = 1.2 / o.s; x.strokeStyle = 'rgba(134,29,23,.55)'; x.stroke();
    x.fillStyle = 'rgba(134,29,23,.5)';
    for (let k = 0; k < o.lines; k++) x.fillRect(-W / 2 + 6, -H / 2 + 9 + k * 8, k === o.lines - 1 ? 12 : W - 12, 2);
    x.fillRect(-W / 2 + 6, H / 2 - 12, W - 12, 3);
  }
  render(dt) {
    if (!this.visible || RM || this.over) return;
    const { ctx: x, w, h } = this;
    this.life += dt;
    x.clearRect(0, 0, w, h);
    this.items = this.items.filter((o) => o.y < h + 120 || this.life < 5);
    if (!this.items.length) { this.over = true; return; }
    this.items.forEach((o, k) => {
      o.vy += this.life > 5 ? 60 * dt : 0;
      o.y += o.vy * dt; o.r += o.vr * dt; o.ph += dt;
      if (o.y > h + 120 && this.life < 5) this.items[k] = this.spawn(false);
      x.save(); x.translate(o.x + Math.sin(o.ph * 0.7) * 12, o.y); x.rotate(o.r); x.scale(o.s, o.s * (1 + o.vy / 900));
      this.slip(x, o); x.restore();
    });
  }
}

/* ---------------------------------------------------------
   INTRO épinglée (inspirée de two26.studio) : pendant que la section reste à l'écran,
   une vague parcourt la phrase. Chaque lettre passe du fantôme au jaune en grossissant
   et en penchant un peu, puis se pose en blanc. Trois pastilles surgissent aux deux tiers.
   --------------------------------------------------------- */
const mixRGB = (a, b, k) => `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;
const C_GHOST = [162, 82, 78], C_YEL = [253, 228, 23], C_PAPER = [250, 250, 250];
class IntroHighlight {
  constructor() {
    this.sec = $('#intro'); this.h = $('#introTitle'); this.stage = $('.intro__stage', this.sec);
    this.pills = $$('.ipill', this.sec).map((el, k) => ({ el, at: el.dataset.at, tilt: +el.dataset.tilt || 0, th: [0.33, 0.66, 0.92][k] ?? 0.9, on: false }));
    // une lettre par masque, les mots restent entiers (pas de coupure au milieu d'un mot)
    const words = this.h.textContent.trim().split(/\s+/);
    this.h.setAttribute('aria-label', this.h.textContent.trim());
    this.h.innerHTML = words.map((w) => `<span class="iword" style="display:inline-block;white-space:nowrap">${[...w].map((c) => `<span class="ic">${c}</span>`).join('')}</span>`).join(' ');
    $$('.iword', this.h).forEach((w) => w.setAttribute('aria-hidden', 'true'));
    this.chars = $$('.ic', this.h); this.N = this.chars.length;
    const rnd = seeded(2026);
    this.rot = this.chars.map(() => (rnd() * 8 - 4));
    this.last = new Float32Array(this.N).fill(-1);
    this.place();
    document.fonts.ready.then(() => requestAnimationFrame(() => this.place()));
    new IntersectionObserver(([e]) => { if (e.isIntersecting) this.place(); }).observe(this.sec);
    if (RM) { this.pills.forEach((p) => gsap.set(p.el, { opacity: 1, scale: 1, rotation: 0 })); return; }
    gsap.ticker.add(() => this.tick());
  }
  // chaque pastille se pose au-dessus de son mot
  place() {
    if (RM || innerWidth <= 960) { this.pills.forEach((p) => { p.el.style.left = ''; p.el.style.top = ''; }); return; }
    const sr = this.stage.getBoundingClientRect();
    this.pills.forEach((p) => {
      const w = $$('.iword', this.h).find((x) => x.textContent === p.at); if (!w) return;
      const r = w.getBoundingClientRect(), pw = p.el.offsetWidth, ph = p.el.offsetHeight;
      const left = clamp(r.left - sr.left + r.width / 2 - pw / 2, 0, sr.width - pw);
      p.el.style.left = `${left}px`; p.el.style.top = `${r.top - sr.top - ph * 0.5}px`;
    });
  }
  tick() {
    const r = this.sec.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const span = 0.86, win = 0.09;
    for (let i = 0; i < this.N; i++) {
      const u = Math.round(clamp((p - (i / this.N) * span) / win, 0, 1) * 50) / 50;
      if (u === this.last[i]) continue;
      this.last[i] = u;
      const st = this.chars[i].style;
      if (u <= 0) { st.color = ''; st.transform = ''; st.textShadow = ''; continue; }
      if (u >= 1) { st.color = 'var(--paper)'; st.transform = ''; st.textShadow = ''; continue; }
      const up = u < 0.5, k = up ? u / 0.5 : (u - 0.5) / 0.5, e = up ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k);
      const g = up ? e : 1 - e;                       // 0 → 1 → 0 : l'intensité de la vague
      st.color = up ? mixRGB(C_GHOST, C_YEL, e) : mixRGB(C_YEL, C_PAPER, e);
      st.transform = `scale(${(1 + 0.12 * g).toFixed(3)}) rotate(${(this.rot[i] * g).toFixed(2)}deg)`;
      st.textShadow = g > 0.05 ? `${0.6 * g}px 0 0 currentColor, ${-0.6 * g}px 0 0 currentColor` : '';
    }
    this.pills.forEach((q) => {
      const want = p >= q.th;
      if (want === q.on) return; q.on = want;
      gsap.to(q.el, want
        ? { opacity: 1, scale: 1, rotation: q.tilt, duration: 0.55, ease: 'back.out(2.5)', overwrite: true }
        : { opacity: 0, scale: 0.4, rotation: 0, duration: 0.25, ease: 'power2.in', overwrite: true });
    });
  }
}

/* ---------------------------------------------------------
   LES ÉCRANS (inspirés de two26.studio) : deux rangées de tuiles qui défilent
   en sens opposés. Le défilement de la page choisit le sens et ajoute de la vitesse ;
   au centre de l'écran, les tuiles se rétractent légèrement.
   À l'arrivée, chaque tuile s'ouvre depuis son centre en se redressant.
   --------------------------------------------------------- */
class Strips {
  constructor() {
    this.sec = $('#screens'); if (!this.sec) return;
    this.rows = $$('.strip', this.sec).map((el) => ({ el, track: $('.strip__track', el), dir: +el.dataset.dir || -1, x: 0, set: 0, tiles: [] }));
    this.paused = false; this.dir = 1; this.cur = 1; this.boost = 0; this.visible = false;
    $$('.tile', this.sec).forEach((t) => t.addEventListener('click', (e) => {
      e.preventDefault(); Sheet.open(t.dataset.id, { from: 'link', frame: (+t.dataset.n || 1) - 1 });
    }));
    // le bouton pause a été retiré : sous mouvement réduit, les rangées ne défilent pas du tout
    if (RM) return;
    // copies (hors du parcours clavier) pour une boucle sans couture
    this.rows.forEach((row) => {
      const orig = $$('.tile', row.track);
      const per = orig.reduce((a, t) => a + t.offsetWidth, 0) || innerWidth;
      const sets = Math.max(2, Math.ceil((innerWidth * 2.5) / per));
      for (let s = 1; s < sets; s++) orig.forEach((t) => { const c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; c.inert = true; row.track.appendChild(c); });
    });
    this.measure();
    this.rows.forEach((row) => { if (row.dir > 0) row.x = -row.set; });
    this.arm();
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(this.sec);
    gsap.ticker.add(() => this.tick());
  }
  measure() {
    (this.rows || []).forEach((row) => {
      const all = $$('.tile', row.track), n = all.filter((t) => !t.inert).length;
      row.tiles = all.map((t) => ({ t, l: t.offsetLeft, w: t.offsetWidth }));
      row.set = all[n] ? all[n].offsetLeft - all[0].offsetLeft : row.track.scrollWidth / 2;
    });
  }
  // l'ouverture des tuiles : fenêtre au centre qui s'agrandit, image inclinée qui se redresse
  arm() {
    const clips = $$('.tile__clip', this.sec);
    gsap.set(clips, { clipPath: 'inset(42.5% 42.5% 42.5% 42.5% round 36px)' });
    clips.forEach((c, k) => gsap.set($('img', c), { scale: 1.45, rotationX: 25, rotationY: k % 2 ? 16 : -16, rotation: k % 2 ? 4 : -4, transformPerspective: 800 }));
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const row = this.rows.find((r) => r.el === en.target);
      const vis = row.tiles.filter((o) => o.l + row.x + o.w > -50 && o.l + row.x < innerWidth + 50).map((o) => o.t);
      const rest = row.tiles.map((o) => o.t).filter((t) => !vis.includes(t));
      vis.forEach((t, k) => this.open(t, 0.08 * k + (row.dir > 0 ? 0.15 : 0)));
      rest.forEach((t) => this.open(t, 0, true));
    }), { threshold: 0.25 });
    this.rows.forEach((r) => io.observe(r.el));
  }
  open(t, delay, instant = false) {
    const c = $('.tile__clip', t), img = $('img', c), d = instant ? 0 : 1.25;
    gsap.to(c, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: d, ease: 'power3.out', delay, onComplete: () => gsap.set(c, { clearProps: 'clipPath' }) });
    gsap.to(img, { scale: 1, rotationX: 0, rotationY: 0, rotation: 0, duration: d, ease: 'power3.out', delay, onComplete: () => gsap.set(img, { clearProps: 'transform' }) });
  }
  tick() {
    if (!this.visible) return;
    if (scroll.d > 0.5) this.dir = 1; else if (scroll.d < -0.5) this.dir = -1;
    this.cur += (this.dir - this.cur) * 0.06;
    this.boost = this.boost * 0.92 + Math.abs(scroll.d) * 0.06;
    const speed = this.paused ? 0 : 0.8 * this.cur + Math.min(this.boost, 12) * this.dir;
    const mid = innerWidth / 2, half = innerWidth * 0.45;
    this.rows.forEach((row) => {
      if (!row.set) return;
      row.x += speed * row.dir;
      while (row.x <= -row.set) row.x += row.set;
      while (row.x > 0) row.x -= row.set;
      row.track.style.transform = `translate3d(${row.x.toFixed(2)}px,0,0)`;
      row.tiles.forEach((o) => {
        const c = o.l + row.x + o.w / 2;
        if (c < -o.w || c > innerWidth + o.w) return;
        o.t.style.transform = `scale(${(0.95 + 0.05 * Math.min(1, Math.abs(c - mid) / half)).toFixed(4)})`;
      });
    });
  }
}

/* Le nom en bas de page (inspiré de two26.studio) : écrasé, il s'étire à mesure qu'on descend,
   plus vite si l'on descend vite, puis se pose d'un ressort quand on touche le fond. */
function initBigname() {
  const el = $('#bigname'), sec = $('#contact'); if (!el || !sec) return;
  if (RM) { gsap.set(el, { scaleY: 1 }); return; }
  const to = gsap.quickTo(el, 'scaleY', { duration: 0.12, ease: 'power1.out' });
  let sprung = false;
  gsap.ticker.add(() => {
    const r = sec.getBoundingClientRect();
    if (r.top > innerHeight) { if (sprung) { sprung = false; gsap.set(el, { scaleY: 0.15 }); } return; }
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const prog = clamp((innerHeight - r.top) / Math.max(1, r.height), 0, 1);
    if (atBottom || prog > 0.985) {
      if (!sprung) { sprung = true; gsap.killTweensOf(el); gsap.to(el, { scaleY: 1, duration: 1.4, ease: 'elastic.out(1.2, 0.35)' }); }
      return;
    }
    if (sprung && scroll.d > -1) return;
    sprung = false;
    const vel = scroll.d > 0 ? Math.min(scroll.d / 120, 0.25) : 0;
    to(clamp(0.15 + prog * 1.05 + vel, 0.15, 1.3));
  });
}

/* Liens « vague » (inspirés de two26.studio) : au survol, chaque lettre grossit, penche et se repose */
function buildWave(el) {
  const t = el.textContent; el.setAttribute('aria-label', t.trim()); el.textContent = '';
  const chars = [...t].map((c) => { const s = document.createElement('span'); s.className = 'wc'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; el.appendChild(s); return s; });
  const host = el.closest('a') || el;
  if (!FINE || RM) return;
  host.addEventListener('pointerenter', () => chars.forEach((c, i) => {
    gsap.to(c, { scale: 1.14, rotation: gsap.utils.random(-7, 7), duration: 0.38, delay: i * 0.03, ease: 'back.out(1.8)', overwrite: 'auto',
      onComplete: () => gsap.to(c, { scale: 1, rotation: 0, duration: 0.5, ease: 'power2.out' }) });
  }));
  host.addEventListener('pointerleave', () => gsap.to(chars, { scale: 1, rotation: 0, duration: 0.35, stagger: 0.015, ease: 'power2.out', overwrite: 'auto' }));
}

/* Heure de Cotonou, en rouleaux */
function initClock() {
  let fmt;
  try { fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Porto-Novo' }); }
  catch { fmt = { format: (d) => { const t = new Date(d.getTime() + 3600e3); return `${pad2(t.getUTCHours())}:${pad2(t.getUTCMinutes())}`; } }; }
  // les horloges ont été retirées de la page
}

/* Le nom remplit exactement la largeur, et penche avec la vitesse du défilement */
function fitName() {
  const n = $('#heroName'), c = $('.hero__chars');
  n.style.fontSize = '100px';
  const avail = n.clientWidth - parseFloat(getComputedStyle(n).paddingLeft) * 2;
  const w = c.scrollWidth || 1;
  n.style.fontSize = `${Math.min(100 * avail / w, innerHeight * 0.38)}px`;
}
function initNameMotion() {
  const c = $('.hero__chars');
  gsap.ticker.add(() => {
    if (scroll.y > innerHeight * 1.2) return;
    c.style.transform = RM ? '' : `translate3d(0, ${scroll.y * 0.22}px, 0) skewX(${(-scroll.sv * 9).toFixed(2)}deg)`;
  });
}

/* Navigation : se cache en descendant, réapparaît en remontant */
function initNav() {
  const nav = $('#nav'); let last = 0;
  gsap.ticker.add(() => {
    const y = scroll.y;
    nav.classList.toggle('is-solid', y > innerHeight * 0.5);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('is-hidden', y > last && y > innerHeight * 0.8); last = y; }
  });
}

/* Révélations à l'entrée dans l'écran */
function initReveals() {
  const play = (el) => {
    if (el.matches('[data-lines], [data-words]')) reveal(el, { dur: el.matches('[data-words]') ? 1.1 : 1.25, stagger: el.matches('[data-words]') ? 0.05 : 0.075, lag: el.matches('[data-words]') ? 0.008 : 0.022 });
    if (el.matches('[data-fade]')) gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out' });
    if (el.matches('[data-stagger]')) gsap.to(el.children, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09 });
  };
  $$('[data-lines]:not([data-manual]), [data-words]:not([data-manual])').forEach(splitWords);
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return; io.unobserve(en.target); play(en.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  $$('[data-lines]:not([data-manual]), [data-words]:not([data-manual]), [data-fade], [data-stagger]')
    .filter((el) => !el.closest('.sheet'))
    .forEach((el) => io.observe(el));
}

/* Liens, clavier */
function initLinks() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-sheet]')) { Sheet.close(); return; }
    if (e.target.closest('#sheetNext')) { Sheet.next(); return; }
    const card = e.target.closest('.rcard');
    if (card && !ribbon) { e.preventDefault(); Sheet.open(card.dataset.id, { from: 'link' }); return; }
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.closest('#index')) return;
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (target) { e.preventDefault(); scrollToEl(target); }
  });
  addEventListener('keydown', (e) => {
    if (!Sheet.isOpen) return;
    if (e.key === 'Escape') Sheet.close();
    if (e.key === 'ArrowRight') stage?.next();
    if (e.key === 'ArrowLeft') stage?.prev();
  });
}

/* ---------------------------------------------------------
   Démarrage : le chargeur devient la page
   --------------------------------------------------------- */
let ribbon = null, work = null, rain = null, intro = null, strips = null;
let snow = null;
const safe = (name, fn) => { try { return fn(); } catch (err) { console.warn(`[dt] ${name}`, err); window.signalerPanne?.(name, err); return null; } };

async function boot() {
  safe('name', () => splitChars($('.hero__chars')));
  [$('.hero__lead')].forEach((el) => el && splitWords(el));
  $$('.roll').forEach((el) => safe('roll', () => buildRoll(el)));
  $$('.pill').forEach((el) => safe('pill', () => buildPill(el)));
  $$('.round').forEach((el) => safe('round', () => buildRound(el)));
  safe('dither', () => Dither.init());
  safe('clock', initClock);
  stage = safe('stage', () => new Stage());
  work = safe('work', () => new WorkIndex());
  rain = safe('rain', () => { const cv = $('#rain'); return cv ? new Rain(cv) : null; });
  snow = safe('snow', () => { const cv = $('#snow'); return cv ? new Snow(cv) : null; });
  safe('receipt', initReceipt); safe('panels', initPanels);
  intro = safe('intro', () => new IntroHighlight());
  strips = safe('strips', () => new Strips());
  safe('bigname', initBigname);
  $$('.wave').forEach((el) => safe('wave', () => buildWave(el)));
  safe('nav', initNav); safe('links', initLinks); safe('nameMotion', initNameMotion);
  $$('.rcard img').forEach((im) => { const path = im.getAttribute('src'); if (!/^https?:/.test(path)) setImg(im, path); });

  let last = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    ribbon && safe('ribbon.update', () => ribbon.update());
    stage && safe('stage.render', () => stage.render(dt));
    rain && safe('rain.render', () => rain.render(dt));
    snow && safe('snow.render', () => snow.render(dt));
  });

  // Ruban WebGL : construit en parallèle du chargement
  const glReady = (async () => {
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) { window.signalerDegrade?.('webgl-absent'); return null; }
      const T = await import('three');
      const r = new Ribbon(T, $('#ribbon'));
      await r.build(); return r;
    } catch (err) { console.warn('[dt] ruban WebGL indisponible, cartes HTML affichées', err); window.signalerPanne?.('ruban-webgl', err); return null; }
  })();

  // Chargement : polices + première capture de chaque projet
  const dashes = $$('.loader__dashes i');
  const prog = { v: 0 };
  const paint = () => dashes.forEach((d, k) => gsap.set(d, { scaleX: clamp(prog.v * 3 - k, 0, 1) }));
  let done = 0; const total = PROJECTS.length + 1;
  const step = () => { done++; gsap.to(prog, { v: done / total, duration: 0.8, ease: 'power3.out', overwrite: true, onUpdate: paint }); };
  const assets = Promise.all([document.fonts.ready.then(() => { safe('fit', fitName); step(); }), ...PROJECTS.map((p) => loadFrame(p.id, 1).then(step))]);
  await Promise.race([assets, new Promise((r) => setTimeout(r, 7000))]);
  ribbon = await Promise.race([glReady, new Promise((r) => setTimeout(() => r(null), 2500))]);
  if (!ribbon) glReady.then((r) => { if (r) { ribbon = r; r.arrive(0); } });
  safe('fit', fitName); ribbon?.resize();

  const heroEl = $('#hero'), loader = $('#loader');
  const outro = () => {
    gsap.to('#nav', { opacity: 1, duration: 0.7, ease: 'power1.out', delay: RM ? 0 : 0.9 });
    gsap.to('.hero__chars .ch__i', { yPercent: 0, y: 0, duration: RM ? 0 : 1.4, ease: 'expo.out', stagger: RM ? 0 : 0.045, delay: RM ? 0 : 0.55 });
    gsap.delayedCall(RM ? 0 : 0.95, () => reveal($('.hero__lead'), { dur: 1.1, stagger: 0.06, lag: 0.006 }));
    gsap.to('.hero__side', { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', delay: RM ? 0 : 1.15 });
    ribbon?.arrive(RM ? 0 : 0.85);
    safe('reveals', initReveals);
  };
  if (RM) { loader.remove(); document.body.classList.remove('is-loading'); outro(); startLenis(); return; }
  await gsap.to(prog, { v: 1, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: paint });
  await gsap.to(dashes, { height: 14, duration: 0.35, ease: 'power2.inOut', stagger: 0.04 });
  // la gélule du milieu s'ouvre jusqu'à la page entière
  const m = dashes[1].getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  heroEl.style.zIndex = 95; heroEl.style.background = 'var(--deep)';
  gsap.set(heroEl, { clipPath: `inset(${m.top}px ${vw - m.right}px ${vh - m.bottom}px ${m.left}px round 999px)` });
  gsap.to([dashes[0], dashes[2]], { x: (k) => (k ? 90 : -90), opacity: 0, duration: 0.6, ease: 'expo.out' });
  gsap.to(heroEl, {
    clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.3, ease: 'expo.inOut',
    onComplete: () => { heroEl.style.zIndex = ''; heroEl.style.background = ''; gsap.set(heroEl, { clearProps: 'clipPath' }); loader.remove(); document.body.classList.remove('is-loading'); startLenis(); },
  });
  outro();
}

async function startLenis() {
  if (RM || lenis) return;
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/lenis@1.1.13/+esm');
    const Lenis = mod.default || mod.Lenis;
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    if (locks > 0) lenis.stop();
  } catch (err) { /* défilement natif */ }
}

addEventListener('resize', () => {
  safe('resize', () => { fitName(); ribbon?.resize(); rain?.resize(); Dither.resize(); stage?.resize(); work?.measure(); intro?.place(); strips?.measure(); });
});

boot();
