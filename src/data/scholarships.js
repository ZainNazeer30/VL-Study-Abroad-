import { BOUTMY, sciencesPoFees } from './fees.js'

export const SCHOLARSHIPS_REVIEWED = '22 August 2026'
// DSU, Eiffel, Invest Your Talent, MAECI, French fees and housing aid, Émile Boutmy, Bologna,
// Politecnico di Milano and Paris-Saclay.
export const SCHOLARSHIPS_UPDATED = '23 December 2026'

export const SCHOLARSHIPS = [
  // ----------------------------------------------------------------------- ITALY, fully funded
  {
    flag: '🇮🇹',
    country: 'Italy',
    name: 'DSU regional scholarship',
    level: 'Bachelor, Master and PhD',
    deadline: 'Usually Jun to Sep, by region',
    fullyFunded: true,
    benefit:
      'A yearly grant and a full tuition exemption, with housing and meals in many regions. In 2026/27 a full grant for a student living away from home started at €7,171, and the top packages reached about €8,250 with services included.',
    eligibility:
      'Based on your family income and assets, worked out with the Italian ISEE calculation. The 2026/27 income limit was between €25,000 and €28,339.88 of ISEE, depending on the region. There is no minimum grade to apply, but you must earn credits to keep it.',
    covers: ['Tuition exemption', 'Maintenance grant', 'Housing', 'Meals'],
    runBy: 'The right to study agency of the region your university is in',
    official: 'Your regional agency, for example ERGO in Emilia-Romagna, DSU Toscana or DiSCo in Lazio',
    watchOut:
      'The application is separate from your university application and has its own deadline, and in 2026 the first region closed in July. The income and property documents have to come from Pakistani authorities, be apostilled and be translated, which takes weeks. This is the most missed opportunity for Pakistani students.',
  },
  {
    flag: '🇮🇹',
    country: 'Italy',
    name: 'Invest Your Talent in Italy',
    level: 'Master',
    deadline: 'Last call: 20 Apr to 11 May 2026',
    fullyFunded: false,
    label: 'Not open to Pakistan in 2026/27',
    benefit:
      '€10,800 for nine months in the 2026/27 call, plus tuition support, for Master students in engineering, advanced technologies, architecture, design, economics and management.',
    eligibility:
      'Citizens of 23 listed countries in 2026/27. Pakistan was not one of them, so a Pakistani citizen could not apply.',
    covers: ['Monthly allowance', 'Tuition support', 'Internship placement'],
    runBy: 'The Italian Ministry of Foreign Affairs, with Italian universities and companies',
    official: 'investyourtalent.esteri.it',
    watchOut:
      'Many websites still advertise this to Pakistani students. The country list is set again with every call, so look for Pakistan on the official 2027/28 list before you spend any time on it.',
  },
  {
    flag: '🇮🇹',
    country: 'Italy',
    name: 'Italian Government MAECI scholarship',
    level: 'Master, PhD and language courses',
    deadline: 'Last call closed 26 Mar 2026',
    fullyFunded: false,
    label: 'Not open to Pakistan in 2026/27',
    benefit:
      'A monthly allowance of roughly €900, exemption from tuition, and health insurance cover, for periods of three, six or nine months depending on the award.',
    eligibility:
      'Citizens of the countries named in that year’s call, on academic merit. Pakistan was not on the 2026/27 list.',
    covers: ['Monthly allowance', 'Tuition exemption', 'Health insurance'],
    runBy: 'The Italian Ministry of Foreign Affairs and International Cooperation',
    official: 'studyinitaly.esteri.it',
    watchOut:
      'The country list changes with every call. Check it on the Study in Italy portal when the 2027/28 call opens, and do not pay anyone to apply for you before you have seen Pakistan on it.',
  },

  // ---------------------------------------------------------------------- FRANCE, fully funded
  {
    flag: '🇫🇷',
    country: 'France',
    name: 'Eiffel Excellence scholarship',
    level: 'Master and PhD',
    deadline: '6 Jan 2027 for universities, and many closed to students in November',
    fullyFunded: false,
    label: 'Monthly allowance only',
    benefit:
      'A monthly allowance of €1,200 for a Master, plus international travel, health insurance and cultural activities. Eiffel itself does not pay tuition.',
    eligibility:
      'A strong academic record, and age limits that apply at the level you are applying for. The French institution puts your name forward. You cannot apply for it yourself.',
    covers: ['Monthly allowance', 'Return travel', 'Health insurance', 'Cultural programme'],
    runBy: 'Campus France, for the French Ministry for Europe and Foreign Affairs',
    official: 'campusfrance.org',
    watchOut:
      'You cannot apply for this yourself. The university puts your name forward, and its internal deadline sits before the national one. That means being in contact with the institution early enough to be nominated, which most students find out too late. Ask the university in writing whether it charges tuition to Eiffel students.',
  },

  // ------------------------------------------------------------------------- BOTH, fully funded
  {
    flag: '🇪🇺',
    country: 'Both',
    name: 'Erasmus Mundus Joint Masters',
    level: 'Master',
    deadline: 'Usually Oct to Jan for the following September',
    fullyFunded: true,
    benefit:
      'A full scholarship covering tuition, a contribution to living costs in the region of €1,400 a month, plus travel and installation costs. You study in two or more countries, and Italian and French universities run a large share of the programmes.',
    eligibility:
      'Open to students worldwide, including Pakistan, on academic merit. You apply directly to each programme, and you may usually apply to a limited number of programmes in one round.',
    covers: ['Full tuition', 'Monthly living allowance', 'Travel', 'Installation costs'],
    runBy: 'The European Union, through the Erasmus+ programme',
    official: 'erasmus-plus.ec.europa.eu',
    watchOut:
      'Genuinely competitive, and the deadlines are early, often three months before ordinary university deadlines. If you want this, it decides your whole autumn timetable.',
  },

  // -------------------------------------------------------------- ITALY, university level awards
  {
    flag: '🇮🇹',
    country: 'Italy',
    name: 'International Talents @Unibo, University of Bologna',
    level: 'Master',
    deadline: 'Last call closed 30 May 2025; watch for the 2027/28 call',
    fullyFunded: false,
    benefit:
      'In the last call we could check (2025/26) there were 30 scholarships of €6,500 gross a year, with full exemption from tuition fees, for two years if you keep up your marks. The older "Unibo Action 1 and 2" grants of about €11,000 have ended.',
    eligibility:
      'A separate application on Studenti Online, as well as your Master application. In the 2025/26 call you needed a non-Italian degree, a GRE score sent to Bologna by the deadline, a family income (ISEE or equivalent) between €16,000 and €35,000, and to be 30 or under.',
    covers: ['Study grant', 'Tuition exemption'],
    runBy: 'The University of Bologna',
    official: 'unibo.it, International Talents @Unibo',
    watchOut:
      'It needs the GRE, which few Pakistani applicants plan for, so book it early. On its own it does not cover living costs in Bologna.',
  },
  {
    flag: '🇮🇹',
    country: 'Italy',
    name: 'Politecnico di Milano merit scholarships',
    level: 'Master',
    deadline: '1 Oct to 15 Dec 2026, now closed for 2027/28',
    fullyFunded: false,
    benefit:
      'For 2027/28: 10 Platinum scholarships of €10,000 gross and 18 Gold of €8,000 gross a year at the Milan campuses, each with a tuition waiver, plus smaller awards at Piacenza and the other campuses. They can be renewed for the second year if your marks are high enough.',
    eligibility:
      'Not automatic. It is a separate application in Politecnico di Milano Online Services, open only to international students who have applied to an English-taught Master of Science. A commission chooses on merit and other criteria, and results come three to four months after the deadline.',
    covers: ['Tuition waiver', 'Cash contribution'],
    runBy: 'Politecnico di Milano',
    official: 'polimi.it',
    watchOut:
      'Milan is one of the most expensive Italian student cities, so model your budget with Milan rents before treating this as enough on its own.',
  },
  {
    flag: '🇮🇹',
    country: 'Italy',
    name: 'Income based tuition, the ISEE bands',
    level: 'All levels',
    deadline: 'Early in your first semester',
    fullyFunded: false,
    benefit:
      'Not a scholarship at all, but often worth more than one. Some Italian public universities lower tuition for a low family income, or give students with foreign income a low fixed fee, before any award is considered. Sapienza and Bologna are good examples.',
    eligibility:
      'It depends on the university. Politecnico di Milano, Politecnico di Torino and Padua do not lower the fee for non-EU students whose family lives abroad, so check the fees page first.',
    covers: ['Reduced tuition'],
    runBy: 'Each Italian public university',
    official: 'Your university’s student fees office',
    watchOut:
      'Many students miss this one because nobody advertises it as a scholarship. It needs the same documents as DSU, so do both together.',
  },

  // ------------------------------------------------------------- FRANCE, university level awards
  {
    flag: '🇫🇷',
    country: 'France',
    name: 'Exemption from the higher non-EU fee',
    level: 'Bachelor and Master',
    deadline: 'With your application',
    fullyFunded: false,
    benefit:
      'Brings tuition at a public university down from the non-EU rate, €2,902 for a Bachelor and €3,950 for a Master in 2026/27, to the domestic rate of a few hundred euros. It lowers your bill; it does not touch living costs.',
    eligibility:
      'Decided by each university within national limits. A decree of May 2026 restricted how many non-EU students a university can exempt, so this is much harder to get than it was.',
    covers: ['Reduced tuition'],
    runBy: 'Each French public university',
    official: 'campusfrance.org',
    watchOut:
      'Older guides say most universities waive this fee. That is out of date. Budget for the full amount unless your admission letter says you are exempt.',
  },
  {
    flag: '🇫🇷',
    country: 'France',
    name: 'Émile Boutmy scholarship, Sciences Po',
    level: 'Bachelor and two-year Master',
    deadline: `Bachelor: ${BOUTMY.bachelorDeadline}. Master: closed for 2027 (${BOUTMY.masterDeadlines})`,
    fullyFunded: false,
    label: 'Tuition reduction',
    benefit: `Lowers Sciences Po tuition, which is ${sciencesPoFees()} for families taxed outside the EEA. For a Bachelor it gives ${BOUTMY.bachelorAmount}; for a Master, ${BOUTMY.masterAmount}. It does not pay rent or living costs.`,
    eligibility:
      'First-time applicants to Sciences Po from outside the EU whose parents do not pay tax in the EU. It is not automatic: you ask for it in the "Financial information" section of your Sciences Po application, before the scholarship deadline. Only students who are admitted are considered, and it is awarded on merit. One-year Masters, journalism Masters, most dual degrees, PhD students and students on deferral cannot apply.',
    covers: ['Tuition reduction'],
    runBy: 'Sciences Po',
    official: 'sciencespo.fr, Émile Boutmy scholarship page',
    watchOut: `The scholarship deadline is not the admission deadline. For September 2027 a Bachelor applicant must ask by ${BOUTMY.bachelorDeadline}, although admission stays open until ${BOUTMY.bachelorAdmissionCloses}. For a Master the scholarship deadlines were ${BOUTMY.masterDeadlines}, so they have passed even though admission is open until ${BOUTMY.masterAdmissionCloses}. You cannot ask for it after you are admitted, and asking is no promise of getting it.`,
  },
  {
    flag: '🇫🇷',
    country: 'France',
    name: 'Université Paris-Saclay international Master scholarship',
    level: 'Master',
    deadline: 'Usually March to May, set by each Master',
    fullyFunded: false,
    benefit:
      '€10,000 a year, paid monthly from September to June, for international students on Paris-Saclay Masters. It covers a large part of living costs in the Paris area but not all of them.',
    eligibility:
      'You first apply to the Master. Being admitted does not give you the scholarship: the Master team pre-selects students and only those invited by email can apply. You must be 30 or under.',
    covers: ['Annual allowance'],
    runBy: 'Université Paris-Saclay',
    official: 'universite-paris-saclay.fr',
    watchOut:
      'Several other French institutions run comparable schemes under their own names. Ask about the institutional scholarship at every university on your shortlist, because they are rarely listed together anywhere.',
  },
  {
    flag: '🇫🇷',
    country: 'France',
    name: 'CROUS student housing',
    level: 'All levels',
    deadline: 'As soon as you are admitted',
    fullyFunded: false,
    benefit:
      'Not a scholarship, but it changes a monthly budget more than most awards do: subsidised student rooms at a fraction of private rents.',
    eligibility: 'You apply through CROUS and rooms are competitive, so apply the day you accept an offer.',
    covers: ['Subsidised housing'],
    runBy: 'CROUS, the French student services network',
    official: 'messervices.etudiant.gouv.fr',
    watchOut:
      'Rooms go quickly and priority rules apply. Late applicants end up in the private market at two or three times the cost, which quietly undoes a scholarship. Do not count on the state housing allowance (APL) either: since 1 July 2026, non-EU students without a French need-based scholarship are no longer entitled to it, with exceptions for some who work.',
  },
  {
    flag: '🇫🇷',
    country: 'France',
    name: 'French embassy and Campus France grants',
    level: 'Varies',
    deadline: 'Varies, set locally',
    fullyFunded: false,
    benefit:
      'A monthly stipend and social security cover, sometimes with travel, under bilateral programmes run through the French embassy in a given country. Sizes and availability differ a great deal.',
    eligibility: 'Set by each French embassy, so what is open to a Pakistani applicant changes year to year.',
    covers: ['Stipend', 'Social security cover'],
    runBy: 'The French embassy in your country, with Campus France',
    official: 'Campus France Pakistan',
    watchOut:
      'Ask Campus France Pakistan directly what is running for your intake. These are not always advertised widely and there is no single national page listing them.',
  },
]

