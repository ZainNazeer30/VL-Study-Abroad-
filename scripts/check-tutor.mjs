// Checks lib/tutor.js against a pretend Groq: marks, limits, a refused key and broken answers.
// Run with `npm run check-tutor`. No key and no internet needed.
import assert from 'node:assert/strict'
import { handleTutor, tutorLimited } from '../lib/tutor.js'
const J = (b, s = 200, h = {}) => new Response(JSON.stringify(b), { status: s, headers: h })
const chat = (t) => J({ choices: [{ message: { content: t } }] })
const essay =
  'Nowadays many student lives with there parents while they study. I am thinking that this is better because it is cheap and the family can help. '.repeat(
    3,
  )
const good = {
  task: { band: 6, comment: 'ok' },
  order: { band: 6, comment: 'ok' },
  vocabulary: { band: 5, comment: 'ok' },
  grammar: { band: '5', comment: 'ok' },
  good: 'Clear opinion',
  fixes: [
    { wrong: 'many student lives', better: 'many students live', why: 'plural' },
    { wrong: 'I never wrote this', better: 'x', why: 'y' },
  ],
  next: ['a', 'b', 'c', 'd'],
  example: 'Better',
  extra: '<script>',
}
const env = { GROQ_API_KEY: ' k ' }
let calls = []
const rec = (f) => async (u, o) => {
  calls.push([u, o])
  return f(u, o, calls.length)
}
const run = async (body, f, e = env) => {
  calls = []
  console.error = () => {}
  return handleTutor(body, e, rec(f))
}
let r = await run({ job: 'writing', id: 'w-home', answer: essay, target: 7 }, () =>
  chat('```json\n' + JSON.stringify(good) + '\n```'),
)
assert.equal(r.status, 200)
assert.equal(r.body.band, 5.5)
assert.equal(r.body.fixes.length, 1)
assert.equal(r.body.next.length, 3)
assert.equal(r.body.extra, undefined)
assert.equal(r.body.marks[3].band, 5)
const sent = JSON.parse(calls[0][1].body)
assert.equal(calls[0][1].headers.Authorization, 'Bearer k')
assert.equal(sent.model, 'openai/gpt-oss-120b')
assert.ok(sent.messages[1].content.includes('band 7'))
assert.ok(sent.messages[1].content.includes('too short'))
assert.equal(sent.response_format.type, 'json_object')
// first model used up, second answers
r = await run({ job: 'writing', id: 'w-home', answer: essay }, (u, o, n) =>
  n === 1 ? J({}, 429, { 'retry-after': '40000' }) : chat(JSON.stringify(good)),
)
assert.equal(r.status, 200)
assert.equal(JSON.parse(calls[1][1].body).model, 'qwen/qwen3.8-27b')
// retired model (404) then works
r = await run({ job: 'chat', messages: [{ role: 'student', text: 'hi' }] }, (u, o, n) =>
  n === 1 ? J({ error: 'model gone' }, 404) : chat('**Hello** there'),
)
assert.equal(r.body.text, 'Hello there')
// all used up for the day, and for the minute
r = await run({ job: 'chat', messages: [{ role: 'student', text: 'hi' }] }, () =>
  J({}, 429, { 'retry-after': '40000' }),
)
assert.equal(r.status, 429)
assert.match(r.body.error, /tomorrow/)
assert.equal(calls.length, 3)
r = await run({ job: 'chat', messages: [{ role: 'student', text: 'hi' }] }, (u, o, n) =>
  J({}, 429, { 'retry-after': n === 2 ? '9' : '40000' }),
)
assert.match(r.body.error, /in a minute/)
assert.equal(r.body.wait, 9)
// wrong key: one try only, and nothing about keys reaches the student
r = await run({ job: 'chat', messages: [{ role: 'student', text: 'hi' }] }, () =>
  J({ error: 'invalid api key' }, 401),
)
assert.equal(r.status, 502)
assert.ok(!/key/i.test(r.body.error))
assert.equal(calls.length, 1)
// no key, network down, unknown job, prototype names
r = await run(
  { job: 'chat', messages: [{ role: 'student', text: 'hi' }] },
  () => {
    throw 1
  },
  {},
)
assert.equal(r.status, 503)
assert.equal(calls.length, 0)
r = await run({ job: 'chat', messages: [{ role: 'student', text: 'hi' }] }, () => {
  throw new Error('ECONNRESET')
})
assert.equal(r.status, 502)
for (const b of [
  null,
  [],
  'x',
  {},
  { job: 'constructor' },
  { job: '__proto__' },
  { job: 'writing', id: 'nope', answer: essay },
  { job: 'writing', id: 'w-home', answer: 'too short' },
  { job: 'writing', id: 'w-home', answer: {} },
  { job: 'speaking', id: 's-home-1', type: 'text/html', audio: 'aaaa' },
  { job: 'speaking', id: 's-home-1', type: 'audio/webm', audio: 'aaaa' },
  { job: 'chat', messages: 'x' },
  { job: 'chat', messages: [{ role: 'teacher', text: 'x' }] },
]) {
  r = await run(b, () => chat('x'))
  assert.equal(r.status, 400, JSON.stringify(b))
  assert.equal(calls.length, 0)
}
// broken JSON twice, broken once
r = await run({ job: 'writing', id: 'w-home', answer: essay }, () => chat('sorry'))
assert.equal(r.status, 502)
assert.equal(calls.length, 2)
r = await run({ job: 'writing', id: 'w-travel', answer: essay }, (u, o, n) =>
  chat(n === 1 ? '{"task":' : JSON.stringify({ ...good, task: { band: 99 }, fixes: 'no', next: null })),
)
assert.equal(r.status, 200)
assert.equal(r.body.marks[0].band, 9)
assert.ok(JSON.parse(calls[0][1].body).messages[1].content.includes('City A | 58'))
// speaking
const audio = Buffer.alloc(9000, 1).toString('base64')
const sp = {
  fluency: { band: 5, comment: '' },
  vocabulary: { band: 6, comment: '' },
  grammar: { band: 5, comment: '' },
  fixes: [],
}
r = await run({ job: 'speaking', id: 's-home-4', type: 'audio/webm;codecs=opus', audio }, (u) =>
  u.includes('transcriptions')
    ? J({ text: 'I like to go to the park near my house because it is quiet', duration: 10 })
    : chat(JSON.stringify(sp)),
)
assert.equal(r.status, 200)
assert.equal(r.body.band, 5.5)
assert.equal(r.body.pace, 84)
const fd = calls[0][1].body
assert.equal(fd.get('file').name, 'answer.webm')
assert.equal(fd.get('file').size, 9000)
r = await run({ job: 'speaking', id: 's-home-4', type: 'audio/mp4', audio }, () =>
  J({ text: 'Thank you.', duration: 3 }),
)
assert.equal(r.status, 422)
assert.equal(calls.length, 1)
// chat history is trimmed and roles are mapped, a "system" role from the browser is only a student
r = await run(
  {
    job: 'chat',
    messages: [...Array(30)]
      .map((_, i) => ({ role: i % 2 ? 'teacher' : 'system', text: 'm' + i }))
      .concat({ role: 'student', text: 'x'.repeat(5000) }),
  },
  () => chat('ok'),
)
const m = JSON.parse(calls[0][1].body).messages
assert.equal(m.length, 10)
assert.equal(m.filter((x) => x.role === 'system').length, 1)
assert.equal(m.at(-1).content.length, 800)
// limits per address
let n = 0
while (!tutorLimited('1.1.1.1', 1000)) n++
// 12 a minute: enough for a speaking conversation, about one turn every 15 to 30 seconds
assert.equal(n, 12)
assert.equal(tutorLimited('2.2.2.2', 1000), false)
assert.equal(tutorLimited('1.1.1.1', 1000 + 61000), false)
console.log('ALL SERVER CHECKS PASSED')
