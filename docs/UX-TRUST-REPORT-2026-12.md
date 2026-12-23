# UX, trust and conversion work: report

Brief: "VL Study Abroad | UX, trust and conversion implementation brief", desktop audit of 23 December 2026.
Done on 23 December 2026 with the clock fixed to that day for tests.

## 1. Project and starting point

- Repository: github.com/ZainNazeer30/VL-Study-Abroad- (VL Study Abroad Consultants, `vlstudy.online`).
- Started from `master` at commit `965cd2c` ("IELTS practice page"), working tree clean.
- All work is on a new local branch, `ux-trust-p0-p2`. Nothing was committed, pushed or deployed.
- Kept as they were: brand, logo, navy and gold, URLs, SEO metadata and structured data, the IELTS
  page and AI teacher, the consent rules (analytics stays off until "Accept"), form delivery through
  `/api/submit`, the honeypot, server validation, the Urdu line and all guides.
- Both P0 defects were reproduced on the unchanged build before any edit (screenshots "before").

## 2. Checklist

| Item | Status | Main files | Evidence |
| --- | --- | --- | --- |
| P0-01 Deadlines match degree and programme | Done | `src/lib/rounds.js` (new), `src/data/universities.js`, `CityPicker`, `ApplicationCalendar`, `Universities`, `Level`, `UniversityDetail`, `RoundStatus` (new) | `npm run check-rounds`: 17 checks, including the Sciences Po Bachelor mismatch, the Milan Design and Engineering rounds, the Côte d'Azur MSc date, boundaries, overlaps, other intakes, unknown dates, and calendar = directory for every country and degree. Browser checks: France + Bachelor + open gives 0 results, France + Master shows Sciences Po with "Two-year Master, most programmes". |
| P0-02 Calculator follows the selection | Done | `CostPlanner`, `src/data/planner.js`, `src/lib/choice.js` (new), `ChoiceProvider` (new) | Browser: Paris gives Sciences Po and asks for the degree, Bachelor gives "No tuition figure", no Bologna total; Lyon then Italy clears Lyon with a message and resets Eiffel; back button keeps the choice. All 11 universities are in the planner; a missing fee is never 0. |
| P0-03 Honest profile form | Done | `Apply`, `site.js`, `Breadcrumbs`, `Scholarships`, `Level`, `Universities`, `UniversityDetail`, `Contact` | Browser: heading, supporting copy and "Request my free profile review"; no link to `/apply` on 11 pages says application, submit or shortlist-first; a failed send keeps the answers and shows no success; a double click sends once. |
| P1-01 Human proof in the first screen | Done | `Home`, `CityPicker`, `index.css` | Heading, introduction, "Book a free 30-minute call", "Ask on WhatsApp", the three reassurance points, Kashan and Umer with their own photos and roles, "Meet the counsellors". Both actions work without the city picker. |
| P1-02 Consent and floating controls | Done | `CookieNotice`, `Layout`, `BottomBar`, `index.css` | The bar keeps its own space: no city button under it at 1440, it sits above the phone call bar, keyboard reaches it right after "Skip to content". Floating WhatsApp hides while it is open and on `/contact` and `/apply`; the phone call bar is hidden on the two forms. Accept, decline and undecided checked. |
| P1-03 Tuition filter and empty results | Done | `Universities` | Strict tuition limits (any, €1,500, €3,000, €4,000), whole range must fit, separate "Also show universities without a fixed fee", the brief's empty-state words, "Show all dates" keeps the other filters, separate "Reset all filters", count announced. Long text under the table folded into four short sections. |
| P1-04 Context in every call and WhatsApp link | Done | `choice.js`, `whatsapp.js`, `People`, `BottomBar`, `Country`, `UniversityDetail`, `BlogPost`, `ReadyList`, `Level` | Links carry destination, degree, university and intake; forms read them back and the student can remove them. Drafts name the page, guide or choice, never ask for marks first, and nothing is sent automatically. Number used: +92 321 5208625 from `site.js`. |
| P1-05 Booking and form friction | Done | `Contact`, `Apply`, `useLeadForm`, `Field`, `lib/validateSubmission.js` | Month and year above the days, "Pakistan time (PKT)", radio groups with arrow keys, "How should we call you?", a summary before sending, "Request this call time" and "This time is not reserved yet". Profile form: destination, degree, name and WhatsApp first; step 2 skippable; errors linked to fields. |
| P2-01 Students and parents | Done, needs owner check | `DecisionGuide` (new) | Ten questions near the planner, each with an official or own-guide link. See section 5 for the lines Kashan and Umer must confirm. |
| P2-02 Verifiable evidence | Partly: needs owner | none changed | Nothing new was claimed. "20+ students placed" was not moved to the hero. The three named stories were left as they are, pending your answer. |
| P2-03 Pacing and accessibility | Done for what can be tested here | `App`, `Nav`, `Home`, `index.css` | A loading line instead of a blank 70vh area, next pages preloaded when idle, Escape closes the phone menu and returns focus, reduced motion stops the city animation, no sideways scrolling at 320, 390, 768, 1024 and 1440 on six pages, IELTS moved to a smaller section after the call section with all six links kept. |

