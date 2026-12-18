# SS Marriage Lawn — Website

A premium, multi-page static website for **SS Marriage Lawn** (Shiv Shakti Marriage Lawn), a marriage lawn and banquet hall in Boknar, Basti, Uttar Pradesh.

- **Address:** V. Boknar, Post Gaura Upadhyay, Mahson–Mahuli Road, Basti, UP 272124
- **Phones / WhatsApp:** +91 97926 75001 · +91 95067 00545
- **Planned domain:** `https://ssmarriagelawn.in/` (to be connected/confirmed on Netlify)

Plain HTML, CSS and JavaScript. No framework, no build step, no backend. Deploys to Netlify as-is.

---

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home — hero, stats, about, spaces slider, facilities, occasions, clips, journal, reviews summary, enquiry CTA, LocalBusiness/EventVenue schema |
| `about.html` | About the venue and how the team works with families |
| `marriage-lawn.html` | The open lawn — approach, mandap/stage space, evening lighting |
| `banquet-hall.html` | The covered banquet hall — dining, daytime rituals, family functions |
| `services.html` | Coordination, décor, catering & dining, guest rooms, booking steps and pricing note |
| `events.html` | Occasions hosted (weddings, receptions, engagements, haldi/mehendi, birthdays, corporate) + FAQs |
| `gallery.html` | 18-photo gallery with category filters and an accessible lightbox |
| `blog/index.html` | Journal index |
| `blog/planning-wedding-guest-count-basti.html` | Journal note — planning a guest count in Basti |
| `blog/outstation-guest-rooms-basti.html` | Journal note — rooms and hospitality for outstation guests |
| `blog/winter-vs-summer-weddings-basti.html` | Journal note — choosing a wedding month in Basti |
| `contact.html` | Address, phones, WhatsApp, Google Map, travel notes and the enquiry form |
| `review.html` | Google rating summary plus "Leave a review" guidance |
| `privacy.html` | Plain-English privacy policy (form, WhatsApp, hosting, Google Maps) |
| `404.html` | Custom "page not found" page (uses root-absolute `/` paths) |

Every page has a unique title and description, canonical URL, Open Graph + Twitter tags, exactly one `<h1>`, and JSON-LD. Inner pages have a `BreadcrumbList`; journal posts have `Article` schema in the static HTML. `404.html` is `noindex` and is served automatically by Netlify for missing paths.

---

## Editing business facts: `js/site-config.js`

Everything the client has confirmed lives in **one file**: `js/site-config.js`. It drives the header, footer, floating Call/WhatsApp buttons, stats, facilities, journal cards, videos, form options, structured data, canonical URLs, `sitemap.xml` and `robots.txt`.

Values marked **TODO** are not confirmed yet. They are `null` or empty, and the related element stays hidden on the site — do not put estimated numbers, prices or invented reviews in.

### Remaining TODOs to collect from the client

| Config field | What to ask for | Behaviour while empty |
|---|---|---|
| `siteUrl` | Confirm the domain connected on Netlify (currently `https://ssmarriagelawn.in`) | Used everywhere for canonical/OG/sitemap |
| `email` | Public email address | Email rows hidden in contact page and footer |
| `hours` | Visiting hours wording, e.g. `Open daily, 9:00 am – 8:00 pm` | Hours row hidden in contact page and footer |
| `googleReviewUrl` | Google "write a review" short link (from Google Business Profile) | "Leave a review" buttons open the Google listing instead |
| `established` | Year the venue was established | Hidden; no founding date in schema |
| `capacity` | Guest capacity of lawn and hall (seated / floating) | Not shown anywhere |
| `facilities` value `Guest capacity` | Confirm lawn & hall capacity | Row hidden |
| `facilities` value `Power backup` | Generator / power backup details | Row hidden |
| `facilities` value `Security` | Security arrangements | Row hidden |
| `facilities` value `AC hall` | Is the banquet hall air-conditioned? | Row hidden |
| `reviews` | Real, permissioned reviews (exact words, name, source) | Review cards hidden; only Google 4.4 / 41 ratings summary shown |

Confirmed facts already in use: address, both phone numbers, WhatsApp, Google Maps listing (`https://maps.app.goo.gl/uG757TCaVBgp1kgr9`), map coordinates, Google rating 4.4 from 41 ratings, two spaces (open lawn + banquet hall), on-site guest rooms and parking (no counts), approximate distance to Basti railway station (~13 km) and Ayodhya airport (~66 km).

### Changing the domain

1. Set `siteUrl` in `js/site-config.js` (one value, no trailing slash).
2. Run `node tools/generate-seo.mjs`.

That script rewrites the old origin inside the static canonical, Open Graph, Twitter and JSON-LD tags of every HTML page and regenerates `sitemap.xml` and `robots.txt`. Without running the script, the runtime JS still updates the canonical link and `og:url`, but crawlers that do not execute JS would see the old static domain — so always run it after a domain change.

