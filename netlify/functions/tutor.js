// Netlify function: the AI teacher on /ielts-practice. Same rules as api/tutor.js.
// Needs GROQ_API_KEY in the site's environment variables (free key from console.groq.com).
import { handleTutor, tutorLimited, MAX_TUTOR_BYTES } from '../../lib/tutor.js'
import { ALLOWED_ORIGINS } from '../../lib/validateSubmission.js'

export const config = { path: '/api/tutor' }

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405)
  if (!ALLOWED_ORIGINS.includes(req.headers.get('origin')))
    return json({ ok: false, error: 'Forbidden' }, 403)
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) {
    return json({ ok: false, error: 'Unsupported content type' }, 415)
  }
  if (Number(req.headers.get('content-length') || 0) > MAX_TUTOR_BYTES) {
    return json({ ok: false, error: 'That recording is too long.' }, 413)
  }
  if (tutorLimited((req.headers.get('x-nf-client-connection-ip') || '').trim())) {
    return json({ ok: false, error: 'That was a lot of practice. Please wait a little and try again.' }, 429)
  }
  const data = await req.json().catch(() => null)
  const { status, body } = await handleTutor(data, process.env)
  return json(body, status)
}
