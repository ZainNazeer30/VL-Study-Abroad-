// Checks the cost planner's sums (src/data/planner.js). Run with `npm run check-planner`.
import assert from 'node:assert/strict'
import { PLANS, yearCost } from '../src/data/planner.js'

const plan = (name) => PLANS.find((p) => p.name === name)
const sum = (name, level, rent) => yearCost({ plan: plan(name), level, rent, country: plan(name).country })
let n = 0
const check = (what, fn) => {
  fn()
  n++
  console.log(`ok ${n} ${what}`)
}

check('Sorbonne Master at €750 rent: €17,570 a year, the case from the audit', () => {
  const r = sum('Sorbonne University', 'Master', 750)
  assert.equal(r.tuition, 3950)
  assert.equal(r.total, 3950 + 750 * 12 + (230 + 155) * 12) // 17,570
  assert.equal(r.total, 17570)
})

check('Eiffel is shown twice: still paying tuition, and with the enrolment fee waived', () => {
  const r = sum('Sorbonne University', 'Master', 750)
  const by = Object.fromEntries(r.scenarios.map((x) => [x.id, x.pay]))
  assert.equal(by.none, 17570)
  assert.equal(by.allowance, 17570 - 14400) // 3,170, as the audit found
  assert.equal(by['allowance-waiver'], 0) // 13,620 of living costs is less than 14,400
})

check('Eiffel is never offered for a Bachelor', () => {
  const r = sum('Sorbonne University', 'Bachelor', 750)
  assert.equal(r.eligible, false)
  assert.deepEqual(
    r.scenarios.map((x) => x.id),
    ['none'],
  )
})

check('Sciences Po sets its own fees, so no waiver scenario is shown', () => {
  const r = sum('Sciences Po', 'Master', 750)
  // 2027/28, the year a September 2027 student pays, from src/data/fees.js
  assert.equal(r.tuition, 20900)
  assert.equal(plan('Sciences Po').feesYear, '2027/28')
  assert.deepEqual(
    r.scenarios.map((x) => x.id),
    ['none', 'allowance'],
  )
})

check('DSU at Bologna: with tuition paid, and with tuition waived', () => {
  const r = sum('University of Bologna', 'Master', 380)
  const living = 380 * 12 + (200 + 120) * 12
  const by = Object.fromEntries(r.scenarios.map((x) => [x.id, x.pay]))
  assert.equal(by.none, 1357 + living)
  assert.equal(by.allowance, 1357 + living - 7171)
  assert.equal(by['allowance-waiver'], living - 7171)
})

check('a range counts the top of it, and an unknown fee is never 0', () => {
  assert.equal(sum('Sapienza University of Rome', 'Bachelor', 500).tuition, 1500)
  const torino = sum('Politecnico di Torino', 'Master', 400)
  assert.equal(torino.eligible, false)
  assert.deepEqual(
    torino.scenarios.map((x) => x.id),
    ['none'],
  )
})

check('no scenario is ever below zero', () => {
  for (const p of PLANS) {
    for (const level of p.lvl) {
      for (const rent of p.rent) {
        for (const x of yearCost({ plan: p, level, rent, country: p.country }).scenarios)
          assert.ok(x.pay >= 0)
      }
    }
  }
})

check('the waived case says which fee it assumes waived, and other plans keep their own year', () => {
  const sorbonne = sum('Sorbonne University', 'Master', 750).scenarios.find(
    (x) => x.id === 'allowance-waiver',
  )
  assert.equal(sorbonne.label, 'With Eiffel and enrolment fees waived')
  const bologna = sum('University of Bologna', 'Master', 380).scenarios.find(
    (x) => x.id === 'allowance-waiver',
  )
  assert.equal(bologna.label, 'With DSU and tuition waived')
  assert.equal(plan('Sorbonne University').feesYear, '2026/27')
})

check('a Sciences Po Bachelor uses the 2027/28 fee too', () => {
  assert.equal(sum('Sciences Po', 'Bachelor', 750).tuition, 15090)
})

console.log(`\nALL ${n} PLANNER CHECKS PASSED`)
