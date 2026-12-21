import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Container } from '../components/ui'
import { Field, SelectField, Honeypot } from '../components/Field'
import { useLeadForm, PHONE_HINT } from '../hooks/useLeadForm'
import { useSeo } from '../hooks/useSeo'

const STEP_LABELS = ['Step 1 of 3, about you', 'Step 2 of 3, your education', 'Step 3 of 3, your study plans']

const NEXT_STEPS = [
  { mark: '1', label: 'A counsellor reviews your profile within 24 hours' },
  { mark: '2', label: 'An initial discussion about your university options' },
  { mark: '3', label: 'A document checklist and scholarship matching' },
  { mark: '4', label: 'Applications submitted and tracked in one place' },
]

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
  program: '',
  intake: '',
  notes: '',
}

export default function Apply() {
  useSeo(
    'Apply to Study in Italy or France',
    'Start your application to study in Italy or France from Pakistan. Three minutes to fill in, and a real counsellor reviews it within 24 hours. No fee to apply.',
    { path: '/apply' },
  )
  const [step, setStep] = useState(1)
  const { values: f, setField, submit, sending, error } = useLeadForm('Application form', emptyForm)

  // The form is a real <form> now, so this runs on Enter as well as on the button.
  const goNext = async (e) => {
    e.preventDefault()
    // Steps 1 and 2 only validate; step 3 validates AND sends, and we do not advance to the
    // "Application received" screen unless it actually arrived.
    const required = step === 1 ? ['name', 'phone'] : step === 3 ? ['country'] : []
    const ok = await submit({ required, send: step === 3 })
    if (!ok) return
    setStep(step + 1)
  }
  const goBack = () => setStep(step - 1)

  return (
    <div className="site-page">
      <section className="page-hero is-plain">
        <Container className="page-hero-inner ">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">Send us your profile</h1>
            <p className="page-hero-text">
              It takes about three minutes. Kashan or Umer reads it and answers within 24 hours with
              universities and scholarships that fit you.
            </p>
          </div>
        </Container>
      </section>

      <section className="px-5 pt-6 lg:pt-10">
        <Container className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
          <div className="form-panel">
            <div className="mb-2 flex gap-1.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-2 flex-1 rounded-full ${step >= i ? 'bg-gold' : 'bg-white'}`} />
              ))}
            </div>
            <p className="m-0 mb-5 text-base font-semibold text-navy">
              {step <= 3 ? STEP_LABELS[step - 1] : 'Complete'}
            </p>
            <form onSubmit={goNext} noValidate>
              {step === 1 && (
                <div className="relative flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
                  <Honeypot value={f.company} onChange={setField('company')} />
                  <Field
                    id="name"
                    label="Full name"
                    hint="As written in your passport"
                    value={f.name}
                    onChange={setField('name')}
                    autoComplete="name"
                    required
                    className="sm:col-span-2"
                  />
                  <Field
                    id="email"
                    label="Email address"
                    value={f.email}
                    onChange={setField('email')}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                  />
                  <Field
                    id="phone"
                    label="Phone or WhatsApp number"
                    hint={PHONE_HINT}
                    value={f.phone}
                    onChange={setField('phone')}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                  />
                  <Field
                    id="nation"
                    label="Nationality"
                    hint="For example, Pakistani"
                    value={f.nation}
                    onChange={setField('nation')}
                    autoComplete="country-name"
                    className="sm:col-span-2"
                  />
                </div>
              )}

              {step === 2 && (
                <div className="flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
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
                    label="English proficiency"
                    prompt="Choose one"
                    value={f.english}
                    onChange={setField('english')}
                    className="sm:col-span-2"
                    options={['IELTS or TOEFL taken', 'Test booked', 'Not yet, I need advice']}
                  />
                  <div className="sm:col-span-2 bg-surface border border-dashed border-line rounded-md p-4 text-center text-sm text-slate">
                    You can send your transcripts, passport and attestation documents on WhatsApp once a
                    counsellor has reviewed your profile.
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="flex flex-col gap-3.5 sm:grid sm:grid-cols-2">
                  <SelectField
                    id="country"
                    label="Preferred country"
                    prompt="Choose one"
                    value={f.country}
                    onChange={setField('country')}
                    required
                    options={['Italy', 'France', 'Either, advise me']}
                  />
                  <SelectField
                    id="level"
                    label="Degree level"
                    prompt="Choose one"
                    value={f.level}
                    onChange={setField('level')}
                    options={['Bachelor', 'Master', 'PhD']}
                  />
                  <Field
                    id="program"
                    label="Preferred program or field"
                    value={f.program}
                    onChange={setField('program')}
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
                <div className="bg-green-soft border border-green/20 rounded-lg p-[24px_20px] lg:p-10 text-center">
                  <div className="w-[52px] h-[52px] rounded-full bg-green text-white text-2xl flex items-center justify-center mx-auto mb-3">
                    ✓
                  </div>
                  <div className="font-semibold text-lg text-navy mb-1.5">Application received</div>
                  <p className="text-sm leading-relaxed m-0 mb-4 max-w-sm mx-auto">
                    Thank you {f.name}. Your counsellor will review your profile and reach out on WhatsApp
                    within 24 hours with the next steps.
                  </p>
                  <div className="text-left bg-white rounded-md px-4 py-3.5 max-w-sm mx-auto">
                    <div className="text-xs font-semibold text-mist mb-2.5">What happens next</div>
                    {NEXT_STEPS.map((n, i) => (
                      <div key={i} className="flex gap-2.5 py-1.5 text-sm text-ink">
                        <span className="text-gold">{n.mark}</span>
                        {n.label}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step <= 3 && (
                <>
                  <div className="flex gap-2.5 mt-4.5">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={goBack}
                        className="flex-1 border border-line bg-white text-navy font-semibold text-base py-3.5 rounded-md cursor-pointer"
                      >
                        Back
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-primary flex-[2] disabled:opacity-60 disabled:cursor-wait"
                    >
                      {sending ? 'Sending…' : step === 3 ? 'Submit application' : 'Continue'}
                    </button>
                  </div>
                  <div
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
                  'We reply within 24 hours',
                  'By WhatsApp or a call, whichever you asked for. If it is too late for the intake you want, we tell you then.',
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
