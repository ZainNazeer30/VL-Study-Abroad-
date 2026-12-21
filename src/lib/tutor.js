/** Sends one job to the AI teacher. Always resolves: `{ ok: true, ... }` or `{ ok: false, error }`. */
export async function askTutor(job, data) {
  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job, ...data }),
      signal: AbortSignal.timeout(58_000),
    })
    const body = await res.json().catch(() => null)
    return body || { ok: false, error: 'The AI teacher did not answer. Please try again in a minute.' }
  } catch {
    return {
      ok: false,
      error: navigator.onLine
        ? 'The AI teacher took too long. Please try again.'
        : 'You are offline. Check your internet and try again.',
    }
  }
}

/** Marks a typed answer: capitals, full stops, "the" and "€" do not matter. */
export const tidy = (s) =>
  s
    .toLowerCase()
    .replace(/[€$]|euros?\b/g, '')
    .replace(/[’']/g, "'")
    .replace(/^\s*(the|a|an)\s+/, '')
    .replace(/\s+/g, ' ')
    .replace(/[.,!?]+\s*$/, '')
    .trim()

export const isRight = (question, answer = '') =>
  question.type === 'gap' ? question.a.includes(tidy(answer)) : answer === question.a

export const countWords = (s) => (s.match(/[\p{L}\p{N}’'-]+/gu) || []).length

export function shuffle(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
