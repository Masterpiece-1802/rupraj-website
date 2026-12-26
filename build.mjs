import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SRC_DIR = path.join(__dirname, 'src');
const PAGES_DIR = path.join(SRC_DIR, 'pages');
const PARTIALS_DIR = path.join(SRC_DIR, 'partials');
const DATA_DIR = path.join(SRC_DIR, 'data');
const ASSETS_DIR = path.join(SRC_DIR, 'assets');
const STATIC_DIR = path.join(SRC_DIR, 'static');
const DIST_DIR = path.join(__dirname, 'dist');

const SITE_URL = 'https://rupraj.co.in';
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const CURRENT_YEAR = new Date().getFullYear();

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (!entry.name.startsWith('.DS_Store')) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildAssetHashes(dir, base = dir, map = new Map()) {
  if (!fs.existsSync(dir)) return map;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      buildAssetHashes(fullPath, base, map);
    } else if (!entry.name.startsWith('.DS_Store')) {
      const rel = '/assets/' + path.relative(base, fullPath).replace(/\\/g, '/');
      const buf = fs.readFileSync(fullPath);
      const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
      map.set(rel, hash);
    }
  }
  return map;
}

function applyAssetVersions(html, assetHashes) {
  return html.replace(/(href|src)="(\/assets\/[^"?#]+)"/g, (full, attr, assetPath) => {
    const hash = assetHashes.get(assetPath);
    if (!hash) return full;
    return `${attr}="${assetPath}?v=${hash}"`;
  });
}

function walkFiles(dir, base = dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkFiles(fullPath, base));
    } else if (entry.name.endsWith('.html')) {
      results.push({ fullPath, relPath: path.relative(base, fullPath).replace(/\\/g, '/') });
    }
  }
  return results.sort((a, b) => a.relPath.localeCompare(b.relPath));
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadTestimonials() {
  const filePath = path.join(DATA_DIR, 'testimonials.json');
  if (!fs.existsSync(filePath)) return [];
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return Array.isArray(list) ? list : [];
}

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
}

function renderTestimonialsSection(items) {
  const ready = items.filter((t) => t && t.verified === true && String(t.quote || '').trim().length > 0);
  if (!ready.length) return '';

  const renderCard = (t) => `<article class="testi-card">
  <span class="testi-quote-mark" aria-hidden="true">“</span>
  <p class="testi-text">${escapeHtml(t.quote)}</p>
  <div class="testi-author">
    <span class="testi-avatar" aria-hidden="true">${escapeHtml(getInitials(t.name))}</span>
    <div>
      <p class="testi-name">${escapeHtml(t.name)}</p>
      ${t.role ? `<p class="testi-role">${escapeHtml(t.role)}</p>` : ''}
    </div>
  </div>
</article>`;

  const mid = Math.ceil(ready.length / 2);
  const rowA = ready.slice(0, mid).map(renderCard).join('\n');
  const rowB = ready.slice(mid).map(renderCard).join('\n');

  return `<section class="section testi-section" aria-label="Testimonials">
  <div class="royal-rule" data-reveal aria-hidden="true"></div>
  <div class="container editorial-layout" style="padding-top: var(--space-7); margin-bottom: var(--space-6);">
    <div class="editorial-aside">
      <span class="section-num">04</span>
      <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span><span data-i18n="home.testi.label">Kind words</span></p>
    </div>
    <div class="editorial-body">
      <h2 data-i18n="home.testi.title">People who worked with Rupraj</h2>
      <p class="section-lead" style="margin-top: var(--space-3);" data-i18n="home.testi.lead">Notes from people who reviewed, collaborated on, and shared work built by the studio.</p>
    </div>
  </div>
  <div class="testi-marquee">
    <div class="testi-track track-fwd">
      ${rowA}
      ${rowA}
    </div>
  </div>
  <div class="testi-marquee" style="margin-top: var(--space-4);">
    <div class="testi-track track-rev">
      ${rowB}
      ${rowB}
    </div>
  </div>
</section>`;
}

