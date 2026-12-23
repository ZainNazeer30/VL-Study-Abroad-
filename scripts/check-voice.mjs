// Browser checks for the AI speaking coach on /ielts-practice (December 2026).
// Nothing real is used: the microphone is a test tone the script turns on and off (so the real
// MediaRecorder and level meter run), the coach's voice is a fake that records what it was asked to say,
// and /api/tutor is answered by this script. Build first, then `npx vite preview --port 4173` in another
// window and `npm run check-voice`. BASE changes the address, PW_CHROME the browser.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const BASE = process.env.BASE || 'http://localhost:4173'
const b = await chromium.launch({
  ...(process.env.PW_CHROME && { executablePath: process.env.PW_CHROME }),
  args: ['--autoplay-policy=no-user-gesture-required'],
})
const results = []
const errors = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Runs in the page before any of its own code.
function fakeVoice(cfg) {
  const v = {
    gum: 0,
    live: false,
    stops: 0,
    spoken: [],
    cancels: 0,
    recordedWhileSpeaking: 0,
    spokeWhileRecording: 0,
    recording: false,
  }
  window.__v = v
  v.say = (on) => {
    if (v.gain) v.gain.gain.value = on ? 0.5 : 0
  }
  if (cfg.mic === 'unsupported') {
    Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true })
    window.MediaRecorder = undefined
  } else {
    navigator.mediaDevices.getUserMedia = async () => {
      v.gum++
      if (cfg.mic === 'denied') throw new DOMException('Permission denied', 'NotAllowedError')
      const ac = new AudioContext()
      await ac.resume()
      const osc = ac.createOscillator()
      osc.frequency.value = 220
      const gain = ac.createGain()
      gain.gain.value = 0
      const dest = ac.createMediaStreamDestination()
      osc.connect(gain).connect(dest)
      osc.start()
      v.gain = gain
      v.live = true
      for (const t of dest.stream.getTracks()) {
        const stop = t.stop.bind(t)
        t.stop = () => {
          v.stops++
          v.live = false
          stop()
        }
      }
      return dest.stream
    }
    const start = MediaRecorder.prototype.start
    MediaRecorder.prototype.start = function (...a) {
      if (window.speechSynthesis.speaking) v.recordedWhileSpeaking++
      v.rec = this
      return start.apply(this, a)
    }
    // True only while a recorder is capturing (stop() ends that at once).
    Object.defineProperty(v, 'recording', { get: () => v.rec?.state === 'recording', enumerable: true })
  }
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    timer: 0,
    getVoices: () => [
      { name: 'Online US', lang: 'en-US', localService: false },
      { name: 'Device UK', lang: 'en-GB', localService: true },
      { name: 'Urdu', lang: 'ur-PK', localService: true },
    ],
    speak(u) {
      if (v.recording) v.spokeWhileRecording++
      v.spoken.push(u.text)
      v.lastVoice = u.voice?.name
      v.lastRate = u.rate
      this.speaking = true
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.speaking = false
        u.onend?.({})
      }, cfg.speakMs ?? 120)
    },
    cancel() {
      v.cancels++
      clearTimeout(this.timer)
      this.speaking = false
    },
    pause() {},
    resume() {},
    addEventListener() {},
    removeEventListener() {},
  }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  window.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text
    }
  }
  if (cfg.used) {
    localStorage.setItem('vl-ielts-used', JSON.stringify({ day: new Date().toDateString(), coach: cfg.used }))
  }
  if (cfg.settings) localStorage.setItem('vl-coach-settings', JSON.stringify(cfg.settings))
  if (cfg.band) localStorage.setItem('vl-ielts-band', String(cfg.band))
  localStorage.setItem('vl-cookie-choice', cfg.consent || 'declined')
}

