import { Plus, StickyNote, Trash2 } from 'lucide-react'
import { createItem, ITEM_TYPE } from '../models/itemModel.js'

function NoteCard({ note, onOpen, onDelete }) {
  return (
    <div className="group relative rounded-card border border-paper-dim bg-white/60 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
      <button
        onClick={() => onDelete(note.id)}
        aria-label="Delete note"
        className="absolute right-2.5 top-2.5 rounded p-1 text-ink-faint opacity-40 transition-opacity hover:bg-paper-dim hover:text-priority-high hover:opacity-100 dark:hover:bg-white/10"
      >
        <Trash2 size={15} />
      </button>
      <button className="block w-full pr-5 text-left" onClick={() => onOpen(note.id)}>
        <p className="truncate font-body text-[17px] font-medium text-ink dark:text-white/90">
          {note.title || 'Untitled note'}
        </p>
        {note.notes && (
          <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-[15px] text-ink-soft dark:text-white/50">
            {note.notes}
          </p>
        )}
        {note.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2 font-mono text-[13px] text-pine-600 dark:text-pine-300">
            {note.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        )}
      </button>
    </div>
  )
}

export default function NoteList({ notes, onOpen, onDelete, onAddNote }) {
  const handleAddNote = () => {
    const note = createItem({ type: ITEM_TYPE.NOTE, title: 'New note' })
    onAddNote(note)
    onOpen(note.id)
  }

  return (
    <div>
      <button
        onClick={handleAddNote}
        className="mb-3 flex items-center gap-1.5 rounded-full border border-dashed border-paper-dim px-3 py-1.5 text-xs text-ink-faint hover:border-pine-500 hover:text-pine-600 dark:border-white/15"
      >
        <Plus size={15} /> New note
      </button>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-paper-dim py-16 text-center dark:border-white/10">
          <StickyNote size={24} className="mb-2 text-ink-faint" />
          <p className="font-display text-lg text-ink-soft dark:text-white/60">No notes yet</p>
          <p className="mt-1 text-sm text-ink-faint dark:text-white/40">Jot something down — no due date required.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onOpen={onOpen} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
