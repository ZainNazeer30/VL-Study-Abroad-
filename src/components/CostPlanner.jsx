import { useState } from 'react'
import { Link } from 'react-router-dom'
import Choices from './Choices'
import { AWARDS, LIVING, PLANS } from '../data/planner'

const euro = (n) => `€${Math.round(n).toLocaleString('en-GB')}`
const middle = ([a, b]) => Math.round((a + b) / 20) * 10

/** Works out a full year: tuition, room, food and the rest, with or without the main scholarship. */
export default function CostPlanner() {
  const [plan, setPlan] = useState(PLANS[0])
  const [level, setLevel] = useState('Master')
  const [rent, setRent] = useState(middle(PLANS[0].rent))
  const [wins, setWins] = useState(false)

  const choose = (e) => {
    const p = PLANS.find((x) => x.id === e.target.value)
    setPlan(p)
    setRent(middle(p.rent))
    if (!p.Bachelor) setLevel('Master')
  }

  const award = AWARDS[plan.country]
  const allowed = !award.masterOnly || level === 'Master'
  const funded = wins && allowed
  const living = LIVING[plan.country]
  const parts = [
    ['Tuition', funded && award.freeTuition ? 0 : plan[level], '#ffc532'],
    ['Room', rent * 12, '#7f9bff'],
    ['Food', living.food * 12, '#4fd092'],
    ['Bus, phone, books', living.other * 12, '#ff9b73'],
  ]
  const cost = parts.reduce((n, p) => n + p[1], 0)
  const pay = Math.max(0, cost - (funded ? award.amount : 0))

  return (
    <div className="planner">
      <div className="planner-form">
        <label className="field">
          University
          <select value={plan.id} onChange={choose}>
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
        {plan.Bachelor && (
          <Choices
            name="planner-level"
            legend="Level"
            options={[
              ['Bachelor', 'Bachelor'],
              ['Master', 'Master'],
            ]}
            value={level}
            set={setLevel}
          />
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
            onChange={(e) => setWins(e.target.checked)}
          />
          {award.label}
        </label>
        <p className="m-0 text-base text-slate">
          {allowed ? award.note : 'Eiffel is only for Master and PhD students.'}
        </p>
      </div>

      <div className="planner-result" aria-live="polite">
        <div>
          <p>{funded ? 'You need for one year' : 'One year costs about'}</p>
          <strong className="planner-total">{euro(pay)}</strong>
          <p>
            {funded
              ? `The year costs about ${euro(cost)} and the scholarship pays ${euro(Math.min(cost, award.amount))}${pay ? '' : ' of it'}.`
              : `That is about ${euro(pay / 12)} a month, with tuition.`}
          </p>
        </div>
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
                <dd>{amount ? euro(amount) : 'Free'}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="on-navy text-base">
          An estimate for 2026/27. Flights, visa and the first deposit are extra.{' '}
          <Link to="/blog/cost-of-studying-in-italy-and-france" className="link whitespace-nowrap">
            How we count it
          </Link>
        </p>
      </div>
    </div>
  )
}
