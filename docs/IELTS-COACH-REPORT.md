# VL Study Abroad: AI speaking coach and homepage hero (fourth round), report

Date: 23 December 2026. Branch: `ux-trust-p0-p2`. Nothing in this report is live yet. This round sits on
top of the third round, which is also not committed yet. No paid service was added.

## 12. Deployment status

| Item | Value |
| --- | --- |
| Live version | `f3fd5cd` (second QA round, bundle `index-BNqOfYCa.js`), confirmed earlier |
| Third round | On the laptop, not committed (see `docs/QA-3-REPORT.md`) |
| This round | On the laptop, not committed. Files are listed in section 3 |
| New main bundle | `index-BLTyH-YV.js` (local production build) |
| Deployment | Not deployed. Needs: commit, push, merge into `master` with the owner's approval, then the checks in "After publishing" at the end |

## 1. What was there before

- **Speaking tab:** recorded one answer to a fixed question and gave a band estimate. There was no
  conversation, the AI never spoke, and the limit was 6 answers a day, so a short practice used it up.
- **AI teacher:** a text chat, 15 questions a day. It did not speak, did not correct by default and did
  not adapt to the student's level.
- **Writing, reading, listening and words** worked well and are kept as they were.
- **Missing:** two-way voice, levels, correction styles, Urdu or Roman Urdu explanations inside
  corrections, Part 2 preparation time, a mock test, a session report and progress tracking.
- **Home page:** the hero showed the two counsellors' photos, names, titles and "Meet the counsellors".
  The IELTS box was a small list of links.

## 2. What changed

**Home page**

- The hero no longer shows people. Heading: "Your journey to studying in Italy or France starts here".
  Text, "Book a free consultation", "Chat on WhatsApp", then "Free 30-minute consultation", "Available
  across Pakistan" and "English and Urdu support". City picker, photos, fees, dates and branding stay.
- Kashan and Umer still appear lower on the home page and on About.
- The IELTS box became a promotion: "Want to improve your English before studying abroad?", six features
  (each one built and tested), "Start free AI speaking practice" and a note that the coach is an AI.
  The consultation stays the main button in the hero and in the bottom bar.

**IELTS page (`/ielts-practice`)**

- New hero "Practise English with your AI speaking coach" with "Start talking for free" and "Take an
  IELTS mock test".
- Settings: your English (five levels), target band 4.5 to 8+, explanations (English only, Urdu, Roman
  Urdu), corrections (gentle, balanced, detailed). Saved in the browser. An old band choice carries over.
- Ten activity cards: Talk with AI, IELTS Speaking, Mock speaking test, Grammar coach, Vocabulary,
  Listening, Reading, Writing, AI teacher, My progress. Old links such as `#words` and `#speaking` work.

**The voice coach**

- Start → the browser asks for the microphone → the coach greets the student out loud → the student taps
  and speaks → the answer is turned into text → the coach replies out loud and in writing, with a
  correction if there is one and the next question → and so on → "End and review" gives a report.
- Controls: a large microphone button, moving bars, "Recording 0:12", the coach's face (an original
  drawing labelled AI), the conversation, Cancel recording, Replay, Mute, Switch to keyboard, Hands-free,
  Pause and Resume, Restart, End and review.
- Status texts exactly as asked: "Tap to start speaking", "I’m listening…", "Let me think…", "AI is
  speaking", "Conversation paused", "Here’s what you improved today".
- Push-to-talk by default. Hands-free waits about 1.8 seconds of silence, so normal pauses do not cut the
  student off. The student can interrupt the coach. Nothing is recorded while the coach speaks.
- Each correction shows what the student said, the better sentence, why, an Urdu or Roman Urdu
  explanation if chosen, a more natural way and "Try saying the better sentence out loud". The coach is
  told never to mock, never to judge the level from accent, and to keep a correction short and kind.
- It remembers the student's name and facts for the session and does not repeat questions.
- Modes: Talk with AI, IELTS Part 1 (one question at a time, with follow-ups), Part 3 (discussion),
  Grammar coach, Vocabulary coach, AI teacher (typing first, voice possible).

**IELTS practice**

- Part 2: six original cue cards, a one-minute preparation timer, notes that stay on the page, up to two
  minutes of speaking, AI feedback, the follow-up question and "Discuss this topic (Part 3)".
- Mock speaking test (short, about 7 minutes, or full): an AI examiner, Part 1, a cue card with a minute
  to prepare, the long turn, a follow-up and Part 3. No corrections during the test, feedback at the end,
  "Leave the test" at any time, and the label "Independent practice simulation. Not an official IELTS
  test; the examiner is an AI."

**Report and progress**

- Report: speaking time, questions answered, words learned, corrections, strongest area, area to
  improve, recommended next lesson, tips and the day's words.
- Band estimates appear only after at least 5 answers and 120 words (6 answers in a mock test), with the
  label "AI-generated practice estimate. Your official IELTS result may differ." Pronunciation always
  says "Not assessed", because the AI only reads a transcript.
