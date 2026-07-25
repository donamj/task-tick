import { useState } from 'react'
import Modal from './Modal.jsx'
import { createItem, ITEM_TYPE, PRIORITY } from '../models/itemModel.js'
import { addDays, todayISO } from '../logic/dateHelpers.js'

const TYPE_OPTIONS = [
  { value: ITEM_TYPE.TASK, label: 'Task' },
  { value: ITEM_TYPE.ERRAND, label: 'Errand' },
  { value: ITEM_TYPE.LINK, label: 'Link' },
  { value: ITEM_TYPE.NOTE, label: 'Note' }
]

const PRIORITY_OPTIONS = [
  { value: PRIORITY.HIGH, label: 'High', dot: 'bg-priority-high' },
  { value: PRIORITY.MEDIUM, label: 'Medium', dot: 'bg-priority-medium' },
  { value: PRIORITY.LOW, label: 'Low', dot: 'bg-priority-low' },
  { value: PRIORITY.NONE, label: 'None', dot: 'bg-priority-none' }
]

const emptyDraft = (defaultListId) => ({
  type: ITEM_TYPE.TASK,
  title: '',
  dueDate: null,
  priority: PRIORITY.NONE,
  listId: defaultListId ?? null
})

export default function CreateItemModal({ open, onClose, lists, defaultListId, onCreate }) {
  const [draft, setDraft] = useState(() => emptyDraft(defaultListId))

  const reset = () => setDraft(emptyDraft(defaultListId))

  const submit = () => {
    if (!draft.title.trim()) return
    onCreate(
      createItem({
        type: draft.type,
        title: draft.title.trim(),
        dueDate: draft.dueDate,
        priority: draft.priority,
        listId: draft.listId
      })
    )
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        onClose()
        reset()
      }}
      title="New item"
      footer={
        <button onClick={submit} className="w-full rounded-[8px] bg-pine-600 py-2 text-sm font-medium text-paper hover:bg-pine-700">
          Create
        </button>
      }
    >
      <input
        autoFocus
        value={draft.title}
        onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder="What do you need to do?"
        className="w-full border-none bg-transparent font-display text-lg text-ink outline-none placeholder:text-ink-faint dark:text-white/90"
      />

      <div className="mt-4 flex gap-1.5">
        {TYPE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setDraft((d) => ({ ...d, type: opt.value }))}
            className={`flex-1 rounded-full border px-2.5 py-1.5 text-xs transition-colors ${
              draft.type === opt.value ? 'border-pine-600 bg-pine-600 text-paper' : 'border-paper-dim text-ink-faint dark:border-white/15'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {draft.type !== ITEM_TYPE.NOTE && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Due date</p>
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setDraft((d) => ({ ...d, dueDate: todayISO() }))} className="rounded-full border border-paper-dim px-2.5 py-1 text-xs hover:border-pine-500 dark:border-white/15">
              Today
            </button>
            <button onClick={() => setDraft((d) => ({ ...d, dueDate: addDays(todayISO(), 1) }))} className="rounded-full border border-paper-dim px-2.5 py-1 text-xs hover:border-pine-500 dark:border-white/15">
              Tomorrow
            </button>
            <input
              type="date"
              value={draft.dueDate ?? ''}
              onChange={(e) => setDraft((d) => ({ ...d, dueDate: e.target.value || null }))}
              className="rounded-full border border-paper-dim bg-transparent px-2.5 py-1 font-mono text-xs dark:border-white/15"
            />
          </div>
        </div>
      )}

      {draft.type !== ITEM_TYPE.LINK && draft.type !== ITEM_TYPE.NOTE && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Priority</p>
          <div className="flex gap-1.5">
            {PRIORITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDraft((d) => ({ ...d, priority: opt.value }))}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  draft.priority === opt.value ? 'border-ink text-ink dark:border-white/60 dark:text-white' : 'border-paper-dim text-ink-faint dark:border-white/15'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${opt.dot}`} />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {draft.type !== ITEM_TYPE.NOTE && (
        <div className="mt-5">
          <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">List</p>
          <select
            value={draft.listId ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, listId: e.target.value || null }))}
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
    </Modal>
  )
}