function loadProjects() {
  const filePath = path.join(DATA_DIR, 'projects.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function renderArtworkSvg(project) {
  if (project.visualTheme === 'dark') {
    return `<svg class="preview-art" viewBox="0 0 360 225" fill="none" aria-hidden="true">
      <circle cx="292" cy="52" r="78" stroke="rgba(200,255,61,0.22)" stroke-width="1"/>
      <circle cx="292" cy="52" r="46" stroke="rgba(200,255,61,0.18)" stroke-dasharray="3 6" stroke-width="1"/>
      <path d="M292 28v10M292 66v10M268 52h10M306 52h10" stroke="rgba(200,255,61,0.55)" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="292" cy="52" r="3" fill="#C8FF3D"/>
      <circle cx="48" cy="186" r="68" stroke="rgba(230,59,31,0.24)" stroke-width="1"/>
      <circle cx="240" cy="168" r="2.5" fill="rgba(244,239,230,0.45)"/>
      <circle cx="195" cy="40" r="2" fill="rgba(244,239,230,0.35)"/>
      <circle cx="322" cy="138" r="2" fill="rgba(255,91,62,0.7)"/>
    </svg>`;
  }
  return `<svg class="preview-art" viewBox="0 0 360 225" fill="none" aria-hidden="true">
    <path d="M210 225V120a78 78 0 0 1 156 0v105" stroke="rgba(185,43,19,0.20)" stroke-width="1"/>
    <path d="M236 225V124a52 52 0 0 1 104 0v101" stroke="rgba(16,16,16,0.10)" stroke-width="1"/>
    <circle cx="288" cy="96" r="26" fill="rgba(230,59,31,0.11)"/>
    <line x1="0" y1="168" x2="360" y2="168" stroke="rgba(16,16,16,0.06)" stroke-width="1"/>
    <path d="M210 198 C 244 188, 274 206, 312 194" stroke="rgba(185,43,19,0.34)" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;
}

function renderBrowserPreview(project, extraClass = '', opts = {}) {
  const isDev = project.status === 'dev';
  const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill is-live';
  const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
  const darkClass = project.visualTheme === 'dark' ? ' is-dark' : '';
  const loadingAttr = opts.loading === 'eager' ? 'loading="eager"' : 'loading="lazy"';
  const priorityAttr = opts.fetchpriority ? ` fetchpriority="${opts.fetchpriority}"` : '';

  const innerHtml = project.screenshot
    ? `<img class="browser-shot" src="${escapeHtml(project.screenshot)}" alt="${escapeHtml(project.screenshotAlt || project.title)}" width="960" height="600" ${loadingAttr}${priorityAttr} decoding="async">`
    : `<div class="browser-typo${darkClass}">
        ${renderArtworkSvg(project)}
        <div class="browser-typo-top">
          <span class="browser-typo-kicker"${project.kickerKey ? ` data-i18n="${escapeHtml(project.kickerKey)}"` : ''}>${escapeHtml(project.kicker)}</span>
          <span class="browser-typo-wire" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <div class="browser-typo-main">
          <p class="browser-typo-title">${escapeHtml(project.title)}</p>
          <p class="browser-typo-desc"${project.heroDescKey ? ` data-i18n="${escapeHtml(project.heroDescKey)}"` : ''}>${escapeHtml(project.heroDesc)}</p>
        </div>
        <div class="browser-typo-foot">
          <span class="browser-typo-kicker">${escapeHtml(project.domain)}</span>
          <span class="browser-open-pill" aria-hidden="true">↗</span>
        </div>
      </div>`;

  return `<a class="browser-frame-link ${extraClass}" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${escapeHtml(project.title)} (${escapeHtml(project.domain)})" data-tilt-card>
  <article class="browser-frame">
    <div class="browser-chrome">
      <span class="browser-dots" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="browser-url"><span class="browser-lock" aria-hidden="true"></span>${escapeHtml(project.domain)}</span>
      <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(project.statusLabel)}</span>
    </div>
    <div class="browser-body">
      ${innerHtml}
      <span class="browser-open-corner" aria-hidden="true">↗</span>
    </div>
  </article>
</a>`;
}

function renderHeroWindows(projects) {
  const featured = projects.filter((p) => p.featured).slice(0, 2);
  const leftCard = featured[0]
    ? renderBrowserPreview(featured[0], 'deck-side deck-left', { loading: 'eager', fetchpriority: 'high' })
    : '';
  const rightCard = featured[1]
    ? renderBrowserPreview(featured[1], 'deck-side deck-right', { loading: 'eager' })
    : '';
  const monolith = `<div class="deck-monolith" data-tilt-card>
  <span class="mono-corner tl" aria-hidden="true"></span>
  <span class="mono-corner tr" aria-hidden="true"></span>
  <span class="mono-corner bl" aria-hidden="true"></span>
  <span class="mono-corner br" aria-hidden="true"></span>
  <img src="/assets/img/logo1.webp" alt="Rupraj emblem" width="128" height="128" fetchpriority="high" decoding="async">
  <p class="monolith-label" data-i18n="hero.sealSub">Custom Web Studio</p>
  <div class="monolith-stats">
    <div><span class="tabular-nums">${String(projects.length).padStart(2, '0')}</span><small data-i18n="hero.mono.proj">Projects</small></div>
    <div><span>MSME</span><small data-i18n="hero.mono.reg">Registered</small></div>
    <div><span>24/7</span><small data-i18n="hero.mono.global">Worldwide</small></div>
  </div>
</div>`;
  return `${leftCard}\n${monolith}\n${rightCard}`;
}

function renderHomeWorkCards(projects) {
  const featured = projects.filter((p) => p.featured);
  const archive = projects.filter((p) => !p.featured);

  const spreadsHtml = featured
    .map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const isDev = p.status === 'dev';
      const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill is-live';
      const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
      const flip = idx % 2 === 1 ? ' is-flipped' : '';
      const chips = Array.isArray(p.highlights) && p.highlights.length
        ? `<ul class="tag-list">${p.highlights.map((h) => `<li class="tag">${escapeHtml(h)}</li>`).join('')}</ul>`
        : '';
      return `<article class="showcase-spread${flip}" data-rise-reveal>
  <span class="corner-mark tl" aria-hidden="true"></span>
  <span class="corner-mark br" aria-hidden="true"></span>
  <div class="spread-stage">
    <span class="spread-num" aria-hidden="true">${num}</span>
    ${renderBrowserPreview(p, 'work-tilt')}
  </div>
  <div class="spread-copy">
    <div class="work-meta-row">
      <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(p.statusLabel)}</span>
      <span class="work-order">${num} · ${escapeHtml(p.category)}</span>
    </div>
    <h3>${escapeHtml(p.title)}</h3>
    <p class="muted"${p.summaryKey ? ` data-i18n="${escapeHtml(p.summaryKey)}"` : ''}>${escapeHtml(p.summary)}</p>
    ${chips}
    <p class="work-role-line"><strong data-i18n="work.rolePrefix">What I did:</strong> <span${p.roleKey ? ` data-i18n="${escapeHtml(p.roleKey)}"` : ''}>${escapeHtml(p.role)}</span></p>
    <div class="btn-row">
      <a class="btn btn-primary" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer"${p.ctaKey ? ` data-i18n="${escapeHtml(p.ctaKey)}"` : ''}>${escapeHtml(p.ctaLabel)}</a>
      <a class="btn btn-secondary" href="/work/#${escapeHtml(p.slug)}" data-i18n="work.detailsLink">Case notes</a>
    </div>
  </div>
