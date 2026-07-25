/** Generates a unique-enough id that doesn't rely on an in-memory counter,
 * so ids stay unique even after a reload restores persisted data (a
 * restarted counter would otherwise collide with existing ids). */
export function createId(prefix) {
  const time = Date.now().toString(36)
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${time}${rand}`
}
