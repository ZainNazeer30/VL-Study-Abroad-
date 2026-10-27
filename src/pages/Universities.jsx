import { useState } from 'react'
import { Link } from 'react-router-dom'
import Img from '../components/Img'
import { inputClass, Container } from '../components/ui'
import { UNIVERSITIES, SUBJECTS, LAST_REVIEWED } from '../data/universities'
import { STATUS } from '../data/site'
import { IMAGES } from '../data/images'
import { useSeo, graph, faqSchema, absolute } from '../hooks/useSeo'
import { slugify } from '../lib/slug'

const selectClass =
  'flex-1 min-w-0 px-3 py-3 rounded-md border border-line text-sm bg-white text-ink outline-none focus:border-navy'

const emptyFilters = { query: '', country: '', level: '', subject: '', english: '', intake: '' }

function matchEnglish(u, english) {
  if (!english) return true
  if (english === 'MOI letter accepted') return u.moiAccepted === true
  if (english === 'IELTS or TOEFL required') return u.moiAccepted !== true
  return true
}

function matchIntake(u, intake) {
  if (!intake) return true
  if (intake === 'September 2027') return u.intake === 'Sep 2027'
  if (intake === 'February 2027') return u.intake === 'Feb 2027'
  return true
}

// The questions below are on the page for a visitor to read. They are also handed to Google as
// FAQ structured data, which is only allowed when both are true, so if you edit one, edit both.
const FAQS = [
  {
    q: 'Which universities in Italy and France can I apply to from Pakistan without IELTS?',
    a: 'Several Italian public universities, including Bologna, Sapienza and Padua on many courses, accept a Medium of Instruction letter from your last institution instead of an IELTS or TOEFL score. Filter this page by "MOI letter accepted" to see which ones. French universities are stricter and usually want a test score, because the Campus France file is assessed on documents rather than in conversation.',
  },
  {
    q: 'What CGPA or percentage do I need for a university in Italy or France?',
    a: 'Most public universities in both countries are reachable with 60 percent and above, or roughly a CGPA of 2.5 out of 4. The technical universities and the selective Paris institutions ask for more, generally 70 percent or a CGPA of 3.0. Grades rarely decide an application on their own; a complete, correctly attested file submitted inside the window matters more.',
  },
  {
    q: 'When do applications open for the September 2027 intake?',
    a: 'Most Italian universities open between October and December 2026 and close between February and April 2027. French universities run through Campus France Pakistan, which opens around October 2026 and closes in January for many programmes, earlier than the university deadline itself. The exact window for each university is in the table on this page.',
  },
  {
    q: 'Can I still apply for a February 2027 intake?',
    a: 'Yes, but the window is closing. Politecnico di Torino and Universite Cote d\u2019Azur both run a spring start, and applications for it are in their final weeks as of August 2026. The limiting factor is usually not the university deadline but the visa appointment in Islamabad, which has to be booked and attended before the semester begins.',
  },
  {
    q: 'Do I have to pay tuition fees upfront to a university in Italy or France?',
    a: 'No. Public universities in both countries bill in instalments across the academic year, and the first instalment is normally due after you enrol rather than at application. In Italy the amount is calculated on assessed family income, and in France many public universities waive the higher international rate. Because of that we go through cost using your actual household numbers instead of printing one figure beside a university name.',
  },
  {
    q: 'How many universities should I apply to?',
    a: 'Between six and eight, split across ambition levels: two you would be lucky to get, four that fit your profile, two you are confident of. Applying to eight ambitious choices is the most common way a student loses an entire year, and it costs the same in application fees as a balanced list.',
  },
]

