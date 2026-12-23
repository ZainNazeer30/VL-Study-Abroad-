import { useState } from 'react'
import { Link } from 'react-router-dom'
import Faq from '../components/Faq'
import Img from '../components/Img'
import { inputClass, Container } from '../components/ui'
import {
  UNIVERSITIES,
  SUBJECTS,
  LAST_REVIEWED,
  DATES_CHECKED,
  FEES_YEAR,
  feesYearOf,
} from '../data/universities'
import { SCIENCES_PO } from '../data/fees'
import { IMAGES } from '../data/images'
import { useSeo, graph, faqSchema, absolute } from '../hooks/useSeo'
import { slugify } from '../lib/slug'
import { resolveStatus } from '../lib/rounds'
import { withChoice } from '../lib/choice'
import RoundStatus from '../components/RoundStatus'
import { useToday } from '../hooks/useToday'

const selectClass =
  'w-full min-w-0 rounded-md border border-line bg-white px-3 py-3 text-base text-ink outline-none focus:border-navy'

const emptyFilters = {
  query: '',
  country: '',
  level: '',
  subject: '',
  english: '',
  budget: '',
  unknownFees: false,
  openNow: false,
}
const BUDGETS = [
  ['1500', 'Up to €1,500'],
  ['3000', 'Up to €3,000'],
  ['4000', 'Up to €4,000'],
]

// Tuition only, for the degree chosen (or any degree the university teaches). A range must fit in
// full, so "€300 to €1,500" fits a €1,500 limit and "€2,790 to €2,990" does not fit €2,800.
function fitsBudget(u, level, max) {
  const levels = level ? [level] : u.lvl
  return levels.some((l) => u.tuition?.[l] && u.tuition[l][1] <= max)
}
function feeUnknown(u, level) {
  const levels = level ? [level] : u.lvl
  return levels.every((l) => !u.tuition?.[l])
}

function matchEnglish(u, english) {
  if (!english) return true
  if (english === 'MOI letter accepted') return u.moiAccepted === true
  if (english === 'IELTS or TOEFL required') return u.moiAccepted !== true
  return true
}

// The questions below are on the page for a visitor to read. They are also handed to Google as
// FAQ structured data, which is only allowed when both are true, so if you edit one, edit both.
const FAQS = [
  {
    q: 'Which universities in Italy and France can I apply to from Pakistan without IELTS?',
    a: 'Several Italian public universities, including Bologna, Sapienza and Padua on many courses, accept a Medium of Instruction letter from your last institution instead of an IELTS or TOEFL score. Filter this page by "MOI letter accepted" to see which ones. French universities are stricter and usually want a test score. Remember the visa as well: the Italian Embassy in Islamabad asks for a B2 certificate such as IELTS, even if the university took a letter.',
  },
  {
    q: 'What CGPA or percentage do I need for a university in Italy or France?',
    a: 'Most public universities in both countries are reachable with 60 percent and above, or roughly a CGPA of 2.5 out of 4. The technical universities and the selective Paris institutions ask for more, generally 70 percent or a CGPA of 3.0. Grades rarely decide an application on their own; a complete, correctly attested file submitted inside the window matters more.',
  },
  {
    q: 'When do applications open for the September 2027 intake?',
    a: 'It depends on the university. In Italy, Padua opened in September 2026, Politecnico di Milano in October and Politecnico di Torino on 18 December, with deadlines between 28 January and 31 March 2027. In France, the Campus France Pakistan round for September 2027 ran from 1 October to 15 December 2026 and is closed. Schools that take applications on their own website, such as Sciences Po, have later dates. The table on this page shows each one.',
  },
  {
    q: 'Can I still apply for a February 2027 intake?',
    a: 'For Italy, no. The cut-off for filing a visa application for the 2026/27 academic year was 30 November 2026, and universities such as Politecnico di Torino keep second-semester enrolment for EU applicants and people who already live in Italy. In France a few schools have January to March starts, and Campus France Pakistan takes files for those until 30 December 2026 if you already hold an admission. For almost everyone, September 2027 is the realistic target.',
  },
  {
    q: 'Do I have to pay tuition fees upfront to a university in Italy or France?',
    a: 'Not when you apply, apart from any application fee. Italian public universities bill in instalments, and the amount usually depends on assessed family income. In France you pay when you enrol, and some public universities ask new non-EU students for the full amount at once: €2,902 for a Bachelor or €3,950 for a Master in 2026/27. Have that money ready before you travel.',
  },
  {
    q: 'How many universities should I apply to?',
    a: 'Between six and eight, split across ambition levels: two you would be lucky to get, four that fit your profile, two you are confident of. Applying to eight ambitious choices is the most common way a student loses an entire year, and it costs the same in application fees as a balanced list.',
  },
]

