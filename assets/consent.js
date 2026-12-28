/* Consentimiento de cookies: Google Analytics solo se carga si el visitante acepta. */
(function () {
  var GA = 'G-G9FR5QJT3P', KEY = 'consentimiento_cookies';
  var banner = document.getElementById('cookie-banner');
  var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var save = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var gaOn = false;

  function loadGA() {
    if (gaOn || local) return; // en local no se envían visitas
    gaOn = true;
    window['ga-disable-' + GA] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  }
  function clearGA() {
    window['ga-disable-' + GA] = true;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') !== 0) return;
      ['', ';domain=' + location.hostname, ';domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }
  function apply(v) { if (v === 'si') { loadGA(); } else { clearGA(); } }

  var choice = read();
  if (choice) apply(choice); else if (banner) banner.hidden = false;

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-consent],[data-cookie-settings]');
    if (!b) return;
    if (b.hasAttribute('data-consent')) {
      var v = b.getAttribute('data-consent'), before = read();
      save(v); if (banner) banner.hidden = true; apply(v);
      if (v === 'no' && before === 'si') location.reload();
    } else if (banner) { banner.hidden = false; banner.querySelector('button').focus(); }
  });

  /* Contactos: solo se miden si el visitante aceptó las cookies */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a || !gaOn || window['ga-disable-' + GA]) return;
    var h = a.href, n = /^tel:/.test(h) ? 'clic_telefono' : /^mailto:/.test(h) ? 'clic_correo' : /^https:\/\/wa\.me\//.test(h) ? 'clic_whatsapp' : '';
    if (n) gtag('event', n, { idioma: document.documentElement.lang });
  });

  /* Mapa: Google no carga nada hasta que el visitante lo pide */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-mapa]'); if (!b) return;
    var f = document.createElement('iframe');
    f.title = b.getAttribute('data-titulo'); f.src = b.getAttribute('data-mapa'); f.allowFullscreen = true;
    f.referrerPolicy = 'no-referrer-when-downgrade'; f.className = 'w-full h-full border-0 block'; f.tabIndex = -1;
    b.closest('.mapa').replaceWith(f); f.focus();
  });
})();
