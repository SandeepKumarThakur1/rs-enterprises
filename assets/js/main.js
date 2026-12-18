(function () {
  var PHONE = '919902524187';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* page enter */
  window.addEventListener('load', function () { document.body.classList.add('loaded'); });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { var p = document.querySelector('.pt'); if (p) p.className = 'pt'; }
  });

  /* page leave — internal links only */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href') || '';
    if (!/\.html(#.*)?$/.test(href) || href.charAt(0) === '#') return;
    if (href.split('#')[0] === location.pathname.split('/').pop()) return;
    e.preventDefault();
    var pt = document.querySelector('.pt');
    pt.className = 'pt leave';
    setTimeout(function () { location.href = href; }, 420);
  });

  /* sticky header shadow */
  var hdr = document.querySelector('.hdr');
  function onScroll() { hdr && hdr.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = doc.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav a').forEach(function (a) {
    a.addEventListener('click', function () { doc.classList.remove('menu-open'); });
  });

  /* reveal on scroll */
  var targets = document.querySelectorAll('.rv, .wipe, .kerf, .step');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* subtle parallax on hero image */
  var heroImg = document.querySelector('.hero-media');
  if (heroImg && !reduce) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < window.innerHeight) heroImg.style.transform = 'translateY(' + (y * 0.25) + 'px)';
    }, { passive: true });
  }

  /* services sub-nav highlight */
  var subLinks = document.querySelectorAll('.svc-nav a');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        subLinks.forEach(function (l) {
          var on = l.getAttribute('href') === '#' + en.target.id;
          l.classList.toggle('on', on);
          if (on) l.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.detail').forEach(function (d) { so.observe(d); });
  }

  /* gallery filter + lightbox */
  var filterBtns = document.querySelectorAll('.filters button');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      filterBtns.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.dataset.f;
      document.querySelectorAll('.gal figure').forEach(function (fig) {
        var show = f === 'all' || fig.dataset.cat === f;
        fig.classList.toggle('hide', !show);
      });
    });
  });
  var lb = document.querySelector('.lb');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p');
    document.querySelectorAll('.gal figure').forEach(function (fig) {
      fig.addEventListener('click', function () {
        var im = fig.querySelector('img');
        lbImg.src = im.src; lbImg.alt = im.alt;
        lbCap.textContent = fig.querySelector('figcaption b').textContent;
        lb.classList.add('open');
      });
    });
    function close() { lb.classList.remove('open'); }
    lb.addEventListener('click', function (e) { if (e.target !== lbImg) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* WhatsApp enquiry form — builds a message and opens WhatsApp */
  var form = document.getElementById('waForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var lines = [
        'Hello RS Enterprises, I need a quote.',
        '',
        'Name: ' + (d.get('name') || '-'),
        'Work: ' + (d.get('service') || '-'),
        'Site location: ' + (d.get('location') || '-'),
        'Details: ' + (d.get('details') || '-')
      ];
      window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
    });
  }

  /* hero = exactly one screen below the header */
  function setTop() {
    var h = document.querySelector('.hdr'), st = document.querySelector('.strip');
    if (h) doc.style.setProperty('--top', (h.offsetHeight + (st ? st.offsetHeight : 0)) + 'px');
  }
  setTop(); window.addEventListener('resize', setTop);

  /* language: remember choice */
  document.querySelectorAll('.lang a').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('rs-lang', a.getAttribute('lang')); } catch (e) {} });
  });

  /* core sizes picker */
  var sizes = document.querySelector('.sizes');
  if (sizes) {
    var info = sizes.querySelector('.size-info .body');
    var btns = sizes.querySelectorAll('.size');
    var ask = sizes.querySelector('.size-info .btn'), askBase = ask ? ask.href : '';
    btns.forEach(function (b, i) {
      b.querySelector('i').style.transitionDelay = reduce ? '0s' : (i * 0.07) + 's';
      function pick() {
        btns.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
        info.innerHTML = '<div class="swap"><h3>' + b.dataset.size + '</h3><p>' + b.dataset.use + '</p></div>';
        if (ask) ask.href = askBase + encodeURIComponent(b.dataset.size);
      }
      b.addEventListener('click', pick);
      b.addEventListener('mouseenter', pick);
    });
    if ('IntersectionObserver' in window) {
      var zo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { sizes.classList.add('in'); zo.disconnect(); } }, { threshold: .3 });
      zo.observe(sizes);
    } else sizes.classList.add('in');
    setTimeout(function () { btns.forEach(function (x) { x.querySelector('i').style.transitionDelay = '0s'; }); }, 2500);
  }

  /* floating buttons appear after the hero on small screens */
  var fab = document.querySelector('.fab'), heroEl = document.querySelector('.hero');
  function fabCheck() { if (fab) fab.classList.toggle('show', !heroEl || window.scrollY > heroEl.offsetHeight * 0.6); }
  window.addEventListener('scroll', fabCheck, { passive: true }); fabCheck();

  /* year */
  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
