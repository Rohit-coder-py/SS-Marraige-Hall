/* =========================================================
   SS Marriage Lawn — shared site behaviour
   Header, navigation, footer, floating buttons, config-driven
   facts, counters, facilities, reviews, videos, journal cards,
   JSON-LD and reveal animations. Reads only js/site-config.js.
   ========================================================= */
(function () {
  'use strict';

  var S = window.SITE_CONFIG;
  if (!S) return;

  var doc = document;
  var body = doc.body;
  var root = doc.documentElement;
  var base = body.getAttribute('data-base') || '';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var siteUrl = String(S.siteUrl || '').replace(/\/+$/, '');
  var pagePath = body.getAttribute('data-path') || '';
  var currentPage = body.getAttribute('data-page') || '';

  /* ---------------- Small helpers ---------------- */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function abs(path) {
    return siteUrl + '/' + String(path || '').replace(/^\/+/, '');
  }
  /* Accepts a relative path or an absolute URL and returns it on the
     canonical domain, so blog / social image URLs follow siteUrl. */
  function toAbsolute(url) {
    var value = String(url || '');
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
      return value.replace(/^[a-z][a-z0-9+.-]*:\/\/[^\/]+/i, siteUrl);
    }
    return abs(value);
  }
  function asset(path) {
    return base + String(path || '').replace(/^\/+/, '');
  }
  function qs(sel, ctx) {
    return (ctx || doc).querySelector(sel);
  }
  function qsa(sel, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  }
  function logoPicture(alt, sizes) {
    var widths = S.logoWidths || [480, 960];
    var avif = widths.map(function (w) { return asset(S.logoBase + '-' + w + '.avif') + ' ' + w + 'w'; }).join(', ');
    var webp = widths.map(function (w) { return asset(S.logoBase + '-' + w + '.webp') + ' ' + w + 'w'; }).join(', ');
    var fallback = asset(S.logoBase + '-' + widths[widths.length - 1] + '.webp');
    return '<picture>' +
      '<source type="image/avif" srcset="' + esc(avif) + '" sizes="' + esc(sizes) + '">' +
      '<img src="' + esc(fallback) + '" srcset="' + esc(webp) + '" sizes="' + esc(sizes) + '" width="' + S.logoWidth + '" height="' + S.logoHeight + '" alt="' + esc(alt) + '" decoding="async">' +
      '</picture>';
  }
  function pictureHtml(opts) {
    var widths = opts.widths || [480, 800, 1280];
    var last = widths[widths.length - 1];
    var avif = widths.map(function (w) { return asset(opts.base + '-' + w + '.avif') + ' ' + w + 'w'; }).join(', ');
    var webp = widths.map(function (w) { return asset(opts.base + '-' + w + '.webp') + ' ' + w + 'w'; }).join(', ');
    return '<picture>' +
      '<source type="image/avif" srcset="' + esc(avif) + '" sizes="' + esc(opts.sizes || '100vw') + '">' +
      '<img src="' + esc(asset(opts.base + '-' + last + '.webp')) + '" srcset="' + esc(webp) + '" sizes="' + esc(opts.sizes || '100vw') + '" width="' + opts.width + '" height="' + opts.height + '" alt="' + esc(opts.alt) + '" loading="' + (opts.eager ? 'eager' : 'lazy') + '" decoding="async"' + (opts.fetchpriority ? ' fetchpriority="' + esc(opts.fetchpriority) + '"' : '') + '>' +
      '</picture>';
  }

  /* ---------------- Header ---------------- */
  function renderHeader() {
    var header = qs('#siteHeader');
    if (!header) return;
    var links = S.nav.map(function (item) {
      var current = item.key === currentPage || (currentPage === 'journal' && item.key === 'journal');
      return '<li><a class="nav-link" href="' + esc(base + item.href) + '"' + (current ? ' aria-current="page"' : '') + '>' + esc(item.label) + '</a></li>';
    }).join('');
    header.innerHTML =
      '<div class="wrap header-inner">' +
        '<a class="brand" href="' + esc(base + 'index.html') + '" aria-label="' + esc(S.name) + ' — home">' +
          logoPicture('', '(min-width: 1100px) 160px, 130px') +
        '</a>' +
        '<nav class="main-nav" id="primaryNav" aria-label="Main navigation">' +
          '<ul class="nav-list">' + links + '</ul>' +
          '<a class="btn btn-gold nav-cta" href="' + esc(base + 'contact.html#enquiry') + '">Enquire now</a>' +
        '</nav>' +
        '<a class="btn btn-gold header-cta" href="' + esc(base + 'contact.html#enquiry') + '">Enquire now</a>' +
        '<button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="primaryNav" aria-label="Open menu">' +
          '<span></span><span></span><span></span>' +
        '</button>' +
      '</div>';
  }

  /* ---------------- Footer ---------------- */
  function renderFooter() {
    var footer = qs('#siteFooter');
    if (!footer) return;
    var navLinks = S.nav.map(function (item) {
      return '<li><a href="' + esc(base + item.href) + '">' + esc(item.label) + '</a></li>';
    }).join('');
    var postLinks = (S.posts || []).map(function (post) {
      return '<li><a href="' + esc(base + post.url) + '">' + esc(post.shortTitle || post.title) + '</a></li>';
    }).join('');
    var phones = S.phones.map(function (phone) {
      return '<a href="tel:' + esc(phone.tel) + '">' + esc(phone.display) + '</a>';
    }).join('<br>');
    var email = S.email ? '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a><br>' : '';
    var hours = S.hours ? '<span data-hours>' + esc(S.hours) + '</span><br>' : '';
    footer.innerHTML =
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="brand" href="' + esc(base + 'index.html') + '" aria-label="' + esc(S.name) + ' — home">' + logoPicture(S.name + ', Basti', '200px') + '</a>' +
            '<p>' + esc(S.name) + ' is a marriage lawn and banquet hall in Boknar, Basti, on the Mahson–Mahuli Road. Two spaces, one address, for weddings, receptions and family functions.</p>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h2>Explore</h2>' +
            '<ul class="footer-links">' + navLinks + '</ul>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h2>Journal</h2>' +
            '<ul class="footer-links">' + postLinks + '<li><a href="' + esc(base + 'blog/index.html') + '">All journal notes</a></li><li><a href="' + esc(base + 'review.html') + '">Leave a review</a></li></ul>' +
          '</div>' +
          '<div class="footer-col">' +
            '<h2>Visit us</h2>' +
            '<address>' + esc(S.address.line1) + ', ' + esc(S.address.line2) + '<br>' + esc(S.address.line3) + '<br>' + esc(S.address.city) + ', ' + esc(S.address.region) + ' ' + esc(S.address.postalCode) + '</address>' +
            '<div class="footer-contact" style="margin-top:.6rem">' + phones + '<br>' + email + hours +
              '<a href="' + esc(S.googleMapsUrl) + '" target="_blank" rel="noopener">Get directions on Google Maps ↗</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>&copy; <span data-year>' + new Date().getFullYear() + '</span> ' + esc(S.name) + '. All rights reserved.</span>' +
          '<span>Marriage lawn &amp; banquet hall &middot; Boknar, Basti, Uttar Pradesh</span>' +
          '<span class="footer-legal"><a href="' + esc(base + 'privacy.html') + '">Privacy policy</a><a href="' + esc(base + 'review.html') + '">Leave a review</a></span>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- Floating dock ---------------- */
  function renderDock() {
    var waText = 'Hello ' + S.name + ', I would like to enquire about a date for our celebration.';
    var waHref = 'https://wa.me/' + S.whatsapp.number + '?text=' + encodeURIComponent(waText);
    var html =
      '<div class="float-dock" id="floatDock" role="group" aria-label="Quick contact">' +
        '<a class="float-btn float-call" href="tel:' + esc(S.phones[0].tel) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M5 4h3l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2.2 2A16 16 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/></svg>' +
          '<span>Call now</span>' +
        '</a>' +
        '<a class="float-btn float-wa" href="' + esc(waHref) + '" target="_blank" rel="noopener">' +
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.9c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.3 0-.4.1-.6l.4-.5c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.6 1.1 2.8a10.7 10.7 0 0 0 4.4 3.9c1.6.6 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3Z"/></svg>' +
          '<span>WhatsApp</span>' +
        '</a>' +
        '<button class="float-top" id="toTop" type="button" aria-label="Back to top">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="M12 19V5M6 11l6-6 6 6"/></svg>' +
        '</button>' +
      '</div>';
    body.insertAdjacentHTML('beforeend', html);
  }

  /* ---------------- Hydrate facts ---------------- */
  function hydrate() {
    qsa('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    qsa('[data-address]').forEach(function (el) { el.textContent = S.address.full; });
    qsa('[data-rating-value]').forEach(function (el) { el.textContent = Number(S.rating.value).toFixed(1); });
    qsa('[data-rating-count]').forEach(function (el) { el.textContent = String(S.rating.count); });
    qsa('[data-phone]').forEach(function (el) {
      var phone = S.phones[Number(el.getAttribute('data-phone')) || 0];
      if (!phone) return;
      el.setAttribute('href', 'tel:' + phone.tel);
      el.textContent = phone.display;
    });
    qsa('[data-phone-text]').forEach(function (el) {
      var phone = S.phones[Number(el.getAttribute('data-phone-text')) || 0];
      if (phone) el.textContent = phone.display;
    });
    qsa('[data-wa-link]').forEach(function (el) {
      var text = el.getAttribute('data-wa-text') || ('Hello ' + S.name + ', I would like to enquire about a date.');
      el.setAttribute('href', 'https://wa.me/' + S.whatsapp.number + '?text=' + encodeURIComponent(text));
    });
    qsa('[data-read-reviews]').forEach(function (el) { el.setAttribute('href', S.rating.url); });
    qsa('[data-write-review]').forEach(function (el) {
      var url = S.googleReviewUrl || S.rating.url;
      el.setAttribute('href', url);
    });
    qsa('[data-write-review-label]').forEach(function (el) {
      el.textContent = S.googleReviewUrl ? 'Write a Google review' : 'Open our Google listing';
    });
    qsa('[data-email-item]').forEach(function (el) {
      if (!S.email) { el.hidden = true; return; }
      el.hidden = false;
      qsa('[data-email-link]', el).forEach(function (a) {
        a.setAttribute('href', 'mailto:' + S.email);
        a.textContent = S.email;
      });
    });
    qsa('[data-hours-item]').forEach(function (el) {
      if (!S.hours) { el.hidden = true; return; }
      el.hidden = false;
      qsa('[data-hours]', el).forEach(function (h) { h.textContent = S.hours; });
    });
    qsa('[data-map-embed]').forEach(function (iframe) { iframe.setAttribute('src', S.mapEmbedUrl); });
    qsa('[data-event-options]').forEach(function (sel) {
      sel.innerHTML = '<option value="" disabled selected>Select event type</option>' + S.eventTypes.map(function (type) {
        return '<option value="' + esc(type) + '">' + esc(type) + '</option>';
      }).join('');
    });
    qsa('[data-event]').forEach(function (el) {
      var ev = el.getAttribute('data-event');
      if (!ev) return;
      var href = el.getAttribute('href') || '';
      if (href.indexOf('contact.html') !== -1 && href.indexOf('event=') === -1) {
        el.setAttribute('href', base + 'contact.html?event=' + encodeURIComponent(ev) + '#enquiry');
      }
    });
    qsa('[data-getting-here]').forEach(function (list) {
      list.innerHTML = (S.gettingHere || []).map(function (place) {
        return '<li>' + esc(place.label) + ' — ' + esc(place.detail) + '</li>';
      }).join('');
    });
  }

  /* ---------------- Stats + counters ---------------- */
  function renderStats() {
    qsa('[data-stats]').forEach(function (container) {
      container.innerHTML = (S.stats || []).map(function (stat) {
        var dec = stat.decimals || 0;
        var finalText = (dec ? Number(stat.value).toFixed(dec) : String(Math.round(stat.value))) + (stat.suffix || '');
        var srValue = (dec ? Number(stat.value).toFixed(dec) : String(Math.round(stat.value))) + (stat.suffix ? (stat.suffix === '★' ? ' stars' : ' ' + stat.suffix) : '');
        return '<div class="stat reveal">' +
          '<b class="stat-num" aria-hidden="true"><span data-count="' + esc(stat.value) + '" data-decimals="' + dec + '" data-suffix="' + esc(stat.suffix || '') + '">' + esc(finalText) + '</span></b>' +
          '<span class="stat-label"><span class="sr-only">' + esc(srValue) + ' </span>' + esc(stat.label) + '</span>' +
          '</div>';
      }).join('');
    });
  }
  function initCounters() {
    var counters = qsa('[data-count]');
    if (!counters.length) return;
    function finalText(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (isNaN(target)) return '';
      return (dec ? target.toFixed(dec) : String(Math.round(target))) + suffix;
    }
    if (reduced || !('IntersectionObserver' in window)) {
      counters.forEach(function (el) { el.textContent = finalText(el); });
      return;
    }
    function animate(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var start = null;
      var duration = 1300;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = target * eased;
        el.textContent = (dec ? value.toFixed(dec) : String(Math.round(value))) + suffix;
        if (p < 1) window.requestAnimationFrame(step);
        else el.textContent = finalText(el);
      }
      window.requestAnimationFrame(step);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        animate(entry.target);
      });
    }, { threshold: 0.35 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Facilities ---------------- */
  function stripTags(html) {
    var tmp = doc.createElement('div');
    tmp.innerHTML = html;
    return tmp.innerHTML; /* already escaped config */
  }
  function renderFacilities() {
    var grid = qs('[data-facilities]');
    if (!grid) return;
    var rows = (S.facilities || []).filter(function (item) {
      return item && item.value !== null && item.value !== undefined && String(item.value).trim() !== '';
    });
    if (!rows.length) {
      var section = grid.closest('[data-facilities-section]');
      if (section) section.hidden = true;
      return;
    }
    grid.innerHTML = rows.map(function (item) {
      return '<div class="facility reveal">' +
        '<span class="facility-label">' + esc(item.label) + '</span>' +
        '<span class="facility-value">' + esc(item.value) + '</span>' +
        '</div>';
    }).join('');
  }

  /* ---------------- Reviews ---------------- */
  function renderReviews() {
    var grid = qs('[data-reviews]');
    if (!grid) return;
    var reviews = S.reviews || [];
    if (!reviews.length) { grid.hidden = true; return; }
    grid.hidden = false;
    grid.innerHTML = reviews.map(function (review) {
      var source = esc(review.source || 'Google');
      var meta = esc(review.date || '');
      var sourceHtml = review.sourceUrl
        ? '<a href="' + esc(review.sourceUrl) + '" target="_blank" rel="noopener">' + source + '</a>'
        : source;
      return '<article class="review-card reveal">' +
        '<blockquote class="review-quote">&ldquo;' + esc(review.quote) + '&rdquo;</blockquote>' +
        '<cite>' + esc(review.name) + '</cite>' +
        '<span class="review-source">' + (meta ? meta + ' · ' : '') + 'Via ' + sourceHtml + '</span>' +
        '</article>';
    }).join('');
  }

  /* ---------------- Journal cards ---------------- */
  function formatDate(iso) {
    try {
      return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    } catch (err) {
      return iso;
    }
  }
  function postCardHtml(post) {
    var widths = post.coverWidths || [480, 800, 1280];
    var sizes = '(min-width: 1100px) 360px, (min-width: 560px) 46vw, 100vw';
    return '<article class="post-card reveal">' +
      '<a class="post-card-media" href="' + esc(base + post.url) + '" tabindex="-1" aria-hidden="true">' +
        pictureHtml({ base: post.coverBase, widths: widths, width: post.coverWidth, height: post.coverHeight, alt: post.coverAlt, sizes: sizes }) +
      '</a>' +
      '<div class="post-card-body">' +
        '<p class="post-meta"><span>' + esc(post.category) + '</span><span aria-hidden="true">·</span><span>' + esc(formatDate(post.date)) + '</span><span aria-hidden="true">·</span><span>' + esc(post.reading) + '</span></p>' +
        '<h3><a href="' + esc(base + post.url) + '">' + esc(post.title) + '</a></h3>' +
        '<p>' + esc(post.excerpt) + '</p>' +
        '<a class="link-arrow" href="' + esc(base + post.url) + '">Read the note</a>' +
      '</div>' +
    '</article>';
  }
  function renderJournal() {
    qsa('[data-journal]').forEach(function (container) {
      var limit = parseInt(container.getAttribute('data-limit') || '0', 10);
      var posts = limit > 0 ? (S.posts || []).slice(0, limit) : (S.posts || []);
      container.innerHTML = posts.map(postCardHtml).join('');
    });
    var related = qs('[data-related-posts]');
    if (related) {
      var currentSlug = body.getAttribute('data-post');
      related.innerHTML = (S.posts || []).filter(function (post) { return post.slug !== currentSlug; }).map(postCardHtml).join('');
      var section = related.closest('[data-related-section]');
      if (section && !related.children.length) section.hidden = true;
    }
  }

  /* ---------------- Videos ---------------- */
  function renderVideos() {
    var section = qs('[data-videos-section]');
    var grid = qs('[data-videos]');
    if (!grid) return;
    var videos = S.videos || [];
    if (!videos.length) {
      if (section) section.hidden = true;
      return;
    }
    grid.innerHTML = videos.map(function (video, i) {
      return '<article class="video-card reveal">' +
        '<div class="video-frame">' +
          '<video muted loop playsinline preload="none" poster="' + esc(asset(video.poster)) + '" width="' + esc(video.width) + '" height="' + esc(video.height) + '" data-src="' + esc(asset(video.src)) + '" aria-label="' + esc(video.title) + '"></video>' +
          '<button class="video-toggle" type="button" aria-label="Play clip: ' + esc(video.title) + '" data-video-toggle="' + i + '">Play clip</button>' +
        '</div>' +
        '<div class="video-body"><h3>' + esc(video.title) + '</h3><p>' + esc(video.text) + '</p></div>' +
      '</article>';
    }).join('');

    qsa('.video-card', grid).forEach(function (card) {
      var video = qs('video', card);
      var button = qs('.video-toggle', card);
      if (!video || !button) return;
      var loaded = false;
      var userPaused = false;
      function setLabel(playing) {
        button.textContent = playing ? 'Pause clip' : 'Play clip';
      }
      function load() {
        if (loaded) return;
        loaded = true;
        video.setAttribute('src', video.getAttribute('data-src'));
        video.load();
      }
      function play() {
        load();
        var result = video.play();
        if (result && result.catch) result.catch(function () { setLabel(false); });
        setLabel(true);
      }
      function pause() {
        video.pause();
        setLabel(false);
      }
      button.addEventListener('click', function () {
        if (video.paused) { userPaused = false; play(); }
        else { userPaused = true; pause(); }
      });
      video.addEventListener('click', function () {
        if (video.paused) { userPaused = false; play(); }
        else { userPaused = true; pause(); }
      });
      video.addEventListener('pause', function () { setLabel(false); });
      video.addEventListener('play', function () { setLabel(true); });

      if ('IntersectionObserver' in window) {
        var canAuto = !reduced;
        var near = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            near.unobserve(entry.target);
            load();
            if (canAuto) play();
          });
        }, { rootMargin: '220px 0px' });
        near.observe(card);

        if (canAuto) {
          var visibility = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (!loaded) return;
              if (!entry.isIntersecting) { video.pause(); }
              else if (!userPaused) { play(); }
            });
          }, { threshold: 0.35 });
          visibility.observe(card);
        }
      }
    });
  }

  /* ---------------- Mobile menu ---------------- */
  function initMenu() {
    var toggle = qs('#navToggle');
    var nav = qs('#primaryNav');
    if (!toggle || !nav) return;
    var main = qs('#main');
    var footer = qs('#siteFooter');
    var dock = qs('#floatDock');
    var open = false;

    function focusable() {
      return [toggle].concat(qsa('a[href], button', nav));
    }
    function setOpen(next) {
      open = next;
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      body.classList.toggle('menu-open', open);
      if ('inert' in HTMLElement.prototype) {
        if (main) main.inert = open;
        if (footer) footer.inert = open;
        if (dock) dock.inert = open;
      }
      if (open) {
        var first = qs('a[href]', nav);
        if (first) first.focus();
      } else {
        toggle.focus();
      }
    }
    toggle.addEventListener('click', function () { setOpen(!open); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { setOpen(false); }
    });
    doc.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var list = focusable().filter(function (el) { return el.offsetParent !== null; });
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !list.includes(doc.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (doc.activeElement === last || !list.includes(doc.activeElement))) {
        e.preventDefault(); first.focus();
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1100 && open) setOpen(false); });
  }

  /* ---------------- Scroll state ---------------- */
  function initScroll() {
    var header = qs('#siteHeader');
    var toTop = qs('#toTop');
    var raf = false;
    function update() {
      raf = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('scrolled', y > 12);
      if (toTop) toTop.classList.toggle('is-visible', y > 650);
    }
    window.addEventListener('scroll', function () {
      if (raf) return;
      raf = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  }

  /* ---------------- Reveal ---------------- */
  /* Keeps one shared observer, so it can be called again after parts of
     the page (videos, reviews) are rendered later to pick up new cards. */
  var revealObserver = null;
  function initReveal() {
    var els = qsa('.reveal:not(.in):not([data-reveal-watched])');
    if (!els.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    }
    els.forEach(function (el) {
      el.setAttribute('data-reveal-watched', '');
      revealObserver.observe(el);
    });
  }

  /* ---------------- SEO: canonical, structured data ---------------- */
  function setCanonical() {
    var url = siteUrl + '/' + pagePath;
    var link = qs('link[rel="canonical"]');
    if (link) link.setAttribute('href', url);
    var ogUrl = qs('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', url);
  }
  function injectJsonLd(data) {
    var script = doc.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-site-schema', 'true');
    script.textContent = JSON.stringify(data);
    doc.head.appendChild(script);
  }
  function orgRef() {
    return {
      '@type': 'Organization',
      name: S.name,
      url: siteUrl + '/',
      logo: { '@type': 'ImageObject', url: abs(S.logoBase + '-480.webp'), width: 480, height: 160 }
    };
  }
  function initSchema() {
    var breadcrumb = qs('nav.breadcrumb');
    if (breadcrumb) {
      var items = qsa('li', breadcrumb).map(function (li, i) {
        var a = qs('a', li);
        if (a) {
          var href = a.getAttribute('href') || '';
          var url = new URL(href, siteUrl + '/' + pagePath).href;
          if (url === siteUrl + '/index.html') url = siteUrl + '/';
          if (/\/index\.html$/.test(url) && !/\/blog\/index\.html$/.test(url)) url = url.replace(/index\.html$/, '');
          return { '@type': 'ListItem', position: i + 1, name: a.textContent.trim(), item: url };
        }
        return { '@type': 'ListItem', position: i + 1, name: li.textContent.trim() };
      });
      injectJsonLd({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items
      });
    }

    if (currentPage === 'home') {
      var venue = {
        '@context': 'https://schema.org',
        '@type': ['LocalBusiness', 'EventVenue'],
        '@id': siteUrl + '/#venue',
        name: S.name,
        alternateName: S.alternateName,
        description: (qs('meta[name="description"]') || {}).content || '',
        url: siteUrl + '/',
        image: [toAbsolute(S.ogImage)],
        logo: { '@type': 'ImageObject', url: abs(S.logoBase + '-960.webp'), width: 960, height: 320 },
        telephone: S.phones.map(function (p) { return p.tel; }),
        address: {
          '@type': 'PostalAddress',
          streetAddress: S.address.line1 + ', ' + S.address.line2 + ', ' + S.address.line3,
          addressLocality: S.address.city,
          addressRegion: S.address.region,
          postalCode: S.address.postalCode,
          addressCountry: S.address.country
        },
        geo: { '@type': 'GeoCoordinates', latitude: S.geo.lat, longitude: S.geo.lng },
        hasMap: S.googleMapsUrl,
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(S.rating.value),
          reviewCount: String(S.rating.count),
          bestRating: '5',
          worstRating: '1'
        },
        sameAs: [S.googleMapsUrl]
      };
      if (S.email) venue.email = S.email;
      if (S.established) venue.foundingDate = String(S.established);
      if (S.hours) venue.description += ' Visiting hours: ' + S.hours + '.';
      if (!qs('script[data-schema-static="venue"]')) injectJsonLd(venue);
    }

    var postSlug = body.getAttribute('data-post');
    if (postSlug && !qs('script[data-schema-static="article"]')) {
      var post = (S.posts || []).filter(function (p) { return p.slug === postSlug; })[0];
      if (post) {
        injectJsonLd({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.description,
          image: [toAbsolute(post.ogImage || S.ogImage)],
          datePublished: post.date,
          dateModified: post.modified || post.date,
          inLanguage: 'en-IN',
          articleSection: post.category,
          author: orgRef(),
          publisher: orgRef(),
          mainEntityOfPage: { '@type': 'WebPage', '@id': abs(post.url) },
          isPartOf: { '@type': 'Blog', '@id': siteUrl + '/blog/index.html', name: S.name + ' Journal' }
        });
      }
    }
  }

  /* ---------------- Boot ----------------
     Above-the-fold pieces render immediately. The rest is queued in
     small idle chunks so the main thread is not blocked by one long
     task while the page is becoming interactive. */
  function queue(title, task) {
    var idle = window.requestIdleCallback || function (cb) { return window.setTimeout(cb, 0); };
    idle(function () {
      try { task(); } catch (err) { /* keep the rest of the queue moving */ }
      next();
    }, { timeout: 900 });
  }
  var queueIndex = 0;
  var queueTasks = [
    renderFooter,
    function () { renderStats(); initCounters(); },
    renderFacilities,
    renderReviews,
    renderJournal,
    renderVideos,
    hydrate,
    initReveal
  ];
  function next() {
    if (queueIndex >= queueTasks.length) return;
    queue('boot', queueTasks[queueIndex++]);
  }

  renderHeader();
  renderDock();
  hydrate();
  initMenu();
  initScroll();
  setCanonical();
  initSchema();
  initReveal();
  next();
})();
