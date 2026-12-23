import { Link } from 'react-router-dom'
import Choices from './Choices'
import { Container } from './ui'
import { UNIVERSITIES, DATES_CHECKED } from '../data/universities'
import { daysBetween, monthsBetween, shortDate } from '../lib/dates'
import { calendarRows } from '../lib/rounds'
import { useChoice } from '../lib/choice'
import { slugify } from '../lib/slug'
import { useToday } from '../hooks/useToday'

const LEVELS = [
  ['Bachelor', 'Bachelor'],
  ['Master', 'Master'],
]
const COUNTRIES = [
  ['', 'Both'],
  ['Italy', 'Italy'],
  ['France', 'France'],
]

const to = (u) => `/universities/${slugify(u.name)}`
const countryClass = (u) => (u.country === 'Italy' ? 'is-italy' : 'is-france')

/** Every round that is still open, drawn against the months. `country` fixes it to one country. */
export default function ApplicationCalendar({ id = 'open-now', country: only, title, intro }) {
  const today = useToday()
  // The degree and country are shared with the city picker and the cost planner.
  const { choice, update } = useChoice()
  const level = choice.degree || 'Master'
  const chosen = choice.country
  const setLevel = (degree) => update({ degree })
  const setChosen = (country) => update({ country })
  const { open, waiting, closed } = calendarRows(UNIVERSITIES, today, { country: only || chosen, level })

  const last =
    open
      .flatMap((r) => r.left.map((w) => w.closes))
      .sort()
      .at(-1) || today
  const months = monthsBetween(today, last)
  const total = months.reduce((n, m) => n + m.days, 0)
  const at = (iso) => (Math.min(total, Math.max(0, daysBetween(months[0].start, iso))) / total) * 100

  return (
    <section id={id} className="section">
      <Container>
        <div className="section-head">
          <h2>{title}</h2>
          <p>{intro}</p>
        </div>

        <div className="calendar-filters">
          <Choices
            name={`${id}-level`}
            legend="I want to do a"
            options={LEVELS}
            value={level}
            set={setLevel}
          />
          {!only && (
            <Choices
              name={`${id}-country`}
              legend="Country"
              options={COUNTRIES}
              value={chosen}
              set={setChosen}
            />
          )}
        </div>

        {open.length > 0 ? (
          <div className="calendar">
            <div className="calendar-months" aria-hidden="true">
              {months.map((m) => (
                <span key={m.start} style={{ width: `${(m.days / total) * 100}%` }}>
                  {m.label}
                </span>
              ))}
            </div>
            <ul className="calendar-rows">
              <li className="calendar-grid" aria-hidden="true">
                {months.map((m) => (
                  <i key={m.start} style={{ width: `${(m.days / total) * 100}%` }} />
                ))}
                <span className="calendar-today" style={{ left: `${at(today)}%` }}>
                  <b>Today</b>
                </span>
              </li>
              {open.map(({ university: u, left }) => (
                <li key={u.name} className={`calendar-row ${countryClass(u)}`}>
                  <Link to={to(u)}>
                    {u.name}
                    <small>
                      {u.city}, {u.country}
                    </small>
                  </Link>
                  <div>
                    {left.map((w) => (
                      <Lane key={w.for} round={w} at={at} today={today} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-xl">No confirmed open round matches this choice right now.</p>
        )}

        <div className="calendar-notes">
          {waiting.length > 0 && (
            <p>
              <b className="text-navy">No confirmed {level} date yet, or set by each course:</b>{' '}
              <Names list={waiting} />. Open the page to see what we know.
            </p>
          )}
          {closed.length > 0 && (
            <p>
              <b className="text-navy">Closed for this round:</b> <Names list={closed} />. The Campus France
              Pakistan round ended on 15 December 2026. Some schools take direct applications, so ask us.
            </p>
          )}
        </div>
        <p className="source-note">
          We checked these dates on the universities&apos; own pages on {DATES_CHECKED}. Some courses close
          earlier.
        </p>
      </Container>
    </section>
  )
}

function Lane({ round: w, at, today }) {
  const later = w.opens > today
  const start = at(later ? w.opens : today)
  const end = at(w.closes)
  const name = w.for.replace(/^Master, /, '')
  const days = daysBetween(today, w.closes)
  return (
    <div className="lane">
      <div
        className={`lane-bar ${later ? 'is-later' : ''}`}
        style={{ left: `${start}%`, width: `${end - start}%` }}
      >
        <span className="lane-left">{later ? `From ${shortDate(w.opens)}` : `${days} days`}</span>
      </div>
      <div className="lane-text" style={{ left: `${end}%` }}>
        <b>{name.charAt(0).toUpperCase() + name.slice(1)}</b>
        <span>
          {later ? `Opens ${shortDate(w.opens)}, closes` : 'Closes'} {shortDate(w.closes)}
        </span>
      </div>
    </div>
  )
}

function Names({ list }) {
  return list.map((u, i) => (
    <span key={u.name}>
      {i > 0 && (i === list.length - 1 ? ' and ' : ', ')}
      <Link to={to(u)}>{u.name}</Link>
    </span>
  ))
}
