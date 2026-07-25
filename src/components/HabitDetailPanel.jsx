import { useState } from 'react'
import { Flame, Trash2, Trophy, X } from 'lucide-react'
import Modal from './Modal.jsx'
import HabitHeatmap from './HabitHeatmap.jsx'
import { getCurrentStreak, getLongestStreak, HABIT_FREQUENCY } from '../models/habitModel.js'

const FREQUENCY_OPTIONS = [
  { value: HABIT_FREQUENCY.DAILY, label: 'Every day' },
  { value: HABIT_FREQUENCY.WEEKDAYS, label: 'Specific weekdays' },
  { value: HABIT_FREQUENCY.X_PER_WEEK, label: 'X times per week' }
]
const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function HabitDetailPanel({ habit, onClose, onUpdate, onDelete }) {
  const [newTag, setNewTag] = useState('')

  if (!habit) return null

  const commit = (changes) => onUpdate(habit.id, changes)

  const toggleWeekday = (day) => {
    const weekdays = habit.weekdays.includes(day)
      ? habit.weekdays.filter((d) => d !== day)
      : [...habit.weekdays, day].sort()
    commit({ weekdays })
  }

  return (
    <Modal
      open={!!habit}
      onClose={onClose}
      title="Habit"
      footer={
        <button
          onClick={() => onDelete(habit.id)}
          className="flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-sm text-priority-high hover:bg-priority-high/10"
        >
          <Trash2 size={16} /> Delete habit
        </button>
      }
    >
      <input
        autoFocus
        onFocus={(e) => e.target.select()}
        value={habit.name}
        onChange={(e) => commit({ name: e.target.value })}
        className="w-full border-none bg-transparent font-display text-xl text-ink outline-none dark:text-white/90"
        placeholder="Habit name"
      />

      <div className="mt-4 flex items-center gap-4 font-mono text-[15px] text-ink-soft dark:text-white/60">
        <span className="flex items-center gap-1.5">
          <Flame size={16} className="text-priority-medium" /> {getCurrentStreak(habit)} day streak
        </span>
        <span className="flex items-center gap-1.5">
          <Trophy size={16} className="text-pine-600 dark:text-pine-300" /> Best {getLongestStreak(habit)}
        </span>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
          Last 12 weeks
        </p>
        <HabitHeatmap habit={habit} weeks={12} />
      </div>

      <div className="mt-5">
        <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Frequency</p>
        <select
          value={habit.frequency}
          onChange={(e) => commit({ frequency: e.target.value })}
          className="w-full rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
        >
          {FREQUENCY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {habit.frequency === HABIT_FREQUENCY.WEEKDAYS && (
          <div className="mt-2 flex gap-1.5">
            {WEEKDAY_LABELS.map((label, day) => (
              <button
                key={day}
                onClick={() => toggleWeekday(day)}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                  habit.weekdays.includes(day)
                    ? 'bg-pine-600 text-paper'
                    : 'bg-paper-dim text-ink-faint dark:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {habit.frequency === HABIT_FREQUENCY.X_PER_WEEK && (
          <input
            type="number"
            min={1}
            max={7}
            value={habit.timesPerWeek ?? 3}
            onChange={(e) => commit({ timesPerWeek: Number(e.target.value) })}
            className="mt-2 w-20 rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
          />
        )}
      </div>

      <div className="mt-5">
        <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
          Reminder time
        </p>
        <input
          type="time"
          value={habit.reminderTime ?? ''}
          onChange={(e) => commit({ reminderTime: e.target.value || null })}
          className="rounded-[8px] border border-paper-dim bg-white/50 p-2 font-mono text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
        />
      </div>

      <div className="mt-5">
        <p className="mb-1.5 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Tags</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {habit.tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 rounded-full bg-pine-50 px-2 py-0.5 font-mono text-xs text-pine-700 dark:bg-pine-500/10 dark:text-pine-300">
              #{tag}
              <button onClick={() => commit({ tags: habit.tags.filter((t) => t !== tag) })}>
                <X size={13} />
              </button>
            </span>
          ))}
          <input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newTag.trim()) {
                commit({ tags: [...habit.tags, newTag.trim().toLowerCase()] })
                setNewTag('')
              }
            }}
            placeholder="add tag…"
            className="w-20 border-none bg-transparent text-xs outline-none placeholder:text-ink-faint"
          />
        </div>
      </div>
    </Modal>
  )
}
