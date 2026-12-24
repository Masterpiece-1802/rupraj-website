# Rupraj — Website (`https://rupraj.co.in`)

Static studio website built with plain HTML, modular CSS, vanilla JavaScript, and a zero-dependency Node build script (`build.mjs`). Designed for deployment on **Cloudflare Pages** with a free **Google Sheets + Apps Script** form backend.

## Features
- Editorial warm-paper design system (`#F4EFE6`, `#101010`, `#E63B1F`, `#0E0E0F`) with `Instrument Serif` + `Manrope`.
- Instant client-side language switcher (**English / मराठी / हिन्दी**) with lazy Devanagari font loading and browser local storage persistence (zero cookies).
- Interactive **Brief Builder** on `/contact/` that composes selections directly into the project enquiry message.
- Accessible native `<details>` FAQ, focus-trapped mobile drawer, live Nashik IST clock, and reduced-motion-safe scroll reveals.
- Valid JSON-LD schema, `sitemap.xml`, `robots.txt`, `site.webmanifest`, `_headers`, `_redirects`, and custom `404.html`.

## Run locally
```bash
node build.mjs
python3 -m http.server 8000 --directory dist
```
Open `http://localhost:8000/`.

## Editing content
- Pages live under `src/pages/` with a `<!--page { ... } page-->` JSON metadata header.
- Shared head, navigation, footer, and scripts live in `src/partials/`.
- Marathi and Hindi UI translations live in `src/assets/js/i18n.js`.
- Run `node build.mjs` after every change; `dist/` and `dist/sitemap.xml` are rebuilt from `src/`.

## Testimonials (`src/data/testimonials.json`)
Nine testimonial entries are populated inside `src/data/testimonials.json` and render in a dual-row marquee on the homepage. Update any quote or role directly in that file, then run `node build.mjs` and push to GitHub.

## Google Analytics 4 & Social Links (`src/assets/js/config.js`)
- Set `GA_MEASUREMENT_ID` (example: `G-XXXXXXXXXX`) to enable Google Analytics 4. Leave empty to load zero GA scripts.
- Set `FACEBOOK_URL` to your exact Facebook Page URL (currently points to Facebook search for `Rupraj Tech` so the link never breaks).
- Instagram points directly to `https://www.instagram.com/rupraj_tech/`.

## Google Search Console Sitemap
- Full sitemap URL: `https://rupraj.co.in/sitemap.xml`
- Inside Search Console **Sitemaps**, type `sitemap.xml` and click **Submit**.

## Adding a new project (takes 1 minute)
All projects live in one single file: **`src/data/projects.json`**.
1. Copy one entry in `src/data/projects.json` and fill in `slug`, `title`, `url`, `domain`, `status` (`"live"` or `"dev"`), `category`, `kicker`, `heroDesc`, `summary`, `fullDesc`, `role`, `scope`, `ctaLabel`, `visualTheme` (`"light"` or `"dark"`), `featured` (`true` to show on Home), and optional `screenshot` (e.g. `"/assets/img/work/my-site.webp"`).
2. Run `node build.mjs`.
3. Push to GitHub — Cloudflare Pages updates the Hero count, Home showcase, Work filter counts, Work case studies, and JSON-LD `ItemList` / `brand` array during the build.

## TODO: Drop in real product screenshots later
Both featured browser windows currently use deliberate typographic compositions because `wishsite.in` is still in active development. When ready to swap in live visuals:
1. Capture clean 16:10 screenshots (recommended `960×600` WebP) into `src/assets/img/work/` (for example `prem-foundation.webp` or `wishsite.webp`).
2. Set `"screenshot": "/assets/img/work/prem-foundation.webp"` on that entry inside `src/data/projects.json`.
3. Rebuild with `node build.mjs` and push to GitHub.

## Configure forms (Google Sheets + Apps Script)
Follow `apps-script/README.md` step by step, then paste your deployed Web App URL into `src/assets/js/config.js`:
```js
GAS_ENDPOINT: 'https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec',
```
While `GAS_ENDPOINT` is empty, both forms stay safe and show a clear `mailto:ruprajtech@gmail.com` draft fallback.

## Optional cookieless analytics
To enable Cloudflare Web Analytics, paste your site token into `CF_ANALYTICS_TOKEN` inside `src/assets/js/config.js`. When empty, zero analytics scripts load.

## Deploy on Cloudflare Pages
1. Push this repository to GitHub or GitLab (confirm no certificate PDFs are committed — `.gitignore` blocks them).
2. In Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Configure:
   - **Build command:** `node build.mjs`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION` = `20`
4. Attach custom domain **`rupraj.co.in`**.
5. Add a **Redirect Rule** redirecting `https://www.rupraj.co.in/*` → `https://rupraj.co.in/${1}` with status `301`.
6. Submit `https://rupraj.co.in/sitemap.xml` in Google Search Console.
