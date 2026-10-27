// Every section shares one left edge with the header. A narrower max-w-* in className narrows the
// content but keeps it on that edge instead of centring it.
export function Container({ children, className = '' }) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className={className}>{children}</div>
    </div>
  )
}

const AVATAR_TONES = {
  gold: 'bg-gold-soft text-gold-ink',
  green: 'bg-green-soft text-green',
  rust: 'bg-rust-soft text-rust',
}

export function Avatar({ initials, tone = 'gold', className = '' }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${
        AVATAR_TONES[tone] || AVATAR_TONES.gold
      } ${className}`}
    >
      {initials}
    </div>
  )
}

export const inputClass =
  'w-full rounded-md border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-navy'
