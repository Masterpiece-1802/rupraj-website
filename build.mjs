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

function loadProjects() {
  const filePath = path.join(DATA_DIR, 'projects.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function renderBrowserPreview(project, extraClass = '') {
  const isDev = project.status === 'dev';
  const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill';
  const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
  const darkClass = project.visualTheme === 'dark' ? ' is-dark' : '';
  const chipsHtml = Array.isArray(project.previewChips) && project.previewChips.length
    ? `<div class="browser-chips" aria-hidden="true">${project.previewChips
        .map((c) => `<span class="browser-chip">${escapeHtml(c)}</span>`)
        .join('')}</div>`
    : '';

  const innerHtml = project.screenshot
    ? `<img src="${escapeHtml(project.screenshot)}" alt="${escapeHtml(project.screenshotAlt || project.title)}" width="960" height="600" loading="lazy" decoding="async">`
    : `<div class="browser-typo${darkClass}">
        <div class="browser-typo-orb" aria-hidden="true"></div>
        <div class="browser-typo-top">
          <span class="browser-typo-kicker"${project.kickerKey ? ` data-i18n="${escapeHtml(project.kickerKey)}"` : ''}>${escapeHtml(project.kicker)}</span>
          <span class="browser-typo-wire" aria-hidden="true"><i></i><i></i></span>
        </div>
        <div class="browser-typo-main">
          <p class="browser-typo-title">${escapeHtml(project.title)}</p>
          <p class="browser-typo-desc"${project.heroDescKey ? ` data-i18n="${escapeHtml(project.heroDescKey)}"` : ''}>${escapeHtml(project.heroDesc)}</p>
          ${chipsHtml}
        </div>
        <div class="browser-typo-foot">
          <span class="browser-typo-kicker">${escapeHtml(project.domain)}</span>
          <span class="browser-arrow" aria-hidden="true">↗</span>
        </div>
      </div>`;

  return `<article class="browser-frame ${extraClass}">
  <div class="browser-chrome">
    <span class="browser-dots" aria-hidden="true"><span></span><span></span><span></span></span>
    <span class="browser-url">${escapeHtml(project.domain)}</span>
    <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(project.statusLabel)}</span>
  </div>
  <div class="browser-body">
    ${innerHtml}
  </div>
</article>`;
}

function renderHeroWindows(projects) {
  const featured = projects.filter((p) => p.featured).slice(0, 2);
  const first = featured[0];
  const second = featured[1];
  return [
    first ? renderBrowserPreview(first, 'hero-win-primary') : '',
    second ? renderBrowserPreview(second, 'hero-win-secondary') : '',
  ].join('\n');
}

function renderHomeWorkCards(projects) {
  const featured = projects.filter((p) => p.featured);
  return featured
    .map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const isDev = p.status === 'dev';
      const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill';
      const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
      const btnClass = isDev ? 'text-link' : 'text-link';
      return `<article class="card work-home-card work-tilt" data-rise-reveal>
  <span class="corner-mark tl" aria-hidden="true"></span>
  <span class="corner-mark br" aria-hidden="true"></span>
  ${renderBrowserPreview(p, 'work-home-preview')}
  <div class="work-info">
    <div class="work-meta-row">
      <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(p.statusLabel)}</span>
      <span class="work-order">${num} · ${escapeHtml(p.domain)}</span>
    </div>
    <h3>${escapeHtml(p.title)}</h3>
    <p class="muted"${p.summaryKey ? ` data-i18n="${escapeHtml(p.summaryKey)}"` : ''}>${escapeHtml(p.summary)}</p>
    <p class="work-role-line"><strong data-i18n="work.rolePrefix">What I did:</strong> <span${p.roleKey ? ` data-i18n="${escapeHtml(p.roleKey)}"` : ''}>${escapeHtml(p.role)}</span></p>
    <div class="work-card-foot">
      <a class="${btnClass}" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer"${p.ctaKey ? ` data-i18n="${escapeHtml(p.ctaKey)}"` : ''}>${escapeHtml(p.ctaLabel)}</a>
      <a class="quiet-link" href="/work/#${escapeHtml(p.slug)}" data-i18n="work.detailsLink">Case notes</a>
    </div>
  </div>
</article>`;
    })
    .join('\n');
}

