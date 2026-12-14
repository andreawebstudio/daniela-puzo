/* Daniela Puzo — JS essenziale: menu, header, FAQ, reveal, form */
(function () {
  'use strict';

  /* ---------- Anno copyright ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header: stato scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  var mqMobile = window.matchMedia('(max-width: 1023px)');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false);
  });
  mqMobile.addEventListener('change', function () { setMenu(false); });

  /* ---------- Voce di menu attiva ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a'));
  var navTargets = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var activeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a, i) {
          if (navTargets[i] === entry.target) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navTargets.forEach(function (t) { if (t) activeIO.observe(t); });
  }

  /* ---------- Reveal (fade-in + slide-up) ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q button');
    var panel = item.querySelector('.faq-a');
    panel.inert = true;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
      panel.inert = !open;
    });
  });

  /* ---------- Come funziona: linea che si riempie con lo scroll ---------- */
  var journey = document.getElementById('journey');
  if (journey) {
    var jSteps = journey.querySelectorAll('.journey-step');
    var ticking = false;
    function updateJourney() {
      ticking = false;
      var p;
      if (reduce) { p = 1; }
      else {
        var r = journey.getBoundingClientRect();
        var vh = window.innerHeight;
        p = (vh * 0.72 - r.top) / (r.height * 0.85);
        p = Math.max(0, Math.min(1, p));
      }
      journey.style.setProperty('--p', p.toFixed(3));
      jSteps.forEach(function (s, i) {
        s.classList.toggle('is-active', p >= (i / (jSteps.length - 1)) - 0.001);
      });
    }
    function requestJourney() { if (!ticking) { ticking = true; window.requestAnimationFrame(updateJourney); } }
    updateJourney();
    window.addEventListener('scroll', requestJourney, { passive: true });
    window.addEventListener('resize', requestJourney);
  }

  /* ---------- Form contatti ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var statusBox = document.getElementById('form-status');
  var ts = document.getElementById('f-ts');
  if (ts) ts.value = String(Date.now());

  var messages = {
    name: 'Inserisci nome e cognome.',
    email: 'Inserisci un indirizzo email valido.',
    phone: 'Inserisci un numero di telefono valido oppure lascia il campo vuoto.',
    interest: 'Seleziona il percorso di interesse.',
    message: 'Scrivi un messaggio di almeno 10 caratteri.',
    privacy: "Per proseguire è necessario prendere visione dell'informativa privacy."
  };

  function fieldValid(input) {
    var name = input.name;
    var v = input.type === 'checkbox' ? input.checked : input.value.trim();
    if (name === 'name') return v.length >= 2;
    if (name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (name === 'phone') return v === '' || /^[0-9+\s().\-]{6,30}$/.test(v);
    if (name === 'interest') return v !== '';
    if (name === 'message') return v.length >= 10;
    if (name === 'privacy') return v === true;
    return true;
  }
  function showError(input, ok) {
    var field = input.closest('.field');
    var err = document.getElementById(input.id + '-err');
    field.classList.toggle('has-error', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : messages[input.name];
  }
  var inputs = Array.prototype.slice.call(form.querySelectorAll('input[name]:not([type="hidden"]):not([name="website"]), select, textarea'));
  inputs.forEach(function (input) {
    var evt = (input.type === 'checkbox' || input.tagName === 'SELECT') ? 'change' : 'blur';
    input.addEventListener(evt, function () { showError(input, fieldValid(input)); });
    input.addEventListener('input', function () {
      if (input.closest('.field').classList.contains('has-error')) showError(input, fieldValid(input));
    });
  });

  function setStatus(type, html) {
    statusBox.className = 'form-status is-' + type;
    statusBox.innerHTML = html;
    statusBox.focus({ preventScroll: true });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstInvalid = null;
    inputs.forEach(function (input) {
      var ok = fieldValid(input);
      showError(input, ok);
      if (!ok && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    var endpoint = form.getAttribute('data-endpoint');

    /* Nessun backend → nessuna falsa conferma di invio */
    if (!endpoint) {
      setStatus('info', '<strong>La richiesta non è stata inviata:</strong> il modulo non è ancora attivo. ' +
        'Puoi scrivermi su <a href="https://www.instagram.com/daniela_puzo_pt/" target="_blank" rel="noopener">Instagram @daniela_puzo_pt</a>.');
      return;
    }

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Invio in corso…';

    fetch(endpoint, { method: 'POST', body: new URLSearchParams(new FormData(form)), headers: { 'Accept': 'application/json' } })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (r) {
        if (r.ok && r.data && r.data.success === true) {
          form.reset();
          setStatus('success', '<strong>Grazie, la tua richiesta è stata inviata.</strong> Ti risponderò il prima possibile.');
        } else {
          setStatus('error', (r.data && r.data.message) ? r.data.message : "Non è stato possibile inviare la richiesta. Riprova più tardi oppure scrivimi su Instagram.");
        }
      })
      .catch(function () {
        setStatus('error', "Non è stato possibile inviare la richiesta. Controlla la connessione e riprova, oppure scrivimi su Instagram.");
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = 'Richiedi una consulenza';
      });
  });
})();
