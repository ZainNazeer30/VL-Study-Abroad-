import { useEffect, useRef, useState } from 'react'
import { submitForm } from '../lib/submitForm'
import { parsePhone, PHONE_HINT } from '../../lib/phone.js'
import { formId, track } from '../lib/track'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// The phone rule is shared with the server, in lib/phone.js. The box keeps what the student typed
// (spaces, +92 and all), and the tidy number is only made when the form is checked.
export { PHONE_HINT }

const LABELS = {
  name: 'your name',
  email: 'an email address',
  phone: 'a phone number',
  country: 'a preferred destination',
  level: 'a degree level',
  qual: 'your highest qualification',
  grade: 'your marks',
  intake: 'a target intake',
}

export function useLeadForm(formName, initialValues) {
  // `company` is the honeypot. A person never sees it, so anything in it means a bot.
  const [values, setValues] = useState({ ...initialValues, company: '' })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [invalid, setInvalid] = useState([])
  const [done, setDone] = useState(false)

  // Analytics (only with consent, see src/lib/track.js). Labels only: never what was typed.
  const form = formId(formName)
  const progress = useRef({ started: false, done: false, step: 0, sent: 0 })
  const markStarted = () => {
    if (progress.current.started) return
    progress.current.started = true
    track('form_start', { form })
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
    setInvalid((list) => list.filter((k) => k !== key))
    const raw = e.target.value
    setValues((v) => ({ ...v, [key]: raw }))
  }

  const reset = () => {
    setValues({ ...initialValues, company: '' })
    setError('')
    setInvalid([])
    setDone(false)
    progress.current = { ...progress.current, started: false, done: false, step: 0 }
  }

  const submit = async ({ required = [], send = true, extra = {} } = {}) => {
    const payload = { ...values, ...extra }
    const missing = required.filter((k) => !String(payload[k] || '').trim())
    if (missing.length) {
      track('form_error', { form, reason: 'invalid', field: missing[0] })
      setInvalid(missing)
      const names = missing.map((k) => LABELS[k] || k)
      const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
      setError(`Please add ${list}.`)
      return false
    }
    // An email typo means you cannot reply. Worth catching before the student leaves.
    if (payload.email?.trim() && !EMAIL.test(payload.email.trim())) {
      track('form_error', { form, reason: 'invalid', field: 'email' })
      setInvalid(['email'])
      setError('That email address does not look right. Check it, or leave it blank.')
      return false
    }
    // The same rule the server uses, so the student hears about a wrong number before sending.
    // The message says what to do rather than only that something is wrong.
    if (payload.phone?.trim() || required.includes('phone')) {
      const phone = parsePhone(payload.phone)
      if (!phone.ok) {
        track('form_error', { form, reason: 'invalid', field: 'phone' })
        setInvalid(['phone'])
        setError(phone.message)
        return false
      }
      payload.phone = phone.value
    }
    setInvalid([])
    if (!send) {
      setError('')
      return true
    }
    // One request at a time, and none after it has arrived, so a double click cannot send it twice.
    if (sending || done) return done

    setSending(true)
    const result = await submitForm(formName, payload)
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
    done,
    reset,
    markStarted,
    setProgress,
  }
}
