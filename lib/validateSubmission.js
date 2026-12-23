// Only these field names are ever accepted. Anything else is silently dropped.
const ALLOWED_FIELDS = {
  name: 120,
  email: 200,
  // Room for a number still carrying +92, spaces or brackets. It is reduced to eleven digits
  // by normalisePhone() below before it is checked.
  phone: 24,
  nation: 80,
  qual: 60,
  grade: 40,
  english: 60,
  country: 40,
  level: 30,
  university: 120,
  program: 120,
  intake: 40,
  notes: 2000,
  day: 20,
  time: 20,
  // How the student wants to be contacted: WhatsApp message, voice call or video call.
  method: 30,
}

const ALLOWED_FORMS = new Set([
  'Application form',
  'Consultation booking',
  'Home eligibility check',
  'Italy consultation request',
  'France consultation request',
])

// Deliberately loose: strict RFC patterns reject real addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^0\d{10}$/

function normalisePhone(value) {
  let digits = String(value).replace(/\D/g, '')
  if (digits.startsWith('0092')) digits = `0${digits.slice(4)}`
  else if (digits.startsWith('92') && digits.length >= 12) digits = `0${digits.slice(2)}`
  return digits.slice(0, 11)
}
// CR and LF are the characters that let an attacker inject extra mail headers.
const CRLF = /[\r\n]/

// Strips control characters and long runs of blank lines from every value.
function clean(value, maxLength) {
  return (
    String(value)
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .slice(0, maxLength)
  )
}

export function validateSubmission(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid request' }
  }

  if (typeof raw.company === 'string' && raw.company.trim() !== '') {
    return { ok: false, silent: true }
  }

  const form = ALLOWED_FORMS.has(raw.form) ? raw.form : 'Website form'

  const fields = {}
  for (const [key, maxLength] of Object.entries(ALLOWED_FIELDS)) {
    const value = raw[key]
    if (typeof value !== 'string') continue
    const cleaned = clean(value, maxLength)
    if (cleaned) fields[key] = cleaned
  }

  // Every form asks for a name plus a phone number or email.
  if (!fields.name || (!fields.phone && !fields.email)) {
    return { ok: false, error: 'Please provide your name and a phone number or email address.' }
  }
  if (fields.email && !EMAIL.test(fields.email)) {
    return { ok: false, error: 'That email address does not look right.' }
  }
  if (fields.phone) {
    fields.phone = normalisePhone(fields.phone)
    if (!PHONE.test(fields.phone)) {
      return {
        ok: false,
        error: 'Please enter your full 11 digit number starting with 0, for example 03215208625.',
      }
    }
  }
  // replyTo becomes a mail header, so it must never contain a line break.
  const replyTo = fields.email && !CRLF.test(fields.email) ? fields.email : undefined

  return { ok: true, form, fields, replyTo }
}

// Plain-text body: field names come from the allow-list and every value has been cleaned.
export function buildEmailText(form, fields, submittedAt) {
  const rows = Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')
  const when =
    (typeof submittedAt === 'string' && clean(submittedAt.replace(/\s+/g, ' '), 40)) ||
    new Date().toISOString()
  return `${form}\nSubmitted: ${when}\n\n${rows}\n`
}

const hits = new Map()
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 5

export function rateLimited(ip) {
  if (!ip) return false
  const now = Date.now()
  const record = hits.get(ip)
  if (!record || now - record.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 })
    if (hits.size > 5000) hits.clear() // crude memory ceiling
    return false
  }
  record.count += 1
  return record.count > MAX_PER_WINDOW
}

export const ALLOWED_ORIGINS = ['https://www.vlstudy.online', 'https://vlstudy.online']

export const MAX_BODY_BYTES = 16_000
