import { parsePhone } from './phone.js'
import { isUniversity, reconcileChoice } from './studyChoice.js'

// Only these field names are ever accepted. Anything else is silently dropped.
const ALLOWED_FIELDS = {
  name: 120,
  email: 200,
  // Room for a number with +, spaces or brackets. parsePhone() checks and tidies it below.
  phone: 24,
  nation: 80,
  qual: 60,
  grade: 40,
  english: 60,
  country: 40,
  level: 30,
  university: 120,
  // The university page the student came from, when it is no longer their choice.
  viewedUniversity: 120,
  program: 120,
  intake: 40,
  notes: 2000,
  day: 20,
  time: 20,
  // How the student wants to be contacted: WhatsApp message, voice call or video call.
  method: 30,
  // What the student was reading about when they wrote, for example Scholarships.
  topic: 40,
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
// The same phone rule as the forms in the browser. See lib/phone.js.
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
    const phone = parsePhone(fields.phone)
    if (!phone.ok) return { ok: false, error: phone.message }
    fields.phone = phone.value
  }
  // Destination, degree and university must agree, by the same rule as the forms (lib/studyChoice.js).
  // A university that does not fit is not the student's choice: it is kept apart, as the page they came
  // from, so the team never reads "Italy" next to "Sciences Po".
  if (fields.university) {
    const { values, dropped } = reconcileChoice(fields)
    fields.university = values.university
    if (!fields.university) delete fields.university
    if (values.country) fields.country = values.country
    if (dropped && !fields.viewedUniversity) fields.viewedUniversity = dropped
  }
  if (fields.viewedUniversity && !isUniversity(fields.viewedUniversity)) delete fields.viewedUniversity
  if (fields.viewedUniversity === fields.university) delete fields.viewedUniversity

  // replyTo becomes a mail header, so it must never contain a line break.
  const replyTo = fields.email && !CRLF.test(fields.email) ? fields.email : undefined

  return { ok: true, form, fields, replyTo }
}

// Clearer names in the email for fields whose key would not say what they are.
const EMAIL_LABELS = { viewedUniversity: 'came from the page of' }

// Plain-text body: field names come from the allow-list and every value has been cleaned.
export function buildEmailText(form, fields, submittedAt) {
  const rows = Object.entries(fields)
    .map(([key, value]) => `${EMAIL_LABELS[key] || key}: ${value}`)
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

// A second copy of the same enquiry (a double tap, or the browser retrying) is answered "ok" without
// sending a second email. Each form sends a random `submissionId` that stays the same for one enquiry.
// Like the rate limit, this lives in one server copy's memory: it stops accidental repeats, nothing more.
const sent = new Map()
const SENT_MS = 10 * 60_000
const ID = /^[A-Za-z0-9-]{8,64}$/

export function submissionId(raw) {
  return typeof raw?.submissionId === 'string' && ID.test(raw.submissionId) ? raw.submissionId : ''
}

export function alreadySent(id, now = Date.now()) {
  if (!id) return false
  const at = sent.get(id)
  return Boolean(at && now - at < SENT_MS)
}

/** Call only after the email was accepted, so a failed send can be tried again. */
export function rememberSent(id, now = Date.now()) {
  if (!id) return
  if (sent.size > 5000) sent.clear()
  sent.set(id, now)
}

export const ALLOWED_ORIGINS = ['https://www.vlstudy.online', 'https://vlstudy.online']

export const MAX_BODY_BYTES = 16_000
