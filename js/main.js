/* =========================================================
   SHIV SHAKTI MARRIAGE LAWN — premium site behaviour
   Loader · hero reveal · splits · parallax · scrollspy ·
   gallery filters + lightbox · WhatsApp enquiry · menu
   ========================================================= */
(function () {
  'use strict';

  var docEl = document.documentElement;
  /* Animations always play, on every screen and regardless of the OS "reduce motion"
     setting, so the laptop/desktop experience matches mobile. */
  var reduced = false;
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

  /* ---------------- Split hero title into animated characters ---------------- */
  function splitChars(root) {
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = root.textContent.trim().replace(/\s+/g, ' ');
    root.insertBefore(sr, root.firstChild);
    var c = 0;
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            var word = document.createElement('span');
            word.className = 'word';
            word.setAttribute('aria-hidden', 'true');
            Array.from(part).forEach(function (ch) {
              var box = document.createElement('span');
              box.className = 'ch';
              var inner = document.createElement('span');
              inner.textContent = ch;
              inner.style.setProperty('--c', c++);
              box.appendChild(inner);
              word.appendChild(box);
            });
            frag.appendChild(word);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('sr-only')) {
          walk(n);
        }
      });
    }
    walk(root);
  }

  /* ---------------- Gold dust drifting through the hero ---------------- */
  function initDust(canvas) {
    if (!canvas || reduced || !canvas.getContext) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var W = 0, H = 0, parts = [], raf = 0, started = false, inView = true;

    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(96, (W * H) / 14000));
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 2.1 + 0.7,
          s: Math.random() * 0.4 + 0.13,
          a: Math.random() * Math.PI * 2,
          w: Math.random() * 0.02 + 0.006
        });
      }
    }

    function draw() {
      raf = 0;
      if (!started || !inView || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.s;
        p.a += p.w;
        p.x += Math.sin(p.a) * 0.28;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.x < -12) p.x = W + 12; else if (p.x > W + 12) p.x = -12;
        var tw = 0.3 + 0.7 * Math.abs(Math.sin(p.a * 2));
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
        g.addColorStop(0, 'rgba(244,218,164,' + (0.9 * tw).toFixed(3) + ')');
        g.addColorStop(0.4, 'rgba(232,196,134,' + (0.34 * tw).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(232,196,134,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    }

    function kick() {
      if (!started || raf || !inView || document.hidden) return;
      raf = window.requestAnimationFrame(draw);
    }

    function stop() {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }

    size();
    window.addEventListener('resize', function () {
      var wasRunning = !!raf;
      stop();
      size();
      if (wasRunning) kick();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) kick(); else stop();
      }, { threshold: 0.01 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else kick();
    });

    return {
      start: function () { started = true; kick(); }
    };
  }

  function init() {
    var body = document.body;
    var loader = document.getElementById('loader');
    var opened = false;

    /* ---------------- Loader / intro ---------------- */
    document.querySelectorAll('[data-split]').forEach(splitWords);
    document.querySelectorAll('[data-chars]').forEach(splitChars);

    var dust = initDust(document.getElementById('heroDust'));
    var introSeen = null;
    try { introSeen = sessionStorage.getItem('ss-intro-seen'); } catch (e) {}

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
      if (dust) dust.start();
      if (loader) {
        window.setTimeout(function () { loader.classList.add('done'); }, 1550);
      }
      window.dispatchEvent(new Event('scroll'));
    }

    if (!loader) {
      openSite();
    } else if (reduced || introSeen) {
      // Repeat visit in this tab, or reduced motion: skip straight to the page.
      loader.classList.add('done');
      openSite();
    } else {
      // First visit: the crest ring draws itself in, then the doors part and the hero wakes.
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (opened) return;
          loader.classList.add('in');
          window.setTimeout(function () {
            if (opened) return;
            loader.classList.add('open');
            try { sessionStorage.setItem('ss-intro-seen', '1'); } catch (e) {}
            window.setTimeout(openSite, 700);
          }, 2600);
        });
      });
    }

    /* ---------------- Header, progress, parallax ---------------- */
    var header = document.getElementById('header');
    var progress = document.getElementById('progress');
    var toTop = document.getElementById('toTop');
    var heroMedia = document.getElementById('heroMedia');
    var heroOrnament = document.getElementById('heroOrnament');
    var heroSection = document.getElementById('home');
    var floatingDock = document.querySelector('.floating');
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
        heroMedia.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(2) + 'px,0)';
      }
      if (heroOrnament && !reduced && y < window.innerHeight * 1.6) {
        heroOrnament.style.setProperty('--scroll-rot', (y * 0.07).toFixed(2) + 'deg');
      }
      /* Keep the floating call buttons off the hero content until it scrolls away */
      if (floatingDock && heroSection) {
        floatingDock.classList.toggle('is-hidden', y < (heroSection.offsetHeight || window.innerHeight) * 0.72);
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

    /* ---------------- Theme morph: body colour flows between sections ---------------- */
    if (body.hasAttribute('data-theme')) {
      var themeSections = Array.prototype.slice.call(document.querySelectorAll('[data-theme]')).filter(function (el) {
        return el !== body;
      });
      if ('IntersectionObserver' in window && themeSections.length) {
        var themeIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var next = entry.target.getAttribute('data-theme');
            if (next && body.dataset.theme !== next) body.dataset.theme = next;
          });
        }, { rootMargin: '-50% 0px -50% 0px' });
        themeSections.forEach(function (s) { themeIO.observe(s); });
      }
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

    /* ---------------- Short look around clips ---------------- */
    document.querySelectorAll('.video-card').forEach(function (card) {
      var video = card.querySelector('video');
      var button = card.querySelector('.video-toggle');
      if (!video || !button) return;
      var clipTitle = video.getAttribute('aria-label') || 'venue clip';
      var loaded = false;
      var userPaused = false;

      function setLabel(playing) {
        button.textContent = playing ? 'Pause clip' : 'Play clip';
        button.setAttribute('aria-label', (playing ? 'Pause clip: ' : 'Play clip: ') + clipTitle);
      }
      function load() {
        if (loaded) return;
        loaded = true;
        var src = video.getAttribute('data-src');
        if (src) {
          video.setAttribute('src', src);
          video.load();
        }
      }
      function play() {
        load();
        video.muted = true;
        var result = video.play();
        if (result && result.catch) result.catch(function () { setLabel(false); });
        setLabel(true);
      }
      function pause() {
        video.pause();
        setLabel(false);
      }
      function toggle() {
        if (video.paused) { userPaused = false; play(); }
        else { userPaused = true; pause(); }
      }

      button.addEventListener('click', toggle);
      video.addEventListener('click', toggle);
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
              if (!entry.isIntersecting) video.pause();
              else if (!userPaused) play();
            });
          }, { threshold: 0.35 });
          visibility.observe(card);
        }
      }
    });

    /* ---------------- Celebration CTA → preselect event ---------------- */
    document.querySelectorAll('[data-event]').forEach(function (link) {
      link.addEventListener('click', function () {
        var sel = document.getElementById('eventType') || document.getElementById('event');
        if (!sel) return;
        var wanted = (link.getAttribute('data-event') || '').trim().toLowerCase();
        var pick = null;
        Array.prototype.forEach.call(sel.options, function (opt) {
          var val = (opt.value || '').trim().toLowerCase();
          var txt = (opt.textContent || '').trim().toLowerCase();
          if (!val) return;
          if (txt === wanted || val === wanted) pick = opt.value;
          else if (val && wanted.indexOf(val) === 0) pick = opt.value;
        });
        if (pick) sel.value = pick;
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
          'Hello SHIV SHAKTI MARRIAGE LAWN!\n\n' +
          'Name: ' + v('name') + '\n' +
          'Phone: ' + v('phone') + '\n' +
          'Event type: ' + v('event') + '\n' +
          'Preferred date: ' + (v('date') || 'Not sure yet') + '\n' +
          'Approx. guests: ' + (v('guests') || 'Not sure yet') + '\n' +
          'Message: ' + (v('message') || '—');
        window.open('https://wa.me/919792675001?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      });
    }

    /* ---------------- Contact page enquiry form → WhatsApp ---------------- */
    var contactForm = document.querySelector('[data-enquiry-form]');
    if (contactForm) {
      var cStatus = contactForm.querySelector('[data-form-status]');
      var cFallback = contactForm.querySelector('[data-form-fallback]');
      var cSubmit = contactForm.querySelector('button[type="submit"]');
      var cFields = {
        name: contactForm.elements['name'],
        phone: contactForm.elements['phone'],
        eventType: contactForm.elements['eventType'],
        date: contactForm.elements['date'],
        guests: contactForm.elements['guests'],
        notes: contactForm.elements['notes']
      };
      var waNumber = '919792675001';

      /* Preselect the event type from ?event= links */
      try {
        var params = new URLSearchParams(window.location.search);
        var ev = params.get('event');
        if (ev && cFields.eventType) {
          var hasOption = Array.prototype.some.call(cFields.eventType.options, function (opt) {
            return opt.value === ev;
          });
          if (hasOption) cFields.eventType.value = ev;
        }
      } catch (err) { /* older browsers */ }

      function cErrorEl(input) {
        var id = input.getAttribute('aria-describedby');
        return id ? document.getElementById(id) : null;
      }
      function cSetError(input, message) {
        var field = input.closest('.field');
        var el = cErrorEl(input);
        if (el) el.textContent = message || '';
        if (field) field.classList.toggle('invalid', !!message);
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
      function cDigits(value) {
        return String(value || '').replace(/\D/g, '');
      }

      Object.keys(cFields).forEach(function (key) {
        var input = cFields[key];
        if (!input) return;
        var clear = function () { cSetError(input, ''); };
        input.addEventListener('input', clear);
        input.addEventListener('change', clear);
      });

      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (cStatus) cStatus.textContent = '';
        if (cFallback) cFallback.hidden = true;

        /* Honeypot: silently drop bot submissions */
        var honeypot = contactForm.elements['company'];
        if (honeypot && honeypot.value.trim() !== '') return;

        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var firstInvalid = null;
        var phoneDigits = '';

        function check(input, message) {
          if (!input) return;
          cSetError(input, message);
          if (message && !firstInvalid) firstInvalid = input;
        }

        if (cFields.name) {
          var nameVal = cFields.name.value.trim();
          var nameMsg = '';
          if (nameVal.length < 2) nameMsg = 'Please tell us your name.';
          else if (nameVal.length > 80) nameMsg = 'Please keep your name under 80 characters.';
          check(cFields.name, nameMsg);
        }

        if (cFields.phone) {
          var pd = cDigits(cFields.phone.value);
          if (pd.length === 12 && pd.indexOf('91') === 0) pd = pd.slice(2);
          if (pd.length === 11 && pd.indexOf('0') === 0) pd = pd.slice(1);
          phoneDigits = pd;
          var phoneMsg = '';
          if (!pd) phoneMsg = 'Please enter your phone number.';
          else if (!/^[6-9]\d{9}$/.test(pd)) phoneMsg = 'Enter a 10-digit Indian mobile number, e.g. 98765 43210.';
          check(cFields.phone, phoneMsg);
        }

        if (cFields.eventType) {
          check(cFields.eventType, cFields.eventType.value ? '' : 'Please choose the type of event.');
        }

        if (cFields.date) {
          var dateMsg = '';
          var dv = cFields.date.value;
          if (dv) {
            var chosen = new Date(dv + 'T00:00:00');
            if (isNaN(chosen.getTime())) dateMsg = 'Please check the date.';
            else if (chosen < today) dateMsg = 'Please pick today or a future date.';
          }
          check(cFields.date, dateMsg);
        }

        if (cFields.guests) {
          var gv = cFields.guests.value.trim();
          var guestsMsg = '';
          if (gv && (!/^\d{1,5}$/.test(gv) || Number(gv) < 1)) {
            guestsMsg = 'Please enter the number of guests as a whole number.';
          }
          check(cFields.guests, guestsMsg);
        }

        if (firstInvalid) {
          if (cStatus) cStatus.textContent = 'Please check the highlighted fields and try again.';
          firstInvalid.focus();
          return;
        }

        var cName = cFields.name ? cFields.name.value.trim() : '';
        var cEvent = cFields.eventType ? cFields.eventType.value : '';
        var cDate = cFields.date ? cFields.date.value : '';
        var cGuests = cFields.guests ? cFields.guests.value.trim() : '';
        var cNotes = cFields.notes ? cFields.notes.value.trim() : '';
        var cDateText = '';
        if (cDate) {
          try {
            cDateText = new Date(cDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
          } catch (err) { cDateText = cDate; }
        }

        var cLines = [
          'Hello SHIV SHAKTI MARRIAGE LAWN,',
          'I would like to enquire about a date for our celebration.',
          '',
          'Name: ' + cName,
          'Phone: +91 ' + phoneDigits,
          'Event: ' + cEvent,
          cDateText ? 'Preferred date: ' + cDateText : 'Preferred date: Not decided yet',
          cGuests ? 'Approx. guests: ' + cGuests : 'Approx. guests: Not sure yet',
          cNotes ? 'Notes: ' + cNotes : ''
        ].filter(function (line) { return line !== ''; });
        var cUrl = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(cLines.join('\n'));

        if (cFallback) {
          cFallback.setAttribute('href', cUrl);
          cFallback.hidden = false;
        }
        if (cStatus) cStatus.textContent = 'Opening WhatsApp with your enquiry. Send the message there and we will reply as soon as we can.';
        if (cSubmit) cSubmit.disabled = false;

        var cWin = window.open(cUrl, '_blank', 'noopener');
        if (cWin) {
          try { cWin.opener = null; } catch (err) { /* ignore */ }
        } else if (cStatus) {
          cStatus.textContent = 'Your browser blocked the WhatsApp window. Tap the link below to open it.';
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
