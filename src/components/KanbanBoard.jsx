import { useState } from 'react'
import { Check, MapPin, Plus } from 'lucide-react'
import RowMenu from './RowMenu.jsx'
import { sortByOrder } from '../logic/filtering.js'

const PRIORITY_DOT = {
  high: 'bg-priority-high',
  medium: 'bg-priority-medium',
  low: 'bg-priority-low',
  none: 'bg-priority-none'
}

function Card({ item, onOpen, onToggleComplete, onDragStart }) {
  return (
    <div
      draggable
      onDragStart={() => onDragStart(item.id)}
      onClick={() => onOpen(item.id)}
      className={`cursor-grab rounded-[8px] border border-paper-dim bg-white/70 p-2.5 text-left shadow-sm active:cursor-grabbing dark:border-white/10 dark:bg-white/[0.04] ${
        item.completed ? 'opacity-50' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={`text-[15px] leading-snug text-ink dark:text-white/90 ${item.completed ? 'line-through' : ''}`}>
          {item.type === 'errand' && <MapPin size={13} className="mr-1 inline-block text-pine-600 dark:text-pine-300" />}
          {item.title}
        </p>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleComplete(item.id)
          }}
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
            item.completed ? 'border-pine-500 bg-pine-500 text-paper' : 'border-paper-dim text-transparent dark:border-white/20'
          }`}
        >
          <Check size={12} strokeWidth={3} />
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[12px] text-ink-faint">
        {item.priority !== 'none' && <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[item.priority]}`} />}
        {item.dueDate && <span>{item.dueDate.slice(5)}</span>}
      </div>
    </div>
  )
}

function Column({ id, title, items, onOpen, onToggleComplete, onDragStart, onDrop, menu, onAddCard }) {
  const [dragOver, setDragOver] = useState(false)
  return (
    <div className="flex w-64 shrink-0 flex-col rounded-card bg-paper-dim/50 dark:bg-white/[0.03]">
      <div className="group flex items-center justify-between px-2.5 py-2">
        <p className="font-mono text-[13px] uppercase tracking-wide text-ink-faint">
          {title} <span className="text-ink-faint/60">({items.length})</span>
        </p>
        {menu}
      </div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={() => {
          onDrop(id)
          setDragOver(false)
        }}
        className={`min-h-[100px] flex-1 space-y-2 p-2 ${dragOver ? 'bg-pine-50/60 dark:bg-pine-500/10' : ''}`}
      >
        {sortByOrder(items).map((item) => (
          <Card key={item.id} item={item} onOpen={onOpen} onToggleComplete={onToggleComplete} onDragStart={onDragStart} />
        ))}
      </div>
      {onAddCard && (
        <button
          onClick={onAddCard}
          className="flex items-center gap-1 px-2.5 py-2 text-left text-xs text-ink-faint hover:text-pine-600"
        >
          <Plus size={15} /> Add task
        </button>
      )}
    </div>
  )
}

export default function KanbanBoard({
  items,
  sections,
  onMoveItem,
  onAddSection,
  onRenameSection,
  onDeleteSection,
  onArchiveSection,
  onOpen,
  onToggleComplete,
  onQuickAddInSection
}) {
  const [draggedId, setDraggedId] = useState(null)
  const [addingSection, setAddingSection] = useState(false)
  const [newSectionName, setNewSectionName] = useState('')

  const unsectioned = items.filter((i) => !i.sectionId)

  const handleDrop = (sectionId) => {
    if (!draggedId) return
    const target = sectionId === '__none__' ? null : sectionId
    onMoveItem(draggedId, target)
    setDraggedId(null)
  }

  const submitAddSection = () => {
    if (newSectionName.trim()) onAddSection(newSectionName.trim())
    setNewSectionName('')
    setAddingSection(false)
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      <Column
        id="__none__"
        title="No section"
        items={unsectioned}
        onOpen={onOpen}
        onToggleComplete={onToggleComplete}
        onDragStart={setDraggedId}
        onDrop={handleDrop}
      />
      {sections
        .filter((s) => !s.archived)
        .map((section) => (
          <Column
            key={section.id}
            id={section.id}
            title={section.name}
            items={items.filter((i) => i.sectionId === section.id)}
            onOpen={onOpen}
            onToggleComplete={onToggleComplete}
            onDragStart={setDraggedId}
            onDrop={handleDrop}
            menu={
              <RowMenu
                onRename={() => {
                  const name = window.prompt('Rename section', section.name)
                  if (name && name.trim()) onRenameSection(section.id, name.trim())
                }}
                onArchive={() => onArchiveSection(section.id)}
                archived={section.archived}
                onDelete={() => onDeleteSection(section.id)}
              />
            }
          />
        ))}

      <div className="w-64 shrink-0">
        {addingSection ? (
          <div className="space-y-1.5 rounded-card border border-dashed border-paper-dim p-2.5">
            <input
              autoFocus
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitAddSection()}
              placeholder="Section name"
              className="w-full rounded-[6px] border border-paper-dim bg-white/60 px-1.5 py-1 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
            />
            <div className="flex gap-1.5">
              <button onClick={submitAddSection} className="flex-1 rounded-[6px] bg-pine-600 py-1 text-xs text-paper">
                Add
              </button>
              <button onClick={() => setAddingSection(false)} className="flex-1 rounded-[6px] border border-paper-dim py-1 text-xs dark:border-white/10">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setAddingSection(true)}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-card border border-dashed border-paper-dim text-xs text-ink-faint hover:border-pine-500 hover:text-pine-600 dark:border-white/15"
          >
            <Plus size={15} /> Add section
          </button>
        )}
      </div>
    </div>
  )
}
