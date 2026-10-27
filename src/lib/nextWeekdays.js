const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// The next `count` working days, starting tomorrow. Sunday is skipped; Saturday is kept,
// because the existing calendar offered Saturday slots and Pakistani students often book then.
export function nextWorkingDays(count = 6, from = new Date()) {
  const days = []
  const cursor = new Date(from)
  cursor.setHours(0, 0, 0, 0)
  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1)
    if (cursor.getDay() === 0) continue // skip Sunday
    days.push({
      dow: DOW[cursor.getDay()],
      num: String(cursor.getDate()),
      month: MONTH[cursor.getMonth()],
      // ISO value is what gets sent to your inbox, so the booking is never ambiguous.
      iso: `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`,
    })
  }
  return days
}
