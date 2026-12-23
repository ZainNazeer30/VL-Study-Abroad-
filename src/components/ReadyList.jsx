import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { READY } from '../data/home'
import { CONTACT } from '../data/site'

const KEY = 'vl-ready-list'

function saved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

/** Tick what you already have, see the next thing to do, and send the list to us on WhatsApp. */
export default function ReadyList() {
  const [done, setDone] = useState([])
  // The student's own wording of the WhatsApp message, if they changed it.
  const [edited, setEdited] = useState(null)

  // Read after the first render, so the prerendered page and the browser agree.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDone(saved())
  }, [])

  const toggle = (id) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setDone(next)
    setEdited(null)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Private browsing: the list still works, it is just not remembered.
    }
  }

  const have = READY.filter((r) => done.includes(r.id))
  const next = READY.find((r) => !done.includes(r.id))
  const text = `Hi VL Study Abroad, I used the checklist on your website.\n\nI have: ${
    have.map((r) => r.name).join(', ') || 'nothing yet'
  }.\nStill to do: ${
    READY.filter((r) => !done.includes(r.id))
      .map((r) => r.name)
      .join(', ') || 'nothing'
  }.\n\nCould you tell me what to do next?`

  return (
    <section className="ready" id="ready">
      <h2>Which application documents do you have?</h2>
      <ul className="ready-list">
        {READY.map((r) => (
          <li key={r.id}>
            <label>
              <input type="checkbox" checked={done.includes(r.id)} onChange={() => toggle(r.id)} />
              {r.name}
            </label>
          </li>
        ))}
      </ul>
      <div className="ready-side">
        <div aria-live="polite">
          <strong className="ready-count">
            {have.length}/{READY.length}
          </strong>
          <p className="ready-next">
            {next ? (
              <>
                <b>Next: {next.name}.</b> {next.tip} {next.to && <Link to={next.to}>Read how</Link>}
              </>
            ) : (
              <b>You have everything on the list. Send it to us and we will check it with you.</b>
            )}
          </p>
        </div>
        <details className="ready-preview">
          <summary>See or change the message first</summary>
          <label htmlFor="ready-message" className="sr-only">
            Message to send on WhatsApp
          </label>
          <textarea
            id="ready-message"
            rows={6}
            value={edited ?? text}
            onChange={(e) => setEdited(e.target.value)}
          />
          <p>WhatsApp opens with this text. Nothing is sent until you press send there.</p>
        </details>
        <a
          href={`${CONTACT.whatsapp}?text=${encodeURIComponent(edited ?? text)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-dark"
        >
          Send my list on WhatsApp
        </a>
      </div>
    </section>
  )
}
