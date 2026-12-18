#!/usr/bin/env node
/* =========================================================
   Regenerates sitemap.xml and robots.txt from js/site-config.js
   and checks that local links / image references in the HTML exist.

   Usage: node tools/generate-seo.mjs
   ========================================================= */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = require(resolve(root, 'js/site-config.js'));

const siteUrl = SITE.siteUrl.replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const pages = [
  { path: '', priority: '1.0', changefreq: 'monthly' },
  { path: 'about.html', priority: '0.7', changefreq: 'monthly' },
  { path: 'marriage-lawn.html', priority: '0.9', changefreq: 'monthly' },
  { path: 'banquet-hall.html', priority: '0.9', changefreq: 'monthly' },
  { path: 'services.html', priority: '0.8', changefreq: 'monthly' },
  { path: 'events.html', priority: '0.9', changefreq: 'monthly' },
  { path: 'gallery.html', priority: '0.7', changefreq: 'monthly' },
  { path: 'blog/index.html', priority: '0.6', changefreq: 'weekly' },
  ...SITE.posts.map((post) => ({
    path: post.url,
    priority: '0.6',
    changefreq: 'yearly',
    lastmod: post.modified || post.date
  })),
  { path: 'contact.html', priority: '0.8', changefreq: 'yearly' },
  { path: 'review.html', priority: '0.4', changefreq: 'yearly' },
  { path: 'privacy.html', priority: '0.3', changefreq: 'yearly' }
];

/* ---------- sitemap.xml ---------- */
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((page) => {
    const loc = page.path ? `${siteUrl}/${page.path}` : `${siteUrl}/`;
    return `  <url><loc>${loc}</loc><lastmod>${page.lastmod || today}</lastmod><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`;
  }),
  '</urlset>',
  ''
].join('\n');
writeFileSync(resolve(root, 'sitemap.xml'), sitemap, 'utf8');

/* ---------- robots.txt ---------- */
const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  `Sitemap: ${siteUrl}/sitemap.xml`,
  ''
].join('\n');
writeFileSync(resolve(root, 'robots.txt'), robots, 'utf8');

/* ---------- local link / asset check ---------- */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules' || name === 'pseudo' || name === 'dist') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (extname(name).toLowerCase() === '.html') out.push(full);
  }
  return out;
}

const htmlFiles = walk(root);
const problems = [];
const checked = new Set();
const domainUpdates = [];

for (const file of htmlFiles) {
  const rel = relative(root, file).replace(/\\/g, '/');
  let html = readFileSync(file, 'utf8');

  /* Keep the static canonical / OG / schema URLs on the domain set in
     site-config.js. If siteUrl changes, those tags are rewritten here so
     crawlers and social cards see the new domain without running JS. */
  const canonicalOrigin = (html.match(/<link rel="canonical" href="(https?:\/\/[^\/"]+)/) || [])[1];
  if (canonicalOrigin && canonicalOrigin !== siteUrl) {
    html = html.split(canonicalOrigin).join(siteUrl);
    writeFileSync(file, html, 'utf8');
    domainUpdates.push(rel);
  }

  if (rel === '404.html' || rel === 'privacy.html') continue; // 404 has noindex; privacy is simple
  if (/20XX|Sample image/i.test(html)) problems.push(`${rel}: placeholder text found`);
  if (/meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html)) {
    problems.push(`${rel}: unexpected noindex`);
  }
  if (/name=["']keywords["']/i.test(html)) problems.push(`${rel}: meta keywords present`);

  const refs = [];
  for (const m of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) refs.push(m[1]);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) refs.push(part.trim().split(/\s+/)[0]);
  }
  for (const m of html.matchAll(/imagesrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) refs.push(part.trim().split(/\s+/)[0]);
  }

  for (const raw of refs) {
    if (!raw || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
    if (raw.startsWith('#')) continue;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = clean.startsWith('/') ? resolve(root, '.' + clean) : resolve(dirname(file), clean);
    const key = `${rel} -> ${raw}`;
    if (!checked.has(key)) {
      checked.add(key);
      if (!existsSync(target)) problems.push(`${rel}: missing ${raw}`);
    }
  }
}

if (problems.length) {
  console.error('Problems found:');
  for (const p of [...new Set(problems)]) console.error(' - ' + p);
  process.exitCode = 1;
} else {
  console.log(`sitemap.xml (${pages.length} URLs) and robots.txt written.`);
  if (domainUpdates.length) {
    console.log(`Domain updated to ${siteUrl} in ${domainUpdates.length} HTML files: ${domainUpdates.join(', ')}`);
  }
  console.log(`Checked ${htmlFiles.length} HTML files and ${checked.size} local references — no missing files or placeholders.`);
}
