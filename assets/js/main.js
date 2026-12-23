/* CamGotIT IT Services — site interactions */
(function () {
  'use strict';

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // ---------- Mobile navigation ----------
  var burger = document.querySelector('.nav-burger');
  var nav = document.getElementById('primary-nav');

  function setNav(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      setNav(burger.getAttribute('aria-expanded') !== 'true');
    });
    // Close the menu after choosing a link
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 1021px)').addEventListener('change', function (mq) {
      if (mq.matches) setNav(false);
    });
  }

  // ---------- Active nav link while scrolling ----------
  var ids = ['services', 'about', 'service-area'];
  function updateActive() {
    var line = window.innerHeight * 0.35;
    var current = '';
    ids.forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      var box = section.getBoundingClientRect();
      if (box.top <= line && box.bottom > line) current = id;
    });
    ids.forEach(function (id) {
      var link = document.querySelector('.nav-link[href="#' + id + '"]');
      if (link) link.classList.toggle('is-active', id === current);
    });
  }

  // ---------- Mobile quick-action bar ----------
  var bar = document.querySelector('.mobile-bar');
  var hero = document.querySelector('.hero');
  var contact = document.getElementById('contact');
  function updateBar() {
    if (!bar || !hero || !contact) return;
    var pastHero = hero.getBoundingClientRect().bottom < 0;
    var atContact = contact.getBoundingClientRect().top < window.innerHeight * 0.8;
    bar.classList.toggle('show', pastHero && !atContact);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateActive(); updateBar(); ticking = false; });
  }, { passive: true });
  updateActive();
  updateBar();

  // ---------- Quote form ----------
  var form = document.getElementById('quote-form');
  var serviceSelect = document.getElementById('f-service');
  document.querySelectorAll('[data-service]').forEach(function (card) {
    card.addEventListener('click', function () {
      if (serviceSelect) serviceSelect.value = card.getAttribute('data-service');
    });
  });
  // City or ZIP is required for in-home visits, to check travel before quoting
  var typeSelect = document.getElementById('f-type');
  var cityInput = document.getElementById('f-city');
  var cityMark = document.getElementById('f-city-mark');
  if (typeSelect && cityInput && cityMark) {
    var syncCity = function () {
      var inHome = typeSelect.value === 'In-Home';
      cityInput.required = inHome;
      cityMark.hidden = !inHome;
    };
    typeSelect.addEventListener('change', syncCity);
    syncCity();
  }

  // Validation messages next to each field, and a clear message if sending fails.
  // Without JavaScript the form still posts normally with the browser's own checks.
  if (form && window.fetch && window.FormData) {
    var status = document.getElementById('form-status');
    var button = form.querySelector('button[type="submit"]');
    var buttonText = button.textContent;
    var messages = {
      'f-name': 'Please enter your name.',
      'f-email': 'Please enter your email so we can reply.',
      'f-type': 'Please choose Remote, In-Home, or Not sure.',
      'f-city': 'Please enter your city or ZIP for an in-home visit.',
      'f-message': 'Please tell us what you need help with.'
    };
    form.noValidate = true;

    var showError = function (input, text) {
      var id = input.id + '-error';
      var note = document.getElementById(id);
      if (!text) {
        if (note) note.remove();
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        return;
      }
      if (!note) {
        note = document.createElement('p');
        note.id = id;
        note.className = 'field-error';
        input.closest('.field').appendChild(note);
      }
      note.textContent = text;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', id);
    };
    var check = function (input) {
      if (input.required && !input.value.trim()) return messages[input.id] || 'Please fill this in.';
      if (input.validity.typeMismatch) return 'That email doesn’t look right. Example: name@example.com';
      return '';
    };
    var inputs = Array.prototype.slice.call(form.querySelectorAll('.field input, .field select, .field textarea'));
    var setStatus = function (text) {
      status.textContent = text;
      status.hidden = !text;
    };
    // Once a field is marked, clear its message as soon as it is fixed
    ['input', 'change'].forEach(function (type) {
      form.addEventListener(type, function () {
        var left = 0;
        inputs.forEach(function (input) {
          if (input.getAttribute('aria-invalid') !== 'true') return;
          var text = check(input);
          showError(input, text);
          if (text) left += 1;
        });
        if (!left) setStatus('');
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (button.disabled) return;
      var invalid = inputs.filter(function (input) {
        var text = check(input);
        showError(input, text);
        return text;
      });
      if (invalid.length) {
        setStatus('Your request hasn’t been sent yet. Please fix the ' +
          (invalid.length === 1 ? 'field' : invalid.length + ' fields') + ' marked in red.');
        invalid[0].focus({ preventScroll: true });
        invalid[0].closest('.field').scrollIntoView({ block: 'center' });
        return;
      }

      setStatus('');
      button.disabled = true;
      button.textContent = 'Sending…';
      var data = new FormData(form);
      var thanks = data.get('redirect') || '/thanks.html';
      data.delete('redirect'); // handled here, so the reply comes back as JSON
      fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
        .then(function (response) {
          return response.json().then(function (result) {
            if (!response.ok || !result.success) throw new Error(result.message || 'Request failed');
            window.location.href = thanks;
          });
        })
        .catch(function () {
          button.disabled = false;
          button.textContent = buttonText;
          setStatus('Sorry, we couldn’t confirm your request was sent. Everything you typed is still here, so you can try again, or call (601) 761-9783.');
          status.scrollIntoView({ block: 'center' });
        });
    });
    // Coming back with the browser's Back button should not leave the button stuck
    window.addEventListener('pageshow', function () {
      button.disabled = false;
      button.textContent = buttonText;
    });
  }
})();
