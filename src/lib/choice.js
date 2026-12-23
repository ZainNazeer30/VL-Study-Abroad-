// What the student has chosen so far (country, degree, university, intake), shared by the home page
// picker, the calendar, the cost planner and the links to /contact and /apply. Only study choices are
// kept, never a name, number or marks. It lives in sessionStorage so the back button keeps it.
import { createContext, useContext, useState } from 'react'
import { UNIVERSITIES } from '../data/universities.js'
import { DEFAULT_INTAKE } from './rounds.js'
import { slugify } from './slug.js'

export const KEY = 'vl-choice'
export const EMPTY = { country: '', degree: '', university: '', intake: DEFAULT_INTAKE, note: '' }
const BY_NAME = Object.fromEntries(UNIVERSITIES.map((u) => [u.name, u]))
export const ChoiceContext = createContext(null)
// What the student was reading, carried in the address only (never stored). Known values only.
export const TOPICS = { scholarships: 'Scholarships' }

export function read() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    return saved && typeof saved === 'object' ? { ...EMPTY, ...clean(saved), note: '' } : EMPTY
  } catch {
    return EMPTY
  }
}

// Drops anything that is not one of our own values, so a stale or edited entry cannot break a page.
function clean(c) {
  return {
    country: ['Italy', 'France'].includes(c.country) ? c.country : '',
    degree: ['Bachelor', 'Master'].includes(c.degree) ? c.degree : '',
    university: BY_NAME[c.university] ? c.university : '',
    intake: c.intake === DEFAULT_INTAKE ? c.intake : DEFAULT_INTAKE,
  }
}

/**
 * Applies a change and keeps the choice consistent. A university fixes the country. A new country or
 * degree that the chosen university does not match clears the university and says why in `note`.
 */
export function nextChoice(now, patch) {
  const next = { ...now, ...patch, note: '' }
  const uni = BY_NAME[next.university]
  if (patch.university && uni) {
    next.country = uni.country
    if (next.degree && !uni.lvl.includes(next.degree)) {
      next.note = `${uni.name} has no ${next.degree} we list, so the degree was cleared.`
      next.degree = ''
    }
    return next
  }
  if (uni && patch.country && patch.country !== uni.country) {
    next.note = `${uni.name} is in ${uni.country}, so we cleared it. Choose a university in ${patch.country}.`
    next.university = ''
  } else if (uni && patch.degree && !uni.lvl.includes(patch.degree)) {
    next.note = `${uni.name} has no ${patch.degree} in our list, so we cleared it.`
    next.university = ''
  }
  return next
}

/** { choice, update, reset }. Outside the provider it still works, for this component only. */
export function useChoice() {
  const shared = useContext(ChoiceContext)
  const [own, setOwn] = useState(EMPTY)
  return (
    shared || {
      choice: own,
      update: (patch) => setOwn((now) => nextChoice(now, patch)),
      reset: () => setOwn(EMPTY),
    }
  )
}

// What a page itself is about, for its booking buttons. A page with its own context (a country, a
// university, a degree list, the scholarship guide, some articles) always passes that; other pages
// pass the choice made in the home picker.
const ARTICLE_CONTEXT = {
  'italy-student-visa-from-pakistan': { country: 'Italy' },
  'france-student-visa-from-pakistan': { country: 'France' },
  'dsu-scholarship-italy-for-pakistani-students': { country: 'Italy', topic: 'scholarships' },
  'eiffel-scholarship-france-for-pakistani-students': {
    country: 'France',
    degree: 'Master',
    topic: 'scholarships',
  },
  'fully-funded-scholarships-for-pakistani-students': { topic: 'scholarships' },
}
const BY_SLUG = Object.fromEntries(UNIVERSITIES.map((u) => [slugify(u.name), u]))

/** The context of a page: { country, degree, university, topic }, or {} when the page has none. */
export function pageChoice(pathname = '/') {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/italy') return { country: 'Italy' }
  if (path === '/france') return { country: 'France' }
  if (path === '/universities/bachelors') return { degree: 'Bachelor' }
  if (path === '/universities/masters') return { degree: 'Master' }
  if (path === '/scholarships') return { topic: 'scholarships' }
  const uni = path.startsWith('/universities/') && BY_SLUG[path.slice('/universities/'.length)]
  if (uni) return { country: uni.country, university: uni.name }
  if (path.startsWith('/blog/')) return ARTICLE_CONTEXT[path.slice('/blog/'.length)] || {}
  return {}
}

/**
 * The choice a booking button on this page should carry: the page's own context, plus whatever the
 * student chose in the home picker that does not contradict it.
 */
export function ctaChoice(pathname, stored = EMPTY) {
  const page = pageChoice(pathname)
  if (!page.country && !page.degree && !page.university && !page.topic) return stored
  let c = { ...stored, note: '' }
  if (page.university) c = nextChoice(c, { university: page.university })
  if (page.country) c = nextChoice(c, { country: page.country })
  if (page.degree) c = nextChoice(c, { degree: page.degree })
  return { ...c, topic: page.topic || '' }
}

/** /contact or /apply with the study choices in the address. Unset values are left out. */
export function withChoice(path, c = {}) {
  const q = new URLSearchParams()
  if (c.country) q.set('destination', c.country)
  if (c.degree) q.set('degree', c.degree)
  if (c.university) q.set('university', c.university)
  if (c.intake && (c.country || c.degree || c.university)) q.set('intake', c.intake)
  if (TOPICS[c.topic]) q.set('topic', c.topic)
  const s = q.toString()
  return s ? `${path}?${s}` : path
}

/** Reads the study choices and topic back from an address, keeping only values we know. */
export function choiceFromSearch(search) {
  const q = new URLSearchParams(search)
  const topic = q.get('topic') || ''
  return {
    ...clean({
      country: q.get('destination') || '',
      degree: q.get('degree') || '',
      university: q.get('university') || '',
      intake: q.get('intake') || DEFAULT_INTAKE,
    }),
    topic: TOPICS[topic] ? topic : '',
  }
}
