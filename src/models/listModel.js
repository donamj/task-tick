import { createId } from './id.js'

export function createList({ name = '', color = '#2F6FD9', folderId = null, archived = false } = {}) {
  return { id: createId('list'), name, color, folderId, archived }
}

export function createFolder({ name = '', archived = false } = {}) {
  return { id: createId('folder'), name, archived }
}

/** A section is a kanban column / grouping within a single list. */
export function createSection({ name = '', listId, order = 0, archived = false } = {}) {
  return { id: createId('section'), name, listId, order, archived }
}
