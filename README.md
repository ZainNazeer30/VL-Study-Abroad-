# VL Study Abroad

Website for VL Study Abroad Consultants, [www.vlstudy.online](https://www.vlstudy.online): guidance for
Pakistani students applying to universities in Italy and France.

React 19, React Router 7, Vite 8 and Tailwind CSS 4. Every route is prerendered to static HTML at
build time and hydrated in the browser, so search engines and link previews get the full page.

## Development

Node 20.19 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # sitemap, client build, SSR build, prerender into dist/
npm run preview    # serve dist/
```

`npm run build` fails if any page cannot be prerendered. The last line of a good build is
`prerendered 39 pages (including 404.html)`.

## Checks

```bash
npm run lint           # oxlint
npm run format:check   # prettier
npm run guides         # remakes the PDFs in public/guides from scripts/make-guides.mjs
npm run check-images   # every image entry is used, and no photo is used twice
npm run check-schema   # structured data is valid, FAQ answers appear on the page (needs a build)
npm run audit          # titles, headings, alt text, overflow on every page (needs a build)
npm audit              # dependency advisories
```

`check-schema` and `audit` drive Chromium through Playwright. Run `npx playwright install chromium`
once, or point `PW_CHROME` at an existing Chrome binary.

## Deployment

Production runs on Vercel from this repository. `vercel.json` sets the build command, output folder,
security headers (including the Content-Security-Policy), caching and permanent redirects for old
addresses. There is no catch-all rewrite: each page is its own file and anything else gets
`dist/404.html` with a 404 status.

In the Vercel dashboard, under Project → Settings → Domains, `www.vlstudy.online` must be the production
domain and `vlstudy.online` must redirect to it. The canonical tags and sitemap all use `www`.

`netlify.toml`, `public/_headers` and `public/_redirects` hold the same configuration for Netlify.

### Form emails

Forms post JSON to `/api/submit` (`api/submit.js` on Vercel, `netlify/functions/submit.js` on Netlify).
Both share `lib/validateSubmission.js`: an allow-list of fields with length limits, a honeypot, origin
and content-type checks, a body size cap, per-IP rate limiting, and header-injection protection on
the reply-to address. Submissions are emailed with Nodemailer through Gmail.

Environment variables:

| Name                 | Value                                                              |
| -------------------- | ------------------------------------------------------------------ |
| `GMAIL_USER`         | The Gmail address that sends the emails                            |
| `GMAIL_APP_PASSWORD` | A Google app password for that account (needs 2-Step Verification) |
| `TO_EMAIL`           | Optional. Where submissions go, if not `GMAIL_USER`                |

To use Formspree instead, set `FORMS.endpoint` in `src/data/site.js` and add `https://formspree.io` to
`connect-src` and `form-action` in the Content-Security-Policy.

### IELTS practice and the AI teacher

`/ielts-practice` has reading, listening, writing, speaking, words and a chat. Reading, listening and words
work without any service. Marking and the chat go through `api/tutor.js` to [Groq](https://console.groq.com).

| Name           | Value                                                                          |
| -------------- | ------------------------------------------------------------------------------ |
| `GROQ_API_KEY` | Free key from console.groq.com/keys. Never commit it or show it in the browser |
| `GROQ_MODELS`  | Optional. Other models, separated by commas, if Groq retires one               |

For `npm run dev`, copy `.env.example` to `.env.local` and put the key there.

- Plan for 100 free requests a day for each model. Groq's documents still listed 1,000 in December 2026,
  but a cut to 100 from 14 December was reported. Your real limits are at console.groq.com/settings/limits.
- `lib/tutor.js` tries three models in turn, and each student gets 3 essays, 6 spoken answers and 15 questions a day.
- The questions, answers and words are in `src/data/ielts.js`. Write your own: real IELTS papers and
  Cambridge books are copyrighted.
- After changing a listening script or a speaking question, record it again with
  `scripts/make-ielts-audio.py`.
- `npm run check-tutor` tests the server code without a key.

### Analytics

Google Analytics loads from `public/js/analytics.js` with Consent Mode defaulting to denied.
`src/components/CookieNotice.jsx` grants analytics only after the visitor accepts.

## Editing content

Content lives in `src/data/`:

- `site.js`: brand, contact details, navigation and footer links.
- `universities.js`: the universities table, filters and detail pages. Put application dates in
  `windows` and the official page in `datesUrl`; the status is worked out from them. Update
  `DATES_CHECKED` when dates are checked and `LAST_REVIEWED` for entry requirements.
- `blog.js` plus `posts/<slug>.js`: guides. Register a new body in `postBodies.js`; the sitemap and
  prerender pick up new slugs automatically.
- `countries.js`, `levels.js`, `scholarships.js`, `about.js`, `home.js`: page content.
- `cities.js`, `planner.js`: the city picker and the cost planner on the home page. Update both when fees change.
- `images.js`: every photo. Our own photos sit in `public/img` at several widths in JPEG and WebP.

Each page sets its title, description, canonical URL and structured data with `useSeo()` in
`src/hooks/useSeo.js`. Site-wide defaults and the organisation's structured data are in `index.html`.

## Design

Colours and type are defined once as Tailwind theme tokens in `src/index.css`. Navy and yellow are the
brand colours; green always means Italy and blue always means France (`.is-italy`, `.is-france`). The
typeface is Anek Latin, self-hosted in `src/assets/fonts`. Shared button styles are `.btn-primary`
(yellow), `.btn-secondary` (outlined) and `.btn-dark` (navy).

The interactive parts of the home page are `CityPicker`, `ApplicationCalendar`, `CostPlanner` and
`ReadyList` in `src/components`. Their data is in `src/data/cities.js`, `planner.js` and `home.js`; the
calendar reads its dates from `universities.js`. Run `npm run guides` after changing the PDF guides.

Image and font credits are in [CREDITS.md](CREDITS.md). Changes are recorded in
[CHANGELOG.md](CHANGELOG.md).
