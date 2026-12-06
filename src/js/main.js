/*
 * main.js — mobile menu, scroll reveal and contact form validation.
 * Depends on window.i18n from i18n.js (loaded earlier in <head>).
 */
(function () {
  'use strict';

  function tr(key) {
    return (window.i18n && window.i18n.t(key)) || '';
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var button = document.querySelector('[data-testid="menu"]');
    var nav = document.getElementById('site-nav');
    if (!button || !nav) return;

    function setOpen(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    }

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    button.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && isOpen()) {
        setOpen(false);
        button.focus();
      }
    });

    /* Close the panel when the layout switches to the desktop navigation. */
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 64em)');
      var onChange = function () { if (mq.matches) setOpen(false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ---------- Fade-up reveal on scroll ----------
   * Content must never depend on scrolling to become visible (screenshots,
   * printing, checkers that do not scroll). So:
   *  - elements already on the first screen at load are shown at once (no animation);
   *  - only elements below the fold are animated when they scroll into view;
   *  - without IntersectionObserver, with reduced motion and before printing
   *    everything is shown immediately;
   *  - a safety timeout shows everything after REVEAL_TIMEOUT ms anyway
   *    (1 s + the 0.6 s fade = fully visible by ~1.6 s after start).
   */
  var REVEAL_TIMEOUT = 1000;

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    function showAll() {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
    }

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    /* Mark above-the-fold elements visible before hiding anything. */
    var fold = window.innerHeight || document.documentElement.clientHeight;
    var pending = [];
    for (var a = 0; a < items.length; a++) {
      if (items[a].getBoundingClientRect().top < fold) items[a].classList.add('is-visible');
      else pending.push(items[a]);
    }
    if (!pending.length) return;

    document.documentElement.classList.add('reveal-ready');
    var observer = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          entries[j].target.classList.add('is-visible');
          observer.unobserve(entries[j].target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    for (var k = 0; k < pending.length; k++) observer.observe(pending[k]);

    function finish() {
      observer.disconnect();
      showAll();
    }
    window.setTimeout(finish, REVEAL_TIMEOUT);
    window.addEventListener('beforeprint', finish);
  }

  /* ---------- Contact form ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MIN_MESSAGE = 10;
  var RECIPIENT = 'arginb6@gmail.com';

  function initForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var fields = {
      name: form.querySelector('#cf-name'),
      email: form.querySelector('#cf-email'),
      message: form.querySelector('#cf-message')
    };
    var status = form.querySelector('#cf-status');
    var statusKey = null;

    function errorEl(input) {
      return document.getElementById(input.id + '-error');
    }

    function showError(input, key) {
      var el = errorEl(input);
      if (key) {
        input.setAttribute('aria-invalid', 'true');
        el.setAttribute('data-error-key', key);
        el.textContent = tr(key);
      } else {
        input.removeAttribute('aria-invalid');
        el.removeAttribute('data-error-key');
        el.textContent = '';
      }
    }

    function setStatus(key, kind) {
      statusKey = key;
      status.textContent = key ? tr(key) : '';
      status.className = 'form-status' + (kind ? ' is-' + kind : '');
    }

    function validateField(name) {
      var value = fields[name].value.trim();
      var key = null;
      if (name === 'name' && !value) key = 'form.err.name';
      if (name === 'email') {
        if (!value) key = 'form.err.emailEmpty';
        else if (!EMAIL_RE.test(value)) key = 'form.err.emailInvalid';
      }
      if (name === 'message' && value.length < MIN_MESSAGE) key = 'form.err.message';
      showError(fields[name], key);
      return !key;
    }

    /* Re-validate a field on blur once it has been touched, and clear errors while typing. */
    Object.keys(fields).forEach(function (name) {
      fields[name].addEventListener('blur', function () {
        if (fields[name].value.trim() || fields[name].hasAttribute('aria-invalid')) validateField(name);
      });
      fields[name].addEventListener('input', function () {
        if (fields[name].hasAttribute('aria-invalid')) validateField(name);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      ['name', 'email', 'message'].forEach(function (name) {
        if (!validateField(name) && !firstInvalid) firstInvalid = fields[name];
      });

      if (firstInvalid) {
        setStatus('form.err.summary', 'error');
        firstInvalid.focus();
        return;
      }

      var name = fields.name.value.trim();
      var email = fields.email.value.trim();
      var message = fields.message.value.trim();
      var body = message + '\n\n— ' + name + ' <' + email + '>';
      var href = 'mailto:' + RECIPIENT +
        '?subject=' + encodeURIComponent(tr('form.subject')) +
        '&body=' + encodeURIComponent(body);

      setStatus('form.ok', 'ok');
      window.location.href = href;
    });

    /* Keep visible messages in the current language after a switch. */
    document.addEventListener('i18n:change', function () {
      var errs = form.querySelectorAll('[data-error-key]');
      for (var i = 0; i < errs.length; i++) errs[i].textContent = tr(errs[i].getAttribute('data-error-key'));
      if (statusKey) status.textContent = tr(statusKey);
    });
  }

  function init() {
    initMenu();
    initReveal();
    initForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
