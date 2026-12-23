// A mock IELTS speaking test for practice: Part 1, a Part 2 cue card with a minute to prepare, and Part 3.
// The AI examiner asks one question at a time and never corrects during the test; feedback comes at
// the end. It is an independent practice simulation, not an official test, and the student can leave
// at any moment.
import { useEffect, useRef, useState } from 'react'
import { COACH_PER_DAY, CUE_CARDS, LEVELS, MOCK_LENGTHS, PART1_TOPICS, STATUS } from '../../data/coach'
import { useAllowance } from '../../hooks/useAllowance'
import { toBase64 } from '../../hooks/useRecorder'
import { MIC_ERRORS, useMic, useSpeaker, voiceSupport } from '../../hooks/useVoice'
import { saveSession } from '../../lib/progress'
import { track } from '../../lib/track'
import { askTutor } from '../../lib/tutor'
import CoachAvatar from './CoachAvatar'
import { Report, Waveform } from './Coach'
import { CueText } from './CueCard'

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`
const randomOf = (list) => list[Math.floor(Math.random() * list.length)]

export default function MockTest({ settings }) {
  const level = LEVELS.find((l) => l.id === settings.level) || LEVELS[2]
  const [length, setLength] = useState('short')
  const plan = MOCK_LENGTHS[length]
  const { left, spend } = useAllowance('coach', COACH_PER_DAY)
  const [support, setSupport] = useState({ mic: true, speech: true, level: true })
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupport(voiceSupport())
  }, [])

  const [stage, setStage] = useState('setup') // setup, p1, prep, p2, follow, p3, done
  const [phase, setPhase] = useState('ready') // ready, asking, listening, processing, speaking
  const [question, setQuestion] = useState('')
  const [notice, setNotice] = useState('')
  const [prepLeft, setPrepLeft] = useState(60)
  const [notes, setNotes] = useState('')
  const [draft, setDraft] = useState('')
  const [noVoice, setNoVoice] = useState(false) // the speech-to-text allowance ran out today
  const [report, setReport] = useState(null)
  const [stats, setStats] = useState(null)
  const run = useRef(0)
  const t = useRef({
    topic: null,
    cue: null,
    answers: [],
    history: [],
    asked: [],
    p1: 0,
    p3: 0,
    seconds: 0,
    started: 0,
  })
  const stageRef = useRef(stage)
  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  const speaker = useSpeaker({ rate: level.rate })
  const handler = useRef(() => {})
  const mic = useMic({
    maxSeconds: stage === 'p2' ? plan.talk : 75,
    onTurn: (r) => handler.current(r),
  })

  const examiner = async (line, id) => {
    setQuestion(line)
    t.current.history.push({ role: 'coach', text: line })
    t.current.asked.push(line)
    setPhase('speaking')
    const how = await speaker.speak(line)
    if (run.current === id && how !== 'cancelled') setPhase('ready')
  }

  const finishTest = async (closing = true) => {
    const id = ++run.current
    mic.close()
    speaker.cancel()
    setStage('done')
    if (closing) speaker.speak('Thank you. That is the end of the speaking test.')
    const m = t.current
    const s = {
      seconds: m.seconds || (Date.now() - m.started) / 1000,
      answers: m.answers.length,
      corrections: [],
      words: [],
    }
    setStats(s)
    let r = { error: 'Answer at least two questions to get feedback.' }
    if (m.answers.length >= 2 && left > 0) {
      setReport({ loading: true })
      const res = await askTutor('review', {
        mode: 'mock',
        level: settings.level,
        band: settings.band,
        language: settings.language,
        turns: m.answers,
      })
      if (run.current !== id) return
      if (res.ok) {
        spend()
        r = res
      } else r = { error: res.error }
    }
    setReport(r)
    saveSession({ mode: 'mock', seconds: s.seconds, turns: s.answers, next: r?.next || '' })
    track('tool_use', { tool: 'ai_coach', action: 'end_mock' }, { once: `mock-end:${id}` })
  }

  const send = async (turn) => {
    if (left <= 0) {
      setNotice(`You have used today’s ${COACH_PER_DAY} coach turns. Come back tomorrow to finish a test.`)
      return
    }
    const id = run.current
    const m = t.current
    const now = stageRef.current
    setPhase('processing')
    setNotice('')
    const payload = {
      mode: 'mock',
      stage: now === 'follow' ? 'p3' : now,
      cue: m.cue?.id,
      topic: m.topic?.topic,
      level: settings.level,
      band: settings.band,
      language: settings.language,
      correction: 'gentle',
      history: m.history.slice(-10),
      asked: m.asked.slice(-12),
    }
    if (turn.blob) {
      payload.type = turn.blob.type
      payload.audio = await toBase64(turn.blob)
    } else payload.text = turn.text
    const res = await askTutor('talk', payload)
    if (run.current !== id) return
    if (!res.ok) {
      setNotice(res.error)
      setPhase('ready')
      if (res.voiceLimit) {
        mic.close()
        setNoVoice(true)
      }
      return
    }
    spend()
    m.answers.push({ q: m.asked.at(-1) || '', a: res.heard })
    m.history.push({ role: 'student', text: res.heard })
    m.seconds += turn.seconds || 0

    if (now === 'p1') {
      m.p1++
      if (m.p1 >= plan.p1) {
        setStage('prep')
        setPrepLeft(plan.prep)
        const line =
          'Thank you. Now I am going to give you a topic, and I would like you to talk about it for one to two minutes. You have one minute to prepare, and you can make notes.'
        return examiner(line, id)
      }
      return examiner(res.say, id)
    }
    if (now === 'p2') {
      setStage('follow')
      return examiner(res.say, id)
    }
    if (now === 'follow') {
      setStage('p3')
      return examiner(
        `We have been talking about ${m.cue.q.replace(/^Describe /, '').replace(/\.$/, '')}. I would like to ask you some more general questions about this. ${res.say}`,
        id,
      )
    }
    m.p3++
    if (m.p3 >= plan.p3) return finishTest()
    return examiner(res.say, id)
  }

  useEffect(() => {
    handler.current = (r) => {
      if (r.left) {
        run.current++
        speaker.cancel()
        setPhase('ready')
        setNotice(
          'The test stopped because you left the page. The microphone is off. You can leave the test or carry on.',
        )
        return
      }
      if (r.empty) {
        setNotice('I didn’t hear anything. Tap the microphone and try again.')
        setPhase('ready')
        return
      }
      send(r)
    }
  })

  // The preparation minute for Part 2.
  useEffect(() => {
    if (stage !== 'prep') return undefined
    const id = setInterval(() => setPrepLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [stage])
  useEffect(() => {
    if (stage === 'prep' && prepLeft === 0) startLongTurn()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, prepLeft])

  const startLongTurn = async () => {
    const id = run.current
    setStage('p2')
    await examiner(
      'All right. Remember, you have one to two minutes for this. Please start speaking now.',
      id,
    )
  }

  const begin = async () => {
    const id = ++run.current
    const topic = randomOf(PART1_TOPICS)
    t.current = {
      topic,
      cue: randomOf(CUE_CARDS),
      answers: [],
      history: [],
      asked: [],
      p1: 0,
      p3: 0,
      seconds: 0,
      started: Date.now(),
    }
    setReport(null)
    setStats(null)
    setNotes('')
    setNotice('')
    setStage('p1')
    track('tool_use', { tool: 'ai_coach', action: 'start_mock' }, { once: `mock:${id}` })
    const intro = `Good morning. This is a practice speaking test, and I am an AI examiner. In this first part, I would like to ask you some questions about yourself. ${topic.first}`
    let greeted = false
    const spoken = examiner(intro, id).then(() => (greeted = true))
    if (support.mic) {
      setPhase('asking')
      const why = await mic.openMic()
      if (why) setNotice(`${MIC_ERRORS[why] || MIC_ERRORS.NotAllowedError} You can type your answers below.`)
      // Allowed while the examiner was still speaking: show that again.
      if (!greeted && run.current === id) setPhase(speaker.supported ? 'speaking' : 'ready')
    }
    await spoken
  }

  // Hearing the question again throws away a half-made recording, so the examiner's voice is never sent.
  const repeat = async () => {
    if (!question) return
    mic.finish(false)
    const id = run.current
    setPhase('speaking')
    const how = await speaker.speak(question)
    if (run.current === id && how !== 'cancelled') setPhase('ready')
  }

  const leave = () => {
    run.current++
    mic.close()
    speaker.cancel()
    if (t.current.answers.length >= 2) finishTest(false)
    else {
      setStage('setup')
      setNotice('')
    }
  }

  const tap = async () => {
    if (phase === 'listening') return mic.finish(true)
    speaker.cancel()
    setNotice('')
    if (!mic.isOpen()) {
      setPhase('asking')
      const why = await mic.openMic()
      if (why) {
        setNotice(`${MIC_ERRORS[why] || MIC_ERRORS.NotAllowedError}`)
        setPhase('ready')
        return
      }
    }
    if (mic.start()) setPhase('listening')
  }

  // Leaving the page or this tab of the practice stops the test.
  useEffect(
    () => () => {
      run.current++
    },
    [],
  )

  const label = 'Independent practice simulation. Not an official IELTS test; the examiner is an AI.'

  if (stage === 'setup') {
    return (
      <div className="coach is-start">
        <div className="coach-stage">
          <CoachAvatar state="idle" />
          <p className="coach-intro">{label}</p>
          <fieldset className="coach-choice">
            <legend>How long?</legend>
            {Object.entries(MOCK_LENGTHS).map(([id, l]) => (
              <label key={id}>
                <input
                  type="radio"
                  name="mock-length"
                  checked={length === id}
                  onChange={() => setLength(id)}
                />
                {l.name}
              </label>
            ))}
          </fieldset>
          <button type="button" className="btn-dark coach-start" onClick={begin} disabled={left < 6}>
            Start the mock test
          </button>
          <p className="small-note">
            No corrections during the test: your feedback comes at the end. A short test uses about 8 of your{' '}
            {left} coach turns left today, a full one about 13.
          </p>
        </div>
      </div>
    )
  }

  const typing = !support.mic || noVoice || /blocked|cannot|could not find|another app/i.test(notice)

  return (
    <div className={`coach is-mock is-${phase}`}>
      <div className="coach-stage">
        <p className="coach-tag-line">{label}</p>
        <CoachAvatar
          state={
            stage === 'done'
              ? 'idle'
              : phase === 'processing'
                ? 'thinking'
                : phase === 'asking'
                  ? 'idle'
                  : phase
          }
          level={mic.level}
        />
        <p className="coach-part">
          {stage === 'p1' && 'Part 1'}
          {(stage === 'prep' || stage === 'p2' || stage === 'follow') && 'Part 2'}
          {stage === 'p3' && 'Part 3'}
          {stage === 'done' && 'Finished'}
        </p>
        {stage !== 'done' && question && <p className="coach-question">{question}</p>}
        {(stage === 'prep' || stage === 'p2') && (
          <>
            <CueText card={t.current.cue} />
            <div className="cue-notes">
              <label htmlFor="mock-notes">Your notes (not sent)</label>
              <textarea id="mock-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </>
        )}
        {stage === 'prep' && (
          <div className="coach-controls">
            <p className="cue-timer" role="timer">
              Preparation: {clock(prepLeft)}
            </p>
            <button type="button" className="btn-secondary btn-sm" onClick={startLongTurn}>
              I’m ready to speak
            </button>
          </div>
        )}
        {stage !== 'prep' && stage !== 'done' && (
          <>
            <p className="coach-status" role="status" aria-live="polite">
              {typing && phase === 'ready' ? 'Type your answer below' : STATUS[phase]}
              {phase === 'listening' && (
                <span className="coach-rec">
                  {' '}
                  Recording {clock(mic.seconds)}
                  {stage === 'p2' ? ` of ${clock(plan.talk)}` : ''}
                </span>
              )}
            </p>
            {!typing && (
              <>
                <Waveform level={mic.level} on={phase === 'listening'} />
                <button
                  type="button"
                  className={`coach-mic is-${phase}`}
                  disabled={phase === 'processing' || phase === 'asking'}
                  aria-pressed={phase === 'listening'}
                  onClick={tap}
                >
                  <span className="coach-mic-dot" aria-hidden="true" />
                  {phase === 'listening'
                    ? 'Done, send my answer'
                    : phase === 'speaking'
                      ? 'Interrupt and answer'
                      : 'Tap to answer'}
                </button>
              </>
            )}
            {typing && (
              <form
                className="coach-type"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (draft.trim() && phase !== 'processing') {
                    send({ text: draft.trim() })
                    setDraft('')
                  }
                }}
              >
                <label htmlFor="mock-input" className="sr-only">
                  Your answer
                </label>
                <textarea
                  id="mock-input"
                  rows={3}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  dir="auto"
                />
                <button type="submit" className="btn-dark" disabled={!draft.trim() || phase === 'processing'}>
                  Send
                </button>
              </form>
            )}
          </>
        )}
        {notice && (
          <p className="coach-notice" role="alert">
            {notice}
          </p>
        )}
        {stage !== 'done' && (
          <div className="coach-controls">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={repeat}
              disabled={!speaker.supported || phase === 'processing' || phase === 'asking'}
            >
              Hear the question again
            </button>
            <button type="button" className="btn-secondary btn-sm" onClick={leave}>
              Leave the test
            </button>
          </div>
        )}
      </div>
      {stage === 'done' &&
        (report?.loading ? (
          <p className="coach-status" role="status">
            Writing your feedback…
          </p>
        ) : (
          stats && <Report report={report} stats={stats} onAgain={() => setStage('setup')} />
        ))}
    </div>
  )
}
