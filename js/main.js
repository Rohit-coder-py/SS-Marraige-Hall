/* =========================================================
   SS Marriage Lawn — premium site behaviour
   Loader · hero reveal · splits · parallax · scrollspy ·
   gallery filters + lightbox · WhatsApp enquiry · menu
   ========================================================= */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Split text into animated words ---------------- */
  function splitWords(root) {
    var index = 0;
    function process(parent) {
      Array.prototype.slice.call(parent.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var text = node.textContent;
          if (!text.trim()) {
            if (text.length) node.textContent = ' ';
            return;
          }
          var frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            var w = document.createElement('span');
            w.className = 'w';
            var inner = document.createElement('span');
            inner.style.setProperty('--i', index++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          if (node.classList.contains('w')) return;
          if (node.children.length === 0) {
            var wrap = document.createElement('span');
            wrap.className = 'w';
            var span = document.createElement('span');
            span.style.setProperty('--i', index++);
            node.parentNode.insertBefore(wrap, node);
            span.appendChild(node);
            wrap.appendChild(span);
          } else {
            process(node);
          }
        }
      });
    }
    process(root);
  }

  function init() {
    var body = document.body;
    var loader = document.getElementById('loader');
    var opened = false;

    /* ---------------- Loader / intro ---------------- */
    document.querySelectorAll('[data-split]').forEach(splitWords);

    function openSite() {
      if (opened) return;
      opened = true;
      docEl.classList.remove('reveal-all');
      if (loader) loader.classList.add('open');
      body.classList.remove('is-loading');
      body.classList.add('is-ready');
      document.querySelectorAll('.hero [data-split]').forEach(function (el) {
        el.classList.add('in');
      });
      if (loader) {
        window.setTimeout(function () { loader.classList.add('done'); }, 1550);
      }
      window.dispatchEvent(new Event('scroll'));
    }

    if (!loader) {
      openSite();
    } else {
      // (always show the brand splash; reduced-motion users get a static version)
      var t0 = performance.now();
      var minDelay = reduced ? 800 : 1250;
      var tryOpen = function () {
        if (opened) return;
        var elapsed = performance.now() - t0;
        if (elapsed < minDelay) {
          window.setTimeout(tryOpen, minDelay - elapsed);
          return;
        }
        openSite();
      };
      if (document.readyState === 'complete') {
        window.setTimeout(tryOpen, minDelay);
      } else {
        window.addEventListener('load', tryOpen);
        // never keep visitors waiting on a slow asset
        window.setTimeout(tryOpen, 2300);
      }
    }

    /* ---------------- Header, progress, parallax ---------------- */
    var header = document.getElementById('header');
    var progress = document.getElementById('progress');
    var toTop = document.getElementById('toTop');
    var heroMedia = document.getElementById('heroMedia');
    var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var scrollQueued = false;

    function updateScroll() {
      scrollQueued = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('scrolled', y > 30);

      var docH = docEl.scrollHeight - window.innerHeight;
      if (progress) {
        progress.style.transform = 'scaleX(' + (docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0) + ')';
      }
      if (toTop) toTop.classList.toggle('show', y > 700);

      if (heroMedia && !reduced && y < window.innerHeight * 1.25) {
        heroMedia.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(2) + 'px,0)';
      }

      if (!reduced) {
        var vh = window.innerHeight || 800;
        for (var i = 0; i < parallaxEls.length; i++) {
          var el = parallaxEls[i];
          var frame = el.parentElement;
          if (!frame) continue;
          var rect = frame.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) continue;
          var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
          var center = rect.top + rect.height / 2 - vh / 2;
          var offset = center * speed;
          var max = Math.max(0, (el.offsetHeight - frame.clientHeight) / 2 - 4);
          if (offset > max) offset = max;
          if (offset < -max) offset = -max;
          el.style.setProperty('--py', offset.toFixed(2) + 'px');
        }
      }
    }

    function requestScroll() {
      if (scrollQueued) return;
      scrollQueued = true;
      window.requestAnimationFrame(updateScroll);
    }

    window.addEventListener('scroll', requestScroll, { passive: true });
    window.addEventListener('resize', requestScroll);
    updateScroll();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }

    /* ---------------- Mobile menu ---------------- */
    var burger = document.getElementById('burger');
    var navLinks = document.getElementById('navLinks');
    if (burger && navLinks) {
      var setMenu = function (open) {
        navLinks.classList.toggle('open', open);
        body.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      };
      burger.addEventListener('click', function () {
        setMenu(!navLinks.classList.contains('open'));
      });
      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { setMenu(false); });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) setMenu(false);
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 960 && navLinks.classList.contains('open')) setMenu(false);
      });
    }

    /* ---------------- Scroll reveal ---------------- */
    var revealEls = document.querySelectorAll('.reveal');
    var splitEls = document.querySelectorAll('[data-split]:not(.hero [data-split])');
    var tileEls = document.querySelectorAll('.tile');
    var ornEls = document.querySelectorAll('.orn');

    if ('IntersectionObserver' in window) {
      var revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { revealIO.observe(el); });

      var splitIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            splitIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      splitEls.forEach(function (el) { splitIO.observe(el); });

      var ornIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            ornIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      ornEls.forEach(function (el) { ornIO.observe(el); });

      var tileIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            tileIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
      tileEls.forEach(function (el) { tileIO.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
      splitEls.forEach(function (el) { el.classList.add('in'); });
      ornEls.forEach(function (el) { el.classList.add('in'); });
      tileEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------------- Scrollspy ---------------- */
    var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
    var spySections = navAnchors.map(function (a) {
      return document.querySelector(a.getAttribute('href'));
    }).filter(Boolean);

    if ('IntersectionObserver' in window && spySections.length) {
      var spyIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = '#' + entry.target.id;
          navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === id && !a.classList.contains('nav-mobile-cta'));
          });
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      spySections.forEach(function (s) { spyIO.observe(s); });
    }

    /* ---------------- Counters ---------------- */
    function animateCounter(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduced) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }
      var duration = 1600;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / duration);
        var eased = 1 - Math.pow(1 - p, 4);
        var val = target * eased;
        el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
        if (p < 1) window.requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals) + suffix;
      }
      window.requestAnimationFrame(step);
    }
    var counters = document.querySelectorAll('[data-count]');
    if ('IntersectionObserver' in window && counters.length) {
      var countIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            countIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (c) { countIO.observe(c); });
    }

    /* ---------------- Magnetic buttons ---------------- */
    if (finePointer && !reduced) {
      document.querySelectorAll('.magnetic').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') return;
          var r = el.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
          var dy = (e.clientY - (r.top + r.height / 2)) * 0.24;
          el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
        });
        el.addEventListener('pointerleave', function () {
          el.style.transform = '';
        });
      });
    }

    /* ---------------- Custom cursor ---------------- */
    var cursor = document.getElementById('cursor');
    if (cursor && finePointer && !reduced) {
      var mx = window.innerWidth / 2, my = window.innerHeight / 2;
      var cx = mx, cy = my;
      var cursorLabel = cursor.querySelector('span');
      document.addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY;
        cursor.style.opacity = '1';
      }, { passive: true });
      document.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });
      (function loop() {
        cx += (mx - cx) * 0.18;
        cy += (my - cy) * 0.18;
        cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
        window.requestAnimationFrame(loop);
      })();
      var hoverables = document.querySelectorAll('a, button, .tile');
      hoverables.forEach(function (el) {
        el.addEventListener('mouseenter', function () {
          cursor.classList.add('grow');
          cursorLabel.textContent = el.classList.contains('tile') ? 'View' : '';
        });
        el.addEventListener('mouseleave', function () {
          cursor.classList.remove('grow');
          cursorLabel.textContent = '';
        });
      });
    }

    /* ---------------- Gallery filters ---------------- */
    var filterBtns = document.querySelectorAll('.filter-btn');
    var allTiles = Array.prototype.slice.call(document.querySelectorAll('.tile'));
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var f = btn.getAttribute('data-filter');
        allTiles.forEach(function (tile) {
          var show = f === 'all' || tile.getAttribute('data-cat') === f;
          tile.classList.toggle('hide', !show);
          if (show) {
            tile.classList.remove('in');
            window.requestAnimationFrame(function () {
              window.requestAnimationFrame(function () { tile.classList.add('in'); });
            });
          }
        });
      });
    });

    /* ---------------- Lightbox ---------------- */
    var galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid && allTiles.length) {
      var lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.id = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Gallery image viewer');
      lb.innerHTML =
        '<figure class="lb-figure">' +
          '<img alt="">' +
          '<figcaption class="lb-cap"></figcaption>' +
        '</figure>' +
        '<button class="lb-btn lb-close" type="button" aria-label="Close gallery">&times;</button>' +
        '<button class="lb-btn lb-prev" type="button" aria-label="Previous photo">&#8249;</button>' +
        '<button class="lb-btn lb-next" type="button" aria-label="Next photo">&#8250;</button>';
      document.body.appendChild(lb);

      var lbImg = lb.querySelector('img');
      var lbCap = lb.querySelector('.lb-cap');
      var lbClose = lb.querySelector('.lb-close');
      var lbPrev = lb.querySelector('.lb-prev');
      var lbNext = lb.querySelector('.lb-next');
      var lbList = [];
      var lbIndex = 0;
      var lastFocus = null;

      function visibleTiles() {
        return allTiles.filter(function (t) { return !t.classList.contains('hide'); });
      }
      function showTile(i) {
        if (!lbList.length) return;
        lbIndex = (i + lbList.length) % lbList.length;
        var tile = lbList[lbIndex];
        var img = tile.querySelector('img');
        lbImg.src = img.getAttribute('src');
        lbImg.alt = img.getAttribute('alt') || '';
        var small = tile.querySelector('figcaption small');
        var name = tile.querySelector('figcaption span');
        lbCap.textContent = (small ? small.textContent + ' — ' : '') + (name ? name.textContent : '');
      }
      function openLb(tile) {
        lastFocus = document.activeElement;
        lbList = visibleTiles();
        var idx = lbList.indexOf(tile);
        showTile(idx < 0 ? 0 : idx);
        lb.classList.add('open');
        body.style.overflow = 'hidden';
        lbClose.focus();
      }
      function closeLb() {
        lb.classList.remove('open');
        body.style.overflow = '';
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      }

      allTiles.forEach(function (tile) {
        tile.setAttribute('tabindex', '0');
        tile.setAttribute('role', 'button');
        tile.setAttribute('aria-label', 'View photo: ' + (tile.querySelector('img') ? tile.querySelector('img').alt : ''));
        tile.addEventListener('click', function () { openLb(tile); });
        tile.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLb(tile);
          }
        });
      });
      lbClose.addEventListener('click', closeLb);
      lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showTile(lbIndex - 1); });
      lbNext.addEventListener('click', function (e) { e.stopPropagation(); showTile(lbIndex + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowLeft') showTile(lbIndex - 1);
        else if (e.key === 'ArrowRight') showTile(lbIndex + 1);
      });
    }

    /* ---------------- Celebration CTA → preselect event ---------------- */
    document.querySelectorAll('[data-event]').forEach(function (link) {
      link.addEventListener('click', function () {
        var sel = document.getElementById('event');
        if (!sel) return;
        var wanted = (link.getAttribute('data-event') || '').trim().toLowerCase();
        Array.prototype.forEach.call(sel.options, function (opt) {
          if (opt.textContent.trim().toLowerCase() === wanted) sel.value = opt.value;
        });
      });
    });

    /* ---------------- Enquiry form → WhatsApp ---------------- */
    var form = document.getElementById('enquiry-form');
    if (form) {
      var clearInvalid = function (e) {
        if (e.target && e.target.classList) e.target.classList.remove('invalid');
      };
      form.addEventListener('input', clearInvalid);
      form.addEventListener('change', clearInvalid);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var hp = form.querySelector('.hp');
        if (hp && hp.value) return;

        var nameEl = form.querySelector('#name');
        var phoneEl = form.querySelector('#phone');
        var bad = null;
        [nameEl, phoneEl].forEach(function (el) {
          if (!el) return;
          var ok = el.value.trim().length > 0 && (el === nameEl || el.value.replace(/[^\d]/g, '').length >= 7);
          el.classList.toggle('invalid', !ok);
          if (!ok && !bad) bad = el;
        });
        if (bad) {
          bad.focus();
          return;
        }

        var v = function (id) {
          var el = form.querySelector('#' + id);
          return el ? el.value.trim() : '';
        };
        var msg =
          'Hello SS Marriage Lawn!\n\n' +
          'Name: ' + v('name') + '\n' +
          'Phone: ' + v('phone') + '\n' +
          'Event type: ' + v('event') + '\n' +
          'Preferred date: ' + (v('date') || 'Not sure yet') + '\n' +
          'Approx. guests: ' + (v('guests') || 'Not sure yet') + '\n' +
          'Message: ' + (v('message') || '—');
        window.open('https://wa.me/919792675001?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
