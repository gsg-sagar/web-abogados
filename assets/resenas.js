/* Carrusel de reseñas: movimiento suave con aceleración propia, tarjeta activa destacada,
   barra de progreso, arrastre con ratón y avance automático que se reanuda tras unos segundos. */
(function () {
  var sec = document.getElementById('valoraciones'); if (!sec) return;
  var track = sec.querySelector('.rv-track'); if (!track) return;
  var orig = [].slice.call(track.children), N = orig.length, num = sec.querySelector('.rv-n'), ctl = sec.querySelector('.rv-ctl');
  /* bucle circular: 2 copias antes y 2 después de las reseñas reales */
  function clones(aria) { return orig.map(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.removeAttribute('id'); return k; }); }
  var pre = [], post = [];
  for (var r = 0; r < 2; r++) { pre = pre.concat(clones()); post = post.concat(clones()); }
  pre.forEach(function (k) { track.insertBefore(k, track.firstChild); });
  post.forEach(function (k) { track.appendChild(k); });
  var cards = [].slice.call(track.children);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DWELL = 5500, resumeAt = 0, paused = false, seen = false, elapsed = 0, last0 = 0, raf = 0, drag = null;
  var bar = document.createElement('span'); bar.className = 'rv-bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
  if (ctl) ctl.appendChild(bar); var fill = bar.firstChild;
  function step() { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth; }
  function max() { return Math.max(0, track.scrollWidth - track.clientWidth); }
  function idx() { return Math.round(track.scrollLeft / step()); }
  function logical() { return ((idx() % N) + N) % N; }
  function recenter() { var i = idx(); if (i < N || i >= 4 * N) { var st = track.style.scrollSnapType; track.style.scrollSnapType = 'none'; track.scrollLeft = (2 * N + logical()) * step(); track.style.scrollSnapType = st; } }
  function mark() {
    var L = track.scrollLeft, R = L + track.clientWidth, n = logical();
    cards.forEach(function (c) {
      var a = c.offsetLeft - track.offsetLeft, b = a + c.offsetWidth, v = Math.min(R, b) - Math.max(L, a);
      c.classList.toggle('is-on', v > c.offsetWidth * 0.6);
    });
    if (num) num.textContent = (n + 1) + ' / ' + N;
  }
  var tick = 0, idle = 0; track.addEventListener('scroll', function () { clearTimeout(idle); idle = setTimeout(function () { if (!drag) recenter(); }, 140); if (!tick) tick = requestAnimationFrame(function () { tick = 0; mark(); }); }, { passive: true });
  var anim = 0;
  function glide(to) {
    cancelAnimationFrame(anim);
    if (still) { track.scrollLeft = to; return; }
    var from = track.scrollLeft, dist = to - from, t0 = performance.now(), dur = Math.min(1100, 520 + Math.abs(dist) * 0.45);
    track.style.scrollSnapType = 'none';
    (function f(t) {
      var p = Math.min(1, (t - t0) / dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      track.scrollLeft = from + dist * e;
      if (p < 1) anim = requestAnimationFrame(f); else { track.style.scrollSnapType = ''; recenter(); }
    })(t0);
  }
  function go(d) { recenter(); glide((idx() + d) * step()); elapsed = 0; }
  function touched() { if (!still) resumeAt = performance.now() + 12000; elapsed = 0; }
  sec.addEventListener('click', function (e) { var b = e.target.closest('[data-rv]'); if (b) { touched(); go(+b.getAttribute('data-rv')); } });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); touched(); go(e.key === 'ArrowRight' ? 1 : -1); }
  });
  ['wheel', 'touchstart'].forEach(function (n) { track.addEventListener(n, function () { cancelAnimationFrame(anim); track.style.scrollSnapType = ''; touched(); }, { passive: true }); });
  /* arrastre con ratón */
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    cancelAnimationFrame(anim); drag = { x: e.clientX, l: track.scrollLeft, moved: false };
    track.style.scrollSnapType = 'none'; track.classList.add('is-drag'); touched();
  });
  addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; track.scrollLeft = drag.l - dx; });
  addEventListener('pointerup', function () {
    if (!drag) return; var d = drag; drag = null; track.classList.remove('is-drag');
    var n = Math.round(track.scrollLeft / step()); glide(n * step()); touched();
  });
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  sec.addEventListener('mouseenter', function () { paused = true; }); sec.addEventListener('mouseleave', function () { paused = false; });
  sec.addEventListener('focusin', function () { paused = true; }); sec.addEventListener('focusout', function () { paused = false; });
  /* en móvil, ocultar la barra del navegador lanza "resize": solo se recalcula si cambia el ancho */
  var ancho = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== ancho) { ancho = innerWidth; mark(); } });
  function loop(t) {
    var dt = t - (last0 || t); last0 = t;
    var run = !still && !paused && !drag && seen && !document.hidden && t >= resumeAt;
    if (run) { elapsed += dt; if (elapsed >= DWELL) { go(1); } }
    fill.style.transform = 'scaleX(' + Math.min(1, elapsed / DWELL) + ')';
    raf = seen ? requestAnimationFrame(loop) : 0;
  }
  /* el bucle solo corre mientras las reseñas están a la vista */
  function view(v) { seen = v; if (v && !still && !raf) { last0 = 0; raf = requestAnimationFrame(loop); } }
  track.style.scrollSnapType = 'none'; track.scrollLeft = 2 * N * step(); track.style.scrollSnapType = ''; mark();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { view(x[x.length - 1].isIntersecting); }, { threshold: 0.4 }).observe(track); else view(true);
})();
