// Checks the speaking coach on the server (lib/coach.js) against a pretend Groq. No key, no internet.
// Run with `npm run check-coach`.
import assert from 'node:assert/strict'
import { handleTutor } from '../lib/tutor.js'

const J = (b, s = 200, h = {}) => new Response(JSON.stringify(b), { status: s, headers: h })
const chat = (obj) =>
  J({ choices: [{ message: { content: typeof obj === 'string' ? obj : JSON.stringify(obj) } }] })
const env = { GROQ_API_KEY: 'k' }
let calls = []
const run = async (body, f, e = env) => {
  calls = []
  console.error = () => {}
  return handleTutor(body, e, async (u, o) => {
    calls.push([u, o])
    return f(u, o, calls.length)
  })
}
const sentTo = (i = 0) => JSON.parse(calls[i][1].body)
let n = 0
const check = async (what, fn) => {
  await fn()
  n++
  console.log(`ok ${n} ${what}`)
}

const reply = {
  say: 'That sounds fun! A more natural way to say that is: I usually play cricket with my friends. Where do you normally play?',
  correction: {
    said: 'I am usually play cricket',
    better: 'I usually play cricket',
    why: 'Use the present simple for habits.',
    explain: 'Aadat ke liye present simple use karte hain.',
    natural: 'I often play cricket with my friends.',
  },
  words: [
    { word: 'usually', meaning: 'most of the time' },
    { word: '', meaning: 'x' },
    { word: 'a', meaning: 'b' },
  ],
  note: 'Name is Ali. Plays cricket.',
  extra: '<script>',
}
const base = {
  job: 'talk',
  mode: 'talk',
  level: 'beginner',
  band: 6.5,
  language: 'roman',
  correction: 'balanced',
  history: [{ role: 'coach', text: 'Nice to meet you, Ali. What do you usually do in your free time?' }],
}

await check('a typed turn gets a spoken reply, a checked correction and new words', async () => {
  const r = await run({ ...base, text: 'I am usually play cricket with my friends.' }, () => chat(reply))
  assert.equal(r.status, 200)
  assert.equal(r.body.heard, 'I am usually play cricket with my friends.')
  assert.match(r.body.say, /Where do you normally play\?/)
  assert.equal(r.body.correction.better, 'I usually play cricket')
  assert.equal(r.body.correction.explain, 'Aadat ke liye present simple use karte hain.')
  assert.equal(r.body.words.length, 2)
  assert.equal(r.body.extra, undefined)
  const body = sentTo()
  assert.equal(body.model, 'openai/gpt-oss-20b', 'the fast model first')
  assert.equal(body.response_format.type, 'json_object')
  const sys = body.messages[0].content
  assert.match(sys, /beginner/)
  assert.match(sys, /Roman Urdu/)
  assert.match(sys, /band 6.5/)
  assert.match(sys, /At most 35 words/)
  assert.equal(body.messages.at(-1).content, 'I am usually play cricket with my friends.')
})

await check('a correction of words the student never said is dropped', async () => {
  const r = await run({ ...base, text: 'We play in a ground near my house.' }, () => chat(reply))
  assert.equal(r.body.correction, null)
})

await check('remembers: notes and questions already asked go in, history is cut to 10', async () => {
  const history = [...Array(30)].map((_, i) => ({ role: i % 2 ? 'student' : 'coach', text: `m${i}` }))
  await run(
    {
      ...base,
      text: 'hello',
      history,
      notes: ['Name is Ali.'],
      asked: ['What do you do in your free time?'],
    },
    () => chat(reply),
  )
  const body = sentTo()
  assert.equal(body.messages.length, 12) // system, 10 history, this turn
  assert.match(body.messages[0].content, /What you know so far: Name is Ali\./)
  assert.match(body.messages[0].content, /do not repeat them\): What do you do in your free time\?/)
})

await check('mock test: never corrects or teaches; Part 2 asks the cue card’s own follow-up', async () => {
  const r = await run(
    {
      ...base,
      mode: 'mock',
      stage: 'p2',
      cue: 'cue-country',
      text: 'I am wanting to study in Italy because it is beautiful.',
    },
    () => chat({ ...reply, correction: { ...reply.correction, said: 'I am wanting' } }),
  )
  assert.equal(r.body.correction, null)
  assert.deepEqual(r.body.words, [])
  const sys = sentTo().messages[0].content
  assert.match(sys, /Never correct or teach/)
  assert.match(sys, /Would your family be happy for you to study so far away\?/)
})

