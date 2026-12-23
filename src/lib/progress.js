// "My progress" for the AI coach. Kept only in this browser (localStorage), never sent anywhere.
// It keeps numbers, the words practised and the kind of mistake (for example "Past tense"), but never
// recordings or what the student said. The student can delete it at any time.
const KEY = 'vl-coach-progress'
const EMPTY = { sessions: [], vocab: [], mistakes: {}, goal: '' }

export function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved && typeof saved === 'object') return { ...EMPTY, ...saved }
  } catch {
    // Nothing saved, or private browsing.
  }
  return { ...EMPTY }
}

function save(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // Private browsing: progress lasts for this visit.
  }
}

/** The kind of mistake a correction was about, from its short reason. Never the student's words. */
export function mistakeKind(why = '') {
  const w = why.toLowerCase()
  if (/present perfect|have been|has been|since|for \d/.test(w)) return 'Present perfect'
  if (/past|yesterday|last (week|year|night)|ago|-ed\b/.test(w)) return 'Past tense'
  if (/article|\b(a|an|the)\b ?(before|is needed|not)/.test(w)) return 'Articles (a, an, the)'
  if (/preposition|\b(in|on|at) (the|a)\b/.test(w)) return 'Prepositions'
  if (/plural|singular/.test(w)) return 'Singular and plural'
  if (/word order|order of/.test(w)) return 'Word order'
  if (/agree|subject|verb|tense|-ing|infinitive/.test(w)) return 'Verb forms'
  if (/word|vocabulary|natural|more common|phrase/.test(w)) return 'Word choice'
  return 'Other grammar'
}

export function saveSession({ mode, seconds, turns, corrections = [], words = [], next = '' }) {
  const p = loadProgress()
  p.sessions = [...p.sessions, { at: Date.now(), mode, seconds: Math.round(seconds), turns, next }].slice(
    -100,
  )
  for (const why of corrections) {
    const kind = mistakeKind(why)
    p.mistakes[kind] = (p.mistakes[kind] || 0) + 1
  }
  const known = new Set(p.vocab.map((v) => v.word.toLowerCase()))
  for (const w of words) {
    if (w?.word && !known.has(w.word.toLowerCase())) {
      p.vocab.push({ word: w.word, meaning: w.meaning || '' })
      known.add(w.word.toLowerCase())
    }
  }
  p.vocab = p.vocab.slice(-150)
  save(p)
  return p
}

export function setGoal(goal) {
  const p = loadProgress()
  p.goal = String(goal || '').slice(0, 200)
  save(p)
  return p
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing to remove
  }
  return { ...EMPTY }
}

const WEEK = 7 * 86_400_000

/** Totals and this week against last week. */
export function progressSummary(p = loadProgress(), now = Date.now()) {
  const minutes = (list) => Math.round(list.reduce((n, s) => n + (s.seconds || 0), 0) / 60)
  const thisWeek = p.sessions.filter((s) => now - s.at < WEEK)
  const lastWeek = p.sessions.filter((s) => now - s.at >= WEEK && now - s.at < 2 * WEEK)
  const mistakes = Object.entries(p.mistakes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
  const lastNext = [...p.sessions].reverse().find((s) => s.next)?.next || ''
  return {
    sessions: p.sessions.length,
    minutes: minutes(p.sessions),
    words: p.vocab.length,
    thisWeek: { sessions: thisWeek.length, minutes: minutes(thisWeek) },
    lastWeek: { sessions: lastWeek.length, minutes: minutes(lastWeek) },
    mistakes,
    next: lastNext || (mistakes[0] ? `Practise ${mistakes[0][0].toLowerCase()} with the grammar coach` : ''),
  }
}
