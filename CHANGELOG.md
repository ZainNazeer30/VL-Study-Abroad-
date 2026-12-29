# Changelog

## 2026-12-29, Kashan's new photo and founder profile pages

- Kashan's new photo on the About page, the founders section and his guides, in four sizes with
  descriptive file names. It was made with generative AI; the files keep the IPTC label that says so.
- New pages `/team/kashan-nazeer` and `/team/umer-sattar`: photo, title, bio, what they advise on and
  the guides each one wrote. In the sitemap, prerendered, with breadcrumbs.
- One search identity per founder (`src/lib/people.js`), used by the profile page, About, every guide's
  author and the organisation's founders. Kashan's title is now "Co-founder and Consultant" everywhere.
- Notes: `docs/FOUNDER-PROFILES.md`. New browser check for the profile pages.

## 2026-12-23, AI speaking coach and homepage hero (fourth round)

Same branch, `ux-trust-p0-p2`, on top of the third round (not yet committed either).
Full report: `docs/IELTS-COACH-REPORT.md`.

- Home page hero: the counsellors' photos, names and "Meet the counsellors" are gone from the hero (they
  stay lower on the page and on About). New heading, text, "Book a free consultation", "Chat on
  WhatsApp" and three short reassurances. The IELTS box is now a promotion for the AI speaking coach.
- `/ielts-practice` is a dashboard of ten activities with a new hero, settings for level, target band
  (4.5 to 8+), explanation language (English, Urdu, Roman Urdu) and correction style.
- New two-way voice coach (`Coach.jsx`, `useVoice.js`, `lib/coach.js`): Talk with AI, IELTS Part 1 and
  Part 3, grammar coach, vocabulary coach and the AI teacher. One request per turn (Whisper, then the
  reply); the browser reads the reply aloud for free. Push-to-talk or hands-free, interrupt, replay,
  mute, keyboard, pause, restart, end and review. The coach remembers names and facts in a session.
- Part 2 cue cards with a minute to prepare and up to two minutes to speak; an AI mock speaking test
  (short or full) with no corrections until the end, labelled as a practice simulation.
- Session report with honest estimates only after enough speech; pronunciation is never scored.
  "My progress" keeps numbers and new words in the browser and can be deleted.
- Daily turns: 40 coach turns per student instead of 6 spoken answers and 15 questions; the page shows
  what is left. When Groq's free speech allowance runs out, the coach switches to typing.
- Privacy policy updated for the voice coach. Server logs keep only Groq's error code, never words.
- Removed the old `Speaking.jsx` and `Teacher.jsx` (replaced by the coach).
- New checks: `npm run check-coach` (server) and `npm run check-voice` (browser, fake microphone).

## 2026-12-23, final QA corrections (third round)

From the fourth production audit. Same branch, `ux-trust-p0-p2`. Full report: `docs/QA-3-REPORT.md`.
The second round (`f3fd5cd`, bundle `index-BNqOfYCa.js`) was confirmed live before this work.

- Émile Boutmy: not automatic; asked for in the "Financial information" section; Bachelor deadline
  13 January 2027, Master deadlines 18 October and 29 November 2026 (passed). Politecnico di Milano,
  Bologna and Paris-Saclay cards corrected the same way. The scholarship checker no longer says
  "you should be considered".
- Sciences Po: 2027/28 fees (€15,090 and €20,900), 2026/27 kept and labelled, one source in
  `src/data/fees.js`; each university shows its own fees year. Bachelor round open to 1 March 2027.
- Forms: destination, degree and university always agree, in the browser and on the server
  (`lib/studyChoice.js`); a university that no longer fits is sent apart as the page the student came
  from; the address follows the form, so Back and Forward cannot bring an old choice back.
- Analytics: Google's script loads only after Accept; Decline and withdrawal send nothing and remove
  the cookies. Our form-start event is now `form_begin`.
- Booking buttons on every page carry that page's context (sticky bar, menu, team card, articles).
- Errors: one message under each field, focus on the first problem, form-level box for sending
  failures only. A repeated enquiry is not emailed twice.
- Calculator: "€0" with what is still to pay, payment timing, money needed up front, the fee each
  waived case assumes, and the visa money explained.
- Home page: darker shade where the words are, photo-coloured placeholders while photos load,
  WhatsApp button on dark glass.
- Scholarships PDF corrected; the two visa PDFs are unchanged. `npm run guides -- <file>.pdf` rebuilds
  only the named guide.

## 2026-12-23, second QA round

