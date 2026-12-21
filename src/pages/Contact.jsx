import { useState, useSyncExternalStore } from 'react'
import { CONTACT, TILE, SOCIAL, GUIDE_PDFS } from '../data/site'
import { Container } from '../components/ui'
import { Field, SelectField, Honeypot } from '../components/Field'
import { nextWorkingDays } from '../lib/nextWeekdays'
import { useLeadForm, PHONE_HINT } from '../hooks/useLeadForm'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon, LinkedInIcon, MailIcon, ClockIcon } from '../components/icons'
import { Link } from 'react-router-dom'
import Faq from '../components/Faq'
import { useSeo, faqSchema, graph, absolute } from '../hooks/useSeo'

const PLACEHOLDER_DAYS = Array.from({ length: 6 }, () => ({
  dow: '\u00a0',
  num: '\u00a0',
  month: '',
  iso: '',
}))
const noSubscribe = () => () => {}
let bookableDays
const clientDays = () => (bookableDays ??= nextWorkingDays(6))

// Pakistan time. Keep these inside CONTACT.hoursOpens and hoursCloses, allowing 30 minutes for the call.
const SLOTS = ['10:00', '11:30', '13:00', '15:00']
const SLOT_LABELS = ['10:00 am', '11:30 am', '1:00 pm', '3:00 pm']
const CONTACT_FAQS = [
  {
    q: 'Is the first call free?',
    a: 'Yes, and there is no obligation afterwards. It runs about 30 minutes, on WhatsApp or a call. We go through your marks, your budget and your intended intake, and tell you which universities in Italy and France are realistic and whether a fully funded scholarship route is open to you. If the timing does not work, we tell you on that call.',
  },
  {
    q: 'What should I have ready before the call?',
    a: 'Your Matric and FSc or Intermediate results, your degree transcript if you have one, your IELTS score or whether your degree was taught in English, and a realistic figure for what your family can fund per year. If you do not have all of it, come anyway. We can work with what you have.',
  },
  {
    q: 'Do you have an office I can visit?',
    a: 'No, and that is on purpose. We work entirely online, on WhatsApp, email and calls, so wherever you are in Pakistan you get the same counsellor and the same service without travelling for it. Documents are shared digitally and reviewed the same way. The only part of the process that is tied to a place is the visa appointment itself, which for most students happens at the relevant embassy in Islamabad, and we help you plan that trip.',
  },
  {
    q: 'How quickly do you reply?',
    a: 'Within 24 hours on any weekday, and usually much faster on WhatsApp. If you message late at night you will normally have an answer by the next morning.',
  },
  {
    q: 'What does it cost to work with you?',
    a: 'Fees depend on how much of the process you want handled and are agreed with you in writing before any paid work starts. Nothing is ever charged through this website, and we will not ask for card details or a bank transfer through a web form.',
  },
]

