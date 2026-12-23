// The AI coach's face: an original drawing, clearly a computer (a speech bubble with an "AI" tag),
// never a photo of a person. It shows what the coach is doing: listening (the ring follows the
// microphone level), thinking (three dots), speaking (the mouth moves), paused or idle.
// Movement stops for people who ask their device for reduced motion (see .coach-avatar in index.css).
export default function CoachAvatar({ state = 'idle', level = 0, className = '' }) {
  const ring = state === 'listening' ? 1 + Math.min(1, level) * 0.12 : 1
  return (
    <div className={`coach-avatar is-${state} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" role="presentation">
        <circle className="coach-ring" cx="60" cy="60" r="56" style={{ transform: `scale(${ring})` }} />
        {/* the bubble */}
        <path
          className="coach-face"
          d="M30 22h60a16 16 0 0 1 16 16v34a16 16 0 0 1-16 16H58l-16 13v-13H30a16 16 0 0 1-16-16V38a16 16 0 0 1 16-16Z"
        />
        {/* eyes */}
        <g className="coach-eyes">
          <rect x="40" y="44" width="10" height="14" rx="5" />
          <rect x="70" y="44" width="10" height="14" rx="5" />
        </g>
        {/* mouth: three bars that move while it speaks */}
        <g className="coach-mouth">
          <rect x="50" y="66" width="5" height="6" rx="2.5" />
          <rect x="57.5" y="64" width="5" height="10" rx="2.5" />
          <rect x="65" y="66" width="5" height="6" rx="2.5" />
        </g>
        {/* thinking dots */}
        <g className="coach-dots">
          <circle cx="50" cy="69" r="3" />
          <circle cx="60" cy="69" r="3" />
          <circle cx="70" cy="69" r="3" />
        </g>
        {/* the AI tag */}
        <g className="coach-tag">
          <rect x="78" y="10" width="30" height="18" rx="9" />
          <text x="93" y="23" textAnchor="middle">
            AI
          </text>
        </g>
      </svg>
    </div>
  )
}
