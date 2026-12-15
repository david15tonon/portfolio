/* =========================================================
   Suivi des pannes.

   Chargé avant main.js, et volontairement sans `type="module"` :
   ce fichier doit pouvoir rapporter l'erreur qui empêche justement
   le reste du site de démarrer (WebGL absent, GSAP bloqué par un
   réseau filtrant, navigateur trop ancien pour les modules).

   La mesure d'audience, elle, n'est pas ici : c'est Vercel Web
   Analytics, deux balises dans index.html.

   Le DSN Sentry se déclare dans index.html :
       <meta name="sentry-dsn" content="https://…@….ingest.sentry.io/…">

   Sans DSN, rien n'est envoyé nulle part : le fichier se contente de
   garder les dernières pannes en mémoire, lisibles dans la console
   par `pannes()`.
   ========================================================= */
(function () {
  'use strict';

  var SENTRY = 'https://browser.sentry-cdn.com/11.27.0/bundle.min.js';
  var SENTRY_SRI = 'sha384-XiZTam6We4YwWupp2e8dAT8iBJ20X7T61cRNZt+B+IWl+uNI8pWrSLb8oq/1ww+T';
  var MAX = 30;

  var journal = [];   // tout ce qui est arrivé, y compris avant Sentry
  var rejoue = 0;     // jusqu'où le journal a déjà été envoyé

  function noter(entree) {
    entree.quand = new Date().toISOString();
    if (journal.length < MAX) journal.push(entree);
    vider();
  }

  /* Dès que Sentry est prêt, le journal part d'un coup. */
  function vider() {
    if (!window.Sentry || typeof window.Sentry.captureException !== 'function') return;
    while (rejoue < journal.length) {
      var e = journal[rejoue++];
      if (e.erreur instanceof Error) {
        window.Sentry.captureException(e.erreur, { tags: { module: e.module || 'inconnu' } });
      } else {
        window.Sentry.captureMessage(e.message, { level: e.niveau || 'warning', tags: { module: e.module || 'inconnu' } });
      }
    }
  }

  /* ---- Les trois portes d'entrée ---- */

  // Une erreur non rattrapée, n'importe où dans la page.
  window.addEventListener('error', function (ev) {
    if (ev.error instanceof Error) noter({ erreur: ev.error, module: 'global' });
    else noter({ message: String(ev.message || 'erreur sans objet'), module: 'global', niveau: 'error' });
  });

  // Une promesse rejetée sans `catch`.
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev.reason;
    if (r instanceof Error) noter({ erreur: r, module: 'promesse' });
    else noter({ message: 'promesse rejetée : ' + String(r), module: 'promesse', niveau: 'error' });
  });

  // Un module d'animation qui tombe : la page continue, mais en moins bien.
  // Appelé depuis main.js, via `window.signalerPanne?.(...)`.
  window.signalerPanne = function (module, err) {
    noter(err instanceof Error ? { erreur: err, module: module } : { message: String(err), module: module, niveau: 'error' });
  };

  // Une capacité absente plutôt qu'une panne : le site se replie, et on
  // veut savoir sur quels appareils ça arrive.
  window.signalerDegrade = function (raison) {
    noter({ message: raison, module: 'repli', niveau: 'info' });
  };

  // Lisible depuis la console du navigateur, avec ou sans Sentry.
  window.pannes = function () { return journal.slice(); };

  /* ---- Ce qu'on sait de l'appareil ---- */
  function appareil() {
    var ctx = { webgl: 'non testé', pixels: null, pointeur: null, reseau: null };
    try {
      var cv = document.createElement('canvas');
      ctx.webgl = cv.getContext('webgl2') ? 'webgl2' : cv.getContext('webgl') ? 'webgl' : 'absent';
    } catch (e) { ctx.webgl = 'bloqué'; }
    try {
      ctx.pixels = screen.width + '×' + screen.height + ' @' + (devicePixelRatio || 1);
      ctx.pointeur = matchMedia('(hover: hover) and (pointer: fine)').matches ? 'souris' : 'tactile';
      ctx.mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (navigator.deviceMemory) ctx.memoire = navigator.deviceMemory + ' Go';
      if (navigator.hardwareConcurrency) ctx.coeurs = navigator.hardwareConcurrency;
      if (navigator.connection && navigator.connection.effectiveType) ctx.reseau = navigator.connection.effectiveType;
    } catch (e) { /* un navigateur qui refuse : tant pis, le reste suffit */ }
    return ctx;
  }

  /* ---- Sentry, si un DSN est déclaré ---- */
  var meta = document.querySelector('meta[name="sentry-dsn"]');
  var dsn = meta && meta.content ? meta.content.trim() : '';
  if (!dsn || dsn.indexOf('https://') !== 0) return;   // gabarit laissé vide : on s'arrête là

  var local = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.protocol === 'file:';

  var s = document.createElement('script');
  s.src = SENTRY;
  s.integrity = SENTRY_SRI;
  s.crossOrigin = 'anonymous';
  s.defer = true;
  s.onload = function () {
    if (!window.Sentry) return;
    window.Sentry.init({
      dsn: dsn,
      environment: local ? 'local' : 'production',
      sendDefaultPii: false,          // ni adresse IP ni en-têtes : le site n'a pas de comptes
      tracesSampleRate: 0,            // la performance, c'est Speed Insights
      ignoreErrors: [
        /ResizeObserver loop/,        // bruit de Chrome, sans effet visible
        /Non-Error promise rejection/,
      ],
    });
    window.Sentry.setContext('appareil', appareil());
    vider();
  };
  // Si le bundle est bloqué (réseau filtrant, bloqueur de pub), le journal
  // reste en mémoire : la page, elle, n'a rien perdu.
  s.onerror = function () { noter({ message: 'bundle Sentry inaccessible', module: 'suivi', niveau: 'info' }); };
  document.head.appendChild(s);
})();
