// IELTS Speaking Part 2: a cue card, one minute to prepare (with notes that stay on this page), up to two
// minutes to speak, then feedback from the AI marker and the follow-up question an examiner might ask.
import { useEffect, useRef, useState } from 'react'
import { COACH_PER_DAY, CUE_CARDS } from '../../data/coach'
import { useAllowance } from '../../hooks/useAllowance'
import { toBase64, useRecorder } from '../../hooks/useRecorder'
import { useSpeaker } from '../../hooks/useVoice'
import { askTutor } from '../../lib/tutor'
import Marks from './Marks'

const PREP = 60
const TALK = 120
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function CueText({ card }) {
  return (
    <div className="cue-card">
      <h3 className="question">{card.q}</h3>
      <p className="m-0">You should say:</p>
      <ul className="dots">
        {card.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="m-0">{card.last.charAt(0).toUpperCase() + card.last.slice(1)}</p>
    </div>
  )
}

export default function CueCard({ settings, onDiscuss }) {
  const [at, setAt] = useState(0)
  const card = CUE_CARDS[at]
  const [stage, setStage] = useState('card') // card, prep, speak, done
  const [prepLeft, setPrepLeft] = useState(PREP)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState(null)
  const { state, seconds, clip, error, start, stop, clear } = useRecorder(TALK)
  const { left, spend } = useAllowance('coach', COACH_PER_DAY)
  const speaker = useSpeaker({ rate: 0.95 })
  const result = useRef(null)

  // The preparation minute.
  useEffect(() => {
    if (stage !== 'prep') return undefined
    const id = setInterval(() => setPrepLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [stage])
  useEffect(() => {
    if (stage === 'prep' && prepLeft === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStage('speak')
    }
  }, [stage, prepLeft])

  const choose = (i) => {
    speaker.cancel()
    clear()
    setAt(i)
    setStage('card')
    setPrepLeft(PREP)
    setNotes('')
    setReply(null)
  }

  // The card is never still being read aloud while the student records.
  const go = (next) => {
    speaker.cancel()
    setStage(next)
  }

  const mark = async () => {
    setBusy(true)
    setReply(null)
    const answer = await askTutor('speaking', {
      id: card.id,
      target: settings.band,
      type: clip.blob.type,
      audio: await toBase64(clip.blob),
    })
    setBusy(false)
    setReply(answer)
    if (answer.ok) {
      spend()
      setStage('done')
      requestAnimationFrame(() => result.current?.focus())
    }
  }

  return (
    <div className="cue">
      <label className="coach-topic">
        Cue card
        <select value={at} onChange={(e) => choose(Number(e.target.value))}>
          {CUE_CARDS.map((c, n) => (
            <option key={c.id} value={n}>
              {c.q.replace(/^Describe (a|an) /, '').replace(/\.$/, '')}
            </option>
          ))}
        </select>
      </label>
      <CueText card={card} />

      {stage === 'card' && (
        <div className="speak-buttons">
          <button type="button" className="btn-dark" onClick={() => go('prep')}>
            Start 1 minute to prepare
          </button>
          <button type="button" className="btn-secondary" onClick={() => go('speak')}>
            Skip preparation
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={!speaker.supported}
            onClick={() => speaker.speak(`${card.q} You should say: ${card.points.join(', ')}, ${card.last}`)}
          >
            Hear the card
          </button>
        </div>
      )}

      {(stage === 'prep' || stage === 'speak') && (
        <div className="cue-notes">
          <label htmlFor="cue-notes">Your notes (they stay on this page and are not sent)</label>
          <textarea id="cue-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      )}

      {stage === 'prep' && (
        <div className="speak-buttons">
          <p className="cue-timer" role="timer" aria-live="off">
            Preparation: {clock(prepLeft)}
          </p>
          <button type="button" className="btn-secondary" onClick={() => go('speak')}>
            I’m ready to speak
          </button>
        </div>
      )}

      {stage === 'speak' && (
        <>
          <div className="speak-buttons">
            {state === 'recording' ? (
              <button type="button" className="record is-on" onClick={stop}>
                <i />
                Finish
                <span>
                  {clock(seconds)} of {clock(TALK)}
                </span>
              </button>
            ) : (
              !clip && (
                <button type="button" className="record" disabled={state === 'asking'} onClick={start}>
                  <i />
                  {state === 'asking' ? 'Allow the microphone' : 'Start speaking (up to 2 minutes)'}
                </button>
              )
            )}
          </div>
          {clip && (
            <div className="speak-clip">
              <audio src={clip.url} controls aria-label="Your answer" />
              <button type="button" className="btn-dark" onClick={mark} disabled={busy || left === 0}>
                {busy ? 'Listening to you…' : 'Get feedback'}
              </button>
              <button type="button" className="btn-secondary" disabled={busy} onClick={clear}>
                Record again
              </button>
            </div>
          )}
          <p className="small-note">
            Try to speak for at least a minute. The AI reads your words, so it cannot judge pronunciation.{' '}
            {left} of {COACH_PER_DAY} coach turns left today.
          </p>
          {(error || (reply && !reply.ok)) && (
            <p className="form-error" role="alert">
              {error || reply.error}
            </p>
          )}
        </>
      )}

      <div ref={result} tabIndex={-1} className="marks-top">
        {stage === 'done' && reply?.ok && (
          <>
            <Marks marks={reply}>
              <section>
                <h4>What the computer heard</h4>
                <p className="example">{reply.said}</p>
                <p>
                  {reply.words} words in {reply.seconds} seconds.
                </p>
              </section>
            </Marks>
            <section className="cue-follow">
              <h4>The examiner might then ask</h4>
              <p>{card.follow}</p>
              <div className="speak-buttons">
                <button type="button" className="btn-dark" onClick={() => onDiscuss?.(card.theme)}>
                  Discuss this topic (Part 3)
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => choose((at + 1) % CUE_CARDS.length)}
                >
                  Next cue card
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
