import { useEffect, useRef, useState } from 'react'
import { CHAT_STARTERS } from '../../data/ielts'
import { useAllowance } from '../../hooks/useAllowance'
import { askTutor } from '../../lib/tutor'

const PER_DAY = 15

/** The chat with the AI teacher. Nothing is saved: closing the page ends the lesson. */
export default function Teacher({ band }) {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { left, spend } = useAllowance('chat', PER_DAY)
  const list = useRef(null)

  useEffect(() => {
    if (messages.length) list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  const send = async (text) => {
    const question = text.trim()
    if (!question || busy || left === 0) return
    const next = [...messages, { role: 'student', text: question }]
    setMessages(next)
    setDraft('')
    setError('')
    setBusy(true)
    const reply = await askTutor('chat', { messages: next.slice(-9), target: band })
    setBusy(false)
    if (reply.ok) {
      spend()
      setMessages([...next, { role: 'teacher', text: reply.text }])
    } else {
      // Give the question back, so the student does not have to type it again.
      setMessages(messages)
      setDraft(question)
      setError(reply.error)
    }
  }

  return (
    <div className="chat">
      <div className="chat-list" ref={list} role="log" aria-label="Your lesson" tabIndex={0}>
        <p className="is-teacher">
          Hello. I am the AI teacher. Ask me about grammar, words or any part of IELTS. You can write in
          English or in Urdu.
        </p>
        {messages.map((m, i) => (
          <p key={i} className={m.role === 'teacher' ? 'is-teacher' : 'is-student'} dir="auto">
            {m.text}
          </p>
        ))}
        {busy && <p className="is-teacher is-typing">Writing an answer</p>}
      </div>
      {messages.length === 0 && (
        <div className="chat-starters">
          {CHAT_STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              className="pill"
              onClick={() => send(s)}
              disabled={busy || left === 0}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(draft)
        }}
      >
        <label htmlFor="teacher-question" className="sr-only">
          Your question
        </label>
        <textarea
          id="teacher-question"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              send(draft)
            }
          }}
          placeholder="Write a sentence or a question"
          rows={2}
          maxLength={800}
          dir="auto"
        />
        <button type="submit" className="btn-dark" disabled={busy || !draft.trim() || left === 0}>
          Send
        </button>
      </form>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="small-note">
        {left === 0
          ? 'You asked 15 questions today. Come back tomorrow, or practise reading, listening and words now.'
          : 'This is a computer, not a person. It can make mistakes. Do not write private details here.'}
      </p>
    </div>
  )
}
