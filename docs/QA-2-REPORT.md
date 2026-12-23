# VL Study Abroad: second QA round, report

Date: 23 December 2026. Branch: `ux-trust-p0-p2`. Nothing in this report is live until that branch is
merged into `master` and Vercel has published it. That needs the owner's approval.

## B. Deployment verification (done first)

| Question | Answer |
| --- | --- |
| Production version | Commit `965cd2c` ("IELTS practice page"). The live site serves `index-CObmlQbc.js`, which is exactly what a local build of `965cd2c` produces. The old headings are still live on all 9 pages the brief lists. |
| Starting commit for this round | `fcc1f06` on `ux-trust-p0-p2` (the first round), on top of `965cd2c` |
| Final commit | Not made yet. The owner commits this round on the laptop (suggested message at the end). |
| Working branch | `ux-trust-p0-p2` (local on the laptop and pushed to GitHub as `origin/ux-trust-p0-p2`) |
| Why the first round's fixes are missing from production | They were never merged. Vercel publishes `master`, and `master` is still `965cd2c`. No build error or cache is involved. |
| Do the corrections exist locally? | Yes: round 1 in `fcc1f06`, round 2 in the working copy on the laptop |
| Are they visible publicly? | No. None of round 1 or round 2 is on www.vlstudy.online. |
| Is there a Vercel preview of the branch? | Unknown. I have no access to the Vercel account. Vercel usually makes a preview link for each pushed branch; the owner can find it under the project's Deployments. |
| Remaining deployment steps | 1. Commit and push this round. 2. Open the branch's Vercel preview and check it on a phone. 3. Merge `ux-trust-p0-p2` into `master` (with approval). 4. Check that the live bundle name changes, then repeat the checks in table A on the live site. |

## A. Implementation report

"Fixed (local)" means the code is fixed and tested on this branch. It is not live.

