import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  formatFriendly,
  formatMonthYear,
  getMonthGrid,
  getWeekGrid,
  isSameMonth,
  startOfWeek,
  todayISO,
  weekdayShort
} from '../logic/dateHelpers.js'

const PRIORITY_DOT = {
  high: 'bg-priority-high',
  medium: 'bg-priority-medium',
  low: 'bg-priority-low',
  none: 'bg-priority-none'
}

export default function CalendarView({ items, onOpen }) {
  const [mode, setMode] = useState('month') // 'month' | 'week'
  const [cursor, setCursor] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(todayISO())

  const itemsByDate = useMemo(() => {
    const map = new Map()
    for (const item of items) {
      if (!item.dueDate) continue
      if (!map.has(item.dueDate)) map.set(item.dueDate, [])
      map.get(item.dueDate).push(item)
    }
    return map
  }, [items])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const grid = mode === 'month' ? getMonthGrid(year, month) : [getWeekGrid(startOfWeek(cursor))]
  const today = todayISO()
  const agendaItems = itemsByDate.get(selectedDate) ?? []

  const shiftCursor = (dir) => {
    const next = new Date(cursor)
    if (mode === 'month') next.setMonth(next.getMonth() + dir)
    else next.setDate(next.getDate() + dir * 7)
    setCursor(next)
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button onClick={() => shiftCursor(-1)} className="rounded p-1 hover:bg-paper-dim dark:hover:bg-white/10">
            <ChevronLeft size={18} />
          </button>
          <h3 className="w-40 text-center font-display text-base text-ink dark:text-white/90">
            {mode === 'month' ? formatMonthYear(year, month) : `Week of ${grid[0][0]}`}
          </h3>
          <button onClick={() => shiftCursor(1)} className="rounded p-1 hover:bg-paper-dim dark:hover:bg-white/10">
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="flex rounded-full border border-paper-dim p-0.5 dark:border-white/10">
          {['month', 'week'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1 text-xs capitalize transition-colors ${
                mode === m ? 'bg-pine-600 text-paper' : 'text-ink-faint'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-card border border-paper-dim bg-paper-dim dark:border-white/10 dark:bg-white/10">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="bg-paper py-1.5 text-center font-mono text-[12px] uppercase text-ink-faint dark:bg-paper-dark dark:text-white/40">
            {weekdayShort(i)}
          </div>
        ))}
        {grid.map((week) =>
          week.map((iso) => {
            const dayItems = itemsByDate.get(iso) ?? []
            const inMonth = mode === 'week' || isSameMonth(iso, year, month)
            const isToday = iso === today
            const isSelected = iso === selectedDate
            return (
              <button
                key={iso}
                onClick={() => setSelectedDate(iso)}
                className={`min-h-[96px] bg-paper p-1.5 text-left transition-colors dark:bg-paper-dark ${
                  inMonth ? '' : 'opacity-40'
                } ${isSelected ? 'ring-2 ring-inset ring-pine-500' : 'hover:bg-paper-dim/60 dark:hover:bg-white/5'}`}
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[13px] ${
                    isToday ? 'bg-pine-600 text-paper' : 'text-ink-faint'
                  }`}
                >
                  {Number(iso.slice(-2))}
                </span>
                <div className="mt-1 space-y-1">
                  {dayItems.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className={`flex w-full items-center gap-1 truncate rounded-[4px] bg-paper-dim px-1 py-0.5 text-left text-[12px] text-ink dark:bg-white/10 dark:text-white/70 ${
                        item.completed ? 'line-through opacity-50' : ''
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[item.priority]}`} />
                      <span className="truncate">{item.title}</span>
                    </div>
                  ))}
                  {dayItems.length > 3 && (
                    <p className="px-1 font-mono text-[12px] text-ink-faint">+{dayItems.length - 3} more</p>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>

      <div className="mt-4">
        <p className="mb-2 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
          Agenda · {formatFriendly(selectedDate)}
        </p>
        {agendaItems.length === 0 ? (
          <p className="rounded-card border border-dashed border-paper-dim px-3 py-4 text-center text-sm text-ink-faint dark:border-white/10">
            Nothing scheduled for this day.
          </p>
        ) : (
          <div className="rounded-card border border-paper-dim bg-white/60 dark:border-white/10 dark:bg-white/[0.03]">
            {agendaItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpen(item.id)}
                className="flex w-full items-center gap-2 border-b border-paper-dim px-3 py-2.5 text-left last:border-b-0 hover:bg-paper-dim/50 dark:border-white/10 dark:hover:bg-white/5"
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[item.priority]}`} />
                <span className={`min-w-0 flex-1 truncate text-sm text-ink dark:text-white/90 ${item.completed ? 'text-ink-faint line-through' : ''}`}>
                  {item.title}
                </span>
                {item.dueTime && <span className="font-mono text-[13px] text-ink-faint">{item.dueTime}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
