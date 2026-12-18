/* =========================================================
   SS Marriage Lawn — page interactions
   Venue slider, gallery filters, accessible lightbox,
   and the home enquiry form (validates, then opens WhatsApp).
   ========================================================= */
(function () {
  'use strict';

  var S = window.SITE_CONFIG;
  var doc = document;
  var body = doc.body;
  var base = body.getAttribute('data-base') || '';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function qs(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ---------------------------------------------------------
     Venue slider — arrow buttons scroll the card rail
     --------------------------------------------------------- */
  function initSlider() {
    qsa('[data-slider]').forEach(function (slider) {
      var id = slider.getAttribute('data-slider');
      var prev = qs('[data-slider-prev="' + id + '"]');
      var next = qs('[data-slider-next="' + id + '"]');
      if (!prev || !next) return;

      function step() {
        var first = slider.firstElementChild;
        if (!first) return slider.clientWidth * 0.8;
        var gap = parseFloat(getComputedStyle(slider).columnGap || getComputedStyle(slider).gap || '0') || 0;
        return first.getBoundingClientRect().width + gap;
      }
      function update() {
        var max = slider.scrollWidth - slider.clientWidth;
        prev.disabled = slider.scrollLeft <= 4;
        next.disabled = slider.scrollLeft >= max - 4;
      }
      function go(dir) {
        slider.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
      }
      prev.addEventListener('click', function () { go(-1); });
      next.addEventListener('click', function () { go(1); });
      slider.addEventListener('scroll', function () {
        window.requestAnimationFrame(update);
      }, { passive: true });
      window.addEventListener('resize', update);
      update();
    });
  }

  /* ---------------------------------------------------------
     Gallery filters + lightbox
     --------------------------------------------------------- */
  function initGallery() {
    var grid = qs('[data-gallery]');
    if (!grid) return;

    var tiles = qsa('.tile', grid);
    var filterButtons = qsa('[data-filter]');
    var status = qs('[data-gallery-status]');
    var total = tiles.length;
    var currentList = tiles.slice();
    var currentIndex = 0;

    /* ---- Filters ---- */
    function applyFilter(filter) {
      currentList = [];
      tiles.forEach(function (tile) {
        var match = filter === 'all' || tile.getAttribute('data-cat') === filter;
        tile.hidden = !match;
        if (match) currentList.push(tile);
      });
      if (status) {
        status.textContent = filter === 'all'
          ? 'Showing all ' + total + ' moments from around the venue.'
          : 'Showing ' + currentList.length + ' of ' + total + ' moments.';
      }
    }
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter') || 'all';
        filterButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        applyFilter(filter);
      });
    });

    /* ---- Lightbox (uses native <dialog>) ---- */
    if (typeof HTMLDialogElement === 'undefined') return;

    var dialog = doc.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.id = 'lightbox';
    dialog.setAttribute('aria-label', 'Gallery photo viewer');
    dialog.innerHTML =
      '<div class="lightbox-inner">' +
        '<button class="lightbox-btn lightbox-close" type="button" aria-label="Close photo viewer">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
        '<button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous photo">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>' +
        '</button>' +
        '<button class="lightbox-btn lightbox-next" type="button" aria-label="Next photo">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>' +
        '</button>' +
        '<div class="lightbox-picture" hidden>' +
          '<picture>' +
            '<source type="image/avif" data-lb-srcset>' +
            '<img data-lb-img alt="" width="1280" height="850" decoding="async">' +
          '</picture>' +
        '</div>' +
        '<p class="lightbox-caption" data-lb-caption aria-live="polite"></p>' +
        '<p class="sr-only" data-lb-count aria-live="polite"></p>' +
      '</div>';
    body.appendChild(dialog);

    var img = qs('[data-lb-img]', dialog);
    var pictureWrap = qs('.lightbox-picture', dialog);
    var source = qs('[data-lb-srcset]', dialog);
    var caption = qs('[data-lb-caption]', dialog);
    var count = qs('[data-lb-count]', dialog);
    var btnClose = qs('.lightbox-close', dialog);
    var btnPrev = qs('.lightbox-prev', dialog);
    var btnNext = qs('.lightbox-next', dialog);
    var lastTrigger = null;

    function show(index) {
      if (!currentList.length) return;
      currentIndex = (index + currentList.length) % currentList.length;
      var tile = currentList[currentIndex];
      var imgEl = qs('img', tile);
      var baseName = tile.getAttribute('data-full');
      var w = tile.getAttribute('data-width') || '1280';
      var h = tile.getAttribute('data-height') || '850';
      if (baseName) {
        source.setAttribute('srcset', base + baseName + '.avif 1600w');
        img.setAttribute('src', base + baseName + '.webp');
        img.setAttribute('srcset', base + baseName + '.webp 1600w');
      } else if (imgEl) {
        img.removeAttribute('srcset');
        img.setAttribute('src', imgEl.currentSrc || imgEl.src);
      }
      if (pictureWrap) pictureWrap.hidden = false;
      img.setAttribute('width', w);
      img.setAttribute('height', h);
      img.setAttribute('alt', imgEl ? imgEl.getAttribute('alt') || '' : '');
      caption.textContent = tile.getAttribute('data-caption') || '';
      count.textContent = 'Photo ' + (currentIndex + 1) + ' of ' + currentList.length;
      var multiple = currentList.length > 1;
      btnPrev.hidden = !multiple;
      btnNext.hidden = !multiple;
    }

    function open(tile) {
      currentList = tiles.filter(function (t) { return !t.hidden; });
      var idx = currentList.indexOf(tile);
      lastTrigger = tile;
      show(idx < 0 ? 0 : idx);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      doc.documentElement.style.overflow = 'hidden';
    }
    function close() {
      if (dialog.open) dialog.close();
    }
    function cleanup() {
      doc.documentElement.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }

    tiles.forEach(function (tile) {
      tile.addEventListener('click', function (e) {
        e.preventDefault();
        open(tile);
      });
    });
    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', function () { show(currentIndex - 1); });
    btnNext.addEventListener('click', function () { show(currentIndex + 1); });
    dialog.addEventListener('close', cleanup);
    dialog.addEventListener('cancel', function () {
      /* native Esc closes the dialog; cleanup runs on close */
    });
    /* Click on the dark backdrop closes the viewer */
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) close();
    });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(currentIndex - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(currentIndex + 1); }
    });

    /* Swipe left / right on touch screens */
    var startX = 0;
    var startY = 0;
    var tracking = false;
    dialog.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    dialog.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - startX;
      var dy = t.clientY - startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        show(currentIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     Enquiry form — validate, then hand off to WhatsApp
     --------------------------------------------------------- */
  function initEnquiry() {
    var form = qs('[data-enquiry-form]');
    if (!form || !S) return;

    var status = qs('[data-form-status]', form) || qs('#formStatus');
    var fallback = qs('[data-form-fallback]');
    var submitBtn = qs('button[type="submit"]', form);
    var attempted = false;

    var fields = {
      name: form.elements['name'],
      phone: form.elements['phone'],
      eventType: form.elements['eventType'],
      date: form.elements['date'],
      guests: form.elements['guests'],
      notes: form.elements['notes']
    };

    /* Preselect event type from ?event= links */
    try {
      var params = new URLSearchParams(window.location.search);
      var ev = params.get('event');
      if (ev && fields.eventType) {
        var match = qsa('option', fields.eventType).some(function (opt) { return opt.value === ev; });
        if (match) fields.eventType.value = ev;
      }
    } catch (err) { /* older browsers */ }

    /* Clear an error as soon as the visitor starts fixing the field */
    Object.keys(fields).forEach(function (key) {
      var input = fields[key];
      if (!input) return;
      var clear = function () { setError(input, ''); };
      input.addEventListener('input', clear);
      input.addEventListener('change', clear);
    });

    function errorEl(input) {
      var id = input.getAttribute('aria-describedby');
      return id ? doc.getElementById(id) : null;
    }
    function setError(input, message) {
      var field = input.closest('.field');
      var el = errorEl(input);
      if (el) el.textContent = message || '';
      if (field) field.classList.toggle('invalid', !!message);
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    function digits(value) {
      return String(value || '').replace(/\D/g, '');
    }

    function validators() {
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      return [
        {
          input: fields.name,
          check: function () {
            var v = fields.name.value.trim();
            if (v.length < 2) return 'Please tell us your name.';
            if (v.length > 80) return 'Please keep your name under 80 characters.';
            return '';
          }
        },
        {
          input: fields.phone,
          check: function () {
            var d = digits(fields.phone.value);
            if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
            if (d.length === 11 && d.indexOf('0') === 0) d = d.slice(1);
            if (!d) return 'Please enter your phone number.';
            if (!/^[6-9]\d{9}$/.test(d)) return 'Enter a 10-digit Indian mobile number, e.g. 98765 43210.';
            return '';
          },
          normalize: function () {
            var d = digits(fields.phone.value);
            if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
            if (d.length === 11 && d.indexOf('0') === 0) d = d.slice(1);
            return d;
          }
        },
        {
          input: fields.eventType,
          check: function () {
            if (!fields.eventType.value) return 'Please choose the type of event.';
            return '';
          }
        },
        {
          input: fields.date,
          check: function () {
            var v = fields.date.value;
            if (!v) return '';
            var chosen = new Date(v + 'T00:00:00');
            if (isNaN(chosen.getTime())) return 'Please check the date.';
            if (chosen < today) return 'Please pick today or a future date.';
            return '';
          }
        },
        {
          input: fields.guests,
          check: function () {
            var v = fields.guests.value.trim();
            if (!v) return '';
            if (!/^\d{1,5}$/.test(v) || Number(v) < 1) return 'Please enter the number of guests as a whole number.';
            return '';
          }
        }
      ];
    }

    function validate() {
      var firstInvalid = null;
      var phoneNormalized = '';
      validators().forEach(function (rule) {
        if (!rule.input) return;
        var msg = rule.check();
        setError(rule.input, msg);
        if (msg && !firstInvalid) firstInvalid = rule.input;
        if (rule.normalize) phoneNormalized = rule.normalize();
      });
      return { firstInvalid: firstInvalid, phone: phoneNormalized };
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      attempted = true;
      if (status) status.textContent = '';
      if (fallback) fallback.hidden = true;

      /* Honeypot: silently stop bots */
      if (form.elements['company'] && form.elements['company'].value.trim() !== '') return;

      var result = validate();
      if (result.firstInvalid) {
        if (status) status.textContent = 'Please check the highlighted fields and try again.';
        result.firstInvalid.focus();
        return;
      }

      var name = fields.name.value.trim();
      var eventType = fields.eventType.value;
      var date = fields.date.value;
      var guests = fields.guests.value.trim();
      var notes = fields.notes.value.trim();

      var dateText = '';
      if (date) {
        try {
          dateText = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (err) { dateText = date; }
      }

      var lines = [
        'Hello ' + S.name + ',',
        'I would like to enquire about a date for our celebration.',
        '',
        'Name: ' + name,
        'Phone: +91 ' + result.phone,
        'Event: ' + eventType,
        dateText ? 'Preferred date: ' + dateText : 'Preferred date: Not decided yet',
        guests ? 'Approx. guests: ' + guests : 'Approx. guests: Not sure yet',
        notes ? 'Notes: ' + notes : ''
      ].filter(function (line) { return line !== ''; });
      var message = lines.join('\n');
      var url = 'https://wa.me/' + S.whatsapp.number + '?text=' + encodeURIComponent(message);

      if (fallback) {
        fallback.setAttribute('href', url);
        fallback.hidden = false;
      }
      if (status) status.textContent = 'Opening WhatsApp with your enquiry. Send the message there and we will reply as soon as we can.';
      if (submitBtn) submitBtn.disabled = false;

      var win = window.open(url, '_blank', 'noopener');
      if (win) {
        try { win.opener = null; } catch (err) { /* ignore */ }
      } else if (status) {
        status.textContent = 'Your browser blocked the WhatsApp window. Tap the link below to open it.';
      }
    });
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  initSlider();
  initGallery();
  initEnquiry();
})();
