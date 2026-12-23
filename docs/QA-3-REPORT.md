# VL Study Abroad: final QA corrections (third round), report

Date: 23 December 2026. Branch: `ux-trust-p0-p2`. Nothing in this report is live yet. "Production
verified" is filled in only after the change is published and checked on www.vlstudy.online.

## Deployment status

| Item | Value |
| --- | --- |
| Production version confirmed | `f3fd5cd` (second QA round). The live site serves `index-BNqOfYCa.js`, the exact bundle a local build of `f3fd5cd` produces. |
| Starting commit | `f3fd5cd` on `ux-trust-p0-p2` |
| Final commit | Not made yet. The owner commits this round on the laptop (suggested message at the end). |
| New JavaScript bundle | `index-D2TcN5KU.js` (local production build). Vercel should produce the same name from the same files. |
| Production build | `npm run build`: passed, 38 pages prerendered (37 pages and the 404 page) |
| Deployment | Not deployed. Needs: commit, push, merge into `master` (owner's approval), then the checks in "After publishing" below. |

## Final report

| Issue | Root cause | Files changed | Implemented | Tested | Production verified |
| --- | --- | --- | --- | --- | --- |
| T1 Émile Boutmy said "considered automatically" | Wrong card text from before; the official page says it is not automatic | `src/data/fees.js` (new), `src/data/scholarships.js`, `src/data/universities.js`, `src/data/countries.js`, `src/data/posts/fully-funded-scholarships-for-pakistani-students.js`, `src/data/blog.js`, `src/pages/UniversityDetail.jsx`, `src/pages/Scholarships.jsx` | Not automatic; ask in the "Financial information" section; first-time applicants whose parents are taxed outside the EU; only admitted students, on merit; who cannot apply; Bachelor deadline 13 Jan 2027 (admission to 1 Mar 2027); Master deadlines 18 Oct and 29 Nov 2026, so closed though admission runs to 21 Feb 2027; amounts (Bachelor full or €9,500 off; Master €18,500 off each year); asking is no promise | Browser check T1 | No |
| T1 other scholarship cards | Same kind of out-of-date wording | `src/data/scholarships.js`, `src/pages/Scholarships.jsx` | Politecnico di Milano: separate application, window 1 Oct to 15 Dec 2026 (closed), €10,000 and €8,000 gross a year with fee waiver. Bologna: old "€11,000" grants have ended; International Talents @Unibo (2025/26 call: €6,500 gross, fee exemption, GRE, income band, age ≤ 30). Paris-Saclay: €10,000 a year, only students invited by the Master team can apply. Checker says "worth checking" and "none is certain" instead of "you should be considered" | Browser check T1; texts checked against the official pages | No |
| T1/T4 Sciences Po Bachelor round | Data had no Bachelor round, so it showed "dates pending" | `src/data/universities.js`, `scripts/check-rounds.mjs` | Bachelor, international admissions, open to 1 Mar 2027 (official calendar); new official dates link | `check-rounds` 18/18 (the "Master round never opens a Bachelor" test kept, on a fixture) | No |
| T2 Italy sent with Sciences Po | Forms read the address once and never checked the pair again | `lib/studyChoice.js` (new), `src/hooks/useFormChoice.js` (new), `src/pages/Apply.jsx`, `src/pages/Contact.jsx`, `lib/validateSubmission.js` | One rule for browser and server: a university fixes the destination; a destination, degree or "Not sure yet" that does not fit removes it, with a note. The removed university is sent apart as `viewedUniversity` ("came from the page of" in the email). Every change is written back to the address, so Back/Forward and old addresses cannot bring it back. Server drops contradictory or unknown universities | `check-forms` 8/8; browser checks T2 (France+Sciences Po→Italy, Italy+Bologna→France, →Not sure yet, Remove→Continue, Back/Forward, contradictory address, submit) | No |
| T3 Google request after Decline | Google's script was always loaded; with Consent Mode it still sent cookieless pings and its own automatic form events | `index.html`, `public/js/analytics.js`, `src/lib/consent.js`, `src/components/CookieNotice.jsx`, `src/lib/track.js`, `src/hooks/useLeadForm.js`, `src/pages/Legal.jsx` | Google's script loads only after Accept (once). Decline or withdraw: `ga-disable` set, consent denied, `_ga` cookies removed, no events. Accept counts the current page. Our own "form start" event renamed `form_begin` so it cannot mix with Google's automatic `form_start`. Privacy page updated | Browser check T3 at network level (all requests to Google domains recorded): none before an answer, none after Decline (with form use), one script load after Accept, none after withdrawing; cookies removed. `check-analytics` 9/9 | No: must be checked with the real Google script after publishing |
| T4 Sciences Po 2027/28 fees | Site used 2026/27 | `src/data/fees.js`, `src/data/universities.js`, `src/data/cities.js`, `src/data/countries.js`, `src/data/scholarships.js`, `src/data/planner.js`, `src/components/CityPicker.jsx`, `src/components/CostPlanner.jsx`, `src/pages/UniversityDetail.jsx`, `src/pages/Universities.jsx` | €15,090 Bachelor and €20,900 Master for 2027/28 (official tuition page, now titled 2027-2028, and budget page). 2026/27 (€14,900 and €20,640) shown and labelled as the earlier year. Each university has its own fees year, shown on its page, in the directory, on the city card and in the planner. One source: `src/data/fees.js` | Browser checks; `check-planner` 9/9 | No |
| T5 Sticky button lost the destination | Buttons used only the home-page choice | `src/lib/choice.js`, `src/hooks/useCtaChoice.js` (new), `src/components/BottomBar.jsx`, `src/components/Nav.jsx`, `src/components/People.jsx`, `src/pages/BlogPost.jsx`, `src/pages/Contact.jsx` | Each page's own context first (Italy, France, Sciences Po, Bologna, scholarships, Master list, visa and scholarship articles), then the home choice where it does not contradict. Sticky bar, desktop and phone menu buttons, team card, article box, contact page's link to the profile form | Browser check T5 on 7 page types, phone and desktop | No |
| T6 Same error twice | Field and form both printed one message | `src/hooks/useLeadForm.js`, `src/components/Field.jsx`, `src/pages/Contact.jsx`, `src/pages/Apply.jsx`, `src/pages/Country.jsx` | Each field has its own message once, linked with `aria-describedby`, `aria-invalid` set, focus and scroll to the first problem; the form-level box is for sending failures only; day/time hint under the picker; entries kept | Browser check T6 on all four forms (booking, profile, Italy, France) | No |
| T7 "Nothing more" | Wording | `src/data/planner.js`, `src/components/CostPlanner.jsx` | "€0" with "for the costs above"; flights, visa, deposit and spending still apply; not free; payment timing for Eiffel (monthly after arrival) and DSU (instalments); money of your own for the first months; visa proof is not the year's cost; each waived case names the fee it assumes waived | Browser checks FIX-08 and T7; `check-planner` | No |
| T8 Hero over bright photos | Shade faded to 8% under the text | `src/index.css`, `src/data/cities.js`, `src/components/CityPicker.jsx` | Shade darkest where the words are (phone: top to bottom; computer: left to right); white text keeps at least 4.5:1 even over the brightest pixel we measured in all seven photos; light text shadow; WhatsApp button on dark glass; each photo and thumbnail shows its own colours while loading instead of a navy box | Photo brightness measured on the live photos; screenshots at 320, 390, 768, 1366 and all 7 cities; no sideways scroll at 8 widths | No: to be looked at with the real photos after publishing |
| T9 PDF guides | Unchanged since before | `scripts/make-guides.mjs`, `public/guides/scholarships-italy-france-guide.pdf` | Scholarships guide: "normally" waived at public universities, payment timing, Sciences Po scholarship closes before its admission, Sciences Po in sources. The two visa guides needed no correction and are byte for byte the same. Same addresses | Rendered and checked: 2 pages, A4 | No |
| T10 Duplicate emails | No server guard | `lib/validateSubmission.js`, `api/submit.js`, `netlify/functions/submit.js`, `src/hooks/useLeadForm.js` | Each enquiry carries a random id; the server answers "ok" to a repeat without a second email; a failed send can be retried | `check-forms` | No |

## Changed files (46, including this report, CHANGELOG and README)

New: `src/data/fees.js`, `lib/studyChoice.js`, `src/hooks/useFormChoice.js`, `src/hooks/useCtaChoice.js`.
Changed: `index.html`, `public/js/analytics.js`, `public/sitemap.xml` (article date), `public/guides/scholarships-italy-france-guide.pdf`,
`api/submit.js`, `netlify/functions/submit.js`, `lib/validateSubmission.js`,
`src/components/` BottomBar, CityPicker, CookieNotice, CostPlanner, Field, Nav, People;
`src/data/` blog, cities, countries, planner, scholarships, universities, posts/fully-funded-scholarships-for-pakistani-students;
`src/hooks/useLeadForm.js`, `src/index.css`, `src/lib/` choice, consent, track;
`src/pages/` Apply, BlogPost, Contact, Country, Legal, Scholarships, Universities, UniversityDetail;
`scripts/` check-forms, check-planner, check-rounds, check-ux, make-guides; this report, CHANGELOG, README.

## Tests executed and results

| Test | Result |
| --- | --- |
| `npm run lint` (oxlint) | clean |
| prettier check | all files formatted |
| `npm run build` | passed, 38 pages |
| `check-rounds` | 18/18 |
| `check-forms` | 8/8 (phone rule, server destination rule, duplicate guard) |
| `check-planner` | 9/9 |
| `check-analytics` | 9/9 |
| `check-tutor` | passed |
| `check-images` | passed |
| `check-schema` | passed |
| `audit` (`AUDIT_OFFLINE=1`) | 20/22 routes clean: the home title is 67 characters (unchanged from live) and the other is the deliberate 404 test |
| `check-ux` (browser) | 37/37, no React or page errors |
| SEO comparison with the live build, all 38 pages | same canonical addresses, robots rules, structured data types, titles and headings; 40 sitemap addresses. Only change: the Sciences Po description now says "from €15,090" |
| Routes | all 40 sitemap addresses answer 200 locally; the 3 PDFs answer as PDFs |
| Widths | no sideways scroll at 320, 360, 375, 390, 430, 768, 1024 and 1440 on 8 changed pages |
| Secrets | no key or password in the built browser files |

Mandatory list, where each is checked: booking confirmation stable (FIX-01); all four forms reject bad
numbers (FIX-02, T6, `check-forms`); profile navigation and Back (FIX-03/04, Back test); destination and
university (T2); CTA context (T5); analytics rejection (T3); errors once and accessible (T6); scholarship
facts (T1); calculator assumptions (FIX-08, T7); no overflow (T12); routes and PDFs (T12); SEO (comparison);
build; console errors (every browser check listens for them).

## Before-and-after evidence

Sent with this report: 18 side-by-side phone and desktop pictures (live build `f3fd5cd` against this
round). Highlights from the same runs:

| Check | Live site | This round |
| --- | --- | --- |
| Sciences Po page → profile review → Italy | Sciences Po still shown and sent; address kept `university=Sciences Po` | Removed with a note; sent as "came from the page of"; address updated |
| Booking with "0300 12" | message shown twice, nothing focused | shown once under the box, box focused |
| Sticky button on /italy | `/contact` | `/contact?destination=Italy…`, Italy preselected |
| Planner, Sorbonne Master with Eiffel | "Nothing more" | "€0" with what is not included, timing and the fee it assumes waived |
| Boutmy card | "Considered automatically" | Not automatic, section named, both deadlines |

The test computer cannot load the Unsplash photos, so the hero pictures show the new colour placeholders
(after) against a navy box (before). Contrast over the real photos was measured on the live site.

## After publishing (production verification still to do)

1. Check the live bundle name changes from `index-BNqOfYCa.js`.
2. On a phone: Sciences Po page → profile review → change to Italy; the Italy page's sticky button.
3. Open the site in a private window, press Decline, use the profile form, and confirm in the browser's
   network panel that nothing goes to google-analytics.com or googletagmanager.com. Then Accept and
   check a page view arrives in Google Analytics (Realtime).
4. Look at all seven cities on a phone and a computer with the real photos.
5. In Google Analytics, Admin, Data streams, Enhanced measurement: turn off "Form interactions" (the
   site counts forms itself) and check "Page changes based on browser history events" does not double
   our own page views.
6. Run `npm run check-links` on the laptop (it needs internet).
7. Send one real test enquiry only with the owner's approval, to a mailbox the owner checks, to confirm
   email delivery. Nothing in this report confirms delivery.

## Remaining limitations

- The duplicate guard and the rate limit live in one server copy's memory; they stop accidents, not a
  determined attacker. Enquiries are only emailed: if Gmail accepts an email and it is then lost or goes
  to spam, there is no copy. A small store (a Google Sheet or a database) would fix that.
- Bologna's 2027/28 International Talents call and Politecnico di Milano's next call were not yet
  published or checked; the cards say so.
- The Sciences Po Bachelor round's opening date (mid-September 2026) is from the official page's wording,
  not an exact day. It does not change today's status.
- Photo contrast was measured from small samples of each photo, not every pixel at every size.

## Backend review (Task 10)

| Point | Finding |
| --- | --- |
| Phone validation on the server | Same rule as the forms (`lib/phone.js`); tested |
| Destination and university | Same rule as the forms (`lib/studyChoice.js`); contradictions and unknown names dropped; tested |
| Duplicate submissions | Browser: one send at a time. Server: same enquiry id answered without a second email; tested |
| Rate limit | 5 a minute per address, per server copy |
| Spam | Honeypot field, own-site origin only, JSON only, size limit, only known fields kept and capped |
| Email failure | 502 with "Please WhatsApp us instead"; the form keeps what was typed; never shows success |
| Persistence | None besides the email (see limitations) |
| Success and failure | "ok" only after Gmail accepted the email. That means handed to Gmail, not read by the team |
| Student information | Not logged (only the mail error text); not sent to analytics; not in addresses |
| Credentials | Gmail and Groq keys only in server settings; none in the built browser files |
| Needs a test mailbox | Real delivery, spam placement and reply-to can only be confirmed with an owner-approved test send |

## Future improvements needing separate approval (Task 11)

1. Eligibility checker: eight short questions, result from the university data, no marks in analytics,
   no chances or promises. About a day of work.
2. Real success stories: a data file and one card; only with each student's written consent.
3. Video testimonials: only with written consent, hosted on YouTube (unlisted) to keep the site light.
4. Domain email (for example hello@vlstudy.online): set up and tested before changing `CONTACT.email`.
5. University shortlist: the student picks up to five from the directory and sends the list with a form.
6. Application progress tracking: needs accounts and a database; a larger project.
7. Business registration details on the site: name and number from the founders.
8. More Urdu: key pages and the booking form in Urdu, written or checked by a fluent speaker.

## Suggested commit

```
git add -A
git commit -m "Final QA corrections: Boutmy and Sciences Po facts, destination rule, analytics after Accept, CTA context, errors once, calculator wording, hero contrast"
git push
```
