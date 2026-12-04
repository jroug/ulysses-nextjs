# Ulysses Next.js homepage

A small Next.js App Router frontend matching `../html/index.html`. The homepage `/` and About page `/about-us/` are implemented. Runtime dependencies are Next.js, React and React DOM; TypeScript and Node/React type definitions are development dependencies; styling reuses the HTML homepage CSS and local Lato fonts.

## Run

```sh
npm install
npm run dev
```

Open http://localhost:3000. For production, run `npm run build` followed by `npm start`.

## Configuration

`.env` and `.env.example` contain production values; `.env.local` overrides them for local development:

```dotenv
CMS_BASE_URL=https://headless.ulyssessailing.gr
CMS_DATA_URL=https://headless.ulyssessailing.gr/wp-content/data/
FRONTEND_BASE_URL=https://www.ulyssessailing.gr
```

For Vercel, use `nextjs` as the project root and import `.env` into the project's Environment Variables for the intended environments before deploying. `.env` and `.env.local` are ignored by Git; `.env.example` documents the same non-secret settings. No `NEXT_PUBLIC_` variables are required.

The frontend fetches `CMS_DATA_URL/pages.json` (with a single slash) and the homepage JSON referenced by that manifest over HTTPS. Requests are server-side and use `cache: 'no-store'`; WordPress saving/exporting updates the next frontend request without a Vercel rebuild. Missing/invalid exports cause a clear server error rather than silently serving stale local content. Media URLs use `CMS_BASE_URL`. Links to pages not yet built use normal production routes on `FRONTEND_BASE_URL`, not `.html` filenames.

The live `https://headless.ulyssessailing.gr/wp-content/data/pages.json` endpoint returned HTTP 404 during verification. Upload/generate the CMS JSON exports and ensure the manifest and its referenced files are publicly accessible before expecting the deployed homepage to load.

`.env.local` uses only local HTTP URLs: `CMS_DATA_URL=http://localhost/GitHub/ulysses/headless-cms/wp-content/data/`, `CMS_BASE_URL=http://localhost/GitHub/ulysses/headless-cms`, `HTML_BASE_URL=http://localhost/GitHub/ulysses/html` and `FRONTEND_BASE_URL=http://localhost:3000`. Both local and production environments fetch JSON over HTTP(S); no filesystem data directory is used. Restart Next.js after changing environment variables. Import only `.env` into Vercel, not `.env.local`.

## Content

`lib/cms.ts` fetches `pages.json`, locates its homepage entry and loads that page's JSON. It does not hardcode page ID 8. The homepage is server-rendered on every request, so refreshing after a WordPress export uses the latest data without rebuilding Next.js.

The slider title/subtitle/images, intro, boat rows, contact section, reviews/widget area and eSIM section use the exported ACF fields. Logos, copyright and social links use Ulysses Options. Metadata uses the exported AIOSEO SEO/Facebook/Twitter values, including the configured frontend canonical URL. CMS rich HTML is rendered as trusted administrator-authored content; do not give untrusted users permission to insert arbitrary HTML/scripts into those CMS fields.

The two currently empty boat image fields (X46 and JPK 48 FC) use gray placeholders. Selecting images in the CMS automatically replaces those fallbacks. The award badge, decorative background, fonts and favicon reuse local HTML assets. The CMS widget field is currently empty, so no hardcoded guest reviews are shown. Supplied CMS spelling and text are preserved.

Header navigation comes from `navigation.json`, exported from the WordPress menu assigned to Main Navigation. Labels, order, custom links, targets and dropdown hierarchy are CMS-controlled. Internal links under the CMS base URL become frontend-relative routes; external links retain their destinations. No hardcoded menu or boat-derived submenu is used. Boat buttons still preserve their CMS `button_link` unchanged. The eSIM QR reference uses the bundled WebP instead of the obsolete HTML image path.

## Files

- `app/(site)/page.tsx`: homepage and metadata.
- `app/layout.tsx` / `app/globals.css`: document and reference styling.
- `lib/cms.ts`: JSON loading, media and legacy-link helpers.
- `components/Slideshow.tsx`: play/pause, delayed slide loading and reduced-motion support.
- `components/Navigation.tsx`: mobile menu and yacht dropdown.
- `public/assets/`: reference images, background and fonts.

## Validation

Production build passed. HTTP checks confirmed the homepage renders the CMS heading, all four boats, options copyright and AIOSEO metadata; image alt text and local fallback assets were checked. CMS media and representative local image/font URLs returned HTTP 200. Browser-host access was unavailable, so interactive and visual browser verification could not be completed.

Production configuration verification: Next.js production build passed without needing CMS data at build time. Mocked integration checks verified both remote JSON fetch URLs, no-store behavior, production media/navigation URLs and explicit 404 handling. The live CMS data endpoint is currently unavailable (404), so live content rendering on the production CMS could not be verified.

## Missing CMS images

