import { createId } from './id.js'
// Shared "item" data model. Tasks, Errands, and Links are all Items that
// differ only in `type` plus a small set of type-specific fields. Keeping
// this framework-agnostic (no React imports) means the same shape and
// helpers can be reused if the UI layer is later swapped for React Native.

export const ITEM_TYPE = Object.freeze({
  TASK: 'task',
  ERRAND: 'errand',
  LINK: 'link',
  NOTE: 'note'
})

export const PRIORITY = Object.freeze({
  NONE: 'none',
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
})

export const PRIORITY_ORDER = [PRIORITY.HIGH, PRIORITY.MEDIUM, PRIORITY.LOW, PRIORITY.NONE]

export const RECURRENCE = Object.freeze({
  NONE: 'none',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
  CUSTOM: 'custom'
})


/**
 * Creates a subtask entry.
 */
export function createSubtask({ title, completed = false } = {}) {
  return {
    id: createId('sub'),
    title: title ?? '',
    completed
  }
}

/**
 * Creates a shared Item (Task, Errand, or Link).
 * Fields that don't apply to a given type are simply left at their defaults.
 */
export function createItem({
  type = ITEM_TYPE.TASK,
  title = '',
  notes = '',
  listId = null,
  sectionId = null, // which list-section (kanban column) this item sits in, if any
  tags = [],
  priority = PRIORITY.NONE,
  dueDate = null, // ISO date string, e.g. '2026-07-24'
  dueTime = null, // 'HH:mm', optional
  completed = false,
  subtasks = [],
  recurrence = RECURRENCE.NONE,
  recurrenceInterval = null, // used when recurrence === CUSTOM, e.g. { every: 3, unit: 'day' }
  order = 0,
  // Errand-specific
  location = null,
  // Link-specific
  url = null,
  favicon = null,
  createdAt = new Date().toISOString()
} = {}) {
  return {
    id: createId(type),
    type,
    title,
    notes,
    listId,
    sectionId,
    tags,
    priority,
    dueDate,
    dueTime,
    completed,
    subtasks,
    recurrence,
    recurrenceInterval,
    order,
    location,
    url,
    favicon,
    createdAt
  }
}

/** Progress fraction for an item's subtasks, e.g. "2/5". Returns null if no subtasks. */
export function getSubtaskProgress(item) {
  if (!item.subtasks || item.subtasks.length === 0) return null
  const total = item.subtasks.length
  const done = item.subtasks.filter((s) => s.completed).length
  return { done, total, label: `${done}/${total}` }
}

export function isOverdue(item, referenceDate = new Date()) {
  if (!item.dueDate || item.completed) return false
  const due = new Date(item.dueDate + (item.dueTime ? `T${item.dueTime}` : 'T23:59:59'))
  return due.getTime() < referenceDate.getTime()
}

export function comparePriority(a, b) {
  return PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority)
}
