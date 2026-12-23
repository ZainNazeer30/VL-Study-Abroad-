import { useState } from 'react'
import { submitForm } from '../lib/submitForm'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const PHONE = /^0\d{10}$/
export const PHONE_HINT = '11 digits, for example 03215208625'

// Accepts 0300..., +92 300... and 0092 300..., typed or pasted. The inputs must not set a maxLength of
// eleven: that cut a +92 number short before it could be converted here.
function normalisePhone(input) {
  let digits = String(input ?? '').replace(/\D/g, '')
  if (digits.startsWith('0092')) digits = `0${digits.slice(4)}`
  else if (digits.startsWith('92') && digits.length >= 12) digits = `0${digits.slice(2)}`
  return digits.slice(0, 11)
}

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

  const setField = (key) => (e) => {
    setError('')
    setInvalid((list) => list.filter((k) => k !== key))
    const raw = e.target.value
    const next = key === 'phone' ? normalisePhone(raw) : raw
    setValues((v) => ({ ...v, [key]: next }))
  }

  const reset = () => {
    setValues({ ...initialValues, company: '' })
    setError('')
    setInvalid([])
    setDone(false)
  }

  const submit = async ({ required = [], send = true, extra = {} } = {}) => {
    const payload = { ...values, ...extra }
    const missing = required.filter((k) => !String(payload[k] || '').trim())
    if (missing.length) {
      setInvalid(missing)
      const names = missing.map((k) => LABELS[k] || k)
      const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
      setError(`Please add ${list}.`)
      return false
    }
    // An email typo means you cannot reply. Worth catching before the student leaves.
    if (payload.email?.trim() && !EMAIL.test(payload.email.trim())) {
      setInvalid(['email'])
      setError('That email address does not look right. Check it, or leave it blank.')
      return false
    }
    // Only reached if somebody defeats the keystroke filter above, or types too few digits.
    // The message says what to do rather than only that something is wrong.
    if (payload.phone?.trim() && !PHONE.test(payload.phone.trim())) {
      setInvalid(['phone'])
      setError('Please enter your full 11 digit number starting with 0, for example 03215208625.')
      return false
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
      setError(result.error)
      return false
    }
    setError('')
    setDone(true)
    return true
  }

  return { values, setField, setValues, submit, sending, error, invalid, done, reset }
}
