import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import ItemRow from './ItemRow.jsx'
import { useDragReorder } from '../hooks/useDragReorder.js'
import { groupItemsByDueDate, groupItemsByPriority, sortByOrder, splitCompleted } from '../logic/filtering.js'

const DUE_GROUP_LABELS = {
  overdue: 'Overdue',
  today: 'Today',
  tomorrow: 'Tomorrow',
  upcoming: 'Upcoming',
  noDate: 'No date'
}
const PRIORITY_GROUP_LABELS = { high: 'High priority', medium: 'Medium priority', low: 'Low priority', none: 'No priority' }

function Group({ label, items, onToggleComplete, onOpen, onDelete, onReorder }) {
  const ids = items.map((i) => i.id)
  const { getRowProps } = useDragReorder(ids, onReorder)
  if (items.length === 0) return null

  return (
    <div className="mb-5">
      <p className="mb-1.5 px-1 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
        {label} <span className="text-ink-faint/70">({items.length})</span>
      </p>
      <div className="rounded-card border border-paper-dim bg-white/60 dark:border-white/10 dark:bg-white/[0.03]">
        {sortByOrder(items).map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            onToggleComplete={onToggleComplete}
            onOpen={onOpen}
            onDelete={onDelete}
            rowProps={getRowProps(item.id)}
            dragHandleVisible
          />
        ))}
      </div>
    </div>
  )
}

function CompletedSection({ items, onToggleComplete, onOpen, onDelete }) {
  const [open, setOpen] = useState(false)
  if (items.length === 0) return null

  return (
    <div className="mb-5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="mb-1.5 flex items-center gap-1 px-1 font-mono text-[13px] uppercase tracking-wide text-ink-faint hover:text-pine-600 dark:text-white/40"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        Completed <span className="text-ink-faint/70">({items.length})</span>
      </button>
      {open && (
        <div className="rounded-card border border-paper-dim bg-white/60 dark:border-white/10 dark:bg-white/[0.03]">
          {sortByOrder(items).map((item) => (
            <ItemRow key={item.id} item={item} onToggleComplete={onToggleComplete} onOpen={onOpen} onDelete={onDelete} rowProps={{}} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function TaskList({ items, groupBy, onToggleComplete, onOpen, onDelete, onReorder }) {
  const { active, completed } = splitCompleted(items, (i) => i.completed)

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-paper-dim py-16 text-center dark:border-white/10">
        <p className="font-display text-lg text-ink-soft dark:text-white/60">Nothing here</p>
        <p className="mt-1 text-sm text-ink-faint dark:text-white/40">
          Items matching your filters will show up in this list.
        </p>
      </div>
    )
  }

  const groups =
    groupBy === 'priority' ? groupItemsByPriority(active) : groupItemsByDueDate(active)
  const order = groupBy === 'priority' ? ['high', 'medium', 'low', 'none'] : ['overdue', 'today', 'tomorrow', 'upcoming', 'noDate']
  const labels = groupBy === 'priority' ? PRIORITY_GROUP_LABELS : DUE_GROUP_LABELS

  return (
    <div>
      {order.map((key) => (
        <Group
          key={key}
          label={labels[key]}
          items={groups[key]}
          onToggleComplete={onToggleComplete}
          onOpen={onOpen}
          onDelete={onDelete}
          onReorder={onReorder}
        />
      ))}
      {active.length === 0 && completed.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-paper-dim py-16 text-center dark:border-white/10">
          <p className="font-display text-lg text-ink-soft dark:text-white/60">Nothing here</p>
        </div>
      )}
      <CompletedSection items={completed} onToggleComplete={onToggleComplete} onOpen={onOpen} onDelete={onDelete} />
    </div>
  )
}