</article>`;
    })
    .join('\n');

  if (!archive.length) return spreadsHtml;

  const archiveCards = archive
    .map((p, i) => {
      const num = String(featured.length + i + 1).padStart(2, '0');
      const isDev = p.status === 'dev';
      const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill is-live';
      const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
      return `<article class="card work-archive-card" data-rise-reveal>
  ${renderBrowserPreview(p, 'work-home-preview')}
  <div class="work-archive-body">
    <div class="work-meta-row">
      <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(p.statusLabel)}</span>
      <span class="work-order">${num} · ${escapeHtml(p.category)}</span>
    </div>
    <h3><a class="card-title-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.title)}</a></h3>
    <p class="muted" style="font-size: var(--text-sm);"${p.summaryKey ? ` data-i18n="${escapeHtml(p.summaryKey)}"` : ''}>${escapeHtml(p.summary)}</p>
  </div>
  <div class="work-card-foot">
    <a class="text-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer"${p.ctaKey ? ` data-i18n="${escapeHtml(p.ctaKey)}"` : ''}>${escapeHtml(p.ctaLabel)}</a>
    <a class="quiet-link" href="/work/#${escapeHtml(p.slug)}" data-i18n="work.detailsLink">Case notes</a>
  </div>
</article>`;
    })
    .join('\n');

  return `${spreadsHtml}
