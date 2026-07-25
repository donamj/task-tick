import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Kanban, List as ListIcon, Plus, Timer } from 'lucide-react'
import { useAppActions, useAppState } from './store/AppContext.jsx'
import {
  collectAllTags,
  countByList,
  countBySection,
  countBySmartList,
  getVisibleHabits,
  getVisibleItems,
  SMART_LIST
} from './logic/filtering.js'
import { applyFontOption, applyFontSizeOption } from './logic/fontOptions.js'
import { ITEM_TYPE } from './models/itemModel.js'
import { createSection } from './models/listModel.js'
import Sidebar from './components/Sidebar.jsx'
import BottomTabBar from './components/BottomTabBar.jsx'
import MoreSheet from './components/MoreSheet.jsx'
import FilterBar from './components/FilterBar.jsx'
import QuickAddBar from './components/QuickAddBar.jsx'
import TaskList from './components/TaskList.jsx'
import LinkList from './components/LinkList.jsx'
import HabitList from './components/HabitList.jsx'
import NoteList from './components/NoteList.jsx'
import KanbanBoard from './components/KanbanBoard.jsx'
import CalendarView from './components/CalendarView.jsx'
import FocusView from './components/FocusView.jsx'
import ItemDetailPanel from './components/ItemDetailPanel.jsx'
import HabitDetailPanel from './components/HabitDetailPanel.jsx'
import CreateItemModal from './components/CreateItemModal.jsx'
import SettingsModal from './components/SettingsModal.jsx'

const SMART_LIST_LABELS = {
  [SMART_LIST.TODAY]: 'Today',
  [SMART_LIST.TOMORROW]: 'Tomorrow',
  [SMART_LIST.NEXT_7_DAYS]: 'Next 7 Days'
}
const SECTION_LABELS = { task: 'Tasks', habit: 'Habits', link: 'Links', errand: 'Errands', note: 'Notes' }
const SECTION_ORDER = ['task', 'errand', 'link', 'note', 'habit']

