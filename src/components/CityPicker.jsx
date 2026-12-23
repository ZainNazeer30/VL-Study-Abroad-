import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CITIES } from '../data/cities'
import { IMAGES } from '../data/images'
import { UNIVERSITIES, feesYearOf } from '../data/universities'
import { resolveStatus } from '../lib/rounds'
import { useChoice } from '../lib/choice'
import RoundStatus from './RoundStatus'
import { slugify } from '../lib/slug'
import { unsplashCrop } from '../lib/unsplash'
import { useToday } from '../hooks/useToday'

const BY_NAME = Object.fromEntries(UNIVERSITIES.map((u) => [u.name, u]))

/** The first screen: choose a city, see it, and get the facts for its university. */
export default function CityPicker({ children }) {
  const today = useToday()
  const [shown, setShown] = useState(0)
  const [before, setBefore] = useState(null)
  const { choice, update } = useChoice()
  // A university chosen anywhere on the page (or before the back button) shows its city here.
  const chosen = CITIES.findIndex((c) => c.university === choice.university)
  const now = chosen >= 0 ? chosen : shown
  const city = CITIES[now]
  const uni = BY_NAME[city.university]
  const status = resolveStatus(uni, today, { level: choice.degree })

  // Choosing a city is a real choice: the calendar, the cost planner and the call link follow it.
  const pick = (i) => {
    update({ university: CITIES[i].university })
    if (i === now) return
    setBefore(now)
    setShown(i)
  }

  return (
    <section className="cities">
      <div
        className="cities-photo"
        style={{
          '--ph-a': city.ph[0],
          '--ph-b': city.ph[1],
          '--ph-c': city.ph[2],
          '--ph-d': city.ph[3],
        }}
      >
        {before !== null && <CityPhoto key={`${before}-old`} city={CITIES[before]} />}
        <CityPhoto key={now} city={city} />
      </div>

      <div className="cities-intro">{children}</div>

      <div className={`ticket ${uni.country === 'Italy' ? 'is-italy' : 'is-france'}`} aria-live="polite">
        <div key={city.name} className="ticket-body">
          <div className="flex items-start justify-between gap-3">
            <h2>{city.name}</h2>
            <span className="flag-dot">{uni.country}</span>
          </div>
          <p className="ticket-uni">{uni.name}</p>
          <dl>
            <div>
              <dt>Tuition a year, {feesYearOf(uni)}</dt>
              <dd>{city.fee}</dd>
            </div>
            <div>
              <dt>{choice.degree ? `${choice.degree} applications` : 'Applications'}</dt>
              <dd>
                <RoundStatus status={status} scope={false} />
              </dd>
            </div>
          </dl>
          <p className="ticket-scope">{ticketNote(status, choice.degree)}</p>
          <Link to={`/universities/${slugify(uni.name)}`} className="btn-dark w-full">
            Check fees, entry rules and dates
          </Link>
        </div>
      </div>

      <ul className="city-strip" aria-label="Choose a city">
        {CITIES.map((c, i) => (
          <li key={c.name}>
            <button
              type="button"
              aria-pressed={i === now}
              onClick={() => pick(i)}
              style={{ '--ph': c.ph[4] }}
            >
              <img
                src={unsplashCrop(IMAGES[c.photo].src, 200, 266, c.x)}
                alt=""
                width="200"
                height="266"
                // Small and below the main photo: let the main photo load first.
                loading="lazy"
                fetchPriority="low"
                decoding="async"
              />
              <span>{c.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

// Says which degree a date is for, or asks for the degree when we do not know it yet.
function ticketNote(status, degree) {
  if (status.state === 'open' || status.state === 'opens') {
    const what = status.scope.charAt(0).toUpperCase() + status.scope.slice(1)
    return `${what}${degree ? '' : '. Choose your degree below to check yours'}.`
  }
  if (status.state === 'closed' && status.route)
    return `${status.route} round. Ask us about direct applications.`
  if (status.state === 'course') return 'Each course sets its own dates.'
  return degree ? `No confirmed ${degree} date yet.` : 'No confirmed date yet. Choose your degree below.'
}

// A tall crop for phones and a wide one for everything else.
function CityPhoto({ city }) {
  const { src, alt } = IMAGES[city.photo]
  const wide = (w) => `${unsplashCrop(src, w, Math.round(w * 0.6), 0.5)} ${w}w`
  const tall = (w) => `${unsplashCrop(src, w, Math.round(w * 1.7), city.x)} ${w}w`
  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={[480, 800, 1080].map(tall).join(', ')} sizes="100vw" />
      <img
        src={unsplashCrop(src, 1600, 960)}
        srcSet={[1024, 1600, 2200].map(wide).join(', ')}
        sizes="100vw"
        alt={alt}
        fetchPriority="high"
      />
    </picture>
  )
}
