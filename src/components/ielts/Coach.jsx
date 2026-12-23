// The AI speaking coach: a two-way voice conversation (or typed, if the student prefers).
// Flow: Start → the microphone is asked for → the coach greets the student out loud → the student taps
// the microphone and speaks → the recording goes to the server once (lib/coach.js), which turns it
// into text and writes a short reply, a correction and the next question → the coach reads it aloud →
// and so on, until the student ends it and gets a short report.
// One request at a time; nothing plays over anything else; the microphone is closed when the session
// pauses or ends and when the student leaves the page.
import { useCallback, useEffect, useRef, useState } from 'react'
import { ASK_STARTERS, COACH_PER_DAY, LEVELS, MODES, STATUS } from '../../data/coach'
import { useAllowance } from '../../hooks/useAllowance'
import { toBase64 } from '../../hooks/useRecorder'
import { MIC_ERRORS, useMic, useSpeaker, voiceSupport } from '../../hooks/useVoice'
import { saveSession } from '../../lib/progress'
import { track } from '../../lib/track'
import { askTutor } from '../../lib/tutor'
import CoachAvatar from './CoachAvatar'

const questionsIn = (t) => (t.match(/[^.!?]*\?/g) || []).map((q) => q.trim()).filter(Boolean)
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`

/** The moving bars under the coach while the microphone hears the student. */
export function Waveform({ level, on }) {
  const bars = [0.5, 0.8, 1, 0.8, 0.5]
  return (
    <div className={`coach-wave${on ? ' is-on' : ''}`} aria-hidden="true">
      {bars.map((b, i) => (
        <span key={i} style={{ transform: `scaleY(${on ? 0.25 + Math.min(1, level * 1.8) * b : 0.2})` }} />
      ))}
    </div>
  )
}

function Correction({ c, language }) {
  return (
    <div className="coach-fix">
      <p>
        <span className="coach-fix-label">You said</span> <s>{c.said}</s>
      </p>
      <p>
        <span className="coach-fix-label">Better</span> <b>{c.better}</b>
      </p>
      {c.why && <p className="coach-fix-why">{c.why}</p>}
      {c.explain && language !== 'en' && (
        <p
          className="coach-fix-urdu"
          lang={language === 'ur' ? 'ur' : 'en'}
          dir={language === 'ur' ? 'rtl' : 'ltr'}
        >
          {c.explain}
        </p>
      )}
      {c.natural && (
        <p>
          <span className="coach-fix-label">More natural</span> {c.natural}
        </p>
      )}
      <p className="coach-fix-try">Try saying the better sentence out loud.</p>
    </div>
  )
}

/** The session report. `marks` come from the server only when there was enough speech. */
export function Report({ report, stats, onAgain }) {
  return (
    <section className="coach-report" aria-labelledby="coach-report-title">
      <h3 id="coach-report-title" tabIndex={-1}>
        {STATUS.completed}
      </h3>
      <dl className="coach-report-grid">
        <div>
          <dt>Speaking time</dt>
          <dd>{clock(stats.seconds)}</dd>
        </div>
        <div>
          <dt>Questions answered</dt>
          <dd>{stats.answers}</dd>
        </div>
        <div>
          <dt>Words learned</dt>
          <dd>{stats.words.length}</dd>
        </div>
        <div>
          <dt>Corrections</dt>
          <dd>{stats.corrections.length}</dd>
        </div>
        {report?.strongest && (
          <div>
            <dt>Strongest area</dt>
            <dd>{report.strongest}</dd>
          </div>
        )}
        {report?.improve && (
          <div>
            <dt>To improve</dt>
            <dd>{report.improve}</dd>
          </div>
        )}
        {report?.next && (
          <div className="is-wide">
            <dt>Recommended next lesson</dt>
            <dd>{report.next}</dd>
          </div>
        )}
      </dl>
      {report?.urdu && (
        <p className="coach-fix-urdu" dir="auto">
          {report.urdu}
        </p>
      )}
      {report?.marks?.length > 0 && (
        <div className="coach-marks">
          <h4>{report.estimated ? 'Practice estimate' : 'Feedback'}</h4>
          <ul>
            {report.marks.map((m) => (
              <li key={m.name}>
                <b>
                  {m.name}
                  {m.band ? `: about ${m.band}` : ''}
                </b>
                {m.text && <span>{m.text}</span>}
              </li>
            ))}
            <li>
              <b>Pronunciation</b>
              <span>{report.pronunciation}</span>
            </li>
          </ul>
          <p className="small-note">
            {report.estimated
              ? 'AI-generated practice estimate. Your official IELTS result may differ.'
              : 'Speak a little more next time to get a practice estimate. Only an IELTS examiner can give a real score.'}
          </p>
        </div>
      )}
      {report?.tips?.length > 0 && (
        <ul className="dots">
          {report.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      {stats.words.length > 0 && (
        <div className="coach-words">
          <h4>Words from today</h4>
          <ul>
            {stats.words.map((w) => (
              <li key={w.word}>
                <b>{w.word}</b> {w.meaning}
              </li>
            ))}
          </ul>
        </div>
      )}
      {report?.error && <p className="small-note">{report.error}</p>}
      <div className="coach-controls">
        <button type="button" className="btn-dark" onClick={onAgain}>
          Start a new conversation
        </button>
      </div>
    </section>
  )
}

function opening(mode, topic) {
  if (mode === 'part1')
    return `Hello, I'm your AI IELTS coach. This is Speaking Part 1 practice. ${topic?.first || 'Tell me about yourself.'}`
  if (mode === 'part3')
    return `This is Speaking Part 3 practice, about ${(topic?.topic || 'society').toLowerCase()}. Give your opinion, a reason and an example. ${topic?.first || ''}`.trim()
  return MODES[mode]?.hello || MODES.talk.hello
}

