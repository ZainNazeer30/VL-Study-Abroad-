import { Link } from 'react-router-dom'
import Img from '../components/Img'
import { PersonAvatar } from '../components/artwork'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { useSeo, graph, absolute } from '../hooks/useSeo'
import { Avatar } from '../components/ui'
import { ABOUT_STATS, ABOUT_VALUES, ABOUT_STORIES, FOUNDERS } from '../data/about'

export default function About() {
  useSeo(
    'About Us: Italy and France Specialists',
    'Meet Kashan and Umer. Three years in Pakistan\u2019s visa and education sector, focused entirely on Italy and France since 2025.',
    {
      path: '/about',
      image: IMAGES.aboutTeam.src,
      jsonLd: graph(
        { '@type': 'AboutPage', name: 'About VL Study Abroad Consultants', url: absolute('/about') },
        ...FOUNDERS.map((f) => ({
          '@type': 'Person',
          name: f.name,
          jobTitle: f.role,
          description: f.quote,
          image: f.image && IMAGES[f.image] ? absolute(IMAGES[f.image].src) : undefined,
          sameAs: [f.linkedin],
          worksFor: { '@id': absolute('/#organisation') },
        })),
        {
          '@id': absolute('/#organisation'),
          founder: FOUNDERS.map((f) => ({ '@type': 'Person', name: f.name, sameAs: [f.linkedin] })),
        },
      ),
    },
  )
  return (
    <div className="site-page">
      <section className="page-hero">
        <Container className="page-hero-inner lg:max-w-6xl">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">A small consultancy built around personal guidance</h1>
            <p className="page-hero-text">
              We started VL to make studying in Italy and France a real option for students from every
              background and budget. We chose to know two countries really well, rather than know twenty just
              a little, and we have spent three years in the sector building that knowledge.
            </p>
          </div>
          <div className="page-hero-media">
            <Img image={IMAGES.aboutTeam} loading="eager" fetchPriority="high" className="w-full h-full" />
          </div>
        </Container>
      </section>

      <div className="px-5 pt-8 sm:px-8 lg:px-12">
        <Container className="lg:max-w-3xl">
          <dl className="m-0 grid grid-cols-3 gap-4 border-y border-line py-5">
            {ABOUT_STATS.map((k) => (
              <div key={k.l}>
                <dt className="text-sm text-slate">{k.l}</dt>
                <dd className="m-0 mt-1 font-serif text-2xl font-semibold text-navy">{k.v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>

      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-navy m-0 mb-4">How we work</h2>
          <dl className="m-0 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {ABOUT_VALUES.map((v) => (
              <div key={v.t}>
                <dt className="font-serif text-lg font-semibold text-navy">{v.t}</dt>
                <dd className="m-0 mt-1 leading-relaxed">{v.d}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-5xl">
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-navy m-0 mb-1.5">
            Who you will be working with
          </h2>
          <p className="text-sm leading-relaxed m-0 mb-4 lg:max-w-3xl">
            VL is deliberately small. There is no call centre and no handing your file between departments:
            you deal with one of us from the first conversation to the day you land. We work entirely online,
            on calls, video and WhatsApp, so it makes no difference where in Pakistan you are.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 items-stretch">
            {FOUNDERS.map((f) => (
              <FounderCard key={f.name} founder={f} />
            ))}
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container>
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-navy m-0 mb-1.5">
            Success stories
          </h2>
          <p className="text-sm leading-relaxed m-0 mb-4">
            Real students and real admissions. Here is how it went for a few of them.
          </p>
          <div className="flex flex-col md:grid md:grid-cols-3 gap-3 md:gap-4">
            {ABOUT_STORIES.map((st, i) => (
              <div key={i} className="border border-line rounded-lg p-[18px]">
                <div className="flex gap-3 items-center mb-3">
                  <PersonAvatar
                    person={st.personKey}
                    className="w-[46px] h-[46px] rounded-full overflow-hidden shrink-0"
                  />
                  <div>
                    <div className="font-semibold text-base text-navy">{st.name}</div>
                    <div className="text-xs text-mist">{st.tag}</div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed m-0">“{st.quote}”</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 mt-8 mb-9 lg:mt-14 lg:mb-16" id="cta">
        <Container className="lg:max-w-3xl">
          <div className="rounded-lg bg-navy p-[28px_22px] lg:p-12 text-center">
            <h2 className="font-display font-semibold text-xl lg:text-3xl text-white m-0 mb-2">
              Your story could be next
            </h2>
            <p className="text-sm lg:text-base leading-relaxed text-on-navy m-0 mb-4.5 max-w-md mx-auto">
              Start by telling us about your plans and we will explain the relevant next steps.
            </p>
            <Link to="/contact" className="btn-primary">
              Book a free consultation
            </Link>
          </div>
        </Container>
      </section>
    </div>
  )
}

function FounderCard({ founder: f }) {
  const photo = f.image ? IMAGES[f.image] : null
  return (
    <article className="border border-line rounded-lg bg-white p-5 sm:p-6 lg:p-7 h-full">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        <div className="shrink-0">
          {photo ? (
            <Img
              image={photo}
              className="w-[104px] h-[104px] lg:w-[124px] lg:h-[124px] rounded-lg overflow-hidden"
            />
          ) : (
            <Avatar
              initials={f.initials}
              tone={f.tone}
              className="w-[104px] h-[104px] lg:w-[124px] lg:h-[124px] text-3xl"
            />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="font-display font-semibold text-xl lg:text-2xl text-navy leading-tight m-0">
            {f.name}
          </h3>

          <div className="text-sm lg:text-sm font-semibold text-gold-ink mt-1.5 mb-3">
            {f.role}
            <span className="text-mist font-normal">, </span>
            <a
              href={f.linkedin}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-navy"
            >
              LinkedIn
            </a>
          </div>

          {f.bio.map((para, i) => (
            <p key={i} className="text-sm lg:text-base leading-relaxed text-ink m-0 mb-2.5">
              {para}
            </p>
          ))}

          <p className="text-sm leading-relaxed text-navy italic m-0 mt-3">“{f.quote}”</p>
        </div>
      </div>
    </article>
  )
}
