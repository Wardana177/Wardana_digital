/*!
 * Wardana Digital - script.js
 * Menambahkan interaktivitas ke index.html, portofolio.html, dan harga.html.
 * Cukup pasang satu baris sebelum </body> di setiap halaman:
 *   <script src="script.js" defer></script>
 * Tidak perlu mengubah HTML atau style.css (CSS tambahan disisipkan otomatis).
 */
(function () {
  'use strict';

  var doc = document;
  var hasMM = typeof window.matchMedia === 'function';
  var reduceMotion = hasMM && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = hasMM && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ------------------------------------------------------------------
   * 1. CSS tambahan (memakai variabel warna dari style.css)
   * ------------------------------------------------------------------ */
  function injectStyles() {
    var css = [
      '.scroll-progress{position:fixed;top:0;left:0;width:100%;height:3px;z-index:60;pointer-events:none;',
      'background:linear-gradient(90deg,var(--accent),var(--accent-2));transform:scaleX(0);transform-origin:left}',

      'header{transition:box-shadow .25s}',
      'header.is-scrolled{box-shadow:0 8px 24px rgba(0,0,0,.35)}',

      '@keyframes rvUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}',
      '.rv-hide{opacity:0}',
      '.rv-in{animation:rvUp .6s cubic-bezier(.2,.7,.2,1) var(--d,0ms) backwards}',

      '.card,.plan,.porto-item{position:relative}',
      '.card::after,.plan::after,.porto-item::after{content:"";position:absolute;inset:0;border-radius:inherit;',
      'pointer-events:none;opacity:0;transition:opacity .25s;',
      'background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(34,211,166,.14),transparent 70%)}',
      '.card:hover::after,.plan:hover::after,.porto-item:hover::after{opacity:1}',

      '.porto-item[hidden]{display:none}',
      '.porto-item.is-link{cursor:pointer}',
      '.pf-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}',
      '.pf-btn{font:inherit;font-size:.9rem;padding:8px 18px;border-radius:999px;border:1px solid var(--line);',
      'background:transparent;color:var(--muted);cursor:pointer;transition:.2s}',
      '.pf-btn:hover{color:var(--text);border-color:var(--accent)}',
      '.pf-btn.is-active{background:var(--accent);border-color:var(--accent);color:#062a22;font-weight:600}',
      '.pf-btn:focus-visible,.fab:focus-visible{outline:2px solid var(--accent-2);outline-offset:3px}',
      '.pf-count{color:var(--muted);font-size:.85rem;margin-bottom:22px}',

      '.fab{position:fixed;z-index:55;display:inline-flex;align-items:center;justify-content:center;border:0;cursor:pointer;',
      'font:inherit;transition:opacity .25s,transform .25s,box-shadow .2s}',
      '.fab-wa{right:20px;bottom:20px;gap:8px;padding:12px 18px;border-radius:999px;background:#25d366;color:#05301a;',
      'font-weight:700;font-size:.92rem;box-shadow:0 8px 22px rgba(37,211,102,.35)}',
      '.fab-wa:hover{transform:translateY(-3px)}',
      '.fab-wa.is-hidden{opacity:0;pointer-events:none;transform:translateY(12px)}',
      '.fab-top{right:24px;bottom:82px;width:44px;height:44px;border-radius:50%;background:var(--card);',
      'color:var(--accent);border:1px solid var(--line);font-size:1.2rem;opacity:0;pointer-events:none;transform:translateY(12px)}',
      '.fab-top.is-show{opacity:1;pointer-events:auto;transform:none}',
      '.fab-top:hover{border-color:var(--accent)}',
      '@media (max-width:600px){.fab-wa b{display:none}.fab-wa{padding:14px;font-size:1.2rem}}'
    ].join('');
    var style = doc.createElement('style');
    style.setAttribute('data-wd', 'interactive');
    style.appendChild(doc.createTextNode(css));
    doc.head.appendChild(style);
  }

  /* ------------------------------------------------------------------
   * Helper animasi
   * ------------------------------------------------------------------ */
  function playIn(el, delay) {
    el.classList.remove('rv-hide', 'rv-in');
    void el.offsetWidth; // restart animasi
    el.style.setProperty('--d', (delay || 0) + 'ms');
    el.classList.add('rv-in');
    el.addEventListener('animationend', function done(e) {
      if (e.target !== el) return;
      el.classList.remove('rv-in');
      el.removeEventListener('animationend', done);
    });
  }

  function formatRupiah(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  /* ------------------------------------------------------------------
   * 2. Scroll: progress bar, bayangan header, tombol ke atas
   * ------------------------------------------------------------------ */
  var progressBar, headerEl, topBtn, ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      if (progressBar) progressBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (headerEl) headerEl.classList.toggle('is-scrolled', y > 10);
      if (topBtn) topBtn.classList.toggle('is-show', y > 500);
      ticking = false;
    });
  }

  function setupScroll() {
    progressBar = doc.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(progressBar);

    headerEl = $('header');

    topBtn = doc.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'fab fab-top';
    topBtn.setAttribute('aria-label', 'Kembali ke atas');
    topBtn.textContent = '\u2191';
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    doc.body.appendChild(topBtn);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ------------------------------------------------------------------
   * 3. Tombol WhatsApp melayang (nomor diambil dari tombol .btn-wa yang ada)
   * ------------------------------------------------------------------ */
  function setupFloatingWhatsApp() {
    var source = $('.btn-wa');
    if (!source) return;

    var fab = doc.createElement('a');
    fab.className = 'fab fab-wa';
    fab.href = source.href;
    fab.target = '_blank';
    fab.rel = 'noopener';
    fab.setAttribute('aria-label', 'Chat via WhatsApp');

    var icon = doc.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '\uD83D\uDCAC';
    var label = doc.createElement('b');
    label.textContent = 'Chat WhatsApp';
    fab.appendChild(icon);
    fab.appendChild(label);
    doc.body.appendChild(fab);

    // Sembunyikan saat blok CTA WhatsApp di bawah halaman sudah terlihat
    var cta = $('.cta');
    if (cta && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        fab.classList.toggle('is-hidden', entries[0].isIntersecting);
      }, { threshold: 0.2 }).observe(cta);
    }
  }

  /* ------------------------------------------------------------------
   * 4. Animasi muncul saat di-scroll (reveal)
   * ------------------------------------------------------------------ */
  function setupReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        playIn(entry.target, parseInt(entry.target.getAttribute('data-rv') || '0', 10));
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    var seen = [];
    function add(el, delay) {
      if (seen.indexOf(el) !== -1) return;
      seen.push(el);
      el.setAttribute('data-rv', delay);
      el.classList.add('rv-hide');
      io.observe(el);
    }

    $$('.hero .container > *').forEach(function (el, i) { add(el, i * 90); });

    $$('.section-head, .page-title, .card, .steps li, .porto-item, .plan, .cta .container, .note')
      .forEach(function (el) {
        var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        add(el, Math.min(idx, 5) * 80);
      });
  }

  /* ------------------------------------------------------------------
   * 5. Hitung naik: statistik hero ("7 Hari", "100%") dan harga paket
   * ------------------------------------------------------------------ */
  function setupCounters() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var items = [];

    $$('.stats strong').forEach(function (el) {
      var m = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m) return;
      items.push({
        watch: el,
        to: parseInt(m[1], 10),
        render: function (n) { el.textContent = n + m[2]; }
      });
    });

    $$('.plan .price').forEach(function (el) {
      var node = el.firstChild;
      if (!node || node.nodeType !== 3) return;
      var m = node.nodeValue.match(/^(\s*Rp\s*)([\d.]+)(\s*)$/);
      if (!m) return;
      items.push({
        watch: el,
        to: parseInt(m[2].replace(/\./g, ''), 10),
        render: function (n) { node.nodeValue = m[1] + formatRupiah(n) + m[3]; }
      });
    });

    if (!items.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var item = items.filter(function (it) { return it.watch === entry.target; })[0];
        if (!item) return;
        var start = null, duration = 1200;
        (function tick(ts) {
          if (start === null) start = ts;
          var p = Math.min((ts - start) / duration, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          item.render(Math.round(item.to * eased));
          if (p < 1) window.requestAnimationFrame(tick);
        })(performance.now());
      });
    }, { threshold: 0.6 });

    items.forEach(function (it) {
      it.render(0);
      io.observe(it.watch);
    });
  }

  /* ------------------------------------------------------------------
   * 6. Efek sorotan mengikuti kursor pada kartu
   * ------------------------------------------------------------------ */
  function setupSpotlight() {
    if (!finePointer || reduceMotion) return;
    doc.addEventListener('mousemove', function (e) {
      var el = e.target.closest && e.target.closest('.card, .plan, .porto-item');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
   * 7. Portofolio: filter kategori + seluruh kartu bisa diklik
   *    (kategori otomatis diambil dari teks <small> tiap kartu)
   * ------------------------------------------------------------------ */
  function setupPortfolio() {
    var wrap = $('.porto-flex');
    if (!wrap) return;

    var items = $$('.porto-item', wrap);
    var cats = [];
    var hasSoon = false;

    items.forEach(function (item) {
      var small = $('small', item);
      var cat = (small && small.textContent.trim()) 
      item.setAttribute('data-cat', cat) || 'Coming soon';
      if (cat.toLowerCase() === 'coming soon') { hasSoon = true; }
      else if (cats.indexOf(cat) === -1) { cats.push(cat); }
      if ($('a', item)) item.classList.add('is-link');
    });
    if (hasSoon) cats.push('Coming soon');

    var bar = doc.createElement('div');
    bar.className = 'pf-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filter portofolio');

    var count = doc.createElement('p');
    count.className = 'pf-count';
    count.setAttribute('aria-live', 'polite');

    function makeBtn(label, value, active) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'pf-btn' + (active ? ' is-active' : '');
      b.setAttribute('data-filter', value);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.textContent = label;
      return b;
    }

    bar.appendChild(makeBtn('Semua', 'all', true));
    cats.forEach(function (c) { bar.appendChild(makeBtn(c, c, false)); });

    function apply(value) {
      var shown = 0;
      items.forEach(function (item) {
        var match = value === 'all' || item.getAttribute('data-cat') === value;
        item.hidden = !match;
        if (match) {
          if (!reduceMotion) playIn(item, shown * 70);
          shown++;
        }
      });
      count.textContent = 'Menampilkan ' + shown + ' dari ' + items.length + ' proyek';
    }

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.pf-btn');
      if (!btn) return;
      $$('.pf-btn', bar).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      apply(btn.getAttribute('data-filter'));
    });

    wrap.parentNode.insertBefore(bar, wrap);
    wrap.parentNode.insertBefore(count, wrap);
    apply('all');

    // Klik di mana saja pada kartu membuka halaman proyek
    wrap.addEventListener('click', function (e) {
      var item = e.target.closest('.porto-item');
      if (!item || e.target.closest('a')) return;
      var link = $('a', item);
      if (link) window.location.href = link.href;
    });
  }

  /* ------------------------------------------------------------------
   * Mulai
   * ------------------------------------------------------------------ */
  function init() {
    injectStyles();
    setupScroll();
    setupFloatingWhatsApp();
    setupReveal();
    setupCounters();
    setupSpotlight();
    setupPortfolio();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
