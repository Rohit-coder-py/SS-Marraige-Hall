# SS Marriage Lawn — Website

A responsive, SEO-ready static website for **SS Marriage Lawn**, Boknar, Post Gaura Upadhyay, Basti (UP 272124).

## Pages
| File | Purpose |
|---|---|
| `index.html` | Homepage: hero, stats, about, venue walkthrough, services, wedding flow, gallery preview, testimonial, journal, CTA |
| `about.html` | Venue story + strengths |
| `gallery.html` | Filterable photo gallery with lightbox |
| `contact.html` | Enquiry form (opens WhatsApp), address, embedded Google Map |
| `privacy.html` | Privacy policy |
| `blog/index.html` | Journal index + 3 articles |

## Placeholders to replace later
- **"20XX"** — established year (appears in stats, about page, footer copyright). Search-and-replace all.
- **"Sample image — replace anytime"** — dashed-gold frames mark photos you may swap with real event photos.
- **Domain `ssmarriagelawn.in`** — used in canonical URLs, sitemap, robots.txt and Open Graph tags. Replace with your real domain before going live.
- Testimonial text on the homepage — currently paraphrased from Google reviews; replace with a real review you have permission to quote.

## Built-in SEO
- Keyword-rich `<title>` and meta descriptions on every page
- Open Graph + Twitter card tags, `theme-color`, canonical URLs, `lang="en-IN"`
- JSON-LD structured data (EventVenue schema with address, geo coordinates, phone, rating)
- `sitemap.xml`, `robots.txt`, descriptive alt text on all images, lazy loading

## Responsive breakpoints
- Desktop (full layout) → ≤900px (2-column grids) → ≤720px (mobile: hamburger menu, single column, swipeable venue walkthrough)

## Hosting
Upload the whole folder as-is to any static host (Netlify, Vercel, Hostinger, cPanel). No build step needed.

Before going live, also:
1. Register the domain and replace `ssmarriagelawn.in` everywhere.
2. Create/claim the Google Business Profile with the same name, address and phone.
3. Submit the sitemap in Google Search Console.
