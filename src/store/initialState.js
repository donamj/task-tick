import { DEFAULT_FILTERS } from '../logic/filtering.js'
import { DEFAULT_FONT_ID, DEFAULT_FONT_SIZE_ID } from '../logic/fontOptions.js'

export const initialState = {
  items: [],
  habits: [],
  lists: [],
  folders: [],
  sections: [], // list "sections" / kanban columns, scoped by listId
  filters: {
    ...DEFAULT_FILTERS,
    sections: new Set(DEFAULT_FILTERS.sections),
    listId: null
  },
  viewMode: 'list', // 'list' | 'calendar' | 'focus'
  listLayout: 'list', // 'list' | 'kanban' — only relevant when a single list is active
  groupBy: 'dueDate', // 'dueDate' | 'priority'
  selectedItemId: null,
  focusItemId: null,
  theme: 'light', // 'light' | 'dark'
  fontId: DEFAULT_FONT_ID,
  fontSizeId: DEFAULT_FONT_SIZE_ID,
  showArchived: false
}
