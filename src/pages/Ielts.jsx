import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Faq from '../components/Faq'
import Listening from '../components/ielts/Listening'
import Progress from '../components/ielts/Progress'
import Reading from '../components/ielts/Reading'
import Words from '../components/ielts/Words'
import Writing from '../components/ielts/Writing'
import { Container } from '../components/ui'
import {
  BANDS,
  CORRECTIONS,
  DEFAULT_SETTINGS,
  LANGUAGES,
  LEVELS,
  PART1_TOPICS,
  PART3_TOPICS,
  bandName,
  contentBand,
} from '../data/coach'
import { IELTS_FAQS } from '../data/ielts'
import { absolute, faqSchema, graph, useSeo } from '../hooks/useSeo'

// The voice parts load only when a student opens them, so the rest of the site stays light.
const Coach = lazy(() => import('../components/ielts/Coach'))
const MockTest = lazy(() => import('../components/ielts/MockTest'))
const CueCard = lazy(() => import('../components/ielts/CueCard'))

const I = {
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6 9a6 6 0 0 0 12 0M12 18v3',
  speak: 'M4 5h16v10H8l-4 4V5Zm4 4h8M8 12h5',
  timer: 'M12 8v5l3 2M9 2h6M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
  check: 'M4 6h16M4 12h10M4 18h7M15 16l2.5 2.5L22 14',
  book: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2V5Zm0 16a2 2 0 0 1 2-2h14',
  headphones: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v6H4v-6Zm13 0h3v6h-3v-6Z',
  pen: 'M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4',
  cards: 'M7 4h11a2 2 0 0 1 2 2v11M4 8h12v12H4V8Z',
  ask: 'M12 21a9 9 0 1 0-9-9c0 1.6.4 3 1.1 4.3L3 21l4.7-1.1A9 9 0 0 0 12 21Zm-2.5-11a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16h.01',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
}

const ACTIVITIES = [
  { id: 'talk', name: 'Talk with AI', text: 'Have a natural English conversation', icon: 'mic' },
  { id: 'speaking', name: 'IELTS Speaking', text: 'Parts 1, 2 and 3, one question at a time', icon: 'speak' },
  { id: 'mock', name: 'Mock speaking test', text: 'All three parts, feedback at the end', icon: 'timer' },
  { id: 'grammar', name: 'Grammar coach', text: 'Say a sentence, see it corrected', icon: 'check' },
  { id: 'vocabulary', name: 'Vocabulary', text: 'Word cards and an AI word coach', icon: 'cards' },
  { id: 'listening', name: 'Listening', text: 'Recordings with questions', icon: 'headphones' },
  { id: 'reading', name: 'Reading', text: 'A passage with IELTS questions', icon: 'book' },
  { id: 'writing', name: 'Writing', text: 'Essays marked by the AI', icon: 'pen' },
  { id: 'teacher', name: 'AI teacher', text: 'Ask in English or Urdu', icon: 'ask' },
  { id: 'progress', name: 'My progress', text: 'What you practised', icon: 'chart' },
]
// Older links: /ielts-practice#words opens the word cards.
const ALIASES = { words: 'vocabulary' }