await check('a recording is transcribed with the last question as a hint, in English', async () => {
  const audio = Buffer.alloc(4000, 1).toString('base64')
  const r = await run({ ...base, audio, type: 'audio/webm;codecs=opus' }, (u) =>
    u.endsWith('/audio/transcriptions')
      ? J({ text: 'I am usually play cricket with my friends.', duration: 4.2 })
      : chat(reply),
  )
  assert.equal(r.status, 200)
  assert.equal(r.body.heard, 'I am usually play cricket with my friends.')
  assert.equal(r.body.seconds, 4)
  const form = calls[0][1].body
  assert.equal(form.get('language'), 'en')
  assert.match(form.get('prompt'), /free time/)
  assert.equal(form.get('model'), 'whisper-large-v3-turbo')
})

await check('asking in Urdu: Whisper finds the language itself', async () => {
  const audio = Buffer.alloc(4000, 1).toString('base64')
  await run({ ...base, mode: 'ask', language: 'ur', audio, type: 'audio/mp4' }, (u) =>
    u.endsWith('/audio/transcriptions') ? J({ text: 'present perfect kya hai?', duration: 3 }) : chat(reply),
  )
  assert.equal(calls[0][1].body.get('language'), null)
})

await check('an empty or noise-only recording asks to try again, without a reply request', async () => {
  let r = await run({ ...base, audio: Buffer.alloc(200).toString('base64'), type: 'audio/webm' }, () =>
    chat(reply),
  )
  assert.equal(r.status, 422)
  assert.equal(calls.length, 0)
  r = await run({ ...base, audio: Buffer.alloc(4000, 1).toString('base64'), type: 'audio/webm' }, (u) =>
    u.endsWith('/audio/transcriptions') ? J({ text: ' Thank you.', duration: 1.1 }) : chat(reply),
  )
  assert.equal(r.status, 422)
  assert.equal(r.body.unclear, true)
  assert.equal(calls.length, 1, 'no reply asked for noise')
  r = await run({ ...base, audio: Buffer.alloc(4000, 1).toString('base64'), type: 'video/x-evil' }, () =>
    chat(reply),
  )
  assert.equal(r.status, 400)
})

await check('a broken answer is retried once; two broken answers give a clear error', async () => {
  let r = await run({ ...base, text: 'hello' }, (u, o, i) => (i === 1 ? chat('not json') : chat(reply)))
  assert.equal(r.status, 200)
  r = await run({ ...base, text: 'hello' }, () => chat('{"say": ""}'))
  assert.equal(r.status, 502)
})

await check('when every model is busy for the day, the student is told plainly', async () => {
  const r = await run({ ...base, text: 'hello' }, () => J({}, 429, { 'retry-after': '40000' }))
  assert.equal(r.status, 429)
  assert.match(r.body.error, /free limit for today/)
})

await check('unknown settings fall back to safe ones', async () => {
  await run(
    { ...base, mode: 'evil', level: 'x', language: 'fr', correction: 'y', band: 99, text: 'hi' },
    () => chat(reply),
  )
  const sys = sentTo().messages[0].content
  assert.match(sys, /intermediate \(B1\)/)
  assert.match(sys, /band 8 or more/)
  assert.match(sys, /Write "explain" as an empty string/)
})

const turns = [...Array(6)].map((_, i) => ({
  q: `Question ${i}?`,
  a: 'I think studying abroad is a good idea because you can learn a new language and meet people from many countries, and later you can get a better job.',
}))
const report = {
  fluency: { band: 6.5, comment: 'You kept going.' },
  lexical: { band: '6', comment: 'Good topic words.' },
  grammar: { band: 5.5, comment: 'Check past tense.' },
  strongest: 'Vocabulary',
  improve: 'Past tense',
  next: 'Talking about past experiences',
  urdu: 'Guzray waqt ke liye simple past.',
  tips: ['a', 'b', 'c', 'd'],
}

