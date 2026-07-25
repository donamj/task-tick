import { useEffect, useRef, useState } from 'react'
import { Archive, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'

export default function RowMenu({ onRename, onArchive, archived, onDelete, allowDelete = true }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen((o) => !o)
        }}
        className="rounded p-1 text-ink-faint opacity-0 hover:bg-paper-dim group-hover:opacity-100 dark:hover:bg-white/10"
        aria-label="More actions"
      >
        <MoreHorizontal size={15} />
      </button>
      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-full z-30 mt-1 w-36 overflow-hidden rounded-[8px] border border-paper-dim bg-paper py-1 shadow-panel dark:border-white/10 dark:bg-paper-dark"
        >
          {onRename && (
            <button
              onClick={() => {
                onRename()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-paper-dim dark:hover:bg-white/10"
            >
              <Pencil size={14} /> Rename
            </button>
          )}
          {onArchive && (
            <button
              onClick={() => {
                onArchive()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-paper-dim dark:hover:bg-white/10"
            >
              <Archive size={14} /> {archived ? 'Unarchive' : 'Archive'}
            </button>
          )}
          {allowDelete && onDelete && (
            <button
              onClick={() => {
                onDelete()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-priority-high hover:bg-priority-high/10"
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      )}
    </div>
  )
}
