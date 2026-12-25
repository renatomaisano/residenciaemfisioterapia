(function () {
  var hdr = document.querySelector('.hdr'), burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = hdr.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  function onScroll() { hdr.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // filtros do catálogo
  var btns = document.querySelectorAll('.filters button'), blocks = document.querySelectorAll('[data-block]');
  function apply(f) {
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f ? 'true' : 'false'); });
    blocks.forEach(function (bl) { bl.hidden = !(f === 'all' || bl.getAttribute('data-block') === f); });
  }
  var cnt = document.querySelector('.filter-count');
  function count() {
    if (!cnt) return; var n = 0;
    blocks.forEach(function (bl) { if (!bl.hidden) n += bl.querySelectorAll('.card').length; });
    cnt.textContent = n + (n === 1 ? ' material' : ' materiais');
  }
  var applyBase = apply;
  apply = function (f) { applyBase(f); count(); };
  btns.forEach(function (b) { b.addEventListener('click', function () {
    var f = b.getAttribute('data-f'); apply(f);
    try { history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f); } catch (e) {}
    var first = [].find.call(blocks, function (bl) { return !bl.hidden; });
    var bar = document.querySelector('.filters');
    if (first && bar && bar.getBoundingClientRect().top < 120) first.scrollIntoView({ block: 'start' });
  }); });
  count();
  if (btns.length) {
    var h = (location.hash || '').replace('#', '');
    if (['combos', 'questoes', 'teoricos'].indexOf(h) > -1) apply(h);
  }

  // contador
  document.querySelectorAll('.count').forEach(function (c) {
    var to = +c.getAttribute('data-to'), done = false;
    function run() { if (done) return; done = true; var t0 = null;
      function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        c.textContent = v.toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step); }
    if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); o.disconnect(); } }); o.observe(c); } 
  });
  // mapa pontilhado
  var map = document.querySelector('.br-map');
  if (map && map.createSVGPoint) {
    var ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'dots'); map.appendChild(g);
    var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var pt = map.createSVGPoint();
    map.querySelectorAll('path').forEach(function (p, idx) {
      var b = p.getBBox(), n = Math.max(3, Math.min(24, Math.round(Math.sqrt(b.width * b.height) / 11))), placed = 0, tries = 0;
      while (placed < n && tries < 200) {
        tries++; pt.x = b.x + rnd() * b.width; pt.y = b.y + rnd() * b.height;
        if (p.isPointInFill && !p.isPointInFill(pt)) continue;
        var hot = placed === 0 && idx % 2 === 0;
        if (hot) { var r = document.createElementNS(ns, 'circle'); r.setAttribute('cx', pt.x); r.setAttribute('cy', pt.y); r.setAttribute('r', 4.5); r.setAttribute('class', 'ring'); r.style.animationDelay = (rnd() * 2.4).toFixed(2) + 's'; g.appendChild(r); }
        var c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute("r", hot ? 4.5 : 2.8); if (hot) c.setAttribute('class', 'hot'); g.appendChild(c); placed++;
      }
    });
  }
  // inclinação 3D suave nas imagens de destaque
  if (window.matchMedia && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    document.querySelectorAll('.hero-img, .pdp-art .mock').forEach(function (img) {
      var box = img.parentElement; img.classList.add('tilt');
      box.addEventListener('mousemove', function (ev) {
        var r = box.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        img.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); img.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg'); img.classList.add('is-on');
      });
      box.addEventListener('mouseleave', function () { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); img.classList.remove('is-on'); });
    });
  }
  document.querySelectorAll('.yr').forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();
/* Google Analytics com consentimento (LGPD) e eventos de clique */
(function () {
  var id = window.GA_ID; if (!id) return;
  var KEY = 'rf_consent', loaded = false;
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  function load() {
    if (loaded) return; loaded = true;
    gtag('js', new Date()); gtag('config', id);
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(s);
  }
  var bar = document.getElementById('cookie');
  function show() { if (bar) bar.hidden = false; }
  function hide() { if (bar) bar.hidden = true; }
  var c = get();
  if (c === 'granted') load(); else if (c !== 'denied') show();
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-consent]');
    if (b) { var v = b.getAttribute('data-consent'); set(v); hide(); if (v === 'granted') load(); return; }
    if (ev.target.closest('[data-cookie-reset]')) { try { localStorage.removeItem(KEY); } catch (e) {} show(); return; }
    var e = ev.target.closest('[data-evento]');
    if (e && loaded) gtag('event', 'clique_' + e.getAttribute('data-evento'), { pagina: location.pathname });
    var a = ev.target.closest('a[href*="wa.me"]');
    if (a && loaded) {
      var prod = a.getAttribute('data-produto');
      if (prod) gtag('event', 'clique_comprar', { material: prod, pagina: location.pathname });
      else gtag('event', 'clique_whatsapp', { pagina: location.pathname });
    }
  });
})();
