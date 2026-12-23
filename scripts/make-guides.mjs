// Makes the PDF guides in public/guides. Edit the text below, then run `npm run guides`.
// To rebuild only some, name them: `npm run guides -- scholarships-italy-france-guide.pdf`. The others
// are left byte for byte as they are.
// Each guide must stay on two pages: the site says "2 pages" next to the download.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const CHECKED = 'December 2026'
const file = (p) => fileURLToPath(new URL(p, import.meta.url))
const font = (name) =>
  `data:font/woff2;base64,${readFileSync(file(`../src/assets/fonts/${name}.woff2`)).toString('base64')}`
const logo = `data:image/svg+xml;base64,${readFileSync(file('../src/assets/logo-light.svg')).toString('base64')}`

const GUIDES = [
  {
    out: 'italy-student-visa-guide.pdf',
    title: 'Italy student visa from Pakistan',
    intro: 'The steps, the money and the document list from the Italian Embassy in Islamabad.',
    figures: [
      ['€10,179.85', 'for the year, in your own bank account'],
      ['B2', 'language certificate, such as IELTS or TOEFL'],
      ['31 Oct 2027', 'last date to file for the 2027/28 year'],
      ['8 days', 'to apply for your permit after you arrive'],
    ],
    note: 'New in June 2026: the embassy checklist asks for a B2 certificate that covers all four skills. A Medium of Instruction letter is not on the list, even if your university accepted one for admission.',
    steps: [
      [
        'Pre-enrol on Universitaly',
        'The government portal. It is separate from your university application.',
      ],
      [
        'Attest your documents',
        'IBCC or HEC first, then the MOFA apostille. The embassy accepts only apostilled documents.',
      ],
      ['Translate them into Italian', 'After the apostille, so the stamps are translated too.'],
      [
        'Get a CIMEA statement or a Declaration of Value',
        'The embassy accepts either. Ask your university which it wants.',
      ],
      [
        'Build a steady bank history',
        'Regular money counts for more than one large deposit. Start this first.',
      ],
      ['Book the appointment', 'Slots run out before a September intake.'],
      ['After you land', 'Residence permit within 8 working days, and your tax code (codice fiscale).'],
    ],
    checklist: [
      'National visa (type D) application form',
      'One recent photograph in ICAO format',
      'Passport, valid 3 months beyond the visa, with copies',
      'CNIC copy and proof of where you live',
      'NADRA Family Registration Certificate, apostilled, under 6 months old',
      'Proof of €10,179.85 in your own account',
      'Affidavit if a parent supports you: amount, source, duration. Apostilled and in Italian',
      'Six months of stamped bank statements for a working sponsor',
      'Flight reservation',
      'Place to stay: booking, host declaration or university letter',
      'Health insurance of at least €30,000',
      'Universitaly pre-enrolment, validated and signed',
      'University admission letter',
      'Motivation letter to the visa officer',
      'CIMEA statement or Declaration of Value',
      'Academic documents, apostilled and in Italian',
      'B2 language certificate',
    ],
    bullets: [
      'Why files get refused',
      [
        'Money that appeared shortly before the appointment, or has no clear source.',
        'A family income that could not have produced the balance shown.',
        'A missing recognition document, or documents without the apostille.',
        'A study gap with no explanation. A gap is normal. Silence about it is not.',
        'Forged papers. The embassy warned in September 2026 that these can count against later applications too.',
      ],
    ],
    source: 'ambislamabad.esteri.it, study visa checklist ME10, June 2026',
  },
  {
    out: 'france-student-visa-guide.pdf',
    title: 'France student visa from Pakistan',
    intro: 'Campus France, the interview and the visa file, in the order you meet them.',
    figures: [
      ['€877.50', 'to show for each month of study'],
      ['PKR 30,000', 'about, for the Campus France fee'],
      ['4 to 5 months', 'needed before your intake'],
      ['964 hours', 'of work allowed each year'],
    ],
    note: 'Campus France (Études en France) is compulsory for students living in Pakistan. The visa section will not process an application without it.',
    steps: [
      [
        'Open your Études en France account',
        'The round for a September intake usually opens the October before.',
      ],
      ['Build your file and choose courses', 'Up to seven institutions on the portal.'],
      [
        'Pay the Campus France fee',
        'It is not refunded and is separate from the visa fee. Scholarship holders may be exempt.',
      ],
      [
        'Academic interview',
        'At Alliance Française in Islamabad, Lahore or Karachi, booked through the portal.',
      ],
      ['Accept your admission', 'The dates on your attestation decide the dates on your visa.'],
      ['Apply for the VLS-TS visa', 'With the Campus France approval attached.'],
      ['After you land', 'Validate the visa online within the first three months, or it stops being valid.'],
    ],
    checklist: [
      'Long-stay visa application form',
      'Passport, valid for the stay',
      'Passport photographs to the required size',
      'Campus France approval',
      'Admission letter or attestation',
      'Proof of funds, €877.50 a month',
      'Sponsor documents where used',
      'Proof of accommodation',
      'Health insurance',
      'Attested academic documents',
      'Language certificate: DELF or TCF for French, IELTS for English',
      'Statement of purpose',
    ],
    bullets: [
      'Where applications usually stall',
      [
        'Starting in June for a September intake.',
        'A lump sum deposited shortly before applying. The pattern matters more than the total.',
        'A statement of purpose that does not match the course.',
        'A vague interview. Be ready to say why this course, this school and this country.',
        '€877.50 is the minimum, not a budget. Paris costs far more.',
      ],
    ],
    source: 'pakistan.campusfrance.org',
    checked: 'September 2026, proof of funds December 2026',
  },
  {
    out: 'scholarships-italy-france-guide.pdf',
    title: 'Scholarships in Italy and France',
    intro: 'What a student from Pakistan can really apply for, what it pays and when.',
    figures: [
      ['€7,171', 'where a full DSU grant started in 2026/27'],
      ['€1,200', 'a month from Eiffel for a Master'],
      ['June to Sept', 'when the DSU calls run'],
      ['6 Jan 2027', 'Eiffel deadline for universities'],
    ],
    note: 'Pakistan was not on the country list for the Italian Government (MAECI) scholarship or Invest Your Talent in Italy for 2026/27. Many websites still advertise both. Check the new list before you pay anyone.',
    steps: [
      [
        'Shortlist by funding, not only by ranking',
        'A funded place at a good public university beats an unfunded one at a famous one.',
      ],
      [
        'Write down three dates for each university',
        'Admission, scholarship and nomination. They are rarely the same: the Sciences Po scholarship closes before its admission.',
      ],
      [
        'Prepare the family income papers',
        'MOFA apostille and translation take weeks and cause most missed deadlines.',
      ],
      [
        'Ask about Eiffel in your first email',
        'The university nominates you, and its own deadline is months before the national one.',
      ],
      [
        'Apply for the smaller awards too',
        'Two modest awards can add up to more than one big one you did not win.',
      ],
    ],
    checklistTitle: 'DSU in 2026/27, by region',
    checklist: [
      'Rome (DiSCo): income limit €28,339.88',
      'Bologna (ER.GO): income limit €25,000, top package €8,246',
      'Padua (ESU): income limit €26,306.25, top package €8,246',
      'Politecnico di Milano: top package €8,248',
      'Turin (EDISU): top package €8,096.78',
      'Public universities normally waive tuition for winners',
    ],
    plain: true,
    bullets: [
      'Good to know',
      [
        'DSU is based on family income and property, not on marks. You still have to earn credits to keep it.',
        'The region awards it, not the university, so each one has its own form and date.',
        'The top package counts services such as a room and meals, so the cash part is lower.',
        'Eiffel does not pay tuition. Ask the university what it charges an Eiffel student.',
        'Scholarship money comes after you start, often in instalments. Keep your own money for the first months.',
        'No real scholarship asks you to pay a fee to be considered.',
      ],
    ],
    source:
      'the 2026/27 calls of DiSCo, ER.GO, EDISU, Padua and Politecnico di Milano, campusfrance.org and sciencespo.fr',
  },
]