export default function Universities() {
  useSeo(
    'Universities in Italy and France',
    'Universities in Italy and France that accept Pakistani students. Entry grades, IELTS or MOI, intake dates and application deadlines, side by side.',
    {
      path: '/universities',
      image: IMAGES.universitiesHero.src,
      jsonLd: graph(
        {
          '@type': 'CollectionPage',
          name: 'Universities in Italy and France for Pakistani students',
          url: absolute('/universities'),
          description:
            'Universities in Italy and France that Pakistani students can apply to, with entry requirements, English requirements, intake dates and application deadlines.',
          dateModified: '2026-12-21',
          inLanguage: 'en',
        },
        {
          '@type': 'ItemList',
          name: 'Universities in Italy and France for Pakistani students',
          numberOfItems: UNIVERSITIES.length,
          itemListOrder: 'https://schema.org/ItemListUnordered',
          itemListElement: UNIVERSITIES.map((u, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'CollegeOrUniversity',
              name: u.name,
              description: u.detail,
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
        // The questions below the table, offered for the expandable answer boxes in Google.
        faqSchema(FAQS),
      ),
    },
  )
  const today = useToday()
  const [f, setF] = useState(emptyFilters)

  const setField = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }))
  }
  const clearAll = () => {
    setF(emptyFilters)
  }
  const showAllDates = () => setF((s) => ({ ...s, openNow: false }))

  const filtering = Object.values(f).some(Boolean)
  // The status depends on the degree and subject chosen, the same way as on every other page.
  const results = UNIVERSITIES.map((u, i) => ({
    ...u,
    id: i,
    status: resolveStatus(u, today, { level: f.level, subject: f.subject }),
  })).filter((u) => {
    const q = f.query.trim().toLowerCase()
    const max = Number(f.budget)
    return (
      (!q || `${u.name} ${u.city}`.toLowerCase().includes(q)) &&
      (!f.country || u.country === f.country) &&
      (!f.level || u.lvl.includes(f.level)) &&
      (!f.subject || u.subjects.includes(f.subject)) &&
      matchEnglish(u, f.english) &&
      (!max || fitsBudget(u, f.level, max) || (f.unknownFees && feeUnknown(u, f.level))) &&
      (!f.openNow || u.status.open)
    )
  })
  const ask = withChoice('/contact', { country: f.country, degree: f.level })

  return (
    <div>
      <section className="page-hero">
        <Container className="page-hero-inner">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">Universities in Italy and France for Pakistani students</h1>
            <p className="page-hero-text">
              See the marks, English rules, fees and deadlines for each one, and filter for what fits you.
            </p>
            <div className="actions">
              <Link to="/universities/bachelors" className="btn-secondary">
                Bachelor degrees
              </Link>
              <Link to="/universities/masters" className="btn-secondary">
                Master degrees
              </Link>
            </div>
          </div>
          <div className="page-hero-media">
            <Img
              image={IMAGES.universitiesHero}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full"
            />
          </div>
        </Container>
      </section>

      <section className="px-5 pt-8 lg:pt-12">
        <Container>
          <h2 className="sr-only">Find a university</h2>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-6">
            <div className="col-span-2 md:col-span-3 lg:col-span-1">
              <label htmlFor="uni-search" className="sr-only">
                Search universities by name or city
              </label>
              <input
                id="uni-search"
                type="search"
                value={f.query}
                onChange={setField('query')}
                placeholder="University or city"
                aria-describedby="uni-count"
                className={inputClass}
              />
            </div>
            <Filter
              id="filter-country"
              label="Country"
              value={f.country}
              onChange={setField('country')}
              options={['Italy', 'France']}
            />
            <Filter
              id="filter-level"
              label="Degree level"
              value={f.level}
              onChange={setField('level')}
              options={['Bachelor', 'Master']}
            />
            <Filter
              id="filter-subject"
              label="Subject"
              value={f.subject}
              onChange={setField('subject')}
              options={SUBJECTS}
            />
            <Filter
              id="filter-english"
              label="English proof"
              value={f.english}
              onChange={setField('english')}
              options={['MOI letter accepted', 'IELTS or TOEFL required']}
            />
            <Filter
              id="filter-budget"
              label="Tuition a year"
              anyLabel="Any tuition"
              value={f.budget}
              onChange={setField('budget')}
              options={BUDGETS}
            />
          </div>
          {f.budget && (
            <label className="mt-3 flex items-center gap-2.5 text-[0.9375rem]">
              <input
                type="checkbox"
                checked={f.unknownFees}
                onChange={(e) => setF((s) => ({ ...s, unknownFees: e.target.checked }))}
                className="h-5 w-5 accent-navy"
              />
              Also show universities without a fixed fee
            </label>
          )}
          <p className="m-0 mt-2 text-sm text-slate">
            The tuition filter counts tuition only, for {FEES_YEAR} (Sciences Po: {SCIENCES_PO.year}), and the
            whole fee range must fit. Rent and living costs are extra.
          </p>
          <div className="mb-4 mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              aria-pressed={f.openNow}
              onClick={() => setF((s) => ({ ...s, openNow: !s.openNow }))}
              className={`cursor-pointer rounded-full border-2 px-5 pb-2 pt-2.5 font-semibold leading-tight ${f.openNow ? 'border-navy bg-navy text-white' : 'border-navy bg-white text-navy hover:bg-surface'}`}
            >
              Open for applications now
            </button>
            <p id="uni-count" className="m-0 text-[0.9375rem]" role="status">
              {results.length} {results.length === 1 ? 'university' : 'universities'}
              {f.openNow ? ' with a confirmed open round' : ''}
            </p>
            {filtering && (
              <button type="button" onClick={clearAll} className="link cursor-pointer text-[0.9375rem]">
                Reset all filters
              </button>
            )}
          </div>

          <ul className="m-0 grid list-none gap-3 p-0">
            {results.map((u) => (
              <Result key={u.id} u={u} />
            ))}
          </ul>

          {results.length === 0 && (
            <div className="rounded-lg bg-surface p-8">
              <p className="m-0 mb-1.5 text-lg font-semibold text-navy">
                {f.openNow
                  ? 'No confirmed open round matches your selection.'
                  : 'No university matches your selection.'}
              </p>
              <p className="m-0 mb-4">
                {f.openNow
                  ? 'Some courses set their own dates. Check individual course pages or ask a counsellor to review your options.'
                  : 'Change or reset a filter, or ask a counsellor. We work with more universities than we list here.'}
              </p>
              <div className="actions mt-0!">
                {f.openNow ? (
                  <button type="button" onClick={showAllDates} className="btn-secondary">
                    Show all dates
                  </button>
                ) : (
                  <button type="button" onClick={clearAll} className="btn-secondary">
                    Reset all filters
                  </button>
                )}
                <Link to={ask} className="btn-primary">
                  Ask about my options
                </Link>
              </div>
            </div>
          )}

          <p className="source-note">
            Dates and fees checked {DATES_CHECKED}. Fees are for {FEES_YEAR}, except Sciences Po, which has
            published {SCIENCES_PO.year}. Marks and English rules reviewed {LAST_REVIEWED}. All of them differ
            by course, so confirm yours on the official page.
          </p>
        </Container>
      </section>

      <div className="px-5 pb-14 pt-16 lg:pb-20 lg:pt-24">
        <Container className="guide-layout">
          <div className="guide-body">
            <p className="guide-disclosure-intro">
              Short answers on entry rules, costs and document timing. Open any of them for the detail.
            </p>
            <details className="guide-disclosure">
              <summary>
                <h2>What Italian and French universities ask for</h2>
              </summary>
              <p>
                For a Bachelor, both countries want your Matric and FSc or Intermediate results, attested by
                IBCC and then MOFA. For a Master, they want your Bachelor degree and transcript, attested by
                HEC and then MOFA. On top of that comes proof of English, and for most courses a motivation
                letter and a CV.
              </p>
              <p>
                A 60 to 70 percent average, or a CGPA of about 2.5 out of 4, opens many public universities in
                both countries. What decides the outcome more often is whether the file is complete and on
                time, and whether the motivation letter was written for that course.
              </p>
              <p>
                Several Italian universities accept a Medium of Instruction letter for admission, but the
                Italian visa needs a B2 certificate. Our guide on{' '}
                <Link to="/blog/study-without-ielts" className="link">
                  applying without IELTS
                </Link>{' '}
                explains how to plan for both.
              </p>
            </details>

            <details className="guide-disclosure">
              <summary>
                <h2>Your own deadline comes earlier</h2>
              </summary>
              <p>
                Attestation through IBCC or HEC and then MOFA needs six to ten weeks, and Campus France
                Pakistan closes its round months before the French universities close theirs. A student who
                begins in January for a March deadline is already in a hurry.
              </p>
              <p>
                The{' '}
                <Link to="/blog/intake-deadlines-italy-france" className="link">
                  deadline guide
                </Link>{' '}
                shows what should be finished in each month, and the{' '}
                <Link to="/blog/hec-ibcc-mofa-attestation-order" className="link">
                  attestation guide
                </Link>{' '}
                has the right order.
              </p>
            </details>

            <details className="guide-disclosure">
              <summary>
                <h2>How to read the fees</h2>
              </summary>
              <p>
                Italian universities set their own rules. Some, such as Sapienza and Bologna, have a low fixed
                fee for students whose family lives outside Italy. Others charge non-EU students the top rate
                whatever the income. French public universities all use one national rate. A scholarship
                changes the sum more than the choice of university does, so look at{' '}
                <Link to="/scholarships" className="link">
                  scholarships
                </Link>{' '}
                and{' '}
                <Link to="/blog/cost-of-studying-in-italy-and-france" className="link">
                  the full cost of a year
                </Link>{' '}
                together.
              </p>
            </details>

            <details className="guide-disclosure">
              <summary>
                <h2>Building your shortlist</h2>
              </summary>
              <ul className="plain-list">
                <li>
                  Six to eight applications: two ambitious, four realistic and two you are confident of.
                </li>
                <li>Check the language of teaching for every year of the course.</li>
                <li>Ask about housing before you accept. DSU and CROUS rooms can halve your largest cost.</li>
                <li>
                  Plan backwards from the visa appointment in Islamabad. It takes longer than the admission.
                </li>
              </ul>
              <p>
                More on this in{' '}
                <Link to="/blog/choosing-a-university-in-italy-or-france" className="link">
                  how to choose a university
                </Link>
                .
              </p>
            </details>

            <section>
              <h2>Common questions about applying</h2>
              <Faq items={FAQS} />
            </section>
          </div>

          <aside className="guide-aside">
            <div className="aside-card">
              <h2>Want us to choose with you?</h2>
              <p>Tell us your marks and budget and we will suggest a list, free.</p>
              <Link
                to={withChoice('/apply', { country: f.country, degree: f.level })}
                className="btn-dark w-full"
              >
                Request a personalised shortlist
              </Link>
            </div>
          </aside>
        </Container>
      </div>
    </div>
  )
}

