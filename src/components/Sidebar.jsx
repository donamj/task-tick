import { useState } from 'react'
import {
  CalendarDays,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FolderPlus,
  Inbox,
  Link2,
  ListPlus,
  MapPin,
  Repeat,
  Settings,
  StickyNote,
  Tag
} from 'lucide-react'
import { SMART_LIST } from '../logic/filtering.js'
import { createList, createFolder } from '../models/listModel.js'
import RowMenu from './RowMenu.jsx'

const SMART_LISTS = [
  { key: SMART_LIST.TODAY, label: 'Today', icon: Inbox },
  { key: SMART_LIST.TOMORROW, label: 'Tomorrow', icon: CalendarDays },
  { key: SMART_LIST.NEXT_7_DAYS, label: 'Next 7 Days', icon: CalendarDays }
]

const SECTIONS = [
  { key: 'task', label: 'Tasks', icon: CheckSquare },
  { key: 'habit', label: 'Habits', icon: Repeat },
  { key: 'link', label: 'Links', icon: Link2 },
  { key: 'errand', label: 'Errands', icon: MapPin },
  { key: 'note', label: 'Notes', icon: StickyNote }
]

function NavRow({ icon: Icon, label, count, active, onClick, collapsed, dotColor, menu, renaming, onRenameSubmit, renameValue, onRenameChange }) {
  if (renaming) {
    return (
      <div className="px-2.5 py-1">
        <input
          autoFocus
          value={renameValue}
          onChange={(e) => onRenameChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onRenameSubmit()}
          onBlur={onRenameSubmit}
          className="w-full rounded-[6px] border border-pine-500 bg-white/60 px-1.5 py-1 text-xs outline-none dark:bg-white/[0.05]"
        />
      </div>
    )
  }
  return (
    <div
      className={`group flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-sm transition-colors ${
        active ? 'bg-pine-600 text-paper' : 'text-ink-soft hover:bg-paper-dim dark:text-white/60 dark:hover:bg-white/10'
      }`}
    >
      <button onClick={onClick} title={collapsed ? label : undefined} className="flex min-w-0 flex-1 items-center gap-2.5">
        {dotColor ? (
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: dotColor }} />
        ) : (
          <Icon size={17} className="shrink-0" />
        )}
        {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{label}</span>}
      </button>
      {!collapsed && typeof count === 'number' && (
        <span className={`font-mono text-[13px] ${active ? 'text-paper/80' : 'text-ink-faint'}`}>{count}</span>
      )}
      {!collapsed && menu}
    </div>
  )
}

