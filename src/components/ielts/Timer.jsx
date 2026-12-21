import { useEffect, useState } from 'react'

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Optional countdown, because timing is half of the test. */
export default function Timer({ minutes }) {
  const [end, setEnd] = useState(0)
  const [left, setLeft] = useState(0)

  useEffect(() => {
    if (!end) return
    const id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 500)
    return () => clearInterval(id)
  }, [end])

  if (!end) {
    return (
      <button
        type="button"
        className="timer"
        onClick={() => {
          setLeft(minutes * 60)
          setEnd(Date.now() + minutes * 60_000)
        }}
      >
        Start the {minutes} minute timer
      </button>
    )
  }
  return (
    <button
      type="button"
      className={`timer is-on ${left === 0 ? 'is-over' : ''}`}
      onClick={() => setEnd(0)}
      aria-label={left ? `${clock(left)} left. Press to stop the timer` : 'Time is up. Press to close'}
    >
      {left ? clock(left) : 'Time is up'}
    </button>
  )
}
