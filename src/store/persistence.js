// Thin localStorage wrapper. Kept separate from the reducer/store so the
// persistence mechanism can be swapped (e.g. for a real backend) without
// touching state-management code.

const STORAGE_KEY = 'tasktick:v1'

export function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function savePersisted(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage can fail (quota, private browsing, etc.) — fail silently
    // rather than crashing the app over a save.
  }
}
