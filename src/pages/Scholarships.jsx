import { useState } from 'react'
import { Link } from 'react-router-dom'
import { withChoice } from '../lib/choice'
import { track } from '../lib/track'
import Img from '../components/Img'
import { IMAGES } from '../data/images'
import Faq from '../components/Faq'
import { Container } from '../components/ui'
import { useSeo, faqSchema, graph, absolute } from '../hooks/useSeo'
import {
  SCHOLARSHIPS,
  SCHOLARSHIPS_REVIEWED,
  SCHOLARSHIPS_UPDATED,
  SCHOLARSHIP_FAQS,
  COVERAGE_ROWS,
  SCHOLARSHIP_CALENDAR,
} from '../data/scholarships'

const TABS = ['All', 'Italy', 'France']
const checkerSelect = 'px-3.5 py-3 rounded-md border-none text-sm bg-white text-ink outline-none'

function buildResult({ country, level, grade }) {
  if (!country || !level || !grade) {
    return { title: 'Almost there', text: 'Answer all three questions to see what you might qualify for.' }
  }
  const strong = grade === 'Above 80%'
  const italy = country !== 'France'
  const france = country !== 'Italy'
  const fullyFunded = []
  const partial = []
  if (italy) {
    fullyFunded.push('the DSU scholarship, which is based on income and can cover tuition, housing and meals')
    if (strong) partial.push('university merit awards')
  }
  if (france) {
    if (strong && level !== 'Bachelor') {
      partial.push('the Eiffel scholarship (a monthly allowance, tuition is separate)')
    }
    partial.push('an exemption from the higher non-EU fee, which universities now give to few students')
  }
  if (strong && level === 'Master') fullyFunded.push('an Erasmus Mundus Joint Master')
  // Never "you will get" or "you will be considered": most of these need their own application,
  // and none is certain.
  const careful =
    'Most of these need their own application with its own deadline, and none of them is certain.'
  if (fullyFunded.length) {
    return {
      title: 'Worth checking: a fully funded route',
      text: `From your answers, look into ${fullyFunded.join(' and ')}. ${
        partial.length ? `Also worth a look: ${partial.join(' and ')}. ` : ''
      }${careful} A counsellor can check the rules and dates with you.`,
    }
  }
  return {
    title: 'Worth checking: options that lower the cost',
    text: `From your answers, look into ${partial.join(' and ') || 'a partial fee reduction'}. ${careful} A counsellor can look at your full profile and tell you which routes are realistic.`,
  }
}

