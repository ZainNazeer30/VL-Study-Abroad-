// Checks src/lib/rounds.js with the clock fixed to 23 December 2026 (the day of the UX audit).
// Run with `npm run check-rounds`. No browser needed.
import assert from 'node:assert/strict'
import { UNIVERSITIES } from '../src/data/universities.js'
import { calendarRows, resolveStatus, roundsFor } from '../src/lib/rounds.js'

const TODAY = '2026-12-23'
const by = Object.fromEntries(UNIVERSITIES.map((u) => [u.name, u]))
const status = (name, choice = {}, today = TODAY) => resolveStatus(by[name], today, choice)
let n = 0
const check = (what, fn) => {
  fn()
  n++
  console.log(`ok ${n} ${what}`)
}

// The directory's "open now" filter, written the way the page uses it.
const openNow = (choice) =>
  UNIVERSITIES.filter(
    (u) =>
      (!choice.country || u.country === choice.country) &&
      (!choice.level || u.lvl.includes(choice.level)) &&
      resolveStatus(u, TODAY, choice).open,
  ).map((u) => u.name)

// Sciences Po without its Bachelor round: the Master round must not make it look open for a Bachelor.
const masterOnly = {
  ...by['Sciences Po'],
  windows: by['Sciences Po'].windows.filter((w) => !w.lvl.includes('Bachelor')),
}

check('France + Bachelor + open: only Sciences Po, through its own Bachelor round', () => {
  assert.deepEqual(openNow({ country: 'France', level: 'Bachelor' }), ['Sciences Po'])
  const s = status('Sciences Po', { level: 'Bachelor' })
  assert.equal(s.state, 'open')
  assert.equal(s.round.closes, '2027-03-01')
  assert.match(s.scope, /Bachelor/)
})

check('the Master round alone never opens a Bachelor (fixture without the Bachelor round)', () => {
  assert.equal(resolveStatus(masterOnly, TODAY, { level: 'Bachelor' }).state, 'pending')
})

check('France + Master shows the Sciences Po window with its scope', () => {
  const s = status('Sciences Po', { level: 'Master' })
  assert.equal(s.state, 'open')
  assert.equal(s.round.closes, '2027-02-21')
  assert.match(s.scope, /most programmes/)
  assert.ok(openNow({ country: 'France', level: 'Master' }).includes('Sciences Po'))
})

check('with no degree chosen, the Sciences Po date still says which courses it is for', () => {
  const s = status('Sciences Po')
  assert.equal(s.open, true)
  assert.match(s.scope, /Master/)
})

check('the old mismatch comes back if the round is wrongly given to Bachelors (fixture)', () => {
  const wrong = {
    ...masterOnly,
    windows: masterOnly.windows.map((w) => ({ ...w, lvl: ['Bachelor', 'Master'] })),
  }
  assert.equal(resolveStatus(wrong, TODAY, { level: 'Bachelor' }).open, true)
})

check('a real Bachelor round added in a test does show up', () => {
  const u = {
    ...masterOnly,
    windows: [
      ...masterOnly.windows,
      { for: 'Bachelor, test round', lvl: ['Bachelor'], opens: '2026-11-01', closes: '2027-01-15' },
    ],
  }
  const s = resolveStatus(u, TODAY, { level: 'Bachelor' })
  assert.equal(s.state, 'open')
  assert.equal(s.scope, 'Bachelor, test round')
})

check('Milan: the Architecture and Design date never opens Engineering early', () => {
  const eng = status('Politecnico di Milano', { level: 'Master', subject: 'Engineering' })
  assert.equal(eng.state, 'opens')
  assert.equal(eng.round.opens, '2027-01-12')
  const design = status('Politecnico di Milano', { level: 'Master', subject: 'Design' })
  assert.equal(design.state, 'open')
  assert.match(design.scope, /Architecture and Design/)
})

check("Côte d'Azur: a single MSc date does not open every degree", () => {
  for (const level of ['Bachelor', 'Master'])
    assert.equal(status("Université Côte d'Azur", { level }).open, false)
  assert.equal(status("Université Côte d'Azur").state, 'course')
})

check('Torino Bachelor has no date, so it is pending, never open', () => {
  assert.equal(status('Politecnico di Torino', { level: 'Bachelor' }).state, 'pending')
  assert.equal(status('Politecnico di Torino', { level: 'Master' }).state, 'open')
})