<div class="home-archive-wrap">
  <div class="home-archive-head">
    <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span><span data-i18n="home.work.moreLabel">More live builds</span></p>
    <a class="text-link" href="/work/" data-i18n="home.work.viewFull">Open full catalogue →</a>
  </div>
  <div class="home-archive-grid">
    ${archiveCards}
  </div>
</div>`;
}

function renderWorkFilters(projects) {
  const counts = {
    all: projects.length,
    website: projects.filter((p) => p.group === 'website').length,
    platform: projects.filter((p) => p.group === 'platform').length,
    commerce: projects.filter((p) => p.group === 'commerce').length,
  };
  return `<div class="work-filters" role="group" aria-label="Filter projects" data-work-filters>
  <button type="button" class="filter-pill" data-filter="all" aria-pressed="true">
    <span data-i18n="filter.all">All</span>
    <span class="filter-count">${counts.all}</span>
  </button>
  <button type="button" class="filter-pill" data-filter="website" aria-pressed="false">
    <span data-i18n="filter.websites">Websites</span>
    <span class="filter-count">${counts.website}</span>
  </button>
  <button type="button" class="filter-pill" data-filter="platform" aria-pressed="false">
    <span data-i18n="filter.platforms">Platforms &amp; Apps</span>
    <span class="filter-count">${counts.platform}</span>
  </button>
  <button type="button" class="filter-pill" data-filter="commerce" aria-pressed="false">
    <span data-i18n="filter.commerce">E-commerce</span>
    <span class="filter-count">${counts.commerce}</span>
  </button>
</div>
<p class="sr-only" aria-live="polite" data-filter-status></p>`;
}

function renderWorkCaseStudies(projects) {
  return projects
    .map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const isDev = p.status === 'dev';
      const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill is-live';
      const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
      const flipped = idx % 2 === 1 ? ' is-flipped' : '';
      const btnClass = isDev ? 'btn btn-secondary' : 'btn btn-primary';
      const previewOpts = idx === 0 ? { loading: 'eager', fetchpriority: 'high' } : {};

      const taglineHtml = p.tagline
        ? `<p class="wish-tagline">“${escapeHtml(p.tagline)}”</p>`
        : '';

      const highlightsHtml =
        Array.isArray(p.highlights) && p.highlights.length
          ? `<ul class="tag-list">${p.highlights.map((h) => `<li class="tag">${escapeHtml(h)}</li>`).join('')}</ul>`
          : '';

      const extraMetaHtml =
        p.occasions || p.relationships
          ? `<div class="wish-meta">
              ${
                p.occasions
                  ? `<div>
                      <p class="work-detail-label" data-i18n="work.wish.occasionsLabel">Occasions</p>
                      <ul class="tag-list">${p.occasions.map((o) => `<li class="tag">${escapeHtml(o)}</li>`).join('')}</ul>
                    </div>`
                  : ''
              }
              ${
                p.relationships
                  ? `<div>
                      <p class="work-detail-label" data-i18n="work.wish.relLabel">Relationships</p>
                      <p class="muted" style="font-size: var(--text-sm);">${escapeHtml(p.relationships)}</p>
                    </div>`
                  : ''
              }
            </div>`
          : '';

      return `<article id="${escapeHtml(p.slug)}" class="work-card is-featured${flipped}" data-project-group="${escapeHtml(p.group || 'website')}" data-rise-reveal>
  <span class="corner-mark tl" aria-hidden="true"></span>
  <span class="corner-mark br" aria-hidden="true"></span>
  <div class="work-media">
    <span class="work-big-index" aria-hidden="true">${num}</span>
    ${renderBrowserPreview(p, 'work-tilt', previewOpts)}
  </div>
  <div class="work-info">
    <div class="work-meta-row">
      <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(p.statusLabel)}</span>
      <span class="work-order">${num} · ${escapeHtml(p.category)}</span>
    </div>
    <h2>${escapeHtml(p.title)}</h2>
    ${taglineHtml}
    <p class="muted"${p.fullDescKey ? ` data-i18n="${escapeHtml(p.fullDescKey)}"` : ''}>${escapeHtml(p.fullDesc)}</p>
    ${highlightsHtml}
    <div class="work-detail-grid">
      <div>
        <p class="work-detail-label" data-i18n="work.labelRole">Scope</p>
        <p${p.scopeKey ? ` data-i18n="${escapeHtml(p.scopeKey)}"` : ''}>${escapeHtml(p.scope)}</p>
      </div>
      <div>
        <p class="work-detail-label" data-i18n="work.labelAddress">Live URL</p>
        <p class="tabular-nums"><a class="text-link" style="min-height:auto;" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.domain)} ↗</a></p>
      </div>
    </div>
    ${extraMetaHtml}
    <div class="btn-row">
      <a class="${btnClass}" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer"${p.ctaKey ? ` data-i18n="${escapeHtml(p.ctaKey)}"` : ''}>${escapeHtml(p.ctaLabel)}</a>
    </div>
  </div>
