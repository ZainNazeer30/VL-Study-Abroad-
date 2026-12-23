import { UNIVERSITIES } from './universities.js'
import { slugify } from '../lib/slug.js'
// The cost planner on the home page. Euros. Living costs are the middle of the ranges in the guide
// "Cost of studying in Italy and France"; rents are the range for the city. Fees are the `tuition`
// numbers in universities.js, for FEES_YEAR. A year is counted as twelve months.
export const LIVING = {
  Italy: { food: 200, other: 120 }, // transport, phone, books and personal
  France: { food: 230, other: 155 },
}

const usual = { Italy: [250, 500], France: [250, 550] }
// Rome: anywhere between the two. Saclay is counted like Paris, the safer guess for the Paris region.
const big = { Milan: [500, 800], Paris: [600, 900], 'Paris (Saclay)': [600, 900], Rome: [250, 800] }

// Every university in universities.js, with its tuition numbers. A level whose tuition is null has no
// single figure, and the planner says so instead of showing a total.
export const PLANS = UNIVERSITIES.map((u) => ({
  id: slugify(u.name),
  name: u.name,
  city: u.city,
  country: u.country,
  lvl: u.lvl,
  tuition: u.tuition || {},
  about: Boolean(u.tuition?.about),
  feesNote: u.feesNote,
  rent: big[u.city] || usual[u.country],
}))

// Shown, and labelled as an example, until the student chooses a university.
export const EXAMPLE = { university: 'University of Bologna', degree: 'Master' }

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
