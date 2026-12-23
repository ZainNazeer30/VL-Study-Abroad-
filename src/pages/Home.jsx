import { Link } from 'react-router-dom'
import ApplicationCalendar from '../components/ApplicationCalendar'
import CityPicker from '../components/CityPicker'
import CostPlanner from '../components/CostPlanner'
import Faq from '../components/Faq'
import Img from '../components/Img'
import People from '../components/People'
import ReadyList from '../components/ReadyList'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { POST_BY_SLUG } from '../data/blog'
import { COUNTRY_PANELS, HOME_FAQS, SOURCES } from '../data/home'
import { useSeo, graph, absolute, faqSchema } from '../hooks/useSeo'
import { FOUNDERS } from '../data/about'
import { useChoice, withChoice } from '../lib/choice'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from '../components/icons'
import DecisionGuide from '../components/DecisionGuide'

const GUIDES = [
  'dsu-scholarship-italy-for-pakistani-students',
  'italy-student-visa-from-pakistan',
  'hec-ibcc-mofa-attestation-order',
  'italy-vs-france-for-pakistani-students',
].map((slug) => POST_BY_SLUG[slug])

const IELTS_PARTS = [
  ['reading', 'Reading'],
  ['listening', 'Listening'],
  ['writing', 'Writing'],
  ['speaking', 'Speaking'],
  ['words', 'Words'],
  ['teacher', 'Ask the teacher'],
]

export default function Home() {
  const { choice } = useChoice()
  useSeo(
    'Study in Italy & France from Pakistan | VL Study Abroad Consultants',
    'VL Study Abroad Consultants helps Pakistani students study in Italy and France: open deadlines for September 2027, fees, DSU scholarships, attestation and visa.',
    {
      path: '/',
      bare: true,
      jsonLd: graph(
        {
          '@type': 'WebPage',
          '@id': absolute('/#webpage'),
          url: absolute('/'),
          name: 'Study in Italy or France from Pakistan',
          isPartOf: { '@id': absolute('/#website') },
          about: { '@id': absolute('/#organisation') },
          inLanguage: 'en',
        },
        faqSchema(HOME_FAQS),
      ),
    },
  )

  return (
    <div>
      <CityPicker>
        <div className="hero-copy">
          <h1>Find universities in Italy and France that fit your marks and budget</h1>
          <p className="cities-lead">
            Applying from Pakistan? Talk to Kashan or Umer about suitable courses, scholarship options and
            what your first year could cost.
          </p>
          <div className="actions">
            <Link to={withChoice('/contact', choice)} className="btn-primary">
              Book a free 30-minute call
            </Link>
            <a
              href={whatsappLink('/', choice)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary on-photo"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Ask on WhatsApp
            </a>
          </div>
          <ul className="hero-assure">
            <li>Online across Pakistan</li>
            <li>Urdu available</li>
            <li>No obligation after the first call</li>
          </ul>
        </div>
        <div className="hero-people">
          <ul>
            {FOUNDERS.map((f) => (
              <li key={f.key}>
                <Img image={IMAGES[f.image]} className="hero-person" sizes="64px" />
                <span>
                  <b>{f.name}</b>
                  {f.role}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/about" className="link on-navy">
            Meet the counsellors
          </Link>
        </div>
      </CityPicker>

      <ApplicationCalendar
        title="Where can you still apply for September 2027?"
        intro="Each bar ends on the day the applications close. Green is Italy and blue is France."
      />

      <section id="planner" className="section pt-0!">
        <Container>
          <div className="section-head">
            <h2>What will one year cost?</h2>
            <p>Choose a university, set the rent and see the total.</p>
          </div>
          <CostPlanner />
        </Container>
      </section>

      <DecisionGuide />

      <ReadyList />

      <section className="section">
        <Container>
          <div className="section-head">
            <h2>Italy and France side by side</h2>
          </div>
          <div className="countries">
            {COUNTRY_PANELS.map((c) => (
              <article key={c.name} className={`country ${c.className}`}>
                <Img
                  image={IMAGES[c.photo]}
                  className="country-photo"
                  sizes="(min-width: 860px) 570px, 100vw"
                />
                <div className="country-body">
                  <h3>{c.name}</h3>
                  <dl>
                    {c.facts.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link to={c.to} className="btn-primary">
                    Study in {c.name}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="source-note">
            Amounts are for 2026/27, checked in December 2026 with{' '}
            {SOURCES.map((s, i) => (
              <span key={s.url}>
                {i > 0 && (i === SOURCES.length - 1 ? ' and ' : ', ')}
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                  {s.label}
                </a>
              </span>
            ))}
            .
          </p>
        </Container>
      </section>

      <section className="section pt-0!">
        <Container>
          <div className="section-head">
            <h2>Read before you apply</h2>
          </div>
          <ul className="card-row">
            {GUIDES.map((post) => (
              <li key={post.slug}>
                <Link to={`/blog/${post.slug}`}>
                  <Img
                    image={IMAGES[post.image]}
                    className="card-photo"
                    sizes="(min-width: 1080px) 275px, 248px"
                  />
                  <h3>{post.title}</h3>
                  <p>{post.read} minute read</p>
                </Link>
              </li>
            ))}
          </ul>
          <p className="more-link">
            <Link to="/blog" className="btn-secondary">
              All guides
            </Link>
          </p>
        </Container>
      </section>

      <section className="section pt-0!">
        <Container className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <h2 className="m-0 text-[2.25rem] leading-none sm:text-[3.25rem]">Common questions</h2>
          <Faq items={HOME_FAQS} />
        </Container>
      </section>

      <People />

      <section className="section">
        <Container>
          <div className="ielts-mini">
            <div>
              <h2>Free IELTS practice</h2>
              <p>
                Practise for band 5, 6 or 7 on our site. Reading, listening and words are open to everyone,
                and an AI teacher gives an estimated band for writing and speaking.
              </p>
            </div>
            <ul aria-label="IELTS practice activities">
              {IELTS_PARTS.map(([id, name]) => (
                <li key={id}>
                  <Link to={`/ielts-practice#${id}`}>{name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </div>
  )
}
