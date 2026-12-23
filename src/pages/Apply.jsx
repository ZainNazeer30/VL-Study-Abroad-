import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Container } from '../components/ui'
import { Field, SelectField, Honeypot } from '../components/Field'
import { useLeadForm, PHONE_HINT } from '../hooks/useLeadForm'
import { useSeo } from '../hooks/useSeo'
import Choices from '../components/Choices'
import { WhatsAppIcon } from '../components/icons'
import { whatsappLink } from '../lib/whatsapp'
import { methodText } from '../lib/methodText'
import { track } from '../lib/track'
import { useFormChoice } from '../hooks/useFormChoice'

const STEP_LABELS = [
  'Step 1 of 3: your plan and how to reach you',
  'Step 2 of 3: your studies so far (optional)',
  'Step 3 of 3: anything else (optional)',
]

const NEXT_STEPS = [
  'Kashan or Umer reads your profile.',
  'We contact you with universities and scholarships that may fit you.',
  'If you want, we have a free 30-minute call about your options.',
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
  // The university page the student came from, kept for the team even if they change their mind.
  viewedUniversity: '',
  topic: '',
  program: '',
  intake: '',
  method: 'WhatsApp message',
  notes: '',
}

const INTAKES = { 'Sep 2027': 'September 2027' }

export default function Apply() {
  useSeo(
    'Free Profile Review for Italy or France',
    'A free review of your study options in Italy or France. Kashan or Umer suggest universities and scholarships to fit you. This is not a university application.',
    { path: '/apply' },
  )
  const [step, setStep] = useState(1)
  const {
    values: f,
    setField,
    setValues,
    submit,
    sending,
    error,
    invalid,
    fieldErrors,
    done,
    setProgress,
  } = useLeadForm('Application form', emptyForm, { idFor: (key) => key })

  // Study choices from the page the student came from (never personal details), kept consistent and
  // kept in the address. The student can change or remove each one.
  const {
    note: choiceNote,
    changeChoice,
    removeUniversity,
  } = useFormChoice({
    values: f,
    setValues,
    setField,
    intakes: INTAKES,
  })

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
  const panel = useRef(null)
  const stepHeading = useRef(null)
  const doneHeading = useRef(null)
  const firstStep = useRef(true)
  const firstName = f.name.trim().split(/\s+/)[0] || ''
  // Every new step starts at its heading, below the sticky menu, and the focus moves there too, so a
  // phone never opens step 2 halfway down. After sending, the confirmation is brought into view.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    const target = step === 4 ? doneHeading.current : stepHeading.current
    panel.current?.scrollIntoView({ block: 'start' })
    target?.focus({ preventScroll: true })
    // The arrival itself is counted by useLeadForm, once, after the server said it arrived.
    setProgress(step)
    if (step < 4) track('form_step', { form: 'profile_review', step }, { once: `profile_review:${step}` })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])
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
          <div className="form-panel apply-panel" ref={panel}>
            <div className="mb-2 flex gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-2 flex-1 rounded-full ${step >= i ? 'bg-gold' : 'bg-white'}`} />
              ))}
            </div>
            {step <= 3 && (
              <h2
                ref={stepHeading}
                tabIndex={-1}
                className="m-0 mb-5 text-base font-semibold text-navy outline-none"
              >
                {STEP_LABELS[step - 1]}
              </h2>
            )}
            <form onSubmit={goNext} noValidate>
              {step === 1 && (
                <div className="relative flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
                  <Honeypot value={f.company} onChange={setField('company')} />
                  <SelectField
                    id="country"
                    label="Preferred destination"
                    prompt="Choose one"
                    value={f.country}
                    onChange={changeChoice('country')}
                    required
                    invalid={bad('country')}
                    error={fieldErrors.country}
                    options={['Italy', 'France', 'Not sure yet']}
                  />
                  <SelectField
                    id="level"
                    label="Degree level"
                    prompt="Choose one"
                    value={f.level}
                    onChange={changeChoice('level')}
                    options={['Bachelor', 'Master', 'PhD', 'Not sure yet']}
                  />
                  {choiceNote && (
                    <p className="sm:col-span-2 m-0 text-base text-ink" role="status" data-note="choice">
                      {choiceNote}
                    </p>
                  )}
                  {f.topic && (
                    <div
                      data-chip="topic"
                      className="sm:col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-white px-4 py-3 text-base"
                    >
                      <span>
                        Topic: <b>{f.topic}</b>
                      </span>
                      <button
                        type="button"
                        className="link cursor-pointer"
                        aria-label={`Remove the topic ${f.topic}`}
                        onClick={() => setValues((v) => ({ ...v, topic: '' }))}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {f.university && (
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-white px-4 py-3 text-base">
                      <span>
                        University you are interested in: <b>{f.university}</b>
                      </span>
                      <button
                        type="button"
                        className="link cursor-pointer"
                        aria-label={`Remove ${f.university}`}
                        onClick={removeUniversity}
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
                    error={fieldErrors.name}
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
                    error={fieldErrors.phone}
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
                    error={fieldErrors.email}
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
                <div className="apply-done" role="status">
                  <div className="apply-done-icon" aria-hidden="true">
                    ✓
                  </div>
                  <h2 ref={doneHeading} tabIndex={-1} className="outline-none">
                    Profile received{firstName ? `, thank you ${firstName}` : ''}
                  </h2>
                  <p>
                    Your request for a free profile review has reached Kashan and Umer. We aim to reply within
                    24 hours on weekdays, by {methodText(f.method)}.
                  </p>
                  <ol>
                    {NEXT_STEPS.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ol>
                  <div className="apply-done-actions">
                    <a
                      href={whatsappLink('/apply', {
                        country: f.country,
                        degree: f.level,
                        university: f.university,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                      Continue on WhatsApp
                    </a>
                    <Link to="/" className="btn-secondary">
                      Back to the home page
                    </Link>
                  </div>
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
                        className="flex-1 basis-full order-last min-[480px]:basis-0 min-[480px]:order-none border border-line bg-white text-navy font-semibold text-base py-3.5 rounded-md cursor-pointer"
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

          <div hidden={step === 4}>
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

      <section className="px-5 pt-12 lg:pt-20" hidden={step === 4}>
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
