import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CITIES } from '../data/cities'
import { IMAGES } from '../data/images'
import { UNIVERSITIES } from '../data/universities'
import { universityStatus } from '../lib/dates'
import { slugify } from '../lib/slug'
import { unsplashCrop } from '../lib/unsplash'
import { useToday } from '../hooks/useToday'

const BY_NAME = Object.fromEntries(UNIVERSITIES.map((u) => [u.name, u]))

/** The first screen: choose a city, see it, and get the facts for its university. */
export default function CityPicker({ children }) {
  const today = useToday()
  const [now, setNow] = useState(0)
  const [before, setBefore] = useState(null)
  const city = CITIES[now]
  const uni = BY_NAME[city.university]

  const pick = (i) => {
    if (i === now) return
    setBefore(now)
    setNow(i)
  }

  return (
    <section className="cities">
      <div className="cities-photo">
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
              <dt>Tuition a year</dt>
              <dd>{city.fee}</dd>
            </div>
            <div>
              <dt>Applications</dt>
              <dd>{universityStatus(uni, today).text}</dd>
            </div>
          </dl>
          <Link to={`/universities/${slugify(uni.name)}`} className="btn-dark w-full">
            See what you need
          </Link>
        </div>
      </div>

      <ul className="city-strip" aria-label="Choose a city">
        {CITIES.map((c, i) => (
          <li key={c.name}>
            <button type="button" aria-pressed={i === now} onClick={() => pick(i)}>
              <img
                src={unsplashCrop(IMAGES[c.photo].src, 200, 266, c.x)}
                alt=""
                width="200"
                height="266"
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
