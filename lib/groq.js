// Talking to Groq, shared by the AI teacher (lib/tutor.js) and the speaking coach (lib/coach.js).
// The key stays on the server: never send it to the browser or commit it.
export const API = 'https://api.groq.com/openai/v1'

// Tried in order. Groq's free limits are counted per model, so when one is used up the next still works.
// If Groq retires a model, change this list, or set GROQ_MODELS in the environment variables.
export const MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']
export const SPEECH_MODELS = ['whisper-large-v3-turbo', 'whisper-large-v3']

export const MAX_TUTOR_BYTES = 4_200_000 // Vercel refuses anything above 4.5 MB
// The longest transcript kept.
export const MAX_ANSWER = 6000

export const fail = (status, error, extra) => ({ status, body: { ok: false, error, ...extra } })
export const words = (text) => (text.match(/[\p{L}\p{N}’'-]+/gu) || []).length
export const text = (value, max) =>
  typeof value === 'string'
    ? value
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim()
        .slice(0, max)
    : ''

/* ---- Groq ------------------------------------------------------------------------------------ */

export class Busy extends Error {
  constructor(seconds) {
    super('Groq limit reached')
    this.seconds = seconds
  }
}

export async function firstThatWorks(models, call) {
  let wait = Infinity
  let last
  for (const model of models) {
    const res = await call(model)
    if (res.ok) return res.json()
    if (res.status === 401 || res.status === 403) throw new Error(`Groq refused the key (${res.status})`)
    if (res.status === 429) {
      const seconds = Number(res.headers.get('retry-after'))
      wait = Math.min(wait, Number.isFinite(seconds) && seconds > 0 ? seconds : 3600)
      continue
    }
    // Only the error's code: Groq's error text can quote what the model wrote about the student.
    let why = ''
    try {
      const e = (await res.json())?.error
      why = [e?.code, e?.type]
        .filter((x) => typeof x === 'string')
        .join(' ')
        .slice(0, 80)
    } catch {
      // Not JSON: the status is enough.
    }
    last = `${model}: ${res.status} ${why}`.trim()
    console.error('[tutor]', last)
  }
  if (wait < Infinity) throw new Busy(wait)
  throw new Error(last || 'No model answered')
}

export const modelOptions = (model, json) => ({
  ...(json && { response_format: { type: 'json_object' } }),
  ...(model.startsWith('openai/gpt-oss') && { reasoning_effort: 'low', include_reasoning: false }),
  ...(model.startsWith('qwen/') && { reasoning_format: 'hidden' }),
})

export async function ask(
  { key, fetch, models },
  messages,
  { json = false, max = 1800, temperature = 0.2 } = {},
) {
  const data = await firstThatWorks(models, (model) =>
    fetch(`${API}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_completion_tokens: max,
        ...modelOptions(model, json),
      }),
      signal: AbortSignal.timeout(25_000),
    }),
  )
  return data.choices?.[0]?.message?.content || ''
}

export function parse(content) {
  const from = content.indexOf('{')
  const to = content.lastIndexOf('}')
  if (from < 0 || to <= from) return null
  try {
    return JSON.parse(content.slice(from, to + 1))
  } catch {
    return null
  }
}

export const AUDIO = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
}

/**
 * Speech to text with Whisper. `hint` (the question just asked) helps it spell the right words.
 * `lang` is 'en', or '' to let Whisper find the language (a question asked in Urdu).
 */
export async function hear({ key, fetch }, audio, type, hint = '', lang = 'en') {
  const data = await firstThatWorks(SPEECH_MODELS, (model) => {
    const form = new FormData()
    form.append('file', new Blob([audio], { type }), `answer.${AUDIO[type]}`)
    form.append('model', model)
    if (lang) form.append('language', lang)
    form.append('temperature', '0')
    form.append('response_format', 'verbose_json')
    if (hint) form.append('prompt', hint.slice(0, 200))
    return fetch(`${API}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(25_000),
    })
  })
  return { said: text(data.text, MAX_ANSWER), seconds: Number(data.duration) || 0 }
}