export const COVERAGE_ROWS = [
  ['Tuition', 'Yes, in full', 'Usually yes'],
  ['Rent', 'Usually, through a grant or student housing', 'No'],
  ['Food and daily costs', 'Usually, through a monthly allowance', 'No'],
  ['Health insurance', 'Sometimes', 'No'],
  ['Flights', 'Sometimes, on the government schemes', 'No'],
  ['Visa fee and attestation costs', 'No, you pay these yourself', 'No'],
  ['The deposit on your first room', 'No', 'No'],
]

export const SCHOLARSHIP_CALENDAR = [
  [
    'Aug to Oct',
    'Start attestation and gather family income and property documents. Erasmus Mundus calls open.',
  ],
  [
    'Oct to Dec',
    'Erasmus Mundus deadlines. Submit the Campus France file, which closed on 15 December for 2027. Ask French universities about Eiffel nomination.',
  ],
  ['Jan to Feb', 'Eiffel national deadline, 6 January in 2027. Many university deadlines.'],
  [
    'Mar to Apr',
    'Paris-Saclay invites admitted students to apply for its scholarship. Check whether Pakistan is on the new Italian government scholarship lists.',
  ],
  ['May to Jul', 'Offers arrive. Accept, then apply for CROUS housing the same week.'],
  [
    'Jun to Sep',
    'DSU regional applications, each region with its own closing date. Income papers filed. Results and enrolment.',
  ],
]

