import { CalendarDays, Inbox, Settings, StickyNote, Timer, X } from 'lucide-react'
import { SMART_LIST } from '../logic/filtering.js'

const SMART_LISTS = [
  { key: SMART_LIST.TODAY, label: 'Today' },
  { key: SMART_LIST.TOMORROW, label: 'Tomorrow' },
  { key: SMART_LIST.NEXT_7_DAYS, label: 'Next 7 Days' }
]

export default function MoreSheet({
  open,
  onClose,
  onSetSmartList,
  onSetViewMode,
  onSetOnlySection,
  lists,
  onSetOnlyList,
  onOpenSettings
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 md:hidden">
      <div className="absolute inset-0 bg-ink/30 dark:bg-black/50" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-paper-dim bg-paper p-4 pb-8 dark:border-white/10 dark:bg-paper-dark">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base text-ink dark:text-white/90">More</h3>
          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              onSetViewMode('calendar')
              onClose()
            }}
            className="flex items-center gap-2 rounded-[8px] border border-paper-dim px-3 py-2.5 text-sm dark:border-white/10"
          >
            <CalendarDays size={18} /> Calendar
          </button>
          <button
            onClick={() => {
              onSetViewMode('focus')
              onClose()
            }}
            className="flex items-center gap-2 rounded-[8px] border border-paper-dim px-3 py-2.5 text-sm dark:border-white/10"
          >
            <Timer size={18} /> Focus timer
          </button>
          <button
            onClick={() => {
              onSetOnlySection('note')
              onSetViewMode('list')
              onClose()
            }}
            className="flex items-center gap-2 rounded-[8px] border border-paper-dim px-3 py-2.5 text-sm dark:border-white/10"
          >
            <StickyNote size={18} /> Notes
          </button>
          <button
            onClick={() => {
              onOpenSettings()
              onClose()
            }}
            className="flex items-center gap-2 rounded-[8px] border border-paper-dim px-3 py-2.5 text-sm dark:border-white/10"
          >
            <Settings size={18} /> Settings
          </button>
        </div>

        <p className="mb-1.5 mt-4 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Smart lists</p>
        <div className="space-y-1">
          {SMART_LISTS.map((sl) => (
            <button
              key={sl.key}
              onClick={() => {
                onSetSmartList(sl.key)
                onSetViewMode('list')
                onClose()
              }}
              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-sm hover:bg-paper-dim dark:hover:bg-white/10"
            >
              <Inbox size={17} /> {sl.label}
            </button>
          ))}
        </div>

        <p className="mb-1.5 mt-4 font-mono text-[12px] uppercase tracking-wide text-ink-faint">Lists</p>
        <div className="space-y-1">
          {lists.map((list) => (
            <button
              key={list.id}
              onClick={() => {
                onSetOnlyList(list.id)
                onSetViewMode('list')
                onClose()
              }}
              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-sm hover:bg-paper-dim dark:hover:bg-white/10"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: list.color }} />
              {list.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