await check('the report gives practice estimates only with enough speech, never pronunciation', async () => {
  let r = await run({ job: 'review', mode: 'talk', language: 'roman', turns }, () => chat(report))
  assert.equal(r.status, 200)
  assert.equal(r.body.estimated, true)
  assert.deepEqual(
    r.body.marks.map((m) => m.band),
    [6.5, 6, 5.5],
  )
  assert.match(r.body.pronunciation, /Not assessed/)
  assert.equal(r.body.urdu, 'Guzray waqt ke liye simple past.')
  assert.equal(r.body.tips.length, 3)
  assert.equal(sentTo().model, 'openai/gpt-oss-120b')
  // Too little speech: no band, even if the model sends one
  r = await run({ job: 'review', mode: 'talk', language: 'en', turns: turns.slice(0, 3) }, () => chat(report))
  assert.equal(r.body.estimated, false)
  assert.deepEqual(
    r.body.marks.map((m) => m.band),
    [null, null, null],
  )
  assert.equal(r.body.urdu, '')
  assert.match(sentTo().messages[0].content, /set every "band" to null/)
  r = await run({ job: 'review', mode: 'talk', turns: turns.slice(0, 1) }, () => chat(report))
  assert.equal(r.status, 400)
})

await check('GROQ_COACH_MODELS changes the coach’s models only', async () => {
  await run({ ...base, text: 'hi' }, () => chat(reply), { ...env, GROQ_COACH_MODELS: 'my/model' })
  assert.equal(sentTo().model, 'my/model')
})

await check('a Part 2 cue card can be marked by the old speaking marker', async () => {
  const r = await run(
    {
      job: 'speaking',
      id: 'cue-country',
      target: 6.5,
      type: 'audio/webm',
      audio: Buffer.alloc(4000, 1).toString('base64'),
    },
    (u) =>
      u.endsWith('/audio/transcriptions')
        ? J({
            text: 'I would like to study in Italy because the universities are very good and the fees are low and I want to learn about design and maybe work there later on in my life.',
            duration: 60,
          })
        : chat({
            fluency: { band: 6, comment: 'ok' },
            vocabulary: { band: 6, comment: 'ok' },
            grammar: { band: 5, comment: 'ok' },
            good: 'ok',
            fixes: [],
            next: [],
            example: 'x',
          }),
  )
  assert.equal(r.status, 200)
  assert.match(sentTo(1).messages[1].content, /Describe a country where you would like to study/)
  assert.match(sentTo(1).messages[1].content, /band 6.5/)
})

await check('speech allowance used up: typing is offered, the chat models are not asked', async () => {
  const voice = {
    job: 'talk',
    mode: 'talk',
    type: 'audio/webm',
    audio: Buffer.alloc(4000, 1).toString('base64'),
  }
  const limited = (wait) => (u) =>
    u.endsWith('/audio/transcriptions')
      ? J({ error: { message: 'rate limit' } }, 429, { 'retry-after': String(wait) })
      : chat(reply)
  const r = await run(voice, limited(3600))
  assert.equal(r.status, 429)
  assert.equal(r.body.voiceLimit, true)
  assert.match(r.body.error, /keep practising by typing/)
  assert.ok(
    calls.every(([u]) => u.endsWith('/audio/transcriptions')),
    'a chat model was asked',
  )
  const soon = await run(voice, limited(20))
  assert.equal(soon.status, 429)
  assert.equal(soon.body.voiceLimit, undefined)
  assert.match(soon.body.error, /Wait a minute, or type/)
  const typed = await run({ job: 'talk', mode: 'talk', text: 'I like cricket.' }, limited(3600))
  assert.equal(typed.status, 200, 'typing still works when the voice allowance is used up')
})

await check('the server log never holds what the student or the model said', async () => {
  const logged = []
  console.error = (...a) => logged.push(a.join(' '))
  await handleTutor({ job: 'talk', mode: 'talk', text: 'My secret name is Zara Khan' }, env, async () =>
    J(
      {
        error: {
          message: 'Failed to generate JSON.',
          type: 'invalid_request_error',
          code: 'json_validate_failed',
          failed_generation: 'Nice to meet you Zara Khan',
        },
      },
      400,
    ),
  )
  assert.ok(logged.length > 0, 'nothing logged')
  assert.ok(
    logged.every((l) => !/Zara|Khan/.test(l)),
    logged.join(' | '),
  )
  assert.match(logged[0], /json_validate_failed/)
})

console.log(`\nALL ${n} COACH CHECKS PASSED`)
