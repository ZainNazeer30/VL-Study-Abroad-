// Fees that more than one page quotes. Change a figure here and the university page, the directory,
// the home page, the France page, the scholarship cards, the FAQ and the cost planner all follow.

export const euro = (n) => `€${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`

// Sciences Po, students whose parents pay tax outside the European Economic Area. First enrolment.
// 2027/28 is the year a student starting in September 2027 pays. Checked on the official page.
export const SCIENCES_PO = {
  year: '2027/28',
  Bachelor: 15090,
  Master: 20900,
  previous: { year: '2026/27', Bachelor: 14900, Master: 20640 },
  url: 'https://www.sciencespo.fr/students/en/fees-funding/tuition-fees/',
  checked: '23 December 2026',
}

/** "€15,090 for a Bachelor and €20,900 for a Master in 2027/28" */
export const sciencesPoFees = (f = SCIENCES_PO) =>
  `${euro(f.Bachelor)} for a Bachelor and ${euro(f.Master)} for a Master in ${f.year}`

// The Émile Boutmy scholarship (Sciences Po), for September 2027. From the official page.
export const BOUTMY = {
  url: 'https://www.sciencespo.fr/students/en/fees-funding/bursaries-financial-aid/emile-boutmy-scholarship/',
  bachelorDeadline: '13 January 2027',
  bachelorAdmissionCloses: '1 March 2027',
  masterDeadlines: '18 October and 29 November 2026',
  masterAdmissionCloses: '21 February 2027',
  bachelorAmount: 'either full tuition or €9,500 off tuition',
  masterAmount: '€18,500 off tuition in each of the two years',
  checked: '23 December 2026',
}
