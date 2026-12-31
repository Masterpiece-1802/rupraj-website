# Rupraj — Website (`https://rupraj.co.in`)

[![CI](https://github.com/Masterpiece-1802/rupraj-website/actions/workflows/ci.yml/badge.svg)](https://github.com/Masterpiece-1802/rupraj-website/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-A1200F.svg)

Official website for **Rupraj**, an independent web studio designing and building custom websites, platforms, and storefronts end to end. Built with semantic HTML, modular CSS, vanilla JavaScript, self-hosted Latin WOFF2 fonts, and a zero-dependency Node static build (`build.mjs`), deployed on **Cloudflare Pages** with **Cloudflare D1** Pages Functions.

## What’s included
- **Royal editorial design system** with Light (alabaster, antique gold, deep vermilion) and Dark (obsidian, antique gold) themes, zero-flash bootstrap, and local-storage persistence.
- **Self-hosted typography:** `Cormorant Garamond` (regular + italic) and `Plus Jakarta Sans` served locally as preloaded WOFF2 files (with `<noscript>` Google Fonts fallback), plus lazy-loaded `Noto Sans Devanagari` for Marathi and Hindi.
- **Full 3-language support (`EN / मराठी / हिन्दी`):** Synchronised translation keys across every page (`npm`/CI-checked for MR/HI parity).
- **Interactive features:**
  - Centered Hero cover with 3D perspective gold floor grid, golden constellation `<canvas>`, and clickable 3-column flagship showcase deck (real live screenshots).
  - Horizontal-rail Process Theatre (`01 Listen` → `05 Care`) with animated progress bar and keyboard navigation.
  - Multi-currency **Brief Builder** (`INR ₹`, `USD $`, `EUR €`, `GBP £`, `AED`) with **Custom amount** input on `/contact/`.
  - Custom-styled segmented Engagement selector and gold-checkmark pill toggles on `/careers/` and `/contact/`.
  - Filterable `/work/` archive (`All`, `Websites`, `Platforms & Apps`, `E-commerce`) powered by `src/data/projects.json`.
  - Dual-row Testimonials marquee powered by `src/data/testimonials.json`.
  - Header `Home` link, sticky scroll-progress bar, floating Back-to-Top button + scroll `%` rail, focus-trapped mobile drawer, live India (IST) clock, and zero-cookie D1 **visitor counter** (auto-revealed at `500+` real unique session visits).
- **SEO, AI discovery & security:** Trailing-slash canonicals, unique titles/descriptions, `HSTS`, `llms.txt`, `/.well-known/ard.json`, `/.well-known/security.txt`, complete favicon suite (`svg`, `ico`, `16/32/48/96`, `180`, `192`, `512`, maskable `512`), tuned `robots.txt`, valid JSON-LD (`Organization`, `WebSite`, `CollectionPage`, `ItemList`/`CreativeWork`, `OfferCatalog`/`Service`, `Article`, `FAQPage`, `BreadcrumbList`), SHA-256 `?v=` cache-busting, `sitemap.xml`, `site.webmanifest`, `_headers`, `_redirects`, and custom `404.html`.

## Current live projects (`src/data/projects.json`)
All **6** launched websites and platforms include real `960×600` WebP screenshots under `src/assets/img/work/`:
1. **Prem Foundation** — `https://premfoundation.co.in` (Foundation website · `live`)
2. **RoyalInvite** — `https://royalinvite.in` (Flagship digital wedding invitation platform · `live`)
3. **Wishsite** — `https://wishsite.in` (Interactive celebration platform · `live`)
4. **Rupraj Collection** — `https://ruprajcollection.pages.dev` (E-commerce storefront · `live`)
5. **Happitude** — `https://happitude.pages.dev` (Student well-being platform · `live`)
6. **VerseCraft** — `https://versecraft.pages.dev` (Literary atelier studio · `live`)

### Adding a new project
1. Save a `960×600` WebP screenshot in `src/assets/img/work/` (under ~75 KB).
2. Add an entry in `src/data/projects.json` with `slug`, `title`, `url`, `domain`, `status`, `group` (`"website"`, `"platform"`, or `"commerce"`), `category`, `summary`, `fullDesc`, `role`, `scope`, `highlights`, `ctaLabel`, `visualTheme`, `featured`, and `screenshot`.
3. Add matching `mr` and `hi` keys in `src/assets/js/i18n.js` for any `*Key` fields.
4. Run `node build.mjs && node tests/verify.mjs` and push to `main`.

## Project structure
```text
rupraj-website/
├── .github/
│   ├── workflows/ci.yml              # Automated build, syntax & SEO/i18n CI check
│   └── dependabot.yml                # Monthly GitHub Actions updates
├── LICENSE                           # MIT License (code & template)
├── SECURITY.md                       # Private vulnerability disclosure policy
├── AGENTS.md                         # Project conventions and rules
├── README.md
├── build.mjs                         # Zero-dependency static build + sitemap + asset hashing
├── tests/verify.mjs                  # Automated HTML, SEO, schema, i18n, CSS & link checks
├── functions/api/                    # Cloudflare Pages Functions (D1 visitor counter)
│   ├── visit.js                      # POST /api/visit (bot-filtered atomic increment)
│   └── visitors.js                   # GET /api/visitors (edge-cached read, 500+ reveal)
├── apps-script/                      # Free Google Sheets + Gmail form backend
├── docs/
│   ├── social/                       # Archived launch graphics (excluded from dist/)
│   └── verification/public-facts.txt # Permitted public trust facts (no PDFs committed)
├── src/
│   ├── data/                         # projects.json & testimonials.json
│   ├── pages/                        # 16 static HTML pages (incl. 3 Notes essays & 404)
│   ├── partials/                     # Shared head, header, footer, scripts
│   ├── assets/                       # css/, js/, fonts/ (WOFF2), img/
│   └── static/                       # _headers, _redirects, robots.txt, llms.txt, .well-known/, icons, manifest
└── dist/                             # Build output served by Cloudflare Pages
```

## Run & verify locally
```bash
node build.mjs
node tests/verify.mjs
python3 -m http.server 8000 --directory dist
```

## Configuration (`src/assets/js/config.js`)
- `GAS_ENDPOINT`: Deployed Google Apps Script Web App `/exec` URL (see `apps-script/README.md`).
- `CF_ANALYTICS_TOKEN`: Cookieless Cloudflare Web Analytics beacon token for `rupraj.co.in` (active).
- `GA_MEASUREMENT_ID`: Keep empty — Google Analytics is loaded directly in `src/partials/head.html` via `GTM-K882HVLD` (avoid double-counting).
- `INSTAGRAM_URL`: `https://www.instagram.com/rupraj_tech/`
- `FACEBOOK_URL`: `https://www.facebook.com/share/1CkDpcPvzg/`

## Cloudflare Pages & D1 setup
- **Build command:** `node build.mjs`
- **Build output directory:** `dist`
- **Environment variable:** `NODE_VERSION=20`
- **D1 binding:** `DB` → `rupraj-db` (powers `functions/api/visit.js` & `functions/api/visitors.js`; table `site_counters`).
- **Zone settings:** Always Use HTTPS (`on`), TLS 1.2+ (`on`), TLS 1.3 (`on`), HSTS (`on`), HTTP/3 (`on`), Brotli (`on`), Early Hints (`on`), 0-RTT (`on`), and `301` Redirect Rule for `www.rupraj.co.in` → `https://rupraj.co.in`.

## Security & License
Security disclosures: see [SECURITY.md](SECURITY.md). Code released under the [MIT License](LICENSE). Brand assets (`logo1.*`, studio name `Rupraj`) and third-party project screenshots remain owned by their respective owners.
