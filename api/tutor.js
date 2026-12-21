// Vercel function: the AI teacher on /ielts-practice. The work is done in lib/tutor.js.
// Needs GROQ_API_KEY in the project's environment variables (free key from console.groq.com).
import { handleTutor, tutorLimited, MAX_TUTOR_BYTES } from '../lib/tutor.js'
import { ALLOWED_ORIGINS } from '../lib/validateSubmission.js'

export const config = { maxDuration: 60 }

export default async function handler(req, res) {
  const send = (status, body) => {
    res.setHeader('Cache-Control', 'no-store')
    res.status(status).json(body)
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(405, { ok: false, error: 'Method not allowed' })
  }
  // The free allowance is small, so only our own pages may use it.
  if (!ALLOWED_ORIGINS.includes(req.headers.origin)) return send(403, { ok: false, error: 'Forbidden' })
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    return send(415, { ok: false, error: 'Unsupported content type' })
  }
  if (Number(req.headers['content-length'] || 0) > MAX_TUTOR_BYTES) {
    return send(413, { ok: false, error: 'That recording is too long.' })
  }
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim()
  if (tutorLimited(ip)) {
    return send(429, { ok: false, error: 'That was a lot of practice. Please wait a little and try again.' })
  }
  const { status, body } = await handleTutor(req.body, process.env)
  return send(status, body)
}
