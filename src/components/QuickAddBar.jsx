import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { parseQuickAdd } from '../logic/quickAddParser.js'
import { formatFriendly } from '../logic/dateHelpers.js'
import { createItem, ITEM_TYPE } from '../models/itemModel.js'

const PRIORITY_DOT = {
  high: 'bg-priority-high',
  medium: 'bg-priority-medium',
  low: 'bg-priority-low',
  none: 'bg-priority-none'
}

export default function QuickAddBar({ defaultType, listId, onAdd }) {
  const [value, setValue] = useState('')

  const parsed = useMemo(() => (value.trim() ? parseQuickAdd(value) : null), [value])

  const submit = () => {
    if (!value.trim()) return
    const p = parseQuickAdd(value)

    if (p.detectedUrl) {
      onAdd(
        createItem({
          type: ITEM_TYPE.LINK,
          title: p.title.replace(p.detectedUrl, '').trim() || p.detectedUrl,
          url: p.detectedUrl,
          tags: p.tags,
          listId
        })
      )
    } else if (defaultType === ITEM_TYPE.NOTE) {
      onAdd(
        createItem({
          type: ITEM_TYPE.NOTE,
          title: p.title,
          tags: p.tags
        })
      )
    } else {
      onAdd(
        createItem({
          type: defaultType,
          title: p.title,
          dueDate: p.dueDate,
          dueTime: p.dueTime,
          tags: p.tags,
          priority: p.priority,
          listId
        })
      )
    }
    setValue('')
  }

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 rounded-full border border-paper-dim bg-white/70 px-3.5 py-2.5 shadow-sm transition-colors focus-within:border-pine-500 dark:border-white/10 dark:bg-white/[0.04]">
        <Plus size={18} className="shrink-0 text-pine-600 dark:text-pine-300" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={
            defaultType === ITEM_TYPE.NOTE ? 'Jot down a quick note…' : 'Try "Call dentist tomorrow 3pm #health !high"'
          }
          className="w-full border-none bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-faint dark:text-white/90"
        />
      </div>
      {parsed &&
        ((defaultType !== ITEM_TYPE.NOTE && (parsed.dueDate || parsed.priority !== 'none')) ||
          parsed.tags.length > 0 ||
          parsed.detectedUrl) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 px-3.5 font-mono text-[13px] text-ink-faint">
            {parsed.detectedUrl && (
              <span className="rounded-full bg-paper-dim px-2 py-0.5 dark:bg-white/10">saving as link</span>
            )}
            {defaultType !== ITEM_TYPE.NOTE && parsed.dueDate && (
              <span className="rounded-full bg-paper-dim px-2 py-0.5 dark:bg-white/10">
                {formatFriendly(parsed.dueDate)}
                {parsed.dueTime ? ` · ${parsed.dueTime}` : ''}
              </span>
            )}
            {defaultType !== ITEM_TYPE.NOTE && parsed.priority !== 'none' && (
              <span className="flex items-center gap-1 rounded-full bg-paper-dim px-2 py-0.5 dark:bg-white/10">
                <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[parsed.priority]}`} />
                {parsed.priority}
              </span>
            )}
            {parsed.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-pine-50 px-2 py-0.5 text-pine-700 dark:bg-pine-500/10 dark:text-pine-300">
                #{tag}
              </span>
            ))}
          </div>
        )}
    </div>
  )
}