Images supplied by WordPress render normally, including the slider, logos and rich-text images. Boat rows without a CMS image use a gray placeholder instead of a hardcoded yacht-photo fallback. Selecting an image in WordPress and saving the page replaces the placeholder on the next frontend request. Reference decorations (background, award and favicon) are retained.

## TypeScript

All application and component source uses `.ts` or `.tsx`. `lib/types.ts` defines the WordPress export contracts, media, SEO, homepage fields and component data. Strict checking is enabled with JavaScript excluded; `next-env.d.ts` is generated by Next.js. Run `npm run typecheck` to generate route types and check the project, or `npm run build` to type-check and create the production build. Both checks passed after conversion.

## WordPress navigation

Assign your menu under Appearance → Menus → Main Navigation. Saving the menu creates/updates `wp-content/data/navigation.json`; the header fetches it over HTTP with no-store caching, so no frontend rebuild is needed for subsequent menu edits. Nested dropdowns support desktop hover and keyboard/click toggles, plus mobile expansion. The active link uses the current Next.js pathname. The live CMS must have the updated Ulysses Custom Code plugin and a generated `navigation.json` before this frontend version is deployed.

## Not-found page

`app/not-found.tsx` provides the full-screen ocean 404 with a warning icon and Return to Home link. It includes the shared CMS header, with a local logo fallback if CMS loading fails. The footer and funding banner remain hidden. The root layout supplies the shared background; the `(site)` route-group layout supplies header/footer/navigation for regular pages. Missing URLs return HTTP 404 and noindex. TypeScript, production build and HTTP checks passed, including HTTP 200 for the regular homepage after the layout extraction.

## About page

`app/(site)/[...slug]/page.tsx` follows the HTML About layout and resolves `/about-us/` through the CMS manifest. Its title, hero image/subtext and biography come from `page.title`, `acf.hero_section` and the rendered WordPress editor content. Missing hero images use a gray placeholder. AIOSEO metadata uses the same typed adapter as the homepage (`lib/metadata.ts`). Shared site layout/header/footer/navigation are reused, with no ESPA banner on About. Missing unpublished About pages use the custom 404.

`lib/cms.ts` now exposes `getSiteData()` for shared options/navigation independently of homepage content and `getPageByPath()` for manifest-based page loading. Type checking, production build and HTTP checks passed for the About content, hero, SEO, navigation and shared layout; the homepage also remains HTTP 200.

## Generic CMS page template

`app/(site)/[...slug]/page.tsx` handles every non-homepage URL, including nested paths, by looking up the exact published page path in the CMS manifest. About is now an instance of this template; no About-specific route or page ID remains. The template uses the CMS page title, optional `hero_section`, editor HTML and AIOSEO metadata. Missing hero images use a gray placeholder. Saving/exporting another published CMS page makes its path available without adding a Next.js route or rebuilding. The homepage keeps its dedicated layout and ESPA banner.

`app/(site)/not-found.tsx` supplies the shared-layout 404 content for unknown CMS paths. TypeScript checks and the production build passed; HTTP checks confirmed the About page returns 200 and unknown single/nested paths return 404.

## Media URLs

Images load directly from WordPress uploads. `CMS_BASE_URL` adjusts exported CMS media URLs for local/production environments. There is no `/media/` proxy rewrite.

## WordPress redirects

Manage exact paths under **Ulysses Redirects** in the headless WordPress admin. Rules support 301/302, external HTTP(S) destinations, enable/disable, and deletion. The initial list includes the five former config redirects. Saving exports `wp-content/data/redirects.json`; **Ulysses → Cache → Regenerate all JSON files** also generates it. Deploy the updated CMS plugin and generate this file before deploying the frontend.

`proxy.ts` reads the export on page requests with no-store caching and a two-second timeout. Missing/unavailable exports allow normal routing; they do not redirect. There is one extra CMS request per page request. Trailing slashes match equally, and source query parameters are carried forward unless the destination includes `?`. Rules apply before page rendering, including existing pages. Assets, API and Next.js internals are excluded. Responses use no-store so newly issued permanent redirects do not lock browsers into old rules. Previously cached permanent redirects may still persist in visitors' browsers.

Validation: `npm run typecheck`, `npm run build`, and `node --experimental-strip-types --test tests/redirects.test.mjs`.

## Google Analytics

WordPress **Ulysses → Settings → Google Analytics → GA4 Measurement ID** controls the ID exported as `site.google_analytics_id` in `pages.json`. The migrated default is `G-SSEL6EZ9Y9`; save Ulysses Options or regenerate Ulysses Cache after updating the plugin. Clear the field and save to disable tracking. Enter only the ID, not script HTML.

Next.js loads the tag after hydration in production mode. Development mode sends no Analytics events. Enable **Enhanced measurement → Page views → Page changes based on browser history events** in this GA4 web stream for client navigation. No manual page-view events are sent. Verify page loads and internal navigation in Analytics Realtime/DebugView after deployment. Cookiebot consent support is described below.

