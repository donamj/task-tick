import { useState } from 'react'
import { Check, ChevronDown, ChevronRight, Flame, Plus, Trash2, Trophy } from 'lucide-react'
import HabitHeatmap from './HabitHeatmap.jsx'
import { getCurrentStreak, getLongestStreak, hasCheckedInOn, todayISO } from '../models/habitModel.js'
import { createHabit } from '../models/habitModel.js'

function HabitCard({ habit, onToggleCheckIn, onOpen, onDelete }) {
  const current = getCurrentStreak(habit)
  const longest = getLongestStreak(habit)
  const doneToday = hasCheckedInOn(habit, todayISO())

  return (
    <div className="group relative rounded-card border border-paper-dim bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <button
        onClick={() => {
          if (window.confirm(`Delete "${habit.name}"? This removes its streak history too.`)) onDelete(habit.id)
        }}
        aria-label="Delete habit"
        className="absolute right-2.5 top-2.5 rounded p-1 text-ink-faint opacity-40 transition-opacity hover:bg-paper-dim hover:text-priority-high hover:opacity-100 dark:hover:bg-white/10"
      >
        <Trash2 size={15} />
      </button>

      <div className="flex items-start justify-between gap-3 pr-5">
        <button className="min-w-0 text-left" onClick={() => onOpen(habit.id)}>
          <p className="truncate font-body text-[17px] font-medium text-ink dark:text-white/90">{habit.name}</p>
          <div className="mt-1 flex items-center gap-3 font-mono text-[13px] text-ink-faint dark:text-white/40">
            <span className="flex items-center gap-1">
              <Flame size={14} className="text-priority-medium" /> {current} day streak
            </span>
            <span className="flex items-center gap-1">
              <Trophy size={14} className="text-pine-600 dark:text-pine-300" /> best {longest}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleCheckIn(habit)}
          aria-label={doneToday ? 'Undo check-in' : 'Check in today'}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            doneToday
              ? 'border-pine-500 bg-pine-500 text-paper dark:border-pine-300 dark:bg-pine-300 dark:text-paper-dark'
              : 'border-paper-dim text-ink-faint hover:border-pine-500 hover:text-pine-600 dark:border-white/15'
          }`}
        >
          <Check size={18} strokeWidth={3} />
        </button>
      </div>

      <div className="mt-3">
        <HabitHeatmap habit={habit} weeks={12} />
      </div>
    </div>
  )
}

export default function HabitList({ habits, onToggleCheckIn, onOpen, onAddHabit, onDeleteHabit }) {
  const [showDoneToday, setShowDoneToday] = useState(false)
  const today = todayISO()
  const pending = habits.filter((h) => !hasCheckedInOn(h, today))
  const doneToday = habits.filter((h) => hasCheckedInOn(h, today))

  const handleAddHabit = () => {
    const habit = createHabit({ name: 'New habit' })
    onAddHabit(habit)
    onOpen(habit.id)
  }

  return (
    <div>
      <button
        onClick={handleAddHabit}
        className="mb-3 flex items-center gap-1.5 rounded-full border border-dashed border-paper-dim px-3 py-1.5 text-xs text-ink-faint hover:border-pine-500 hover:text-pine-600 dark:border-white/15"
      >
        <Plus size={15} /> New habit
      </button>

      {habits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-paper-dim py-16 text-center dark:border-white/10">
          <p className="font-display text-lg text-ink-soft dark:text-white/60">No habits yet</p>
          <p className="mt-1 text-sm text-ink-faint dark:text-white/40">Add one to start building a streak.</p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pending.map((habit) => (
                <HabitCard key={habit.id} habit={habit} onToggleCheckIn={onToggleCheckIn} onOpen={onOpen} onDelete={onDeleteHabit} />
              ))}
            </div>
          )}

          {doneToday.length > 0 && (
            <div className="mt-4">
              <button
                onClick={() => setShowDoneToday((o) => !o)}
                className="mb-1.5 flex items-center gap-1 px-1 font-mono text-[13px] uppercase tracking-wide text-ink-faint hover:text-pine-600 dark:text-white/40"
              >
                {showDoneToday ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                Checked in today <span className="text-ink-faint/70">({doneToday.length})</span>
              </button>
              {showDoneToday && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {doneToday.map((habit) => (
                    <HabitCard key={habit.id} habit={habit} onToggleCheckIn={onToggleCheckIn} onOpen={onOpen} onDelete={onDeleteHabit} />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
