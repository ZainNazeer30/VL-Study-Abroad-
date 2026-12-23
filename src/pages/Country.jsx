import { Link } from 'react-router-dom'
import ApplicationCalendar from '../components/ApplicationCalendar'
import Faq from '../components/Faq'
import Img from '../components/Img'
import { Container } from '../components/ui'
import { Field, Honeypot } from '../components/Field'
import { useLeadForm, PHONE_HINT } from '../hooks/useLeadForm'
import { COUNTRIES } from '../data/countries'
import { GUIDE_PDFS } from '../data/site'
import { IMAGES } from '../data/images'
import { POST_BY_SLUG } from '../data/blog'
import { UNIVERSITIES } from '../data/universities'
import { useSeo, faqSchema, graph, absolute } from '../hooks/useSeo'
import { slugify } from '../lib/slug'
import { whatsappLink } from '../lib/whatsapp'
import { withChoice } from '../lib/choice'

const COUNTRY_GUIDES = {
  italy: [
    'italy-student-visa-from-pakistan',
    'dsu-scholarship-italy-for-pakistani-students',
    'study-without-ielts',
    'hec-ibcc-mofa-attestation-order',
    'cost-of-studying-in-italy-and-france',
    'italy-vs-france-for-pakistani-students',
  ],
  france: [
    'france-student-visa-from-pakistan',
    'eiffel-scholarship-france-for-pakistani-students',
    'intake-deadlines-italy-france',
    'hec-ibcc-mofa-attestation-order',
    'cost-of-studying-in-italy-and-france',
    'italy-vs-france-for-pakistani-students',
  ],
}

const CONTENTS = [
  ['who', 'Who can apply'],
  ['universities', 'Universities'],
  ['costs', 'Fees and living costs'],
  ['scholarships', 'Scholarships'],
  ['requirements', 'What you need to apply'],
  ['steps', 'Step by step'],
  ['visa', 'Student visa'],
  ['life', 'Student life'],
  ['questions', 'Questions'],
  ['guides', 'Guides to read next'],
]

const UNIVERSITY_BY_NAME = Object.fromEntries(UNIVERSITIES.map((u) => [u.name, u]))

