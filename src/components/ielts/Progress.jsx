// "My progress": what the student practised with the coach, kept only in this browser.
import { useEffect, useState } from 'react'
import { clearProgress, loadProgress, progressSummary, setGoal } from '../../lib/progress'

const MODE_NAMES = {
  talk: 'Talk with AI',
  part1: 'Speaking Part 1',
  part3: 'Speaking Part 3',
  mock: 'Mock test',
  grammar: 'Grammar coach',
  vocab: 'Vocabulary coach',
  ask: 'AI teacher',
}

export default function Progress() {
  const [p, setP] = useState(null)
  const [goal, setGoalText] = useState('')
  const [sure, setSure] = useState(false)

  // Read after the first render, so the prerendered page and the browser agree.
  useEffect(() => {
    const saved = loadProgress()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setP(saved)
    setGoalText(saved.goal)
  }, [])

  if (!p) return null
  const s = progressSummary(p)
  const recent = [...p.sessions].reverse().slice(0, 6)

  return (
    <div className="progress">
      <dl className="coach-report-grid">
        <div>
          <dt>Sessions</dt>
          <dd>{s.sessions}</dd>
        </div>
        <div>
          <dt>Speaking minutes</dt>
          <dd>{s.minutes}</dd>
        </div>
        <div>
          <dt>Words practised</dt>
          <dd>{s.words}</dd>
        </div>
        <div>
          <dt>This week</dt>
          <dd>
            {s.thisWeek.sessions} {s.thisWeek.sessions === 1 ? 'session' : 'sessions'}, {s.thisWeek.minutes}{' '}
            min
          </dd>
        </div>
      </dl>
      {s.sessions === 0 ? (
        <p>Nothing yet. Finish a conversation with the coach and your progress appears here.</p>
      ) : (
        <>
          <p>
            {s.thisWeek.minutes > s.lastWeek.minutes
              ? `You spoke ${s.thisWeek.minutes - s.lastWeek.minutes} more minutes than last week. Well done.`
              : s.lastWeek.minutes
                ? 'A little less than last week. Ten minutes a day makes a real difference.'
                : 'A good start. Try a short conversation every day.'}
          </p>
          {s.mistakes.length > 0 && (
            <section>
              <h4>Mistakes the coach corrected most</h4>
              <ul className="dots">
                {s.mistakes.map(([kind, n]) => (
                  <li key={kind}>
                    {kind}: {n}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {s.next && (
            <p>
              <b>Recommended next:</b> {s.next}
            </p>
          )}
          <section>
            <h4>Recent sessions</h4>
            <ul className="dots">
              {recent.map((r) => (
                <li key={r.at}>
                  {new Date(r.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}:{' '}
                  {MODE_NAMES[r.mode] || r.mode}, {Math.max(1, Math.round(r.seconds / 60))} min, {r.turns}{' '}
                  answers
                </li>
              ))}
            </ul>
          </section>
          {p.vocab.length > 0 && (
            <section>
              <h4>Your words</h4>
              <p>
                {p.vocab
                  .slice(-24)
                  .map((v) => v.word)
                  .join(', ')}
              </p>
            </section>
          )}
        </>
      )}
      <form
        className="progress-goal"
        onSubmit={(e) => {
          e.preventDefault()
          setP(setGoal(goal))
        }}
      >
        <label htmlFor="coach-goal">My goal</label>
        <input
          id="coach-goal"
          value={goal}
          maxLength={200}
          onChange={(e) => setGoalText(e.target.value)}
          placeholder="For example: band 6.5 by June"
        />
        <button type="submit" className="btn-secondary btn-sm">
          Save goal
        </button>
      </form>
      <p className="small-note">
        Saved only in this browser. We keep numbers, words and the kind of mistake, never your voice or what
        you said.{' '}
        {sure ? (
          <>
            <button
              type="button"
              className="link cursor-pointer"
              onClick={() => {
                setP(clearProgress())
                setGoalText('')
                setSure(false)
              }}
            >
              Yes, delete my progress
            </button>{' '}
            <button type="button" className="link cursor-pointer" onClick={() => setSure(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className="link cursor-pointer" onClick={() => setSure(true)}>
            Delete my progress
          </button>
        )}
      </p>
    </div>
  )
}