export default function Sidebar({
  filters,
  lists,
  folders,
  tags,
  smartCounts,
  sectionCounts,
  listCounts,
  showArchived,
  onSetSmartList,
  onSetOnlySection,
  onSetOnlyList,
  onSetFilters,
  onAddList,
  onUpdateList,
  onDeleteList,
  onToggleArchiveList,
  onAddFolder,
  onUpdateFolder,
  onDeleteFolder,
  onToggleArchiveFolder,
  onSetShowArchived,
  onOpenSettings
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [creating, setCreating] = useState(null) // 'list' | 'folder' | null
  const [newName, setNewName] = useState('')
  const [newFolderId, setNewFolderId] = useState('')
  const [collapsedFolders, setCollapsedFolders] = useState(new Set())
  const [renamingId, setRenamingId] = useState(null)
  const [renameValue, setRenameValue] = useState('')

  const visibleLists = lists.filter((l) => showArchived || !l.archived)
  const visibleFolders = folders.filter((f) => showArchived || !f.archived)
  const standaloneLists = visibleLists.filter((l) => !l.folderId)
  const hasArchived = lists.some((l) => l.archived) || folders.some((f) => f.archived)

  const submitCreate = () => {
    if (newName.trim()) {
      if (creating === 'folder') onAddFolder(createFolder({ name: newName.trim() }))
      else onAddList(createList({ name: newName.trim(), folderId: newFolderId || null }))
    }
    setNewName('')
    setNewFolderId('')
    setCreating(null)
  }

  const startRename = (id, currentName) => {
    setRenamingId(id)
    setRenameValue(currentName)
  }
  const submitRename = (isFolder) => {
    if (renameValue.trim()) {
      if (isFolder) onUpdateFolder(renamingId, { name: renameValue.trim() })
      else onUpdateList(renamingId, { name: renameValue.trim() })
    }
    setRenamingId(null)
  }

  const toggleFolderCollapsed = (id) => {
    setCollapsedFolders((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <aside
      className={`hidden shrink-0 flex-col border-r border-paper-dim bg-paper-dim/40 p-3 transition-all duration-200 dark:border-white/10 dark:bg-white/[0.02] md:flex ${
        collapsed ? 'w-14' : 'w-64'
      }`}
    >
      <div className="mb-4 flex items-center justify-between px-1">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-pine-600 text-paper">
              <CheckSquare size={16} strokeWidth={2.25} />
            </span>
            <span className="font-display text-base font-medium tracking-tight text-ink dark:text-white/90">
              TaskTick
            </span>
          </div>
        )}
        <button onClick={() => setCollapsed((c) => !c)} className="rounded p-1 text-ink-faint hover:bg-paper-dim dark:hover:bg-white/10">
          {collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}
        </button>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto">
        <div className="space-y-0.5">
          {!collapsed && <p className="px-2.5 pb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Smart lists</p>}
          {SMART_LISTS.map(({ key, label, icon }) => (
            <NavRow
              key={key}
              icon={icon}
              label={label}
              count={smartCounts[key]}
              active={filters.smartList === key}
              onClick={() => onSetSmartList(key)}
              collapsed={collapsed}
            />
          ))}
        </div>

        <div className="space-y-0.5">
          {!collapsed && <p className="px-2.5 pb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Sections</p>}
          {SECTIONS.map(({ key, label, icon }) => (
            <NavRow
              key={key}
              icon={icon}
              label={label}
              count={sectionCounts[key]}
              active={!filters.smartList && filters.sections.size === 1 && filters.sections.has(key)}
              onClick={() => onSetOnlySection(key)}
              collapsed={collapsed}
            />
          ))}
        </div>

        <div className="space-y-0.5">
          {!collapsed && (
            <div className="flex items-center justify-between px-2.5 pb-1">
              <p className="font-mono text-[12px] uppercase tracking-wide text-ink-faint">Lists</p>
              <div className="flex gap-1">
                <button onClick={() => setCreating('folder')} title="New folder" className="text-ink-faint hover:text-pine-600">
                  <FolderPlus size={15} />
                </button>
                <button onClick={() => setCreating('list')} title="New list" className="text-ink-faint hover:text-pine-600">
                  <ListPlus size={15} />
                </button>
              </div>
            </div>
          )}

          {!collapsed && visibleFolders.length === 0 && standaloneLists.length === 0 && !creating && (
            <p className="px-2.5 py-1 text-xs text-ink-faint">No lists yet — add one above.</p>
          )}

          {visibleFolders.map((folder) => {
            const folderLists = visibleLists.filter((l) => l.folderId === folder.id)
            const isCollapsed = collapsedFolders.has(folder.id)
            return (
              <div key={folder.id}>
                <div className="group flex items-center gap-1 rounded-[8px] px-1 py-1 text-sm text-ink-soft hover:bg-paper-dim dark:text-white/60 dark:hover:bg-white/10">
                  <button onClick={() => toggleFolderCollapsed(folder.id)} className="flex min-w-0 flex-1 items-center gap-1.5">
                    {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                    {!collapsed &&
                      (renamingId === folder.id ? (
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && submitRename(true)}
                          onBlur={() => submitRename(true)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full rounded-[6px] border border-pine-500 bg-white/60 px-1 py-0.5 text-xs outline-none dark:bg-white/[0.05]"
                        />
                      ) : (
                        <span className={`truncate ${folder.archived ? 'italic opacity-60' : ''}`}>{folder.name}</span>
                      ))}
                  </button>
                  {!collapsed && (
                    <RowMenu
                      onRename={() => startRename(folder.id, folder.name)}
                      onArchive={() => onToggleArchiveFolder(folder.id)}
                      archived={folder.archived}
                      onDelete={() => onDeleteFolder(folder.id)}
                    />
                  )}
                </div>
                {!isCollapsed && !collapsed && (
                  <div className="ml-4 space-y-0.5 border-l border-paper-dim pl-1.5 dark:border-white/10">
                    {folderLists.map((list) => (
                      <NavRow
                        key={list.id}
                        label={list.archived ? `${list.name} (archived)` : list.name}
                        dotColor={list.color}
                        count={listCounts[list.id]}
                        active={filters.listId === list.id}
                        onClick={() => onSetOnlyList(list.id)}
                        collapsed={collapsed}
                        renaming={renamingId === list.id}
                        renameValue={renameValue}
                        onRenameChange={setRenameValue}
                        onRenameSubmit={() => submitRename(false)}
                        menu={
                          <RowMenu
                            onRename={() => startRename(list.id, list.name)}
                            onArchive={() => onToggleArchiveList(list.id)}
                            archived={list.archived}
                            onDelete={() => onDeleteList(list.id)}
                          />
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {standaloneLists.map((list) => (
            <NavRow
              key={list.id}
              label={list.archived ? `${list.name} (archived)` : list.name}
              dotColor={list.color}
              count={listCounts[list.id]}
              active={filters.listId === list.id}
              onClick={() => onSetOnlyList(list.id)}
              collapsed={collapsed}
              renaming={renamingId === list.id}
              renameValue={renameValue}
              onRenameChange={setRenameValue}
              onRenameSubmit={() => submitRename(false)}
              menu={
                <RowMenu
                  onRename={() => startRename(list.id, list.name)}
                  onArchive={() => onToggleArchiveList(list.id)}
                  archived={list.archived}
                  onDelete={() => onDeleteList(list.id)}
                />
              }
            />
          ))}

          {!collapsed && creating && (
            <div className="space-y-1.5 rounded-[8px] border border-dashed border-paper-dim p-2">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitCreate()}
                placeholder={creating === 'folder' ? 'Folder name' : 'List name'}
                className="w-full rounded-[6px] border border-paper-dim bg-white/60 px-1.5 py-1 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
              />
              {creating === 'list' && folders.length > 0 && (
                <select
                  value={newFolderId}
                  onChange={(e) => setNewFolderId(e.target.value)}
                  className="w-full rounded-[6px] border border-paper-dim bg-white/60 px-1.5 py-1 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
                >
                  <option value="">No folder</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex gap-1.5">
                <button onClick={submitCreate} className="flex-1 rounded-[6px] bg-pine-600 py-1 text-xs text-paper">
                  Add
                </button>
                <button
                  onClick={() => {
                    setCreating(null)
                    setNewName('')
                  }}
                  className="flex-1 rounded-[6px] border border-paper-dim py-1 text-xs dark:border-white/10"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {!collapsed && hasArchived && (
            <button
              onClick={() => onSetShowArchived(!showArchived)}
              className="w-full px-2.5 py-1 text-left font-mono text-[12px] uppercase tracking-wide text-ink-faint hover:text-pine-600"
            >
              {showArchived ? 'Hide archived' : 'Show archived'}
            </button>
          )}
        </div>

        {!collapsed && tags.length > 0 && (
          <div className="space-y-0.5">
            <p className="px-2.5 pb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Tags</p>
            {tags.map((tag) => (
              <NavRow
                key={tag}
                icon={Tag}
                label={`#${tag}`}
                active={filters.tag === tag}
                onClick={() => onSetFilters({ tag: filters.tag === tag ? null : tag })}
                collapsed={collapsed}
              />
            ))}
          </div>
        )}
      </nav>

      <button
        onClick={onOpenSettings}
        title={collapsed ? 'Settings' : undefined}
        className="mt-2 flex items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-sm text-ink-soft hover:bg-paper-dim dark:text-white/60 dark:hover:bg-white/10"
      >
        <Settings size={17} />
        {!collapsed && <span>Settings</span>}
      </button>
    </aside>
  )
}