export default function Coach({ mode = 'talk', settings, topic, onFinish }) {
  // What this browser can do, checked after the page has loaded (the prerendered page knows nothing).
  const [support, setSupport] = useState({ mic: true, speech: true, level: true })
  const level = LEVELS.find((l) => l.id === settings.level) || LEVELS[2]
  const { left, spend } = useAllowance('coach', COACH_PER_DAY)

  const [session, setSession] = useState('start') // start, live, paused, done
  const [phase, setPhase] = useState('ready') // ready, asking, listening, processing, speaking
  const [typing, setTyping] = useState(Boolean(MODES[mode]?.keyboard))
  useEffect(() => {
    const found = voiceSupport()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupport(found)
    if (!found.mic) setTyping(true)
  }, [])
  const [handsFree, setHandsFree] = useState(false)
  const [muted, setMuted] = useState(false)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('')
  const [retry, setRetry] = useState(null)
  const [report, setReport] = useState(null)
  const [stats, setStats] = useState(null)

  const run = useRef(0) // a new number on start, stop and restart: late answers are ignored
  const busy = useRef(false)
  const live = useRef(false)
  const memo = useRef({
    notes: [],
    asked: [],
    started: 0,
    seconds: 0,
    corrections: [],
    words: [],
    answers: [],
  })
  const list = useRef(null)
  const input = useRef(null)
  const reportHead = useRef(null)
  const messagesRef = useRef(messages)
  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const speaker = useSpeaker({ rate: level.rate, muted })
  const turnHandler = useRef(() => {})
  const mic = useMic({
    maxSeconds: mode === 'ask' ? 40 : 60,
    handsFree,
    onTurn: (r) => turnHandler.current(r),
  })

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages, phase])

  // True when the coach finished (or could not speak) and the conversation goes on; false when the
  // student interrupted, paused, muted or restarted, so nothing else should happen.
  const say = useCallback(
    async (text, id) => {
      setPhase('speaking')
      const how = await speaker.speak(text)
      return how !== 'cancelled' && run.current === id && live.current
    },
    [speaker],
  )

  const listen = useCallback(async () => {
    if (!live.current || typing) return
    setNotice('')
    setRetry(null)
    speaker.cancel()
    if (!mic.isOpen()) {
      setPhase('asking')
      const why = await mic.openMic()
      if (why) {
        setNotice(MIC_ERRORS[why] || MIC_ERRORS.NotAllowedError)
        setTyping(true)
        setPhase('ready')
        return
      }
    }
    if (!live.current) return
    if (mic.start()) setPhase('listening')
  }, [mic, speaker, typing])

  // After the coach has spoken: listen again (hands-free) or wait for a tap.
  const afterReply = useCallback(
    (stillHere) => {
      if (!stillHere) return
      if (handsFree && !typing && mic.isOpen()) listen()
      else setPhase('ready')
    },
    [handsFree, typing, mic, listen],
  )

  const send = useCallback(
    async (turn) => {
      if (busy.current || !live.current) return
      if (left <= 0) {
        setNotice(
          `You have used today’s ${COACH_PER_DAY} coach turns. Come back tomorrow, or practise reading, listening and words now.`,
        )
        setPhase('ready')
        return
      }
      busy.current = true
      const id = run.current
      setPhase('processing')
      setNotice('')
      setRetry(null)
      const m = memo.current
      const payload = {
        mode,
        level: settings.level,
        band: settings.band,
        language: settings.language,
        correction: settings.correction,
        topic: topic?.topic || '',
        history: messagesRef.current.slice(-10).map((x) => ({ role: x.role, text: x.text })),
        notes: m.notes.slice(-6),
        asked: m.asked.slice(-12),
      }
      if (turn.blob) {
        payload.type = turn.blob.type
        payload.audio = await toBase64(turn.blob)
      } else payload.text = turn.text
      const res = await askTutor('talk', payload)
      busy.current = false
      if (run.current !== id) return // the student restarted or ended meanwhile
      if (!res.ok) {
        setNotice(res.error || 'The AI coach did not answer. Please try again.')
        const final = res.voiceLimit || /free limit for today|used today/.test(res.error || '')
        if (!res.unclear && !final) setRetry(turn)
        if (turn.text) setDraft(turn.text)
        setPhase('ready')
        if (res.voiceLimit) {
          // No more speech-to-text today: carry on by typing.
          mic.close()
          setTyping(true)
          requestAnimationFrame(() => input.current?.focus())
        }
        return
      }
      spend()
      m.answers.push({ q: m.asked.at(-1) || messagesRef.current.at(-1)?.text || '', a: res.heard })
      m.seconds += turn.seconds || 0
      if (res.correction) m.corrections.push(res.correction.why || res.correction.better)
      for (const w of res.words || []) if (!m.words.some((x) => x.word === w.word)) m.words.push(w)
      if (res.note) m.notes.push(res.note)
      m.asked.push(...questionsIn(res.say))
      setMessages((now) => [
        ...now,
        { role: 'student', text: res.heard },
        { role: 'coach', text: res.say, correction: res.correction, words: res.words },
      ])
      if (!live.current) return
      afterReply(await say(res.say, id))
    },
    [afterReply, left, mic, mode, say, settings, spend, topic],
  )

  useEffect(() => {
    turnHandler.current = (r) => {
      if (r.left) {
        // The student switched app or left: the microphone is already closed.
        if (live.current) {
          live.current = false
          speaker.cancel()
          setSession('paused')
          setPhase('ready')
          setNotice('Paused because you left the page. The microphone is off.')
        }
        return
      }
      if (r.empty) {
        setNotice('I didn’t hear anything. Tap the microphone and try again, a little closer to it.')
        setPhase('ready')
        return
      }
      send(r)
    }
  })

  const start = async () => {
    run.current++
    const id = run.current
    live.current = true
    memo.current = {
      notes: [],
      asked: [],
      started: Date.now(),
      seconds: 0,
      corrections: [],
      words: [],
      answers: [],
    }
    const hello = opening(mode, topic)
    memo.current.asked.push(...questionsIn(hello))
    setMessages([{ role: 'coach', text: hello }])
    setReport(null)
    setStats(null)
    setNotice('')
    setRetry(null)
    setSession('live')
    track('tool_use', { tool: 'ai_coach', action: `start_${mode}` }, { once: `coach:${mode}` })
    // Speak first (straight from the tap, which phones require), and ask for the microphone meanwhile.
    let greeted = false
    const spoken = say(hello, id).then((v) => {
      greeted = true
      return v
    })
    let why = ''
    if (!typing && support.mic) {
      setPhase('asking')
      why = await mic.openMic()
      if (why) {
        setNotice(MIC_ERRORS[why] || MIC_ERRORS.NotAllowedError)
        setTyping(true)
      }
      // Allowed while the coach was still greeting: show that it is speaking again.
      if (!greeted && run.current === id) setPhase('speaking')
    }
    const stillHere = await spoken
    if (run.current !== id) return
    afterReply(stillHere && !why)
    if (why || typing) setPhase('ready')
  }

  const stopAll = () => {
    run.current++
    live.current = false
    busy.current = false
    speaker.cancel()
    mic.close()
  }

  const pause = () => {
    live.current = false
    speaker.cancel()
    mic.close()
    setSession('paused')
    setPhase('ready')
    setNotice('')
  }
  const resume = () => {
    live.current = true
    setSession('live')
    setPhase('ready')
    setNotice('')
  }

  const end = async () => {
    stopAll()
    setSession('done')
    setPhase('ready')
    const m = memo.current
    const s = {
      seconds: m.seconds || (Date.now() - m.started) / 1000,
      answers: m.answers.length,
      corrections: m.corrections,
      words: m.words,
    }
    setStats(s)
    let r = null
    if (m.answers.length >= 2 && left > 0) {
      setReport({ loading: true })
      const res = await askTutor('review', {
        mode,
        level: settings.level,
        band: settings.band,
        language: settings.language,
        turns: m.answers,
      })
      if (res.ok) {
        spend()
        r = res
      } else r = { error: `${res.error || 'The report did not come back.'} Your numbers above still count.` }
    } else if (m.answers.length < 2) {
      r = { error: 'Answer at least two questions next time to get feedback.' }
    } else {
      r = {
        error: `There are no coach turns left today for the written feedback. Your numbers above still count.`,
      }
    }
    setReport(r)
    saveSession({
      mode,
      seconds: s.seconds,
      turns: s.answers,
      corrections: m.corrections,
      words: m.words,
      next: r?.next || '',
    })
    track(
      'tool_use',
      { tool: 'ai_coach', action: `end_${mode}` },
      { once: `coach-end:${mode}:${run.current}` },
    )
    onFinish?.()
    requestAnimationFrame(() => reportHead.current?.querySelector('h3')?.focus())
  }

  const restart = () => {
    stopAll()
    setSession('start')
    setMessages([])
    setReport(null)
    setStats(null)
    setTimeout(start, 0)
  }

  const replay = async () => {
    const last = [...messages].reverse().find((x) => x.role === 'coach')
    if (!last || phase === 'processing') return
    mic.finish(false)
    const id = run.current
    afterReply(await say(last.text, id))
  }

  const toKeyboard = () => {
    mic.close()
    speaker.cancel()
    setTyping(true)
    setPhase('ready')
    requestAnimationFrame(() => input.current?.focus())
  }

  const submitText = (e) => {
    e?.preventDefault()
    const t = draft.trim()
    if (!t || phase === 'processing') return
    setDraft('')
    send({ text: t })
  }

  // Leaving the coach (another tab of the page, or another page) stops everything.
  useEffect(
    () => () => {
      run.current++
      live.current = false
    },
    [],
  )

  const status =
    session === 'paused'
      ? STATUS.paused
      : session === 'done'
        ? STATUS.completed
        : phase === 'ready' && typing
          ? 'Type your answer below'
          : STATUS[phase]
  const avatar =
    session !== 'live'
      ? session === 'paused'
        ? 'paused'
        : 'idle'
      : phase === 'processing'
        ? 'thinking'
        : phase === 'asking'
          ? 'idle'
          : phase

  if (session === 'start') {
    return (
      <div className="coach is-start">
        <div className="coach-stage">
          <CoachAvatar state="idle" />
          <p className="coach-intro">{MODES[mode]?.intro}</p>
          <button type="button" className="btn-dark coach-start" onClick={start} disabled={left <= 0}>
            {MODES[mode]?.keyboard ? 'Start' : 'Start conversation'}
          </button>
          <p className="small-note">
            {left > 0
              ? `${left} of ${COACH_PER_DAY} coach turns left today, about ${Math.max(1, Math.floor(left / 10))} conversations.`
              : `You have used today’s ${COACH_PER_DAY} coach turns. Reading, listening and words are still open.`}{' '}
            {support.mic
              ? 'The microphone is used only while you speak to the coach.'
              : 'This browser cannot record, so you will type your answers.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`coach is-${session} is-${phase}`}>
      <div className="coach-stage">
        <CoachAvatar state={avatar} level={mic.level} />
        <p className="coach-status" role="status" aria-live="polite">
          {status}
          {phase === 'listening' && <span className="coach-rec"> Recording {clock(mic.seconds)}</span>}
        </p>
        {session === 'live' && !typing && (
          <>
            <Waveform level={mic.level} on={phase === 'listening'} />
            <button
              type="button"
              className={`coach-mic is-${phase}`}
              disabled={phase === 'processing' || phase === 'asking'}
              aria-pressed={phase === 'listening'}
              onClick={() => (phase === 'listening' ? mic.finish(true) : listen())}
            >
              <span className="coach-mic-dot" aria-hidden="true" />
              {phase === 'listening'
                ? 'Done, send my answer'
                : phase === 'speaking'
                  ? 'Interrupt and speak'
                  : phase === 'processing'
                    ? 'Let me think…'
                    : 'Tap to speak'}
            </button>
          </>
        )}
        {session === 'live' && (
          <div className="coach-controls" aria-label="Conversation controls" role="group">
            {phase === 'listening' && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => {
                  mic.finish(false)
                  setPhase('ready')
                }}
              >
                Cancel recording
              </button>
            )}
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={replay}
              disabled={phase === 'processing' || !speaker.supported}
            >
              Replay
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              aria-pressed={muted}
              onClick={() => {
                const speakingNow = phase === 'speaking'
                setMuted((v) => !v)
                if (!muted && speakingNow) {
                  speaker.cancel()
                  afterReply(true)
                }
              }}
              disabled={!speaker.supported}
            >
              {muted ? 'Unmute voice' : 'Mute voice'}
            </button>
            {support.mic && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => (typing ? setTyping(false) : toKeyboard())}
              >
                {typing ? 'Use microphone' : 'Switch to keyboard'}
              </button>
            )}
            {support.mic && support.level && !typing && (
              <label className="coach-toggle">
                <input type="checkbox" checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} />
                Hands-free
              </label>
            )}
            <button type="button" className="btn-secondary btn-sm" onClick={pause}>
              Pause
            </button>
            <button type="button" className="btn-secondary btn-sm" onClick={restart}>
              Restart
            </button>
            <button type="button" className="btn-dark btn-sm" onClick={end}>
              End and review
            </button>
          </div>
        )}
        {session === 'paused' && (
          <div className="coach-controls">
            <button type="button" className="btn-dark" onClick={resume}>
              Resume
            </button>
            <button type="button" className="btn-secondary" onClick={end}>
              End and review
            </button>
          </div>
        )}
      </div>

      <div className="coach-log" ref={list} role="log" aria-label="Your conversation" tabIndex={0}>
        {messages.map((m, i) => (
          <div key={i} className={`coach-msg is-${m.role}`}>
            <p className="coach-who">{m.role === 'coach' ? 'AI coach' : 'You'}</p>
            <p dir="auto">{m.text}</p>
            {m.correction && <Correction c={m.correction} language={settings.language} />}
            {m.words?.length > 0 && (
              <p className="coach-new-words">
                New: {m.words.map((w) => `${w.word} (${w.meaning})`).join(', ')}
              </p>
            )}
          </div>
        ))}
        {phase === 'processing' && <p className="coach-msg is-coach is-typing">Let me think…</p>}
      </div>

      {mode === 'ask' && messages.length === 1 && session === 'live' && (
        <div className="chat-starters">
          {ASK_STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              className="pill"
              onClick={() => send({ text: s })}
              disabled={phase === 'processing'}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {session === 'live' && typing && (
        <form className="coach-type" onSubmit={submitText}>
          <label htmlFor={`coach-input-${mode}`} className="sr-only">
            Your answer
          </label>
          <textarea
            ref={input}
            id={`coach-input-${mode}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submitText(e)
            }}
            rows={2}
            maxLength={1000}
            dir="auto"
            enterKeyHint="send"
            placeholder="Type your answer"
          />
          <button type="submit" className="btn-dark" disabled={!draft.trim() || phase === 'processing'}>
            Send
          </button>
        </form>
      )}

      {(notice || retry) && (
        <div className="coach-notice" role="alert">
          {notice && <p>{notice}</p>}
          {retry && (
            <button type="button" className="btn-secondary btn-sm" onClick={() => send(retry)}>
              Try again
            </button>
          )}
        </div>
      )}

      <div ref={reportHead}>
        {session === 'done' &&
          (report?.loading ? (
            <p className="coach-status" role="status">
              Writing your report…
            </p>
          ) : (
            stats && <Report report={report} stats={stats} onAgain={restart} />
          ))}
      </div>

      <p className="small-note">
        {left} of {COACH_PER_DAY} coach turns left today. This is an AI, not a person or an IELTS examiner,
        and it can make mistakes. Do not share private details. Your voice is turned into text by our AI
        provider and is not kept by us.
      </p>
    </div>
  )
}
