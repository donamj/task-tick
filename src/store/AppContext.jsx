import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { appReducer } from './reducer.js'
import { initialState as defaultState } from './initialState.js'
import { loadPersisted, savePersisted } from './persistence.js'
import { fetchCloudState, saveCloudState } from './cloudSync.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { DEFAULT_FILTERS } from '../logic/filtering.js'
import { hasCheckedInOn, toggleCheckIn, todayISO } from '../models/habitModel.js'

const AppStateContext = createContext(null)
const AppDispatchContext = createContext(null)

/** Merges anything saved in localStorage on top of the empty default state. */
function buildInitialState() {
  const persisted = loadPersisted()
  if (!persisted) return defaultState

  return {
    ...defaultState,
    items: persisted.items ?? [],
    habits: persisted.habits ?? [],
    lists: persisted.lists ?? [],
    folders: persisted.folders ?? [],
    sections: persisted.sections ?? [],
    theme: persisted.theme ?? 'light',
    fontId: persisted.fontId ?? defaultState.fontId,
    fontSizeId: persisted.fontSizeId ?? defaultState.fontSizeId,
    filters: {
      ...defaultState.filters,
      sections: new Set(defaultState.filters.sections),
      listId: null
    }
  }
}

/** The subset of state that gets persisted (locally and to the cloud, when signed in). */
function pickPersistedFields(state) {
  return {
    items: state.items,
    habits: state.habits,
    lists: state.lists,
    folders: state.folders,
    sections: state.sections,
    theme: state.theme,
    fontId: state.fontId,
    fontSizeId: state.fontSizeId
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, buildInitialState)
  const { user, configured } = useAuth()
  const cloudSaveTimer = useRef(null)
  const hasHydratedFor = useRef(null)

  // Always keep a local copy — this is the offline/no-account fallback and
  // also acts as a fast local cache even when signed in.
  useEffect(() => {
    savePersisted(pickPersistedFields(state))
  }, [state.items, state.habits, state.lists, state.folders, state.sections, state.theme, state.fontId, state.fontSizeId])

  // On sign-in, pull down whatever's saved in the cloud for this user. If
  // nothing's there yet (first sign-in on any device), seed the cloud row
  // with whatever's currently local so it isn't lost.
  useEffect(() => {
    if (!configured || !user || hasHydratedFor.current === user.id) return
    hasHydratedFor.current = user.id
    let cancelled = false
    fetchCloudState(user.id).then((cloud) => {
      if (cancelled) return
      if (cloud) {
        dispatch({ type: 'HYDRATE_STATE', payload: cloud })
      } else {
        saveCloudState(user.id, pickPersistedFields(state))
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, user?.id])

  // Debounced push to the cloud on every change, while signed in.
  useEffect(() => {
    if (!configured || !user) return
    clearTimeout(cloudSaveTimer.current)
    cloudSaveTimer.current = setTimeout(() => {
      saveCloudState(user.id, pickPersistedFields(state))
    }, 800)
    return () => clearTimeout(cloudSaveTimer.current)
  }, [
    configured,
    user?.id,
    state.items,
    state.habits,
    state.lists,
    state.folders,
    state.sections,
    state.theme,
    state.fontId,
    state.fontSizeId
  ])

  const actions = useMemo(
    () => ({
      addItem: (item) => dispatch({ type: 'ADD_ITEM', item }),
      updateItem: (id, changes) => dispatch({ type: 'UPDATE_ITEM', id, changes }),
      deleteItem: (id) => dispatch({ type: 'DELETE_ITEM', id }),
      toggleItemComplete: (id) => dispatch({ type: 'TOGGLE_ITEM_COMPLETE', id }),
      toggleSubtask: (itemId, subtaskId) => dispatch({ type: 'TOGGLE_SUBTASK', itemId, subtaskId }),
      reorderItems: (orderedIds) => dispatch({ type: 'REORDER_ITEMS', orderedIds }),
      moveItemToSection: (itemId, sectionId, order) => dispatch({ type: 'MOVE_ITEM_TO_SECTION', itemId, sectionId, order }),
      addList: (list) => dispatch({ type: 'ADD_LIST', list }),
      updateList: (id, changes) => dispatch({ type: 'UPDATE_LIST', id, changes }),
      toggleArchiveList: (id) => dispatch({ type: 'TOGGLE_ARCHIVE_LIST', id }),
      deleteList: (id) => dispatch({ type: 'DELETE_LIST', id }),
      addFolder: (folder) => dispatch({ type: 'ADD_FOLDER', folder }),
      updateFolder: (id, changes) => dispatch({ type: 'UPDATE_FOLDER', id, changes }),
      toggleArchiveFolder: (id) => dispatch({ type: 'TOGGLE_ARCHIVE_FOLDER', id }),
      deleteFolder: (id) => dispatch({ type: 'DELETE_FOLDER', id }),
      addSection: (section) => dispatch({ type: 'ADD_SECTION', section }),
      updateSection: (id, changes) => dispatch({ type: 'UPDATE_SECTION', id, changes }),
      toggleArchiveSection: (id) => dispatch({ type: 'TOGGLE_ARCHIVE_SECTION', id }),
      deleteSection: (id) => dispatch({ type: 'DELETE_SECTION', id }),
      addHabit: (habit) => dispatch({ type: 'ADD_HABIT', habit }),
      updateHabit: (id, changes) => dispatch({ type: 'UPDATE_HABIT', id, changes }),
      deleteHabit: (id) => dispatch({ type: 'DELETE_HABIT', id }),
      toggleHabitCheckIn: (habit, iso = todayISO()) =>
        dispatch({ type: 'TOGGLE_HABIT_CHECKIN', id: habit.id, checkIns: toggleCheckIn(habit, iso) }),
      setFilters: (changes) => dispatch({ type: 'SET_FILTERS', changes }),
      toggleSection: (section) => dispatch({ type: 'TOGGLE_SECTION', section }),
      setOnlySection: (section) => dispatch({ type: 'SET_ONLY_SECTION', section }),
      setOnlyList: (listId) => dispatch({ type: 'SET_ONLY_LIST', listId }),
      setListLayout: (listLayout) => dispatch({ type: 'SET_LIST_LAYOUT', listLayout }),
      setShowArchived: (showArchived) => dispatch({ type: 'SET_SHOW_ARCHIVED', showArchived }),
      setSmartList: (smartList) => dispatch({ type: 'SET_SMART_LIST', smartList }),
      resetFilters: () => dispatch({ type: 'RESET_FILTERS', defaultFilters: DEFAULT_FILTERS }),
      setViewMode: (viewMode) => dispatch({ type: 'SET_VIEW_MODE', viewMode }),
      setGroupBy: (groupBy) => dispatch({ type: 'SET_GROUP_BY', groupBy }),
      setSelectedItem: (id) => dispatch({ type: 'SET_SELECTED_ITEM', id }),
      setFocusItem: (id) => dispatch({ type: 'SET_FOCUS_ITEM', id }),
      setTheme: (theme) => dispatch({ type: 'SET_THEME', theme }),
      setFont: (fontId) => dispatch({ type: 'SET_FONT', fontId }),
      setFontSize: (fontSizeId) => dispatch({ type: 'SET_FONT_SIZE', fontSizeId })
    }),
    []
  )

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={actions}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used within AppProvider')
  return ctx
}

export function useAppActions() {
  const ctx = useContext(AppDispatchContext)
  if (!ctx) throw new Error('useAppActions must be used within AppProvider')
  return ctx
}

export { hasCheckedInOn }
