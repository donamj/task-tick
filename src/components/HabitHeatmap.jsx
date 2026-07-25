import { addDays, todayISO } from '../logic/dateHelpers.js'
import { hasCheckedInOn } from '../models/habitModel.js'

/** Renders a GitHub-style heatmap of the last `weeks` weeks of check-ins. */
export default function HabitHeatmap({ habit, weeks = 12 }) {
  const today = todayISO()
  const totalDays = weeks * 7
  const start = addDays(today, -(totalDays - 1))

  const days = Array.from({ length: totalDays }, (_, i) => addDays(start, i))
  const columns = []
  for (let w = 0; w < weeks; w++) {
    columns.push(days.slice(w * 7, w * 7 + 7))
  }

  return (
    <div className="flex gap-[4px] overflow-x-auto py-1">
      {columns.map((col, i) => (
        <div key={i} className="flex flex-col gap-[4px]">
          {col.map((iso) => {
            const checked = hasCheckedInOn(habit, iso)
            const isFuture = iso > today
            return (
              <div
                key={iso}
                title={iso}
                className={`h-[13px] w-[13px] rounded-[2px] ${
                  isFuture
                    ? 'bg-transparent'
                    : checked
                    ? 'bg-pine-500 dark:bg-pine-300'
                    : 'bg-paper-dim dark:bg-white/10'
                }`}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}
