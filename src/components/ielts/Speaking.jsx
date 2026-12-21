import { useEffect, useRef, useState } from 'react'
import { SPEAKING, SPEAKING_TIME } from '../../data/ielts'
import { useAllowance } from '../../hooks/useAllowance'
import { toBase64, useRecorder } from '../../hooks/useRecorder'
import { askTutor } from '../../lib/tutor'
import Marks from './Marks'

const PER_DAY = 6
const HELP = {
  1: 'Part 1: a short question about you. Answer in two or three sentences.',
  2: 'Part 2: take one minute to think and make notes. Then speak for one to two minutes.',
  3: 'Part 3: give your opinion, a reason and an example.',
}

function Question({ question, band, left, spend }) {
  const limit = SPEAKING_TIME[question.part]
  const { state, seconds, clip, error, start, stop, clear } = useRecorder(limit)
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState(null)
  const examiner = useRef(null)
  const top = useRef(null)

  useEffect(() => {
    const sound = examiner.current
    return () => sound?.pause()
  }, [])

  const mark = async () => {
    setBusy(true)
    setReply(null)
    const answer = await askTutor('speaking', {
      id: question.id,
      target: band,
      type: clip.blob.type,
      audio: await toBase64(clip.blob),
    })
    setBusy(false)
    setReply(answer)
    if (answer.ok) {
      spend()
      requestAnimationFrame(() => top.current?.focus())
    }
  }

  return (
    <>
      <div className="speak">
        <p className="speak-help">{HELP[question.part]}</p>
        <h3 className="question">{question.q}</h3>
        {question.points && (
          <>
            <p className="m-0">You should say:</p>
            <ul className="dots">
              {question.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        )}
        <audio ref={examiner} src={`/audio/ielts/${question.id}.mp3`} preload="none" />
        <div className="speak-buttons">
          {state === 'recording' ? (
            <button type="button" className="record is-on" onClick={stop}>
              <i />
              Stop
              <span>
                {seconds} of {limit} seconds
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  examiner.current.currentTime = 0
                  examiner.current.play().catch(() => {})
                }}
              >
                Hear the question
              </button>
              {!clip && (
                <button
                  type="button"
                  className="record"
                  disabled={state === 'asking'}
                  onClick={() => {
                    examiner.current?.pause()
                    setReply(null)
                    start()
                  }}
                >
                  <i />
                  {state === 'asking' ? 'Allow the microphone' : 'Start speaking'}
                </button>
              )}
            </>
          )}
        </div>
        {clip && (
          <div className="speak-clip">
            <audio src={clip.url} controls aria-label="Your answer" />
            <button type="button" className="btn-dark" onClick={mark} disabled={busy || left === 0}>
              {busy ? 'Listening to you' : 'Mark my answer'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={busy}
              onClick={() => {
                clear()
                setReply(null)
              }}
            >
              Record again
            </button>
          </div>
        )}
        <p className="small-note">
          {left === 0
            ? 'You used your 6 checks for today. You can still record and listen to yourself.'
            : `You have ${left} ${left === 1 ? 'check' : 'checks'} left today. The computer reads your words, so it cannot judge your pronunciation.`}
        </p>
        {(error || (reply && !reply.ok)) && (
          <p className="form-error" role="alert">
            {error || reply.error}
          </p>
        )}
      </div>
      <div ref={top} tabIndex={-1} className="marks-top">
        {reply?.ok && (
          <Marks marks={reply}>
            <section>
              <h4>What the computer heard</h4>
              <p className="example">{reply.said}</p>
              <p>
                {reply.words} words in {reply.seconds} seconds.
                {reply.pace > 0 && reply.pace < 100 && ' Try to speak with fewer long stops.'}
                {reply.pace > 175 && ' That is fast. Slow down a little so every word is clear.'}
              </p>
            </section>
          </Marks>
        )}
      </div>
    </>
  )
}

export default function Speaking({ band }) {
  const [topic, setTopic] = useState(0)
  const [at, setAt] = useState(0)
  const { left, spend } = useAllowance('speaking', PER_DAY)
  const { questions } = SPEAKING[topic]
  const question = questions[at]

  return (
    <>
      <div className="pills" role="group" aria-label="Choose a topic">
        {SPEAKING.map((s, i) => (
          <button
            key={s.topic}
            type="button"
            className="pill"
            aria-pressed={i === topic}
            onClick={() => {
              setTopic(i)
              setAt(0)
            }}
          >
            {s.topic}
          </button>
        ))}
      </div>
      <Question key={question.id} question={question} band={band} left={left} spend={spend} />
      <div className="steps">
        <button type="button" className="btn-secondary" disabled={at === 0} onClick={() => setAt(at - 1)}>
          Question before
        </button>
        <span>
          Question {at + 1} of {questions.length}
        </span>
        <button
          type="button"
          className="btn-secondary"
          disabled={at === questions.length - 1}
          onClick={() => setAt(at + 1)}
        >
          Next question
        </button>
      </div>
    </>
  )
}