const COLUMNS = [
  'University',
  'Level',
  'English certificate',
  'Entry requirement',
  'Intake and deadline',
  'Status',
  'Links',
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
          dateModified: '2026-08-27',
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
  const [f, setF] = useState(emptyFilters)
  const [compare, setCompare] = useState([])
  const [profile, setProfile] = useState({ country: '', level: '', subject: '', english: '' })
  const [profileResult, setProfileResult] = useState(null)

  const setField = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }))
  }
  const clearAll = () => {
    setF(emptyFilters)
  }

  const toggleCompare = (u) => {
    setCompare((current) =>
      current.some((x) => x.name === u.name)
        ? current.filter((x) => x.name !== u.name)
        : current.length < 3
          ? [...current, u]
          : current,
    )
  }

  const runProfileMatch = () => {
    const scored = UNIVERSITIES.map((u) => ({
      u,
      score:
        (profile.country && u.country === profile.country ? 2 : profile.country ? 0 : 1) +
        (profile.level && u.lvl.includes(profile.level) ? 2 : profile.level ? 0 : 1) +
        (profile.subject && u.subjects.includes(profile.subject) ? 2 : profile.subject ? 0 : 1) +
        (profile.english === 'MOI' && u.moiAccepted
          ? 2
          : profile.english === 'IELTS' && !u.moiAccepted
            ? 2
            : !profile.english
              ? 1
              : 0),
    }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
    setProfileResult(scored.map(({ u }) => u))
  }

  const results = UNIVERSITIES.map((u, i) => ({ ...u, id: i })).filter((u) => {
    const q = f.query.trim().toLowerCase()
    return (
      (!q || `${u.name} ${u.city}`.toLowerCase().includes(q)) &&
      (!f.country || u.country === f.country) &&
      (!f.level || u.lvl.includes(f.level)) &&
      (!f.subject || u.subjects.includes(f.subject)) &&
      matchEnglish(u, f.english) &&
      matchIntake(u, f.intake)
    )
  })

  return (
    <div>
      <section className="px-5 sm:px-8 lg:px-12 pt-6 pb-6 lg:py-14">
        <Container className="lg:flex lg:items-center lg:gap-12">
          <div className="lg:flex-1">
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-4xl leading-tight text-navy m-0 mb-3">
              Universities in Italy and France
            </h1>
            <p className="text-base sm:text-base leading-relaxed m-0 mb-5 max-w-lg">
              Entry requirements, the CGPA you need, whether IELTS is compulsory, intake dates and application
              deadlines, laid out side by side. Every university here accepts applications from Pakistan.
            </p>
            <Link to="/apply" className="btn-primary w-full">
              Get a shortlist for your profile
            </Link>

            <div className="flex flex-col sm:flex-row gap-2.5 mt-4">
              <Link
                to="/universities/bachelors"
                className="flex-1 border border-line rounded-md px-4 py-3 bg-white hover:border-navy transition-colors"
              >
                <span className="block font-semibold text-sm text-navy">Bachelor degrees</span>
                <span className="block text-sm leading-snug text-mist mt-0.5">
                  From FSc or A Levels, with IBCC and the TOLC test
                </span>
              </Link>
              <Link
                to="/universities/masters"
                className="flex-1 border border-line rounded-md px-4 py-3 bg-white hover:border-navy transition-colors"
              >
                <span className="block font-semibold text-sm text-navy">Master degrees</span>
                <span className="block text-sm leading-snug text-mist mt-0.5">
                  From a Bachelor, with HEC and CIMEA or a Declaration of Value
                </span>
              </Link>
            </div>
          </div>
          <div className="rounded-lg overflow-hidden w-full aspect-[16/10] lg:flex-1 mt-5 lg:mt-0">
            <Img
              image={IMAGES.universitiesHero}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full"
            />
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pt-2 pb-8 lg:pb-10">
        <Container>
          <div className="rounded-lg border border-line bg-surface p-5 lg:p-7">
            <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-6 items-center">
              <div>
                <h2 className="font-display font-semibold text-2xl text-navy m-0 mb-2">
                  Find universities that fit your profile
                </h2>
                <p className="text-sm leading-relaxed text-slate m-0">
                  Use four quick answers to find universities that match your destination, degree, subject and
                  English route.
                </p>
              </div>
              <div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <select
                    aria-label="Preferred country"
                    value={profile.country}
                    onChange={(e) => setProfile((p) => ({ ...p, country: e.target.value }))}
                    className={selectClass}
                  >
                    <option value="">Country</option>
                    <option>Italy</option>
                    <option>France</option>
                  </select>
                  <select
                    aria-label="Degree level"
                    value={profile.level}
                    onChange={(e) => setProfile((p) => ({ ...p, level: e.target.value }))}
                    className={selectClass}
                  >
                    <option value="">Degree</option>
                    <option>Bachelor</option>
                    <option>Master</option>
                  </select>
                  <select
                    aria-label="Subject"
                    value={profile.subject}
                    onChange={(e) => setProfile((p) => ({ ...p, subject: e.target.value }))}
                    className={selectClass}
                  >
                    <option value="">Subject</option>
                    {SUBJECTS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                  <select
                    aria-label="English route"
                    value={profile.english}
                    onChange={(e) => setProfile((p) => ({ ...p, english: e.target.value }))}
                    className={selectClass}
                  >
                    <option value="">English route</option>
                    <option value="MOI">I have an MOI letter</option>
                    <option value="IELTS">I have IELTS/TOEFL</option>
                  </select>
                </div>
                <button type="button" onClick={runProfileMatch} className="btn-primary btn-sm mt-2.5 w-full">
                  Find matching universities
                </button>
              </div>
            </div>
            {profileResult && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="font-semibold text-sm text-navy">Your starting shortlist</div>
                  <Link to="/apply" className="text-gold-ink font-semibold text-xs">
                    Get a counsellor review
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profileResult.map((u) => (
                    <Link
                      key={u.name}
                      to={`/universities/${slugify(u.name)}`}
                      className="bg-white border border-line rounded-md px-3 py-2 text-xs text-navy font-medium"
                    >
                      {u.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pt-2 pb-5">
        <Container>
          <div className="rounded-lg border border-line bg-white p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-lg text-navy m-0">Show only one intake</h2>
                <p className="text-sm text-slate leading-relaxed m-0 mt-1">
                  Dates are indicative and programme-specific. Always confirm the final deadline on the
                  university portal.
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {['February 2027', 'September 2027'].map((intake) => (
                  <button
                    key={intake}
                    type="button"
                    aria-pressed={f.intake === intake}
                    onClick={() => setF((s) => ({ ...s, intake: s.intake === intake ? '' : intake }))}
                    className={`cursor-pointer rounded-md border px-3 py-2 text-sm font-semibold text-navy ${f.intake === intake ? 'border-gold bg-gold-soft' : 'border-line bg-white'}`}
                  >
                    {intake}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pt-2 pb-4 lg:pb-6">
        <Container className="lg:max-w-3xl">
          <label htmlFor="uni-search" className="sr-only">
            Search universities by name or city
          </label>
          <input
            id="uni-search"
            type="search"
            value={f.query}
            onChange={setField('query')}
            placeholder="Search by university or city"
            aria-describedby="uni-count"
            className={`${inputClass} px-4`}
          />
        </Container>
      </section>

      {/* Filters */}
      <div className="px-5 sm:px-8 lg:px-12 pb-1.5">
        <Container className="lg:max-w-3xl flex flex-col gap-2.5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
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
            label="English requirement"
            value={f.english}
            onChange={setField('english')}
            options={['MOI letter accepted', 'IELTS or TOEFL required']}
          />
          <select
            id="filter-intake"
            aria-label="Intake"
            value={f.intake}
            onChange={setField('intake')}
            className={selectClass}
          >
            <option value="">Intake</option>
            <option>September 2027</option>
            <option>February 2027</option>
          </select>
          <button
            type="button"
            onClick={clearAll}
            className="px-4 py-3 rounded-md border border-line bg-surface text-ink text-sm font-medium cursor-pointer whitespace-nowrap"
          >
            Clear all filters
          </button>
        </Container>
      </div>

      {/* Results */}
      <section className="px-5 sm:px-8 lg:px-12 pt-3.5 pb-9 lg:pb-16">
        <Container>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div id="uni-count" className="text-sm text-mist" aria-live="polite">
              {results.length} {results.length === 1 ? 'university' : 'universities'} found
            </div>
            <div className="text-xs text-mist">Requirements and dates last checked {LAST_REVIEWED}</div>
          </div>

          <ul className="m-0 list-none border-t border-line p-0 lg:hidden">
            {results.map((u) => {
              const compared = compare.some((x) => x.name === u.name)
              return (
                <li key={u.id} className="border-b border-line py-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/universities/${slugify(u.name)}`}
                        className="font-serif text-xl font-semibold text-navy"
                      >
                        {u.name}
                      </Link>
                      <p className="m-0 mt-0.5 text-sm text-mist">
                        {u.city}, {u.country}. {u.subjects.join(', ')}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-1 text-xs font-semibold ${STATUS[u.tone].bg} ${STATUS[u.tone].fg}`}
                    >
                      {u.status}
                    </span>
                  </div>
                  <dl className="m-0 mt-3">
                    <CardRow label="Level" value={u.levels} />
                    <CardRow label="English" value={u.english} />
                    <CardRow label="Entry" value={u.entry} />
                    <CardRow label="Intake" value={`${u.intake}, apply ${u.applyBy}`} />
                  </dl>
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    <Link to={`/universities/${slugify(u.name)}`} className="link">
                      Details
                    </Link>
                    <a href={u.official} target="_blank" rel="noopener noreferrer" className="link">
                      Official page
                    </a>
                    <button
                      type="button"
                      aria-pressed={compared}
                      onClick={() => toggleCompare(u)}
                      className={`ml-auto cursor-pointer rounded-md border px-3 py-1.5 font-semibold ${compared ? 'border-gold bg-gold-soft text-navy' : 'border-line bg-white text-navy'}`}
                    >
                      {compared ? 'Comparing' : 'Compare'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>

          {/* ---------- Desktop: the details table ---------- */}
          {results.length > 0 && (
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left min-w-[1000px]">
                <caption className="sr-only">
                  Universities in Italy and France, with degree level, the English certificate accepted, entry
                  requirement, intake, application deadline and current application status.
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    {COLUMNS.map((c) => (
                      <th
                        key={c}
                        scope="col"
                        className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-slate"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((u) => {
                    return (
                      <Row
                        key={u.id}
                        u={u}
                        compared={compare.some((x) => x.name === u.name)}
                        onCompare={() => toggleCompare(u)}
                      />
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {results.length === 0 && (
            <div className="text-center px-5 py-8 border border-dashed border-line rounded-lg">
              <div className="font-semibold text-base text-navy mb-1.5">No matches with those filters</div>
              <div className="text-sm mb-3.5">
                Try clearing a filter, or ask us. We work with more universities than we list here.
              </div>
              <button
                type="button"
                onClick={clearAll}
                className="border border-line bg-white text-navy font-semibold text-sm px-4.5 py-2.5 rounded-md cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}

          <p className="text-sm leading-relaxed text-mist mt-4 max-w-3xl">
            Deadlines and entry requirements change every admissions cycle and differ between programmes at
            the same university. Treat this table as the starting point and confirm on the university&apos;s
            own page before you build your plan around a date, or ask us and we will check it for the exact
            programme you want.
          </p>
        </Container>
      </section>

      {compare.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 lg:left-auto lg:right-6 lg:w-[420px] bg-white border border-line rounded-lg p-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <div className="font-semibold text-sm text-navy">Compare shortlist</div>
              <div className="text-xs text-mist">Up to 3 universities</div>
            </div>
            <button
              type="button"
              onClick={() => setCompare([])}
              className="text-xs text-slate cursor-pointer bg-transparent border-0"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {compare.map((u) => (
              <div key={u.name} className="bg-surface rounded-md p-2.5">
                <div className="text-xs font-semibold text-navy leading-tight">{u.name}</div>
                <div className="text-xs text-mist mt-1">
                  {u.country}, {u.intake}
                </div>
                <div className="text-xs text-slate mt-1">{u.english}</div>
              </div>
            ))}
          </div>
          <Link to="/apply" className="btn-primary btn-sm w-full mt-3">
            Get this shortlist reviewed
          </Link>
        </div>
      )}

      <section className="px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3">
            What Italian and French universities ask a Pakistani student for
          </h2>
          <p className="text-base leading-relaxed m-0 mb-3">
            Entry requirements look intimidating written down and are usually simpler than they read. For a
            Bachelor, both countries want your Matric and FSc or Intermediate results, attested through IBCC
            and then MOFA. For a Master, they want your Bachelor degree and transcript, attested through HEC
            and then MOFA. On top of that comes proof of English, either an IELTS or TOEFL score or a Medium
            of Instruction letter from your last institution, and for most programmes a motivation letter and
            a CV.
          </p>
          <p className="text-base leading-relaxed m-0 mb-3">
            Grades matter, but not as the single filter students imagine. A 60 to 70 percent average, or a
            CGPA of about 2.5 out of 4, opens a great many public universities in both countries. What decides
            the outcome more often is whether the file arrived complete and on time, and whether the
            motivation letter was written for that specific programme rather than copied across eight
            applications.
          </p>
          <p className="text-base leading-relaxed m-0 mb-5">
            The English column in the table above is worth reading closely. Several Italian universities
            accept a Medium of Instruction letter from your college or university in place of an IELTS score,
            which removes the test fee and the wait for a slot entirely. French universities almost always
            want the test, because your file is judged on documents through Campus France rather than in
            conversation. There is a full explanation in our guide on{' '}
            <Link to="/blog/study-without-ielts" className="text-gold-ink font-medium">
              applying without IELTS
            </Link>
            .
          </p>

          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3">
            Deadlines are earlier than students expect
          </h2>
          <p className="text-base leading-relaxed m-0 mb-3">
            The date in the table is the university&apos;s deadline. It is not your deadline. Working
            backwards from a September 2027 start, attestation through IBCC or HEC and then MOFA needs six to
            ten weeks, the Declaration of Value from the Italian Embassy in Islamabad adds several more, and
            Campus France Pakistan closes its own window months before the French universities close theirs. A
            student who begins in January for a March deadline is already behind.
          </p>
          <p className="text-base leading-relaxed m-0 mb-5">
            The practical rule: start your documents a full cycle ahead of the application, not alongside it.
            Our{' '}
            <Link to="/blog/intake-deadlines-italy-france" className="text-gold-ink font-medium">
              month by month deadline guide
            </Link>{' '}
            lays out what should be finished in each month, and the{' '}
            <Link to="/blog/hec-ibcc-mofa-attestation-order" className="text-gold-ink font-medium">
              attestation order guide
            </Link>{' '}
            covers the sequence that trips up the largest number of applicants, because doing MOFA before HEC
            means doing both again.
          </p>

          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3">
            How to use this list
          </h2>
          <div className="flex flex-col gap-2.5 mb-6">
            {[
              [
                'Filter by English requirement first.',
                'If you do not have an IELTS score yet and cannot get a test date in time, that single filter cuts the list down to what you can realistically apply to this cycle.',
              ],
              [
                'Check the language of instruction for every year.',
                'A Master listed under an English title is not always taught in English throughout. Check the programme page, not the faculty page.',
              ],
              [
                'Split your shortlist.',
                'Two ambitious, four realistic, two you are confident of. Eight ambitious choices is the most common way a student loses a year.',
              ],
              [
                'Work backwards from the visa, not the deadline.',
                'The appointment in Islamabad is the real bottleneck in both countries. Fix that date first and every other deadline arranges itself behind it.',
              ],
              [
                'Ask about housing before you accept.',
                'DSU housing in Italy and CROUS in France can halve your largest monthly cost, and availability differs enormously between universities.',
              ],
            ].map(([t, d], i) => (
              <div key={i} className="flex gap-3 items-start py-2.5 border-b border-line-soft">
                <div>
                  <div className="font-medium text-base text-navy">{t}</div>
                  <div className="text-sm leading-relaxed text-slate mt-0.5">{d}</div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-3">
            Why there are no fees in the table
          </h2>
          <p className="text-base leading-relaxed m-0 mb-5">
            Because any single figure would be wrong for most of the people reading it. Italian public
            universities set tuition on assessed family income through the ISEE bands, so two students on the
            same course can pay amounts that differ by thousands. French public universities frequently waive
            the higher international rate down to what a French student pays, and whether a given university
            does that is rarely on its front page. A number printed beside a university name would make the
            decision look simpler than it is. We would rather go through it with your actual household
            figures, which is free and takes one conversation. The ranges and the conditions attached to them
            are set out in{' '}
            <Link to="/blog/cost-of-studying-in-italy-and-france" className="text-gold-ink font-medium">
              what it really costs to study in Italy or France
            </Link>
            , and the awards that change the number are on our{' '}
            <Link to="/scholarships" className="text-gold-ink font-medium">
              scholarships page
            </Link>
            .
          </p>

          <p className="text-base leading-relaxed m-0 mb-5">
            We work with more universities than are listed here, and the list grows every intake. If you
            cannot find your subject, ask us rather than assuming it is not available. There is more on all of
            this in our guides on{' '}
            <Link to="/blog/choosing-a-university-in-italy-or-france" className="text-gold-ink font-medium">
              choosing a university
            </Link>
            ,{' '}
            <Link to="/blog/apply-to-italy-and-france-from-pakistan" className="text-gold-ink font-medium">
              how to apply from Pakistan
            </Link>{' '}
            and{' '}
            <Link
              to="/blog/fully-funded-scholarships-for-pakistani-students"
              className="text-gold-ink font-medium"
            >
              fully funded scholarships
            </Link>
            .
          </p>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pt-4 lg:pt-8">
        <Container className="lg:max-w-3xl">
          <h2 className="font-display font-semibold text-xl sm:text-3xl text-navy m-0 mb-4">
            Common questions about applying
          </h2>
          <div className="flex flex-col gap-2.5">
            {FAQS.map((item, i) => (
              <details key={i} className="border border-line rounded-md px-4 py-3.5 bg-white">
                <summary className="font-medium text-base text-navy leading-snug cursor-pointer marker:text-gold-ink">
                  {item.q}
                </summary>
                <p className="text-sm leading-relaxed text-slate m-0 mt-2.5">{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 mt-8 mb-10 lg:mb-16">
        <Container className="lg:max-w-3xl">
          <div className="rounded-lg bg-navy p-[28px_22px] lg:p-10 text-center">
            <h2 className="font-display font-semibold text-xl lg:text-3xl text-white m-0 mb-2 leading-tight">
              Not sure which of these you would get into?
            </h2>
            <p className="text-sm lg:text-base leading-relaxed text-on-navy m-0 mb-5 max-w-md mx-auto">
              Send us your marks and your budget. We will come back with a realistic shortlist, not a wish
              list.
            </p>
            <Link
              to="/apply"
              className="inline-block bg-white text-navy font-semibold text-base py-3.5 px-8 rounded-md"
            >
              Get a shortlist
            </Link>
          </div>
        </Container>
      </section>
    </div>
  )
}

function Row({ u, compared, onCompare }) {
  return (
    <tr className="border-b border-line align-top">
      <th scope="row" className="px-3 py-4 text-left font-normal">
        <Link to={`/universities/${slugify(u.name)}`} className="font-semibold text-navy hover:underline">
          {u.name}
        </Link>
        <div className="mt-0.5 text-sm text-mist">
          {u.city}, {u.country}
        </div>
        <div className="mt-1 text-sm text-slate">{u.subjects.join(', ')}</div>
      </th>
      <td className="px-3 py-4 text-sm">{u.levels}</td>
      <td className="max-w-[190px] px-3 py-4 text-sm">{u.english}</td>
      <td className="max-w-[170px] px-3 py-4 text-sm">{u.entry}</td>
      <td className="max-w-[170px] px-3 py-4 text-sm">
        <div className="font-semibold text-navy">{u.intake}</div>
        <div className="mt-0.5 text-mist">{u.applyBy}</div>
      </td>
      <td className="px-3 py-4">
        <span
          className={`inline-block whitespace-nowrap rounded px-2 py-1 text-xs font-semibold ${STATUS[u.tone].bg} ${STATUS[u.tone].fg}`}
        >
          {u.status}
        </span>
      </td>
      <td className="px-3 py-4 text-sm">
        <div className="flex flex-col items-start gap-1.5">
          <a href={u.official} target="_blank" rel="noopener noreferrer" className="link whitespace-nowrap">
            Official page
          </a>
          <Link to={`/blog/${u.guide}`} className="link whitespace-nowrap">
            Guide
          </Link>
          <button
            type="button"
            aria-pressed={compared}
            onClick={onCompare}
            className={`mt-1 cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold ${compared ? 'border-gold bg-gold-soft text-navy' : 'border-line bg-white text-navy'}`}
          >
            {compared ? 'Comparing' : 'Compare'}
          </button>
        </div>
      </td>
    </tr>
  )
}

function CardRow({ label, value }) {
  return (
    <div className="flex gap-3 py-1 text-sm">
      <dt className="w-16 shrink-0 text-mist">{label}</dt>
      <dd className="m-0 flex-1">{value}</dd>
    </div>
  )
}

// A labelled filter dropdown. The visible prompt doubles as the accessible name.
function Filter({ id, label, value, onChange, options }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        Filter by {label.toLowerCase()}
      </label>
      <select id={id} value={value} onChange={onChange} className={selectClass}>
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </>
  )
}
