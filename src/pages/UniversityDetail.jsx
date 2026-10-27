import { Link, useParams } from 'react-router-dom'
import { Container } from '../components/ui'
import { UNIVERSITIES, LAST_REVIEWED } from '../data/universities'
import { STATUS } from '../data/site'
import { useSeo, graph, absolute } from '../hooks/useSeo'
import NotFound from './NotFound'
import { unsplashSrcSet } from '../lib/unsplash'
import { slugify } from '../lib/slug'

const UNIVERSITY_IMAGES = {
  'university-of-bologna': {
    src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students talking together on a university campus',
  },
  'politecnico-di-milano': {
    src: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Student working at a desk with study materials',
  },
  'sapienza-university-of-rome': {
    src: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students collaborating in a university setting',
  },
  'university-of-padua': {
    src: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students discussing a project together',
  },
  'politecnico-di-torino': {
    src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students working together around a table',
  },
  'sorbonne-university': {
    src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students studying together in a classroom',
  },
  'universite-paris-saclay': {
    src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students working together with laptops',
  },
  'universite-grenoble-alpes': {
    src: 'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Modern university and city campus setting',
  },
  'universite-de-lyon': {
    src: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students working in a bright study space',
  },
  'universite-cote-d-azur': {
    src: 'https://images.unsplash.com/photo-1496307653780-42ee777d4833?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students walking through a European city campus',
  },
  'sciences-po': {
    src: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&h=900&q=82',
    alt: 'Students discussing ideas in a modern study environment',
  },
}

export default function UniversityDetail() {
  const { slug } = useParams()
  const university = UNIVERSITIES.find((u) => slugify(u.name) === slug)

  if (!university) return <NotFound />

  // Split in two so the hooks below always run the same number of times for a given component,
  // whichever address the visitor moves between.
  return <UniversityPage key={slug} slug={slug} university={university} />
}

