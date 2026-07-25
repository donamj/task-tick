import { CheckSquare, Link2, MapPin, MoreHorizontal, Repeat } from 'lucide-react'

const TABS = [
  { key: 'task', label: 'Tasks', icon: CheckSquare },
  { key: 'habit', label: 'Habits', icon: Repeat },
  { key: 'link', label: 'Links', icon: Link2 },
  { key: 'errand', label: 'Errands', icon: MapPin },
  { key: 'more', label: 'More', icon: MoreHorizontal }
]

export default function BottomTabBar({ activeSection, onSelect, onMore }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-paper-dim bg-paper/95 backdrop-blur dark:border-white/10 dark:bg-paper-dark/95 md:hidden">
      {TABS.map(({ key, label, icon: Icon }) => {
        const active = key === activeSection
        return (
          <button
            key={key}
            onClick={() => (key === 'more' ? onMore() : onSelect(key))}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[12px] ${
              active ? 'text-pine-600 dark:text-pine-300' : 'text-ink-faint'
            }`}
          >
            <Icon size={22} />
            {label}
          </button>
        )
      })}
    </nav>
  )
}
