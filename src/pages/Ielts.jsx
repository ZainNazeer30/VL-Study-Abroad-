import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Faq from '../components/Faq'
import Listening from '../components/ielts/Listening'
import Reading from '../components/ielts/Reading'
import Speaking from '../components/ielts/Speaking'
import Teacher from '../components/ielts/Teacher'
import Words from '../components/ielts/Words'
import Writing from '../components/ielts/Writing'
import { Container } from '../components/ui'
import { IELTS_FAQS, TARGETS } from '../data/ielts'
import { absolute, faqSchema, graph, useSeo } from '../hooks/useSeo'

// `fresh` parts start again when the student changes the band. Writing and speaking keep their work.
const PARTS = [
  { id: 'reading', name: 'Reading', Part: Reading, fresh: true },
  { id: 'listening', name: 'Listening', Part: Listening, fresh: true },
  { id: 'writing', name: 'Writing', Part: Writing },
  { id: 'speaking', name: 'Speaking', Part: Speaking },
  { id: 'words', name: 'Words', Part: Words, fresh: true },
  { id: 'teacher', name: 'Ask the teacher', Part: Teacher },
]

const BAND_KEY = 'vl-ielts-band'

export default function Ielts() {
  useSeo(
    'Free IELTS Practice for Pakistani Students',
    'Practise IELTS for free: reading, listening, writing, speaking and vocabulary for band 5, 6 and 7. Get a band estimate and ask an AI English teacher. No account.',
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

  const [band, setBand] = useState(6)
  const [part, setPart] = useState('reading')
  const tabs = useRef({})

  // Read after the first render, so the prerendered page and the browser agree.
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(BAND_KEY))
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (TARGETS.some((t) => t.band === saved)) setBand(saved)
    } catch {
      // Private browsing: start at band 6.
    }
  }, [])

  const chooseBand = (value) => {
    setBand(value)
    try {
      localStorage.setItem(BAND_KEY, value)
    } catch {
      // Private browsing: the choice lasts for this visit.
    }
  }

  // /ielts-practice#speaking opens that part.
  useEffect(() => {
    const open = () => {
      const id = window.location.hash.slice(1)
      if (PARTS.some((p) => p.id === id)) setPart(id)
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])

  const choose = (id) => {
    setPart(id)
    window.history.replaceState(window.history.state, '', `#${id}`)
  }
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const now = PARTS.findIndex((p) => p.id === part)
    const { id } = PARTS[(now + step + PARTS.length) % PARTS.length]
    choose(id)
    tabs.current[id]?.focus()
  }

  return (
    <div className="site-page ielts">
      <section className="page-hero is-plain">
        <Container className="ielts-hero">
          <div>
            <h1 className="page-hero-title">Practise IELTS for free</h1>
            <p className="page-hero-text">
              Read, listen, write, speak and learn new words. You see your mistakes straight away. You do not
              need an account.
            </p>
          </div>
          <fieldset className="bands">
            <legend>Which band do you want?</legend>
            {TARGETS.map((t) => (
              <label key={t.band}>
                <input
                  type="radio"
                  name="band"
                  checked={band === t.band}
                  onChange={() => chooseBand(t.band)}
                />
                {t.band}
              </label>
            ))}
            <p aria-live="polite">{TARGETS.find((t) => t.band === band).text}</p>
          </fieldset>
        </Container>
      </section>

      <section className="px-5 pt-8 lg:pt-10">
        <Container>
          <h2 className="sr-only">Choose what to practise</h2>
          <div className="parts no-scrollbar" role="tablist" aria-label="IELTS practice" onKeyDown={onKey}>
            {PARTS.map((p) => (
              <button
                key={p.id}
                ref={(el) => {
                  tabs.current[p.id] = el
                }}
                type="button"
                role="tab"
                id={`tab-${p.id}`}
                aria-controls={`part-${p.id}`}
                aria-selected={p.id === part}
                tabIndex={p.id === part ? 0 : -1}
                onClick={() => choose(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
          {PARTS.map(({ id, Part, fresh }) => (
            <div
              key={id}
              role="tabpanel"
              id={`part-${id}`}
              aria-labelledby={`tab-${id}`}
              hidden={id !== part}
              className="part"
            >
              <Part key={fresh ? band : id} band={band} />
            </div>
          ))}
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
              We wrote these tests ourselves. They are practice, not real IELTS papers. IELTS is a registered
              trade mark of its owners, and VL Study Abroad is not connected with them. The voices in the
              recordings are made by a computer.
            </p>
          </div>
        </Container>
      </section>
    </div>
  )
}