</article>`;
    })
    .join('\n');
}

function parseFrontmatter(raw, relPath) {
  const match = raw.match(/^\s*<!--page\s*([\s\S]*?)\s*page-->\s*/);
  if (!match) {
    throw new Error(`Missing <!--page { ... } page--> header in ${relPath}`);
  }
  const meta = JSON.parse(match[1]);
  const content = raw.slice(match[0].length);
  return { meta, content };
}

function routeFromRelPath(relPath) {
  if (relPath === 'index.html') return '/';
  if (relPath === '404.html') return '/404.html';
  if (relPath.endsWith('/index.html')) {
    return '/' + relPath.slice(0, -'index.html'.length);
  }
  return '/' + relPath;
}

function loadPartials() {
  const partials = {};
  for (const entry of fs.readdirSync(PARTIALS_DIR, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.html')) {
      const name = path.basename(entry.name, '.html');
      partials[name] = fs.readFileSync(path.join(PARTIALS_DIR, entry.name), 'utf8');
    }
  }
  return partials;
}

/*
 * Single-pass token expander:
 * - {{{key}}} inserts raw trusted HTML verbatim
 * - {{key}} inserts HTML-escaped text
 * Because both forms match in ONE single regex pass, raw HTML injected by
 * {{{key}}} is NEVER re-scanned or escaped by {{key}}.
 */
function expandTokens(str, data) {
  return str.replace(/\{\{\{\s*([a-zA-Z0-9_]+)\s*\}\}\}|\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, rawKey, escKey) => {
    if (rawKey) {
      return data[rawKey] !== undefined ? String(data[rawKey]) : '';
    }
    if (escKey) {
      return data[escKey] !== undefined ? escapeHtml(data[escKey]) : '';
    }
    return '';
  });
}

function injectPartials(shell, partials) {
  return shell.replace(/\{\{>\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, name) => {
    if (!(name in partials)) {
      throw new Error(`Unknown partial: ${name}`);
    }
    return partials[name];
  });
}

function buildOrgGraph(projects) {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Rupraj',
    url: `${SITE_URL}/`,
    email: 'ruprajtech@gmail.com',
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/assets/img/logo1.jpg`,
      width: 640,
      height: 640,
    },
    image: `${SITE_URL}/assets/img/og-default.png`,
    description:
      'Independent web studio building custom websites for foundations, celebrations, and businesses.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '4th Floor, Sitaram Chambers, Opp. Shweta Gas Agency, Panchavati',
      addressLocality: 'Nashik',
      addressRegion: 'Maharashtra',
      postalCode: '422003',
      addressCountry: 'IN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'ruprajtech@gmail.com',
      availableLanguage: ['English', 'Marathi', 'Hindi'],
    },
    sameAs: ['https://www.instagram.com/rupraj_tech/', 'https://www.facebook.com/share/1CkDpcPvzg/'],
    areaServed: 'Worldwide',
    knowsAbout: [
      'Custom website design',
      'Front-end web development',
      'Foundation and NGO websites',
      'Celebration websites',
      'Website care and hosting',
    ],
    brand: projects.map((p) => ({
      '@type': 'Brand',
      name: p.title,
      url: p.url,
    })),
  };
}

function buildWebSiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Rupraj',
    url: `${SITE_URL}/`,
    inLanguage: 'en-IN',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

function buildBreadcrumbNode(crumbs, canonical) {
  if (!Array.isArray(crumbs) || crumbs.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: crumb.url.startsWith('http') ? crumb.url : `${SITE_URL}${crumb.url}`,
    })),
  };
}

function countWords(html = '') {
  const plain = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain ? plain.split(' ').length : 0;
}

function buildJsonLd(meta, canonical, projects, bodyWordCount = 0) {
  const graph = [buildOrgGraph(projects), buildWebSiteNode()];
  if (meta.pageSchema) {
    const pageNode = { ...meta.pageSchema };
    if (!pageNode['@id']) pageNode['@id'] = `${canonical}#webpage`;
    if (!pageNode.url) pageNode.url = canonical;
    if (!pageNode.isPartOf) pageNode.isPartOf = { '@id': `${SITE_URL}/#website` };
    if (!pageNode.inLanguage) pageNode.inLanguage = 'en-IN';
    if (pageNode['@type'] === 'Article' && !pageNode.wordCount && bodyWordCount > 0) {
      pageNode.wordCount = bodyWordCount;
    }
    graph.push(pageNode);
  }
  if (meta.includeWorkItemList) {
    graph.push({
      '@type': 'ItemList',
      name: 'Rupraj live websites and web apps',
      numberOfItems: projects.length,
      itemListElement: projects.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'CreativeWork',
          name: p.title,
          url: p.url,
          description: p.summary,
          image: p.screenshot ? `${SITE_URL}${p.screenshot}` : `${SITE_URL}/assets/img/og-default.png`,
          creator: { '@id': `${SITE_URL}/#organization` },
        },
      })),
    });
  }
  if (Array.isArray(meta.extraSchemas)) {
    for (const s of meta.extraSchemas) {
      graph.push(s);
    }
  }
  const bc = buildBreadcrumbNode(meta.breadcrumbs, canonical);
  if (bc) graph.push(bc);

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
}

