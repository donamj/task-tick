import { useEffect, useRef, useState } from 'react'
import { Check, Pause, Play, RotateCcw } from 'lucide-react'

const DURATIONS = { work: 25 * 60, break: 5 * 60 }

export default function FocusView({ item, tasks, onSelectTask, onToggleComplete }) {
  const [mode, setMode] = useState('work')
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS.work)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          const nextMode = mode === 'work' ? 'break' : 'work'
          if (mode === 'work') setSessions((n) => n + 1)
          setMode(nextMode)
          return DURATIONS[nextMode]
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, mode])

  const reset = () => {
    setRunning(false)
    setMode('work')
    setSecondsLeft(DURATIONS.work)
  }

  const total = DURATIONS[mode]
  const progress = 1 - secondsLeft / total
  const radius = 84
  const circumference = 2 * Math.PI * radius
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  const incomplete = tasks.filter((t) => !t.completed)

  return (
    <div className="flex flex-col items-center py-6">
      <select
        value={item?.id ?? ''}
        onChange={(e) => onSelectTask(e.target.value)}
        className="mb-8 w-full max-w-xs rounded-full border border-paper-dim bg-white/50 px-3 py-1.5 text-center text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
      >
        <option value="">Pick a task to focus on…</option>
        {incomplete.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <div className="relative flex h-52 w-52 items-center justify-center">
        <svg width="100%" height="100%" viewBox="0 0 208 208" className="-rotate-90">
          <circle cx="104" cy="104" r={radius} strokeWidth="8" className="fill-none stroke-paper-dim dark:stroke-white/10" />
          <circle
            cx="104"
            cy="104"
            r={radius}
            strokeWidth="8"
            strokeLinecap="round"
            className={`fill-none transition-all duration-1000 ${mode === 'work' ? 'stroke-pine-600' : 'stroke-priority-low'}`}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="font-mono text-4xl tabular-nums text-ink dark:text-white/90">
            {minutes}:{seconds}
          </span>
          <span className="mt-1 font-mono text-[13px] uppercase tracking-wide text-ink-faint">
            {mode === 'work' ? 'Focus' : 'Break'}
          </span>
        </div>
      </div>

      {item && (
        <p className="mt-4 max-w-xs truncate text-center font-body text-sm text-ink-soft dark:text-white/60">
          {item.title}
        </p>
      )}

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={() => setRunning((r) => !r)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-600 text-paper hover:bg-pine-700"
        >
          {running ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
        </button>
        <button onClick={reset} className="flex h-11 w-11 items-center justify-center rounded-full border border-paper-dim text-ink-faint hover:border-pine-500 dark:border-white/15">
          <RotateCcw size={18} />
        </button>
        {item && (
          <button
            onClick={() => onToggleComplete(item.id)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-paper-dim text-ink-faint hover:border-pine-500 hover:text-pine-600 dark:border-white/15"
          >
            <Check size={20} />
          </button>
        )}
      </div>

      <p className="mt-6 font-mono text-[13px] text-ink-faint">{sessions} focus session{sessions === 1 ? '' : 's'} completed today</p>
    </div>
  )
}
