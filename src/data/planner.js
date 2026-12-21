// The cost planner on the home page. Euros. Living costs are the middle of the ranges in the guide
// "Cost of studying in Italy and France"; rents are the range for the city. Fees are the 2026/27
// amounts in universities.js. A year is counted as twelve months.
export const LIVING = {
  Italy: { food: 200, other: 120 }, // transport, phone, books and personal
  France: { food: 230, other: 155 },
}

const usual = { Italy: [250, 500], France: [250, 550] }
const big = { Milan: [500, 800], Paris: [600, 900], Rome: [250, 800] } // Rome: anywhere between the two

export const PLANS = [
  {
    id: 'bologna',
    name: 'University of Bologna',
    city: 'Bologna',
    country: 'Italy',
    Bachelor: 1157,
    Master: 1357,
  },
  {
    id: 'rome',
    name: 'Sapienza University of Rome',
    city: 'Rome',
    country: 'Italy',
    Bachelor: 1500,
    Master: 1500,
  },
  { id: 'padua', name: 'University of Padua', city: 'Padua', country: 'Italy', Bachelor: 2990, Master: 2990 },
  { id: 'milan', name: 'Politecnico di Milano', city: 'Milan', country: 'Italy', Master: 3900 },
  {
    id: 'grenoble',
    name: 'Université Grenoble Alpes',
    city: 'Grenoble',
    country: 'France',
    Bachelor: 2902,
    Master: 3950,
  },
  { id: 'lyon', name: 'Université de Lyon', city: 'Lyon', country: 'France', Bachelor: 2902, Master: 3950 },
  {
    id: 'nice',
    name: "Université Côte d'Azur",
    city: 'Nice',
    country: 'France',
    Bachelor: 2902,
    Master: 3950,
  },
  {
    id: 'paris',
    name: 'Sorbonne University',
    city: 'Paris',
    country: 'France',
    Bachelor: 2902,
    Master: 3950,
  },
].map((p) => ({ ...p, rent: big[p.city] || usual[p.country] }))

// What each main scholarship does to the sum.
export const AWARDS = {
  Italy: {
    label: 'I win a DSU scholarship',
    amount: 7171,
    freeTuition: true,
    note: 'Counts the 2026/27 minimum for a full grant, €7,171, and free tuition. DSU looks at family income.',
  },
  France: {
    label: 'I win the Eiffel scholarship',
    amount: 14400,
    freeTuition: false,
    masterOnly: true,
    note: 'Counts €1,200 a month. Eiffel is for Master students and does not pay tuition.',
  },
}