function renderWorkFilters(projects) {
  const liveCount = projects.filter((p) => p.status === 'live').length;
  const devCount = projects.filter((p) => p.status === 'dev').length;
  return `<div class="work-filters" role="group" aria-label="Filter projects" data-work-filters>
  <button type="button" class="filter-pill" data-filter="all" aria-pressed="true">
    <span data-i18n="filter.all">All</span>
    <span class="filter-count">${projects.length}</span>
  </button>
  <button type="button" class="filter-pill" data-filter="live" aria-pressed="false">
    <span data-i18n="badge.live">Live</span>
    <span class="filter-count">${liveCount}</span>
  </button>
  <button type="button" class="filter-pill" data-filter="dev" aria-pressed="false">
    <span data-i18n="badge.inDev">In development</span>
    <span class="filter-count">${devCount}</span>
  </button>
</div>`;
}

function renderWorkCaseStudies(projects) {
  return projects
    .map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const isDev = p.status === 'dev';
      const badgeClass = isDev ? 'status-pill is-dev' : 'status-pill';
      const badgeKey = isDev ? 'badge.inDev' : 'badge.live';
      const flipped = idx % 2 === 1 ? ' is-flipped' : '';
      const btnClass = isDev ? 'btn btn-secondary' : 'btn btn-primary';

      const taglineHtml = p.tagline
        ? `<p class="wish-tagline">“${escapeHtml(p.tagline)}”</p>`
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

      return `<article id="${escapeHtml(p.slug)}" class="work-card is-featured${flipped}" data-project-status="${escapeHtml(p.status)}" data-rise-reveal>
  <span class="corner-mark tl" aria-hidden="true"></span>
  <span class="corner-mark br" aria-hidden="true"></span>
  <div class="work-media">
    ${renderBrowserPreview(p, 'work-tilt')}
  </div>
  <div class="work-info">
    <div class="work-meta-row">
      <span class="${badgeClass}" data-i18n="${badgeKey}">${escapeHtml(p.statusLabel)}</span>
      <span class="work-order">${num} · ${escapeHtml(p.category)}</span>
    </div>
    <h2>${escapeHtml(p.title)}</h2>
    ${taglineHtml}
    <p class="muted"${p.fullDescKey ? ` data-i18n="${escapeHtml(p.fullDescKey)}"` : ''}>${escapeHtml(p.fullDesc)}</p>
    <div class="work-detail-grid">
      <div>
        <p class="work-detail-label" data-i18n="work.labelRole">Scope</p>
        <p${p.scopeKey ? ` data-i18n="${escapeHtml(p.scopeKey)}"` : ''}>${escapeHtml(p.scope)}</p>
      </div>
      <div>
        <p class="work-detail-label" data-i18n="work.labelAddress">Live URL</p>
        <p class="tabular-nums">${escapeHtml(p.url)}</p>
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

function renderTemplate(tpl, data, partials) {
  let out = tpl.replace(/\{\{>\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, name) => {
    if (!(name in partials)) {
      throw new Error(`Unknown partial: ${name}`);
    }
    return partials[name];
  });
  out = out.replace(/\{\{\{\s*([a-zA-Z0-9_]+)\s*\}\}\}/g, (_, key) => {
    return data[key] !== undefined ? String(data[key]) : '';
  });
  out = out.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    return data[key] !== undefined ? escapeHtml(data[key]) : '';
  });
  return out;
}

function buildOrgGraph(projects) {
  return {
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${SITE_URL}/#organization`,
    name: 'Rupraj',
    url: `${SITE_URL}/`,
    email: 'ruprajtech@gmail.com',
    logo: `${SITE_URL}/assets/img/logo1.jpg`,
    image: `${SITE_URL}/assets/img/og-default.png`,
    description:
      'Independent web studio in Nashik building custom websites for foundations, celebrations, and businesses.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '4th Floor, Sitaram Chambers, Opp. Shweta Gas Agency, Panchavati',
      addressLocality: 'Nashik',
      addressRegion: 'Maharashtra',
      postalCode: '422003',
      addressCountry: 'IN',
    },
    hasMap:
      'https://www.google.com/maps/search/?api=1&query=Sitaram+Chambers+Opp.+Shweta+Gas+Agency+Panchavati+Nashik+422003+Maharashtra+India',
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

