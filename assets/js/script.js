(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---- Theme ---- */
  var themeBtn = document.getElementById('themeBtn');
  try {
    var saved = localStorage.getItem('tusmate-theme');
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  } catch (e) {}
  function currentTheme() {
    var attr = root.getAttribute('data-theme');
    if (attr) return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('tusmate-theme', next); } catch (e) {}
  });

  /* ---- Mobile nav ---- */
  var burger = document.getElementById('burger');
  var navlinks = document.getElementById('navlinks');
  if (burger && navlinks) {
    burger.addEventListener('click', function () {
      var open = navlinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navlinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        navlinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---- Sticky header ---- */
  var head = document.querySelector('.site-head');
  window.addEventListener('scroll', function () {
    if (head) head.classList.toggle('stuck', window.scrollY > 10);
  }, { passive: true });

  /* ---- Smooth anchor scroll (no scrollIntoView) ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var offset = (head ? head.offsetHeight : 0) + 8;
      var y = t.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---- Count-up ---- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-target')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = target.toLocaleString('tr-TR') + suffix; return; }
    var start = null, dur = 1300;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('tr-TR') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---- Reveal + triggers ---- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll && en.target.querySelectorAll('.count').forEach(countUp);
        if (en.target.classList.contains('count')) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal, .count').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('.count').forEach(countUp);
  }

  /* ---- Hero XP bar fill ---- */
  window.addEventListener('load', function () {
    document.querySelectorAll('.xpbar__fill').forEach(function (f) {
      var v = f.getAttribute('data-fill') || '0';
      if (reduce) { f.style.transition = 'none'; }
      requestAnimationFrame(function () { f.style.width = v + '%'; });
    });
  });

  /* ---- Map rail fill on scroll ---- */
  var trail = document.getElementById('trail');
  var railFill = document.getElementById('railFill');
  if (trail && railFill && !reduce) {
    var onScroll = function () {
      var r = trail.getBoundingClientRect();
      var vh = window.innerHeight;
      var prog = (vh * 0.7 - r.top) / (r.height);
      prog = Math.max(0, Math.min(1, prog));
      railFill.style.height = (prog * 100) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  } else if (railFill) {
    railFill.style.height = '55%';
  }

  /* ---- Pricing toggle ---- */
  var sw = document.getElementById('planSwitch');
  var ribbon = document.querySelector('.ribbon');
  function setPlan(yearly) {
    if (sw) sw.setAttribute('aria-checked', yearly ? 'true' : 'false');
    document.querySelectorAll('.toggle-lab').forEach(function (l) {
      l.classList.toggle('is-on', l.getAttribute('data-plan') === (yearly ? 'yearly' : 'monthly'));
    });
    if (ribbon) ribbon.style.visibility = yearly ? 'visible' : 'hidden';
    document.querySelectorAll('.tier__price').forEach(function (p) {
      var was = p.querySelector('.was');
      var now = p.querySelector('.now b');
      var per = p.querySelector('.per');
      var key = yearly ? 'data-y' : 'data-m';
      if (was) was.textContent = '₺' + was.getAttribute(key);
      if (now) now.textContent = now.getAttribute(key);
      if (per) per.textContent = per.getAttribute(key);
    });
  }
  if (sw) {
    sw.addEventListener('click', function () {
      setPlan(sw.getAttribute('aria-checked') !== 'true');
    });
    setPlan(true);
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.acc__q').forEach(function (q) {
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', open ? 'false' : 'true');
      var a = q.nextElementSibling;
      if (a) a.style.maxHeight = open ? '0px' : (a.scrollHeight + 20) + 'px';
    });
  });
})();
