import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, children, footer }) {
  return (
    <div className={`fixed inset-0 z-40 flex items-center justify-center p-4 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink/30 transition-opacity duration-200 dark:bg-black/50 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl bg-paper shadow-panel transition-all duration-200 dark:bg-paper-dark ${
          open ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center justify-between border-b border-paper-dim px-5 py-4 dark:border-white/10">
          <h2 className="font-display text-lg text-ink dark:text-white/90">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1.5 text-ink-faint hover:bg-paper-dim dark:hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-paper-dim px-5 py-3 dark:border-white/10">{footer}</div>}
      </div>
    </div>
  )
}