export default function AppShell() {
  const state = useAppState()
  const actions = useAppActions()
  const [moreOpen, setMoreOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
  }, [state.theme])

  useEffect(() => {
    applyFontOption(state.fontId)
  }, [state.fontId])

  useEffect(() => {
    applyFontSizeOption(state.fontSizeId)
  }, [state.fontSizeId])

  const visibleItems = useMemo(() => getVisibleItems(state.items, state.filters), [state.items, state.filters])
  const visibleHabits = useMemo(() => getVisibleHabits(state.habits, state.filters), [state.habits, state.filters])
  const tags = useMemo(() => collectAllTags(state.items, state.habits), [state.items, state.habits])

  const smartCounts = useMemo(() => countBySmartList(state.items), [state.items])
  const sectionCounts = useMemo(
    () => ({
      task: countBySection(state.items, state.habits, 'task'),
      habit: countBySection(state.items, state.habits, 'habit'),
      link: countBySection(state.items, state.habits, 'link'),
      errand: countBySection(state.items, state.habits, 'errand'),
      note: countBySection(state.items, state.habits, 'note')
    }),
    [state.items, state.habits]
  )
  const listCounts = useMemo(() => {
    const map = {}
    for (const l of state.lists) map[l.id] = countByList(state.items, l.id)
    return map
  }, [state.items, state.lists])

  const selectedItem = state.items.find((i) => i.id === state.selectedItemId) ?? null
  const selectedHabit = state.habits.find((h) => h.id === state.selectedItemId) ?? null
  const focusItem = state.items.find((i) => i.id === state.focusItemId) ?? null
  const currentList = state.filters.listId ? state.lists.find((l) => l.id === state.filters.listId) : null

  const activeSections = SECTION_ORDER.filter((s) => state.filters.sections.has(s))
  const mobileActiveSection = state.filters.sections.size === 1 ? [...state.filters.sections][0] : null

  const headerTitle = currentList
    ? currentList.name
    : state.filters.smartList
    ? SMART_LIST_LABELS[state.filters.smartList]
    : state.filters.sections.size === 1
    ? SECTION_LABELS[[...state.filters.sections][0]]
    : 'All items'

  const effectiveListId = state.filters.listId
  const isNotesOnly = state.filters.sections.size === 1 && state.filters.sections.has(ITEM_TYPE.NOTE)
  const quickAddDefaultType = isNotesOnly
    ? ITEM_TYPE.NOTE
    : state.filters.sections.has(ITEM_TYPE.ERRAND) && !state.filters.sections.has(ITEM_TYPE.TASK)
    ? ITEM_TYPE.ERRAND
    : ITEM_TYPE.TASK

  const handleFocusOn = (id) => {
    actions.setFocusItem(id)
    actions.setSelectedItem(null)
  }

  const listSections = currentList ? state.sections.filter((s) => s.listId === currentList.id) : []
  const kanbanItems = currentList ? visibleItems.filter((i) => i.type !== 'link') : []

  return (
    <div className="flex h-screen bg-paper text-ink dark:bg-paper-dark dark:text-white/90">
      <Sidebar
        filters={state.filters}
        lists={state.lists}
        folders={state.folders}
        tags={tags}
        smartCounts={smartCounts}
        sectionCounts={sectionCounts}
        listCounts={listCounts}
        showArchived={state.showArchived}
        onSetSmartList={actions.setSmartList}
        onSetOnlySection={actions.setOnlySection}
        onSetOnlyList={actions.setOnlyList}
        onSetFilters={actions.setFilters}
        onAddList={actions.addList}
        onUpdateList={actions.updateList}
        onDeleteList={actions.deleteList}
        onToggleArchiveList={actions.toggleArchiveList}
        onAddFolder={actions.addFolder}
        onUpdateFolder={actions.updateFolder}
        onDeleteFolder={actions.deleteFolder}
        onToggleArchiveFolder={actions.toggleArchiveFolder}
        onSetShowArchived={actions.setShowArchived}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-0">
        <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
          <header className="mb-5 flex items-center justify-between">
            <h1 className="font-display text-2xl font-medium tracking-tight text-ink dark:text-white/90">
              {headerTitle}
            </h1>
            <div className="flex items-center gap-2">
              {state.viewMode === 'list' && !currentList && (
                <select
                  value={state.groupBy}
                  onChange={(e) => actions.setGroupBy(e.target.value)}
                  className="hidden rounded-full border border-paper-dim bg-transparent px-2.5 py-1 font-mono text-[13px] outline-none dark:border-white/15 sm:block"
                >
                  <option value="dueDate">Group: due date</option>
                  <option value="priority">Group: priority</option>
                </select>
              )}
              {state.viewMode === 'list' && currentList && (
                <div className="flex rounded-full border border-paper-dim p-0.5 dark:border-white/10">
                  <button
                    onClick={() => actions.setListLayout('list')}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                      state.listLayout === 'list' ? 'bg-pine-600 text-paper' : 'text-ink-faint'
                    }`}
                  >
                    <ListIcon size={14} /> List
                  </button>
                  <button
                    onClick={() => actions.setListLayout('kanban')}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                      state.listLayout === 'kanban' ? 'bg-pine-600 text-paper' : 'text-ink-faint'
                    }`}
                  >
                    <Kanban size={14} /> Kanban
                  </button>
                </div>
              )}
              <div className="hidden rounded-full border border-paper-dim p-0.5 md:flex dark:border-white/10">
                <button
                  onClick={() => actions.setViewMode('list')}
                  className={`rounded-full p-1.5 ${state.viewMode === 'list' ? 'bg-pine-600 text-paper' : 'text-ink-faint'}`}
                  aria-label="List view"
                >
                  <ListIcon size={16} />
                </button>
                <button
                  onClick={() => actions.setViewMode('calendar')}
                  className={`rounded-full p-1.5 ${state.viewMode === 'calendar' ? 'bg-pine-600 text-paper' : 'text-ink-faint'}`}
                  aria-label="Calendar view"
                >
                  <CalendarDays size={16} />
                </button>
                <button
                  onClick={() => actions.setViewMode('focus')}
                  className={`rounded-full p-1.5 ${state.viewMode === 'focus' ? 'bg-pine-600 text-paper' : 'text-ink-faint'}`}
                  aria-label="Focus view"
                >
                  <Timer size={16} />
                </button>
              </div>
            </div>
          </header>

          {state.viewMode !== 'focus' && (
            <FilterBar
              filters={state.filters}
              lists={state.lists}
              tags={tags}
              onToggleSection={actions.toggleSection}
              onSetFilters={actions.setFilters}
              onResetFilters={actions.resetFilters}
            />
          )}

          {state.viewMode === 'list' && currentList && state.listLayout === 'kanban' && (
            <>
              <QuickAddBar defaultType={ITEM_TYPE.TASK} listId={currentList.id} onAdd={actions.addItem} />
              <KanbanBoard
                items={kanbanItems}
                sections={listSections}
                onMoveItem={(itemId, sectionId) => actions.moveItemToSection(itemId, sectionId)}
                onAddSection={(name) => actions.addSection(createSection({ name, listId: currentList.id, order: listSections.length }))}
                onRenameSection={(id, name) => actions.updateSection(id, { name })}
                onDeleteSection={actions.deleteSection}
                onArchiveSection={actions.toggleArchiveSection}
                onOpen={actions.setSelectedItem}
                onToggleComplete={actions.toggleItemComplete}
              />
            </>
          )}

          {state.viewMode === 'list' && (!currentList || state.listLayout === 'list') && (
            <>
              <QuickAddBar defaultType={quickAddDefaultType} listId={effectiveListId} onAdd={actions.addItem} />

              {activeSections.map((section) => {
                if (section === 'link') {
                  const items = visibleItems.filter((i) => i.type === 'link')
                  return (
                    <section key={section} className="mb-6">
                      {activeSections.length > 1 && (
                        <h2 className="mb-2 font-display text-base text-ink-soft dark:text-white/60">Links</h2>
                      )}
                      <LinkList
                        items={items}
                        onToggleComplete={actions.toggleItemComplete}
                        onOpen={actions.setSelectedItem}
                        onDelete={actions.deleteItem}
                      />
                    </section>
                  )
                }
                if (section === 'habit') {
                  return (
                    <section key={section} className="mb-6">
                      {activeSections.length > 1 && (
                        <h2 className="mb-2 font-display text-base text-ink-soft dark:text-white/60">Habits</h2>
                      )}
                      <HabitList
                        habits={visibleHabits}
                        onToggleCheckIn={actions.toggleHabitCheckIn}
                        onOpen={actions.setSelectedItem}
                        onAddHabit={actions.addHabit}
                        onDeleteHabit={actions.deleteHabit}
                      />
                    </section>
                  )
                }
                if (section === 'note') {
                  const items = visibleItems.filter((i) => i.type === 'note')
                  return (
                    <section key={section} className="mb-6">
                      {activeSections.length > 1 && (
                        <h2 className="mb-2 font-display text-base text-ink-soft dark:text-white/60">Notes</h2>
                      )}
                      <NoteList
                        notes={items}
                        onOpen={actions.setSelectedItem}
                        onDelete={actions.deleteItem}
                        onAddNote={actions.addItem}
                      />
                    </section>
                  )
                }
                const items = visibleItems.filter((i) => i.type === section)
                return (
                  <section key={section} className="mb-6">
                    {activeSections.length > 1 && (
                      <h2 className="mb-2 font-display text-base text-ink-soft dark:text-white/60">
                        {SECTION_LABELS[section]}
                      </h2>
                    )}
                    <TaskList
                      items={items}
                      groupBy={state.groupBy}
                      onToggleComplete={actions.toggleItemComplete}
                      onOpen={actions.setSelectedItem}
                      onDelete={actions.deleteItem}
                      onReorder={actions.reorderItems}
                    />
                  </section>
                )
              })}
            </>
          )}

          {state.viewMode === 'calendar' && (
            <CalendarView
              items={visibleItems.filter((i) => i.type !== 'link' && i.type !== 'note')}
              onOpen={actions.setSelectedItem}
            />
          )}

          {state.viewMode === 'focus' && (
            <FocusView
              item={focusItem}
              tasks={state.items.filter((i) => i.type === 'task')}
              onSelectTask={actions.setFocusItem}
              onToggleComplete={actions.toggleItemComplete}
            />
          )}
        </div>
      </main>

      {/* Floating create button */}
      <button
        onClick={() => setCreateOpen(true)}
        aria-label="Create new item"
        className="fixed bottom-20 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-pine-600 text-paper shadow-panel transition-transform hover:scale-105 hover:bg-pine-700 md:bottom-6"
      >
        <Plus size={24} />
      </button>

      <BottomTabBar
        activeSection={mobileActiveSection}
        onSelect={(section) => {
          actions.setOnlySection(section)
          actions.setViewMode('list')
        }}
        onMore={() => setMoreOpen(true)}
      />
      <MoreSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        onSetSmartList={actions.setSmartList}
        onSetViewMode={actions.setViewMode}
        onSetOnlySection={actions.setOnlySection}
        lists={state.lists}
        onSetOnlyList={actions.setOnlyList}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={state.theme}
        onSetTheme={actions.setTheme}
        fontId={state.fontId}
        onSetFont={actions.setFont}
        fontSizeId={state.fontSizeId}
        onSetFontSize={actions.setFontSize}
      />

      <CreateItemModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        lists={state.lists.filter((l) => !l.archived)}
        defaultListId={effectiveListId}
        onCreate={actions.addItem}
      />

      <ItemDetailPanel
        item={selectedItem}
        lists={state.lists}
        onClose={() => actions.setSelectedItem(null)}
        onUpdate={actions.updateItem}
        onDelete={(id) => {
          actions.deleteItem(id)
          actions.setSelectedItem(null)
        }}
        onToggleSubtask={actions.toggleSubtask}
        onFocus={handleFocusOn}
      />
      <HabitDetailPanel
        habit={selectedHabit}
        onClose={() => actions.setSelectedItem(null)}
        onUpdate={actions.updateHabit}
        onDelete={(id) => {
          actions.deleteHabit(id)
          actions.setSelectedItem(null)
        }}
      />
    </div>
  )
}