check('Padua shows that its open round is for some courses only', () => {
  const s = status('University of Padua', { level: 'Bachelor' })
  assert.equal(s.open, true)
  assert.equal(s.part, true)
})

check('opening and closing days count as open, the day after does not', () => {
  assert.equal(status('Politecnico di Torino', { level: 'Master' }, '2026-12-18').state, 'open')
  assert.equal(status('Politecnico di Torino', { level: 'Master' }, '2026-12-17').state, 'opens')
  assert.equal(status('Politecnico di Torino', { level: 'Master' }, '2027-01-28').state, 'open')
  // Between the first and second call the next round is shown
  const gap = status('Politecnico di Torino', { level: 'Master' }, '2027-02-10')
  assert.equal(gap.state, 'opens')
  assert.equal(gap.round.opens, '2027-03-01')
  assert.equal(status('Politecnico di Torino', { level: 'Master' }, '2027-04-01').state, 'closed')
})

check('overlapping rounds: the one that closes first is shown, both are listed', () => {
  const s = status('University of Padua', { level: 'Master' }, '2027-01-10')
  assert.equal(s.rounds.filter((w) => w.state === 'open').length, 2)
  assert.equal(s.round.closes, '2027-03-01')
})

check('a closed Campus France route says it is closed for that route only', () => {
  const s = status('Sorbonne University', { level: 'Bachelor' })
  assert.equal(s.state, 'closed')
  assert.equal(s.route, 'Campus France Pakistan')
})

check('another intake gets no rounds at all, so nothing is open', () => {
  assert.equal(roundsFor(by['Politecnico di Torino'], { level: 'Master', intake: 'Feb 2027' }).length, 0)
  assert.equal(status('Politecnico di Torino', { level: 'Master', intake: 'Feb 2027' }).open, false)
})

check('unknown dates are never open, whatever the day', () => {
  for (const name of ['University of Bologna', 'Sapienza University of Rome', 'Université Paris-Saclay']) {
    for (const day of ['2026-01-01', TODAY, '2027-06-01']) assert.equal(status(name, {}, day).open, false)
  }
  assert.equal(status('Sapienza University of Rome').state, 'pending')
  assert.equal(status('University of Bologna').state, 'course')
})

check('a degree the university does not teach is never open', () => {
  assert.equal(status('Université Paris-Saclay', { level: 'Bachelor' }).state, 'none')
})

check('the calendar agrees with the directory for every country and degree', () => {
  for (const country of ['', 'Italy', 'France']) {
    for (const level of ['Bachelor', 'Master']) {
      const rows = calendarRows(UNIVERSITIES, TODAY, { country, level })
      for (const { university, left } of rows.open) {
        const s = resolveStatus(university, TODAY, { level })
        assert.ok(s.open || s.state === 'opens', `${university.name} ${level}`)
        assert.ok(left.every((w) => w.lvl.includes(level)))
      }
      for (const u of rows.closed) assert.equal(resolveStatus(u, TODAY, { level }).state, 'closed')
    }
  }
  // France + Bachelor: Sciences Po's own Bachelor round, and nothing borrowed from a Master round
  const fr = calendarRows(UNIVERSITIES, TODAY, { country: 'France', level: 'Bachelor' })
  assert.deepEqual(
    fr.open.map((r) => r.university.name),
    ['Sciences Po'],
  )
  assert.ok(fr.open[0].left.every((w) => w.lvl.includes('Bachelor')))
})

check('every round in the data has a source, a check date and a known degree', () => {
  for (const u of UNIVERSITIES) {
    for (const w of roundsFor(u, { intake: '' })) {
      assert.ok(w.source?.startsWith('https://'), u.name)
      assert.ok(w.checked)
      assert.ok(
        w.lvl.every((l) => u.lvl.includes(l)),
        `${u.name}: ${w.for}`,
      )
      assert.ok(w.opens <= w.closes, `${u.name}: ${w.for}`)
    }
    if (!u.windows.length)
      assert.ok(['pending', 'course'].includes(u.datesState), `${u.name} needs datesState`)
  }
})

console.log(`\nALL ${n} ROUND CHECKS PASSED`)
