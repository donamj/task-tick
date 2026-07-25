import { createId } from './id.js'
// Habit model. Habits behave differently enough from Items (streaks,
// check-in logs, frequency rules) that they get their own shape rather than
// being shoehorned into the shared Item model.

export const HABIT_FREQUENCY = Object.freeze({
  DAILY: 'daily',
  WEEKDAYS: 'weekdays', // specific weekdays, see `weekdays` field
  X_PER_WEEK: 'x_per_week'
})


export function createHabit({
  name = '',
  frequency = HABIT_FREQUENCY.DAILY,
  weekdays = [], // 0 (Sun) - 6 (Sat), used when frequency === WEEKDAYS
  timesPerWeek = null, // used when frequency === X_PER_WEEK
  reminderTime = null, // 'HH:mm'
  checkIns = [], // array of ISO date strings ('YYYY-MM-DD') when completed
  tags = [], // so the cross-cutting tag filter can apply to habits too
  createdAt = new Date().toISOString()
} = {}) {
  return {
    id: createId('habit'),
    name,
    frequency,
    weekdays,
    timesPerWeek,
    reminderTime,
    checkIns,
    tags,
    createdAt
  }
}

export function todayISO(referenceDate = new Date()) {
  return referenceDate.toISOString().slice(0, 10)
}

export function hasCheckedInOn(habit, iso) {
  return habit.checkIns.includes(iso)
}

/** Returns a new checkIns array with the given date toggled on/off. */
export function toggleCheckIn(habit, iso) {
  return hasCheckedInOn(habit, iso)
    ? habit.checkIns.filter((d) => d !== iso)
    : [...habit.checkIns, iso].sort()
}

/** Current streak, counting consecutive scheduled days up to today that have a check-in. */
export function getCurrentStreak(habit, referenceDate = new Date()) {
  const checkInSet = new Set(habit.checkIns)
  let streak = 0
  const cursor = new Date(referenceDate)
  cursor.setHours(0, 0, 0, 0)

  // Walk backward day by day. For DAILY/WEEKDAYS habits, a non-scheduled day
  // is skipped (doesn't break the streak). For X_PER_WEEK, we approximate by
  // counting consecutive calendar days with a check-in.
  for (let i = 0; i < 3650; i++) {
    const iso = cursor.toISOString().slice(0, 10)
    const scheduled = isScheduledOn(habit, cursor)
    if (scheduled) {
      if (checkInSet.has(iso)) {
        streak++
      } else if (iso !== referenceDate.toISOString().slice(0, 10)) {
        // Missed a scheduled day (that isn't "today", which may not be done yet) -> streak ends
        break
      }
    }
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function getLongestStreak(habit) {
  const sorted = [...habit.checkIns].sort()
  let longest = 0
  let current = 0
  let prevDate = null
  for (const iso of sorted) {
    const date = new Date(iso)
    if (prevDate) {
      const dayDiff = Math.round((date - prevDate) / 86400000)
      current = dayDiff === 1 ? current + 1 : 1
    } else {
      current = 1
    }
    longest = Math.max(longest, current)
    prevDate = date
  }
  return longest
}

export function isScheduledOn(habit, date) {
  if (habit.frequency === HABIT_FREQUENCY.DAILY) return true
  if (habit.frequency === HABIT_FREQUENCY.WEEKDAYS) return habit.weekdays.includes(date.getDay())
  // X_PER_WEEK has no fixed daily schedule; treat every day as "eligible"
  return true
}
