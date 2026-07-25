import { useState } from 'react'
import { CheckSquare, Link2, ListFilter, MapPin, Repeat, StickyNote, X } from 'lucide-react'

const SECTIONS = [
  { key: 'task', label: 'Tasks', icon: CheckSquare },
  { key: 'habit', label: 'Habits', icon: Repeat },
  { key: 'link', label: 'Links', icon: Link2 },
  { key: 'errand', label: 'Errands', icon: MapPin },
  { key: 'note', label: 'Notes', icon: StickyNote }
]

const PRIORITY_OPTIONS = ['high', 'medium', 'low', 'none']
const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'incomplete', label: 'Incomplete' },
  { value: 'completed', label: 'Completed' }
]

export default function FilterBar({ filters, lists, tags, onToggleSection, onSetFilters, onResetFilters }) {
  const [panelOpen, setPanelOpen] = useState(false)

  const activeChips = []
  if (filters.listId) {
    const list = lists.find((l) => l.id === filters.listId)
    if (list) activeChips.push({ key: 'listId', label: list.name, clear: () => onSetFilters({ listId: null }) })
  }
  if (filters.tag) activeChips.push({ key: 'tag', label: `#${filters.tag}`, clear: () => onSetFilters({ tag: null }) })
  if (filters.priority)
    activeChips.push({ key: 'priority', label: `${filters.priority} priority`, clear: () => onSetFilters({ priority: null }) })
  if (filters.status !== 'all')
    activeChips.push({ key: 'status', label: filters.status, clear: () => onSetFilters({ status: 'all' }) })

  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {SECTIONS.map(({ key, label, icon: Icon }) => {
          const active = filters.sections.has(key)
          return (
            <button
              key={key}
              onClick={() => onToggleSection(key)}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                active
                  ? 'border-pine-600 bg-pine-600 text-paper'
                  : 'border-paper-dim text-ink-faint hover:border-pine-500 dark:border-white/15 dark:text-white/40'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          )
        })}

        <div className="relative">
          <button
            onClick={() => setPanelOpen((p) => !p)}
            className="flex items-center gap-1.5 rounded-full border border-dashed border-paper-dim px-2.5 py-1 text-xs text-ink-faint hover:border-pine-500 dark:border-white/15"
          >
            <ListFilter size={14} /> Filters
          </button>

          {panelOpen && (
            <div className="absolute left-0 top-full z-20 mt-2 w-64 space-y-3 rounded-card border border-paper-dim bg-paper p-3 shadow-panel dark:border-white/10 dark:bg-paper-dark">
              <div>
                <p className="mb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">List</p>
                <select
                  value={filters.listId ?? ''}
                  onChange={(e) => onSetFilters({ listId: e.target.value || null })}
                  className="w-full rounded-[6px] border border-paper-dim bg-white/60 p-1.5 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
                >
                  <option value="">Any list</option>
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Tag</p>
                <select
                  value={filters.tag ?? ''}
                  onChange={(e) => onSetFilters({ tag: e.target.value || null })}
                  className="w-full rounded-[6px] border border-paper-dim bg-white/60 p-1.5 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
                >
                  <option value="">Any tag</option>
                  {tags.map((t) => (
                    <option key={t} value={t}>
                      #{t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Priority</p>
                <select
                  value={filters.priority ?? ''}
                  onChange={(e) => onSetFilters({ priority: e.target.value || null })}
                  className="w-full rounded-[6px] border border-paper-dim bg-white/60 p-1.5 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
                >
                  <option value="">Any priority</option>
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-1 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Status</p>
                <div className="flex gap-1">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => onSetFilters({ status: opt.value })}
                      className={`flex-1 rounded-[6px] border px-1.5 py-1 text-[13px] ${
                        filters.status === opt.value
                          ? 'border-pine-600 bg-pine-600 text-paper'
                          : 'border-paper-dim text-ink-faint dark:border-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={onResetFilters} className="w-full rounded-[6px] py-1 text-center text-[13px] text-priority-high hover:bg-priority-high/10">
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="flex items-center gap-1 rounded-full bg-ink/5 px-2 py-0.5 text-[13px] text-ink-soft dark:bg-white/10 dark:text-white/60"
            >
              {chip.label}
              <button onClick={chip.clear}>
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
