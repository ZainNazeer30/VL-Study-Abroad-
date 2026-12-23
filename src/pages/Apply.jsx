import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Container } from '../components/ui'
import { Field, SelectField, Honeypot } from '../components/Field'
import { useLeadForm, PHONE_HINT } from '../hooks/useLeadForm'
import { useSeo } from '../hooks/useSeo'
import Choices from '../components/Choices'
import { choiceFromSearch } from '../lib/choice'

const STEP_LABELS = [
  'Step 1 of 3: your plan and how to reach you',
  'Step 2 of 3: your studies so far (optional)',
  'Step 3 of 3: anything else (optional)',
]

const NEXT_STEPS = [
  'Kashan or Umer reads your profile',
  'We contact you the way you chose, with universities and scholarships that may fit',
  'If you want, a free first conversation about your options',
]

const METHODS = ['WhatsApp message', 'Voice call', 'Video call']

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  nation: '',
  qual: '',
  grade: '',
  english: '',
  country: '',
  level: '',
  university: '',
  program: '',
  intake: '',
  method: 'WhatsApp message',
  notes: '',
}

const INTAKES = { 'Sep 2027': 'September 2027' }

export default function Apply() {
  useSeo(
    'Free Profile Review for Italy or France',
    'Get a free review of your study options in Italy or France. Share your plans with Kashan or Umer and we suggest universities and scholarships. This is not a university application.',
    { path: '/apply' },
  )
  const { search } = useLocation()
  const [step, setStep] = useState(1)
  const {
    values: f,
    setField,
    setValues,
    submit,
    sending,
    error,
    invalid,
    done,
  } = useLeadForm('Application form', emptyForm)

  // Study choices from the page the student came from, never personal details. They can change them.
  // Read after the first render so the page built at build time matches.
  useEffect(() => {
    const c = choiceFromSearch(search)
    if (!c.country && !c.degree && !c.university) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues((v) => ({
      ...v,
      country: c.country || v.country,
      level: c.degree || v.level,
      university: c.university || v.university,
      intake: INTAKES[c.intake] || v.intake,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A real <form>, so Enter works too. Steps 1 and 2 only check; step 3 checks and sends, and the
  // "received" screen shows only when the server said it arrived.
  const goNext = async (e) => {
    e.preventDefault()
    if (sending || done) return
    const required = step === 1 ? ['country', 'name', 'phone'] : []
    const ok = await submit({ required, send: step === 3 })
    if (!ok) return
    setStep(step + 1)
  }
  const skip = () => setStep(step + 1)
  const goBack = () => setStep(step - 1)
  const bad = (k) => invalid.includes(k)

  return (
    <div className="site-page">
      <section className="page-hero is-plain">
        <Container className="page-hero-inner ">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">Get a free review of your study options</h1>
            <p className="page-hero-text">
              Share your study plans with Kashan or Umer. We&rsquo;ll review suitable universities and
              scholarships. This form does not submit an application to a university.
            </p>
          </div>
        </Container>
      </section>
      <section className="px-5 pt-6 lg:pt-10">
        <Container className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
          <div className="form-panel">
            <div className="mb-2 flex gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-2 flex-1 rounded-full ${step >= i ? 'bg-gold' : 'bg-white'}`} />
              ))}
            </div>
            <p className="m-0 mb-5 text-base font-semibold text-navy" aria-live="polite">
              {step <= 3 ? STEP_LABELS[step - 1] : 'Received'}
            </p>
            <form onSubmit={goNext} noValidate>
              {step === 1 && (
                <div className="relative flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
                  <Honeypot value={f.company} onChange={setField('company')} />
                  <SelectField
                    id="country"
                    label="Preferred destination"
                    prompt="Choose one"
                    value={f.country}
                    onChange={setField('country')}
                    required
                    invalid={bad('country')}
                    options={['Italy', 'France', 'Not sure yet']}
                  />
                  <SelectField
                    id="level"
                    label="Degree level"
                    prompt="Choose one"
                    value={f.level}
                    onChange={setField('level')}
                    options={['Bachelor', 'Master', 'PhD', 'Not sure yet']}
                  />
                  {f.university && (
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-white px-4 py-3 text-base">
                      <span>
                        University you were looking at: <b>{f.university}</b>
                      </span>
                      <button
                        type="button"
                        className="link cursor-pointer"
                        onClick={() => setValues((v) => ({ ...v, university: '' }))}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  <Field
                    id="name"
                    label="Your name"
                    value={f.name}
                    onChange={setField('name')}
                    autoComplete="given-name"
                    required
                    invalid={bad('name')}
                  />
                  <Field
                    id="phone"
                    label="WhatsApp number"
                    hint={PHONE_HINT}
                    value={f.phone}
                    onChange={setField('phone')}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    invalid={bad('phone')}
                  />
                </div>
              )}

              {step === 2 && (
                <div className="flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
                  <p className="m-0 text-base sm:col-span-2">
                    This helps us suggest courses that fit your marks. You can skip it and tell us on the
                    call.
                  </p>
                  <SelectField
                    id="qual"
                    label="Highest qualification"
                    prompt="Choose one"
                    value={f.qual}
                    onChange={setField('qual')}
                    options={[
                      'Matric or O Levels',
                      'FSc, FA or A Levels',
                      'Bachelor degree (BS, BSc, BA)',
                      'Master degree (MS, MSc, MA)',
                    ]}
                  />
                  <Field
                    id="grade"
                    label="Marks or CGPA"
                    hint="For example 78% or 3.2"
                    value={f.grade}
                    onChange={setField('grade')}
                  />
                  <SelectField
                    id="english"
                    label="English test"
                    prompt="Choose one"
                    value={f.english}
                    onChange={setField('english')}
                    className="sm:col-span-2"
                    options={['IELTS or TOEFL taken', 'Test booked', 'Not yet, I need advice']}
                  />
                  <p className="sm:col-span-2 m-0 rounded-md border border-dashed border-line bg-surface p-4 text-center text-sm text-slate">
                    No documents now. If you want, you can share them later, after we have spoken.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className="flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
                  <Choices
                    name="method"
                    legend="How should we contact you?"
                    options={METHODS.map((m) => [m, m])}
                    value={f.method}
                    set={(m) => setValues((v) => ({ ...v, method: m }))}
                  />
                  <SelectField
                    id="intake"
                    label="Target intake"
                    prompt="Choose one"
                    value={f.intake}
                    onChange={setField('intake')}
                    options={['September 2027', 'September 2028', 'Not sure yet']}
                  />
                  <Field
                    id="program"
                    label="Subject or course you want"
                    value={f.program}
                    onChange={setField('program')}
                  />
                  <Field
                    id="email"
                    label="Email address (optional)"
                    value={f.email}
                    onChange={setField('email')}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    invalid={bad('email')}
                  />
                  <Field
                    as="textarea"
                    rows={3}
                    id="notes"
                    label="Anything else we should know"
                    hint="Budget, scholarships, preferred cities"
                    value={f.notes}
                    onChange={setField('notes')}
                    className="sm:col-span-2"
                  />
                </div>
              )}

              {step === 4 && (
                <div
                  className="bg-green-soft border border-green/20 rounded-lg p-[24px_20px] lg:p-10 text-center"
                  role="status"
                >
                  <div className="w-[52px] h-[52px] rounded-full bg-green text-white text-2xl flex items-center justify-center mx-auto mb-3">
                    ✓
                  </div>
                  <h2 className="m-0 mb-1.5 text-lg font-semibold text-navy">Profile received</h2>
                  <p className="text-base leading-relaxed m-0 mb-4 max-w-sm mx-auto">
                    We&rsquo;ve received your profile. A counsellor will contact you by{' '}
                    {f.method.toLowerCase()}.
                  </p>
                  <ol className="text-left bg-white rounded-md px-4 py-3.5 max-w-sm mx-auto my-0 list-none">
                    {NEXT_STEPS.map((n, i) => (
                      <li key={n} className="flex gap-2.5 py-1.5 text-sm text-ink">
                        <span className="text-gold font-semibold">{i + 1}</span>
                        {n}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {step <= 3 && (
                <>
                  <div className="flex flex-wrap gap-2.5 mt-4.5">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={goBack}
                        className="flex-1 border border-line bg-white text-navy font-semibold text-base py-3.5 rounded-md cursor-pointer"
                      >
                        Back
                      </button>
                    )}
                    {step === 2 && (
                      <button
                        type="button"
                        onClick={skip}
                        className="flex-1 border border-line bg-white text-navy font-semibold text-base py-3.5 rounded-md cursor-pointer"
                      >
                        Skip this step
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      aria-disabled={sending}
                      className="btn-primary flex-[2] disabled:opacity-60 disabled:cursor-wait"
                    >
                      {sending ? 'Sending…' : step === 3 ? 'Request my free profile review' : 'Continue'}
                    </button>
                  </div>
                  <div
                    id="form-error"
                    role="alert"
                    aria-live="polite"
                    className="text-sm text-rust text-center mt-2.5 min-h-[1.2em]"
                  >
                    {error}
                  </div>
                  <p className="text-xs leading-relaxed text-slate text-center m-0 mt-1">
                    Kashan or Umer reads this. We never sell your details or pass them to other agents. See
                    our{' '}
                    <Link to="/privacy" className="link">
                      privacy policy
                    </Link>
                    .
                  </p>
                </>
              )}
            </form>
          </div>

          <div>
            <h2 className="m-0 mb-6 text-[2rem] leading-none text-navy">What happens next</h2>
            <ol className="route">
              {[
                ['We read it', 'Kashan or Umer looks at your marks, your budget and the intake you want.'],
                [
                  'We contact you',
                  'By WhatsApp, a voice call or a video call, whichever you chose. If it is too late for the intake you want, we tell you then.',
                ],
                [
                  'A free first conversation',
                  'About 30 minutes on your options in Italy and France, scholarships and your documents.',
                ],
                [
                  'You decide',
                  'If you want to work with us, we agree the fee in writing first. You never pay through this website.',
                ],
              ].map(([t, d]) => (
                <li key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="px-5 pt-12 lg:pt-20">
        <Container className="grid grid-cols-1 gap-x-20 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <h2 className="text-[2rem] leading-none sm:text-[2.75rem] text-navy m-0 mb-3">
              What to have ready
            </h2>
            <p className="text-base leading-relaxed m-0 mb-3">
              You can send the form without these. For the call, keep what you can close to you:
            </p>
            <ul className="m-0 mb-6 pl-0 list-none flex flex-col gap-2">
              {[
                'Your Matric and FSc or Intermediate results, and your degree transcript if you have one.',
                'Your IELTS or TOEFL score, or a letter that your degree was taught in English.',
                'How much your family can spend in a year, in rupees is fine.',
                'Which documents are already attested.',
                'The intake you want, and if you could start later.',
              ].map((li, i) => (
                <li key={i} className="flex gap-2.5 text-base leading-relaxed text-ink">
                  <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                  <span>{li}</span>
                </li>
              ))}
            </ul>

            <div className="callout mb-7">
              <p className="m-0">
                We cannot guarantee admission, a scholarship or a visa. Universities and embassies decide
                that. If anyone promises you a guaranteed visa, walk away.
              </p>
            </div>

            <p className="text-base leading-relaxed m-0">
              If you would rather read first, start with{' '}
              <Link to="/blog/apply-to-italy-and-france-from-pakistan" className="link">
                how to apply from Pakistan
              </Link>{' '}
              or{' '}
              <Link to="/blog/intake-deadlines-italy-france" className="link">
                the intake deadlines
              </Link>
              , and see{' '}
              <Link to="/privacy" className="link">
                what we do with your details
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>

      <div className="pb-10 lg:pb-16" />
    </div>
  )
}
