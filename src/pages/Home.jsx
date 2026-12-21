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

const GUIDES = [
  'dsu-scholarship-italy-for-pakistani-students',
  'italy-student-visa-from-pakistan',
  'hec-ibcc-mofa-attestation-order',
  'italy-vs-france-for-pakistani-students',
].map((slug) => POST_BY_SLUG[slug])

const IELTS_PARTS = [
  ['reading', 'Reading', '3 texts, 24 questions'],
  ['listening', 'Listening', '3 recordings'],
  ['writing', 'Writing', 'Your essay, marked'],
  ['speaking', 'Speaking', 'Answer with your voice'],
  ['words', 'Words', '36 words with Urdu'],
  ['teacher', 'Ask the teacher', 'Any question about English'],
]

export default function Home() {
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
        <h1>Study in Italy or France from Pakistan</h1>
        <p className="cities-lead">
          Choose a city to see its university, the fee and the deadline. Then call us and we will help you
          apply.
        </p>
        <div className="actions">
          <Link to="/contact" className="btn-primary">
            Book a free call
          </Link>
        </div>
      </CityPicker>

      <ApplicationCalendar
        title="Where can you still apply for September 2027?"
        intro="Each bar ends on the day the applications close. Green is Italy and blue is France."
      />

      <section className="section pt-0!">
        <Container>
          <div className="section-head">
            <h2>What will one year cost?</h2>
            <p>Choose a university, set the rent and see the total.</p>
          </div>
          <CostPlanner />
        </Container>
      </section>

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
          <div className="ielts-teaser">
            <div>
              <h2>Practise IELTS here for free</h2>
              <p>
                Choose band 5, 6 or 7 and start. An AI teacher marks your writing and speaking and shows you
                what to correct.
              </p>
              <Link to="/ielts-practice" className="btn-primary">
                Start to practise
              </Link>
            </div>
            <ul>
              {IELTS_PARTS.map(([id, name, text]) => (
                <li key={id}>
                  <Link to={`/ielts-practice#${id}`}>
                    <b>{name}</b>
                    <span>{text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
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
    </div>
  )
}
