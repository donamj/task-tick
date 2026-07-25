import { Check, GripVertical, MapPin, Trash2 } from 'lucide-react'
import { getSubtaskProgress, isOverdue } from '../models/itemModel.js'
import { formatFriendly } from '../logic/dateHelpers.js'
import { useSwipe } from '../hooks/useSwipe.js'

const PRIORITY_STYLES = {
  high: { dot: 'bg-priority-high', ring: 'text-priority-high' },
  medium: { dot: 'bg-priority-medium', ring: 'text-priority-medium' },
  low: { dot: 'bg-priority-low', ring: 'text-priority-low' },
  none: { dot: 'bg-priority-none', ring: 'text-ink-faint dark:text-white/30' }
}

export default function ItemRow({ item, onToggleComplete, onOpen, onDelete, rowProps, dragHandleVisible }) {
  const priorityStyle = PRIORITY_STYLES[item.priority] ?? PRIORITY_STYLES.none
  const progress = getSubtaskProgress(item)
  const dueLabel = item.dueDate ? formatFriendly(item.dueDate) : null
  const overdue = isOverdue(item)
  const { offset, dragging, handlers } = useSwipe({
    onSwipeRight: () => onToggleComplete(item.id),
    onSwipeLeft: () => onDelete(item.id)
  })

  return (
    <div className="relative overflow-hidden border-b border-paper-dim last:border-b-0 dark:border-white/10">
      {/* Swipe action backgrounds (mobile only) */}
      <div className="absolute inset-0 flex items-center justify-between px-4 md:hidden">
        <span className="flex items-center gap-1 text-pine-600 dark:text-pine-300">
          <Check size={18} /> Done
        </span>
        <span className="flex items-center gap-1 text-priority-high">
          <Trash2 size={18} /> Delete
        </span>
      </div>

      <div
        {...handlers}
        {...rowProps}
        style={{ transform: `translateX(${offset}px)`, transition: dragging ? 'none' : 'transform 0.2s ease' }}
        className={`group relative flex items-start gap-2.5 bg-paper px-1 py-3 dark:bg-paper-dark ${
          item.completed ? 'opacity-60' : ''
        } ${rowProps?.['data-drag-over'] ? 'border-t-2 border-t-pine-500' : ''}`}
      >
        {dragHandleVisible && (
          <span className="mt-0.5 hidden shrink-0 cursor-grab touch-none text-ink-faint/50 hover:text-ink-faint md:block">
            <GripVertical size={17} />
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleComplete(item.id)}
          aria-label={item.completed ? 'Mark as not done' : 'Mark as done'}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] checkbox-stamp transition-all duration-200 ${priorityStyle.ring} ${
            item.completed ? 'bg-current' : 'bg-transparent'
          }`}
        >
          <Check
            size={15}
            strokeWidth={3}
            className={`text-paper transition-all duration-200 dark:text-paper-dark ${
              item.completed ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
          />
        </button>

        <button className="min-w-0 flex-1 text-left" onClick={() => onOpen(item.id)}>
          <div className="flex items-baseline justify-between gap-2">
            <p
              className={`truncate font-body text-[17px] leading-tight text-ink transition-all duration-300 dark:text-white/90 ${
                item.completed ? 'text-ink-faint line-through dark:text-white/40' : ''
              }`}
            >
              {item.type === 'errand' && (
                <MapPin size={14} className="mr-1 inline-block -translate-y-px text-pine-600 dark:text-pine-300" />
              )}
              {item.title}
            </p>
            {item.priority !== 'none' && (
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityStyle.dot}`} aria-hidden="true" />
            )}
          </div>

          {item.location && (
            <p className="mt-0.5 truncate text-[14px] text-ink-faint dark:text-white/40">{item.location}</p>
          )}
          {item.notes && !item.location && (
            <p className="mt-0.5 truncate text-[15px] text-ink-soft dark:text-white/50">{item.notes}</p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[13px] text-ink-faint dark:text-white/40">
            {dueLabel && <span className={overdue ? 'font-medium text-priority-high' : ''}>{dueLabel}</span>}
            {progress && <span className="rounded bg-paper-dim px-1.5 py-0.5 dark:bg-white/10">{progress.label}</span>}
            {item.tags.map((tag) => (
              <span key={tag} className="text-pine-600 dark:text-pine-300">
                #{tag}
              </span>
            ))}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label="Delete"
          className="shrink-0 self-center rounded p-1.5 text-ink-faint opacity-40 transition-opacity hover:bg-paper-dim hover:text-priority-high hover:opacity-100 dark:hover:bg-white/10"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}