export default function Country({ which }) {
  const c = COUNTRIES[which]
  const path = `/${which}`
  const guides = COUNTRY_GUIDES[which].map((slug) => POST_BY_SLUG[slug]).filter(Boolean)
  const visaGuide = guides[0]
  const guidePdf = GUIDE_PDFS[which]

  useSeo(c.seoTitle, c.metaDescription, {
    path,
    bare: true,
    image: IMAGES[c.heroKey].src,
    jsonLd: graph(
      {
        '@type': 'WebPage',
        name: c.heroTitle,
        url: absolute(path),
        dateModified: '2026-12-21',
        about: { '@type': 'Country', name: c.name },
      },
      faqSchema(c.faqs),
    ),
  })

  return (
    <div className={which === 'italy' ? 'is-italy' : 'is-france'}>
      <section className="page-hero">
        <Container className="page-hero-inner">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">{c.heroTitle}</h1>
            <p className="page-hero-text">{c.heroText}</p>
            <div className="actions">
              <Link to={withChoice('/contact', { country: c.name })} className="btn-primary">
                Book a free 30-minute call
              </Link>
              <a href="#open-now" className="btn-secondary">
                See what is still open
              </a>
            </div>
          </div>
          <div className="page-hero-media">
            <Img image={IMAGES[c.heroKey]} loading="eager" fetchPriority="high" className="h-full w-full" />
          </div>
        </Container>
      </section>

      <section className="px-5 pt-3">
        <Container>
          <dl className="figures">
            {c.figures.map((k) => (
              <div key={k.l}>
                <dt>{k.l}</dt>
                <dd>{k.v}</dd>
              </div>
            ))}
          </dl>
          <p className="source-note">
            Checked in December 2026. The official pages are listed at the end of this page.
          </p>
        </Container>
      </section>

      <ApplicationCalendar
        country={c.name}
        title={`Open in ${c.name} for September 2027`}
        intro={c.boardIntro}
      />

      <div className="px-5 pb-16 lg:pb-24">
        <Container className="guide-layout">
          <div className="guide-body">
            <section id="who">
              <h2>Who can study in {c.name} from Pakistan?</h2>
              {c.whoCan.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>

            <section id="universities">
              <h2>Universities in {c.name} for Pakistani students</h2>
              <ul className="m-0 grid list-none gap-9 p-0">
                {c.unis.map((u) => (
                  <UniversityRow key={u.name} item={u} university={UNIVERSITY_BY_NAME[u.name]} />
                ))}
              </ul>
              <p className="mt-5!">
                <Link to="/universities" className="link">
                  Filter all universities by subject and level
                </Link>
              </p>
              <h3>Subjects students choose most</h3>
              <p>{c.courses.join(', ')}.</p>
            </section>

            <section id="costs">
              <h2>What does it cost to study in {c.name}?</h2>
              <dl className="fact-table">
                {c.costs.map((cost) => (
                  <div key={cost.l}>
                    <dt>{cost.l}</dt>
                    <dd>{cost.v}</dd>
                  </div>
                ))}
              </dl>
              <p>{c.costNote}</p>
            </section>

            <section id="scholarships">
              <h2>Scholarships in {c.name} for Pakistani students</h2>
              {c.scholarships.map((sc) => (
                <div key={sc.name} className="mb-3 rounded-lg bg-surface px-5 pb-4 pt-5">
                  <h3 className="mt-0!">{sc.name}</h3>
                  <p className="m-0!">
                    <span className={`font-semibold ${sc.fullyFunded ? 'text-green' : 'text-navy'}`}>
                      {sc.fullyFunded ? 'Can cover most of your costs.' : `${sc.label || 'Fee reduction'}.`}
                    </span>{' '}
                    {sc.d}
                  </p>
                </div>
              ))}
              <p className="mt-2!">
                <Link to="/scholarships" className="link">
                  Check which scholarships fit you
                </Link>
              </p>
            </section>

            <section id="requirements">
              <h2>What you need to apply</h2>
              <ul className="plain-list">
                {c.requirements.map((rq) => (
                  <li key={rq}>{rq}</li>
                ))}
              </ul>
              <p>
                Pakistani certificates need IBCC or HEC first and MOFA after that. The{' '}
                <Link to="/blog/hec-ibcc-mofa-attestation-order" className="link">
                  attestation guide
                </Link>{' '}
                has the order and the waiting times.
              </p>
            </section>

            <section id="steps">
              <h2>How to apply to {c.name} from Pakistan, step by step</h2>
              <ol className="route">
                {c.timeline.map((step) => (
                  <li key={step.t}>
                    <h3>{step.t}</h3>
                    <span className="when">{step.when}</span>
                    <p>{step.d}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="visa">
              <h2>{c.name} student visa from Pakistan</h2>
              <p>{c.visaIntro}</p>
              <h3>What goes in the file</h3>
              <ul className="plain-list">
                {c.visaDocs.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <div className="callout">
                <p>{c.visaNote}</p>
              </div>
              <p>
                Read{' '}
                <Link to={`/blog/${visaGuide.slug}`} className="link">
                  the full {c.name} student visa guide
                </Link>{' '}
                or{' '}
                <a href={guidePdf.file} download className="link">
                  download the checklist
                </a>{' '}
                (PDF, {guidePdf.pages}).
              </p>
            </section>

            <section id="life">
              <h2>Student life in {c.name}</h2>
              <Img image={IMAGES[c.lifeKey]} className="mb-5 aspect-[16/9] w-full rounded-lg" />
              <p>{c.lifestyle}</p>
            </section>

            <section id="questions">
              <h2>Questions about studying in {c.name}</h2>
              <Faq items={c.faqs} />
            </section>

            <section id="guides">
              <h2>Guides to read next</h2>
              <ul className="m-0 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link to={`/blog/${g.slug}`} className="link">
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <h3>Official pages we used</h3>
              <ul className="plain-list">
                {c.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-slate">
                Rules and amounts change every year. Read the official page again before you pay for anything.
              </p>
            </section>
          </div>

          <aside className="guide-aside is-toc" aria-label="On this page">
            <ul className="guide-toc">
              {CONTENTS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ul>
            <div className="aside-card max-[1000px]:hidden">
              <h2>Not sure where you fit?</h2>
              <p>Ask us on WhatsApp. You can share your marks later, if you want to.</p>
              <a
                href={whatsappLink(path, { country: c.name })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark w-full"
              >
                Ask which universities fit my marks
              </a>
            </div>
          </aside>
        </Container>
      </div>

      <RequestForm which={which} country={c.name} />
    </div>
  )
}

function UniversityRow({ item, university }) {
  const fee = university?.fees[0]
  return (
    <li className="grid gap-x-6 gap-y-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
      {university ? (
        <Img
          image={IMAGES[university.photo]}
          className="aspect-[3/2] w-full self-start rounded-lg"
          sizes="(min-width: 640px) 208px, 100vw"
        />
      ) : (
        <span aria-hidden="true" />
      )}
      <div>
        <h3 className="m-0! text-2xl!">
          {university ? (
            <Link to={`/universities/${slugify(item.name)}`} className="hover:text-(--country)">
              {item.name}
            </Link>
          ) : (
            item.name
          )}
        </h3>
        <p className="mt-1! mb-0!">
          {item.city}. {item.known}
        </p>
        <dl className="mb-0 mt-2.5 grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-2 gap-y-1">
          <dt className="text-slate">Deadline</dt>
          <dd className="m-0 font-semibold text-navy">{university?.applyBy || item.opens}</dd>
          {fee && (
            <>
              <dt className="text-slate">Fees</dt>
              <dd className="m-0 font-semibold text-navy">
                {fee.v} <span className="font-normal text-slate">({fee.l})</span>
              </dd>
            </>
          )}
        </dl>
      </div>
    </li>
  )
}

function RequestForm({ which, country }) {
  const {
    values: form,
    setField,
    submit,
    sending,
    error,
    fieldErrors,
    done: sent,
  } = useLeadForm(
    `${country} consultation request`,
    { name: '', phone: '', program: '' },
    { idFor: (key) => `${which}-${key}` },
  )

  const onSubmit = async (e) => {
    e.preventDefault()
    await submit({ required: ['name', 'phone'] })
  }

  return (
    <section
      className="on-navy mx-2 mb-2 rounded-[28px] bg-navy px-4 py-12 text-on-navy sm:mx-3 sm:mb-3 sm:px-2 lg:py-20"
      id="ask"
    >
      <Container className="grid gap-10 lg:grid-cols-[1fr_26rem] lg:gap-20">
        <div className="self-center">
          <h2 className="m-0 mb-4 text-[2.5rem] leading-[0.95] text-white lg:text-[4rem] lg:leading-[0.92]">
            Ask us about {country}
          </h2>
          <p className="m-0 max-w-md text-lg leading-relaxed">
            Leave your number and Kashan or Umer will call you within 24 hours. The first call is free and
            takes about 30 minutes.
          </p>
        </div>
        <div className="rounded-[22px] bg-white p-5 text-ink sm:p-7">
          {sent ? (
            <p className="m-0 py-8 text-center text-lg font-semibold text-green">
              Got it. We will be in touch within 24 hours.
            </p>
          ) : (
            <form onSubmit={onSubmit} noValidate className="relative flex flex-col gap-3.5">
              <Honeypot value={form.company} onChange={setField('company')} />
              <Field
                id={`${which}-name`}
                label="Full name"
                value={form.name}
                onChange={setField('name')}
                autoComplete="name"
                required
                invalid={Boolean(fieldErrors.name)}
                error={fieldErrors.name}
              />
              <Field
                id={`${which}-phone`}
                label="Phone or WhatsApp number"
                hint={PHONE_HINT}
                value={form.phone}
                onChange={setField('phone')}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                invalid={Boolean(fieldErrors.phone)}
                error={fieldErrors.phone}
              />
              <Field
                id={`${which}-program`}
                label="Subject you want to study"
                value={form.program}
                onChange={setField('program')}
              />
              <button
                type="submit"
                disabled={sending}
                className="btn-primary disabled:cursor-wait disabled:opacity-60"
              >
                {sending ? 'Sending…' : 'Request a call'}
              </button>
              <div role="alert" aria-live="polite" className="min-h-[1.2em] text-center text-sm text-rust">
                {error}
              </div>
              <p className="m-0 text-xs leading-relaxed text-slate">
                We use these details only to reply to you. We never sell them or pass them to other agents.
                See our{' '}
                <Link to="/privacy" className="link">
                  privacy policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </Container>
    </section>
  )
}