function Result({ u }) {
  const to = `/universities/${slugify(u.name)}`
  return (
    <li
      className={`grid gap-x-7 gap-y-4 rounded-[24px] bg-surface p-3 sm:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,0.8fr)_minmax(0,1.2fr)] ${u.country === 'Italy' ? 'is-italy' : 'is-france'}`}
    >
      <Link to={to} tabIndex="-1" aria-hidden="true">
        <Img
          image={IMAGES[u.photo]}
          className="aspect-[16/10] h-full w-full rounded-[16px]"
          sizes="(min-width: 640px) 272px, 100vw"
        />
      </Link>
      <div className="px-2 sm:px-0 sm:pt-3">
        <h3 className="m-0 text-2xl">
          <Link to={to} className="hover:text-(--country)">
            {u.name}
          </Link>
        </h3>
        <p className="m-0 mt-0.5 text-slate">
          {u.city}, {u.country}. {u.levels}
        </p>
        <p className="m-0 mt-2.5">
          <RoundStatus status={u.status} />
        </p>
        <p className="m-0 mt-1 text-sm text-slate">
          For {u.intake === 'Sep 2027' ? 'September 2027' : u.intake}
        </p>
        <p className="m-0 mt-3 hidden lg:block">{u.subjects.join(', ')}</p>
      </div>
      <dl className="m-0 grid content-start gap-y-1.5 px-2 pb-3 sm:col-start-2 sm:px-0 sm:pr-4 lg:col-start-3 lg:pt-4">
        <Detail label={`Fees ${feesYearOf(u)}`}>
          {u.fees.length ? u.fees.map((x) => `${x.v} (${x.l})`).join('. ') : 'No single figure, see its page'}
        </Detail>
        <Detail label="Marks">{u.entry}</Detail>
        <Detail label="English">{u.english}</Detail>
        <Detail label="Deadline">{u.applyBy}</Detail>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          <Link to={to} className="link">
            Check fees, entry rules and dates
          </Link>
          <Link to={withChoice('/contact', { university: u.name, country: u.country })} className="link">
            Ask about {u.name.length > 22 ? 'this university' : u.name}
          </Link>
        </div>
      </dl>
    </li>
  )
}

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-2">
      <dt className="text-slate">{label}</dt>
      <dd className="m-0 font-semibold text-navy">{children}</dd>
    </div>
  )
}

// A labelled filter dropdown. The visible prompt doubles as the accessible name.
function Filter({ id, label, anyLabel, value, onChange, options }) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        Filter by {label.toLowerCase()}
      </label>
      <select id={id} value={value} onChange={onChange} className={selectClass}>
        <option value="">{anyLabel || label}</option>
        {options.map((o) => {
          const [v, text] = Array.isArray(o) ? o : [o, o]
          return (
            <option key={v} value={v}>
              {text}
            </option>
          )
        })}
      </select>
    </div>
  )
}
