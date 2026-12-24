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

## TODO: Drop in real product screenshots later
Both featured browser windows currently use deliberate typographic compositions because `wishsite.in` is still in active development (and keeping its screenshot off the studio site avoids showing unfinished work or pricing). When ready to swap in live visuals:
1. Capture clean 16:10 screenshots (recommended `960×600` WebP):
   - `src/assets/img/work/prem-foundation.webp`
   - `src/assets/img/work/wishsite.webp`
2. Replace the `<div class="browser-typo">...</div>` block inside `.browser-body` on `src/pages/index.html` and `src/pages/work/index.html` with:
   ```html
   <img src="/assets/img/work/prem-foundation.webp" alt="Prem Foundation website homepage" width="960" height="600" loading="lazy" decoding="async">
   ```
3. Rebuild with `node build.mjs`.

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
