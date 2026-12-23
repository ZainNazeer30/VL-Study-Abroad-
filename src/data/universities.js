// Drives the universities table and filters, the detail pages, the sitemap and structured data.
//
// Dates: put each round in `windows` (ISO dates, what it is `for`) and link the official page in
// `datesUrl`. The status ("Open until 28 Jan", "Closed for Sep 2027") is worked out from them in
// src/lib/dates.js. Leave `windows` empty and set `statusText` when a university has not published
// one clear date. `applyBy` is the sentence people read in the table.
// `lvl` inside a window says which levels it covers.
// Fees: `fees` rows are for the year named in FEES_YEAR (or the university's own `feesYear`), with the official page in `feesUrl`. Leave
// `fees` empty and explain in `feesNote` when a university gives no single figure.
// `stateRate: true` marks French universities on the national fee rate.
// `tuition` has the same fees as numbers, [lowest, highest] for each level, or null when there is no
// single figure. The cost planner and the budget filter use it, so keep it in step with `fees`.
// In `windows`, `part: true` means the round is for some courses only, `subjects` limits it to those
// subjects and `route` names the way of applying. Without windows, `datesState` is 'pending' (dates not
// published) or 'course' (each course sets its own).
// `photo` names an entry in images.js.
// Update DATES_CHECKED when dates or fees are checked, and LAST_REVIEWED for entry and English rules.
import { BOUTMY, SCIENCES_PO, euro } from './fees.js'

export const LAST_REVIEWED = 'August 2026'
export const DATES_CHECKED = '21 December 2026'
export const FEES_YEAR = '2026/27'
/** The academic year a university's fee figures are for. */
export const feesYearOf = (u) => u.feesYear || FEES_YEAR

export const SUBJECTS = ['Engineering', 'Business', 'Computer Science', 'Design', 'Sciences', 'Humanities']

