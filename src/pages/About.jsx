import { Link } from 'react-router-dom'
import Img from '../components/Img'
import { PersonAvatar } from '../components/artwork'
import People from '../components/People'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { useSeo, graph, absolute } from '../hooks/useSeo'
import { ABOUT_STATS, ABOUT_VALUES, ABOUT_STORIES, FOUNDERS, profilePath } from '../data/about'
import { personRef, personSchema } from '../lib/people'

export default function About() {
  useSeo(
    'About Us: Italy and France Specialists',
    'Meet Kashan and Umer. Three years in Pakistan\u2019s visa and education sector, focused entirely on Italy and France since 2025.',
    {
      path: '/about',
      image: IMAGES.aboutTeam.src,
      jsonLd: graph(
        { '@type': 'AboutPage', name: 'About VL Study Abroad Consultants', url: absolute('/about') },
        ...FOUNDERS.map(personSchema),
        {
          '@id': absolute('/#organisation'),
          founder: FOUNDERS.map(personRef),
        },
      ),
    },
  )
  return (
    <div className="site-page">
      <section className="page-hero">
        <Container className="page-hero-inner ">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">We help students from Pakistan study in Italy and France</h1>
            <p className="page-hero-text">
              Kashan started VL in 2025 after working in visas and education in Pakistan, and Umer joined from
              teaching. We chose Italy and France because we know how they work.
            </p>
          </div>
          <div className="page-hero-media">
            <Img image={IMAGES.aboutTeam} loading="eager" fetchPriority="high" className="w-full h-full" />
          </div>
        </Container>
      </section>

      <section className="px-5 pb-16 pt-3 lg:pb-24">
        <Container>
          <dl className="figures grid-cols-3!">
            {ABOUT_STATS.map((k) => (
              <div key={k.l}>
                <dt>{k.l}</dt>
                <dd>{k.v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="section pt-0!">
        <Container>
          <div className="section-head">
            <h2>Kashan and Umer</h2>
            <p>
              VL is the two of us. Whoever takes your first call also checks your documents, and you can
              message us until you have settled in.
            </p>
          </div>
          <div className="grid gap-12 lg:gap-16">
            {FOUNDERS.map((f) => (
              <Founder key={f.key} founder={f} />
            ))}
          </div>
        </Container>
      </section>

      <section className="section pt-0!">
        <Container>
          <div className="section-head">
            <h2>How we work</h2>
          </div>
          <dl className="m-0 grid gap-3 sm:grid-cols-2">
            {ABOUT_VALUES.map((v) => (
              <div key={v.t} className="rounded-lg bg-surface px-6 py-5">
                <dt className="text-2xl font-bold tracking-tight text-navy">{v.t}</dt>
                <dd className="m-0 mt-1 leading-relaxed">{v.d}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="section pt-0!">
        <Container>
          <div className="section-head">
            <h2>What students say</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {ABOUT_STORIES.map((st) => (
              <figure key={st.name} className="m-0 flex flex-col justify-between rounded-lg bg-surface p-6">
                <blockquote className="m-0 text-xl leading-snug font-medium text-navy">
                  “{st.quote}”
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <PersonAvatar
                    person={st.personKey}
                    className="h-11 w-11 shrink-0 overflow-hidden rounded-full"
                  />
                  <span>
                    <span className="block font-semibold text-navy">{st.name}</span>
                    <span className="block text-sm text-slate">{st.tag}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <People />
    </div>
  )
}

function Founder({ founder: f }) {
  return (
    <article
      id={f.slug}
      className="grid scroll-mt-24 gap-6 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-14"
    >
      <Img
        image={IMAGES[f.image]}
        className="aspect-[4/5] w-full rounded-lg"
        sizes="(min-width: 640px) 320px, 100vw"
      />
      <div className="self-center">
        <h3 className="m-0 text-4xl">
          <Link to={profilePath(f)} className="text-inherit no-underline hover:underline">
            {f.name}
          </Link>
        </h3>
        <p className="m-0 mt-1 text-slate">{f.role}</p>
        <p className="m-0 mb-4 mt-1 flex flex-wrap gap-x-5">
          <Link to={profilePath(f)} className="link">
            {f.name.split(' ')[0]}’s profile and guides
          </Link>
          <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className="link">
            LinkedIn
          </a>
        </p>
        {f.bio.map((para) => (
          <p key={para} className="m-0 mb-3 max-w-2xl leading-relaxed">
            {para}
          </p>
        ))}
        <p className="m-0 mt-5 max-w-2xl rounded-lg bg-gold-soft px-5 pb-3.5 pt-4 text-xl leading-snug font-medium text-navy">
          “{f.quote}”
        </p>
      </div>
    </article>
  )
}