const LANGUAGE_SHORT = { en: 'English only', ur: 'Urdu explanations', roman: 'Roman Urdu explanations' }
const SETTINGS_KEY = 'vl-coach-settings'
const BAND_KEY = 'vl-ielts-band'

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="activity-icon">
      <path
        d={I[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Pills({ label, value, options, onChange }) {
  return (
    <div className="pills" role="group" aria-label={label}>
      {options.map(([id, name]) => (
        <button
          key={id}
          type="button"
          className="pill"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

function Settings({ settings, set }) {
  const level = LEVELS.find((l) => l.id === settings.level)
  return (
    <details className="coach-settings">
      <summary>
        Your settings: {level?.name}, band {bandName(settings.band)}, {LANGUAGE_SHORT[settings.language]},{' '}
        {settings.correction} corrections
      </summary>
      <div className="coach-settings-grid">
        <label>
          Your English
          <select value={settings.level} onChange={(e) => set({ level: e.target.value })}>
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}: {l.note}
              </option>
            ))}
          </select>
        </label>
        <label>
          Target band
          <select value={settings.band} onChange={(e) => set({ band: Number(e.target.value) })}>
            {BANDS.map((b) => (
              <option key={b} value={b}>
                Band {bandName(b)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Explanations
          <select value={settings.language} onChange={(e) => set({ language: e.target.value })}>
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Corrections
          <select value={settings.correction} onChange={(e) => set({ correction: e.target.value })}>
            {CORRECTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}: {c.note}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="small-note">
        The coach adapts its speed, words, questions and feedback to these. It never judges your level from
        your accent.
      </p>
    </details>
  )
}

function Speaking({ settings }) {
  const [part, setPart] = useState('1')
  const [p1, setP1] = useState(0)
  const [p3, setP3] = useState(0)
  const topics = part === '1' ? PART1_TOPICS : PART3_TOPICS
  const at = part === '1' ? p1 : p3
  return (
    <>
      <Pills
        label="Choose the part"
        value={part}
        onChange={setPart}
        options={[
          ['1', 'Part 1: about you'],
          ['2', 'Part 2: cue card'],
          ['3', 'Part 3: discussion'],
        ]}
      />
      {part === '2' ? (
        <CueCard
          settings={settings}
          onDiscuss={(theme) => {
            setP3(
              Math.max(
                0,
                PART3_TOPICS.findIndex((t) => t.topic === theme),
              ),
            )
            setPart('3')
          }}
        />
      ) : (
        <>
          <label className="coach-topic">
            Topic
            <select value={at} onChange={(e) => (part === '1' ? setP1 : setP3)(Number(e.target.value))}>
              {topics.map((t, i) => (
                <option key={t.topic} value={i}>
                  {t.topic}
                </option>
              ))}
            </select>
          </label>
          <Coach
            key={`${part}-${at}`}
            mode={part === '1' ? 'part1' : 'part3'}
            topic={topics[at]}
            settings={settings}
          />
        </>
      )}
    </>
  )
}

function Vocabulary({ settings }) {
  const [view, setView] = useState('cards')
  return (
    <>
      <Pills
        label="Choose how to practise words"
        value={view}
        onChange={setView}
        options={[
          ['cards', 'Word cards'],
          ['coach', 'Vocabulary coach (AI)'],
        ]}
      />
      {view === 'cards' ? (
        <Words key={contentBand(settings.band)} band={contentBand(settings.band)} />
      ) : (
        <Coach mode="vocab" settings={settings} />
      )}
    </>
  )
}

export default function Ielts() {
  useSeo(
    'Free IELTS Practice for Pakistani Students',
    'Free AI speaking coach for Pakistani students: talk in English, practise IELTS speaking and a mock test, with Urdu help. Reading, listening and writing too.',
    {
      path: '/ielts-practice',
      jsonLd: graph(
        {
          '@type': 'WebPage',
          name: 'Free IELTS practice',
          url: absolute('/ielts-practice'),
          isAccessibleForFree: true,
          inLanguage: 'en',
          publisher: { '@id': absolute('/#organisation') },
        },
        faqSchema(IELTS_FAQS),
      ),
    },
  )

  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [part, setPart] = useState('talk')
  const panel = useRef(null)

  // Read after the first render, so the prerendered page and the browser agree.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null')
      const oldBand = Number(localStorage.getItem(BAND_KEY))
      const next = { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) }
      if (!saved && BANDS.includes(oldBand)) next.band = oldBand
      if (!LEVELS.some((l) => l.id === next.level)) next.level = DEFAULT_SETTINGS.level
      if (!BANDS.includes(next.band)) next.band = DEFAULT_SETTINGS.band
      if (!LANGUAGES.some((l) => l.id === next.language)) next.language = DEFAULT_SETTINGS.language
      if (!CORRECTIONS.some((c) => c.id === next.correction)) next.correction = DEFAULT_SETTINGS.correction
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSettings(next)
    } catch {
      // Private browsing: the defaults.
    }
  }, [])

  const set = (patch) =>
    setSettings((now) => {
      const next = { ...now, ...patch }
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
        localStorage.setItem(BAND_KEY, String(next.band))
      } catch {
        // Private browsing: the choice lasts for this visit.
      }
      return next
    })

  // /ielts-practice#talk opens that activity (older links like #words still work).
  useEffect(() => {
    const open = () => {
      const raw = window.location.hash.slice(1)
      const id = ALIASES[raw] || raw
      if (ACTIVITIES.some((a) => a.id === id)) setPart(id)
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])

  const choose = (id, scroll = true) => {
    setPart(id)
    window.history.replaceState(window.history.state, '', `#${id}`)
    if (scroll)
      requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
  }

  const band = contentBand(settings.band)
  const current = ACTIVITIES.find((a) => a.id === part)

  return (
    <div className="site-page ielts">
      <section className="page-hero is-plain">
        <Container className="ielts-hero is-coach">
          <div>
            <h1 className="page-hero-title">Practise English with your AI speaking coach</h1>
            <p className="page-hero-text">
              Speak, listen and improve your English through friendly AI conversations and IELTS practice that
              adapts to you. Free, with no account.
            </p>
            <div className="actions">
              <button type="button" className="btn-dark" onClick={() => choose('talk')}>
                Start talking for free
              </button>
              <button type="button" className="btn-secondary" onClick={() => choose('mock')}>
                Take an IELTS mock test
              </button>
            </div>
          </div>
          <div className="ielts-hero-coach" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <path
                d="M30 22h60a16 16 0 0 1 16 16v34a16 16 0 0 1-16 16H58l-16 13v-13H30a16 16 0 0 1-16-16V38a16 16 0 0 1 16-16Z"
                fill="var(--color-navy)"
              />
              <rect x="40" y="44" width="10" height="14" rx="5" fill="#fff" />
              <rect x="70" y="44" width="10" height="14" rx="5" fill="#fff" />
              <rect x="50" y="66" width="20" height="6" rx="3" fill="var(--color-gold)" />
              <rect x="78" y="10" width="30" height="18" rx="9" fill="var(--color-gold)" />
              <text x="93" y="23" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--color-navy)">
                AI
              </text>
            </svg>
          </div>
        </Container>
      </section>

      <section className="px-5 pt-6 lg:pt-8">
        <Container>
          <Settings settings={settings} set={set} />
          <h2 className="sr-only">Choose what to practise</h2>
          <ul className="activities" aria-label="Practice activities">
            {ACTIVITIES.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  aria-pressed={a.id === part}
                  aria-controls="practice-panel"
                  onClick={() => choose(a.id)}
                  id={`activity-${a.id}`}
                >
                  <Icon name={a.icon} />
                  <b>{a.name}</b>
                  <span>{a.text}</span>
                </button>
              </li>
            ))}
          </ul>
          <div
            id="practice-panel"
            className="part"
            ref={panel}
            aria-labelledby={`activity-${part}`}
            role="region"
          >
            <h2 className="practice-title">{current.name}</h2>
            <Suspense fallback={<p className="coach-status">Loading the coach…</p>}>
              {part === 'talk' && <Coach key="talk" mode="talk" settings={settings} />}
              {part === 'speaking' && <Speaking settings={settings} />}
              {part === 'mock' && <MockTest settings={settings} />}
              {part === 'grammar' && <Coach key="grammar" mode="grammar" settings={settings} />}
              {part === 'vocabulary' && <Vocabulary settings={settings} />}
              {part === 'teacher' && <Coach key="ask" mode="ask" settings={settings} />}
              {part === 'listening' && <Listening key={band} band={band} />}
              {part === 'reading' && <Reading key={band} band={band} />}
              {part === 'writing' && <Writing band={band} />}
              {part === 'progress' && <Progress />}
            </Suspense>
          </div>
        </Container>
      </section>

      <section className="section">
        <Container className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <h2 className="m-0 text-[2.25rem] leading-none sm:text-[3.25rem]">Good to know</h2>
            <p className="mt-5 mb-0">
              Got your score, or still planning? We can tell you which courses it opens.
            </p>
            <div className="actions">
              <Link to="/contact" className="btn-primary">
                Book a free 30-minute call
              </Link>
            </div>
          </div>
          <div>
            <Faq items={IELTS_FAQS} />
            <p className="mt-6 mb-0 text-base text-slate">
              We wrote these tests and cue cards ourselves. They are practice, not real IELTS papers. IELTS is
              a registered trade mark of its owners, and VL Study Abroad is not connected with them. The coach
              is an AI. The voices in the listening recordings are made by a computer.
            </p>
          </div>
        </Container>
      </section>
    </div>
  )
}
