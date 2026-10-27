# SEO and performance fixes, October 2026

What changed in this pass and why. Measured with Lighthouse (mobile, simulated throttling,
compressed static server) before and after.

| Page | Performance before → after | Layout shift (CLS) before → after |
| --- | --- | --- |
| Home | 97 → 97–98 | 0 → 0 |
| Study in Italy | 80 → 94–97 | 0.182 → 0 |
| Italy visa guide | 80 → 98–99 | 0.182 → 0 |
| Universities | 77 → 91–94 | 0.182 → 0 |
| Sorbonne University | 81 → 95–99 | 0.221 → 0 |

Ranges are across repeat runs; Lighthouse varies a few points each time. External images could
not load in the test environment, so real-world image timings will differ.

## Code changes

1. **Prerendered pages are now hydrated, not redrawn** (`src/main.jsx`, `src/entry-server.jsx`,
   `src/App.jsx`). The browser used to throw away the prerendered HTML and draw every page again,
   which blanked the content for a moment and moved the footer. That was a "poor" CLS on every page
   except the home page. The server render now keeps React's Suspense markers inline and the browser
   adopts the HTML in place.
2. **Home page headings carry the search terms** (`src/pages/Home.jsx`). The h1 was "Good
   applications start with good information", which tells Google nothing. It is now "Study in Italy
   & France from Pakistan", and the section headings name what each section is about.
3. **Home hero photo loads immediately** instead of lazily, since it is the largest thing on the
   first screen.
4. **University addresses fixed** (`src/lib/slug.js`). Accented names produced addresses like
   `/universities/universit-c-te-dazur`, and three different slug functions disagreed with each
   other. One shared function now gives `/universities/universite-cote-d-azur`. The old addresses
   301-redirect to the new ones (`vercel.json`, `public/_redirects`). The four French universities
   also get their own photo now instead of falling back to Bologna's.
5. **University pages are no longer thin dead ends** (`src/pages/UniversityDetail.jsx`). Each now
   has country-specific next steps linked to the matching guide, a block of guides for that country,
   links to the other universities in the country, a breadcrumb trail with BreadcrumbList data, and
   a responsive hero image. About 230 → 360 words each.
6. **Real 404 page** (`scripts/prerender.mjs` writes `dist/404.html`). Unknown addresses return a
   404 status with the branded "not found" page and `noindex`, instead of the host's bare error or a
   copy of the home page answering 200. Unknown university and article slugs render the same page.
7. **Cleaner head tags per page**: the home photo preload, and the template's `og:image` width and
   height, are no longer copied onto every other page; the 404 page has no canonical.
8. **Responsive Unsplash images** (`src/lib/unsplash.js`, `src/components/Img.jsx`): phones get a
   640 or 1024 pixel version instead of 1600.
9. **Contact page dates** are worked out in the browser, not frozen into the HTML at build time.
10. **Apply page no longer scrolls sideways on phones** (`src/index.css`).
11. **Vercel config**: explicit `npm run build` and `dist`, long-term caching for hashed assets,
    30-day caching for photos, `noindex` on the API, redirects for old addresses.
12. Removed two unused Google Fonts preconnects; the site loads no web font.
13. `scripts/audit.mjs` and `scripts/schema-check.mjs` now serve the build the way Vercel does
    (folder `index.html`, real 404s), so their results match production.

## Things only you can do (no code can do these)

See the action plan delivered with this change. In short: confirm the www domain setup in Vercel,
verify the site in Google Search Console and submit the sitemap, set up a Google Business Profile,
and get the first links from real Pakistani education sites and your social profiles.
