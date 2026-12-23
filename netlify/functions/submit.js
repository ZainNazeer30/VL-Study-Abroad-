// Netlify function: emails each form submission to the team's Gmail. Same rules as api/submit.js.
// Needs GMAIL_USER and GMAIL_APP_PASSWORD (and optionally TO_EMAIL) in the site's environment variables.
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
} from '../../lib/validateSubmission.js'

export const config = { path: '/api/submit' }

let transporter = null
function getTransporter(user, pass) {
  if (!transporter) {
    transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  }
  return transporter
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

export default async (req) => {
  if (req.method !== 'POST') {
    return json({ ok: false, error: 'Method not allowed' }, 405)
  }

  const origin = req.headers.get('origin')
  if (origin && !ALLOWED_ORIGINS.includes(origin)) {
    return json({ ok: false, error: 'Forbidden' }, 403)
  }

  if (!(req.headers.get('content-type') || '').startsWith('application/json')) {
    return json({ ok: false, error: 'Unsupported content type' }, 415)
  }

  const ip = (req.headers.get('x-nf-client-connection-ip') || '').trim()
  if (rateLimited(ip)) {
    return json({ ok: false, error: 'Too many submissions. Please try again in a minute.' }, 429)
  }

  if (Number(req.headers.get('content-length') || 0) > MAX_BODY_BYTES) {
    return json({ ok: false, error: 'That message is too long.' }, 413)
  }

  let data
  try {
    data = await req.json()
  } catch {
    return json({ ok: false, error: 'Invalid request' }, 400)
  }

  const result = validateSubmission(data)
  if (!result.ok) {
    if (result.silent) return json({ ok: true })
    return json({ ok: false, error: result.error }, 400)
  }

  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD
  const to = process.env.TO_EMAIL || user
  if (!user || !pass) {
    return json({ ok: false, error: 'The form is not connected yet.' }, 503)
  }

  // The same enquiry again (a double tap or a retry after it arrived): no second email.
  const id = submissionId(data)
  if (alreadySent(id)) {
    return json({ ok: true })
  }

  try {
    await getTransporter(user, pass).sendMail({
      from: `"VL Study Abroad website" <${user}>`,
      to,
      replyTo: result.replyTo,
      subject: `New submission: ${result.form}`,
      text: buildEmailText(result.form, result.fields, data?.submittedAt),
    })
    rememberSent(id)
    return json({ ok: true })
  } catch (err) {
    console.error('[submit] send failed:', err?.message)
    return json({ ok: false, error: 'Could not send right now. Please WhatsApp us instead.' }, 502)
  }
}
