import { useId, useRef, useState } from 'react'
import { isRight } from '../../lib/tutor'

const TF = ['True', 'False', 'Not given']

function Answer({ id, question, value, set, checked }) {
  if (question.type === 'gap') {
    const [before, after] = question.q.split('___')
    return (
      <label className="gap">
        {before}
        <input
          type="text"
          value={value}
          onChange={(e) => set(e.target.value)}
          readOnly={checked}
          aria-label={`Missing word: ${before} blank ${after}`}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
          maxLength={40}
        />
        {after}
      </label>
    )
  }
  return (
    <fieldset className="answers">
      <legend>{question.q}</legend>
      <div className={question.type === 'tf' ? 'is-row' : undefined}>
        {(question.options || TF).map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={id}
              checked={value === option}
              disabled={checked}
              onChange={() => set(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Eight questions with fixed answers. Nothing is sent anywhere: the page checks them itself. */
export default function Questions({ items, band, onCheck }) {
  const base = useId()
  const score = useRef(null)
  const [given, setGiven] = useState({})
  const [checked, setChecked] = useState(false)

  const right = items.filter((q, i) => isRight(q, given[i])).length
  const empty = items.filter((_, i) => !given[i]?.trim()).length

  const check = (e) => {
    e.preventDefault()
    setChecked(true)
    onCheck?.(true)
    requestAnimationFrame(() => score.current?.focus())
  }
  const again = () => {
    setGiven({})
    setChecked(false)
    onCheck?.(false)
  }

  return (
    <form onSubmit={check} className="questions">
      {checked && (
        <div className="score" ref={score} tabIndex={-1}>
          <strong>
            {right} of {items.length}
          </strong>
          <p>
            {right >= 7
              ? band < 7
                ? `Very good. Try the band ${band + 1} test next.`
                : 'Very good. This is the hardest level here.'
              : right >= 5
                ? 'Good. Read the reasons below, then try again tomorrow.'
                : band > 5
                  ? `Read the reasons below. The band ${band - 1} test may help you first.`
                  : 'Read the reasons below, then try once more.'}
          </p>
        </div>
      )}
      <ol>
        {items.map((q, i) => {
          const ok = checked && isRight(q, given[i])
          return (
            <li key={q.q} className={checked ? (ok ? 'is-right' : 'is-wrong') : undefined}>
              <Answer
                id={`${base}-${i}`}
                question={q}
                value={given[i] || ''}
                set={(v) => setGiven((g) => ({ ...g, [i]: v }))}
                checked={checked}
              />
              {checked && (
                <p className="reason">
                  <b>{ok ? 'Right.' : `The answer is: ${q.type === 'gap' ? q.a[0] : q.a}.`}</b> {q.why}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      <div className="questions-end">
        {checked ? (
          <button type="button" className="btn-secondary" onClick={again}>
            Start again
          </button>
        ) : (
          <>
            <button type="submit" className="btn-dark">
              Check my answers
            </button>
            {empty > 0 && empty < items.length && (
              <span>{empty === 1 ? '1 question is empty' : `${empty} questions are empty`}</span>
            )}
          </>
        )}
      </div>
    </form>
  )
}
