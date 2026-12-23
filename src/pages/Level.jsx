import { Link } from 'react-router-dom'
import Img from '../components/Img'
import Faq from '../components/Faq'
import { Container } from '../components/ui'
import { LEVELS } from '../data/levels'
import { UNIVERSITIES, DATES_CHECKED } from '../data/universities'
import { IMAGES } from '../data/images'
import { useSeo, graph, faqSchema, absolute } from '../hooks/useSeo'
import { useToday } from '../hooks/useToday'
import { resolveStatus } from '../lib/rounds'
import { slugify } from '../lib/slug'
import { withChoice } from '../lib/choice'
import RoundStatus from '../components/RoundStatus'

export default function Level({ which }) {
  const L = LEVELS[which]
  const path = `/universities/${L.slug}`
  const other = which === 'bachelor' ? LEVELS.master : LEVELS.bachelor
  const today = useToday()
  const list = UNIVERSITIES.filter((u) => u.lvl.includes(L.lvl)).map((u) => ({
    ...u,
    status: resolveStatus(u, today, { level: L.lvl }),
  }))
  const italy = list.filter((u) => u.country === 'Italy').length
  const france = list.length - italy

  useSeo(L.seoTitle, L.metaDescription, {
    path,
    image: IMAGES[L.heroImage]?.src,
    jsonLd: graph(
      {
        '@type': 'CollectionPage',
        name: L.h1,
        description: L.metaDescription,
        url: absolute(path),
      },
      {
        '@type': 'ItemList',
        name: L.h1,
        numberOfItems: list.length,
        itemListOrder: 'https://schema.org/ItemListUnordered',
        itemListElement: list.map((u, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'CollegeOrUniversity',
            name: u.name,
            url: u.official,
            sameAs: u.official,
            address: {
              '@type': 'PostalAddress',
              addressLocality: u.city,
              addressCountry: u.country === 'Italy' ? 'IT' : 'FR',
            },
          },
        })),
      },
      faqSchema(L.faqs),
    ),
  })

  return (
    <div className="site-page">
      <section className="page-hero">
        <Container className="page-hero-inner">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">{L.h1}</h1>
            <p className="page-hero-text">{L.intro}</p>
            <div className="actions">
              <Link to={withChoice('/apply', { degree: L.lvl })} className="btn-primary">
                Request a personalised shortlist
              </Link>
              <Link to={withChoice('/contact', { degree: L.lvl })} className="btn-secondary">
                Book a free 30-minute call
              </Link>
            </div>
          </div>
          <div className="page-hero-media">
            <Img image={IMAGES[L.heroImage]} loading="eager" fetchPriority="high" className="h-full w-full" />
          </div>
        </Container>
      </section>

      <section className="px-5 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-8">
            What a {L.label} application needs from Pakistan
          </h2>
          <ol className="route">
            {L.steps.map((step) => (
              <li key={step.t}>
                <h3>{step.t}</h3>
                <p>{step.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Things students on this track get wrong. Kept short and blunt on purpose. */}
      <section className="px-5 pt-6 lg:pt-10 pb-1.5">
        <Container className="lg:max-w-3xl">
          <div className="rounded-[24px] bg-gold p-6 text-navy sm:p-8">
            <h2 className="m-0 mb-4 text-3xl">Good to know first</h2>
            <ul className="m-0 grid list-none gap-3 p-0">
              {L.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="px-5 pt-8 lg:pt-14 pb-1.5">
        <Container>
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-1.5">
            Universities offering {L.label} degrees
          </h2>
          <p className="text-sm leading-relaxed m-0 mb-5">
            {list.length} of the universities on this site take {L.label.toLowerCase()} applications from
            Pakistan, {italy} in Italy and {france} in France. Entry grades, English requirements and
            application windows are on{' '}
            <Link to="/universities" className="link">
              the universities page
            </Link>
            , where you can filter them. Dates checked {DATES_CHECKED}.
          </p>
          <ul className="m-0 grid list-none gap-x-5 gap-y-9 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((u) => (
              <li key={u.name}>
                <Link to={`/universities/${slugify(u.name)}`} className="group block">
                  <Img
                    image={IMAGES[u.photo]}
                    className="aspect-[3/2] w-full rounded-lg"
                    sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"
                  />
                  <h3 className="m-0 mt-3.5 text-2xl group-hover:text-blue">{u.name}</h3>
                </Link>
                <p className="m-0 mt-1">
                  {u.city}, {u.country}. {u.subjects.join(', ')}
                </p>
                <p className="m-0 mt-2">
                  <RoundStatus status={u.status} />
                </p>
              </li>
            ))}
          </ul>

          <p className="text-sm leading-relaxed mt-5 m-0">
            Looking for one course?{' '}
            <a href="https://www.universitaly.it/" target="_blank" rel="noreferrer" className="link">
              Universitaly
            </a>{' '}
            is the Italian ministry&rsquo;s own portal and lets you filter every course in the country by
            teaching language and level.
          </p>
        </Container>
      </section>

      {/* Both other pages in this set, so a student who landed on the wrong one can move. */}
      <section className="px-5 pt-8 lg:pt-12 pb-1.5">
        <Container className="lg:max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Link
              to={`/universities/${other.slug}`}
              className="rounded-[20px] bg-surface px-5 pb-4 pt-5 hover:bg-line"
            >
              <div className="font-semibold text-base text-navy">{other.label} degrees</div>
              <div className="text-sm leading-snug text-mist mt-1">
                See the steps and universities for that level.
              </div>
            </Link>
            <Link to="/universities" className="rounded-[20px] bg-surface px-5 pb-4 pt-5 hover:bg-line">
              <div className="font-semibold text-base text-navy">All universities</div>
              <div className="text-sm leading-snug text-mist mt-1">
                Every university side by side, with filters for English and what is open now.
              </div>
            </Link>
          </div>
        </Container>
      </section>

      <section className="px-5 pt-8 lg:pt-14 pb-9 lg:pb-16">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-3.5">
            Questions about {L.label} degrees
          </h2>
          <Faq items={L.faqs} defaultOpen={0} />
        </Container>
      </section>
    </div>
  )
}
