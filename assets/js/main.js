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

  // Browser-native validation and submission to third-party service.
  if (form) {
    form.addEventListener('submit', function (event) {
      if (!form.checkValidity()) { event.preventDefault(); form.reportValidity(); }
    });
  }
})();