## 3. Tests and results

| Command | Result |
| --- | --- |
| `npm run lint` (oxlint) | No warnings |
| `npx prettier --check .` | Only 4 old Markdown notes, flagged before this work too |
| `npm run build` | Prerendered 38 pages |
| `npm run check-rounds` | All 17 passed |
| `npm run check-ux` (with `npm run preview`) | All 17 passed, no page errors |
| `npm run check-tutor` | All passed |
| `npm run check-schema` | All passed |
| `npm run check-images` | Passed |
| `npm run audit` | Same notes as before: decorative logo and city-thumbnail images have empty alt on purpose |
| Earlier whole-site test | 37 pages, no broken links, no page errors |

Not possible here, so not claimed: a screen reader test, real phones (keyboard, landscape, safe areas),
speed measurements (photos come from Unsplash, which this environment cannot reach), and a real form
delivery. There is no type checker in the project.

## 4. Admissions records waiting for verification

Dates were checked on 21 December 2026 and not checked again for this work. No date or fee was changed.

- Sciences Po Bachelor: no date in our data, so it shows "Dates pending confirmation".
- Politecnico di Torino and Politecnico di Milano Bachelor: no dates; Milan Bachelor has no fee figure.
- Sapienza: 2027/28 dates not published.
- Bologna, Paris-Saclay, Côte d'Azur: dates set by each course, shown as "Check individual course".
- Milan Master fee "about €3,900" is the 2024/25 top band; Torino has no single fee; Sciences Po fees follow family income.
- Paris-Saclay rent is counted like Paris (an estimate, the safer one).

## 5. Things only you, Kashan or Umer can confirm

1. Kashan's and Umer's roles as shown (from `about.js`).
2. "No obligation after the first call", "Online across Pakistan", "Urdu available" (already on the site).
3. In "Deciding together": fees are agreed in writing before paid work (already in the Contact FAQ), and
   "ask us what help we give after you arrive".
4. Whether you offer voice and video calls as well as WhatsApp (now a choice on both forms).
5. The "within 24 hours" reply promise in the Contact FAQ (removed from the profile form).
6. "20+ students placed": period, what counts, and proof.
7. Whether Ayesha K., Hamza R. and Sana M. are real students who agreed to be quoted.
8. That +92 321 5208625 is the business WhatsApp number. A separate phone link was not added.

## 6. Open dependencies

- Duplicate protection is in the browser only. Stopping a repeated request on the server needs storage.
- The booking does not reserve a slot; the team confirms by hand, and the page now says so.
- The measurement events in the brief were not added: no new tracking without your approval.
- The netlify function shares `lib/validateSubmission.js`, so it accepts the two new fields too.

## 7. Release recommendation and rollback

Ready for a preview, not yet for the live site. Push the branch, open the Vercel preview, check it on a
real phone, and confirm section 5. Then merge into `master`. To undo after release, revert the merge
commit, or use Vercel's instant rollback to the previous deployment.
