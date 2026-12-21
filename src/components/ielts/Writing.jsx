import { useEffect, useRef, useState } from 'react'
import { MIN_WORDS, WRITING } from '../../data/ielts'
import { useAllowance } from '../../hooks/useAllowance'
import { askTutor, countWords } from '../../lib/tutor'
import Marks from './Marks'
import Timer from './Timer'

const PER_DAY = 3
const draftKey = (id) => `vl-ielts-${id}`

function Table({ table }) {
  return (
    <div className="table-wrap">
      <table>
        <caption>{table.caption}</caption>
        <thead>
          <tr>
            {table.head.map((h) => (
              <th key={h} scope="col">
                {h || <span className="sr-only">Group</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => (
                <td key={i} data-label={table.head[i]}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Writing({ band }) {
  const tasks = WRITING.filter((w) => !w.band || w.band === band)
  const [picked, setPicked] = useState(null)
  const task = tasks.find((t) => t.id === picked) || tasks[0]
  const [answers, setAnswers] = useState({})
  const [marks, setMarks] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { left, spend } = useAllowance('writing', PER_DAY)
  const top = useRef(null)

  const answer = answers[task.id] || ''
  const words = countWords(answer)
  const min = MIN_WORDS[task.task]

  // Bring back a half-written answer after a reload. It stays in this tab only.
  useEffect(() => {
    const saved = {}
    for (const w of WRITING) {
      try {
        const draft = sessionStorage.getItem(draftKey(w.id))
        if (draft) saved[w.id] = draft
      } catch {
        return
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnswers((now) => ({ ...saved, ...now }))
  }, [])

  const write = (value) => {
    setAnswers((a) => ({ ...a, [task.id]: value }))
    try {
      sessionStorage.setItem(draftKey(task.id), value)
    } catch {
      // Private browsing: the answer is kept until the page is closed.
    }
  }

  const send = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const id = task.id
    const reply = await askTutor('writing', { id, answer, target: band })
    setBusy(false)
    if (!reply.ok) return setError(reply.error)
    spend()
    setMarks((m) => ({ ...m, [id]: reply }))
    requestAnimationFrame(() => top.current?.focus())
  }

  return (
    <>
      <div className="pills" role="group" aria-label="Choose a question">
        {tasks.map((t) => (
          <button
            key={t.id}
            type="button"
            className="pill"
            aria-pressed={t.id === task.id}
            onClick={() => {
              setPicked(t.id)
              setError('')
            }}
          >
            {t.name}
          </button>
        ))}
      </div>
      <form className="desk" onSubmit={send}>
        <div className="desk-side">
          <h3 className="question">{task.text}</h3>
          {task.table && <Table table={task.table} />}
          <p>
            Write at least {min} words. In the test you have about {task.task === 1 ? 20 : 40} minutes for
            this part.
          </p>
          <Timer key={task.id} minutes={task.task === 1 ? 20 : 40} />
        </div>
        <div className="desk-work">
          <label className="paper">
            <span className="sr-only">Your answer</span>
            <textarea
              value={answer}
              onChange={(e) => write(e.target.value)}
              placeholder="Write your answer here"
              rows={16}
              maxLength={6000}
              spellCheck="false"
              lang="en"
            />
          </label>
          <div className="questions-end">
            <button type="submit" className="btn-dark" disabled={busy || words < 40 || left === 0}>
              {busy ? 'Reading your answer' : 'Mark my answer'}
            </button>
            <span className={words >= min ? 'is-enough' : undefined}>
              {words} of {min} words
            </span>
          </div>
          <p className="small-note">
            {left === 0
              ? 'You used your 3 checks for today. You can still write, and check it tomorrow.'
              : words < 40
                ? `The AI teacher can mark your answer from 40 words. You have ${left} ${left === 1 ? 'check' : 'checks'} left today.`
                : `You have ${left} ${left === 1 ? 'check' : 'checks'} left today.`}
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </form>
      <div ref={top} tabIndex={-1} className="marks-top">
        {marks[task.id] && (
          <Marks marks={marks[task.id]}>
            {marks[task.id].words < marks[task.id].min && (
              <p className="callout">
                You wrote {marks[task.id].words} words. In the test you need at least {marks[task.id].min}, or
                you lose marks.
              </p>
            )}
          </Marks>
        )}
      </div>
    </>
  )
}
