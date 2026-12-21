import { useRef, useState } from 'react'

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Player({ src, label, onStart }) {
  const audio = useRef(null)
  const [on, setOn] = useState(false)
  const [at, setAt] = useState(0)
  const [length, setLength] = useState(0)
  const [failed, setFailed] = useState(false)

  const toggle = () => {
    if (on) audio.current.pause()
    else {
      setFailed(false)
      audio.current.play().catch((err) => err.name !== 'AbortError' && setFailed(true))
      onStart?.()
    }
  }

  return (
    <div className="player">
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onEnded={() => setOn(false)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
      />
      <button type="button" onClick={toggle} aria-label={on ? 'Pause' : `Play: ${label}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {on ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 4.8v14.4L19.5 12z" />}
        </svg>
      </button>
      <div>
        <b>{label}</b>
        <span className="player-bar">
          <i style={{ width: length ? `${(at / length) * 100}%` : 0 }} />
        </span>
        <span className="player-time" role={failed ? 'alert' : undefined}>
          {failed
            ? 'The recording did not load. Check your internet and press play again.'
            : length
              ? `${clock(at)} of ${clock(length)}`
              : 'Press play'}
        </span>
      </div>
    </div>
  )
}
