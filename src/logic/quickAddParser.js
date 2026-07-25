// Parses a single free-text quick-add line into structured item fields.
// e.g. "Call dentist tomorrow 3pm #health !high"
//   -> { title: 'Call dentist', dueDate: <tomorrow>, dueTime: '15:00',
//        tags: ['health'], priority: 'high' }
//
// Pure function, no React, so it's trivial to unit test and reuse.

import { addDays, todayISO } from './dateHelpers.js'

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function nextWeekday(targetDow, referenceDate = new Date()) {
  const today = new Date(referenceDate)
  today.setHours(0, 0, 0, 0)
  const currentDow = today.getDay()
  let delta = targetDow - currentDow
  if (delta <= 0) delta += 7
  return addDays(todayISO(referenceDate), delta)
}

function extractPriority(text) {
  // Explicit words first: !high / !medium / !low / !none
  const wordMatch = text.match(/!(high|medium|low|none)\b/i)
  if (wordMatch) {
    return { priority: wordMatch[1].toLowerCase(), text: text.replace(wordMatch[0], '') }
  }
  // Shorthand: !!! = high, !! = medium, ! = low (longest run wins)
  const bangMatch = text.match(/(!{1,3})(?!\w)/)
  if (bangMatch) {
    const level = bangMatch[1].length === 3 ? 'high' : bangMatch[1].length === 2 ? 'medium' : 'low'
    return { priority: level, text: text.replace(bangMatch[0], '') }
  }
  return { priority: null, text }
}

function extractTags(text) {
  const tags = []
  const cleaned = text.replace(/#(\w+)/g, (_, tag) => {
    tags.push(tag.toLowerCase())
    return ''
  })
  return { tags, text: cleaned }
}

function extractTime(text, referenceDate) {
  // Matches "3pm", "3:30pm", "15:00", "9 am"
  const match = text.match(/\b(\d{1,2})(:(\d{2}))?\s?(am|pm)\b/i) || text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/)
  if (!match) return { dueTime: null, text }

  let hours, minutes
  if (match[4]) {
    // 12-hour format with am/pm
    hours = parseInt(match[1], 10) % 12
    minutes = match[3] ? parseInt(match[3], 10) : 0
    if (match[4].toLowerCase() === 'pm') hours += 12
  } else {
    hours = parseInt(match[1], 10)
    minutes = parseInt(match[2], 10)
  }
  const dueTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  return { dueTime, text: text.replace(match[0], '') }
}

function extractDate(text, referenceDate) {
  const lower = text.toLowerCase()

  if (/\btoday\b/.test(lower)) {
    return { dueDate: todayISO(referenceDate), text: text.replace(/\btoday\b/i, '') }
  }
  if (/\btomorrow\b/.test(lower)) {
    return { dueDate: addDays(todayISO(referenceDate), 1), text: text.replace(/\btomorrow\b/i, '') }
  }
  if (/\bnext week\b/.test(lower)) {
    return { dueDate: addDays(todayISO(referenceDate), 7), text: text.replace(/\bnext week\b/i, '') }
  }

  const nextWeekdayMatch = lower.match(new RegExp(`\\bnext (${WEEKDAYS.join('|')})\\b`))
  if (nextWeekdayMatch) {
    const dow = WEEKDAYS.indexOf(nextWeekdayMatch[1])
    const iso = nextWeekday(dow, referenceDate)
    return { dueDate: addDays(iso, 7), text: text.replace(nextWeekdayMatch[0], '') }
  }

  const weekdayMatch = lower.match(new RegExp(`\\b(${WEEKDAYS.join('|')})\\b`))
  if (weekdayMatch) {
    const dow = WEEKDAYS.indexOf(weekdayMatch[1])
    return { dueDate: nextWeekday(dow, referenceDate), text: text.replace(new RegExp(weekdayMatch[1], 'i'), '') }
  }

  // ISO-ish explicit date: 2026-08-15 or 8/15
  const isoMatch = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)
  if (isoMatch) {
    return { dueDate: isoMatch[0], text: text.replace(isoMatch[0], '') }
  }
  const slashMatch = text.match(/\b(\d{1,2})\/(\d{1,2})\b/)
  if (slashMatch) {
    const year = referenceDate.getFullYear()
    const month = String(slashMatch[1]).padStart(2, '0')
    const day = String(slashMatch[2]).padStart(2, '0')
    return { dueDate: `${year}-${month}-${day}`, text: text.replace(slashMatch[0], '') }
  }

  return { dueDate: null, text }
}

export function parseQuickAdd(raw, referenceDate = new Date()) {
  let text = raw

  const priorityResult = extractPriority(text)
  text = priorityResult.text

  const tagResult = extractTags(text)
  text = tagResult.text

  const timeResult = extractTime(text, referenceDate)
  text = timeResult.text

  const dateResult = extractDate(text, referenceDate)
  text = dateResult.text

  const title = text.replace(/\s{2,}/g, ' ').trim()

  // Detect a bare URL -> this is really a Link, not a Task.
  const urlMatch = raw.match(/https?:\/\/\S+/)

  return {
    title: title || raw.trim(),
    dueDate: dateResult.dueDate,
    dueTime: timeResult.dueTime,
    tags: tagResult.tags,
    priority: priorityResult.priority ?? 'none',
    detectedUrl: urlMatch ? urlMatch[0] : null
  }
}
