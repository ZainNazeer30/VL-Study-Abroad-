// Date helpers. Dates are plain ISO strings (2027-01-28), compared as text.
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function toIso(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function shortDate(iso, { year = false } = {}) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTH[m - 1]}${year ? ` ${y}` : ''}`
}

export function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

// The status of a university for a student's choice is worked out in src/lib/rounds.js.

/** The months to draw: from the month of `today` to two months after the last closing date. */
export function monthsBetween(today, last) {
  const [y, m] = today.split('-').map(Number)
  const [ly, lm] = last.split('-').map(Number)
  const count = Math.max(5, (ly - y) * 12 + lm - m + 3)
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(Date.UTC(y, m - 1 + i, 1))
    const days = new Date(Date.UTC(y, m + i, 0)).getUTCDate()
    return { label: MONTH[start.getUTCMonth()], start: start.toISOString().slice(0, 10), days }
  })
}

/** Every window of every university, in deadline order. */
export function allWindows(universities) {
  return universities
    .flatMap((u) => u.windows.map((w) => ({ ...w, university: u })))
    .sort((a, b) => a.closes.localeCompare(b.closes) || a.opens.localeCompare(b.opens))
}
