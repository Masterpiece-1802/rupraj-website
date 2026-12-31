import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SRC = path.join(ROOT, 'src');

const errors = [];
const fail = (msg) => errors.push(msg);

function walk(dir, ext) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(fp, ext));
    else if (!ext || e.name.endsWith(ext)) out.push(fp);
  }
  return out;
}

// 1. Required files & manifests
const required = [
  'index.html', '404.html', 'sitemap.xml', 'robots.txt', 'llms.txt',
  'site.webmanifest', '_headers', '_redirects',
  'favicon.ico', 'favicon.svg',
  'favicon-16x16.png', 'favicon-32x32.png', 'favicon-48x48.png', 'favicon-96x96.png',
  '.well-known/ard.json', '.well-known/security.txt',
  'assets/fonts/cormorant-garamond-normal-400-latin.woff2',
  'assets/fonts/cormorant-garamond-italic-400-latin.woff2',
  'assets/fonts/plus-jakarta-sans-normal-400-latin.woff2',
];
for (const r of required) {
  if (!fs.existsSync(path.join(DIST, r))) fail(`Missing dist/${r}`);
}

// 2. Projects & screenshots consistency
const projects = JSON.parse(fs.readFileSync(path.join(SRC, 'data/projects.json'), 'utf8'));
if (!Array.isArray(projects) || projects.length === 0) fail('projects.json empty');
for (const p of projects) {
  if (/mohitshirsath/i.test(JSON.stringify(p))) fail(`Forbidden mohitshirsath ref in project ${p.slug}`);
  if (p.screenshot && !fs.existsSync(path.join(DIST, p.screenshot.replace(/^\//, '')))) {
    fail(`Missing screenshot ${p.screenshot}`);
  }
}

// 3. Validate JSON manifests
for (const jf of ['site.webmanifest', '.well-known/ard.json']) {
  const fp = path.join(DIST, jf);
  if (fs.existsSync(fp)) {
    try { JSON.parse(fs.readFileSync(fp, 'utf8')); }
    catch (err) { fail(`Invalid JSON in ${jf}: ${err.message}`); }
  }
}

// 4. Validate sitemap XML (no BOM, all locs valid https://rupraj.co.in/)
const smRaw = fs.readFileSync(path.join(DIST, 'sitemap.xml'));
if (smRaw[0] === 0xef && smRaw[1] === 0xbb && smRaw[2] === 0xbf) fail('sitemap.xml has UTF-8 BOM');
const sm = smRaw.toString('utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length < 10) fail(`Too few sitemap URLs: ${locs.length}`);
for (const loc of locs) {
  if (!loc.startsWith('https://rupraj.co.in/')) fail(`Bad sitemap loc: ${loc}`);
}

// 5. Audit all HTML pages
const htmlFiles = walk(DIST, '.html');
const titles = new Set();
const descs = new Set();
const idsByRoute = new Map();
const htmlKeys = new Set();
const linksToCheck = [];

for (const fp of htmlFiles) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  const html = fs.readFileSync(fp, 'utf8');
  const route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel}`;

  if (/\{\{|\}\}/.test(html)) fail(`[${rel}] Unrendered template braces`);
  if (/mohitshirsath|mrshirsath1802|lorem ipsum/i.test(html)) fail(`[${rel}] Forbidden text found`);
  if (/rupraj\.in\b/i.test(html)) fail(`[${rel}] Legacy rupraj.in reference`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`[${rel}] Expected exactly 1 <h1>`);

  const tm = html.match(/<title>([^<]+)<\/title>/);
  const title = tm ? tm[1].trim() : '';
  if (!title) fail(`[${rel}] Missing <title>`);
  if (titles.has(title)) fail(`[${rel}] Duplicate title: ${title}`);
  titles.add(title);

  const dm = html.match(/<meta name="description" content="([^"]+)">/);
  const desc = dm ? dm[1].trim() : '';
  if (!desc) fail(`[${rel}] Missing meta description`);
  if (descs.has(desc)) fail(`[${rel}] Duplicate meta description`);
  descs.add(desc);

  // Duplicate IDs
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) fail(`[${rel}] Duplicate id="${id}"`);
    seen.add(id);
  }
  idsByRoute.set(route, seen);

  // data-i18n keys
  for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) htmlKeys.add(m[1]);

  // JSON-LD validation
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let parsed;
    try { parsed = JSON.parse(m[1]); }
    catch (err) { fail(`[${rel}] Invalid JSON-LD: ${err.message}`); continue; }
    for (const node of parsed['@graph'] || []) {
      if (node['@type'] === 'Organization' && (node.brand || []).length !== projects.length) {
        fail(`[${rel}] Organization.brand count mismatch`);
      }
      if (node['@type'] === 'ItemList' && node.numberOfItems !== projects.length) {
        fail(`[${rel}] ItemList count mismatch`);
      }
      if (node['@type'] === 'LocalBusiness' || node['@type'] === 'Review' || node['@type'] === 'AggregateRating') {
        fail(`[${rel}] Unexpected schema @type ${node['@type']}`);
      }
    }
  }

  // Image checks
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    const srcM = tag.match(/\bsrc="([^"]+)"/);
    if (srcM) {
      const clean = srcM[1].split('?')[0];
      if (!fs.existsSync(path.join(DIST, clean.replace(/^\//, '')))) {
        fail(`[${rel}] Broken img src: ${clean}`);
      }
    }
    if (!/\balt="/.test(tag)) fail(`[${rel}] <img> missing alt`);
    if (!/\bwidth="/.test(tag) || !/\bheight="/.test(tag)) fail(`[${rel}] <img> missing width/height`);
  }

  // target=_blank safety + collect internal links
  for (const m of html.matchAll(/<a\b[^>]*>/g)) {
    const tag = m[0];
    const hrefM = tag.match(/\bhref="([^"]+)"/);
    if (!hrefM) continue;
    const href = hrefM[1];
    if (/\btarget="_blank"/.test(tag) && !/\brel="[^"]*noopener[^"]*"/.test(tag)) {
      fail(`[${rel}] target=_blank missing noopener: ${href}`);
    }
    if (!href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
      linksToCheck.push({ rel, route, href });
    }
  }
}

for (const { rel, route, href } of linksToCheck) {
  if (href.startsWith('#')) {
    const frag = href.slice(1);
    if (frag && !(idsByRoute.get(route) || new Set()).has(frag)) fail(`[${rel}] Missing anchor #${frag}`);
    continue;
  }
  const [ppRaw, frag] = href.split('#');
  const pp = ppRaw.split('?')[0];
  const target = (pp === '' || pp.endsWith('/')) ? path.join(DIST, pp.replace(/^\//, ''), 'index.html') : path.join(DIST, pp.replace(/^\//, ''));
  if (!fs.existsSync(target)) fail(`[${rel}] Broken internal link: ${href}`);
  else if (frag) {
    const tRoute = pp.endsWith('/') ? pp : `${pp}/`;
    if (!(idsByRoute.get(tRoute) || new Set()).has(frag)) fail(`[${rel}] Broken anchor link: ${href}`);
  }
}

// 6. i18n parity check (zero missing keys, zero MR/HI mismatch)
const i18nSrc = fs.readFileSync(path.join(SRC, 'assets/js/i18n.js'), 'utf8');
const mrMatch = i18nSrc.match(/mr:\s*\{([\s\S]*?)\n    \},\n    hi:/);
const hiMatch = i18nSrc.match(/hi:\s*\{([\s\S]*?)\n    \},\n  \};/);
if (!mrMatch || !hiMatch) fail('Could not parse MR/HI dictionaries in i18n.js');
else {
  const mrKeys = new Set([...mrMatch[1].matchAll(/'([^']+)'\s*:/g)].map((m) => m[1]));
  const hiKeys = new Set([...hiMatch[1].matchAll(/'([^']+)'\s*:/g)].map((m) => m[1]));
  for (const k of htmlKeys) {
    if (!mrKeys.has(k)) fail(`Missing MR key: ${k}`);
    if (!hiKeys.has(k)) fail(`Missing HI key: ${k}`);
  }
  for (const k of mrKeys) if (!hiKeys.has(k)) fail(`Key in MR but not HI: ${k}`);
  for (const k of hiKeys) if (!mrKeys.has(k)) fail(`Key in HI but not MR: ${k}`);
}

// 7. CSS brace balance + undefined var check
const cssFiles = walk(path.join(SRC, 'assets/css'), '.css');
const defs = new Set();
const refs = new Set();
for (const cf of cssFiles) {
  const txt = fs.readFileSync(cf, 'utf8');
  if ((txt.match(/\{/g) || []).length !== (txt.match(/\}/g) || []).length) {
    fail(`CSS brace mismatch in ${path.basename(cf)}`);
  }
  for (const m of txt.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) defs.add(m[1]);
  for (const m of txt.matchAll(/var\((--[a-zA-Z0-9-]+)/g)) refs.add(m[1]);
}
for (const r of refs) if (!defs.has(r)) fail(`Undefined CSS variable: ${r}`);

// 8. FAQ exact match (visible vs FAQPage schema)
const faqRaw = fs.readFileSync(path.join(SRC, 'pages/faq/index.html'), 'utf8');
const faqMeta = JSON.parse(faqRaw.match(/^\s*<!--page\s*([\s\S]*?)\s*page-->/)[1]);
const faqBody = faqRaw.replace(/^\s*<!--page\s*[\s\S]*?\s*page-->/, '');
const sums = [...faqBody.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
const ans = [...faqBody.matchAll(/<div class="faq-answer">\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
faqMeta.pageSchema.mainEntity.forEach((it, idx) => {
  if (it.name !== sums[idx] || it.acceptedAnswer.text !== ans[idx]) fail(`FAQ Q${idx + 1} schema/HTML mismatch`);
});

if (errors.length) {
  console.error('VERIFICATION FAILED:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log(`PASS: ${htmlFiles.length} pages, ${projects.length} projects, ${locs.length} sitemap URLs, ${htmlKeys.size} i18n keys, 0 errors.`);
