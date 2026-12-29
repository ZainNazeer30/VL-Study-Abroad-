import { Link, useParams } from 'react-router-dom'
import Img from '../components/Img'
import People from '../components/People'
import { Container } from '../components/ui'
import { FOUNDERS, FOUNDER_BY_SLUG, profilePath } from '../data/about'
import { POSTS, formatPostDate } from '../data/blog'
import { IMAGES } from '../data/images'
import { personSchema } from '../lib/people'
import { absolute, graph, useSeo } from '../hooks/useSeo'
import NotFound from './NotFound'

/** /team/kashan-nazeer and /team/umer-sattar: one founder, their background and the guides they wrote. */
export default function TeamMember() {
  const { slug } = useParams()
  const f = FOUNDER_BY_SLUG[slug]
  if (!f) return <NotFound />
  return <Profile f={f} />
}

function Profile({ f }) {
  const first = f.name.split(' ')[0]
  const guides = POSTS.filter((p) => p.author === f.key)
  const others = FOUNDERS.filter((o) => o.key !== f.key)
  // The latest change to anything this page shows: the founder data or one of their guides.
  const modified = [f.updated, ...guides.map((g) => g.updated || g.date)].filter(Boolean).sort().pop()

  useSeo(`${f.name}, ${f.role}`, f.seoDescription, {
    path: profilePath(f),
    image: IMAGES[f.image]?.src,
    imageAlt: IMAGES[f.image]?.alt,
    type: 'profile',
    jsonLd: graph({
      '@type': 'ProfilePage',
      '@id': absolute(profilePath(f)),
      url: absolute(profilePath(f)),
      name: `${f.name}, ${f.role} at VL Study Abroad`,
      dateModified: modified,
      inLanguage: 'en',
      isPartOf: { '@id': absolute('/#website') },
      mainEntity: personSchema(f),
      hasPart: guides.map((g) => ({
        '@type': 'BlogPosting',
        headline: g.title,
        url: absolute(`/blog/${g.slug}`),
        datePublished: g.date,
        dateModified: g.updated || g.date,
        author: { '@id': personSchema(f)['@id'] },
      })),
    }),
  })

  return (
    <div className="site-page">
      <section className="px-5 pb-14 pt-8 lg:pb-20 lg:pt-12">
        <Container className="grid items-center gap-8 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-16">
          <Img
            image={IMAGES[f.image]}
            loading="eager"
            fetchPriority="high"
            className="aspect-[4/5] w-full max-w-[22rem] rounded-lg"
            sizes="(min-width: 1024px) 352px, (min-width: 640px) 240px, 100vw"
          />
          <div>
            <h1 className="m-0 text-[2.75rem] leading-none sm:text-6xl">{f.name}</h1>
            <p className="m-0 mt-3 text-xl font-semibold text-navy">{f.role}, VL Study Abroad</p>
            <p className="m-0 mt-5 max-w-2xl text-lg leading-relaxed">{f.credential}</p>
            <div className="actions">
              <Link to="/contact" className="btn-primary">
                Book a free 30-minute call
              </Link>
              <a href={f.linkedin} target="_blank" rel="noopener noreferrer me" className="btn-secondary">
                {first} on LinkedIn
              </a>
            </div>
          </div>
        </Container>
      </section>

      <section className="section pt-0!" aria-labelledby="profile-about">
        <Container className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 id="profile-about" className="m-0 text-[2.25rem] leading-none sm:text-5xl">
              About {first}
            </h2>
            <h3 className="m-0 mt-8 text-xl">What {first} advises on</h3>
            <ul className="mt-3 mb-0 grid list-disc gap-2 pl-5 marker:text-gold-dark">
              {f.knowsAbout.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
          <div>
            {f.bio.map((para) => (
              <p key={para} className="m-0 mb-4 max-w-2xl text-lg leading-relaxed">
                {para}
              </p>
            ))}
            <blockquote className="m-0 mt-6 max-w-2xl rounded-lg bg-gold-soft px-5 pb-3.5 pt-4 text-xl leading-snug font-medium text-navy">
              “{f.quote}”
            </blockquote>
          </div>
        </Container>
      </section>

      {guides.length > 0 && (
        <section className="section bg-surface" aria-labelledby="profile-guides">
          <Container>
            <h2 id="profile-guides" className="m-0 text-[2.25rem] leading-none sm:text-5xl">
              Guides by {first}
            </h2>
            <p className="m-0 mt-4 max-w-2xl text-lg">
              {guides.length} {guides.length === 1 ? 'guide' : 'guides'} written by {f.name} for students
              applying from Pakistan.
            </p>
            <ul className="profile-guides">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link to={`/blog/${g.slug}`}>
                    <span className="profile-guide-meta">
                      {g.category}, {g.read} minutes. Updated {formatPostDate(g.updated || g.date)}
                    </span>
                    <b>{g.title}</b>
                    <span>{g.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="section" aria-labelledby="profile-team">
        <Container>
          <h2 id="profile-team" className="m-0 text-[2rem] leading-none sm:text-4xl">
            Also at VL Study Abroad
          </h2>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-8 gap-y-3 p-0 text-lg">
            {others.map((o) => (
              <li key={o.key}>
                <Link to={profilePath(o)} className="link">
                  {o.name}, {o.role}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/about" className="link">
                About VL Study Abroad
              </Link>
            </li>
          </ul>
        </Container>
      </section>

      <People />
    </div>
  )
}
