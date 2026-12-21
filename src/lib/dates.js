// Turns the application windows in src/data/universities.js into a status, so nobody has to
// remember to change "Opens Oct" by hand. Dates are plain ISO strings, compared as text.
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CLOSING_SOON_DAYS = 21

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

/** { text, tone, open } for one university on a given day. */
export function universityStatus(u, today) {
  const windows = u.windows || []
  if (!windows.length) return { text: u.statusText || 'Check dates', tone: 'neutral', open: false }

  const open = windows
    .filter((w) => w.opens <= today && today <= w.closes)
    .sort((a, b) => a.closes.localeCompare(b.closes))[0]
  if (open) {
    const soon = daysBetween(today, open.closes) <= CLOSING_SOON_DAYS
    return {
      text: `${soon ? 'Closes' : 'Open until'} ${shortDate(open.closes)}`,
      tone: soon ? 'rust' : 'green',
      open: true,
    }
  }

  const next = windows.filter((w) => w.opens > today).sort((a, b) => a.opens.localeCompare(b.opens))[0]
  if (next) return { text: `Opens ${shortDate(next.opens)}`, tone: 'neutral', open: false }
  return { text: `Closed for ${u.intake}`, tone: 'neutral', open: false }
}

/**
 * Rows for the application calendar, for one country and level: { open: universities with a round still to come
 * and those rounds in `left`, waiting: universities without one published date, closed: the rest }.
 */
export function calendarRows(universities, today, { country = '', level = '' } = {}) {
  const rows = { open: [], waiting: [], closed: [] }
  for (const u of universities) {
    if ((country && u.country !== country) || (level && !u.lvl.includes(level))) continue
    const windows = u.windows.filter((w) => !level || w.lvl.includes(level))
    const left = windows
      .filter((w) => w.closes >= today)
      .sort((a, b) => a.closes.localeCompare(b.closes) || a.opens.localeCompare(b.opens))
    if (left.length) rows.open.push({ university: u, left })
    else if (!u.windows.length) rows.waiting.push(u)
    else if (windows.length) rows.closed.push(u)
  }
  rows.open.sort((a, b) => a.left[0].closes.localeCompare(b.left[0].closes))
  return rows
}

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
