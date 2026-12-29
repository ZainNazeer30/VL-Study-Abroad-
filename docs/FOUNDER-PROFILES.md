# Founder profiles and photos

Added 29 December 2026.

## Pages

- `/team/kashan-nazeer` and `/team/umer-sattar` (`src/pages/TeamMember.jsx`). Each shows the founder's
  photo, title, bio, what they advise on, the guides they wrote and a booking button.
- All text comes from `FOUNDERS` in `src/data/about.js`. Nothing on these pages is written anywhere
  else. Change a bio, title or LinkedIn link there, and set `updated` to the day you change it.
- `knowsAbout` lists what each founder advises on. It repeats what their bio says: change both together.
  Only list things they really do.
- Linked from the About page, the founders section at the end of most pages, every guide's author box
  and the sitemap.

## Search data

- Each founder has one identity: `https://www.vlstudy.online/team/<slug>#person`, built in
  `src/lib/people.js`. The profile page (ProfilePage), the About page, every guide's author and the
  organisation's `founder` (also in `index.html`) all use it, so Google sees one person, not several.
- Only facts the site already shows: name, title, bio line, photo, LinkedIn, what they advise on. Do
  not add schools, awards, numbers of students or anything not shown on the page.

## Kashan's photo

- Supplied on 29 December 2026. Its content credentials say it was made with generative AI (ChatGPT's
  image tool, then Google's AI, which added its SynthID watermark).
- The web copies (`public/img/kashan-nazeer-vl-study-abroad-*.jpg` and `.webp`, 400 to 1200 wide, 4:5)
  carry the IPTC label "Created using Generative AI" (DigitalSourceType `trainedAlgorithmicMedia`),
  the credit "VL Study Abroad Consultants", a caption and the person's name. Location data and the
  original camera data are not included.
- Google asks publishers to keep this label in AI-made images, and Google Images may show it. Do not
  strip it when making new sizes.
- No copyright notice is written into the files: AI-made pictures may not be protected by copyright, and
  the tools' terms decide who may use them.
- The file names changed from `founder-kashan-*` so browsers and Vercel show the new photo at once
  (photos are cached for 30 days).
- Before publishing: Kashan agrees to this picture, and it still looks like him on a video call.
