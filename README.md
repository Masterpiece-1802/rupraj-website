# Rupraj — Website (`https://rupraj.co.in`)

Official website for **Rupraj**, an independent web studio building custom websites for foundations, celebrations, and businesses. Built with semantic HTML, modular CSS, vanilla JavaScript, and a zero-dependency Node static build (`build.mjs`), deployed on **Cloudflare Pages**.

## What’s included
- **Royal editorial design system** with Light (alabaster, antique gold, deep vermilion) and Dark (obsidian, antique gold) themes, zero-flash bootstrap, and local-storage persistence.
- **Typography:** `Cormorant Garamond` (display serif) + `Plus Jakarta Sans` (body sans), plus lazy-loaded `Noto Sans Devanagari` for Marathi and Hindi.
- **Full 3-language support (`EN / मराठी / हिन्दी`):** `328` translation keys across all pages (including FAQ, About, Services, Notes index, Careers, Contact, Privacy, Terms, confirmation pages, and 404).
- **Interactive features:**
  - Centered Hero cover with 3D perspective gold floor grid, golden constellation `<canvas>`, and clickable 3-column flagship showcase deck.
  - Horizontal-rail Process Theatre (`01 Listen` → `05 Care`) with animated progress bar and keyboard navigation.
  - Multi-currency **Brief Builder** (`INR ₹`, `USD $`, `EUR €`, `GBP £`, `AED`) with **Custom amount** input on `/contact/`.
  - Filterable `/work/` archive (`All`, `Websites`, `Platforms & Apps`, `E-commerce`) powered by `src/data/projects.json` with real `960×600` WebP screenshots and clickable live cards.
  - Dual-row Testimonials marquee powered by `src/data/testimonials.json`.
  - Header `Home` link, sticky scroll-progress bar, focus-trapped mobile drawer, live India (IST) footer clock, and inline Instagram (`@rupraj_tech`) + Facebook (`Rupraj Tech`) links.
- **SEO & performance:** Trailing-slash canonicals, unique titles/descriptions, Open Graph & Twitter cards, valid JSON-LD (`Organization`, `WebSite`, `CollectionPage`, `OfferCatalog`/`Service`, `Article`, `FAQPage`, `BreadcrumbList`), SHA-256 `?v=` cache-busting on all assets, `sitemap.xml`, `robots.txt`, `site.webmanifest`, `_headers`, `_redirects`, and custom `404.html`.

## Current live projects (`src/data/projects.json`)
All **6** launched websites and platforms now include real `960×600` WebP screenshots inside `src/assets/img/work/`:
1. **Prem Foundation** — `https://premfoundation.co.in` (Foundation website · `live`)
2. **Wishsite** — `https://wishsite.in` (Interactive celebration platform · `live`)
3. **Rupraj Collection** — `https://ruprajcollection.pages.dev` (E-commerce storefront · `live`)
4. **Happitude** — `https://happitude.pages.dev` (Student well-being platform · `live`)
5. **VerseCraft** — `https://versecraft.pages.dev` (Literary atelier studio · `live`)
6. **Developer Portfolio** — `https://mohitshirsath.pages.dev` (Personal engineering portfolio · `live`)

### Adding a new project
1. Save a `960×600` WebP screenshot in `src/assets/img/work/` (under ~60 KB).
2. Add an entry in `src/data/projects.json` with `slug`, `title`, `url`, `domain`, `status` (`"live"` or `"dev"`), `group` (`"website"`, `"platform"`, or `"commerce"`), `category`, `kicker`, `heroDesc`, `summary`, `fullDesc`, `role`, `scope`, `highlights`, `ctaLabel`, `visualTheme`, `featured` (`true` for top hero/flagship spreads), and `screenshot`.
3. Add matching `mr` and `hi` keys in `src/assets/js/i18n.js` if you set `kickerKey` / `summaryKey` / etc.
4. Run `node build.mjs` and push to GitHub — Hero count, Home showcase, Work filter counts, clickable cards, and JSON-LD `brand` / `ItemList` all update automatically.