/** A fake AI coach. `answer(body, n)` may change the reply; `delay` slows it down. */
function fakeServer(ctx, { delay = 60, answer } = {}) {
  const calls = []
  let inflight = 0
  let most = 0
  ctx.route('**/api/tutor', async (route) => {
    const body = route.request().postDataJSON()
    calls.push(body)
    inflight++
    most = Math.max(most, inflight)
    await sleep(delay)
    inflight--
    const n = calls.filter((c) => c.job === body.job).length
    let reply
    if (body.job === 'talk') {
      reply = {
        ok: true,
        heard: body.text || `I live in Lahore and I like cricket, answer ${n}`,
        seconds: 4,
        say: `Good answer number ${n}. What do you enjoy about it ${n}?`,
        correction:
          n === 1 && body.mode !== 'mock'
            ? {
                said: 'I live in Lahore',
                better: 'I have lived in Lahore all my life',
                why: 'The present perfect shows something that started in the past and is still true.',
                explain: body.language === 'ur' ? 'یہ بات اب بھی سچ ہے، اس لیے present perfect' : '',
                natural: 'I’m from Lahore, born and raised.',
              }
            : null,
        words: n === 1 && body.mode !== 'mock' ? [{ word: 'vibrant', meaning: 'full of life' }] : [],
        note: `Fact ${n}`,
      }
    } else if (body.job === 'review') {
      reply = {
        ok: true,
        estimated: body.turns.length >= 5,
        marks:
          body.turns.length >= 5
            ? [
                { name: 'Fluency and coherence', band: 6, text: 'You kept going.' },
                { name: 'Vocabulary', band: 6, text: 'Some good words.' },
                { name: 'Grammar', band: 5.5, text: 'Watch your tenses.' },
              ]
            : [{ name: 'Fluency and coherence', band: null, text: 'You kept going.' }],
        pronunciation: 'Not assessed: the coach reads a transcript, so it cannot hear pronunciation.',
        strongest: 'Fluency',
        improve: 'Past tenses',
        next: 'Talk about your last holiday',
        urdu: '',
        tips: ['Use the past tense for finished events.'],
      }
    } else if (body.job === 'speaking') {
      reply = {
        ok: true,
        band: 6,
        marks: [
          { name: 'Fluency and coherence', band: 6, text: 'Fine.' },
          { name: 'Vocabulary', band: 6, text: 'Fine.' },
          { name: 'Grammar', band: 6, text: 'Fine.' },
        ],
        good: 'Clear ideas.',
        fixes: [],
        next: ['Add an example.'],
        said: 'I would like to visit Italy because...',
        words: 140,
        seconds: 75,
      }
    }
    const custom = answer?.(body, n)
    if (custom === 'abort') return route.abort()
    if (custom) return route.fulfill({ status: custom.status || 200, json: custom.json })
    return route.fulfill({ json: reply })
  })
  return { calls, most: () => most }
}