- My progress: sessions, minutes, this week compared with last week, the most common kinds of mistake,
  new words, a goal, and "Delete my progress". Stored only in the browser, never the conversation.

**Limits**

- 40 coach turns a day per student (one answer and one reply is one turn; the end report is one more),
  instead of 6 spoken answers and 15 questions. The number left is shown under the coach.
- Server limits per address: 12 a minute and 150 a day (shared phone networks in Pakistan put many
  students behind one address, so this is kept generous).
- When Groq's free speech allowance runs out, the coach says so and switches to typing.

## 3. Files

New:

- `src/components/ielts/Coach.jsx` (the conversation), `CoachAvatar.jsx`, `CueCard.jsx`,
  `MockTest.jsx`, `Progress.jsx`
- `src/hooks/useVoice.js` (microphone and voice), `src/lib/progress.js`, `src/data/coach.js`
- `lib/coach.js` (server side of the coach), `lib/groq.js` (shared Groq calls)
- `scripts/check-coach.mjs`, `scripts/check-voice.mjs`, this report

Changed:

- `src/pages/Home.jsx`, `src/pages/Ielts.jsx`, `src/pages/Legal.jsx`, `src/index.css`,
  `src/data/ielts.js`, `src/components/ielts/Marks.jsx`
- `lib/tutor.js`, `scripts/check-tutor.mjs`, `scripts/check-ux.mjs`, `package.json`
- `README.md`, `CHANGELOG.md`, `.env.example`

Removed: `src/components/ielts/Speaking.jsx`, `src/components/ielts/Teacher.jsx` (replaced by the coach).

No new packages.

## 4. AI providers

| Part | Provider | Notes |
| --- | --- | --- |
| Speech to text | Groq Whisper (`whisper-large-v3-turbo`, then `whisper-large-v3`) | Same key as before (`GROQ_API_KEY` in Vercel) |
| Coach replies | Groq: `openai/gpt-oss-20b`, then `gpt-oss-120b`, then `qwen/qwen3.8-27b` | The first that has room answers |
| Reports and marking | Groq: `gpt-oss-120b` first | Same as the writing teacher |
| The coach's voice | The student's own browser (`speechSynthesis`) | Free. A voice on the device is chosen first |

The key stays on the server. A search of the built site finds no key and no Groq address.

## 5. Operational costs

**Today: nothing.** Everything runs on Groq's free plan, the same key as the current teacher. The voice
is the browser's own, so there is no text-to-speech bill.

**Free plan capacity.** Groq's rate-limits page (checked 22 December 2026) shows, for each model: chat
models 10 requests a minute, 100 a day, 8,000 tokens a minute; Whisper models 10 a minute, 100 a day,
7,200 audio seconds a day. Earlier copies of the page showed higher numbers (1,000 and 2,000 a day). The
real limits for your account are at console.groq.com/settings/limits. With today's numbers the whole
site has roughly:

- 200 spoken turns a day (two Whisper models), about 20 ten-turn voice conversations
- 300 coach replies a day (three chat models), shared with essays, cue cards and reports
- about 15 replies a minute, so 5 to 10 students talking at the same moment

When the free allowance runs out the site does not break: students see a clear message, voice switches
to typing, and reading, listening and word cards still work.

**If you ever move to Groq's paid plan** (only with your approval), one coach turn is about 1,200 tokens
in and 350 out (measured from the real request), plus a few seconds of audio billed at a 10-second
minimum. Prices: Whisper Turbo $0.04 an hour of audio; `gpt-oss-20b` $0.075 in and $0.30 out per
million tokens, or $0.17 and $0.36 after a rise reported on 1 December 2026.

| Item | Cost |
| --- | --- |
| One turn on `gpt-oss-20b` (higher price) | about $0.00044 |
| One ten-turn conversation with its report | about $0.006 |
| 1,000 such conversations a month | about $6 |

If `gpt-oss-20b` and `gpt-oss-120b` are both busy, the fallback `qwen/qwen3.8-27b` costs about five
times more per turn ($0.80 and $4.00 per million tokens), still about 3 US cents per conversation.

## 6. Voice demo

The voice cannot run here: this workspace has no Groq key and must not have one. Every step was run in a
real Chromium with a fake microphone (a test tone the script switches on and off, so the real recorder and
level meter work), a fake voice and a fake server, and the screenshots below come from that run.

To try the real thing after publishing (two minutes, on a phone and a laptop):

1. Open www.vlstudy.online/ielts-practice#talk and press **Start conversation**. Allow the microphone.
2. You should hear "Hello! I'm your VL English Coach, an AI…". The status says "AI is speaking", then
   "Tap to start speaking".
3. Tap, say "My name is Zain and I am live in Lahore", tap again. "Let me think…", then a spoken reply
   with your name, a correction (am live → live) and a new question.
4. Answer two more times, tap the coach while it speaks to interrupt it, then **End and review**.
5. Open **Mock speaking test**, start a short test and answer the first question.

## 7. Screenshots

Sent with this report (folder `round4-shots`, computer 1440 wide and phone 390 wide):