export const UNIVERSITIES = [
  {
    name: 'University of Bologna',
    city: 'Bologna',
    country: 'Italy',
    flag: '🇮🇹',
    subjects: ['Business', 'Humanities', 'Sciences', 'Engineering'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Set by each programme, so check the call for your course',
    photo: 'uniBologna',
    windows: [],
    statusText: 'Varies by course',
    datesState: 'course',
    datesUrl: 'https://www.unibo.it/en',
    english: 'IELTS 6.0, MOI letter accepted for many courses',
    moiAccepted: true,
    entry: '60% and above, CGPA 2.5',
    tuition: { Bachelor: [1157, 1157], Master: [1357, 1357] },
    fees: [
      { l: 'Bachelor or single-cycle degree, first year', v: '€1,157' },
      { l: 'Master, first year', v: '€1,357' },
    ],
    feesNote:
      'A reduced fixed fee for citizens of countries outside the EU and the OECD whose family income and property are all outside Italy. In later years it is €200 higher if you have not earned enough credits.',
    feesUrl:
      'https://www.unibo.it/en/study/enrolment-fees-and-other-procedures/degree-programmes/tuition-fees-and-exemptions/reduced-fixed-fee-for-citizens-of-particularly-poor-and-developing-countries-or-non-eu-non-oecd-countries',
    funding:
      'The regional agency is ER.GO, which covers Emilia-Romagna. For 2026/27 its income limit (ISEE) was €25,000, lower than the national maximum of €28,339.88, and the top package for a student living away from home was about €8,250 a year with services included.',
    official: 'https://www.unibo.it/en',
    guide: 'choosing-a-university-in-italy-or-france',
    detail:
      'The oldest university in the world, founded in 1088, with more than 200 programmes and around 90 taught in English. The regional DSU scholarship is unusually well funded across Emilia-Romagna, which matters more to a Pakistani applicant than the headline fee does.',
  },
  {
    name: 'Politecnico di Milano',
    city: 'Milan',
    country: 'Italy',
    flag: '🇮🇹',
    subjects: ['Engineering', 'Design', 'Computer Science'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Master: Architecture and Design until 28 Jan 2027, Engineering 12 Jan to 25 Feb 2027',
    photo: 'uniMilan',
    windows: [
      {
        for: 'Master, Architecture and Design',
        lvl: ['Master'],
        subjects: ['Design'],
        part: true,
        opens: '2026-10-01',
        closes: '2027-01-28',
      },
      {
        for: 'Master, Engineering (second call)',
        lvl: ['Master'],
        subjects: ['Engineering', 'Computer Science'],
        part: true,
        opens: '2027-01-12',
        closes: '2027-02-25',
      },
    ],
    datesUrl:
      'https://www.polimi.it/en/prospective-students/how-to-apply/admission-to-laurea-magistrale/foreign-qualification/deadlines',
    english: 'IELTS 6.0, or TOEFL, or the PoliMi English test',
    moiAccepted: false,
    entry: 'Competitive, 70% and above, CGPA 3.0',
    tuition: { Bachelor: null, Master: [3900, 3900], about: true },
    fees: [{ l: 'Master, with a first degree from abroad', v: 'About €3,900 a year' }],
    feesNote:
      'Non-EU students admitted to a Master with a foreign degree pay the maximum fee, whatever the family income, unless they win a scholarship. The top band was €3,893 in 2024/25. The current table is on the university page.',
    feesUrl: 'https://www.polimi.it/en/futuri-studenti/fees/laurea-and-laurea-magistrale',
    funding:
      'Politecnico di Milano runs its own right-to-study (DSU) call for the region. In 2026/27 the package for a student living away from home came to about €8,250 a year, including a daily meal. First-year students had to apply by 5 August 2026.',
    official: 'https://www.polimi.it/en',
    guide: 'apply-to-italy-and-france-from-pakistan',
    detail:
      'The top technical university in Italy and one of the best anywhere for design and architecture. Admission runs in rounds. The early round costs less to enter and closes on 1 December, so for September 2027 the dates above are what is left. The extra call in March is only for EEA students and some residents of Italy, so do not plan around it from Pakistan.',
  },
  {
    name: 'Sapienza University of Rome',
    city: 'Rome',
    country: 'Italy',
    flag: '🇮🇹',
    subjects: ['Sciences', 'Humanities', 'Engineering'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: '2027/28 dates not published yet. The last round ran from 22 Dec to 15 May',
    photo: 'uniRome',
    windows: [],
    statusText: 'Dates pending confirmation',
    datesState: 'pending',
    datesUrl: 'https://www.uniroma1.it/en/pagina/international-student-office',
    english: 'IELTS 6.0, MOI letter accepted for many courses',
    moiAccepted: true,
    entry: '60% and above, CGPA 2.5',
    tuition: { Bachelor: [300, 1500], Master: [300, 1500] },
    fees: [{ l: 'Bachelor or Master', v: '€300 to €1,500 a year' }],
    feesNote:
      'Sapienza charges students with foreign income a fixed amount that depends on the country they live in, so you do not need an Italian income calculation to get the lower fee.',
    feesUrl: 'https://www.uniroma1.it/en/pagina/tuition-fees-and-benefits',
    funding:
      'The regional agency is DiSCo Lazio. Its 2026/27 income limit (ISEE) was €28,339.88, the highest allowed in Italy, and applications closed on 22 July 2026. It does not accept a declared family income of zero.',
    official: 'https://www.uniroma1.it/en',
    guide: 'choosing-a-university-in-italy-or-france',
    detail:
      'One of the largest universities in Europe, known for classics and physics, and one of the more forgiving on entry grades. Applicants who need a visa go through a pre-selection on the MoveIN platform first. LazioDisco runs the regional scholarship, and the later application window suits students still waiting on attestation.',
  },
  {
    name: 'University of Padua',
    city: 'Padua',
    country: 'Italy',
    flag: '🇮🇹',
    subjects: ['Sciences', 'Business', 'Humanities'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Most courses until 1 Mar 2027. Limited-place courses 7 Jan to 7 Mar 2027',
    photo: 'uniPadua',
    windows: [
      {
        for: 'Courses with open places (second call)',
        lvl: ['Bachelor', 'Master'],
        part: true,
        opens: '2026-12-01',
        closes: '2027-03-01',
      },
      {
        for: 'Courses with limited places, if you live outside Italy',
        lvl: ['Bachelor', 'Master'],
        part: true,
        opens: '2027-01-07',
        closes: '2027-03-07',
      },
    ],
    datesUrl: 'https://www.unipd.it/en/study-english-how-apply',
    english: 'IELTS 6.0, MOI letter accepted for some courses',
    moiAccepted: true,
    entry: '65% and above, CGPA 2.8',
    tuition: { Bachelor: [2790, 2990], Master: [2790, 2990] },
    fees: [
      { l: 'Economics, politics, law, humanities', v: '€2,790 a year' },
      { l: 'Science, engineering, medicine, psychology', v: 'About €2,990 a year' },
    ],
    feesNote:
      'A fixed fee for non-EU students whose family lives outside Italy. It includes the regional tax and stamp duty, and it is not lowered by income documents.',
    feesUrl: 'https://www.unipd.it/en/tuition-fees',
    funding:
      'Regional scholarships for Padua are run with ESU, which handles rooms and meals. The 2026/27 income limit (ISEE) was €26,306.25 and the top package was about €8,250 a year. Winning it also removes the tuition fee.',
    official: 'https://www.unipd.it/en/',
    guide: 'intake-deadlines-italy-france',
    detail:
      'Founded in 1222, this is where Galileo taught. Padua takes applications in separate calls. The first call closed on 15 November and is the one tied to the fee waivers and the university\u2019s own merit scholarships. The second call is still a full route to admission, so plan the money through the regional DSU scholarship instead.',
  },
  {
    name: 'Politecnico di Torino',
    city: 'Turin',
    country: 'Italy',
    flag: '🇮🇹',
    subjects: ['Engineering', 'Computer Science'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Master: until 28 Jan 2027, then 1 to 31 Mar 2027',
    photo: 'uniTurin',
    windows: [
      { for: 'Master, first call', lvl: ['Master'], opens: '2026-12-18', closes: '2027-01-28' },
      { for: 'Master, second call', lvl: ['Master'], opens: '2027-03-01', closes: '2027-03-31' },
    ],
    datesUrl:
      'https://www.polito.it/en/education/applying-studying-graduating/admissions-and-enrolment/master-s-degree-programmes/applicants-with-a-non-italian-qualification',
    english: 'IELTS 6.0 or TOEFL',
    moiAccepted: false,
    entry: '65% and above, CGPA 2.8',
    tuition: { Bachelor: null, Master: null },
    fees: [],
    feesNote:
      'Non-EU students pay a set yearly fee. If your family has no income or property in Italy you cannot ask for a reduction, so do not plan on one. The university publishes the amounts and a simulator on its fees page.',
    feesUrl:
      'https://www.polito.it/en/education/services-and-life-at-politecnico/right-to-education-and-tuition-fees/tuition-fees',
    funding:
      'The regional agency is EDISU Piemonte. In 2026/27 its top package for a student living away from home was €8,096.78 a year with services included. A scholarship winner does not pay the tuition fee, which matters here because the fee itself cannot be reduced.',
    official: 'https://www.polito.it/en',
    guide: 'intake-deadlines-italy-france',
    detail:
      'An engineering focused university that takes Master applications in two calls, and you can use only one of them in a year. Results of the first call come out in April, which leaves more time for the visa than the second call does. The February semester is not a way in from Pakistan: second-semester enrolment is only for EU applicants and for non-EU applicants who already live in Italy.',
  },
  {
    name: 'Sorbonne University',
    city: 'Paris',
    country: 'France',
    flag: '🇫🇷',
    subjects: ['Humanities', 'Sciences'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Campus France round for September 2027 closed on 15 Dec 2026',
    photo: 'uniSorbonne',
    windows: [
      {
        for: 'Through Campus France Pakistan',
        lvl: ['Bachelor', 'Master'],
        route: 'Campus France Pakistan',
        opens: '2026-10-01',
        closes: '2026-12-15',
      },
    ],
    datesUrl: 'https://www.pakistan.campusfrance.org/frequently-asked-questions-students',
    english: 'IELTS 6.5 for English-taught, French B2 for French-taught',
    moiAccepted: false,
    entry: '60% and above, CGPA 2.5',
    stateRate: true,
    tuition: { Bachelor: [2902, 2902], Master: [3950, 3950] },
    fees: [
      { l: 'Bachelor', v: '€2,902 a year' },
      { l: 'Master', v: '€3,950 a year' },
    ],
    feesNote:
      'This is the national rate for non-EU students at public universities. A decree of May 2026 limits how many students a university can exempt, so budget for the full amount unless you have an exemption in writing.',
    feesUrl: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
    funding:
      'The Eiffel scholarship pays Master students €1,200 a month and the university applies for it on your behalf. The next national deadline is 6 January 2027, so in practice you need to have contacted the department already.',
    official: 'https://www.sorbonne-universite.fr/en',
    guide: 'france-student-visa-from-pakistan',
    detail:
      'A famous research university in the heart of Paris. Every Pakistani applicant goes through Campus France Pakistan first, and that step has its own earlier deadline than the university\u2019s, which is what catches most people out.',
  },
  {
    name: 'Université Paris-Saclay',
    city: 'Paris (Saclay)',
    country: 'France',
    flag: '🇫🇷',
    subjects: ['Sciences', 'Engineering', 'Computer Science'],
    levels: 'Master',
    lvl: ['Master'],
    intake: 'Sep 2027',
    applyBy: 'Dates set by each Master, on the university\u2019s INCEPTION platform',
    photo: 'uniSaclay',
    windows: [],
    statusText: 'Varies by course',
    datesState: 'course',
    datesUrl:
      'https://www.universite-paris-saclay.fr/en/admission/etudiants-internationaux/international-students-applying-masters-degree',
    english: 'IELTS 6.5',
    moiAccepted: false,
    entry: 'Selective, 70% and above, CGPA 3.0',
    stateRate: true,
    tuition: { Master: [3950, 3950] },
    fees: [{ l: 'Master', v: '€3,950 a year' }],
    feesNote:
      'This is the national rate for non-EU students at public universities. Ask the university in writing whether your Master has an exemption before you count on one.',
    feesUrl: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
    funding:
      'Paris-Saclay has its own international Master scholarship for students from abroad. It also nominates students for Eiffel (€1,200 a month, national deadline 6 January 2027).',
    official: 'https://www.universite-paris-saclay.fr/en',
    guide: 'fully-funded-scholarships-for-pakistani-students',
    detail:
      'Ranked among the very best in the world for mathematics and physics. It runs selective English-taught Masters, and its international Master scholarship is one of the few in France that is worth your time. You apply on the university\u2019s own INCEPTION platform first. If you are accepted, you then complete an \u00c9tudes en France file for the visa. Some first-year Masters go through \u00c9tudes en France from the start, so check your course page.',
  },
  {
    name: 'Université Grenoble Alpes',
    city: 'Grenoble',
    country: 'France',
    flag: '🇫🇷',
    subjects: ['Engineering', 'Computer Science', 'Sciences'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Campus France round for September 2027 closed on 15 Dec 2026',
    photo: 'uniGrenoble',
    windows: [
      {
        for: 'Through Campus France Pakistan',
        lvl: ['Bachelor', 'Master'],
        route: 'Campus France Pakistan',
        opens: '2026-10-01',
        closes: '2026-12-15',
      },
    ],
    datesUrl: 'https://www.pakistan.campusfrance.org/frequently-asked-questions-students',
    english: 'IELTS 6.0 to 6.5 depending on the programme',
    moiAccepted: false,
    entry: '60% and above, CGPA 2.5',
    stateRate: true,
    tuition: { Bachelor: [2902, 2902], Master: [3950, 3950] },
    fees: [
      { l: 'Bachelor', v: '€2,902 a year' },
      { l: 'Master', v: '€3,950 a year' },
    ],
    feesNote:
      'This is the national rate for non-EU students at public universities. A decree of May 2026 limits how many students a university can exempt, so budget for the full amount unless you have an exemption in writing.',
    feesUrl: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
    funding:
      'The university nominates students for the Eiffel scholarship (€1,200 a month for a Master). It does not cover tuition, so ask what an Eiffel student pays here.',
    official: 'https://international.univ-grenoble-alpes.fr/come-to-uga/',
    guide: 'france-student-visa-from-pakistan',
    detail:
      'A leading science and technology university with more than 9,000 international students and a solid run of English-taught Masters. Living costs in Grenoble sit well below Paris, which is the part of the sum that actually decides most budgets.',
  },
  {
    name: 'Université de Lyon',
    city: 'Lyon',
    country: 'France',
    flag: '🇫🇷',
    subjects: ['Business', 'Sciences', 'Humanities'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Campus France round for September 2027 closed on 15 Dec 2026',
    photo: 'uniLyon',
    windows: [
      {
        for: 'Through Campus France Pakistan',
        lvl: ['Bachelor', 'Master'],
        route: 'Campus France Pakistan',
        opens: '2026-10-01',
        closes: '2026-12-15',
      },
    ],
    datesUrl: 'https://www.pakistan.campusfrance.org/frequently-asked-questions-students',
    english: 'IELTS 6.0 to 6.5 depending on the programme',
    moiAccepted: false,
    entry: '60% and above, CGPA 2.5',
    stateRate: true,
    tuition: { Bachelor: [2902, 2902], Master: [3950, 3950] },
    fees: [
      { l: 'Bachelor', v: '€2,902 a year' },
      { l: 'Master', v: '€3,950 a year' },
    ],
    feesNote:
      'This is the national rate for non-EU students. Université de Lyon is a group of separate universities and schools, so check the fee and the entry rules of the one that runs your course.',
    feesUrl: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
    funding:
      'Each member university and school in Lyon nominates its own students for Eiffel (€1,200 a month for a Master) and some have their own awards. Ask the one that runs your course.',
    official: 'https://www.universite-lyon.fr/en/',
    guide: 'choosing-a-university-in-italy-or-france',
    detail:
      'The biggest student city in France after Paris, with strong business and science faculties and noticeably lower rent. A good middle option for a student who wants a real city without the Paris housing queue.',
  },
  {
    name: "Université Côte d'Azur",
    city: 'Nice',
    country: 'France',
    flag: '🇫🇷',
    subjects: ['Business', 'Computer Science', 'Sciences'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Set by each programme. MSc Data Science and AI: 15 Dec 2026 to 31 May 2027',
    photo: 'uniNice',
    windows: [],
    statusText: 'Ask before applying',
    datesState: 'course',
    datesUrl:
      'https://univ-cotedazur.eu/msc/msc-data-science-and-artificial-intelligence/application-process/how-to-apply',
    english: 'IELTS 6.0',
    moiAccepted: false,
    entry: '60% and above, CGPA 2.5',
    stateRate: true,
    tuition: { Bachelor: [2902, 2902], Master: [3950, 3950] },
    fees: [
      { l: 'Bachelor', v: '€2,902 a year' },
      { l: 'Master', v: '€3,950 a year' },
    ],
    feesNote:
      'This is the national rate for non-EU students. Specialist MSc programmes can set their own fee, so check the page for your course.',
    feesUrl: 'https://www.service-public.gouv.fr/particuliers/actualites/A18927?lang=en',
    funding:
      'Ask whether your MSc has its own award. The university can also nominate students for Eiffel (€1,200 a month for a Master).',
    official: 'https://univ-cotedazur.eu/',
    guide: 'intake-deadlines-italy-france',
    detail:
      'A campus on the Riviera with strong AI programmes tied to the Sophia Antipolis technology park. The university\u2019s own window for its MSc in Data Science and AI runs to 31 May 2027, but applicants from Pakistan also need an \u00c9tudes en France file. Ask the university and Campus France Pakistan which route is still open to you before you pay any fee.',
  },
  {
    name: 'Sciences Po',
    city: 'Paris',
    country: 'France',
    flag: '🇫🇷',
    subjects: ['Humanities', 'Business'],
    levels: 'Bachelor and Master',
    lvl: ['Bachelor', 'Master'],
    intake: 'Sep 2027',
    applyBy: 'Bachelor: until 1 Mar 2027. Master: until 21 Feb 2027 for most programmes, some close earlier',
    photo: 'uniSciencesPo',
    windows: [
      {
        for: 'Bachelor, international admissions (foreign secondary schools)',
        lvl: ['Bachelor'],
        // The official page says the 2027 intake opened in mid-September 2026 and runs on a rolling
        // basis to 1 March 2027.
        opens: '2026-09-15',
        closes: '2027-03-01',
        source: 'https://www.sciencespo.fr/admissions/en/undergraduate/foreign-secondary-schools/',
      },
      {
        for: 'Two-year Master, most programmes',
        lvl: ['Master'],
        part: true,
        opens: '2026-10-01',
        closes: '2027-02-21',
      },
    ],
    datesUrl: 'https://www.sciencespo.fr/admissions/en/graduate/international-admissions/deadlines/',
    english: 'IELTS 7.0 for English-taught programmes',
    moiAccepted: false,
    entry: 'Highly selective, strong grades plus essays and interview',
    // Sciences Po has published 2027/28, the year a September 2027 student pays. Figures: src/data/fees.js.
    feesYear: SCIENCES_PO.year,
    tuition: {
      Bachelor: [SCIENCES_PO.Bachelor, SCIENCES_PO.Bachelor],
      Master: [SCIENCES_PO.Master, SCIENCES_PO.Master],
    },
    fees: [
      {
        l: 'Bachelor (undergraduate), parents taxed outside the EEA',
        v: `${euro(SCIENCES_PO.Bachelor)} a year`,
      },
      { l: 'Master, parents taxed outside the EEA', v: `${euro(SCIENCES_PO.Master)} a year` },
    ],
    feesNote: `Sciences Po fees depend on where your parents pay tax, not on your nationality. With parents taxed in Pakistan, or anywhere outside the European Economic Area, you pay the flat amount above for ${SCIENCES_PO.year}, the year that starts in September 2027. For ${SCIENCES_PO.previous.year} it was ${euro(SCIENCES_PO.previous.Bachelor)} and ${euro(SCIENCES_PO.previous.Master)}. Only families taxed inside the EEA pay on an income scale. One-year Masters have their own fixed fees, and Sciences Po can lower fees by 10 to 50 percent for some outstanding students.`,
    feesUrl: SCIENCES_PO.url,
    funding: `The Émile Boutmy scholarship lowers tuition for first-time applicants whose parents pay tax outside the EU. It is not automatic: you ask for it in the "Financial information" section of your Sciences Po application. Its deadline is not the admission deadline. For September 2027 it is ${BOUTMY.bachelorDeadline} for a Bachelor, and for a Master it was ${BOUTMY.masterDeadlines}, so it has closed even though Master admission is open until ${BOUTMY.masterAdmissionCloses}.`,
    fundingUrl: BOUTMY.url,
    official: 'https://www.sciencespo.fr/en/',
    guide: 'fully-funded-scholarships-for-pakistani-students',
    detail:
      'One of the most respected schools anywhere for political science, international affairs and public policy. You apply on its own website, and your written application carries as much weight as your transcript. The \u00c9mile Boutmy scholarship is awarded on merit to admitted students who asked for it in their application, and its deadline comes before the admission deadline, so check that date first.',
  },
]
