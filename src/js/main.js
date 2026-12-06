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
    }

    function inMenu(el) {
      return !!el && (el === button || nav.contains(el));
    }

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    button.addEventListener('click', function () {
      var open = !isOpen();
      setOpen(open);
      /* Move focus into the opened panel so keyboard users land on the first link. */
      if (open) {
        var first = nav.querySelector('a[href]');
        if (first) first.focus();
      }
    });

    /* Close the panel when keyboard focus moves outside both the panel and the button.
       relatedTarget is null when focus leaves the page or a click lands on a
       non-focusable element (e.g. Safari does not focus buttons on click): ignore that. */
    function onFocusOut(e) {
      if (isOpen() && e.relatedTarget && !inMenu(e.relatedTarget)) setOpen(false);
    }
    nav.addEventListener('focusout', onFocusOut);
    button.addEventListener('focusout', onFocusOut);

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
   * Nothing is ever hidden in advance: .reveal elements are fully visible by
   * default (screenshots, print, no-JS, checkers that do not scroll). The fade-up
   * keyframe animation (style.css, .is-revealing) is started only when an element
   * scrolls into view, so it is at opacity 0 only during the animation itself.
   * Elements already on screen at load (the first IntersectionObserver report
   * for each element) are left alone. No timers. Skipped for reduced motion and
   * without IntersectionObserver.
   */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!items.length || reduced || !('IntersectionObserver' in window)) return;

    var seen = new WeakSet();
    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var el = entries[i].target;
        var initial = !seen.has(el);
        seen.add(el);
        if (!entries[i].isIntersecting) continue;
        observer.unobserve(el);
        if (!initial) el.classList.add('is-revealing');
      }
    });

    for (var k = 0; k < items.length; k++) observer.observe(items[k]);
  }

  /* ---------- Contact form ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MIN_MESSAGE = 10;
  var RECIPIENT = 'arginb6@gmail.com';
  var MAX_MAILTO = 1800; /* longer mailto: links are cut or ignored by some mail apps */

  function initForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    /* The form works only with JavaScript (it builds a mailto: link), so it is
       hidden in the HTML and shown here; without JS the visible e-mail link remains. */
    form.removeAttribute('hidden');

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
      if (statusKey === 'form.err.summary' && !form.querySelector('[aria-invalid="true"]')) setStatus(null);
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
      var href = mailtoHref(body);

      if (href.length <= MAX_MAILTO) {
        setStatus('form.ok', 'ok');
        window.location.href = href;
        return;
      }

      /* Too long for a mailto: link (Cyrillic text is ~6 encoded characters per letter).
         Copy the full message to the clipboard and open the mail app with a short
         body asking to paste it. Without a working Clipboard API, ask to shorten. */
      function tooLong() {
        setStatus('form.err.tooLong', 'error');
        fields.message.focus();
      }
      var clipboard = window.navigator && window.navigator.clipboard;
      if (!clipboard || typeof clipboard.writeText !== 'function') {
        tooLong();
        return;
      }
      var copying;
      try {
        copying = clipboard.writeText(body);
      } catch (err) {
        tooLong();
        return;
      }
      Promise.resolve(copying).then(function () {
        setStatus('form.copied', 'ok');
        window.location.href = mailtoHref(tr('form.pasteBody'));
      }, tooLong);
    });

    function mailtoHref(body) {
      return 'mailto:' + RECIPIENT +
        '?subject=' + encodeURIComponent(tr('form.subject')) +
        '&body=' + encodeURIComponent(body);
    }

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