function buildJsonLd(meta, canonical, projects) {
  const graph = [buildOrgGraph(projects), buildWebSiteNode()];
  if (meta.pageSchema) {
    const pageNode = { ...meta.pageSchema };
    if (!pageNode['@id']) pageNode['@id'] = `${canonical}#webpage`;
    if (!pageNode.url) pageNode.url = canonical;
    if (!pageNode.isPartOf) pageNode.isPartOf = { '@id': `${SITE_URL}/#website` };
    if (!pageNode.inLanguage) pageNode.inLanguage = 'en-IN';
    graph.push(pageNode);
  }
  if (meta.includeWorkItemList) {
    graph.push({
      '@type': 'ItemList',
      name: 'Rupraj projects',
      itemListElement: projects.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.title,
        url: p.url,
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

  const payload = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
  return JSON.stringify(payload, null, 2).replace(/</g, '\\u003c');
}

function buildSitemap(entries) {
  const urls = entries
    .filter((e) => e.sitemap !== false)
    .map((e) => {
      const loc = `${SITE_URL}${e.route}`;
      const priority = e.route === '/' ? '1.0' : e.route.startsWith('/notes/') && e.route !== '/notes/' ? '0.7' : '0.8';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${e.lastmod || BUILD_DATE}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function main() {
  rmDir(DIST_DIR);
  ensureDir(DIST_DIR);

  const projects = loadProjects();
  const partials = loadPartials();
  const pageFiles = walkFiles(PAGES_DIR);
  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const sitemapEntries = [];

  const heroWindows = renderHeroWindows(projects);
  const homeWorkCards = renderHomeWorkCards(projects);
  const workFilters = renderWorkFilters(projects);
  const workCaseStudies = renderWorkCaseStudies(projects);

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
      : '<meta name="robots" content="index, follow">';

    const jsonLdRaw = buildJsonLd(meta, canonical, projects);
    JSON.parse(jsonLdRaw);

    const data = {
      title: meta.title,
      description: meta.description,
      canonical,
      ogType: meta.ogType || 'website',
      robotsMeta,
      jsonLd: jsonLdRaw,
      bodyClass: meta.bodyClass || '',
      extraScripts: extraScriptsHtml,
      content,
      year: String(CURRENT_YEAR),
      projectCount: String(projects.length).padStart(2, '0'),
      heroWindows,
      homeWorkCards,
      workFilters,
      workCaseStudies,
      activeWork: activeKey === 'work' ? 'aria-current="page"' : '',
      activeServices: activeKey === 'services' ? 'aria-current="page"' : '',
      activeAbout: activeKey === 'about' ? 'aria-current="page"' : '',
      activeNotes: activeKey === 'notes' ? 'aria-current="page"' : '',
      activeCareers: activeKey === 'careers' ? 'aria-current="page"' : '',
      activeContact: activeKey === 'contact' ? 'aria-current="page"' : '',
      activeFaq: activeKey === 'faq' ? 'aria-current="page"' : '',
    };

    const shell = `<!doctype html>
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
`;

    // Two-pass render so partials and page data placeholders both resolve cleanly
    const withPartials = renderTemplate(shell, data, partials);
    const finalHtml = renderTemplate(withPartials, data, partials);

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

  console.log(`Built ${pageFiles.length} pages, ${projects.length} projects, and sitemap (${sitemapEntries.filter((e) => e.sitemap).length} URLs) into dist/`);
}

main();