async function open(width, cfg = {}, path = '/ielts-practice#talk') {
  const ctx = await b.newContext({
    viewport: { width, height: width > 700 ? 900 : 800 },
    reducedMotion: cfg.reduced ? 'reduce' : 'no-preference',
  })
  await ctx.route(/unsplash|googletagmanager|google-analytics|vercel/, (r) => r.abort())
  await ctx.addInitScript(fakeVoice, cfg)
  const server = fakeServer(ctx, cfg)
  const p = await ctx.newPage()
  const chunks = []
  p.on('request', (r) => chunks.push(r.url()))
  p.on('pageerror', (e) => errors.push(`${width} ${e.message}`))
  p.on(
    'console',
    (m) =>
      m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text()) && errors.push(m.text()),
  )
  await p.goto(BASE + path, { waitUntil: 'networkidle' })
  return { ctx, p, server, chunks, v: (k) => p.evaluate((key) => window.__v[key], k) }
}
async function test(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return
  try {
    await fn()
    results.push(`ok   ${name}`)
  } catch (e) {
    results.push(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 4).join('\n     ')}`)
  }
}
const status = (p) => p.locator('#practice-panel .coach-status').first().innerText()
const waitStatus = (p, re, timeout = 4000) =>
  p.waitForFunction(
    (src) => new RegExp(src).test(document.querySelector('#practice-panel .coach-status')?.innerText || ''),
    re.source,
    { timeout },
  )
const mic = (p) => p.locator('#practice-panel .coach-mic')
/** One spoken answer: tap, "speak" for a moment, tap again. */
async function speakTurn(p, ms = 700) {
  await waitStatus(p, /Tap to start speaking/)
  await mic(p).click()
  await waitStatus(p, /listening/)
  await p.evaluate(() => window.__v.say(true))
  await sleep(ms)
  await p.evaluate(() => window.__v.say(false))
  await mic(p).click()
}
const start = (p) => p.locator('#practice-panel').getByRole('button', { name: 'Start conversation' }).click()

// ---------- The microphone and the first turn ----------
await test('voice: no microphone before Start; asked once on Start; greeting spoken; one turn round trip', async () => {
  const { ctx, p, server, v } = await open(1280)
  assert.equal(await v('gum'), 0, 'microphone asked for before any tap')
  assert.equal((await v('spoken')).length, 0, 'nothing spoken before any tap')
  await start(p)
  await waitStatus(p, /Tap to start speaking/)
  assert.equal(await v('gum'), 1)
  assert.match((await v('spoken')).join(' '), /Hello! I'm your VL English Coach, an AI/)
  assert.equal(await v('lastVoice'), 'Device UK', 'a voice on the device is preferred')
  await speakTurn(p)
  await waitStatus(p, /Tap to start speaking/)
  const call = server.calls.find((c) => c.job === 'talk')
  assert.ok(call.audio?.length > 500, 'the recording was sent')
  assert.match(call.type, /audio\/webm/)
  assert.equal(call.mode, 'talk')
  const log = await p.locator('.coach-log').innerText()
  assert.match(log, /You\s+I live in Lahore/)
  assert.match(log, /AI coach\s+Good answer number 1/)
  assert.match(log, /You said\s+I live in Lahore[\s\S]*Better\s+I have lived in Lahore/)
  assert.match(log, /More natural/)
  assert.match(log, /Try saying the better sentence out loud/)
  assert.ok(
    (await v('spoken')).some((s) => /Good answer number 1/.test(s)),
    'the reply was read aloud',
  )
  assert.equal(await v('recordedWhileSpeaking'), 0)
  assert.equal(await v('spokeWhileRecording'), 0)
  assert.match(await p.locator('#practice-panel').innerText(), /39 of 40 coach turns left today/)
  await ctx.close()
})

await test('voice: the status texts and recording sign follow the conversation', async () => {
  const { ctx, p } = await open(1280, { delay: 900, speakMs: 700 })
  await start(p)
  await waitStatus(p, /AI is speaking/)
  await waitStatus(p, /Tap to start speaking/)
  await mic(p).click()
  await waitStatus(p, /I’m listening…/)
  assert.match(await status(p), /Recording 0:0\d/)
  await p.evaluate(() => window.__v.say(true))
  await sleep(500)
  await mic(p).click()
  await waitStatus(p, /Let me think…/)
  assert.equal(await mic(p).isDisabled(), true, 'no second answer while the coach thinks')
  await waitStatus(p, /AI is speaking/)
  await p.locator('#practice-panel').getByRole('button', { name: 'Pause' }).click()
  await waitStatus(p, /Conversation paused/)
  await ctx.close()
})

await test('voice: once the microphone is allowed, the status says the coach is still speaking', async () => {
  const { ctx, p } = await open(1280, { speakMs: 900 })
  await start(p)
  await sleep(500)
  assert.match(await status(p), /AI is speaking/)
  await ctx.close()
  const mock = await open(1280, { speakMs: 3000 }, '/ielts-practice#mock')
  await mock.p.getByRole('button', { name: 'Start the mock test' }).click()
  await sleep(500)
  assert.match(await mock.p.locator('#practice-panel .coach-status').innerText(), /AI is speaking/)
  await mock.ctx.close()
})

await test('voice: permission refused → clear message and the keyboard, typed answer works', async () => {
  const { ctx, p, server } = await open(390, { mic: 'denied' })
  await start(p)
  const panel = p.locator('#practice-panel')
  await assert.doesNotReject(panel.getByText(/The microphone is blocked/).waitFor())
  const box = panel.getByLabel('Your answer')
  await box.fill('My name is Sara')
  await box.press('Enter')
  await panel.getByText('Good answer number 1').waitFor()
  assert.equal(server.calls.at(-1).text, 'My name is Sara')
  assert.equal(server.calls.at(-1).audio, undefined)
  await ctx.close()
})

await test('voice: a browser without recording types from the start', async () => {
  const { ctx, p, v } = await open(1280, { mic: 'unsupported' })
  const panel = p.locator('#practice-panel')
  assert.match(await panel.innerText(), /This browser cannot record, so you will type your answers/)
  await start(p)
  await panel.getByLabel('Your answer').waitFor()
  assert.equal(await panel.locator('.coach-mic').count(), 0)
  assert.equal(await v('gum'), 0)
  await ctx.close()
})

await test('voice: an empty recording is not sent; a noisy one asks to repeat without a retry button', async () => {
  const { ctx, p, server } = await open(1280, {
    answer: (body) =>
      body.audio
        ? {
            status: 422,
            json: { ok: false, unclear: true, error: 'Sorry, I didn’t catch that. Could you say it again?' },
          }
        : null,
  })
  await start(p)
  await waitStatus(p, /Tap to start speaking/)
  await mic(p).click()
  await waitStatus(p, /listening/)
  await sleep(900) // silence
  await mic(p).click()
  const panel = p.locator('#practice-panel')
  await panel.getByText(/I didn’t hear anything/).waitFor()
  assert.equal(server.calls.filter((c) => c.job === 'talk').length, 0, 'silence was sent')
  await speakTurn(p)
  await panel.getByText(/didn’t catch that/).waitFor()
  assert.equal(await panel.getByRole('button', { name: 'Try again' }).count(), 0)
  await ctx.close()
})

await test('voice: a student who starts talking at once is still heard', async () => {
  const { ctx, p, server } = await open(1280)
  await start(p)
  await waitStatus(p, /Tap to start speaking/)
  await p.evaluate(() => window.__v.say(true))
  await mic(p).click()
  await sleep(900)
  await p.evaluate(() => window.__v.say(false))
  await mic(p).click()
  await p.locator('.coach-log').getByText('Good answer number 1').waitFor()
  assert.equal(server.calls.filter((c) => c.job === 'talk').length, 1)
  await ctx.close()
})

await test('voice: interrupting the coach stops its voice and records; no overlap', async () => {
  const { ctx, p, v } = await open(1280, { speakMs: 4000 })
  await start(p)
  await waitStatus(p, /AI is speaking/)
  await p.getByRole('button', { name: 'Interrupt and speak' }).click()
  await waitStatus(p, /listening/)
  assert.ok((await v('cancels')) > 0)
  assert.equal(await p.evaluate(() => window.speechSynthesis.speaking), false)
  assert.equal(await v('recordedWhileSpeaking'), 0)
  await p.evaluate(() => window.__v.say(true))
  await sleep(500)
  await p.evaluate(() => window.__v.say(false))
  await mic(p).click()
  await waitStatus(p, /AI is speaking/)
  assert.equal(await v('spokeWhileRecording'), 0)
  await ctx.close()
})

await test('voice: slow answer shows "Let me think…", one request at a time, then times out with Try again', async () => {
  let fail = true
  const { ctx, p, server } = await open(1280, {
    delay: 1500,
    answer: (body) => (body.job === 'talk' && fail ? 'abort' : null),
  })
  await start(p)
  await speakTurn(p)
  await waitStatus(p, /Let me think…/)
  await mic(p)
    .click({ force: true })
    .catch(() => {})
  const panel = p.locator('#practice-panel')
  await panel.getByText(/took too long|did not answer/).waitFor({ timeout: 6000 })
  assert.equal(server.most(), 1, 'two requests at once')
  fail = false
  await panel.getByRole('button', { name: 'Try again' }).click()
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor({ timeout: 6000 })
  const talks = server.calls.filter((c) => c.job === 'talk')
  assert.equal(talks.length, 2)
  assert.equal(talks[0].audio, talks[1].audio, 'the same recording was sent again')
  assert.match(await panel.innerText(), /39 of 40/, 'a failed turn was counted')
  await ctx.close()
})

await test('voice: daily limit, in the browser and from the server', async () => {
  const { ctx, p } = await open(1280, { used: 40 })
  const panel = p.locator('#practice-panel')
  assert.equal(await panel.getByRole('button', { name: 'Start conversation' }).isDisabled(), true)
  assert.match(await panel.innerText(), /You have used today’s 40 coach turns/)
  await ctx.close()
  const two = await open(1280, {
    answer: () => ({
      status: 429,
      json: {
        ok: false,
        error: 'The AI teacher has reached its free limit for today. Please come back tomorrow.',
      },
    }),
  })
  await start(two.p)
  await speakTurn(two.p)
  await two.p
    .locator('#practice-panel')
    .getByText(/free limit for today/)
    .waitFor()
  assert.equal(await two.p.getByRole('button', { name: 'Try again' }).count(), 0)
  await two.ctx.close()
})

await test('voice: when the free speech allowance runs out, the coach carries on by typing', async () => {
  const { ctx, p, server, v } = await open(1280, {
    answer: (body) =>
      body.audio
        ? {
            status: 429,
            json: {
              ok: false,
              voiceLimit: true,
              error:
                'Voice practice has reached its free limit for today. You can keep practising by typing your answers.',
            },
          }
        : null,
  })
  await start(p)
  await speakTurn(p)
  const panel = p.locator('#practice-panel')
  await panel.getByText(/keep practising by typing/).waitFor()
  assert.equal(await v('live'), false, 'the microphone stayed on')
  assert.equal(await panel.getByRole('button', { name: 'Try again' }).count(), 0)
  await panel.getByLabel('Your answer').fill('I like cricket')
  await panel.getByRole('button', { name: 'Send' }).click()
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor()
  assert.equal(server.calls.at(-1).text, 'I like cricket')
  await ctx.close()
})

await test('voice: a multi-turn conversation remembers what was said and asked', async () => {
  const { ctx, p, server } = await open(1280)
  await start(p)
  for (let i = 0; i < 3; i++) {
    await speakTurn(p, 500)
    await p
      .locator('.coach-log')
      .getByText(`Good answer number ${i + 1}`)
      .waitFor()
  }
  const [, two, three] = server.calls.filter((c) => c.job === 'talk')
  assert.deepEqual(two.notes, ['Fact 1'])
  assert.deepEqual(three.notes, ['Fact 1', 'Fact 2'])
  assert.ok(three.asked.some((q) => /What should I call you\?/.test(q)))
  assert.ok(three.asked.some((q) => /enjoy about it 2\?/.test(q)))
  assert.equal(three.history.length, 5)
  assert.deepEqual(
    three.history.map((h) => h.role),
    ['coach', 'student', 'coach', 'student', 'coach'],
  )
  await ctx.close()
})

await test('voice: hands-free listens after the coach and sends after a pause', async () => {
  const { ctx, p, server } = await open(1280)
  await start(p)
  await waitStatus(p, /Tap to start speaking/)
  await p.getByLabel('Hands-free').check()
  await speakTurn(p, 500)
  await waitStatus(p, /listening/, 5000) // listening again by itself
  await p.evaluate(() => window.__v.say(true))
  await sleep(700)
  await p.evaluate(() => window.__v.say(false))
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor({ timeout: 6000 })
  assert.equal(server.calls.filter((c) => c.job === 'talk').length, 2)
  await ctx.close()
})

await test('voice: switching to the keyboard closes the microphone; typing and back to voice', async () => {
  const { ctx, p, server, v } = await open(1280)
  await start(p)
  await waitStatus(p, /Tap to start speaking/)
  assert.equal(await v('live'), true)
  await p.getByRole('button', { name: 'Switch to keyboard' }).click()
  assert.equal(await v('live'), false, 'the microphone is still on')
  await p.getByLabel('Your answer').fill('I study computer science')
  await p.getByRole('button', { name: 'Send' }).click()
  await p.locator('.coach-log').getByText('Good answer number 1').waitFor()
  assert.equal(server.calls.at(-1).text, 'I study computer science')
  await p.getByRole('button', { name: 'Use microphone' }).click()
  await speakTurn(p)
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor()
  assert.equal(await v('gum'), 2)
  await ctx.close()
})

await test('voice: Urdu explanations, beginner speed, mute, replay, pause and resume', async () => {
  const { ctx, p, server, v } = await open(1280, {
    settings: { level: 'beginner', band: 5.5, language: 'ur', correction: 'detailed' },
  })
  await start(p)
  await speakTurn(p)
  const fix = p.locator('.coach-fix-urdu')
  await fix.waitFor()
  assert.equal(await fix.getAttribute('dir'), 'rtl')
  assert.equal(await fix.getAttribute('lang'), 'ur')
  const call = server.calls.at(-1)
  assert.deepEqual(
    [call.level, call.band, call.language, call.correction],
    ['beginner', 5.5, 'ur', 'detailed'],
  )
  assert.equal(await v('lastRate'), 0.85)
  await waitStatus(p, /Tap to start speaking/)
  const before = (await v('spoken')).length
  await p.getByRole('button', { name: 'Replay' }).click()
  await waitStatus(p, /Tap to start speaking/)
  assert.equal((await v('spoken')).length, before + 2, 'the last reply was read again')
  await p.getByRole('button', { name: 'Mute voice' }).click()
  await speakTurn(p)
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor()
  assert.equal((await v('spoken')).length, before + 2, 'spoken while muted')
  await p.getByRole('button', { name: 'Pause' }).click()
  assert.equal(await v('live'), false)
  await p.getByRole('button', { name: 'Resume' }).click()
  await waitStatus(p, /Tap to start speaking/)
  await ctx.close()
})

await test('voice: end and review, progress saved without the conversation, restart, delete progress', async () => {
  const { ctx, p, server } = await open(1280)
  await start(p)
  for (let i = 0; i < 5; i++) {
    await speakTurn(p, 400)
    await p
      .locator('.coach-log')
      .getByText(`Good answer number ${i + 1}`)
      .waitFor()
  }
  await p.getByRole('button', { name: 'End and review' }).click()
  const report = p.locator('.coach-report')
  await report.waitFor()
  const text = await report.innerText()
  assert.match(text, /Here’s what you improved today/)
  assert.match(text, /Questions answered\s+5/)
  assert.match(text, /Corrections\s+1/)
  assert.match(text, /Words learned\s+1/)
  assert.match(text, /Strongest area\s+Fluency/)
  assert.match(text, /Recommended next lesson\s+Talk about your last holiday/)
  assert.match(text, /AI-generated practice estimate\. Your official IELTS result may differ\./)
  assert.match(text, /Pronunciation\s+Not assessed/)
  assert.ok(await p.evaluate(() => document.activeElement?.id === 'coach-report-title'))
  const review = server.calls.find((c) => c.job === 'review')
  assert.equal(review.turns.length, 5)
  const saved = await p.evaluate(() => localStorage.getItem('vl-coach-progress'))
  assert.ok(saved && !/Lahore|cricket|Good answer/.test(saved), `conversation stored: ${saved}`)
  await p.getByRole('button', { name: 'Start a new conversation' }).click()
  await waitStatus(p, /Tap to start speaking/)
  assert.equal(await p.locator('.coach-msg').count(), 1)
  await p.locator('#activity-progress').click()
  const prog = p.locator('#practice-panel')
  await prog
    .getByText(/Talk with AI/)
    .first()
    .waitFor()
  await prog.getByRole('button', { name: 'Delete my progress' }).click()
  await prog.getByRole('button', { name: /Yes, delete/ }).click()
  assert.equal(await p.evaluate(() => localStorage.getItem('vl-coach-progress')), null)
  await ctx.close()
})

await test('voice: leaving the page or the tab stops the microphone and the voice', async () => {
  const { ctx, p, v } = await open(1280, { speakMs: 3000 })
  await start(p)
  await waitStatus(p, /AI is speaking/)
  assert.equal(await v('live'), true)
  await p.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert.equal(await v('live'), false)
  await waitStatus(p, /Conversation paused/)
  assert.match(await p.locator('#practice-panel').innerText(), /Paused because you left the page/)
  await p.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
  })
  await p.getByRole('button', { name: 'Resume' }).click()
  await mic(p).click()
  await waitStatus(p, /listening/)
  assert.equal(await v('live'), true)
  await p.locator('#activity-reading').click() // another activity: the coach is removed
  await sleep(200)
  assert.equal(await v('live'), false)
  assert.equal(await p.evaluate(() => window.speechSynthesis.speaking), false)
  await p.locator('#activity-talk').click()
  await start(p)
  await waitStatus(p, /AI is speaking|Tap to start/)
  await p.getByRole('link', { name: 'About' }).first().click() // another page
  await p.waitForURL(/\/about/)
  await sleep(200)
  assert.equal(await v('live'), false)
  await ctx.close()
})

// ---------- The other activities ----------
await test('mock test: label, three parts, no corrections, feedback at the end', async () => {
  const { ctx, p, server } = await open(1280, {}, '/ielts-practice#mock')
  const panel = p.locator('#practice-panel')
  assert.match(await panel.innerText(), /Independent practice simulation\. Not an official IELTS test/)
  await panel.getByRole('button', { name: 'Start the mock test' }).click()
  await panel.getByText('Part 1').waitFor()
  const answer = async () => {
    await panel.locator('.coach-mic:not([disabled])').waitFor()
    await panel.locator('.coach-mic').click()
    await panel.getByText(/listening/).waitFor()
    await p.evaluate(() => window.__v.say(true))
    await sleep(400)
    await p.evaluate(() => window.__v.say(false))
    await panel.locator('.coach-mic').click()
  }
  for (let i = 0; i < 3; i++) await answer()
  await panel.getByText(/Preparation: /).waitFor()
  await panel.locator('.cue-card').waitFor()
  await panel.getByRole('button', { name: 'I’m ready to speak' }).click()
  await answer() // Part 2 long turn
  await answer() // the follow-up
  await panel.getByText('Part 3').waitFor()
  await answer()
  await answer()
  await p.locator('.coach-report').waitFor({ timeout: 6000 })
  const stages = server.calls.filter((c) => c.job === 'talk').map((c) => c.stage)
  assert.deepEqual(stages, ['p1', 'p1', 'p1', 'p2', 'p3', 'p3', 'p3'])
  assert.equal(await p.locator('.coach-fix').count(), 0, 'a correction during the test')
  assert.equal(server.calls.find((c) => c.job === 'review').mode, 'mock')
  assert.match(await p.locator('.coach-report').innerText(), /AI-generated practice estimate/)
  await ctx.close()
})

await test('mock test: hearing the question again never records the examiner; leave works', async () => {
  const { ctx, p, v } = await open(1280, { speakMs: 600 }, '/ielts-practice#mock')
  const panel = p.locator('#practice-panel')
  await panel.getByRole('button', { name: 'Start the mock test' }).click()
  await panel.locator('.coach-mic:not([disabled])').waitFor()
  await sleep(700)
  await panel.locator('.coach-mic').click()
  await panel.getByText(/listening/).waitFor()
  await panel.getByRole('button', { name: 'Hear the question again' }).click()
  await sleep(100)
  assert.equal(await v('recording'), false)
  assert.equal(await v('spokeWhileRecording'), 0)
  await panel.getByRole('button', { name: 'Leave the test' }).click()
  await panel.getByRole('button', { name: 'Start the mock test' }).waitFor()
  assert.equal(await v('live'), false)
  await ctx.close()
})

await test('cue card: one minute, notes, two minutes, feedback, then Part 3 on the same theme', async () => {
  const { ctx, p, server } = await open(1280, { speakMs: 2000 }, '/ielts-practice#speaking')
  const panel = p.locator('#practice-panel')
  await panel.getByRole('button', { name: 'Part 1: about you' }).waitFor()
  await panel.getByRole('button', { name: 'Part 2: cue card' }).click()
  await panel.getByRole('button', { name: 'Hear the card' }).click()
  await panel.getByRole('button', { name: 'Start 1 minute to prepare' }).click()
  assert.equal(await p.evaluate(() => window.speechSynthesis.speaking), false, 'card still read aloud')
  await panel.getByText(/Preparation: 0:5\d|Preparation: 1:00/).waitFor()
  await panel.getByLabel(/Your notes/).fill('Italy, food, history')
  await panel.getByRole('button', { name: 'I’m ready to speak' }).click()
  await panel.getByRole('button', { name: /Start speaking/ }).click()
  await p.evaluate(() => window.__v.say(true))
  await sleep(1200)
  await panel.getByRole('button', { name: /Finish/ }).click()
  await panel.getByRole('button', { name: 'Get feedback' }).click()
  await panel.getByText('The examiner might then ask').waitFor()
  const call = server.calls.find((c) => c.job === 'speaking')
  assert.match(call.id, /^cue-/)
  assert.equal(call.target, 6)
  assert.ok(!JSON.stringify(call).includes('Italy, food'), 'notes were sent')
  await panel.getByRole('button', { name: 'Discuss this topic (Part 3)' }).click()
  const topic = await panel.getByLabel('Topic').inputValue()
  assert.notEqual(topic, '')
  assert.match(await panel.innerText(), /Part 3 practice|Start conversation/)
  await ctx.close()
})

await test('teacher and grammar: typing first, starters, own modes sent', async () => {
  const { ctx, p, server } = await open(1280, {}, '/ielts-practice#teacher')
  const panel = p.locator('#practice-panel')
  await panel.getByRole('button', { name: 'Start' }).click()
  await panel.getByLabel('Your answer').waitFor()
  await panel.locator('.chat-starters .pill').first().click()
  await p.locator('.coach-log').getByText('Good answer number 1').waitFor()
  assert.equal(server.calls.at(-1).mode, 'ask')
  await p.locator('#activity-grammar').click()
  await start(p)
  await speakTurn(p)
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor()
  assert.equal(server.calls.at(-1).mode, 'grammar')
  await ctx.close()
})

// ---------- The page itself ----------
await test('dashboard: 10 activities, old links, settings kept, old band carried over', async () => {
  const { ctx, p } = await open(1280, { band: 7 }, '/ielts-practice#words')
  assert.equal(await p.locator('.activities button').count(), 10)
  assert.equal(await p.locator('#activity-vocabulary').getAttribute('aria-pressed'), 'true')
  await p.locator('#practice-panel').getByRole('button', { name: 'Word cards' }).waitFor()
  await p.locator('.coach-settings summary').click()
  assert.equal(await p.getByLabel('Target band').inputValue(), '7')
  await p.getByLabel('Target band').selectOption('8')
  await p.getByLabel('Your English').selectOption('advanced')
  assert.equal(await p.evaluate(() => localStorage.getItem('vl-ielts-band')), '8')
  await p.evaluate(() => localStorage.removeItem('vl-ielts-band'))
  await p.reload({ waitUntil: 'networkidle' })
  assert.match(await p.locator('.coach-settings summary').innerText(), /Advanced, band 8\+/)
  await p.getByRole('button', { name: 'Take an IELTS mock test' }).click()
  assert.equal(new URL(p.url()).hash, '#mock')
  await p.getByRole('button', { name: 'Start talking for free' }).click()
  assert.equal(new URL(p.url()).hash, '#talk')
  await p.locator('#activity-reading').click()
  await p.locator('#practice-panel h3').first().waitFor()
  assert.equal(await p.locator('#practice-panel .practice-title').innerText(), 'Reading')
  await ctx.close()
})

await test('dashboard: reduced motion stops the avatar moving', async () => {
  const { ctx, p } = await open(1280, { reduced: true, speakMs: 2000 })
  await start(p)
  await waitStatus(p, /AI is speaking/)
  const anim = await p.evaluate(
    () => getComputedStyle(document.querySelector('#practice-panel .coach-mouth rect')).animationName,
  )
  assert.equal(anim, 'none')
  await ctx.close()
  const moving = await open(1280, { speakMs: 2000 })
  await start(moving.p)
  await waitStatus(moving.p, /AI is speaking/)
  const anim2 = await moving.p.evaluate(
    () => getComputedStyle(document.querySelector('#practice-panel .coach-mouth rect')).animationName,
  )
  assert.equal(anim2, 'coach-talk')
  await moving.ctx.close()
})

await test('analytics: only the activity is counted, never what was said', async () => {
  const { ctx, p } = await open(1280, { consent: 'accepted' })
  await p.waitForFunction(() => Array.isArray(window.dataLayer))
  await start(p)
  await speakTurn(p)
  await p.locator('.coach-log').getByText('Good answer number 1').waitFor()
  await speakTurn(p)
  await p.locator('.coach-log').getByText('Good answer number 2').waitFor()
  await p.getByRole('button', { name: 'End and review' }).click()
  await p.locator('.coach-report').waitFor()
  const sent = await p.evaluate(() => JSON.stringify(window.dataLayer.map((x) => Array.from(x))))
  assert.match(sent, /"tool":"ai_coach","action":"start_talk"/)
  assert.match(sent, /"action":"end_talk"/)
  assert.doesNotMatch(sent, /Lahore|cricket|Good answer|have lived/)
  await ctx.close()
})

await test('home: no microphone, voice or coach code; promotion links to the coach', async () => {
  const { ctx, p, chunks, v } = await open(1280, {}, '/')
  await p.mouse.wheel(0, 6000)
  await sleep(400)
  assert.equal(await v('gum'), 0)
  assert.equal((await v('spoken')).length, 0)
  assert.ok(!chunks.some((u) => /\/(Coach|MockTest|CueCard|useVoice|Ielts)-/.test(u)), 'coach code loaded')
  const promo = p.locator('.coach-promo')
  assert.match(await promo.innerText(), /Want to improve your English before studying abroad\?/)
  await promo.getByRole('link', { name: 'Start free AI speaking practice' }).click()
  await p.waitForURL(/ielts-practice#talk/)
  assert.equal(await p.locator('#activity-talk').getAttribute('aria-pressed'), 'true')
  await ctx.close()
})

await test('phones: no sideways scroll on the coach at 320–430; textarea big enough for iPhone', async () => {
  const wide = []
  for (const w of [320, 360, 375, 390, 414, 430, 768]) {
    const { ctx, p } = await open(w, { mic: 'denied' })
    await start(p)
    await p.getByLabel('Your answer').waitFor()
    await p
      .getByLabel('Your answer')
      .fill('This is a long answer to check the layout on a small phone screen.')
    await p.getByRole('button', { name: 'Send' }).click()
    await p.locator('.coach-log').getByText('Good answer number 1').waitFor()
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (over > 0) wide.push(`${w} +${over}px`)
    const size = await p.getByLabel('Your answer').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    assert.ok(size >= 16, `textarea text ${size}px zooms on iPhone`)
    for (const id of ['mock', 'speaking', 'progress']) {
      await p.locator(`#activity-${id}`).click()
      await sleep(150)
      const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (o > 0) wide.push(`${w} #${id} +${o}px`)
    }
    await ctx.close()
  }
  assert.deepEqual(wide, [], wide.join(', '))
})

await b.close()
console.log(results.join('\n'))
console.log(
  errors.length ? `\nPAGE ERRORS:\n${[...new Set(errors)].slice(0, 12).join('\n')}` : '\nno page errors',
)
const failed = results.some((r) => r.startsWith('FAIL'))
console.log(failed ? '\nSOME FAILED' : '\nALL VOICE CHECKS PASSED')
process.exitCode = failed ? 1 : 0
