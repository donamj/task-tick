// Pure filtering/grouping logic, shared by list view, calendar view, and the
// sidebar's item counts. No React here on purpose.

import { ITEM_TYPE, PRIORITY_ORDER } from '../models/itemModel.js'
import { hasCheckedInOn } from '../models/habitModel.js'
import { isOverdueDate, isToday, isTomorrow, isWithinNextDays, todayISO as todayISODate } from './dateHelpers.js'

export const SMART_LIST = Object.freeze({
  TODAY: 'today',
  TOMORROW: 'tomorrow',
  NEXT_7_DAYS: 'next7'
})

export const DEFAULT_FILTERS = Object.freeze({
  sections: new Set([ITEM_TYPE.TASK, ITEM_TYPE.ERRAND, ITEM_TYPE.LINK]),
  listId: null,
  tag: null,
  priority: null,
  status: 'all', // 'all' | 'incomplete' | 'completed'
  smartList: null
})

function matchesSmartList(item, smartList, referenceDate) {
  if (!smartList) return true
  if (!item.dueDate) return false
  if (smartList === SMART_LIST.TODAY) return isToday(item.dueDate, referenceDate)
  if (smartList === SMART_LIST.TOMORROW) return isTomorrow(item.dueDate, referenceDate)
  if (smartList === SMART_LIST.NEXT_7_DAYS) return isWithinNextDays(item.dueDate, 7, referenceDate)
  return true
}

/** Splits a list of items/habits into active vs. completed, for the collapsible "Completed" section. */
export function splitCompleted(entries, isCompleteFn) {
  const active = []
  const completed = []
  for (const entry of entries) {
    ;(isCompleteFn(entry) ? completed : active).push(entry)
  }
  return { active, completed }
}

/** Filters Task/Errand/Link items according to the active filter state. */
export function getVisibleItems(items, filters, referenceDate = new Date()) {
  return items.filter((item) => {
    if (!filters.sections.has(item.type)) return false
    if (filters.listId && item.listId !== filters.listId) return false
    if (filters.tag && !item.tags.includes(filters.tag)) return false
    if (filters.priority && item.priority !== filters.priority) return false
    if (filters.status === 'incomplete' && item.completed) return false
    if (filters.status === 'completed' && !item.completed) return false
    if (!matchesSmartList(item, filters.smartList, referenceDate)) return false
    return true
  })
}

/** Filters Habits according to the active filter state (list/priority/smartList don't apply). */
export function getVisibleHabits(habits, filters, referenceDate = new Date()) {
  if (!filters.sections.has('habit')) return []
  const today = todayISODate(referenceDate)
  return habits.filter((habit) => {
    if (filters.tag && !habit.tags.includes(filters.tag)) return false
    const checkedInToday = hasCheckedInOn(habit, today)
    if (filters.status === 'incomplete' && checkedInToday) return false
    if (filters.status === 'completed' && !checkedInToday) return false
    return true
  })
}

export function groupItemsByDueDate(items, referenceDate = new Date()) {
  const groups = { overdue: [], today: [], tomorrow: [], upcoming: [], noDate: [] }
  for (const item of items) {
    if (!item.dueDate) {
      groups.noDate.push(item)
    } else if (!item.completed && isOverdueDate(item.dueDate, referenceDate)) {
      groups.overdue.push(item)
    } else if (isToday(item.dueDate, referenceDate)) {
      groups.today.push(item)
    } else if (isTomorrow(item.dueDate, referenceDate)) {
      groups.tomorrow.push(item)
    } else {
      groups.upcoming.push(item)
    }
  }
  return groups
}

export function groupItemsByPriority(items) {
  const groups = { high: [], medium: [], low: [], none: [] }
  for (const item of items) {
    groups[item.priority ?? 'none'].push(item)
  }
  return groups
}

export function sortByOrder(items) {
  return [...items].sort((a, b) => a.order - b.order)
}

export function sortByPriority(items) {
  return [...items].sort(
    (a, b) => PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority)
  )
}

/** Aggregates every distinct tag across items + habits, for the sidebar tag list. */
export function collectAllTags(items, habits) {
  const set = new Set()
  for (const item of items) item.tags.forEach((t) => set.add(t))
  for (const habit of habits) habit.tags.forEach((t) => set.add(t))
  return Array.from(set).sort()
}

export function countBySmartList(items, referenceDate = new Date()) {
  const taskLike = items.filter((i) => i.type === ITEM_TYPE.TASK || i.type === ITEM_TYPE.ERRAND)
  return {
    [SMART_LIST.TODAY]: taskLike.filter((i) => !i.completed && i.dueDate && isToday(i.dueDate, referenceDate)).length,
    [SMART_LIST.TOMORROW]: taskLike.filter((i) => !i.completed && i.dueDate && isTomorrow(i.dueDate, referenceDate)).length,
    [SMART_LIST.NEXT_7_DAYS]: taskLike.filter((i) => !i.completed && i.dueDate && isWithinNextDays(i.dueDate, 7, referenceDate)).length
  }
}

export function countByList(items, listId) {
  return items.filter((i) => i.listId === listId && !i.completed).length
}

export function countBySection(items, habits, type) {
  if (type === 'habit') return habits.length
  return items.filter((i) => i.type === type && !i.completed).length
}
