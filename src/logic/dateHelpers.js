// Pure date helpers, no React. All dates are represented as ISO 'YYYY-MM-DD'
// strings so they're trivially serializable and comparable.

const DAY_MS = 86400000

export function toISODate(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const offset = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offset).toISOString().slice(0, 10)
}

export function todayISO(referenceDate = new Date()) {
  return toISODate(referenceDate)
}

export function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function isBefore(isoA, isoB) {
  return isoA < isoB
}

export function isSameDay(isoA, isoB) {
  return isoA === isoB
}

export function isToday(iso, referenceDate = new Date()) {
  return iso === todayISO(referenceDate)
}

export function isTomorrow(iso, referenceDate = new Date()) {
  return iso === addDays(todayISO(referenceDate), 1)
}

export function isWithinNextDays(iso, n, referenceDate = new Date()) {
  const today = todayISO(referenceDate)
  const limit = addDays(today, n)
  return iso >= today && iso <= limit
}

export function isOverdueDate(iso, referenceDate = new Date()) {
  return iso < todayISO(referenceDate)
}

const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
]
const WEEKDAY_SHORT = WEEKDAY_LONG.map((d) => d.slice(0, 3))

export function formatFriendly(iso, referenceDate = new Date()) {
  if (isToday(iso, referenceDate)) return 'Today'
  if (isTomorrow(iso, referenceDate)) return 'Tomorrow'
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric'
  })
}

export function weekdayShort(dayIndex) {
  return WEEKDAY_SHORT[dayIndex]
}

/**
 * Builds a 6-row calendar grid (array of weeks, each an array of 7 ISO date
 * strings) for the given month, including leading/trailing days from
 * adjacent months so every week is full.
 */
export function getMonthGrid(year, month) {
  const firstOfMonth = new Date(year, month, 1)
  const startOffset = firstOfMonth.getDay() // 0 = Sunday
  const gridStart = new Date(year, month, 1 - startOffset)

  const weeks = []
  let cursor = gridStart
  for (let w = 0; w < 6; w++) {
    const week = []
    for (let d = 0; d < 7; d++) {
      week.push(toISODate(cursor))
      cursor = new Date(cursor.getTime() + DAY_MS)
    }
    weeks.push(week)
  }
  return weeks
}

export function isSameMonth(iso, year, month) {
  const d = new Date(iso + 'T00:00:00')
  return d.getFullYear() === year && d.getMonth() === month
}

export function startOfWeek(referenceDate = new Date()) {
  const d = new Date(referenceDate)
  d.setDate(d.getDate() - d.getDay())
  return toISODate(d)
}

export function getWeekGrid(referenceIso) {
  const start = referenceIso ?? startOfWeek()
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}
