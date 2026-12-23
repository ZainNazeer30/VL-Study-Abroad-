// Vercel function: emails each form submission to the team's Gmail.
// Needs GMAIL_USER and GMAIL_APP_PASSWORD (and optionally TO_EMAIL) in the project's environment variables.
import nodemailer from 'nodemailer'
import {
  validateSubmission,
  buildEmailText,
  rateLimited,
  submissionId,
  alreadySent,
  rememberSent,
  ALLOWED_ORIGINS,
  MAX_BODY_BYTES,
} from '../lib/validateSubmission.js'

let transporter = null
function getTransporter(user, pass) {
  transporter ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  return transporter
}

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store')
  res.status(status).json(body)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { ok: false, error: 'Method not allowed' })
  }

  // Browsers always send Origin on a cross-site POST, so a foreign one is refused outright.
  const origin = req.headers.origin
  if (origin && !ALLOWED_ORIGINS.includes(origin)) {
    return send(res, 403, { ok: false, error: 'Forbidden' })
  }

  // JSON only: a plain HTML form on another site cannot send this content type.
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    return send(res, 415, { ok: false, error: 'Unsupported content type' })
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    return send(res, 413, { ok: false, error: 'That message is too long.' })
  }

  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim()
  if (rateLimited(ip)) {
    return send(res, 429, { ok: false, error: 'Too many submissions. Please try again in a minute.' })
  }

  const result = validateSubmission(req.body)
  if (!result.ok) {
    // A filled-in honeypot gets a normal reply so the bot learns nothing.
    return result.silent ? send(res, 200, { ok: true }) : send(res, 400, { ok: false, error: result.error })
  }

  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD
  if (!user || !pass) {
    return send(res, 503, { ok: false, error: 'The form is not connected yet.' })
  }

  // The same enquiry again (a double tap or a retry after it arrived): no second email.
  const id = submissionId(req.body)
  if (alreadySent(id)) {
    return send(res, 200, { ok: true })
  }

  try {
    await getTransporter(user, pass).sendMail({
      from: `"VL Study Abroad website" <${user}>`,
      to: process.env.TO_EMAIL || user,
      replyTo: result.replyTo,
      subject: `New submission: ${result.form}`,
      text: buildEmailText(result.form, result.fields, req.body?.submittedAt),
    })
    rememberSent(id)
    return send(res, 200, { ok: true })
  } catch (err) {
    // Logged server-side only; SMTP errors can include account details.
    console.error('[submit] send failed:', err?.message)
    return send(res, 502, { ok: false, error: 'Could not send right now. Please WhatsApp us instead.' })
  }
}
