import { useState } from 'react'
import { Link } from 'react-router-dom'
import Choices from './Choices'
import { EXAMPLE, LIVING, PLANS, yearCost } from '../data/planner'
import { track } from '../lib/track'
import { useChoice, withChoice } from '../lib/choice'

const euro = (n) => `€${Math.round(n).toLocaleString('en-GB')}`
const middle = ([a, b]) => Math.round((a + b) / 20) * 10
const VISA_GUIDE = {
  Italy: '/blog/italy-student-visa-from-pakistan',
  France: '/blog/france-student-visa-from-pakistan',
}

/**
 * One year: tuition, room, food and the rest. It follows the university and degree chosen anywhere on
 * the home page, never swaps in another university, and shows no total when a fee is unknown.
 */
export default function CostPlanner() {
  const { choice, update } = useChoice()
  const example = !choice.university
  const plan = PLANS.find((p) => p.name === (choice.university || EXAMPLE.university))
  const level = choice.degree || (example ? EXAMPLE.degree : plan.lvl.length === 1 ? plan.lvl[0] : '')
  // A new university resets the rent, and a new country resets the scholarship, which belongs to one
  // country. Each value remembers what it was set for, so nothing carries over by mistake.
  const [rentFor, setRentFor] = useState({ id: '', value: 0 })
  const [winsFor, setWinsFor] = useState('')
  const rent = rentFor.id === plan.id ? rentFor.value : middle(plan.rent)
  const setRent = (value) => setRentFor({ id: plan.id, value })
  const wins = winsFor === plan.country
  const setWins = (on) => setWinsFor(on ? plan.country : '')

  const fee = level ? plan.tuition[level] : undefined // [lowest, highest], null (no figure) or undefined
  const living = LIVING[plan.country]
  const {
    tuition,
    livingYear,
    total: cost,
    award,
    eligible: allowed,
    scenarios,
  } = yearCost({
    plan,
    level,
    rent,
    country: plan.country,
  })
  const funded = wins && allowed
  const parts = [
    ['Tuition', tuition, '#ffc532'],
    ['Room', rent * 12, '#7f9bff'],
    ['Food', living.food * 12, '#4fd092'],
    ['Bus, phone, books', living.other * 12, '#ff9b73'],
  ]
  const ask = withChoice('/contact', { university: plan.name, country: plan.country, degree: level })

  return (
    <div className="planner">
      <div className="planner-form">
        <label className="field">
          University
          <select
            value={example ? '' : plan.id}
            onChange={(e) => {
              const chosen = PLANS.find((p) => p.id === e.target.value)
              update({ university: chosen?.name || '' })
              track(
                'tool_use',
                { tool: 'cost_planner', action: 'choose_university', country: chosen?.country },
                { once: 'planner:choose' },
              )
            }}
          >
            <option value="">Choose a university</option>
            {['Italy', 'France'].map((c) => (
              <optgroup key={c} label={c}>
                {PLANS.filter((p) => p.country === c).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {choice.note && (
          <p className="planner-note" role="status">
            {choice.note}
          </p>
        )}
        {plan.lvl.length > 1 ? (
          <Choices
            name="planner-level"
            legend="Degree level"
            options={plan.lvl.map((l) => [l, l])}
            value={example && !choice.degree ? '' : level}
            set={(degree) => update({ degree, ...(example ? { university: plan.name } : {}) })}
          />
        ) : (
          <p className="m-0 text-base">
            <b>Degree level:</b> {plan.lvl[0]} only
          </p>
        )}
        <div>
          <label htmlFor="planner-rent" className="planner-room">
            Room in {plan.city} <b>{euro(rent)} a month</b>
          </label>
          <input
            id="planner-rent"
            type="range"
            min={plan.rent[0]}
            max={plan.rent[1]}
            step="10"
            value={rent}
            onChange={(e) => setRent(Number(e.target.value))}
          />
        </div>
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={funded}
            disabled={!allowed}
            onChange={(e) => {
              setWins(e.target.checked)
              if (e.target.checked)
                track(
                  'tool_use',
                  { tool: 'cost_planner', action: 'scholarship', country: plan.country, degree: level },
                  { once: `planner:scholarship:${plan.country}` },
                )
            }}
          />
          Also show what happens if I win {award.name}
        </label>
        <p className="m-0 text-base text-slate">
          {award.masterOnly && level !== 'Master'
            ? 'Eiffel is only for Master and PhD students.'
            : `It pays ${award.pays}. ${award.note}`}
        </p>
      </div>

      <div className="planner-result" aria-live="polite">
        <div>
          <p className="planner-for">
            {example && <span className="planner-tag">Example</span>}
            {plan.name}
            {level ? `, ${level}` : ''}. Tuition for {plan.feesYear}, in euros, without a scholarship.
          </p>
          {!level ? (
            <>
              <strong className="planner-total is-small">Choose Bachelor or Master</strong>
              <p>The tuition depends on the degree.</p>
            </>
          ) : fee ? (
            <>
              <p>One year costs about</p>
              <strong className="planner-total">{euro(cost)}</strong>
              <p>
                About {euro(cost / 12)} a month.
                {fee[0] !== fee[1]
                  ? ` Tuition here is ${euro(fee[0])} to ${euro(fee[1])}, so we count the top of the range.`
                  : ''}
                {plan.about ? ' The tuition is a rounded figure.' : ''}
              </p>
            </>
          ) : (
            <>
              <strong className="planner-total is-small">No tuition figure for this choice</strong>
              <p>
                {plan.feesNote || `${plan.name} does not publish one fee for this degree.`} Without tuition, a
                year of rent, food and transport in {plan.city} is about {euro(livingYear)}.
              </p>
              <p className="on-navy flex flex-wrap gap-x-5">
                <Link to={ask} className="link">
                  Ask us about {plan.name}
                </Link>
              </p>
            </>
          )}
        </div>
        {fee && (
          <div>
            <div className="planner-bar" aria-hidden="true">
              {parts.map(([name, amount, color]) =>
                amount ? <span key={name} style={{ flexGrow: amount, background: color }} /> : null,
              )}
            </div>
            <dl className="planner-key">
              {parts.map(([name, amount, color]) => (
                <div key={name}>
                  <i style={{ background: color }} />
                  <dt>{name}</dt>
                  <dd>{euro(amount)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {funded && (
          <div className="planner-award">
            <p className="m-0">
              <b>If you win {award.name}</b>, the estimated cost left for the year, for the costs above:
            </p>
            <dl className="planner-scenarios">
              {scenarios.map((x) => (
                <div key={x.id}>
                  <dt>{x.label}</dt>
                  <dd>{euro(x.pay)}</dd>
                </div>
              ))}
            </dl>
            {scenarios.some((x) => !x.pay) && (
              <p className="m-0 text-base">
                €0 means the scholarship could cover the tuition, rent, food and transport above. Flights,
                visa costs, the deposit for a room and personal spending still have to be paid. Studying
                abroad does not become free.
              </p>
            )}
            <p className="m-0 text-base">
              {scenarios.some((x) => x.id === 'allowance-waiver')
                ? award.waiver.text
                : `${plan.name} sets its own fees, so this does not assume any fee waiver.`}
            </p>
            <p className="m-0 text-base">
              {award.timing} So you need money of your own for the first months: deposit, first rent, travel
              and fees due at enrolment. A scholarship is never certain, so plan with the amount without one.
            </p>
          </div>
        )}
        <p className="on-navy text-base">
          Not included: flights, visa fees and the first deposit for a room. Fees can change for{' '}
          {choice.intake === 'Sep 2027' ? 'September 2027' : choice.intake}. The money you must show for the
          visa is a separate rule: it is what the embassy wants to see in the account before you apply, even
          if you win a scholarship, not what the year costs.{' '}
          <Link to={VISA_GUIDE[plan.country]} className="link whitespace-nowrap">
            See the visa guide
          </Link>
          .{' '}
          <Link to="/blog/cost-of-studying-in-italy-and-france" className="link whitespace-nowrap">
            How we count it
          </Link>
        </p>
      </div>
    </div>
  )
}
