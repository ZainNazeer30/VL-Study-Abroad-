import { Link, useParams } from 'react-router-dom'
import Faq from '../components/Faq'
import Img from '../components/Img'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { UNIVERSITIES, LAST_REVIEWED, DATES_CHECKED, feesYearOf } from '../data/universities'
import { useSeo, graph, absolute, faqSchema } from '../hooks/useSeo'
import NotFound from './NotFound'
import { slugify } from '../lib/slug'
import { resolveStatus, scopeNote } from '../lib/rounds'
import { withChoice } from '../lib/choice'
import RoundStatus from '../components/RoundStatus'
import { whatsappLink } from '../lib/whatsapp'
import { useToday } from '../hooks/useToday'

export default function UniversityDetail() {
  const { slug } = useParams()
  const university = UNIVERSITIES.find((u) => slugify(u.name) === slug)

  if (!university) return <NotFound />

  // Split in two so the hooks below always run the same number of times for a given component,
  // whichever address the visitor moves between.
  return <UniversityPage key={slug} slug={slug} university={university} />
}

function UniversityPage({ slug, university: u }) {
  const photo = IMAGES[u.photo]
  const path = `/universities/${slug}`
  const next = NEXT[u.country]
  const siblings = UNIVERSITIES.filter((x) => x.country === u.country && x.name !== u.name)
  const today = useToday()
  // One status for each degree, because a Master date says nothing about a Bachelor.
  const byLevel = u.lvl.map((level) => ({ level, status: resolveStatus(u, today, { level }) }))
  const rounds = resolveStatus(u, today).rounds
  const faqs = questionsFor(u)
  const title = `${u.name} for Pakistani Students: Fees and Dates`
  const description = `${u.name} in ${u.city}: ${u.fees[0] ? `fees from ${u.fees[0].v.replace('About ', 'about ')}, ` : 'fees, '}September 2027 deadlines, marks, IELTS and scholarships for students applying from Pakistan.`

  useSeo(title, description, {
    path,
    bare: true,
    image: photo.src,
    jsonLd: graph(
      { '@type': 'WebPage', name: title, url: absolute(path), description, dateModified: '2026-12-21' },
      {
        '@type': 'CollegeOrUniversity',
        name: u.name,
        url: u.official,
        address: {
          '@type': 'PostalAddress',
          addressLocality: u.city,
          addressCountry: u.country === 'Italy' ? 'IT' : 'FR',
        },
      },
      faqSchema(faqs),
    ),
  })

  return (
    <div className={u.country === 'Italy' ? 'is-italy' : 'is-france'}>
      <section className="page-hero">
        <Container className="page-hero-inner">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">{u.name}</h1>
            <p className="page-hero-text">
              Fees, deadlines and entry rules for students applying from Pakistan, with a link to the official
              page for each one.
            </p>
            <div className="hero-proof">
              <span>
                {u.city}, {u.country}
              </span>
              {byLevel.map(({ level, status }) => (
                <span key={level} className="is-status">
                  {level}: {status.text}
                </span>
              ))}
            </div>
            {photo.note ? <p className="m-0 mb-5 text-sm text-on-navy">{photo.note}</p> : null}
            <div className="actions">
              <Link
                to={withChoice('/apply', { university: u.name, country: u.country })}
                className="btn-primary"
              >
                Request a profile review
              </Link>
              <a href={u.official} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                University website
              </a>
            </div>
          </div>
          <div className="page-hero-media">
            <Img image={photo} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </Container>
      </section>

      <div className="px-5 py-14 lg:py-20">
        <Container className="guide-layout">
          <div className="guide-body">
            <section id="about">
              <h2>About the university</h2>
              <p>{u.detail}</p>
              <dl className="fact-table">
                <Fact label="Marks">{u.entry}</Fact>
                <Fact label="English for admission">{u.english}</Fact>
                <Fact label="Levels">{u.levels}</Fact>
                <Fact label="Subjects">{u.subjects.join(', ')}</Fact>
              </dl>
              <p className="text-sm text-slate">
                Entry and English rules last reviewed {LAST_REVIEWED}. They differ by course, so read your
                course page too.
              </p>
            </section>

            <section id="dates">
              <h2>Deadlines for September 2027</h2>
              <ul className="round-list">
                {byLevel.map(({ level, status }) => (
                  <li key={level}>
                    <b>{level}</b>
                    <RoundStatus status={status} scope={false} />
                    <span className="round-scope">{scopeNote(status)}</span>
                  </li>
                ))}
              </ul>
              {rounds.length > 0 ? (
                <dl className="fact-table">
                  {rounds.map((w) => (
                    <Fact key={w.id} label={`${w.for} (${w.lvl.join(' and ')})`}>
                      {w.text}
                      {w.part ? '. Not every course is in this round.' : ''}
                    </Fact>
                  ))}
                </dl>
              ) : null}
              <p>{u.applyBy}. Dates are days only. The official page gives the closing time.</p>
              <Checked>
                <a href={u.datesUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  Official dates
                </a>
              </Checked>
            </section>

            <section id="fees">
              <h2>Fees for Pakistani students</h2>
              {u.fees.length > 0 && (
                <dl className="fact-table">
                  {u.fees.map((f) => (
                    <Fact key={f.l} label={f.l}>
                      {f.v}
                    </Fact>
                  ))}
                </dl>
              )}
              <p>{u.feesNote}</p>
              <Checked prefix={`Amounts are for ${feesYearOf(u)}. `}>
                <a href={u.feesUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  Official fees page
                </a>
              </Checked>
            </section>

            <section id="scholarships">
              <h2>Scholarships</h2>
              <p>{u.funding}</p>
              {u.fundingUrl && (
                <p>
                  <a href={u.fundingUrl} target="_blank" rel="noopener noreferrer" className="link">
                    Official scholarship page
                  </a>
                </p>
              )}
              <p>
                <Link to={next.funding.to} className="link">
                  {next.funding.label}
                </Link>
              </p>
            </section>

            <section id="apply">
              <h2>How to apply from Pakistan</h2>
              <ol className="route">
                {next.steps(u).map((step) => (
                  <li key={step.t}>
                    <h3>{step.t}</h3>
                    <p>
                      {step.d}{' '}
                      {step.to && (
                        <Link to={step.to} className="link">
                          {step.link}
                        </Link>
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="questions">
              <h2>Questions about {u.name}</h2>
              <Faq items={faqs} />
            </section>

            <section id="more">
              <h2>Other universities in {u.country}</h2>
              <ul className="card-row is-three">
                {siblings.map((s) => (
                  <li key={s.name}>
                    <Link to={`/universities/${slugify(s.name)}`}>
                      <Img image={IMAGES[s.photo]} className="card-photo" sizes="248px" />
                      <h3 className="mt-3! text-xl!">{s.name}</h3>
                    </Link>
                    <p>{s.city}</p>
                  </li>
                ))}
              </ul>
              <p className="more-link">
                <Link to={next.country.to} className="link">
                  {next.country.label}
                </Link>
              </p>
            </section>
          </div>

          <aside className="guide-aside">
            <div className="aside-card">
              <h2>Can you get in?</h2>
              <p>
                Send your last qualification, your marks and the course you want. We will tell you what is
                missing before you pay an application fee.
              </p>
              <a
                href={whatsappLink(path, { university: u.name, intake: u.intake })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark w-full"
              >
                Ask on WhatsApp
              </a>
              <Link
                to={withChoice('/contact', { university: u.name, country: u.country })}
                className="btn-secondary mt-2.5 w-full"
              >
                Book a free 30-minute call
              </Link>
            </div>
          </aside>
        </Container>
      </div>
    </div>
  )
}

function Fact({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function Checked({ prefix = '', children }) {
  return (
    <p className="text-sm text-slate">
      {prefix}Checked {DATES_CHECKED}. {children}.
    </p>
  )
}

// Built from the same facts as the page, so an answer can never disagree with the section above it.
function questionsFor(u) {
  const visa =
    u.country === 'Italy'
      ? ' For the visa, the Italian Embassy in Islamabad also asks for a B2 certificate such as IELTS or TOEFL, so plan to take a test in any case.'
      : ' Campus France may also ask about your English at the interview.'
  return [
    {
      q: `How much does ${u.name} cost for Pakistani students?`,
      a: `${u.fees.length ? `${u.fees.map((f) => `${f.l}: ${f.v}`).join('. ')} in ${feesYearOf(u)}. ` : ''}${u.feesNote}`,
    },
    {
      q: `When is the deadline to apply to ${u.name} for September 2027?`,
      a: `${u.applyBy}. Checked on ${DATES_CHECKED}. Some courses close earlier, so confirm yours on the official page.`,
    },
    {
      q: `Can I apply to ${u.name} without IELTS?`,
      a: `${
        u.moiAccepted
          ? `For admission, often yes. The usual rule is: ${u.english}.`
          : `Usually not. The university asks for ${u.english}.`
      }${visa}`,
    },
    {
      q: `What marks do I need for ${u.name}?`,
      a: `As a guide: ${u.entry}. Each course sets its own rule, and your subjects have to match the course.`,
    },
  ]
}

// The route for each country, each step pointing at the guide on this site that covers it in full.
const NEXT = {
  Italy: {
    country: { label: 'Everything about studying in Italy', to: '/italy' },
    funding: {
      label: 'How the DSU scholarship works, and the papers it needs',
      to: '/blog/dsu-scholarship-italy-for-pakistani-students',
    },
    steps: (u) => [
      {
        t: 'Check your course page',
        d: `Confirm the entry rule, the English proof and the deadline for your exact course at ${u.name}.`,
      },
      {
        t: 'Start attestation now',
        d: 'IBCC for Matric and FSc, HEC for a degree, then the MOFA apostille. This is the slowest part.',
        link: 'See the right order',
        to: '/blog/hec-ibcc-mofa-attestation-order',
      },
      {
        t: 'Apply to the university',
        d: 'On its own website, with your transcripts, passport, English proof, CV and motivation letter.',
      },
      {
        t: 'Pre-enrol on Universitaly',
        d: 'After you accept an offer. You will also need a CIMEA statement or a Declaration of Value.',
      },
      {
        t: 'Prepare the visa file',
        d: '€10,179.85 in your own account, a B2 language certificate and apostilled documents.',
        link: 'Read the Italy visa guide',
        to: '/blog/italy-student-visa-from-pakistan',
      },
    ],
  },
  France: {
    country: { label: 'Everything about studying in France', to: '/france' },
    funding: {
      label: 'How the Eiffel scholarship works',
      to: '/blog/eiffel-scholarship-france-for-pakistani-students',
    },
    steps: (u) => [
      {
        t: 'Check your course page',
        d: `Confirm the language, the entry rule and which application route your course at ${u.name} uses.`,
      },
      {
        t: 'Prepare your documents',
        d: 'IBCC for Matric and FSc, HEC for a degree, then MOFA, and a translation if the university asks.',
        link: 'See the right order',
        to: '/blog/hec-ibcc-mofa-attestation-order',
      },
      {
        t: 'Apply',
        d: 'Through Campus France (Études en France) for most courses, or on the school’s own website where it takes direct applications.',
        link: 'See all the dates',
        to: '/blog/intake-deadlines-italy-france',
      },
      {
        t: 'Campus France interview',
        d: 'A short conversation about your studies, your course and what you plan to do with it.',
      },
      {
        t: 'Apply for the visa',
        d: 'With your acceptance and at least €877.50 for each month of study.',
        link: 'Read the France visa guide',
        to: '/blog/france-student-visa-from-pakistan',
      },
    ],
  },
}
