import { useState } from 'react'
import { Plus, Timer, Trash2, X } from 'lucide-react'
import Modal from './Modal.jsx'
import { createSubtask, getSubtaskProgress, PRIORITY, RECURRENCE } from '../models/itemModel.js'
import { addDays, todayISO } from '../logic/dateHelpers.js'

const PRIORITY_OPTIONS = [
  { value: PRIORITY.HIGH, label: 'High', dot: 'bg-priority-high' },
  { value: PRIORITY.MEDIUM, label: 'Medium', dot: 'bg-priority-medium' },
  { value: PRIORITY.LOW, label: 'Low', dot: 'bg-priority-low' },
  { value: PRIORITY.NONE, label: 'None', dot: 'bg-priority-none' }
]

const RECURRENCE_OPTIONS = [
  { value: RECURRENCE.NONE, label: 'Does not repeat' },
  { value: RECURRENCE.DAILY, label: 'Daily' },
  { value: RECURRENCE.WEEKLY, label: 'Weekly' },
  { value: RECURRENCE.MONTHLY, label: 'Monthly' },
  { value: RECURRENCE.YEARLY, label: 'Yearly' },
  { value: RECURRENCE.CUSTOM, label: 'Custom' }
]

// Renders directly off the `item` prop (no local copy kept in sync via
// useEffect) so there's no render frame where stale local state and a
// fresh prop disagree — that mismatch was the source of a null-dereference
// crash the moment this modal opened for a freshly created item.
export default function ItemDetailPanel({ item, lists, onClose, onUpdate, onDelete, onToggleSubtask, onFocus }) {
  const [newSubtask, setNewSubtask] = useState('')
  const [newTag, setNewTag] = useState('')

  if (!item) return null

  const commit = (changes) => onUpdate(item.id, changes)

  const progress = getSubtaskProgress(item)

  const setQuickDate = (kind) => {
    if (kind === 'today') commit({ dueDate: todayISO() })
    else if (kind === 'tomorrow') commit({ dueDate: addDays(todayISO(), 1) })
    else if (kind === 'nextWeek') commit({ dueDate: addDays(todayISO(), 7) })
    else if (kind === 'clear') commit({ dueDate: null, dueTime: null })
  }

  return (
    <Modal
      open={!!item}
      onClose={onClose}
      title={item.type === 'errand' ? 'Errand' : item.type === 'link' ? 'Link' : item.type === 'note' ? 'Note' : 'Task'}
      footer={
        <div className="flex items-center justify-between">
          <button
            onClick={() => onDelete(item.id)}
            className="flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-sm text-priority-high hover:bg-priority-high/10"
          >
            <Trash2 size={16} /> Delete
          </button>
          {item.type === 'task' && (
            <button
              onClick={() => onFocus(item.id)}
              className="flex items-center gap-1.5 rounded-[6px] bg-pine-600 px-3 py-1.5 text-sm text-paper hover:bg-pine-700"
            >
              <Timer size={16} /> Focus on this
            </button>
          )}
        </div>
      }
    >
      <input
        autoFocus
        value={item.title}
        onChange={(e) => commit({ title: e.target.value })}
        className="w-full border-none bg-transparent font-display text-xl text-ink outline-none placeholder:text-ink-faint dark:text-white/90"
        placeholder="Title"
      />

      <textarea
        value={item.notes}
        onChange={(e) => commit({ notes: e.target.value })}
        placeholder="Notes"
        rows={3}
        className="mt-2 w-full resize-none rounded-[8px] border border-paper-dim bg-white/50 p-2.5 text-sm text-ink-soft outline-none focus:border-pine-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70"
      />

      {item.type === 'link' && (
        <input
          value={item.url ?? ''}
          onChange={(e) => commit({ url: e.target.value })}
          placeholder="https://..."
          className="mt-2 w-full rounded-[8px] border border-paper-dim bg-white/50 p-2.5 font-mono text-[15px] text-ink outline-none focus:border-pine-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70"
        />
      )}

      {item.type === 'errand' && (
        <input
          value={item.location ?? ''}
          onChange={(e) => commit({ location: e.target.value })}
          placeholder="Location / place name"
          className="mt-2 w-full rounded-[8px] border border-paper-dim bg-white/50 p-2.5 text-sm text-ink outline-none focus:border-pine-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70"
        />
      )}

      {/* Due date */}
      {item.type !== 'note' && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
            Due date
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setQuickDate('today')} className="rounded-full border border-paper-dim px-2.5 py-1 text-xs hover:border-pine-500 dark:border-white/15">
              Today
            </button>
            <button onClick={() => setQuickDate('tomorrow')} className="rounded-full border border-paper-dim px-2.5 py-1 text-xs hover:border-pine-500 dark:border-white/15">
              Tomorrow
            </button>
            <button onClick={() => setQuickDate('nextWeek')} className="rounded-full border border-paper-dim px-2.5 py-1 text-xs hover:border-pine-500 dark:border-white/15">
              Next week
            </button>
            <input
              type="date"
              value={item.dueDate ?? ''}
              onChange={(e) => commit({ dueDate: e.target.value || null })}
              className="rounded-full border border-paper-dim bg-transparent px-2.5 py-1 font-mono text-xs dark:border-white/15"
            />
            {item.dueDate && (
              <>
                <input
                  type="time"
                  value={item.dueTime ?? ''}
                  onChange={(e) => commit({ dueTime: e.target.value || null })}
                  className="rounded-full border border-paper-dim bg-transparent px-2.5 py-1 font-mono text-xs dark:border-white/15"
                />
                <button onClick={() => setQuickDate('clear')} className="rounded-full p-1 text-ink-faint hover:bg-paper-dim dark:hover:bg-white/10">
                  <X size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Priority */}
      {item.type !== 'link' && item.type !== 'note' && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Priority</p>
          <div className="flex gap-1.5">
            {PRIORITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => commit({ priority: opt.value })}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  item.priority === opt.value
                    ? 'border-ink text-ink dark:border-white/60 dark:text-white'
                    : 'border-paper-dim text-ink-faint dark:border-white/15'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${opt.dot}`} />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* List */}
      {item.type !== 'habit' && item.type !== 'note' && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">List</p>
          <select
            value={item.listId ?? ''}
            onChange={(e) => commit({ listId: e.target.value || null })}
            className="w-full rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
          >
            <option value="">No list</option>
            {lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Tags */}
      <div className="mt-5">
        <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Tags</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {item.tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 rounded-full bg-pine-50 px-2 py-0.5 font-mono text-xs text-pine-700 dark:bg-pine-500/10 dark:text-pine-300">
              #{tag}
              <button onClick={() => commit({ tags: item.tags.filter((t) => t !== tag) })}>
                <X size={13} />
              </button>
            </span>
          ))}
          <input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newTag.trim()) {
                commit({ tags: [...item.tags, newTag.trim().toLowerCase()] })
                setNewTag('')
              }
            }}
            placeholder="add tag…"
            className="w-20 border-none bg-transparent text-xs outline-none placeholder:text-ink-faint"
          />
        </div>
      </div>

      {/* Recurrence */}
      {(item.type === 'task' || item.type === 'errand') && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Repeat</p>
          <select
            value={item.recurrence}
            onChange={(e) =>
              commit({
                recurrence: e.target.value,
                recurrenceInterval:
                  e.target.value === RECURRENCE.CUSTOM ? item.recurrenceInterval ?? { every: 1, unit: 'week' } : item.recurrenceInterval
              })
            }
            className="w-full rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
          >
            {RECURRENCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {item.recurrence === RECURRENCE.CUSTOM && (
            <div className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft dark:text-white/60">
              <span>Every</span>
              <input
                type="number"
                min={1}
                value={item.recurrenceInterval?.every ?? 1}
                onChange={(e) =>
                  commit({ recurrenceInterval: { ...item.recurrenceInterval, every: Math.max(1, Number(e.target.value)) } })
                }
                className="w-14 rounded-[6px] border border-paper-dim bg-white/50 p-1.5 text-center text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
              />
              <select
                value={item.recurrenceInterval?.unit ?? 'week'}
                onChange={(e) => commit({ recurrenceInterval: { ...item.recurrenceInterval, unit: e.target.value } })}
                className="rounded-[6px] border border-paper-dim bg-white/50 p-1.5 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
              >
                <option value="day">day(s)</option>
                <option value="week">week(s)</option>
                <option value="month">month(s)</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Subtasks */}
      {item.type === 'task' && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
            Subtasks {progress && `(${progress.label})`}
          </p>
          <div className="space-y-1">
            {item.subtasks.map((s) => (
              <label key={s.id} className="flex items-center gap-2 rounded-[6px] px-1 py-1 hover:bg-paper-dim/50 dark:hover:bg-white/5">
                <input
                  type="checkbox"
                  checked={s.completed}
                  onChange={() => onToggleSubtask(item.id, s.id)}
                  className="h-4 w-4 accent-pine-600"
                />
                <span className={`text-sm ${s.completed ? 'text-ink-faint line-through' : 'text-ink'} dark:text-white/70`}>
                  {s.title}
                </span>
              </label>
            ))}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <Plus size={16} className="text-ink-faint" />
            <input
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newSubtask.trim()) {
                  commit({ subtasks: [...item.subtasks, createSubtask({ title: newSubtask.trim() })] })
                  setNewSubtask('')
                }
              }}
              placeholder="Add subtask"
              className="flex-1 border-none bg-transparent text-sm outline-none placeholder:text-ink-faint"
            />
          </div>
        </div>
      )}
    </Modal>
  )
}