## Project structure
```text
rupraj-website/
├── LICENSE                           # MIT License (code & template)
├── AGENTS.md                         # Project conventions and rules
├── README.md
├── build.mjs                         # Zero-dependency static build + sitemap + asset hashing
├── apps-script/
│   ├── Code.gs                       # Free Google Sheets + Gmail form backend
│   └── README.md                     # Standalone Apps Script setup guide
├── docs/
│   └── verification/public-facts.txt # Permitted public trust facts (no PDFs committed)
├── src/
│   ├── data/
│   │   ├── projects.json             # Single source of truth for projects
│   │   └── testimonials.json         # Homepage dual-row testimonials
│   ├── pages/                        # 16 static HTML pages (incl. 3 Notes essays & 404)
│   ├── partials/                     # Shared head, header, footer, scripts
│   ├── assets/
│   │   ├── css/                      # tokens, base, layout, components, pages, motion
│   │   ├── js/                       # config, i18n, main, forms, brief-builder, careers, work
│   │   └── img/                      # Logo plates, icons, og-default.png, work/
│   └── static/                       # _headers, _redirects, robots.txt, site.webmanifest, favicon.svg
└── dist/                             # Build output served by Cloudflare Pages
```

## Run locally
```bash
node build.mjs
python3 -m http.server 8000 --directory dist
```
Open `http://localhost:8000/`.

## Configuration (`src/assets/js/config.js`)
- `GAS_ENDPOINT`: Deployed Google Apps Script Web App `/exec` URL (see `apps-script/README.md`).
- `CF_ANALYTICS_TOKEN`: Optional cookieless Cloudflare Web Analytics token.
- `GA_MEASUREMENT_ID`: Optional Google Analytics 4 ID (e.g. `G-XXXXXXXXXX`).
- `INSTAGRAM_URL`: `https://www.instagram.com/rupraj_tech/`
- `FACEBOOK_URL`: `https://www.facebook.com/share/1CkDpcPvzg/`

## Forms & Google Sheets backend
Follow `apps-script/README.md` to create the spreadsheet (`Project inquiries` and `Careers` tabs), link `SPREADSHEET_ID` inside `apps-script/Code.gs`, and deploy as a Web App. On submit, `src/assets/js/forms.js` posts to a hidden iframe and confirms cleanly on either `postMessage` or iframe load completion (handling Apps Script sandboxed frames reliably).

## Testimonials (`src/data/testimonials.json`)
Nine entries render inside a dual-row marquee on the homepage. Update quotes, names, or roles in `src/data/testimonials.json`, run `node build.mjs`, and push to GitHub. No self-serving `Review` or `AggregateRating` JSON-LD is emitted, following Google Search Central policies.

## Deploying on Cloudflare Pages
1. Push to GitHub (`main` branch).
2. Cloudflare Pages build settings:
   - **Build command:** `node build.mjs`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION` = `20`
3. Attach custom domain **`rupraj.co.in`** and **`www.rupraj.co.in`**.
4. Add a Cloudflare **Redirect Rule** redirecting `https://www.rupraj.co.in/*` → `https://rupraj.co.in/${1}` (`301`, preserve query string) so `www` does not serve duplicate pages.

## Google Search Console & Sitemap Troubleshooting
- **Sitemap URL:** `https://rupraj.co.in/sitemap.xml` (valid UTF-8 XML without BOM, `HTTP 200`, `Content-Type: application/xml; charset=utf-8`, `X-Robots-Tag: all`).
- **`robots.txt`:** `https://rupraj.co.in/robots.txt` allows all crawlers and points to the sitemap.
- **If GSC shows "Couldn't fetch":**
  1. Paste `https://rupraj.co.in/sitemap.xml` into **URL Inspection → Test Live URL** to verify Googlebot fetches `HTTP 200`.
  2. In **Cloudflare Dashboard → `rupraj.co.in` → Security → Bots**, keep **Bot Fight Mode** off and check **Security → Events** for any blocked Googlebot requests.
  3. Remove and re-submit `sitemap.xml` once inside **Sitemaps**, then allow 24–72 hours for GSC's queue to refresh on a new domain.
- **Structured data:** Uses clean `Organization` (with `address`, `contactPoint`, `sameAs`, and `brand`) instead of `LocalBusiness` to avoid false-positive Google Search Console `Missing field 'review'` / `Missing field 'aggregateRating'` warnings.

## Product screenshots (`src/assets/img/work/`)
All 6 launched sites have optimised `960×600` (16:10) WebP screenshots under `src/assets/img/work/`, auto-versioned with SHA-256 `?v=` query hashes by `build.mjs`. Above-the-fold hero shots and the lead `/work/` shot load eagerly for strong LCP; below-the-fold screenshots load lazily.

## License
Released under the [MIT License](LICENSE). Note that brand assets (`logo1.*`, studio name `Rupraj`), personal/client copy, and third-party project references remain owned by their respective owners.