function buildSitemap(entries) {
  const urls = entries
    .filter((e) => e.sitemap !== false)
    .map((e) => {
      const loc = `${SITE_URL}${e.route}`;
      const priority =
        e.route === '/' ? '1.0' : e.route.startsWith('/notes/') && e.route !== '/notes/' ? '0.7' : '0.8';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${e.lastmod || BUILD_DATE}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function assertCleanHtml(html, relPath) {
  if (/\{\{|\}\}/.test(html)) {
    throw new Error(`Unrendered template braces found in ${relPath}`);
  }
  if (/\{&lt;|&lt;(article|div|section|span|header|footer|button|ul|li|p|h[1-6]|a)\b/i.test(html)) {
    throw new Error(`Accidentally escaped HTML tag found in ${relPath}`);
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) {
    throw new Error(`Expected exactly one <h1> in ${relPath}`);
  }
}

function main() {
  rmDir(DIST_DIR);
  ensureDir(DIST_DIR);

  const projects = loadProjects();
  const testimonials = loadTestimonials();
  const partials = loadPartials();
  const assetHashes = buildAssetHashes(ASSETS_DIR);
  const pageFiles = walkFiles(PAGES_DIR);
  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const sitemapEntries = [];

  const heroWindows = renderHeroWindows(projects);
  const homeWorkCards = renderHomeWorkCards(projects);
  const workFilters = renderWorkFilters(projects);
  const workCaseStudies = renderWorkCaseStudies(projects);
  const testimonialsSection = renderTestimonialsSection(testimonials);

  const shellTemplate = injectPartials(
    `<!doctype html>
<html lang="en-IN" data-theme="light">
<head>
{{> head}}
</head>
<body class="{{bodyClass}}">
{{> header}}
<main id="main" tabindex="-1">
{{{content}}}
</main>
{{> footer}}
{{> scripts}}
</body>
</html>
`,
    partials
  );

  for (const { fullPath, relPath } of pageFiles) {
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { meta, content } = parseFrontmatter(raw, relPath);
    const route = routeFromRelPath(relPath);
    const canonical = `${SITE_URL}${route}`;

    if (seenTitles.has(meta.title)) {
      throw new Error(`Duplicate title "${meta.title}" in ${relPath} and ${seenTitles.get(meta.title)}`);
    }
    seenTitles.set(meta.title, relPath);

    if (seenDescriptions.has(meta.description)) {
      throw new Error(`Duplicate description in ${relPath} and ${seenDescriptions.get(meta.description)}`);
    }
    seenDescriptions.set(meta.description, relPath);

    const activeKey = meta.nav || '';
    const extraScriptsHtml = (meta.scripts || [])
      .map((src) => `<script src="${src}" defer></script>`)
      .join('\n  ');

    const robotsMeta = meta.noindex
      ? '<meta name="robots" content="noindex, follow">'
      : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">';

    const ogHash = assetHashes.get('/assets/img/og-default.png');
    const ogImage = ogHash
      ? `${SITE_URL}/assets/img/og-default.png?v=${ogHash}`
      : `${SITE_URL}/assets/img/og-default.png`;

    const jsonLdRaw = buildJsonLd(meta, canonical, projects, countWords(content));
    JSON.parse(jsonLdRaw);

    const data = {
      title: meta.title,
      description: meta.description,
      canonical,
      ogType: meta.ogType || 'website',
      ogImage,
      robotsMeta,
      jsonLd: jsonLdRaw,
      bodyClass: meta.bodyClass || '',
      extraScripts: extraScriptsHtml,
      year: String(CURRENT_YEAR),
      projectCount: String(projects.length).padStart(2, '0'),
      heroWindows,
      homeWorkCards,
      workFilters,
      workCaseStudies,
      testimonialsSection,
      activeHome: activeKey === 'home' ? 'aria-current="page"' : '',
      activeWork: activeKey === 'work' ? 'aria-current="page"' : '',
      activeServices: activeKey === 'services' ? 'aria-current="page"' : '',
      activeAbout: activeKey === 'about' ? 'aria-current="page"' : '',
      activeNotes: activeKey === 'notes' ? 'aria-current="page"' : '',
      activeCareers: activeKey === 'careers' ? 'aria-current="page"' : '',
      activeContact: activeKey === 'contact' ? 'aria-current="page"' : '',
      activeFaq: activeKey === 'faq' ? 'aria-current="page"' : '',
    };

    // Expand page content tokens first, then shell tokens (single pass each — zero double-escaping)
    const renderedContent = expandTokens(content, data);
    const fullData = { ...data, content: renderedContent };
    const finalRaw = expandTokens(shellTemplate, fullData);
    const finalHtml = applyAssetVersions(finalRaw, assetHashes);

    assertCleanHtml(finalHtml, relPath);

    const outPath = path.join(DIST_DIR, relPath);
    ensureDir(path.dirname(outPath));
    fs.writeFileSync(outPath, finalHtml, 'utf8');

    sitemapEntries.push({
      route,
      lastmod: meta.lastmod || BUILD_DATE,
      sitemap: !meta.noindex && route !== '/404.html',
    });
  }

  copyDir(ASSETS_DIR, path.join(DIST_DIR, 'assets'));
  copyDir(STATIC_DIR, DIST_DIR);

  const sitemapXml = buildSitemap(sitemapEntries);
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `Built ${pageFiles.length} pages, ${projects.length} projects, ${assetHashes.size} hashed assets, and sitemap (${sitemapEntries.filter((e) => e.sitemap).length} URLs) into dist/`
  );
}

main();