function UniversityPage({ slug, university }) {
  const photo = UNIVERSITY_IMAGES[slug] || UNIVERSITY_IMAGES['university-of-bologna']
  const next = NEXT[university.country] || NEXT.Italy
  const siblings = UNIVERSITIES.filter((u) => u.country === university.country && u.name !== university.name)
  const status = STATUS[university.tone]
  const title = `${university.name} for Pakistani Students`
  const description = `${university.name}, ${university.city}: entry and English requirements, intake, deadlines and how to apply from Pakistan.`

  useSeo(title, description, {
    path: `/universities/${slug}`,
    image: photo.src,
    jsonLd: graph(
      {
        '@type': 'WebPage',
        name: title,
        url: absolute(`/universities/${slug}`),
        description,
        dateModified: '2026-10-27',
      },
      {
        '@type': 'CollegeOrUniversity',
        name: university.name,
        url: university.official,
        address: {
          '@type': 'PostalAddress',
          addressLocality: university.city,
          addressCountry: university.country === 'Italy' ? 'IT' : 'FR',
        },
      },
    ),
  })

  return (
    <div className="site-page">
      <section className="page-hero">
        <Container className="page-hero-inner lg:max-w-6xl">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">{university.name}</h1>
            <p className="page-hero-text">
              A practical guide for Pakistani students: what you can study, what English proof is accepted,
              when to apply and what to prepare before the application window closes.
            </p>
            <div className="hero-proof">
              <span>
                {university.city}, {university.country}
              </span>
              <span>{university.levels}</span>
              <span>{university.intake}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 mt-5">
              <a href={university.official} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Open official admissions site
              </a>
              <Link to="/apply" className="btn-secondary">
                Ask for a profile check
              </Link>
            </div>
          </div>
          <div className="page-hero-media">
            <img
              src={photo.src}
              srcSet={unsplashSrcSet(photo.src)}
              sizes="(min-width: 1024px) 50vw, 100vw"
              alt={photo.alt}
              width="1600"
              height="900"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 py-8 lg:py-12">
        <Container className="lg:max-w-5xl">
          <dl className="m-0 mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Info label="Entry" value={university.entry} />
            <Info label="English" value={university.english} />
            <Info label="Apply by" value={university.applyBy} />
            <Info label="Status" value={university.status} tone={status} />
          </dl>

          <div className="grid lg:grid-cols-[1.3fr_.7fr] gap-8">
            <article>
              <h2 className="font-display font-semibold text-3xl text-navy mb-3">
                What Pakistani applicants should know
              </h2>
              <p className="text-base leading-relaxed text-ink m-0 mb-5">{university.detail}</p>
              <h2 className="font-display font-semibold text-2xl text-navy mb-3">
                Before you apply to {university.name}
              </h2>
              <ul className="list-disc space-y-2.5 pl-5 leading-relaxed text-ink marker:text-gold">
                <li>Confirm the exact programme requirements on the university's official page.</li>
                <li>
                  Prepare your passport, academic transcripts and English-language evidence early.{' '}
                  {university.moiAccepted ? (
                    <>
                      Many courses here accept a medium of instruction letter, so read{' '}
                      <Link
                        to="/blog/study-without-ielts"
                        className="text-gold-ink underline underline-offset-2"
                      >
                        studying without IELTS
                      </Link>{' '}
                      before you book a test.
                    </>
                  ) : null}
                </li>
                <li>
                  For Pakistani qualifications, start the IBCC or HEC attestation before the application
                  deadline. The order matters, and{' '}
                  <Link
                    to="/blog/hec-ibcc-mofa-attestation-order"
                    className="text-gold-ink underline underline-offset-2"
                  >
                    the HEC, IBCC and MOFA guide
                  </Link>{' '}
                  sets it out.
                </li>
                {next.steps.map((step) => (
                  <li key={step.to}>
                    {step.text}{' '}
                    <Link to={step.to} className="text-gold-ink underline underline-offset-2">
                      {step.link}
                    </Link>
                    .
                  </li>
                ))}
                <li>
                  Keep enough time between admission,{' '}
                  {university.country === 'Italy' ? 'pre-enrolment' : 'Campus France'} and the visa
                  appointment in Islamabad.
                </li>
              </ul>

              <h2 className="font-display font-semibold text-2xl text-navy mt-8 mb-3">
                Guides for studying in {university.country}
              </h2>
              <ul className="m-0 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
                {next.guides.map((g) => (
                  <li key={g.to}>
                    <Link to={g.to} className="link">
                      {g.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {siblings.length > 0 && (
                <>
                  <h2 className="font-display font-semibold text-2xl text-navy mt-8 mb-3">
                    Other universities in {university.country}
                  </h2>
                  <ul className="m-0 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
                    {siblings.map((u) => (
                      <li key={u.name}>
                        <Link to={`/universities/${slugify(u.name)}`} className="link">
                          {u.name}
                        </Link>{' '}
                        <span className="text-sm text-mist">{u.city}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </article>
            <aside className="rounded-lg bg-surface border border-line p-5 h-fit">
              <h2 className="font-display font-semibold text-lg text-navy m-0 mb-2">
                Want to know if this university fits you?
              </h2>
              <p className="text-sm leading-relaxed text-slate m-0 mb-4">
                Send your qualification, percentage/CGPA, programme and preferred intake. We can tell you what
                to check before you spend money on an application.
              </p>
              <Link to="/apply" className="btn-primary btn-sm w-full">
                Check my profile
              </Link>
              <div className="text-xs text-mist mt-3">University data last reviewed {LAST_REVIEWED}.</div>
            </aside>
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 py-10 bg-navy">
        <Container className="lg:max-w-5xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <div className="text-xs text-on-navy mb-1">Next step</div>
            <h2 className="font-display font-semibold text-3xl text-white m-0">
              Compare this university with your other options.
            </h2>
          </div>
          <Link to="/universities" className="btn-primary shrink-0">
            Back to university finder
          </Link>
        </Container>
      </section>
    </div>
  )
}

// Country specific next steps, each pointing at the guide on this site that covers it in full.
const NEXT = {
  Italy: {
    steps: [
      {
        text: 'After admission, most courses also need pre-enrolment on Universitaly, and you will need a Declaration of Value or a CIMEA statement for your qualification. Both are covered in',
        link: 'the Italy student visa guide',
        to: '/blog/italy-student-visa-from-pakistan',
      },
      {
        text: 'The regional DSU scholarship is a separate application with its own deadline, based on family income rather than grades. See',
        link: 'what the DSU scholarship covers',
        to: '/blog/dsu-scholarship-italy-for-pakistani-students',
      },
    ],
    guides: [
      { label: 'Study in Italy from Pakistan', to: '/italy' },
      { label: 'The Italy student visa, step by step', to: '/blog/italy-student-visa-from-pakistan' },
      {
        label: 'DSU scholarship for Pakistani students',
        to: '/blog/dsu-scholarship-italy-for-pakistani-students',
      },
      { label: 'Italy and France intake deadlines', to: '/blog/intake-deadlines-italy-france' },
      { label: 'What it costs to study in Italy', to: '/blog/cost-of-studying-in-italy-and-france' },
      { label: 'Italy vs France: compare the routes', to: '/blog/italy-vs-france-for-pakistani-students' },
    ],
  },
  France: {
    steps: [
      {
        text: 'Most applications from Pakistan go through Campus France first, including an interview, before the university decides. The full sequence is in',
        link: 'the France student visa guide',
        to: '/blog/france-student-visa-from-pakistan',
      },
      {
        text: 'Funding is a separate track with earlier deadlines than many students expect. See',
        link: 'how the Eiffel scholarship application works',
        to: '/blog/eiffel-scholarship-france-for-pakistani-students',
      },
    ],
    guides: [
      { label: 'Study in France from Pakistan', to: '/france' },
      { label: 'The France student visa and Campus France', to: '/blog/france-student-visa-from-pakistan' },
      {
        label: 'Eiffel scholarship for Pakistani students',
        to: '/blog/eiffel-scholarship-france-for-pakistani-students',
      },
      { label: 'Italy and France intake deadlines', to: '/blog/intake-deadlines-italy-france' },
      { label: 'What it costs to study in France', to: '/blog/cost-of-studying-in-italy-and-france' },
      { label: 'Italy vs France: compare the routes', to: '/blog/italy-vs-france-for-pakistani-students' },
    ],
  },
}

function Info({ label, value, tone }) {
  return (
    <div className="border-t-2 border-gold pt-3">
      <dt className="text-sm text-mist">{label}</dt>
      <dd className="m-0 mt-1 font-semibold leading-snug text-navy">
        {tone ? <span className={`rounded px-2 py-0.5 text-sm ${tone.bg} ${tone.fg}`}>{value}</span> : value}
      </dd>
    </div>
  )
}
