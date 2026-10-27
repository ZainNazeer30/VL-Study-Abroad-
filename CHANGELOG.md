# Changelog

## 2026-10-27

### Design

- New visual identity from the logo: navy and gold, Newsreader headings, Source Sans 3 text, both
  self-hosted. Primary buttons are gold with navy text; the bright blue is gone.
- Home page rebuilt by hand around one signature element, the flight path from the logo under the
  headline. Card grids, stat tiles, uppercase labels, emoji flags, arrow glyphs and hover lifts
  removed site-wide in favour of plain lists, tables and definition lists.
- One type scale and one radius scale replace roughly 660 hard-coded pixel values.
- Header, footer, breadcrumbs, FAQ (now native `<details>`), mobile action bar and 404 page
  rewritten. All sections share the header's left edge.

### Search

- Prerendered pages are hydrated in place instead of re-rendered, removing a 0.18 to 0.22 layout
  shift on every inner page.
- Home page title, h1 and section headings carry the terms students search for.
- University URLs fold accents (`/universities/universite-cote-d-azur`); old URLs 301 redirect.
- University pages gain country-specific steps, guide links, sibling links and breadcrumbs.
- Real `404.html` with a 404 status and `noindex`; no SPA catch-all.
- Responsive `srcset` for Unsplash images; the home hero loads eagerly.

### Security

- Strict Content-Security-Policy without `unsafe-inline` scripts; analytics bootstrap moved to
  `public/js/analytics.js`. Added `Cross-Origin-Opener-Policy` and a tighter `Permissions-Policy`.
- Form endpoints require JSON, cap the body size, send `no-store`, and take the client IP from
  `x-real-ip` on Vercel.
- JSON-LD output escapes `<` so content can never close its script tag.
- Nodemailer upgraded to 10.2.1 and Vite to 8.3.5; `npm audit` reports no vulnerabilities.

### Code

- Prettier added and applied; routes table, primitives and dead code (unused icons, images, data
  exports, 5 MB of unused photos) cleaned up.
- Long explanatory comments replaced with short ones where a comment is still useful.