### Adding reviews or journal notes

- **Reviews:** add objects to `SITE_CONFIG.reviews` using the documented shape (`name`, `source`, `sourceUrl`, `date`, `quote`). Only real reviews with permission.
- **Journal posts:** add an entry to `SITE_CONFIG.posts` (used for cards, footer, schema and sitemap), create the HTML file under `blog/`, then run `node tools/generate-seo.mjs`. Journal post dates (`date`, `modified`) currently use placeholder publishing dates set during the rebuild — replace with real dates if preferred.

---

## Enquiry form

The form on `contact.html` has name, phone, event type, preferred date, approximate guests, notes and a honeypot (`company`). It validates on the client (Indian 10-digit mobile starting 6–9, name, event selected, date today/future if given, whole-number guests) and then opens WhatsApp (`https://wa.me/919792675001`) in a new tab with a pre-written message. A fallback link is shown on the page in case the browser blocks the pop-up. **Nothing is submitted to or stored on any server.**

Event links can preselect the event type with `?event=Wedding` etc.; `js/main.js` matches the option value in `eventTypes` and selects it.

The form is a hand-off only. There is no email backend; change the `whatsapp.number` / `phones` in `js/site-config.js` if contact numbers change.

---

## JavaScript

| File | Role |
|---|---|
| `js/boot.js` | Tiny synchronous script that adds the `js` class to `<html>` before first paint |
| `js/site-config.js` | UMD single source of truth for client facts (also loadable by Node tools) |
| `js/site.js` | Renders header, footer, floating dock, stats, facilities, reviews, journal cards, video clips; hydrates config facts, canonical/OG URLs and JSON-LD; mobile menu, scroll state, reveal animations, counters |
| `js/main.js` | Venue slider, gallery filters, accessible `<dialog>` lightbox (keyboard + swipe), enquiry form validation / event preselect / WhatsApp hand-off |

Load order on every page: `boot.js`, then deferred `site-config.js`, `site.js`, `main.js`.

Performance notes:
- Above-the-fold work (header, menu, scroll, schema, reveal observer) runs immediately. Footer, stats/counters, facilities, reviews, journal cards, videos and hydration are queued in small chunks via `requestIdleCallback` (with a timeout fallback) so they do not block interactivity.
- Below-the-fold images use `loading="lazy"` and `decoding="async"`; the home hero and gallery first tile are eager with `fetchpriority="high"` and a head `<link rel="preload">`. The gallery first tile is the page LCP.
- Fonts in `fonts/` are self-hosted (`font-display: swap`) and preloaded (roman, italic, DM Sans). No external font/CDN requests.
- Static fallbacks exist in the HTML for no-JS: stats, facilities, journal cards, event options, travel notes and JSON-LD are already in the markup, so content is visible even if JS fails. JS replaces them with config-driven versions.

---

## Gallery & lightbox

`gallery.html` contains 18 tiles with `data-cat` (`weddings`, `decoration`, `food`, `venue`), `data-full` (base path of the full-size image), width/height, caption and descriptive `alt` mentioning SS Marriage Lawn, Basti. Filters are buttons with `aria-pressed`; a status line (`aria-live="polite"`) reports the count.

The lightbox is created by `js/main.js` as a native `<dialog>`. It opens from a tile, shows the AVIF/WebP full image with caption and "Photo X of Y" for screen readers, supports arrow keys, Escape, backdrop click and horizontal touch swipe, and restores focus to the tile on close. The `<dialog>` uses native modal focus trapping.

## Videos

Short muted looping clips live in `videos/` with poster images in `videos/posters/`. They are listed in `SITE_CONFIG.videos`; `js/site.js` renders the cards, lazy-loads a clip when it scrolls near the viewport (unless the visitor prefers reduced motion), plays it muted and wires the Play/Pause button. Clicking a clip or its button toggles playback. If `videos` is empty, the whole video section is hidden.

## Images & fonts

