import { addDays } from '../logic/dateHelpers.js'
import { RECURRENCE } from '../models/itemModel.js'

function advanceRecurrence(item) {
  if (!item.dueDate || item.recurrence === RECURRENCE.NONE) return null
  let nextDue = null
  if (item.recurrence === RECURRENCE.DAILY) nextDue = addDays(item.dueDate, 1)
  else if (item.recurrence === RECURRENCE.WEEKLY) nextDue = addDays(item.dueDate, 7)
  else if (item.recurrence === RECURRENCE.MONTHLY) {
    const d = new Date(item.dueDate + 'T00:00:00')
    d.setMonth(d.getMonth() + 1)
    nextDue = d.toISOString().slice(0, 10)
  } else if (item.recurrence === RECURRENCE.YEARLY) {
    const d = new Date(item.dueDate + 'T00:00:00')
    d.setFullYear(d.getFullYear() + 1)
    nextDue = d.toISOString().slice(0, 10)
  } else if (item.recurrence === RECURRENCE.CUSTOM && item.recurrenceInterval) {
    const { every, unit } = item.recurrenceInterval
    if (unit === 'month') {
      const d = new Date(item.dueDate + 'T00:00:00')
      d.setMonth(d.getMonth() + every)
      nextDue = d.toISOString().slice(0, 10)
    } else if (unit === 'week') {
      nextDue = addDays(item.dueDate, every * 7)
    } else {
      nextDue = addDays(item.dueDate, every)
    }
  }
  if (!nextDue) return null
  return {
    ...item,
    dueDate: nextDue,
    completed: false,
    subtasks: item.subtasks.map((s) => ({ ...s, completed: false }))
  }
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [action.item, ...state.items] }

    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map((it) => (it.id === action.id ? { ...it, ...action.changes } : it))
      }

    case 'DELETE_ITEM':
      return { ...state, items: state.items.filter((it) => it.id !== action.id) }

    case 'TOGGLE_ITEM_COMPLETE': {
      const target = state.items.find((it) => it.id === action.id)
      if (!target) return state
      const willComplete = !target.completed
      let items = state.items.map((it) =>
        it.id === action.id ? { ...it, completed: willComplete } : it
      )
      // Recurring tasks spawn their next occurrence on completion.
      if (willComplete) {
        const next = advanceRecurrence(target)
        if (next) items = [{ ...next, id: `${target.id}_${Date.now()}` }, ...items]
      }
      return { ...state, items }
    }

    case 'TOGGLE_SUBTASK':
      return {
        ...state,
        items: state.items.map((it) =>
          it.id === action.itemId
            ? {
                ...it,
                subtasks: it.subtasks.map((s) =>
                  s.id === action.subtaskId ? { ...s, completed: !s.completed } : s
                )
              }
            : it
        )
      }

    case 'REORDER_ITEMS': {
      // action.orderedIds is the new order for a specific subset (e.g. one group);
      // we only touch the `order` field of items in that subset.
      const orderMap = new Map(action.orderedIds.map((id, idx) => [id, idx]))
      return {
        ...state,
        items: state.items.map((it) =>
          orderMap.has(it.id) ? { ...it, order: orderMap.get(it.id) } : it
        )
      }
    }

    case 'MOVE_ITEM_TO_SECTION':
      return {
        ...state,
        items: state.items.map((it) =>
          it.id === action.itemId ? { ...it, sectionId: action.sectionId, order: action.order ?? it.order } : it
        )
      }

    case 'ADD_LIST':
      return { ...state, lists: [...state.lists, action.list] }

    case 'UPDATE_LIST':
      return {
        ...state,
        lists: state.lists.map((l) => (l.id === action.id ? { ...l, ...action.changes } : l))
      }

    case 'TOGGLE_ARCHIVE_LIST':
      return {
        ...state,
        lists: state.lists.map((l) => (l.id === action.id ? { ...l, archived: !l.archived } : l))
      }

    case 'DELETE_LIST': {
      // Reassign that list's items to "no list" instead of orphaning them.
      const items = state.items.map((it) =>
        it.listId === action.id ? { ...it, listId: null, sectionId: null } : it
      )
      const sections = state.sections.filter((s) => s.listId !== action.id)
      const lists = state.lists.filter((l) => l.id !== action.id)
      const filters = state.filters.listId === action.id ? { ...state.filters, listId: null } : state.filters
      return { ...state, items, sections, lists, filters }
    }

    case 'ADD_FOLDER':
      return { ...state, folders: [...state.folders, action.folder] }

    case 'UPDATE_FOLDER':
      return {
        ...state,
        folders: state.folders.map((f) => (f.id === action.id ? { ...f, ...action.changes } : f))
      }

    case 'TOGGLE_ARCHIVE_FOLDER':
      return {
        ...state,
        folders: state.folders.map((f) => (f.id === action.id ? { ...f, archived: !f.archived } : f))
      }

    case 'DELETE_FOLDER': {
      // Lists inside the folder become standalone rather than being deleted.
      const lists = state.lists.map((l) => (l.folderId === action.id ? { ...l, folderId: null } : l))
      return { ...state, lists, folders: state.folders.filter((f) => f.id !== action.id) }
    }

    case 'ADD_SECTION':
      return { ...state, sections: [...state.sections, action.section] }

    case 'UPDATE_SECTION':
      return {
        ...state,
        sections: state.sections.map((s) => (s.id === action.id ? { ...s, ...action.changes } : s))
      }

    case 'TOGGLE_ARCHIVE_SECTION':
      return {
        ...state,
        sections: state.sections.map((s) => (s.id === action.id ? { ...s, archived: !s.archived } : s))
      }

    case 'DELETE_SECTION': {
      const items = state.items.map((it) => (it.sectionId === action.id ? { ...it, sectionId: null } : it))
      return { ...state, items, sections: state.sections.filter((s) => s.id !== action.id) }
    }

    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.habit] }

    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map((h) => (h.id === action.id ? { ...h, ...action.changes } : h))
      }

    case 'DELETE_HABIT':
      return { ...state, habits: state.habits.filter((h) => h.id !== action.id) }

    case 'TOGGLE_HABIT_CHECKIN':
      return {
        ...state,
        habits: state.habits.map((h) => (h.id === action.id ? { ...h, checkIns: action.checkIns } : h))
      }

    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.changes } }

    case 'TOGGLE_SECTION': {
      const sections = new Set(state.filters.sections)
      if (sections.has(action.section)) sections.delete(action.section)
      else sections.add(action.section)
      return { ...state, filters: { ...state.filters, sections } }
    }

    case 'SET_ONLY_SECTION':
      return {
        ...state,
        filters: { ...state.filters, sections: new Set([action.section]), smartList: null, listId: null },
        listLayout: 'list'
      }

    case 'SET_ONLY_LIST':
      return {
        ...state,
        filters: {
          ...state.filters,
          listId: action.listId,
          smartList: null,
          sections: new Set(['task', 'errand', 'link'])
        }
      }

    case 'SET_SMART_LIST':
      return {
        ...state,
        filters: {
          ...state.filters,
          smartList: action.smartList,
          sections: new Set(['task', 'errand']),
          listId: null
        }
      }

    case 'SET_LIST_LAYOUT':
      return { ...state, listLayout: action.listLayout }

    case 'SET_SHOW_ARCHIVED':
      return { ...state, showArchived: action.showArchived }

    case 'RESET_FILTERS':
      return {
        ...state,
        filters: { ...action.defaultFilters, sections: new Set(action.defaultFilters.sections) }
      }

    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.viewMode }

    case 'SET_GROUP_BY':
      return { ...state, groupBy: action.groupBy }

    case 'SET_SELECTED_ITEM':
      return { ...state, selectedItemId: action.id }

    case 'SET_FOCUS_ITEM':
      return { ...state, focusItemId: action.id, viewMode: 'focus' }

    case 'SET_THEME':
      return { ...state, theme: action.theme }

    case 'SET_FONT':
      return { ...state, fontId: action.fontId }

    case 'SET_FONT_SIZE':
      return { ...state, fontSizeId: action.fontSizeId }

    case 'HYDRATE_STATE':
      return {
        ...state,
        items: action.payload.items ?? [],
        habits: action.payload.habits ?? [],
        lists: action.payload.lists ?? [],
        folders: action.payload.folders ?? [],
        sections: action.payload.sections ?? [],
        theme: action.payload.theme ?? state.theme,
        fontId: action.payload.fontId ?? state.fontId,
        fontSizeId: action.payload.fontSizeId ?? state.fontSizeId
      }

    default:
      return state
  }
}