const css = `
@font-face{font-family:S;font-weight:100 800;src:url(${font('anek-latin-wght')})}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font:10.5pt/1.45 S,sans-serif;color:#2b3550;-webkit-print-color-adjust:exact}
.page{position:relative;width:210mm;height:297mm;padding:0 18mm 20mm;overflow:hidden;break-after:page}
header{margin:0 -18mm;padding:13mm 18mm 11mm;background:#0f1b3d;color:#c3cce4}
header .brand{display:flex;align-items:center;gap:3mm;margin-bottom:9mm;color:#fff;font-weight:650}
header img{height:8mm;width:auto;display:block}
h1{color:#fff;font:800 34pt/.95 S,sans-serif;letter-spacing:-.04em}
header p{margin-top:2.5mm;font-size:12pt}
h2{margin:8mm 0 3mm;color:#0f1b3d;font:750 20pt/1 S,sans-serif;letter-spacing:-.03em}
.figs{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;padding:7mm 0 6mm}
.figs b{display:block;color:#0f1b3d;font:800 19pt/1 S,sans-serif;letter-spacing:-.03em;white-space:nowrap}
.figs span{display:block;margin-top:1mm;font-size:9.5pt;line-height:1.3;color:#565d6d}
.note{padding:3.5mm 4.5mm;border-radius:4mm;background:#ffc532;color:#0f1b3d}
ol,ul{list-style:none}
ol li{display:grid;grid-template-columns:9mm 1fr;padding:2.1mm 0;border-top:.25mm solid #dfe2e8}
ol i{color:#2a4be0;font:800 14pt/1.1 S,sans-serif}
b{color:#0f1b3d;font-weight:650}
.check{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm}
.check li{position:relative;padding:1.9mm 0 1.9mm 7mm;border-top:.25mm solid #dfe2e8;line-height:1.35}
.check li:before{content:'';position:absolute;left:0;top:2.5mm;width:3.4mm;height:3.4mm;border:.35mm solid #0f1b3d;border-radius:.6mm}
.check.plain li{padding-left:0}.check.plain li:before{display:none}
.dots li{position:relative;padding:1.3mm 0 1.3mm 5mm}
.dots li:before{content:'';position:absolute;left:0;top:3.1mm;width:1.6mm;height:1.6mm;border-radius:50%;background:#ffc532}
.cta{border-radius:6mm;margin-top:9mm;padding:6mm 7mm;background:#0f1b3d;color:#c3cce4}
.cta b{display:block;margin-bottom:1mm;color:#fff;font:750 17pt/1.05 S,sans-serif;letter-spacing:-.02em}
.cta a{color:#fff;font-weight:600;text-decoration:none}
footer{position:absolute;left:18mm;right:18mm;bottom:9mm;display:flex;justify-content:space-between;padding-top:2.5mm;border-top:.25mm solid #dfe2e8;color:#646b7a;font-size:8.5pt}
.top{padding-top:12mm}
.src{margin-top:5mm;color:#646b7a;font-size:9pt}`

