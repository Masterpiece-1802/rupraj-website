# AGENTS.md — Rupraj Website Rules

Read this file before editing anything in this repository.

## Commands
- Build: `node build.mjs` (zero-dependency Node script; writes static output to `dist/`).
- Local preview: `npx serve dist` or `python3 -m http.server 8000 --directory dist`.
- Cloudflare Pages settings: build command `node build.mjs`, output directory `dist`, `NODE_VERSION=20`.

## Non-negotiable rules
1. **Forbidden terms:** Never use `AI`, `artificial intelligence`, `machine learning`, `GPT`, `Gemini`, `prompt`, `generated`, `automated`, or synonyms anywhere (copy, metadata, alt text, comments, README, commits, filenames).
2. **No pricing:** Do not publish prices, package amounts, "starting at" figures, or pricing tables anywhere. Currency values exist only inside the `budget_range` select and Brief Builder budget chips on `/contact/`.
3. **Contact channel:** Only `ruprajtech@gmail.com` may be published. No phone numbers, WhatsApp links, or social profiles.
4. **Founder privacy:** Do not publish the founder’s personal name or personal portfolio URL anywhere in copy, metadata, schema, comments, or docs. Use **Rupraj** and `ruprajtech@gmail.com`.
5. **Sensitive documents:** Never commit Udyam or SEC Form F certificate PDFs, scans, mobile numbers, Aadhaar/PAN, DOB, signatures, bank details, or personal identifiers. Permitted trust facts live in `docs/verification/public-facts.txt`.
6. **Honesty:** No invented testimonials, client logos, awards, years in business, metrics, stock photos, or lorem ipsum.
7. **Zero frameworks:** Plain HTML, CSS, and vanilla JS only. No React, Vue, Svelte, Tailwind, Bootstrap, jQuery, GSAP, icon fonts, or third-party JS libraries. No cookies, no cookie banner, no service worker.
8. **Language & tone:** Indian English (`organisation`, `personalised`, `colour`, `programme`). Short plain sentences, no exclamation marks, no emoji in main copy. Founder-led voice (`I`). Also keep `src/assets/js/i18n.js` EN / मराठी / हिन्दी keys in sync when modifying copy.

## Design tokens (`src/assets/css/tokens.css`)
- Canvas: `--paper: #f4efe6` (`--paper-elevated: #faf7f1`)
- Ink: `--ink: #101010`, muted: `--muted: #625d54`
- Accent: `--vermilion: #e63b1f` (lines/dots/graphics), `--vermilion-text: #b92b13` (buttons/small text for WCAG 2.2 AA ≥ 4.5:1)
- Dark band: `--dark: #0e0e0f` with `--paper` text and sparing `--lime: #c8ff3d`
- Fonts: `Instrument Serif` (display) + `Manrope` (body); `Noto Sans Devanagari` loads lazily only when MR/HI is selected.
- Card radius: `2px`. Buttons: pill (`999px`), minimum touch target `44px`.

## File conventions
- Pages: `src/pages/**/index.html` with leading `<!--page { ... } page-->` JSON metadata block.
- Projects manifest: `src/data/projects.json` (single source of truth for Hero windows, Home work grid, Work page filters & cards, and JSON-LD `ItemList` / `brand`).
- Partials: `src/partials/{head,header,footer,scripts}.html`.
- CSS: `src/assets/css/{tokens,base,layout,components,pages,motion}.css`.
- JS: `src/assets/js/{config,i18n,main,forms,brief-builder,careers,work}.js`.
- Static root files: `src/static/{_headers,_redirects,robots.txt,site.webmanifest,favicon.svg}`.

## Form field names (must match `apps-script/Code.gs`)
- Project (`form_type=project`): `name`, `email`, `phone`, `organisation`, `service`, `budget_range`, `features`, `launch_date`, `reference_urls`, `message`, `consent`, `source_page`, `_gotcha`.
- Careers (`form_type=career`): `name`, `email`, `phone`, `age`, `qualification`, `city`, `state`, `country`, `engagement`, `skills`, `portfolio`, `availability`, `message`, `consent`, `source_page`, `_gotcha`.

## Schema requirements
- Trailing-slash canonicals (`https://rupraj.co.in/.../`).
- Valid JSON-LD in every page (`Organization` with exact Nashik `PostalAddress`, `email`, `contactPoint`, `sameAs`, `brand` array; no `LocalBusiness` review-snippet warnings, no `telephone`, no geo coordinates, no fake ratings/reviews/awards).
- `OfferCatalog` on `/services/` lists `Service` nodes directly with `provider` (no empty `Offer` wrappers).
- `FAQPage` only for visible Q&As on `/faq/`. `Article` on each note essay. `BreadcrumbList` on inner pages. No `JobPosting` without a real specific open role.

## Definition of done
- `node build.mjs` passes with zero errors (unique titles, descriptions, valid JSON-LD, updated `sitemap.xml`).
- Zero horizontal overflow at `320`, `375`, `390`, `768`, `1024`, and `1440px`.
- Keyboard navigation works across header, language switcher, mobile drawer, forms, FAQ, and CTAs.
- Zero forbidden terms, zero pricing leaks, zero sensitive certificate data.