Analytics can also be toggled with **Ulysses → Settings → Google Analytics → Enable Google Analytics**. Uncheck and save to disable tracking while retaining the Measurement ID. The switch defaults to enabled for existing installations; exports include `site.google_analytics_enabled`. Changes take effect on the next full page load after export. Already open pages retain the loaded Google tag until reloaded.

## Cookie consent: Cookiebot or CookieYes

In **Ulysses → Settings → Cookie consent**, select **Cookiebot**, **CookieYes**, or **Disabled**, then save. Only the selected provider loads. Existing installations retain their saved Cookiebot enabled/disabled behavior until a provider is selected. Both providers' IDs are retained when switching. Settings changes regenerate the CMS JSON export; deploy the updated CMS plugin and frontend together.

Cookiebot uses the Domain Group ID from `data-cbid` and automatic blocking (`data-blockingmode="auto"`). CookieYes uses the website key from `client_data/KEY/script.js`; the supplied default key is `d7bd65fe46346f32da1a81777fc7845e`. Banner appearance, text, categories and the built-in privacy/revisit control are managed in the selected provider dashboard. Authorize the public frontend domain and complete a scan, classifying unknown cookies. In CookieYes enable automatic blocking and **Support GCM** (Google Consent Mode). Leave **Allow Google tags to fire before consent** off if Google tags should be blocked until consent.

The selected CMP loads via `next/script` with `strategy="beforeInteractive"` in the root layout. Google Consent Mode defaults to denied before it loads; the provider sends subsequent consent updates. The Analytics master switch is preserved. Invalid IDs for an enabled CMP prevent Analytics from loading. With the CMP disabled, Analytics follows its own master switch.

Verify fresh visits, accept, decline, saved consent, withdrawal and client navigation on the deployed frontend, including Analytics and YouTube. Automatic blocking depends on the selected provider's scan and classifications. Google Consent Mode can allow cookieless measurement when consent is denied; this integration does not promise zero Google requests before consent. Changing providers does not migrate visitors' saved consent.

## Email-only contact forms

Both `/contact` and `/book-now` submit through Next.js `POST /api/contact` to the authenticated WordPress `POST /wp-json/ulysses/v1/contact` endpoint. Email goes to `dimitris@ulyssessailing.gr`, from `Ulysses Sailing <website@ulyssessailing.gr>`, with visitor email as Reply-To. The thank-you page follows only a successful mail-transport response; SMTP acceptance is not proof of inbox delivery.

Deploy the updated Ulysses Custom Code plugin on the headless CMS first. In **Ulysses → Forms**, copy the private token into the Vercel environment variable `CONTACT_FORM_SECRET`, for each intended deployment environment, then deploy/redeploy Next.js. Keep `CMS_BASE_URL` pointing to the matching WordPress host. Do not copy a local token to production unless the production CMS uses that same token. The token is private, not part of JSON exports, and must never use a `NEXT_PUBLIC_` prefix. Local Next.js `.env.local` is configured with the local WordPress token; restart the dev server to load changes.

The Vercel endpoint enforces same-origin requests, a 20 KB body limit and a honeypot; WordPress validates all fields and independently rejects honeypots and unauthenticated direct requests. Durable rate limiting uses hashed visitor-IP counters (5 attempts per 15 minutes) and a global cap (40 attempts per hour), serialized with MySQL named locks. Limits fail closed if locking is unavailable. This leaves headroom beneath the suggested 50-email hourly mailbox limit. Distributed bots may still exhaust the cap; no CAPTCHA is enabled. Vercel's trusted visitor-IP header is used only when `VERCEL=1`. Local development uses a shared loopback bucket; production outside Vercel must be explicitly configured (`CONTACT_FORM_LOCAL_TEST=1` is for local production testing only, not public hosting).

No enquiries, visitor addresses, subjects or message bodies are saved by this integration. WordPress keeps only expiring HMAC fingerprints, request statuses and rate counters. Identical retries are suppressed for one hour. SMTP failures retain fields in the current browser form for retry; no browser storage is used. SMTP transport is synchronous, with request-scoped WP Mail SMTP email/debug content logs and background queue disabled. Other server/SMTP-provider retention is outside the form integration. Do not enable another plugin that archives outgoing messages.

Validation: `npm run typecheck`, `npm run build`, `node --test tests/contact-api.test.mjs` (Node 24), and local WordPress CLI `wp eval-file wp-content/plugins/ulysses-custom-code/tests/contact-forms.php`. WordPress integration tests intercept all mail: no real email is sent. Verify inbox delivery from both deployed pages after configuring production SMTP and the shared token.

## Book Now availability form

Book Now now follows `html/book-now-proposal-2.html`: the existing hero, site typography, a pale contact panel with Call Now, and a trip-planning form. The CMS still controls introduction text and contact details. Its optional fields are yacht preference, start/end dates, guest count, flexible dates, phone and message; name and email are required. WordPress validates these fields and includes them in the notification email. A booking subject is generated on the server. General Contact keeps its required subject/message fields and existing layout. Both forms remain email-only. Deploy the updated CMS plugin together with this frontend version.
