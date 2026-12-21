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
  gold: 'bg-gold-soft text-navy',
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
  'w-full rounded-md border-2 border-line bg-white px-4 pb-2.5 pt-3 text-[1.0625rem] font-medium text-navy outline-none placeholder:font-normal placeholder:text-mist focus:border-blue'