const html = (g) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${g.title}</title>
<style>${css}</style></head><body>
<div class="page"><header><div class="brand"><img src="${logo}" alt="">VL Study Abroad Consultants</div>
<h1>${g.title}</h1><p>${g.intro}</p></header>
<div class="figs">${g.figures.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
<p class="note">${g.note}</p>
<h2>In this order</h2><ol>${g.steps.map(([a, b], i) => `<li><i>${i + 1}</i><div><b>${a}</b><br>${b}</div></li>`).join('')}</ol>
<footer><span>www.vlstudy.online</span><span>Checked ${g.checked || CHECKED}. Page 1 of 2</span></footer></div>
<div class="page top"><h2>${g.checklistTitle || 'Document checklist'}</h2>
<ul class="check${g.plain ? ' plain' : ''}">${g.checklist.map((x) => `<li>${x}</li>`).join('')}</ul>
<h2>${g.bullets[0]}</h2><ul class="dots">${g.bullets[1].map((x) => `<li>${x}</li>`).join('')}</ul>
<div class="cta"><b>Want us to check your file before you book?</b>The first consultation is free, wherever you are in Pakistan. WhatsApp <a href="https://wa.me/923215208625">+92 321 5208625</a> or visit <a href="https://www.vlstudy.online/contact">www.vlstudy.online</a></div>
<p class="src">Source: ${g.source}. Rules and amounts change, so confirm them on the official page before you rely on them.</p>
<footer><span>www.vlstudy.online</span><span>Checked ${g.checked || CHECKED}. Page 2 of 2</span></footer></div>
</body></html>`

const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined })
const page = await browser.newPage()
const only = process.argv.slice(2)
for (const g of GUIDES.filter((x) => !only.length || only.includes(x.out))) {
  await page.setContent(html(g), { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll('.page')].some((p) => {
      const last = [...p.children].filter((c) => c.tagName !== 'FOOTER').at(-1)
      return last.getBoundingClientRect().bottom > p.querySelector('footer').getBoundingClientRect().top
    }),
  )
  if (cut) throw new Error(`${g.out}: the text no longer fits on two pages`)
  await page.pdf({ path: file(`../public/guides/${g.out}`), preferCSSPageSize: true, printBackground: true })
  console.log(`  wrote public/guides/${g.out}`)
}
await browser.close()