export default function Scholarships() {
  useSeo(
    'Fully Funded Scholarships in Italy, France',
    'Which Italy and France scholarships are genuinely fully funded, which only cut your fees, and how the main options apply to students from Pakistan.',
    {
      path: '/scholarships',
      image: '/img/graduation-caps-throw-1200.jpg',
      jsonLd: graph(
        {
          '@type': 'CollectionPage',
          name: 'Scholarships in Italy and France for Pakistani students',
          url: absolute('/scholarships'),
          description:
            'Fully funded and partial scholarships in Italy and France, with what each one covers and who qualifies.',
        },
        {
          '@type': 'ItemList',
          name: 'Scholarships in Italy and France for Pakistani students',
          numberOfItems: SCHOLARSHIPS.length,
          itemListElement: SCHOLARSHIPS.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'EducationalOccupationalProgram',
              name: s.name,
              description: s.benefit,
              educationalCredentialAwarded: s.level,
              provider: { '@type': 'Organization', name: s.runBy },
              applicationDeadline: s.deadline,
            },
          })),
        },
        faqSchema(SCHOLARSHIP_FAQS),
      ),
    },
  )
  const [tab, setTab] = useState('All')
  const [fundedOnly, setFundedOnly] = useState(false)
  const [answers, setAnswers] = useState({ country: '', level: '', grade: '' })
  const [result, setResult] = useState(null)

  const setAnswer = (k) => (e) => {
    setAnswers((a) => ({ ...a, [k]: e.target.value }))
    setResult(null)
  }
  const runCheck = () => {
    setResult(buildResult(answers))
    // Country and degree only. The marks band is never sent.
    track(
      'tool_use',
      { tool: 'scholarship_checker', action: 'check', country: answers.country, degree: answers.level },
      { once: `checker:${answers.country}:${answers.level}` },
    )
  }
  const fundedCount = SCHOLARSHIPS.filter((x) => x.fullyFunded).length
  const list = SCHOLARSHIPS.filter((x) => tab === 'All' || x.country === tab || x.country === 'Both')
    .filter((x) => !fundedOnly || x.fullyFunded)
    .sort((a, b) => (b.fullyFunded ? 1 : 0) - (a.fullyFunded ? 1 : 0))

  return (
    <div className="site-page">
      <section className="page-hero page-hero-gold">
        <Container className="page-hero-inner ">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">Scholarships in Italy and France</h1>
            <p className="page-hero-text">
              What each one pays, who can get it from Pakistan and when to apply.
            </p>
            <div className="actions">
              <a href="#checker" className="btn-primary">
                Which ones fit me?
              </a>
              <Link to={withChoice('/apply', { topic: 'scholarships' })} className="btn-secondary">
                Request a profile review
              </Link>
            </div>
          </div>
          <div className="page-hero-media">
            <Img
              image={IMAGES.scholarshipsHero}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full"
            />
          </div>
        </Container>
      </section>

      {/* Eligibility checker */}
      <section id="checker" className="mt-8 scroll-mt-24 px-5 lg:mt-12">
        <Container>
          <div className="rounded-lg bg-navy p-[22px_20px] lg:p-8">
            <h2 className="m-0 mb-1 text-3xl text-white">Which scholarships fit you?</h2>
            <p className="text-sm text-on-navy m-0 mb-4">
              Three quick questions, an instant answer, and nothing to sign up for.
            </p>
            <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
              <label htmlFor="check-country" className="sr-only">
                Where do you want to study?
              </label>
              <select
                id="check-country"
                value={answers.country}
                onChange={setAnswer('country')}
                className={checkerSelect}
              >
                <option value="">Where do you want to study?</option>
                <option>Italy</option>
                <option>France</option>
                <option>Either</option>
              </select>
              <label htmlFor="check-level" className="sr-only">
                What will you study?
              </label>
              <select
                id="check-level"
                value={answers.level}
                onChange={setAnswer('level')}
                className={checkerSelect}
              >
                <option value="">What will you study?</option>
                <option>Bachelor</option>
                <option>Master</option>
                <option>PhD</option>
              </select>
              <label htmlFor="check-grade" className="sr-only">
                Your academic average
              </label>
              <select
                id="check-grade"
                value={answers.grade}
                onChange={setAnswer('grade')}
                className={checkerSelect}
              >
                <option value="">Your academic average</option>
                <option>Above 80%</option>
                <option>65 to 80%</option>
                <option>Below 65%</option>
              </select>
              <button type="button" onClick={runCheck} className="btn-primary">
                Check what I qualify for
              </button>
            </div>
            {result && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3.5 bg-white/8 border border-white/15 rounded-md p-4"
              >
                <div className="font-semibold text-base text-gold mb-1.5">{result.title}</div>
                <div className="text-sm leading-relaxed text-on-navy">{result.text}</div>
                <Link
                  to={withChoice('/contact', {
                    topic: 'scholarships',
                    country: ['Italy', 'France'].includes(answers.country) ? answers.country : '',
                    degree: ['Bachelor', 'Master'].includes(answers.level) ? answers.level : '',
                  })}
                  className="block text-center mt-3.5 bg-white text-navy font-semibold text-sm py-3 rounded-md"
                >
                  Get a full check, free
                </Link>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* List */}
      <section className="px-5 pt-8 lg:pt-14 pb-9 lg:pb-16">
        <Container>
          <div className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === tab}
                onClick={() => setTab(t)}
                className="pill"
              >
                {t}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={fundedOnly}
              onClick={() => setFundedOnly((v) => !v)}
              className="pill"
            >
              Fully funded only
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((sc) => (
              <article
                key={sc.name}
                className={`award ${sc.country === 'Italy' ? 'is-italy' : sc.country === 'France' ? 'is-france' : ''}`}
              >
                <p className="flex flex-wrap gap-1.5">
                  <span className={sc.country === 'Both' ? 'flag-dot bg-navy!' : 'flag-dot'}>
                    {sc.country === 'Both' ? 'Italy and France' : sc.country}
                  </span>
                  <span
                    className={`flag-dot ${sc.fullyFunded ? 'bg-gold! text-navy!' : 'bg-white! text-ink!'}`}
                  >
                    {sc.fullyFunded ? 'Fully funded' : sc.label || 'Fee reduction'}
                  </span>
                </p>
                <h3>{sc.name}</h3>
                <p className="mb-3! font-semibold text-navy">
                  {sc.level}. {sc.deadline}
                </p>
                <p>{sc.benefit}</p>
                <details>
                  <summary>Who can get it</summary>
                  <p>{sc.eligibility}</p>
                  <p>
                    <b className="text-navy">Be careful:</b> {sc.watchOut}
                  </p>
                  <p className="text-sm">
                    Run by {sc.runBy}. Check the current rules at <b>{sc.official}</b>.
                  </p>
                </details>
              </article>
            ))}
            {list.length === 0 && (
              <div className="sm:col-span-2 lg:col-span-3 rounded-lg bg-surface p-8">
                No fully funded scholarships match that filter yet. Try All instead, or ask us directly, since
                new ones open through the year.
              </div>
            )}
          </div>

          <p className="text-sm leading-relaxed text-mist mt-4 lg:max-w-2xl">
            Amounts, income thresholds and deadlines above are approximate and were last checked on{' '}
            {SCHOLARSHIPS_REVIEWED}. The DSU, Eiffel, Invest Your Talent, MAECI and French fee and housing
            entries were updated on {SCHOLARSHIPS_UPDATED}. Every scheme is run by the body named on its card,
            and every one of them revises its terms; confirm the current figures at the source before you make
            a decision based on them.
          </p>
        </Container>
      </section>

      <section className="px-5 pt-2 lg:pt-6">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-3">
            What does fully funded mean?
          </h2>
          <p className="text-base leading-relaxed m-0 mb-3">
            Many pages only say “scholarships available”. Before you plan around one, check if it pays your
            rent and food or only part of the fee.
          </p>
          <div className="grid sm:grid-cols-2 gap-3.5 mb-5">
            <div className="rounded-lg border border-gold-soft p-4">
              <div className="text-xs font-semibold text-green mb-1.5">Fully funded</div>
              <div className="font-semibold text-base text-navy mb-1.5">Covers tuition and your life</div>
              <p className="text-sm leading-relaxed m-0">
                Tuition is paid and you receive enough each month to live on. You still need money for the
                flight, the visa file and the first month's deposit, but the year itself is funded.{' '}
                {fundedCount} of the schemes listed above fall in this group.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-white p-4">
              <div className="text-xs font-semibold text-mist mb-1.5">Fee reduction</div>
              <div className="font-semibold text-base text-navy mb-1.5">Lowers the bill, nothing more</div>
              <p className="text-sm leading-relaxed m-0">
                Genuinely useful, sometimes worth thousands of euros, but your rent, food and transport are
                still yours to fund. Read any "50% scholarship" as a discount on tuition only, unless it says
                otherwise in writing.
              </p>
            </div>
          </div>

          <h3 className="text-base text-navy m-0 mb-2.5">What each type actually pays for</h3>
          <div className="-mx-5 sm:mx-0 overflow-x-auto mb-6">
            <div className="px-5 sm:px-0 min-w-full inline-block align-middle">
              <table className="min-w-full border border-line rounded-md overflow-hidden text-left border-separate border-spacing-0">
                <thead>
                  <tr>
                    {['Cost', 'A fully funded scholarship', 'A fee reduction'].map((h) => (
                      <th
                        key={h}
                        scope="col"
                        className="bg-surface text-navy font-semibold text-sm px-3.5 py-2.5 border-b border-line whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COVERAGE_ROWS.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          className={`px-3.5 py-2.5 text-sm leading-snug align-top ${
                            i < COVERAGE_ROWS.length - 1 ? 'border-b border-line-soft' : ''
                          } ${j === 0 ? 'font-medium text-navy' : 'text-ink'}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>

      <section className="px-5">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-3">
            What a Pakistani applicant needs to have ready
          </h2>
          <p className="text-base leading-relaxed m-0 mb-3">
            Merit awards need your academic file. The need based routes, which are the largest ones in Italy,
            need something most students have never had to produce: proof of what your family earns and owns,
            in a form an Italian regional authority will accept.
          </p>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-1 mb-4">
            {[
              [
                'Academic documents',
                'Matric and FSc through IBCC, a degree and transcript through HEC, then the MOFA apostille and a translation.',
              ],
              [
                'Proof of English',
                'IELTS or TOEFL. A Medium of Instruction letter can work for admission, but not for the Italian visa.',
              ],
              [
                'Family income proof',
                'Tax records or an income certificate for whoever supports you, apostilled and translated.',
              ],
              [
                'Family property and assets',
                'Needed for the ISEE calculation behind DSU and Italian tuition banding.',
              ],
              ['Bank statements', 'Six months, showing money that has been there for a while.'],
              [
                'Motivation letter and CV',
                'Rewritten for each scheme. The merit competitions are decided largely on these.',
              ],
            ].map(([t, d]) => (
              <div key={t} className="flex gap-3 items-start py-2.5 border-b border-line-soft">
                <div className="w-[24px] h-[24px] rounded-full bg-green-soft text-green flex items-center justify-center text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <div className="font-medium text-sm text-navy">{t}</div>
                  <div className="text-sm leading-relaxed text-slate mt-0.5">{d}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mb-6 border-l-2 border-gold pl-4">
            <p className="m-0 leading-relaxed text-navy">
              The income and property documents run on the same attestation chain as your degree, and take
              about as long. Start both in the same week. Students who wait until a scholarship deadline is
              announced have already lost, because the paperwork takes longer than the window does.
            </p>
          </div>
        </Container>
      </section>

      <section className="px-5">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-2">
            The scholarship year, month by month
          </h2>
          <p className="text-base leading-relaxed m-0 mb-4">
            Deadlines shift each year, so use this as a rough plan. What does not move is that scholarship
            deadlines sit before or alongside admission deadlines, never after.
          </p>
          <div className="flex flex-col mb-6">
            {SCHOLARSHIP_CALENDAR.map(([when, what], i, arr) => (
              <div key={when} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-gold shrink-0 mt-2" />
                  {i < arr.length - 1 && <div className="w-0.5 flex-1 bg-surface my-1" />}
                </div>
                <div className="pb-4">
                  <div className="font-semibold text-sm text-navy">{when}</div>
                  <div className="text-sm leading-relaxed text-slate mt-0.5">{what}</div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="px-5">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-3">
            Five things that cost students a scholarship
          </h2>
          <ol className="m-0 mb-6 pl-0 list-none flex flex-col gap-2.5">
            {[
              'Waiting for an admission offer before applying for funding. Most scholarship deadlines have already passed by then.',
              'Not knowing that Eiffel Excellence is nominated by the university, so never asking to be put forward.',
              'Treating the Italian income papers (ISEE) as optional. Without them you are not considered for DSU at all.',
              'One motivation letter sent to eight schemes. The merit competitions are decided on this document, and a generic one reads as generic.',
              'Applying only to the famous awards. The regional and university level schemes are less contested and often larger.',
            ].map((t, i) => (
              <li key={i} className="flex gap-3 text-base leading-relaxed text-ink">
                <span className="shrink-0 w-6 h-6 rounded-full bg-rust-soft text-rust font-semibold text-xs flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* The honest bit. It protects the student from scams and protects you from a claim. */}
      <section className="px-5">
        <Container className="lg:max-w-3xl">
          <div className="rounded-lg border border-line bg-surface p-5 lg:p-7 mb-6">
            <h2 className="text-xl lg:text-xl text-navy m-0 mb-3">
              What we can promise, and what nobody can
            </h2>
            <p className="text-sm leading-relaxed m-0 mb-3">
              Scholarship decisions are made by governments, universities and awarding bodies. No consultant
              anywhere can influence them, and any agent who guarantees you a scholarship is either mistaken
              or misleading you. What we do is make sure you apply for everything you qualify for, that
              nothing is missed on a deadline, and that your documents arrive in the form the awarding body
              expects.
            </p>
            <p className="text-sm leading-relaxed m-0 mb-3">
              Scholarship matching is part of the free first consultation. We tell you honestly whether a
              fully funded route is realistic for your profile before you have paid us anything. If you then
              engage us for the application work, the fee and exactly what it covers are agreed with you in
              writing first, and nothing is ever charged through this website.
            </p>
            <p className="text-sm leading-relaxed m-0 mb-3">
              <strong className="text-navy font-semibold">Protect yourself:</strong> none of the schemes on
              this page charges a student a fee to be considered. If anyone asks you to pay to apply for a
              scholarship, or to "release" one that has supposedly already been awarded, stop and check the
              awarding body's own website before paying anything. Real awards are announced by the awarding
              body, not by a WhatsApp message.
            </p>
            <p className="text-sm leading-relaxed text-slate m-0">
              Nothing on this page is legal, financial or immigration advice, and the figures are
              approximations reviewed on {SCHOLARSHIPS_REVIEWED}. See our{' '}
              <Link to="/terms" className="link">
                terms of use
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="link">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>

      <section className="px-5">
        <Container className="lg:max-w-3xl">
          <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-3.5">
            Scholarship questions
          </h2>
          <Faq items={SCHOLARSHIP_FAQS} defaultOpen={0} />
          <p className="text-sm leading-relaxed mt-5 m-0">
            There is more in our longer guide to{' '}
            <Link to="/blog/fully-funded-scholarships-for-pakistani-students" className="link">
              fully funded scholarships in Italy and France
            </Link>
            , and on{' '}
            <Link to="/blog/cost-of-studying-in-italy-and-france" className="link">
              what studying there actually costs
            </Link>{' '}
            once a scholarship is counted in.
          </p>
        </Container>
      </section>

      <section className="px-5 mt-8 mb-10 lg:mb-16">
        <Container className="lg:max-w-3xl">
          <div className="rounded-lg bg-navy p-[28px_22px] lg:p-10 text-center">
            <h2 className="text-xl lg:text-3xl text-white m-0 mb-2 leading-tight">
              Find out which of these you qualify for
            </h2>
            <p className="text-sm lg:text-base leading-relaxed text-on-navy m-0 mb-5 max-w-md mx-auto">
              Send us your marks and your family's income situation. We will tell you which routes are
              genuinely open to you, and which are not, before you spend a rupee.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:justify-center sm:max-w-md mx-auto">
              <Link to={withChoice('/contact', { topic: 'scholarships' })} className="btn-primary sm:flex-1">
                Speak to a counsellor
              </Link>
              <Link
                to={withChoice('/apply', { topic: 'scholarships' })}
                className="bg-white/10 border border-white/25 text-white font-semibold text-base py-3.5 px-6 rounded-md sm:flex-1"
              >
                Request a profile review
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}
