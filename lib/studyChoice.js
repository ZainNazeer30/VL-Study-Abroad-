// Keeps a form's destination, degree and university consistent. Shared by the forms in the browser
// and by the server (lib/validateSubmission.js), so both apply the same rule:
// - a university fixes the destination: Sciences Po means France;
// - a destination or degree that the university does not match removes the university;
// - "Not sure yet" (or "Either") chosen by the student also removes it, since it is no longer a choice.
// A removed university is returned as `dropped`, so a form can keep it apart, as the page the student
// came from, without sending it as their preference.
import { UNIVERSITIES } from '../src/data/universities.js'

const BY_NAME = Object.fromEntries(UNIVERSITIES.map((u) => [u.name, u]))
const SPECIFIC = ['Italy', 'France']
const DEGREES = ['Bachelor', 'Master']

export const isUniversity = (name) => Boolean(BY_NAME[name])

/**
 * `values` has country, level and university. `changed` is the field the student just changed
 * ('country', 'level' or 'university'), or '' to only check (as the server does).
 * Returns { values, note, dropped }.
 */
export function reconcileChoice(values, changed = '') {
  const next = { ...values }
  const name = next.university || ''
  if (!name) return { values: next, note: '', dropped: '' }
  const uni = BY_NAME[name]
  if (!uni) return { values: { ...next, university: '' }, note: '', dropped: '' }

  const drop = (note) => ({ values: { ...next, university: '' }, note, dropped: name })

  if (changed === 'university' || !next.country) {
    // The university is the newest choice: it decides the destination.
    next.country = uni.country
    if (DEGREES.includes(next.level) && !uni.lvl.includes(next.level)) {
      return {
        values: { ...next, level: '' },
        note: `${name} has no ${next.level} in our list, so we cleared the degree.`,
        dropped: '',
      }
    }
    return { values: next, note: '', dropped: '' }
  }
  if (SPECIFIC.includes(next.country) && next.country !== uni.country) {
    return drop(`${name} is in ${uni.country}, so we removed it from your choice.`)
  }
  if (!SPECIFIC.includes(next.country) && changed === 'country') {
    return drop(`You are not sure of the country yet, so we removed ${name} from your choice.`)
  }
  if (DEGREES.includes(next.level) && !uni.lvl.includes(next.level)) {
    return drop(`${name} has no ${next.level} in our list, so we removed it from your choice.`)
  }
  return { values: next, note: '', dropped: '' }
}
