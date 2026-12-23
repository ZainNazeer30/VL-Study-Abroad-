// One place that decides whether a university is open for a student's intake, degree and subject.
// The home page, the calendar, the directory, the degree pages and the detail pages all ask this file,
// so the same choice always gives the same answer.
//
// Rules: a round counts only if it is for the intake and degree asked about (and the subject, when the
// round names subjects). A date we do not have is never treated as open. Dates are days only: a round
// is open from the morning of `opens` to the end of `closes`, and the official page has the exact hour.
import { DATES_CHECKED } from '../data/universities.js'
import { daysBetween, shortDate } from './dates.js'

export const DEFAULT_INTAKE = 'Sep 2027'
const CLOSING_SOON_DAYS = 21

/** The five states a student can see, with the words and colour for each. */
export const STATES = {
  open: { label: 'Open for this round', tone: 'green' },
  opens: { label: 'Opens later', tone: 'neutral' },
  closed: { label: 'Closed for this round', tone: 'neutral' },
  pending: { label: 'Dates pending confirmation', tone: 'neutral' },
  course: { label: 'Check individual course', tone: 'neutral' },
}

/** Every round of a university with the details the data leaves out filled in. */
export function roundsOf(u) {
  return (u.windows || []).map((w, i) => ({
    ...w,
    id: `${u.name}#${i}`,
    university: u.name,
    intake: w.intake || u.intake,
    source: w.source || u.datesUrl,
    checked: w.checked || DATES_CHECKED,
    part: Boolean(w.part),
  }))
}

/** The rounds that apply to this choice. Empty values mean "any". */
export function roundsFor(u, { level = '', subject = '', intake = DEFAULT_INTAKE } = {}) {
  return roundsOf(u).filter(
    (w) =>
      (!intake || w.intake === intake) &&
      (!level || w.lvl.includes(level)) &&
      (!subject || !w.subjects || w.subjects.includes(subject)),
  )
}

function stateOfRound(w, today) {
  if (w.opens <= today && today <= w.closes) return 'open'
  if (w.opens > today) return 'opens'
  return 'closed'
}

/** What a round says on its own: "Open until 28 Jan", "Opens 12 Jan, closes 25 Feb", "Closed on 15 Dec". */
export function roundText(w, today) {
  const state = stateOfRound(w, today)
  if (state === 'open') return `Open until ${shortDate(w.closes, { year: true })}`
  if (state === 'opens') return `Opens ${shortDate(w.opens)}, closes ${shortDate(w.closes, { year: true })}`
  return `Closed on ${shortDate(w.closes, { year: true })}`
}

/**
 * The status for one university and one choice:
 * { state, label, text, tone, open, scope, round, rounds, checked, source }.
 * `text` is the short badge, `scope` says which courses or route the date is for.
 */
export function resolveStatus(u, today, choice = {}) {
  const { level = '' } = choice
  const base = { checked: DATES_CHECKED, source: u.datesUrl }
  if (level && !u.lvl.includes(level)) {
    return {
      ...base,
      state: 'none',
      label: `No ${level} here`,
      text: `No ${level} here`,
      tone: 'neutral',
      open: false,
      scope: '',
      rounds: [],
    }
  }
  const rounds = roundsFor(u, choice)
    .map((w) => ({ ...w, state: stateOfRound(w, today), text: roundText(w, today) }))
    .sort((a, b) => a.closes.localeCompare(b.closes) || a.opens.localeCompare(b.opens))

  if (!rounds.length) {
    // No dated round for this choice. The university may give dates for another degree or none at all.
    const state = !u.windows?.length && u.datesState === 'course' ? 'course' : 'pending'
    return {
      ...base,
      state,
      label: STATES[state].label,
      text: STATES[state].label,
      tone: 'neutral',
      open: false,
      scope: '',
      rounds,
    }
  }

  const open = rounds.find((w) => w.state === 'open')
  if (open) {
    const soon = daysBetween(today, open.closes) <= CLOSING_SOON_DAYS
    return {
      ...base,
      state: 'open',
      label: STATES.open.label,
      text: `${soon ? 'Closes' : 'Open until'} ${shortDate(open.closes)}`,
      tone: soon ? 'rust' : 'green',
      open: true,
      scope: open.for,
      part: open.part,
      round: open,
      rounds,
    }
  }
  const next = rounds.filter((w) => w.state === 'opens').sort((a, b) => a.opens.localeCompare(b.opens))[0]
  if (next) {
    return {
      ...base,
      state: 'opens',
      label: `Opens ${shortDate(next.opens)}`,
      text: `Opens ${shortDate(next.opens)}`,
      tone: 'neutral',
      open: false,
      scope: next.for,
      part: next.part,
      round: next,
      rounds,
    }
  }
  const last = rounds.at(-1)
  return {
    ...base,
    state: 'closed',
    label: STATES.closed.label,
    text: STATES.closed.label,
    tone: 'neutral',
    open: false,
    scope: last.for,
    route: last.route,
    round: last,
    rounds,
  }
}

/**
 * Rows for the application calendar: { open: [{ university, left }], waiting, closed }.
 * `left` are the rounds for this choice that have not closed yet.
 */
export function calendarRows(universities, today, { country = '', level = '' } = {}) {
  const rows = { open: [], waiting: [], closed: [] }
  for (const u of universities) {
    if ((country && u.country !== country) || (level && !u.lvl.includes(level))) continue
    const status = resolveStatus(u, today, { level })
    const left = status.rounds.filter((w) => w.state !== 'closed')
    if (left.length) rows.open.push({ university: u, left })
    else if (status.state === 'pending' || status.state === 'course') rows.waiting.push(u)
    else rows.closed.push(u)
  }
  rows.open.sort((a, b) => a.left[0].closes.localeCompare(b.left[0].closes))
  return rows
}

/** One short line on which courses or which route a date is for, or what to do when there is no date. */
export function scopeNote(s) {
  if (s.state === 'open' || s.state === 'opens') {
    return `For: ${s.scope}${s.part ? '. Check that your course is included.' : '.'}`
  }
  if (s.state === 'closed') {
    return s.route ? `${s.route} round. Some schools take direct applications, so ask us.` : `${s.scope}.`
  }
  if (s.state === 'pending') return 'No confirmed date yet. We never count an unknown date as open.'
  if (s.state === 'course') return 'Each course sets its own dates. Check the course page.'
  return ''
}