From the second QA brief. Same branch, `ux-trust-p0-p2`. Full report: `docs/QA-2-REPORT.md`.

### Why the first round was not on the live site

The live site is still commit `965cd2c` (bundle `index-CObmlQbc.js`). The first round of fixes is on
the branch `ux-trust-p0-p2` (`fcc1f06`), which has not been merged into `master`, and Vercel only
publishes `master`. Nothing in this round is live either until the branch is merged.

### Forms

- Booking: the confirmation is taken from what was sent, so tapping another day or time afterwards
  changes nothing (the day and time buttons are locked). It says the request was received, names the
  day and time in Pakistan Standard Time, and says the time is not reserved until confirmed.
- Phone numbers: one rule shared by browser and server (`lib/phone.js`). Pakistani mobiles in any usual
  form (0300…, +92…, 0092…, 92…), international numbers with + or 00. Too short, too long, letters and
  same-digit numbers get a clear message under the box. Nothing is cut off any more.
- Profile form: each step starts at its heading on a phone, focus moves to it, and the success screen
  shows straight away with next steps and "Continue on WhatsApp". "Skip this step" has its own row on
  narrow phones.
- The scholarship page's buttons tell the forms the student came about scholarships (a removable chip,
  sent as `topic`).

### Fees and calculator

- Sciences Po: €14,900 (Bachelor) and €20,640 (Master) a year for 2026/27 when parents pay tax outside
  the EEA, with the official fees link, on every page that mentions it.
- The planner shows scholarship cases side by side: without a scholarship, with the allowance and still
  paying tuition, and with the allowance and tuition waived where a public university normally does that.
  Tested in `scripts/check-planner.mjs`.
- Grenoble's official link now goes to the UGA international page. `npm run check-links` checks every
  official link from a computer with internet.

### Cookie bar, menu, contact

- The cookie bar is shorter (24% of a 320×568 screen, was 72%), with plain words and Decline and Accept.
- The phone call bar hides behind the open menu, and the menu fills the screen.
- Call and email links on the contact page, the team card and the footer.

### Analytics

- `src/lib/track.js`: a few named events (form start, step, error, abandon, arrival; WhatsApp, call
  and email presses; calculator and checker use). Only after Accept, only fixed labels, never a name,
  number, email or marks, and an arrival is counted once. The privacy page says so.

### Performance and SEO

- The home page no longer asks the browser to fetch the seven city thumbnails before the main photo.
- Every page keeps its canonical address, robots rule and structured data; the sitemap has the same 40
  addresses. The audit now treats `alt=""` on decorative pictures as correct.

## 2026-12-23

From the UX, trust and conversion brief of 23 December 2026. Branch `ux-trust-p0-p2`.

### Deadlines and costs (P0)

- One deadline rule for the whole site (`src/lib/rounds.js`). A Master round no longer makes a university
  look open for a Bachelor, a course-specific round shows which courses it is for, and an unknown date is
  never open. France + Bachelor + "open now" now shows no university, honestly.
- University pages show a status for each degree and each round, with the official link and check date.
- The cost planner follows the university and degree chosen in the city picker and the calendar. It no
  longer falls back to Bologna, shows "Example" until a choice is made, and shows no total when a fee is
  unknown. It covers all 11 universities. A country change resets the scholarship, and a scholarship is
  shown as a separate "only if you win" figure.
- The profile form is now "Get a free review of your study options" and ends with "Request my free
  profile review". It says it does not submit a university application.

### Booking and enquiries (P1)

- New first screen: who we are for, Kashan and Umer with their photos, a free 30-minute call and
  WhatsApp, Urdu, and no obligation.
- The consent question is a slim bar with its own space, so it covers neither the city buttons nor the
  phone call bar. The floating WhatsApp button hides while it is open and on the two form pages.
- Tuition filter in the directory (tuition only, the whole range must fit), a separate option for
  universities without a fixed fee, and an empty result with "Show all dates" and "Ask about my options".
- Booking and review links carry the country, degree, university and intake a student chose. WhatsApp
  drafts name the page or the choice and no longer ask for marks first. The checklist message can be read
  and changed before WhatsApp opens.
- Booking form: month and year, Pakistan time, real radio groups with arrow keys, how to call you, a
  summary of the request, and "Request this call time" because the team confirms by hand.
- Profile form: destination, degree, name and WhatsApp number first; studies and the rest optional and
  skippable; errors are linked to the field; a double click cannot send twice. The server accepts two
  new fields, `university` and `method`.

