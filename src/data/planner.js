import { UNIVERSITIES, feesYearOf } from './universities.js'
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
  feesYear: feesYearOf(u),
  // Public universities: in Italy they normally waive tuition for DSU winners; in France the ones on the
  // national fee rate exempt French government scholarship holders from enrolment fees.
  publicFees: u.country === 'Italy',
  stateRate: Boolean(u.stateRate),
  rent: big[u.city] || usual[u.country],
}))

// Shown, and labelled as an example, until the student chooses a university.
export const EXAMPLE = { university: 'University of Bologna', degree: 'Master' }

// What each main scholarship does to the sum.
// The main scholarship in each country, split into what it pays and what it may waive. A waiver is
// never assumed: the planner shows the sum without it and, separately, with it.
export const AWARDS = {
  Italy: {
    name: 'a DSU scholarship',
    short: 'DSU',
    amount: 7171,
    pays: 'the 2026/27 minimum for a full grant, €7,171 a year',
    // Italian public universities normally exempt DSU winners from tuition. Confirm for your course.
    waiver: {
      when: 'public',
      label: 'tuition waived',
      text: 'The last case assumes your university waives tuition, as Italian public universities normally do for students who win DSU. Confirm it for your course.',
    },
    // When the money arrives. Regional calls differ; this is the usual pattern.
    timing:
      'DSU is paid in instalments, usually the first in the winter of your first year and the rest after you pass enough credits. In some regions part of it is a room or meals rather than cash.',
    note: 'DSU depends on family income and assets. Nobody can promise it.',
  },
  France: {
    name: 'the Eiffel scholarship',
    short: 'Eiffel',
    amount: 14400,
    pays: '€1,200 a month for a Master, €14,400 for a year',
    masterOnly: true,
    // Eiffel does not pay tuition. At public institutions, holders of a French government scholarship
    // are exempt from enrolment fees (Campus France). Schools with their own fees decide for themselves.
    waiver: {
      when: 'stateRate',
      label: 'enrolment fees waived',
      text: 'Eiffel does not pay tuition. The last case assumes the university charges you no enrolment fees, as public universities do for French government scholarship holders. Confirm it with the university.',
    },
    // Campus France pays it monthly into a French bank account, from the start of the course.
    timing:
      'Eiffel is paid each month into a French bank account, starting only once you have arrived and begun your course.',
    note: 'Eiffel is very competitive and only the university can put you forward. Nobody can promise it.',
  },
}

/**
 * The cost of one year and what it becomes with the main scholarship. Pure, so it can be tested:
 * scripts/check-planner.mjs. `fee` is [lowest, highest] or null; the top of a range is counted.
 * Returns { tuition, living, total, award, scenarios } where each scenario is { id, label, pay }.
 */
export function yearCost({ plan, level, rent, country }) {
  const living = LIVING[country]
  const fee = level ? plan.tuition[level] : undefined
  const tuition = fee ? fee[1] : 0
  const livingYear = rent * 12 + (living.food + living.other) * 12
  const total = tuition + livingYear
  const award = AWARDS[country]
  const eligible = Boolean(fee) && (!award.masterOnly || level === 'Master')
  const scenarios = [{ id: 'none', label: 'Without a scholarship', pay: total }]
  if (eligible) {
    scenarios.push({
      id: 'allowance',
      label: `With ${award.short}, still paying tuition`,
      pay: Math.max(0, total - award.amount),
    })
    const canWaive = award.waiver.when === 'public' ? plan.publicFees : plan.stateRate
    if (canWaive) {
      scenarios.push({
        id: 'allowance-waiver',
        label: `With ${award.short} and ${award.waiver.label}`,
        pay: Math.max(0, livingYear - award.amount),
      })
    }
  }
  return { tuition, livingYear, total, award, eligible, scenarios }
}
