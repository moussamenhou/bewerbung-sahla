// Bewerbung Sahla — page behaviour (presentation only)
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- nav state ---------- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
    spy();
  }

  /* ---------- scroll spy ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  var ids = ['view-cv', 'view-letter', 'view-guide'];
  function spy() {
    if (!tabs.length) return;
    var y = 130, hit = null;
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) hit = id;
    });
    if (!hit) return;
    tabs.forEach(function (t) {
      var on = 'view-' + t.dataset.view === hit;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  /* ---------- reveal ---------- */
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- A4 fit ---------- */
  var mobile = window.matchMedia('(max-width: 899px)');
  function fit(box) {
    var paper = box.querySelector('.paper');
    if (!paper) return;
    var inStage = !!paper.closest('.stage');
    if (mobile.matches && inStage) { paper.style.zoom = ''; return; }
    paper.style.zoom = '1';
    var avail = box.clientWidth;
    var w = paper.offsetWidth || 794;
    if (!avail || !w) return;
    var s = Math.min(1, avail / w);
    paper.style.zoom = s.toFixed(4);
  }
  function fitAll() { [].forEach.call(document.querySelectorAll('[data-fit]'), fit); }
  fitAll();
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function () { fitAll(); });
    [].forEach.call(document.querySelectorAll('[data-fit]'), function (b) { ro.observe(b); });
  }
  window.addEventListener('resize', function () { clearTimeout(window.__fitT); window.__fitT = setTimeout(fitAll, 120); });
  if (mobile.addEventListener) mobile.addEventListener('change', fitAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  window.addEventListener('load', fitAll);

  /* ---------- start buttons ---------- */
  function goTo(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  ['btnStartCv', 'btnStartCv2', 'btnFabPreview'].forEach(function (id) {
    var b = document.getElementById(id);
    if (!b) return;
    b.addEventListener('click', function () {
      goTo(id === 'btnFabPreview' ? 'cvPaperWrap' : 'view-cv');
      if (id !== 'btnFabPreview') {
        var f = document.querySelector('#cvForm input[data-cv="person.last"]');
        if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 700);
      }
    });
  });

  /* ---------- preview shortcut: only while filling the form ---------- */
  var fab = document.getElementById('btnFabPreview');
  var wrap = document.getElementById('cvPaperWrap');
  var cvSec = document.getElementById('view-cv');
  if (fab && wrap && cvSec && 'IntersectionObserver' in window) {
    fab.style.display = 'none';
    var inCv = false, wrapSeen = false;
    var sync = function () { fab.style.display = (inCv && !wrapSeen) ? '' : 'none'; };
    new IntersectionObserver(function (es) { inCv = es[0].isIntersecting; sync(); }, { threshold: 0 }).observe(cvSec);
    new IntersectionObserver(function (es) { wrapSeen = es[0].isIntersecting; sync(); }, { threshold: 0.12 }).observe(wrap);
  }

  /* ---------- footer year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
