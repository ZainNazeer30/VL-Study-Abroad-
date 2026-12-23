import { useEffect, useRef, useState } from 'react'
import { submitForm } from '../lib/submitForm'
import { parsePhone, PHONE_HINT } from '../../lib/phone.js'
import { formId, track } from '../lib/track'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// The phone rule is shared with the server, in lib/phone.js. The box keeps what the student typed
// (spaces, +92 and all), and the tidy number is only made when the form is checked.
export { PHONE_HINT }

// The message under a required field that was left empty.
const MISSING = {
  name: 'Please add your name.',
  email: 'Please add an email address.',
  phone: 'Please add a phone or WhatsApp number.',
  country: 'Please choose a destination, or "Not sure yet".',
  level: 'Please choose a degree level.',
  qual: 'Please choose your highest qualification.',
  grade: 'Please add your marks.',
  intake: 'Please choose an intake.',
}

// Moves to the first field with a problem: focus (so a screen reader reads its label and message)
// and scroll it into the middle of the screen, clear of the sticky header.
function focusField(id) {
  if (typeof document === 'undefined' || !id) return
  requestAnimationFrame(() => {
    const el = document.getElementById(id)
    if (!el) return
    el.focus({ preventScroll: true })
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
  })
}

function newId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  } catch {
    /* fall back below */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

/**
 * `idFor(key)` gives the element id of a field, so the first invalid one can be focused.
 * Returns `fieldErrors` ({ phone: 'That number is too short…' }), shown under each field, and `error`,
 * a form-level message kept for a send that failed.
 */
export function useLeadForm(formName, initialValues, { idFor = (key) => key } = {}) {
  // `company` is the honeypot. A person never sees it, so anything in it means a bot.
  const [values, setValues] = useState({ ...initialValues, company: '' })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const invalid = Object.keys(fieldErrors)
  const [done, setDone] = useState(false)

  // Analytics (only with consent, see src/lib/track.js). Labels only: never what was typed.
  const form = formId(formName)
  const progress = useRef({ started: false, done: false, step: 0, sent: 0 })
  // One random id per enquiry, so the server can ignore a second copy of it (lib/validateSubmission.js).
  const enquiryId = useRef('')
  const markStarted = () => {
    if (progress.current.started) return
    progress.current.started = true
    track('form_begin', { form })
  }
  /** For forms with steps: which step the visitor is on, for the abandonment count. */
  const setProgress = (step) => {
    progress.current.step = step
  }
  useEffect(() => {
    const leave = () => {
      const p = progress.current
      if (p.started && !p.done)
        track('form_abandon', { form, step: p.step || undefined }, { once: `abandon:${form}` })
    }
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      leave()
    }
  }, [form])

  const setField = (key) => (e) => {
    markStarted()
    setError('')
    setFieldErrors((all) => {
      if (!(key in all)) return all
      const rest = { ...all }
      delete rest[key]
      return rest
    })
    const raw = e.target.value
    setValues((v) => ({ ...v, [key]: raw }))
  }

  const reset = () => {
    setValues({ ...initialValues, company: '' })
    setError('')
    setFieldErrors({})
    setDone(false)
    progress.current = { ...progress.current, started: false, done: false, step: 0 }
    enquiryId.current = ''
  }

  const submit = async ({ required = [], send = true, extra = {} } = {}) => {
    const payload = { ...values, ...extra }
    const missing = required.filter((k) => !String(payload[k] || '').trim())
    if (missing.length) {
      track('form_error', { form, reason: 'invalid', field: missing[0] })
      setError('')
      setFieldErrors(Object.fromEntries(missing.map((k) => [k, MISSING[k] || 'Please fill this in.'])))
      focusField(idFor(missing[0]))
      return false
    }
    // An email typo means you cannot reply. Worth catching before the student leaves.
    if (payload.email?.trim() && !EMAIL.test(payload.email.trim())) {
      track('form_error', { form, reason: 'invalid', field: 'email' })
      setError('')
      setFieldErrors({ email: 'That email address does not look right. Check it, or leave it blank.' })
      focusField(idFor('email'))
      return false
    }
    // The same rule the server uses, so the student hears about a wrong number before sending.
    // The message says what to do rather than only that something is wrong.
    if (payload.phone?.trim() || required.includes('phone')) {
      const phone = parsePhone(payload.phone)
      if (!phone.ok) {
        track('form_error', { form, reason: 'invalid', field: 'phone' })
        setError('')
        setFieldErrors({ phone: phone.message })
        focusField(idFor('phone'))
        return false
      }
      payload.phone = phone.value
    }
    setFieldErrors({})
    if (!send) {
      setError('')
      return true
    }
    // One request at a time, and none after it has arrived, so a double click cannot send it twice.
    if (sending || done) return done

    setSending(true)
    enquiryId.current ||= newId()
    const result = await submitForm(formName, { ...payload, submissionId: enquiryId.current })
    setSending(false)

    if (!result.ok) {
      track('form_error', { form, reason: result.reason || 'server' })
      setError(result.error)
      return false
    }
    setError('')
    setDone(true)
    // Counted only now that the server said it arrived, and once per send (a reset allows another).
    progress.current.done = true
    progress.current.sent += 1
    track(
      'generate_lead',
      {
        form,
        method: payload.method,
        country: payload.country,
        degree: payload.level,
        university: payload.university,
        topic: payload.topic,
      },
      { once: `${form}:${progress.current.sent}` },
    )
    return true
  }

  return {
    values,
    setField,
    setValues,
    submit,
    sending,
    error,
    invalid,
    fieldErrors,
    done,
    reset,
    markStarted,
    setProgress,
  }
}
