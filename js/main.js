// SS Marriage Lawn — site behaviour
document.addEventListener('DOMContentLoaded', () => {
  // sticky header
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  const burger = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links');
  if (burger) {
    burger.addEventListener('click', () => {
      links.classList.toggle('open');
      burger.setAttribute('aria-expanded', links.classList.contains('open'));
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
  }

  // reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // gallery filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.gallery-grid figure');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    items.forEach(it => { it.style.display = (f === 'all' || it.dataset.cat === f) ? '' : 'none'; });
  }));

  // counters
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = parseInt(el.dataset.count, 10), suffix = el.dataset.suffix || '';
      let n = 0;
      const step = Math.max(1, Math.round(target / 40));
      const tick = () => { n = Math.min(target, n + step); el.textContent = n + suffix; if (n < target) requestAnimationFrame(tick); };
      tick(); cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  // contact form -> WhatsApp
  const form = document.getElementById('enquiry-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const hp = form.querySelector('.hp');
      if (hp && hp.value) return; // bot
      const v = id => (form.querySelector('#' + id)?.value || '').trim();
      const msg =
        'Hello SS Marriage Lawn!%0A%0A' +
        'Name: ' + encodeURIComponent(v('name')) + '%0A' +
        'Phone: ' + encodeURIComponent(v('phone')) + '%0A' +
        'Event type: ' + encodeURIComponent(v('event')) + '%0A' +
        'Preferred date: ' + encodeURIComponent(v('date')) + '%0A' +
        'Approx. guests: ' + encodeURIComponent(v('guests')) + '%0A' +
        'Message: ' + encodeURIComponent(v('message'));
      window.open('https://wa.me/919792675001?text=' + msg, '_blank');
    });
  }

  // lightbox (simple)
  const gallery = document.querySelector('.gallery-grid');
  if (gallery) {
    const lb = document.createElement('div');
    lb.style.cssText = 'position:fixed;inset:0;background:rgba(20,2,6,.92);display:none;align-items:center;justify-content:center;z-index:200;cursor:zoom-out;padding:4vw';
    lb.innerHTML = '<img alt="Gallery image enlarged" style="max-width:100%;max-height:100%;border-radius:10px">';
    lb.addEventListener('click', () => lb.style.display = 'none');
    document.body.appendChild(lb);
    gallery.querySelectorAll('img').forEach(img => img.addEventListener('click', () => {
      lb.querySelector('img').src = img.src; lb.style.display = 'flex';
    }));
  }
});