| Issue | Previous status | Root cause | Files changed | Correction | Test result |
| --- | --- | --- | --- | --- | --- |
| Round 1 fixes not live | Missing in production | Branch not merged (see B) | none | Deployment steps above | Live bundle compared with local builds |
| FIX-01 Booking confirmation changes after sending | Reproduced live, and on the branch | The message was drawn from the current day and time, not from what was sent | `src/pages/Contact.jsx` | A copy of the request is kept when it is sent; the message comes from that copy; day and time buttons lock after sending; the message is scrolled to and focused | Browser check: send 24 Dec 10:00, tap 25 Dec 3:00 pm, message still says 24 Dec 10:00, one request sent. Fixed (local) |
| FIX-02 Weak phone check, long numbers cut short | Reproduced live (15 digits cut to 11 without a word) | Browser and server had different rules, and the box trimmed what was typed | `lib/phone.js` (new), `lib/validateSubmission.js`, `src/hooks/useLeadForm.js`, `src/components/Field.jsx`, `src/pages/Contact.jsx`, `Apply.jsx`, `Country.jsx` | One shared rule. Accepts 03xx, +92, 0092, 92 and international numbers with + or 00. Rejects too short, too long, letters and same-digit numbers with a plain message under the box. Never cuts | `check-forms` 6/6; browser check of 4 bad numbers and 1 good one. Fixed (local) |
| FIX-03 Profile form steps open half-way down on phones | Reproduced live | The page kept its scroll position when the step changed | `src/pages/Apply.jsx`, `src/index.css` | Each step scrolls to the top of the form, below the header, and focus moves to the step heading | Browser check at 320×568, 360×740, 375×812, 390×844, 430×932. Fixed (local) |
| FIX-04 Success state | Thin, could be off screen | Same as FIX-03, and the old side panels stayed | `src/pages/Apply.jsx`, `src/index.css` | A full success panel: thank-you, reply time and method, three next steps, Continue on WhatsApp, Back to the home page. Side panels hidden | Browser check at the 5 sizes: heading on screen and focused. Fixed (local) |
| FIX-05 Cookie bar too big, unclear | 72% of a 320×568 screen live | Long text and a heading | `src/components/CookieNotice.jsx`, `src/pages/Legal.jsx`, `src/index.css` | Two-line plain text, Decline and Accept, privacy link; privacy page says what stays in the browser | 24% at 320×568, 16% at 390×844. Decline: no event, no `_ga` cookie, consent stays denied. Fixed (local) |
| FIX-06 Mobile layout | Call bar showed over the open menu; small-phone text cramped | No rule for the menu; one size for all phones | `src/index.css`, `src/components/Nav.jsx` | Call bar hidden while the menu is open; the menu fills the screen; smaller hero and consent text under 400 px | Browser check; no sideways scrolling at 320, 390, 768, 1024, 1440. Fixed (local) |
| FIX-07 Sciences Po fees | "By family income" with no figure, on 4 pages | Old wording in 4 data files | `src/data/universities.js`, `cities.js`, `scholarships.js`, `countries.js` | 2026/27 non-EEA fees: Bachelor €14,900, Master €20,640; tax residence, not nationality; fixed fees for one-year Masters; 10 to 50% waivers; official fees link | Browser check on its page, the home page and the scholarship page. The brief's 2027/28 figures (€15,090 / €20,900) were not on the official page on 23 Dec, so they are not used. Fixed (local) |
| FIX-08 Eiffel and DSU in the calculator | One figure that took the scholarship off the total, which read like a promise | Scholarship was a single subtraction | `src/data/planner.js`, `src/components/CostPlanner.jsx`, `src/index.css`, `scripts/check-planner.mjs` (new) | A tested sum function. Cases shown side by side: without a scholarship; with the allowance, still paying tuition; with the allowance and tuition waived only where a public university normally does that (not Sciences Po). Each says it is not certain | `check-planner` 7/7, for example Sorbonne Master at €750 rent: €17,570, €3,170 with Eiffel, nothing more if the enrolment fee is waived. Fixed (local) |
| FIX-09 Grenoble official link broken | 404 (per the brief) | Old university address | `src/data/universities.js`, `scripts/check-links.mjs` (new) | Now `https://international.univ-grenoble-alpes.fr/come-to-uga/` | Browser check. `npm run check-links` checks all 41 official links but needs internet, so it was not run here. Fixed (local), live link not verified |
| FIX-10 One source for dates and fees | Partly done in round 1 | Dates and fees were copied in several components | `src/lib/rounds.js` (round 1), `src/data/universities.js`, `src/data/planner.js` | Dates, routes (direct, Campus France), degree, check date and source live in `universities.js`; fees in `tuition`; the planner reads both. A closed route shows only that route as closed | `check-rounds` 17/17. Visa, money-to-show and English rules are still written in the country and guide pages, not in one file (see D) |
| FIX-11 Keep what the student came for | Italy, France, university and degree carried in round 1; scholarship interest lost | No "topic" in the links | `src/lib/choice.js`, `src/pages/Scholarships.jsx`, `Contact.jsx`, `Apply.jsx`, `lib/validateSubmission.js` | Scholarship buttons add `topic=scholarships`; the forms show a removable chip and send it. Only known values are read from the address; no personal details in addresses | Browser check, including an unknown topic being ignored. Fixed (local) |
| FIX-12 Eligibility checker | Not built | Major new feature | none | Proposal below, for approval | — |
| FIX-13 Trust near the top of the home page | Done in round 1 (founders' photos and names, free 30-minute call, WhatsApp, Urdu) | — | (round 1) | No new numbers or reviews added | Round 1 browser check. Not live |
| FIX-14 Success stories | Not built | Needs real, consented stories | none | Proposal below | — |
| FIX-15 Parent section and "Book a Consultation with Your Parents" | Not built | Needs the founders to confirm the service | none | Proposal below. The button is not added until the founders confirm a call with parents can be booked | — |
| FIX-16 Call and email links | WhatsApp only on most pages | No `tel:` links | `src/data/site.js`, `src/components/icons.jsx`, `Footer.jsx`, `People.jsx`, `src/pages/Contact.jsx` | Call +92 321 5208625 (`tel:`) and email links on the contact page, team card and footer; WhatsApp texts already follow the page | Browser check. The number must accept ordinary calls (see D). Fixed (local) |
| FIX-17 Image loading | Home page preloaded 7 small thumbnails ahead of the main photo | React preloads every eager image it renders | `src/components/CityPicker.jsx` | Thumbnails load lazily at low priority; the main photo keeps high priority | Home page now has 0 image preloads; other pages keep their one hero preload. Speed not measured (no access to the live site from the test computer) |
| FIX-18 Keep SEO | — | — | `scripts/audit.mjs`, `src/pages/Apply.jsx` | Compared all 38 pages with the live build: same canonical addresses, robots rules, structured data and 40 sitemap addresses. Changed on purpose: the profile page's title and description (honest wording, now 158 characters), three headings from round 1, and the Sciences Po description now names its fee. The audit no longer counts `alt=""` on decorative pictures as missing | `check-schema` passed; audit 20/22 clean (the home title is 67 characters, unchanged from live; the other is the deliberate 404 test) |
| Phase 8 Analytics events | Page views only | No event code | `src/lib/track.js` (new), `src/hooks/usePageviews.js`, `useLeadForm.js`, `src/lib/submitForm.js`, `CostPlanner.jsx`, `Scholarships.jsx`, `Legal.jsx`, `scripts/check-analytics.mjs` (new) | See the analytics section | `check-analytics` 9/9; browser check of consent, labels, one lead per send and page views on route changes |

## C. Quality report

| Area | Before (live) | After (this branch) | Evidence |
| --- | --- | --- | --- |
| React functionality | Booking message followed later taps; no page errors | Message fixed to what was sent; no page errors in 28 browser checks | `check-ux` 28/28, screenshot 08b |
| Mobile experience | Cookie bar 72% of a small phone; form steps opened mid-page; call bar over the menu | 24%; steps and success start at their heading at 5 phone sizes; menu covers the page | Screenshots 02, 03, 10, 11, 13 |
| Form reliability | Long numbers cut short silently; browser and server rules differed | One rule, clear messages under the box, nothing cut; one request per send; entries kept after a failed send and after Back | `check-forms` 6/6, `check-ux` |
| Educational accuracy | Sciences Po "by family income"; one scholarship figure; Grenoble 404 | 2026/27 fees with source; separate, labelled scholarship cases; working Grenoble link | `check-planner` 7/7, `check-rounds` 17/17 |
| Conversion | Generic forms from the scholarship page; WhatsApp only | Scholarship topic carried; call and email links; success screen with next steps and WhatsApp | `check-ux` FIX-11, FIX-16 |
| Performance | 7 thumbnail preloads on the home page | 0; main photo first | `dist/index.html`. Not measured with Lighthouse on the live site |
| SEO | — | Canonicals, robots, schema and sitemap unchanged on all 38 pages | Page-by-page comparison with the live build; `check-schema` |
| Privacy | Page views only after Accept | Named events only after Accept, fixed labels only, no personal details; privacy page updated | `check-analytics`, browser check after Decline |

## D. Remaining blockers

| Needs | What |
| --- | --- |
| Approval | Merging `ux-trust-p0-p2` into `master` (this publishes rounds 1 and 2). Building FIX-12, FIX-14 and FIX-15. |
| Production check | After the merge: repeat table A on www.vlstudy.online on a phone, and run `npm run check-links` on a computer with internet. |
| Hosting access | Vercel: to find the branch preview, and to see whether form emails fail (server logs). |
| Business owner information | Does +92 321 5208625 take ordinary calls, or only WhatsApp? Are voice and video calls offered? Is "reply within 24 hours on weekdays" right? Can a call include the parents? Fees for VL's own service, in writing. |
| Verified student outcomes | The About page says "20+ students placed". Keep it only with records behind it. |
| Genuine testimonials | Confirm the three testimonials on the About page are real people who agreed to be quoted. |
| Business registration details | Not on the site. Add the registration name and number if the founders want it shown. |
| Domain email | Recommended: a mailbox on vlstudy.online (for example hello@vlstudy.online). Keep vlstudy.online@gmail.com until the new one is set up and tested; then change `CONTACT.email` in `src/data/site.js`. |
| Fee check | Sciences Po 2027/28 fees, when published. All fees and dates: check before each intake (`checked` dates are in the data). |
| One file for visa, money-to-show and English rules | Still written in the country and guide pages. Worth moving into one data file next. |

## Backend review (Phase 7)

`api/submit.js` (Vercel) and `netlify/functions/submit.js` both use `lib/validateSubmission.js`, which now
uses `lib/phone.js`, so browser and server cannot disagree. Tested with synthetic data and mocked
sending only; no real enquiry was sent.

What is good: POST and JSON only, foreign origins refused, a size limit, a honeypot, only known fields kept
and each one capped, a reply-to address only when it is valid, SMTP errors logged without details, and a
clear 502 message that sends the student to WhatsApp.

What to know:
- **Accepted is the same as delivered.** The server answers "ok" only after Gmail accepted the email, so
  the success screen means the email was handed to Gmail. If Gmail fails, the student sees an error and
  keeps what they typed. But there is no copy anywhere else: an email that Gmail accepts and then
  loses, or that lands in spam, is gone. Suggestion: also save each enquiry to a small store (for
  example a Google Sheet or a Vercel KV list).
- The rate limit (per address, in memory) resets when Vercel starts a new copy of the function. It stops
  a casual double send, not a determined spammer. If spam arrives, move it to a shared store.
- Does the team get enough to reply? Yes: name, a phone number in a standard form, method (WhatsApp,
  voice or video), day and time (booking), country, degree, university and topic when chosen.
- Documents: the forms take no uploads, and the pages say documents come later on WhatsApp.
- IELTS AI teacher: answers go through the server, with the key kept on the server. The privacy page
  says what is sent, that it goes to Groq in the United States and how long Groq may keep it, and asks
  students not to include personal details. Not changed in this round.

## Analytics (Phase 8)

All events go through `track()` in `src/lib/track.js`. Nothing is sent before Accept or after Decline.
Each event lists the labels it may carry; anything else (name, phone, email, marks, messages) is dropped.
A form arrival is counted once per send, and only after the server said it arrived.

| Asked for | Event |
| --- | --- |
| Consultation button clicks | `cta_click` (target `contact` or `apply`, page) |
| Booking starts, application starts | `form_start` (form) |
| Successful booking requests and applications | `generate_lead` (form, method, country, degree, university, topic) |
| Failed requests | `form_error` (form, reason `invalid` with the field name, `server`, `network` or `timeout`) |
| Application steps | `form_step` (form, step) |
| Application abandonment | `form_abandon` (form, step), when the visitor leaves a started form |
| WhatsApp and telephone clicks | `contact_click` (method `whatsapp`, `phone` or `email`, page) |
| Destination enquiries | `country` on `generate_lead` |
| Scholarship calculator use | `tool_use` (`cost_planner`, `choose_university` or `scholarship`) |
| Eligibility checker use | `tool_use` (`scholarship_checker`, country and degree only; the marks band is never sent) |
| University profile visits | page views (already recorded on every route change, checked in the browser test) |

To see them: Google Analytics, Reports, Engagement, Events. Mark `generate_lead` as a key event.

## Proposals for approval (not built)

### FIX-12 Quick eligibility checker

Builds on the existing "Which ones fit me?" checker on the scholarship page.

- Eight short questions, one screen each on a phone: qualification, marks or CGPA, country, degree, subject,
  yearly budget, English test, intake. No name or number needed to see the result.
- The result reuses the university data: which listed universities take that degree, which have a round
  open for that intake, which fit the budget (tuition plus the planner's living costs), which scholarships
  are worth reading about, and which documents are still missing.
- No chances or percentages, no "you qualify", no promised funding. Each line links to its official page.
- Three buttons: Discuss my results (opens the booking form with the answers as chips, minus marks),
  Book a free consultation, Continue on WhatsApp (a draft that names country, degree and intake only).
- Size: about a day of work, with tests.

### FIX-14 Success stories

A `stories` list in `src/data/` and one card component. A card shows only what the student agreed to:
first name, destination, university, programme, intake, the problem, what VL did, the result, and a photo
or video only with written consent. Nothing is shown until a real story is added. Needs from the
founders: the stories and each student's written permission.

### FIX-15 For parents

A section on the home page and a short page covering: what the first year costs (from the planner), what
scholarships need, the money documents for the visa, housing, safety, why a visa can be refused, VL's
own charges in writing, how documents are kept, whether the degree is recognised (HEC), and that Kashan
and Umer speak Urdu. The button "Book a Consultation with Your Parents" is added only when the founders
confirm the call can include parents (it would add a "Parents joining" option to the booking form).

## Tests run

| Check | Result |
| --- | --- |
| `npm run lint` (oxlint) | clean |
| prettier | all files formatted |
| `npm run build` | 38 pages prerendered |
| `check-rounds` | 17/17 |
| `check-forms` | 6/6 |
| `check-planner` | 7/7 |
| `check-analytics` | 9/9 |
| `check-tutor` | passed |
| `check-images` | passed |
| `check-schema` | passed |
| `audit` (with `AUDIT_OFFLINE=1`) | 20/22 routes clean (see FIX-18) |
| `check-ux` | 28/28, no page errors |
| `check-links` | not run: needs internet |

Mandatory regression tests from the brief and where they are: booking unchanged after sending (FIX-01);
bad phones rejected, good Pakistani phones accepted (FIX-02, `check-forms`); steps scroll and success
visible (FIX-03/04); Back keeps entries; failed send keeps entries; double clicks send once; country
context kept; scholarship cases correct (`check-planner`); Decline matches the privacy page; phone menu;
sticky bars do not cover forms (hidden on both form pages, headings checked below the header); external
university links (Grenoble; the rest with `check-links`); SEO kept (page comparison); no React errors.

## Screenshots

Phone screenshots at 390×844 (the cookie bar also at 320×568), before (local build of `965cd2c`,
identical to live) and after, side by side, in the zip sent with this report: homepage, cookie banner,
menu, Italy, France, Sciences Po (top and fees), booking selection, booking confirmation, the
confirmation after tapping another day, the three profile steps, success, validation errors (booking
and profile form) and the scholarship calculator. The test computer cannot load the Unsplash photos,
so photo areas are blank in both.

## Suggested commit

```
git add -A
git commit -m "Second QA round: booking snapshot, phone rule, form scrolling, cookie bar, Sciences Po fees, scholarship cases, links, analytics"
git push
```