- `home-hero-*-before/after`: the hero with and without the counsellors
- `home-english-*-before/after`: the old IELTS box and the new promotion
- `ielts-page-*-before/after`: the old tabs and the new dashboard
- `coach-conversation-*`: listening, with a correction in the conversation
- `coach-report-*`: the end-of-session report with the practice estimate
- `coach-microphone-blocked-*`: microphone refused, typing offered
- `mock-test-*`, `cue-card-*`

Photos are missing in these pictures because this workspace cannot reach the photo service. That is the
same in "before" and "after".

## 8. Test results

| Check | Result |
| --- | --- |
| `npm run check-voice` (new, browser) | 26 of 26 passed |
| `npm run check-coach` (new, server) | 15 of 15 passed |
| `npm run check-ux` (earlier rounds, hero test rewritten) | 37 of 37 passed |
| `check-tutor`, `check-rounds` 18, `check-forms` 8, `check-planner` 9, `check-analytics` 9 | All passed |
| `check-images`, `check-schema` | Passed |
| `audit` (`AUDIT_OFFLINE=1`) | 20 of 22 clean, the same two as before: the home title is 67 characters, and the deliberate 404 test |
| Lint, Prettier | Clean |
| Search results (38 pages against round 3) | Only 3 intended changes: the home h1, the IELTS h1 and the IELTS description |

The voice checks cover each case in the brief:

- Microphone: allowed, refused, not supported, no sound (nothing sent), noise, and a student who starts
  talking at once.
- Turns: interrupting the coach, a slow answer, a timeout with "Try again", the daily limit (in the
  browser and from the server) and the speech allowance running out.
- Conversation: several turns with memory, hands-free, keyboard and back to voice, Urdu explanations,
  beginner speed, mute, replay, pause and resume, end and review, restart.
- Mock test (three parts, no corrections), "Hear the question again" never recording the examiner, cue
  card to Part 3, AI teacher and grammar modes.
- Clean-up when the tab is hidden, another activity opens or another page opens.
- Settings saved, old links, reduced motion, analytics, the home page loading no voice code, and no
  sideways scroll at 320, 360, 375, 390, 414, 430 and 768 with a 16px text box so phones do not zoom.

Booking, profile review, phone checks, filters, the calculator, reading and listening, search data,
consent and the earlier fixes are covered by the earlier checks, all passing.

## 9. Privacy verification

| Rule | How it was checked |
| --- | --- |
| No microphone without the student's tap and permission | Browser test: no microphone request on page load or on the home page; one after Start |
| Visible recording sign | Browser test: "Recording 0:01" shown only while recording |
| No background recording | Browser tests: the microphone closes on pause, end, keyboard, hidden tab, another activity and another page |
| The AI's own voice is never recorded | Browser tests count recordings started while the voice plays: none |
| No key in the browser | Built files searched: no key, no Groq address |
| No transcripts in analytics | Browser test with analytics accepted: only "start_talk" and "end_talk"; none of the words said |
| No conversations kept | Nothing stored on the server. Browser test: saved progress holds no sentence from the conversation |
| Logs | Server logs keep only Groq's error code. New test: a student's name in Groq's error text is not logged |
| Privacy policy | Updated: what goes to Groq, the 30-day note, the browser voice, progress and deletion, analytics, under 18s |
| Younger students | The coach is told to keep everything suitable for school, avoid personal details, and point to 1122 if a student says they are in danger. The privacy policy asks under 18s to use it with a parent's or teacher's knowledge |

## 10. Limitations

- **Real voice not yet tested** with Groq and real phones. That can only happen after publishing (see the
  checklist below).
- **The free Groq allowance is small** (about 200 spoken turns a day for the whole site, if today's page
  is right). On a busy day students will be moved to typing or asked to come back tomorrow.
- **The coach's voice depends on the phone.** Most Android phones and iPhones have English voices. On a
  phone with none, Chrome may use Google's online voice (the policy says so); if there is no voice at
  all, the coach shows its words and the student reads them.
- **No live words while speaking.** The words appear after the student taps "Done", because live
  subtitles in Chrome send the audio to Google.
- **Band estimates are rough.** They come from a transcript, so pronunciation is never judged, and the
  page says so.
- **Daily counts are kept in the browser.** A student could reset them by clearing browser data. The
  server limits still apply.
- **English only** for the coach's speech. Explanations can be in Urdu or Roman Urdu as text.

## 11. Build status

`npm run build`: passed. 38 pages prerendered (37 pages and the 404 page). Main bundle
`index-BLTyH-YV.js`. The home page loads the same amount of JavaScript as round 3 (about 112 KB
compressed); the coach (about 13 KB compressed in four files) loads only when the IELTS page opens it.

## After publishing

1. Open the IELTS page on a phone and a laptop and follow the demo in section 6.
2. Check the home hero with the real photos at phone and computer size.
3. Look at the Groq usage page after a few days, to see how close the site comes to the free limits.

Suggested commit message (rounds three and four together):

```
QA round 3 fixes and the AI speaking coach (round 4)
```
