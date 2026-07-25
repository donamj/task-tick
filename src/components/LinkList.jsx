import { useState } from 'react'
import { Check, ChevronDown, ChevronRight, ExternalLink, Trash2 } from 'lucide-react'
import { splitCompleted } from '../logic/filtering.js'

function faviconFor(url) {
  try {
    const { hostname } = new URL(url)
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`
  } catch {
    return null
  }
}

function LinkCard({ item, onToggleComplete, onOpen, onDelete }) {
  const favicon = item.url ? faviconFor(item.url) : null
  let hostname = ''
  try {
    hostname = item.url ? new URL(item.url).hostname.replace('www.', '') : ''
  } catch {
    hostname = ''
  }

  return (
    <div
      className={`group flex items-start gap-3 rounded-card border border-paper-dim bg-white/60 p-3 transition-colors hover:bg-paper-dim/60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] ${
        item.completed ? 'opacity-55' : ''
      }`}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-paper-dim dark:bg-white/10">
        {favicon ? (
          <img src={favicon} alt="" className="h-5 w-5" />
        ) : (
          <ExternalLink size={16} className="text-ink-faint" />
        )}
      </div>

      <button className="min-w-0 flex-1 text-left" onClick={() => onOpen(item.id)}>
        <p className={`truncate font-body text-[17px] text-ink dark:text-white/90 ${item.completed ? 'text-ink-faint line-through dark:text-white/40' : ''}`}>
          {item.title}
        </p>
        {hostname && <p className="mt-0.5 truncate font-mono text-[13px] text-ink-faint dark:text-white/40">{hostname}</p>}
        {item.notes && <p className="mt-1 line-clamp-2 text-[15px] text-ink-soft dark:text-white/50">{item.notes}</p>}
        {item.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-2 font-mono text-[13px] text-pine-600 dark:text-pine-300">
            {item.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        )}
      </button>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={() => onToggleComplete(item.id)}
          className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[13px] transition-colors ${
            item.completed
              ? 'border-pine-500 bg-pine-50 text-pine-700 dark:border-pine-300/40 dark:bg-pine-500/10 dark:text-pine-300'
              : 'border-paper-dim text-ink-faint hover:border-pine-500 hover:text-pine-600 dark:border-white/15 dark:text-white/40'
          }`}
        >
          <Check size={14} /> {item.completed ? 'Read' : 'Mark read'}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label="Delete"
          className="rounded p-1 text-ink-faint opacity-40 transition-opacity hover:bg-paper-dim hover:text-priority-high hover:opacity-100 dark:hover:bg-white/10"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}

export default function LinkList({ items, onToggleComplete, onOpen, onDelete }) {
  const [showRead, setShowRead] = useState(false)
  const { active, completed } = splitCompleted(items, (i) => i.completed)

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-paper-dim py-16 text-center dark:border-white/10">
        <p className="font-display text-lg text-ink-soft dark:text-white/60">No saved links</p>
        <p className="mt-1 text-sm text-ink-faint dark:text-white/40">
          Paste a URL into the quick-add bar to save one for later.
        </p>
      </div>
    )
  }

  return (
    <div>
      {active.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {active.map((item) => (
            <LinkCard key={item.id} item={item} onToggleComplete={onToggleComplete} onOpen={onOpen} onDelete={onDelete} />
          ))}
        </div>
      )}
      {completed.length > 0 && (
        <div className="mt-4">
          <button
            onClick={() => setShowRead((o) => !o)}
            className="mb-1.5 flex items-center gap-1 px-1 font-mono text-[13px] uppercase tracking-wide text-ink-faint hover:text-pine-600 dark:text-white/40"
          >
            {showRead ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            Read <span className="text-ink-faint/70">({completed.length})</span>
          </button>
          {showRead && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {completed.map((item) => (
                <LinkCard key={item.id} item={item} onToggleComplete={onToggleComplete} onOpen={onOpen} onDelete={onDelete} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