### Polish (P2)

- "Deciding together": questions from students and from parents, near the planner.
- IELTS practice is a smaller section after the call section. All activity links stay.
- A loading line instead of a blank area between pages, and the next pages load in the background.
- Escape closes the phone menu and returns focus to the button.

## 2026-12-21

### IELTS practice

- New page `/ielts-practice` for band 5, 6 and 7: three reading texts and three listening tests with
  answers and reasons, eight writing tasks, eighteen speaking questions and 36 words with Urdu meanings.
- An AI teacher marks essays and spoken answers, shows corrections and answers questions. It uses Groq and
  needs `GROQ_API_KEY`. Without the key, reading, listening and words still work.
- Linked from the menu, the footer and the home page. The privacy page explains what is sent to Groq.
- The microphone is now allowed on our own pages only (`Permissions-Policy`).

### Redesign

- New look for the whole site: one bold typeface (Anek Latin), navy and yellow, green for Italy and blue
  for France, large photos and rounded panels. Newsreader and Source Sans 3 are removed.
- Home page: a full-screen city picker (photo, university, fee, deadline), an application calendar with
  days left, a cost planner, and a document checklist that remembers its ticks and can be sent on
  WhatsApp.
- Every inner page opens with a large photo or, on the booking and application pages, a plain yellow
  panel so the form comes sooner.
- Italy, France, university pages and guides have a reading column with a panel beside it that stays in
  view. Tables become one block per row on phones.
- University finder: one set of filters, a photo, fees, marks, English and deadline for each university.
- Booking times are 10:00 am, 11:30 am, 1:00 pm and 3:00 pm. Nothing is offered after closing at 4:30 pm.
- Shorter, plainer wording on every page. The PDF guides match the new look.

### Logo

- New VL mark: the V and the L share one gold line. Used in the header, footer, browser tab, search data
  and PDF guides. The files are SVG, so they stay sharp at any size.

### Search

- Footer links to the DSU and Eiffel guides, which Google had not visited yet. `/blog.html` and
  `/scholarships.html` redirect to the current pages.
- The guides "Study in Italy from Pakistan" and "Study in France from Pakistan" competed with the
  country pages. They are merged into `/italy` and `/france`, with permanent redirects.
- University pages have fees, funding, steps and questions of their own, and new titles.
- Home page has a full brand name in the title and questions as FAQ data. Founding year corrected to 2025.

### Photos

- Replaced photos that did not show what they claimed: a nightclub on the Grenoble page, London in the
  France guide, a campus in the United States on the application page, a broken photo on two guides.
- Photos no longer stay invisible when they load before the page script does.

### Facts corrected

- Application dates for Politecnico di Torino, Politecnico di Milano, Padua, Sciences Po, Paris-Saclay
  and Côte d'Azur, and the closed Campus France Pakistan round. The February 2027 route is removed.
- France: proof of funds is €877.50 a month (was €615), tuition is €2,902 and €3,950 (was €2,770 and
  €3,770 or €3,790), the job-search permit is one year (was two), and most non-EU students can no
  longer claim the APL housing allowance.
- Scholarships: Eiffel is €1,200 a month and does not pay tuition. Invest Your Talent and MAECI are
  marked as not open to Pakistan in 2026/27.

- Italian visa, from the embassy checklist of June 2026: a B2 certificate is needed even when the
  university accepted a Medium of Instruction letter, and the money has to be in the student's own
  account. The IELTS, visa, attestation and application guides are corrected.
- Italy accepts only documents with the MOFA apostille (since November 2024). The site still described
  legalisation by the embassy.
- DSU amounts, income limits and dates by region for 2026/27.
- The three PDF guides are remade with `npm run guides` from `scripts/make-guides.mjs`.

### New

- Each university has `windows` with real dates and a `datesUrl` source in `src/data/universities.js`.
  The status is worked out from them (`src/lib/dates.js`), so it changes by itself.
- A dates section on every university page.
- "Open for applications now" filter on the universities page, replacing the February filter.
- WhatsApp links on the bottom bar, home and contact pages open with a first message naming the page.
- Booking form asks for level and country (optional) and shows Pakistan time.

### Fixed

- Phone numbers typed or pasted as +92 or 0092 were cut short and refused on every form.
- Booking times past the 4:30 pm closing time removed.
- The contact page starts with the booking form on phones.
- Smaller photo downloads: images now declare the width they are shown at.
- A missing space in the form field styles that stopped two of them applying.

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
