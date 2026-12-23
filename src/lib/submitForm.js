import { FORMS } from '../data/site'

export async function submitForm(formName, data) {
  const endpoint = FORMS.endpoint || '/api/submit'

  // A hung request should not leave the button spinning forever on a slow mobile connection.
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        form: formName,
        submittedAt: new Date().toISOString(),
        ...data,
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      return {
        ok: false,
        reason: 'server',
        error: body.error || 'We could not send that just now. Please WhatsApp us instead.',
      }
    }
    return { ok: true }
  } catch (err) {
    const offline = err.name === 'AbortError' || !navigator.onLine
    return {
      ok: false,
      reason: offline ? 'timeout' : 'network',
      error: offline
        ? 'That took too long. Check your connection and try again, or message us on WhatsApp.'
        : 'We could not send that just now. Please WhatsApp us instead.',
    }
  } finally {
    clearTimeout(timeout)
  }
}
