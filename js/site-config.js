/* =========================================================
   SS Marriage Lawn — single source of truth for client facts.

   HOW TO EDIT
   - Every business fact used by the site lives in this one file.
   - Values marked TODO are NOT confirmed yet. Leave them null or
     empty and the related element stays hidden on the site.
   - Fill a TODO value, save, and the site picks it up on every page.
   - Do not add estimated numbers, prices or reviews here.
   ========================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SITE_CONFIG = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  return {
    /* ---------- Identity ---------- */
    name: 'SS Marriage Lawn',
    alternateName: 'Shiv Shakti Marriage Lawn',
    tagline: 'Marriage lawn & banquet hall in Boknar, Basti',
    // Canonical domain. Change this ONE value if the connected domain differs.
    // TODO: confirm https://ssmarriagelawn.in is the domain connected on Netlify.
    siteUrl: 'https://ssmarriagelawn.in',

    /* ---------- Address (use exactly this wording everywhere) ---------- */
    address: {
      line1: 'V. Boknar',
      line2: 'Post Gaura Upadhyay',
      line3: 'Mahson–Mahuli Road',
      city: 'Basti',
      region: 'Uttar Pradesh',
      postalCode: '272124',
      country: 'IN',
      full: 'V. Boknar, Post Gaura Upadhyay, Mahson–Mahuli Road, Basti, UP 272124'
    },

    /* ---------- Map ---------- */
    geo: { lat: 26.7087404, lng: 82.8255674 },
    googleMapsUrl: 'https://maps.app.goo.gl/uG757TCaVBgp1kgr9',
    mapEmbedUrl: 'https://maps.google.com/maps?q=26.7087404,82.8255674&z=15&output=embed',
    // TODO [GOOGLE_REVIEW_LINK]: paste the "write a review" short link.
    // While empty, "Leave a review" sends visitors to our Google listing.
    googleReviewUrl: '',

    /* ---------- Contact ---------- */
    // TODO [EMAIL]: e.g. 'hello@ssmarriagelawn.in'. Empty = email row hidden.
    email: '',
    // TODO [HOURS]: e.g. 'Open daily, 9:00 am – 8:00 pm'. Empty = hours row hidden.
    hours: '',
    phones: [
      { display: '+91 97926 75001', tel: '+919792675001' },
      { display: '+91 95067 00545', tel: '+919506700545' }
    ],
    whatsapp: {
      number: '919792675001',
      display: '+91 97926 75001'
    },

    /* ---------- Google rating (confirmed: 4.4 from 41 ratings) ---------- */
    rating: {
      value: 4.4,
      count: 41,
      source: 'Google',
      url: 'https://maps.app.goo.gl/uG757TCaVBgp1kgr9'
    },

    /* ---------- Venue facts ---------- */
    // TODO: year the venue was established. null = hidden.
    established: null,
    // TODO: guest capacity for the lawn and the hall (seated / floating).
    // All null = capacity is not shown anywhere.
    capacity: { lawn: null, hall: null, seated: null, floating: null },

    /* ---------- Facilities at a glance ----------
       Only rows with a real `value` are shown. Keep unknown items null.
       TODO: confirm the null values below before filling them in. */
    facilities: [
      { label: 'Event spaces', value: 'Open lawn + banquet hall' },
      { label: 'Guest rooms', value: 'On-site rooms for family' },
      { label: 'Parking', value: 'On-site parking' },
      { label: 'Guest capacity', value: null, todo: 'Confirm lawn & hall capacity' },
      { label: 'Power backup', value: null, todo: 'Confirm generator / power backup' },
      { label: 'Security', value: null, todo: 'Confirm security arrangements' },
      { label: 'AC hall', value: null, todo: 'Confirm air conditioning in the banquet hall' }
    ],

    /* ---------- Home-page stats ----------
       These three are confirmed facts. If you add `established` or a
       `capacity` value above, you may add a matching stat here. */
    stats: [
      { value: 2, decimals: 0, suffix: '', label: 'Spaces — open lawn & banquet hall' },
      { value: 4.4, decimals: 1, suffix: '★', label: 'Google rating' },
      { value: 41, decimals: 0, suffix: '', label: 'Google reviews' }
    ],

    /* ---------- Reviews ----------
       TODO: add real, permissioned reviews only. Example shape:
       { name: 'Full name', source: 'Google', sourceUrl: 'https://…',
         date: '2026-11', quote: 'Exact words the reviewer agreed to share.' }
       Leave the array empty and only the Google rating summary is shown. */
    reviews: [],

    /* ---------- Short venue clips (from the client's own video) ---------- */
    videos: [
      {
        src: 'videos/ss-marriage-lawn-basti-entrance-walkway-loop.mp4',
        poster: 'videos/posters/ss-marriage-lawn-basti-entrance-walkway-poster.webp',
        title: 'The welcome walkway',
        text: 'A short loop of the lit approach to the lawn after dark.',
        width: 640,
        height: 360
      },
      {
        src: 'videos/ss-marriage-lawn-basti-canopy-dining-loop.mp4',
        poster: 'videos/posters/ss-marriage-lawn-basti-canopy-dining-poster.webp',
        title: 'Décor under the canopy',
        text: 'Panels, lights and carpeted walkways dressed for an evening function.',
        width: 640,
        height: 360
      },
      {
        src: 'videos/ss-marriage-lawn-basti-stage-seating-loop.mp4',
        poster: 'videos/posters/ss-marriage-lawn-basti-stage-seating-poster.webp',
        title: 'Seating on the lawn',
        text: 'Chairs and sofas laid out for guests, with the lawn glowing behind.',
        width: 640,
        height: 360
      }
    ],

    /* ---------- Enquiry form options ---------- */
    eventTypes: [
      'Wedding',
      'Reception',
      'Engagement',
      'Haldi / Mehendi',
      'Birthday / Anniversary',
      'Corporate / Family Function',
      'Site visit only',
      'Other'
    ],

    /* ---------- Travel notes (approximate, from public map data) ---------- */
    gettingHere: [
      { label: 'Basti railway station', detail: 'about 13 km' },
      { label: 'Ayodhya (Maharshi Valmiki) airport', detail: 'about 66 km' }
    ],

    /* ---------- Navigation ---------- */
    nav: [
      { key: 'home', label: 'Home', href: 'index.html' },
      { key: 'about', label: 'About', href: 'about.html' },
      { key: 'marriage-lawn', label: 'Marriage Lawn', href: 'marriage-lawn.html' },
      { key: 'banquet-hall', label: 'Banquet Hall', href: 'banquet-hall.html' },
      { key: 'services', label: 'Services', href: 'services.html' },
      { key: 'events', label: 'Events', href: 'events.html' },
      { key: 'gallery', label: 'Gallery', href: 'gallery.html' },
      { key: 'journal', label: 'Journal', href: 'blog/index.html' },
      { key: 'contact', label: 'Contact', href: 'contact.html' }
    ],

    /* ---------- Journal posts (metadata + Article schema) ----------
       TODO: replace dates with real publish dates if you prefer. */
    posts: [
      {
        slug: 'planning-wedding-guest-count-basti',
        url: 'blog/planning-wedding-guest-count-basti.html',
        title: 'How to plan your wedding guest count in Basti without over-inviting',
        shortTitle: 'How to plan your wedding guest count',
        excerpt: 'A practical way to build your guest list, count by function and keep the plate count honest — without leaving out people who matter.',
        description: 'A simple guide to planning your wedding guest count in Basti: build the list in circles, count guests function by function, and keep a buffer for the baraat.',
        date: '2026-11-20',
        modified: '2026-12-18',
        category: 'Wedding planning',
        reading: '6 min read',
        coverBase: 'images/optimized/ss-marriage-lawn-basti-lawn-evening-pathway',
        coverWidths: [480, 800, 1280],
        coverWidth: 1280,
        coverHeight: 850,
        coverAlt: 'Evening walkway at SS Marriage Lawn, Basti',
        ogImage: 'https://ssmarriagelawn.in/images/ss-marriage-lawn-basti-journal-guest-count-og.jpg'
      },
      {
        slug: 'outstation-guest-rooms-basti',
        url: 'blog/outstation-guest-rooms-basti.html',
        title: 'Rooms for outstation guests: a simple plan for a Basti wedding',
        shortTitle: 'Rooms for outstation guests',
        excerpt: 'Who stays on site, who shares a room, and how to make sure relatives arriving by train or road have a comfortable night.',
        description: 'How to plan rooms for outstation wedding guests in Basti: room sharing, arrival times, meals, transport and what to confirm with the venue.',
        date: '2026-12-02',
        modified: '2026-12-18',
        category: 'Guest comfort',
        reading: '5 min read',
        coverBase: 'images/optimized/ss-marriage-lawn-basti-garden-walkway-night-lights',
        coverWidths: [480, 800, 1280],
        coverWidth: 1280,
        coverHeight: 850,
        coverAlt: 'Illuminated garden walkway at SS Marriage Lawn, Basti',
        ogImage: 'https://ssmarriagelawn.in/images/ss-marriage-lawn-basti-journal-outstation-rooms-og.jpg'
      },
      {
        slug: 'winter-vs-summer-weddings-basti',
        url: 'blog/winter-vs-summer-weddings-basti.html',
        title: 'Winter or summer in Basti: choosing the right month for your wedding',
        shortTitle: 'Winter or summer in Basti',
        excerpt: 'Basti’s seasons change how a lawn wedding feels. Here is how to weigh a cool winter evening against a long summer day.',
        description: 'A local look at winter, summer and monsoon weddings in Basti: how the season changes your lawn plan, timings, guest comfort and the hall as a backup.',
        date: '2026-12-14',
        modified: '2026-12-18',
        category: 'Planning by season',
        reading: '6 min read',
        coverBase: 'images/optimized/ss-marriage-lawn-basti-lawn-carpeted-pathway-night',
        coverWidths: [480, 800, 1280],
        coverWidth: 1280,
        coverHeight: 850,
        coverAlt: 'Carpeted pathway through the lawn at night at SS Marriage Lawn, Basti',
        ogImage: 'https://ssmarriagelawn.in/images/ss-marriage-lawn-basti-journal-season-og.jpg'
      }
    ],

    /* ---------- Shared assets ---------- */
    ogImage: 'https://ssmarriagelawn.in/images/ss-marriage-lawn-basti-og.jpg',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    logoBase: 'images/optimized/ss-marriage-lawn-basti-logo',
    logoWidths: [480, 960, 1600],
    logoWidth: 2172,
    logoHeight: 724,
    favicon: 'images/ss-marriage-lawn-basti-favicon.png',
    themeColor: '#4a1020'
  };
});

/* Mark JS as available before first paint so reveal styles apply only when JS runs. */
if (typeof document !== 'undefined') {
  document.documentElement.classList.add('js');
}
