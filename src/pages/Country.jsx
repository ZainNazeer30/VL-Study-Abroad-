import Img from '../components/Img'
import Faq from '../components/Faq'
import { Container } from '../components/ui'
import { Field, Honeypot } from '../components/Field'
import { useLeadForm, PHONE_HINT } from '../hooks/useLeadForm'
import { COUNTRIES } from '../data/countries'
import { GUIDE_PDFS } from '../data/site'
import { IMAGES } from '../data/images'
import { POST_BY_SLUG } from '../data/blog'
import { useSeo, faqSchema, graph, absolute } from '../hooks/useSeo'
import { Link } from 'react-router-dom'

const COUNTRY_GUIDES = {
  italy: [
    'italy-student-visa-from-pakistan',
    'hec-ibcc-mofa-attestation-order',
    'cost-of-studying-in-italy-and-france',
  ],
  france: [
    'france-student-visa-from-pakistan',
    'fully-funded-scholarships-for-pakistani-students',
    'study-without-ielts',
  ],
}

export default function Country({ which }) {
  const c = COUNTRIES[which]
  const path = `/${which}`
  const guides = (COUNTRY_GUIDES[which] || []).map((slug) => POST_BY_SLUG[slug]).filter(Boolean)
  const visaGuide = guides[0]
  const guidePdf = GUIDE_PDFS[which]

  useSeo(`Study in ${c.name} from Pakistan`, c.metaDescription, {
    path,
    image: IMAGES[c.heroKey]?.src,
    jsonLd: graph(
      {
        '@type': 'WebPage',
        name: `Study in ${c.name} from Pakistan`,
        url: absolute(path),
        about: { '@type': 'Country', name: c.name },
      },
      c.faqs?.length ? faqSchema(c.faqs) : null,
    ),
  })
  const {
    values: form,
    setField,
    submit,
    sending,
    error,
    done: sent,
  } = useLeadForm(`${c.name} consultation request`, { name: '', phone: '', program: '' })

  const onSubmit = async (e) => {
    e.preventDefault()
    await submit({ required: ['name', 'phone'] })
  }

  return (
    <div>
      {/* Hero */}
      <section className="px-5 sm:px-8 lg:px-12 pt-7 pb-6 lg:py-16">
        <Container className="lg:flex lg:items-center lg:gap-12">
          <div className="lg:flex-1">
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-4xl leading-tight text-navy m-0 mb-3">
              {c.heroTitle}
            </h1>
            <p className="text-base sm:text-base leading-relaxed m-0 mb-4.5 max-w-lg">{c.heroText}</p>
            <Link to="/contact" className="btn-primary w-full mb-4.5">
              Get a free {c.name} consultation
            </Link>
          </div>
          <div className="rounded-lg overflow-hidden h-[190px] lg:h-[340px] lg:flex-1">
            <Img image={IMAGES[c.heroKey]} loading="eager" fetchPriority="high" className="w-full h-full" />
          </div>
        </Container>
      </section>

      <div className="px-5 sm:px-8 lg:px-12 pt-8">
        <Container className="lg:max-w-3xl">
          <dl className="m-0 grid grid-cols-3 gap-4 border-y border-line py-5">
            {c.stats.map((k) => (
              <div key={k.l}>
                <dt className="text-sm text-slate">{k.l}</dt>
                <dd className="m-0 mt-1 font-serif text-xl font-semibold text-navy sm:text-2xl">{k.v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>

      {/* Reasons */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-4">
            Why study in {c.name}?
          </h2>
          <div className="flex flex-col sm:grid sm:grid-cols-2 sm:gap-x-8">
            {c.reasons.map((r, i) => (
              <div key={i} className="flex gap-3 py-2.5 border-b border-line-soft">
                <div>
                  <div className="font-medium text-base text-navy">{r.t}</div>
                  <div className="text-sm leading-normal text-slate mt-0.5">{r.d}</div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Popular universities */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            Popular universities
          </h2>
          <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2">
            {c.unis.map((u) => (
              <li key={u.name} className="border-b border-line py-4">
                <p className="m-0 font-semibold text-navy">
                  {u.name} <span className="font-normal text-mist">{u.city}</span>
                </p>
                <p className="m-0 mt-1 text-sm leading-relaxed">{u.known}</p>
                <p className="m-0 mt-1 text-sm font-semibold text-gold-ink">{u.opens}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Popular courses */}
      <section className="px-5 sm:px-8 lg:px-12 pt-7 lg:pt-12 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            Popular courses
          </h2>
          <ul className="m-0 list-disc columns-2 gap-10 pl-5 marker:text-gold sm:columns-3">
            {c.courses.map((co) => (
              <li key={co} className="py-1">
                {co}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Costs */}
      <section className="px-5 sm:px-8 lg:px-12 mt-8 lg:mt-14">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            Tuition and living costs
          </h2>
          <dl className="m-0 border-t border-line">
            {c.costs.map((cost) => (
              <div key={cost.l} className="flex justify-between gap-4 border-b border-line py-3">
                <dt>{cost.l}</dt>
                <dd className="m-0 whitespace-nowrap font-semibold text-navy">{cost.v}</dd>
              </div>
            ))}
          </dl>
          <p className="m-0 mt-3 text-sm text-slate">{c.costNote}</p>
        </Container>
      </section>

      {/* Scholarships */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            Scholarships in {c.name}
          </h2>
          <ul className="m-0 list-none border-t border-line p-0">
            {c.scholarships.map((sc) => (
              <li key={sc.name} className="border-b border-line py-4">
                <p className="m-0 font-semibold text-navy">
                  {sc.name}{' '}
                  <span className={`text-sm font-semibold ${sc.fullyFunded ? 'text-green' : 'text-mist'}`}>
                    {sc.fullyFunded ? 'Fully funded' : 'Fee reduction'}
                  </span>
                </p>
                <p className="m-0 mt-1 leading-relaxed">{sc.d}</p>
              </li>
            ))}
          </ul>
          <Link to="/scholarships" className="link mt-4 inline-block">
            See all scholarships
          </Link>
        </Container>
      </section>

      {/* Admission requirements */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            What you need to apply
          </h2>
          <ul className="m-0 list-disc space-y-2 pl-5 marker:text-gold">
            {c.requirements.map((rq) => (
              <li key={rq} className="leading-relaxed">
                {rq}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Visa timeline */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-1">
            Student visa process
          </h2>
          <p className="text-sm leading-normal m-0 mb-3">{c.visaIntro}</p>
          {visaGuide && (
            <p className="text-sm leading-normal m-0 mb-3">
              The documents, the bank statement and the questions asked at the appointment are all in{' '}
              <Link to={`/blog/${visaGuide.slug}`} className="link">
                the {c.name} student visa guide
              </Link>
              .
            </p>
          )}
          {guidePdf && (
            <a
              href={guidePdf.file}
              download
              className="flex justify-between items-center gap-3 border border-line rounded-md px-4 py-3 mb-4.5 hover:border-navy transition-colors"
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-navy">Download the checklist</span>
                <span className="block text-xs leading-snug text-mist mt-0.5">{guidePdf.blurb}</span>
              </span>
              <span className="text-gold-ink text-sm font-semibold whitespace-nowrap shrink-0">
                PDF, {guidePdf.pages}
              </span>
            </a>
          )}
          <div className="flex flex-col">
            {c.timeline.map((tl, i) => {
              const notLast = i < c.timeline.length - 1
              return (
                <div key={i} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <div className="w-[30px] h-[30px] rounded-full bg-gold-soft text-gold-ink flex items-center justify-center font-semibold text-sm shrink-0">
                      {tl.n}
                    </div>
                    {notLast && <div className="w-0.5 flex-1 bg-surface my-1" />}
                  </div>
                  <div className="pb-4.5">
                    <div className="flex gap-2 items-baseline flex-wrap">
                      <span className="font-semibold text-base text-navy">{tl.t}</span>
                      <span className="text-xs font-semibold text-gold">{tl.when}</span>
                    </div>
                    <div className="text-sm leading-normal text-slate mt-0.5">{tl.d}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Lifestyle */}
      <section className="px-5 sm:px-8 lg:px-12 pt-7 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl lg:flex lg:items-center lg:gap-8">
          <div className="lg:flex-1">
            <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3">
              Student life
            </h2>
            <p className="text-sm leading-relaxed m-0 mb-3.5 lg:mb-0">{c.lifestyle}</p>
          </div>
          <div className="rounded-lg overflow-hidden h-[160px] lg:h-[220px] lg:flex-1">
            <Img image={IMAGES[c.lifeKey]} className="w-full h-full" />
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            {c.name} questions
          </h2>
          <Faq items={c.faqs} />
        </Container>
      </section>

      {/* Guides for this country */}
      <section className="px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14 pb-1.5">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3.5">
            Read before you apply to {c.name}
          </h2>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {guides.map((g) => (
              <Link
                key={g.slug}
                to={`/blog/${g.slug}`}
                className="flex flex-col rounded-md border border-line bg-white overflow-hidden"
              >
                <div className="h-[100px]">
                  <Img image={IMAGES[g.image]} className="w-full h-full" />
                </div>
                <div className="p-3.5">
                  <div className="text-xs font-semibold text-gold-ink mb-1">
                    {g.category}, {g.read} min read
                  </div>
                  <div className="font-semibold text-sm text-navy leading-snug">{g.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Consultation form */}
      <section className="px-5 sm:px-8 lg:px-12 mt-8 mb-9 lg:mt-14 lg:mb-16">
        <Container className="lg:max-w-xl">
          <div className="rounded-lg bg-surface border border-line p-5 lg:p-8">
            <h2 className="font-display font-semibold text-xl text-navy m-0 mb-1.5">
              Talk to us about studying in {c.name}
            </h2>
            <p className="text-sm leading-normal m-0 mb-4">
              A free 30 minute call, honest advice, and no pressure to sign up.
            </p>
            {sent ? (
              <div className="bg-green-soft border border-green/20 rounded-md p-[18px] text-center">
                <div className="font-semibold text-base text-green">
                  Got it. We will be in touch within 24 hours.
                </div>
              </div>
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
                />
                <Field
                  id={`${which}-phone`}
                  label="Phone or WhatsApp number"
                  hint={PHONE_HINT}
                  value={form.phone}
                  onChange={setField('phone')}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={11}
                  required
                />
                <Field
                  id={`${which}-program`}
                  label="Program you are interested in"
                  value={form.program}
                  onChange={setField('program')}
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary disabled:opacity-60 disabled:cursor-wait"
                >
                  {sending ? 'Sending…' : 'Request a call'}
                </button>
                <div role="alert" aria-live="polite" className="text-sm text-rust text-center min-h-[1.2em]">
                  {error}
                </div>
                <p className="text-xs leading-relaxed text-slate m-0">
                  We use these details only to reply to you. We never sell them or pass them to other agents.
                  See our{' '}
                  <Link to="/privacy" className="text-gold-ink font-medium underline">
                    privacy policy
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </Container>
      </section>
    </div>
  )
}