export const SCHOLARSHIP_FAQS = [
  {
    q: 'Can a Pakistani student get a fully funded scholarship in Italy or France?',
    a: 'Yes, and more often than most families expect. The largest route is the Italian regional DSU scholarship, which is based on family income and can cover tuition, a maintenance grant, housing and meals. For strong Master applicants there is also Erasmus Mundus, open worldwide, covering tuition plus roughly €1,400 a month, and the French Eiffel scholarship, which pays a monthly allowance but not tuition. Nobody can promise you a scholarship, because the bodies that give the money decide.',
  },
  {
    q: 'Which scholarship is easiest to get from Pakistan?',
    a: 'For a student from a modest income household, the Italian DSU regional scholarship is usually the most realistic, because it looks at family income and sets no minimum mark. The hard part is the paperwork: you need income and property documents from Pakistani authorities, translated and legalised, and there is a separate application with its own deadline in late summer.',
  },
  {
    q: 'Do I need a high CGPA to get a scholarship?',
    a: 'For the merit competitions, such as Erasmus Mundus, Eiffel Excellence and university merit awards, yes, they are genuinely competitive. The need based routes are different. DSU and Italy’s income based tuition bands look at family income and set no minimum grade at all, which is why an average student from a low income household can end up better funded than a strong student who only applied for merit awards.',
  },
  {
    q: 'Can I apply for a scholarship before I get an admission offer?',
    a: 'In most cases you must. Scholarship deadlines usually fall before or at the same time as admission deadlines, and several schemes are decided as part of the admission process. Waiting for an offer before thinking about funding is the most common way a student loses a year.',
  },
  {
    q: 'Do you charge for finding scholarships?',
    a: 'Scholarship matching is part of the free first consultation. We look at what you qualify for and tell you honestly whether a fully funded route is realistic for your profile before you have paid anything. If you then engage us for the application work, the fee and what it covers are agreed with you in writing first.',
  },
  {
    q: 'Can a consultant guarantee me a scholarship?',
    a: 'No, and anyone who says otherwise is either mistaken or misleading you. Scholarship decisions are made by governments, universities and awarding bodies, and no third party can influence them. What a consultant can genuinely do is make sure you apply for everything you qualify for, that nothing is missed on a deadline, and that your documents are in the form the awarding body expects.',
  },
  {
    q: 'Should I pay a fee to apply for a scholarship?',
    a: 'The scholarships on this page do not charge students an application fee. If someone asks you to pay a fee to be considered for a scholarship, or to release a scholarship that has supposedly already been awarded, treat it as a scam and check the awarding body’s own website before paying anything.',
  },
  {
    q: 'Can I hold more than one scholarship at the same time?',
    a: 'Sometimes, and it is always worth asking. A tuition waiver often combines with a maintenance grant, and a university study grant can sit alongside a DSU award to become fully funded. Some schemes explicitly forbid combining, so check each one’s rules before counting on both.',
  },
  {
    q: 'Are the amounts on this page guaranteed?',
    a: 'No. Every figure here is an approximation of what the scheme was paying when this page was last reviewed, and amounts, thresholds and deadlines are revised regularly. Each entry names the body that runs the scheme so you can confirm the current figure at the source before you make a decision on it.',
  },
]