const GUIDES = [GUIDE_PDFS.italy, GUIDE_PDFS.france, GUIDE_PDFS.scholarships]
export default function Contact() {
  useSeo(
    'Book a Free Study Abroad Consultation',
    'Speak with our team on WhatsApp about studying in Italy or France, your options, scholarships and the visa process. Anywhere in Pakistan.',
    {
      path: '/contact',
      jsonLd: graph(
        { '@type': 'ContactPage', name: 'Contact VL Study Abroad Consultants', url: absolute('/contact') },
        faqSchema(CONTACT_FAQS),
      ),
    },
  )

  // Dates come from the visitor's clock, so the prerendered page shows placeholders until hydration.
  const DAYS = useSyncExternalStore(noSubscribe, clientDays, () => PLACEHOLDER_DAYS)

  const [day, setDay] = useState(-1)
  const [slot, setSlot] = useState(-1)
  const {
    values,
    setField,
    submit,
    sending,
    error,
    done: booked,
  } = useLeadForm('Consultation booking', { name: '', phone: '', level: '', country: '' })

  const book = async (e) => {
    e.preventDefault()
    if (day < 0 || slot < 0) {
      setSlotHint('Please pick a day and a time first.')
      return
    }
    // The ISO date goes to your inbox, so the booking is never ambiguous.
    await submit({
      required: ['name', 'phone'],
      extra: { day: DAYS[day].iso, time: SLOTS[slot] },
    })
  }
  const [slotHint, setSlotHint] = useState('')

  const confirmLine =
    day >= 0 && slot >= 0
      ? `${DAYS[day].dow} ${DAYS[day].num} ${DAYS[day].month} at ${SLOT_LABELS[slot]}`
      : ''

  return (
    <div className="site-page">
      <section className="page-hero is-plain">
        <Container className="page-hero-inner ">
          <div className="page-hero-copy">
            <h1 className="page-hero-title">Book a free call</h1>
            <p className="page-hero-text">
              Pick a day and time and leave your number. In 30 minutes we go through your marks, your budget
              and which universities and scholarships are realistic. It is free, by call, video or WhatsApp.
            </p>
          </div>
        </Container>
      </section>

      {/* Booking */}
      <div className="mt-8 px-5 lg:mt-14">
        <Container className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)] lg:gap-16">
          <div className="form-panel">
            <div className="mb-3 text-xl font-bold text-navy">Pick a day</div>
            <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
              {DAYS.map((d, i) => {
                const active = day === i
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={active}
                    aria-label={d.iso ? `${d.dow} ${d.num} ${d.month}` : 'Loading dates'}
                    disabled={!d.iso}
                    onClick={() => {
                      setDay(i)
                      setSlotHint('')
                    }}
                    className={`shrink-0 w-[68px] px-1 py-2.5 rounded-md border-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                      active
                        ? 'border-navy bg-navy text-white'
                        : 'border-white bg-white text-navy hover:border-navy'
                    }`}
                  >
                    <span className="block text-xs font-semibold opacity-75">{d.dow}</span>
                    <span className="block font-semibold text-lg mt-0.5">{d.num}</span>
                  </button>
                )
              })}
            </div>

            <div className="mt-7 mb-3 text-xl font-bold text-navy">
              Pick a time <span className="text-sm font-normal text-mist">(Pakistan time)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
              {SLOT_LABELS.map((t, i) => {
                const active = slot === i
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSlot(i)
                      setSlotHint('')
                    }}
                    className={`px-1 py-2.5 rounded-full border-2 text-base font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${
                      active
                        ? 'border-navy bg-navy text-white'
                        : 'border-white bg-white text-navy hover:border-navy'
                    }`}
                  >
                    {t}
                  </button>
                )
              })}
            </div>

            <div className="mt-7 mb-3 text-xl font-bold text-navy">Your details</div>
            {booked ? (
              <div className="bg-green-soft border border-green/20 rounded-md p-[18px] text-center">
                <div className="font-semibold text-base text-green mb-1">
                  Booked. {confirmLine}, Pakistan time
                </div>
                <div className="text-sm">We will confirm on WhatsApp shortly.</div>
              </div>
            ) : (
              <form onSubmit={book} noValidate>
                <div className="relative flex flex-col sm:flex-row gap-2.5">
                  <Honeypot value={values.company} onChange={setField('company')} />
                  <Field
                    id="booking-name"
                    label="Full name"
                    value={values.name}
                    onChange={setField('name')}
                    autoComplete="name"
                    required
                    className="sm:flex-1"
                  />
                  <Field
                    id="booking-phone"
                    label="Phone or WhatsApp number"
                    hint={PHONE_HINT}
                    value={values.phone}
                    onChange={setField('phone')}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    className="sm:flex-1"
                  />
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <SelectField
                    id="booking-level"
                    label="What do you want to study? (optional)"
                    prompt="Choose one"
                    value={values.level}
                    onChange={setField('level')}
                    options={['Bachelor', 'Master', 'PhD', 'Not sure yet']}
                  />
                  <SelectField
                    id="booking-country"
                    label="Where? (optional)"
                    prompt="Choose one"
                    value={values.country}
                    onChange={setField('country')}
                    options={['Italy', 'France', 'Either, advise me']}
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary mt-3.5 w-full disabled:opacity-60 disabled:cursor-wait"
                >
                  {sending ? 'Booking…' : 'Confirm booking'}
                </button>
                <p className="text-xs leading-relaxed text-slate m-0 mt-2.5">
                  We use these details only for this call. See our{' '}
                  <Link to="/privacy" className="link">
                    privacy policy
                  </Link>
                  .
                </p>
              </form>
            )}
            <div
              role="alert"
              aria-live="polite"
              className="text-sm text-rust text-center mt-2.5 min-h-[1.2em]"
            >
              {slotHint || error}
            </div>
          </div>
          <div>
            <h2 className="text-[2rem] leading-none sm:text-[2.5rem] text-navy m-0 mb-3.5">
              Or reach us directly
            </h2>
            <div className="flex flex-col gap-2.5 sm:grid sm:grid-cols-2 lg:flex">
              <a
                href={whatsappLink('/contact')}
                target="_blank"
                rel="noreferrer"
                className="flex gap-3.5 items-center rounded-lg bg-green-soft px-5 py-4"
              >
                <span className="w-[38px] h-[38px] rounded-md bg-whatsapp text-white flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </span>
                <span>
                  <span className="block text-base font-bold text-navy">WhatsApp us</span>
                  <span className="block text-sm text-ink">
                    {CONTACT.phone}, usually a reply within the hour
                  </span>
                </span>
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                className="flex gap-3.5 items-center rounded-lg bg-surface px-5 py-4"
              >
                <span
                  className={`w-[38px] h-[38px] rounded-md ${TILE.bg} ${TILE.fg} flex items-center justify-center shrink-0`}
                >
                  <MailIcon className="w-[19px] h-[19px]" />
                </span>
                <span>
                  <span className="block text-base font-bold text-navy">{CONTACT.email}</span>
                  <span className="block text-sm text-ink">We reply within 24 hours</span>
                </span>
              </a>
              <div className="flex gap-3.5 items-center rounded-lg bg-surface px-5 py-4">
                <span
                  className={`w-[38px] h-[38px] rounded-md ${TILE.bg} ${TILE.fg} flex items-center justify-center shrink-0`}
                >
                  <ClockIcon className="w-[19px] h-[19px]" />
                </span>
                <span>
                  <span className="block text-base font-bold text-navy">{CONTACT.hoursShort}</span>
                  <span className="block text-sm text-ink">
                    {CONTACT.hoursText.split(', ')[1]}. Message any time and we reply in working hours.
                  </span>
                </span>
              </div>
              <a
                href={SOCIAL.find((x) => x.icon === 'linkedin').href}
                target="_blank"
                rel="noreferrer"
                className="flex gap-3.5 items-center rounded-lg bg-surface px-5 py-4"
              >
                <span
                  className={`w-[38px] h-[38px] rounded-md ${TILE.bg} ${TILE.fg} flex items-center justify-center shrink-0`}
                >
                  <LinkedInIcon className="w-[18px] h-[18px]" />
                </span>
                <span>
                  <span className="block text-base font-bold text-navy">Follow us on LinkedIn</span>
                  <span className="block text-sm text-ink">
                    Where we post visa changes and deadlines first
                  </span>
                </span>
              </a>
            </div>
          </div>
        </Container>
      </div>

      {/* Before you book */}
      <section className="px-5 pt-14 lg:pt-24">
        <Container className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-[2rem] leading-none sm:text-[2.5rem] text-navy m-0 mb-3">
              What we talk about on the first call
            </h2>
            <p className="text-base leading-relaxed m-0 mb-3">
              We look at your marks and tell you which courses in Italy and France you can apply for, what a
              year would cost your family with rent included, and if a DSU or Eiffel scholarship is possible
              for you.
            </p>
            <p className="text-base leading-relaxed m-0 mb-3">
              We also check where your documents are. IBCC or HEC and then MOFA takes weeks, so most students
              should start that part straight away.
            </p>
            <p className="text-base leading-relaxed m-0 mb-6">
              If it is too late for the intake you want, we will tell you on that call and plan the next one
              with you.
            </p>
          </div>
          <div>
            <h2 className="text-[2rem] leading-none sm:text-[2.5rem] text-navy m-0 mb-3.5">
              Before you book
            </h2>
            <Faq items={CONTACT_FAQS} defaultOpen={0} />

            <p className="text-base leading-relaxed mt-6 m-0">
              You can also read first. Start with{' '}
              <Link to="/blog/apply-to-italy-and-france-from-pakistan" className="link">
                how to apply from Pakistan
              </Link>
              , or go straight to the{' '}
              <Link to="/apply" className="link">
                application form
              </Link>{' '}
              if you already know what you want.
            </p>
          </div>
        </Container>
      </section>

      {/* Guides */}
      <section className="px-5 pt-14 pb-12 lg:pt-24 lg:pb-20">
        <Container>
          <h2 className="text-[2rem] leading-none sm:text-[2.5rem] text-navy m-0 mb-1.5">
            Free study guides
          </h2>
          <p className="text-base m-0 mb-5">
            Two pages each. You can download them without giving your email.
          </p>
          <div className="grid gap-3 lg:grid-cols-3">
            {GUIDES.map((g, i) => (
              <a
                key={i}
                href={g.file}
                download
                className="flex flex-col justify-between gap-6 rounded-lg bg-surface p-6 hover:bg-line-soft"
              >
                <span className="min-w-0">
                  <span className="block text-xl font-bold leading-tight text-navy">{g.title}</span>
                  <span className="mt-1.5 block text-base leading-snug text-ink">{g.blurb}</span>
                </span>
                <span className="flex items-baseline gap-3">
                  <span className="font-bold text-blue underline underline-offset-4">Download PDF</span>
                  <span className="text-sm text-slate">{g.pages}</span>
                </span>
              </a>
            ))}
          </div>
        </Container>
      </section>
    </div>
  )
}
