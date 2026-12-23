import { STATUS } from '../data/site'
import { scopeNote } from '../lib/rounds'

/** The deadline badge, the same everywhere: colour and words together, then what the date is for. */
export default function RoundStatus({ status, onDark = false, scope = true, className = '' }) {
  const tone = STATUS[status.tone] || STATUS.neutral
  const badge =
    status.tone === 'neutral'
      ? onDark
        ? 'bg-white/15 text-white'
        : 'bg-white text-ink ring-1 ring-line'
      : `${tone.bg} ${tone.fg}`
  const note = scopeNote(status)
  return (
    <span className={`round-status ${className}`}>
      <span className={`inline-block rounded-full px-3 pb-1 pt-1.5 font-semibold leading-tight ${badge}`}>
        {status.text}
      </span>
      {scope && note && <span className="round-scope">{note}</span>}
    </span>
  )
}