- `images/optimized/` holds the AVIF + WebP renditions used by the pages (104 files). The originals remain under `images/` (including the older source folders) and are not referenced by the new pages.
- `images/ss-marriage-lawn-basti-og.jpg` (1200×630), `images/ss-marriage-lawn-basti-favicon.png` and the three journal OG images are used for social cards/favicons.
- `fonts/` holds four WOFF2 files: Cormorant Garamond roman + italic, DM Sans variable, Pinyon Script.
- Responsive images use `<picture>` with AVIF `<source>` + WebP `<img>` and `srcset`/`sizes`; intrinsic `width`/`height` are set to avoid layout shift.
- All paths are root-relative or relative as appropriate: pages at the site root use `images/...`, journal pages use `../...`, and `404.html` uses `/...` (because Netlify serves it at the missing URL's path).

---

## SEO tooling

`tools/generate-seo.mjs` is a zero-dependency Node script (Node 18+):

```powershell
node tools/generate-seo.mjs
```

It:
1. Regenerates `sitemap.xml` (14 indexable URLs; excludes `404.html`) and `robots.txt` from `js/site-config.js` and the current date.
2. Synchronises the domain in static HTML meta/JSON-LD if `siteUrl` changed.
3. Validates all HTML files: local `href`/`src`/`srcset`/`imagesrcset` references exist, no `20XX` / `Sample image` placeholders, no `meta name="keywords"`, no unexpected `noindex`, and reports any problems with a non-zero exit code.

Run it after editing `site-config.js` (posts, siteUrl) or adding/renaming pages/assets.

---

## Local preview

Any static server works. From the project folder:

```powershell
# Option 1: Python
python -m http.server 4173

# Option 2: Node (one-liner using npx serve)
npx serve -l 4173 .

# Option 3: open index.html directly in a browser
```

Then visit `http://localhost:4173/`. Some browsers restrict `file://` for certain features or show relative-path differences, so a local HTTP server is recommended.

Testing done during the build:
- Functional browser checks on all 15 pages (console errors, single H1, canonical, schema, broken images, mobile menu + Escape/focus, gallery filters + lightbox keyboard/swipe/focus restore, enquiry validation + event preselect + WhatsApp URL + fallback).
- Lighthouse mobile (local server, uncompressed CSS/JS, so figures are conservative): performance 93–100 on the 14 indexable pages, accessibility 100, best practices 100, SEO 100; CLS 0 across pages. On compressed production hosting these should be equal or better.

---

## Netlify deployment

`netlify.toml` is included:

- `publish = "."` — no build command.
- **Security headers:** Content-Security-Policy (`script-src 'self'`, `style-src 'self' 'unsafe-inline'` for the few inline style attributes, `frame-src` for Google Maps, `form-action 'self' https://wa.me`, etc.), `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS.
- **Caching:** HTML revalidates (`max-age=0, must-revalidate`); CSS/JS 1 day with stale-while-revalidate; fonts/images/videos 1 year immutable; sitemap/robots 1 hour.
- Netlify compression (Brotli/gzip) applies automatically to the deployed CSS/JS/HTML.
- `404.html` is picked up automatically by Netlify.

### Steps

1. Push this folder/repository to GitHub/GitLab/Bitbucket (or drag-and-drop the folder in Netlify Drop for a quick preview).
2. In Netlify: **Add new site → Import from Git**, choose the repo.
3. Build command: leave empty. Publish directory: `.` (the defaults in `netlify.toml` already set this).
4. Deploy. Add the custom domain (`ssmarriagelawn.in` or the confirmed domain) under **Domain management**, enable HTTPS. If the final domain differs, update `siteUrl` in `js/site-config.js`, run `node tools/generate-seo.mjs`, and commit/push.
5. Verify `https://<domain>/sitemap.xml`, `/robots.txt`, the 404 page, and submit the sitemap in Google Search Console.

No `_redirects` or `_headers` file is needed; everything is in `netlify.toml`.

---

## Accessibility & motion

- Semantic landmarks (`header`, `nav`, `main`, `footer`), skip link, one `<h1>` per page, labelled sections and form fields, visible focus styles, 4.5:1+ text contrast across the maroon/ivory/gold palette.
- Mobile menu is a button with `aria-expanded`, closes on Escape, and moves focus to the first link / returns focus to the toggle.
- Gallery is fully keyboard and touch operable; the lightbox traps focus natively.
- `prefers-reduced-motion: reduce` disables reveal animations, smooth scrolling, auto-playing clips and counter animation (numbers render at final values).
- No sticky elements cover focus targets (scroll-margin is set for anchor targets).

---

## Known notes / skipped items

- No named review quotes are shown because none have been supplied with permission; the Google rating summary (4.4 / 41) is shown instead.
- No invented prices, peak-season claims, capacity, room counts, parking counts, power-backup/security/AC claims, establishment year, hours or email.
- The Google Map on the contact page is an embedded third-party iframe (`maps.google.com`), which may set Google cookies for visitors; this is disclosed in `privacy.html`.
- Journal post publish/modified dates are placeholder dates (Nov–Dec 2026) assigned during the rebuild.
- The enquiry form intentionally opens WhatsApp rather than posting to a server; if an email/CRM hand-off is wanted later, that is a separate change.
- The old single-page design and unused images/videos are still present in the repository (`images/`, old assets) but are not referenced by the new pages; they can be removed once the client confirms the new site.
- Lighthouse was measured on a local non-compressed server; numbers on Netlify with compression and HTTP/2 should be similar or better. The 404 page cannot be scored by Lighthouse because it intentionally returns HTTP 404.
