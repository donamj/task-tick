import { LogOut, Moon, Sun } from 'lucide-react'
import Modal from './Modal.jsx'
import { FONT_OPTIONS, FONT_SIZE_OPTIONS } from '../logic/fontOptions.js'
import { useAuth } from '../auth/AuthContext.jsx'

export default function SettingsModal({ open, onClose, theme, onSetTheme, fontId, onSetFont, fontSizeId, onSetFontSize }) {
  const { user, configured, signOut } = useAuth()
  const selectedFont = FONT_OPTIONS.find((f) => f.id === fontId) ?? FONT_OPTIONS[0]

  return (
    <Modal open={open} onClose={onClose} title="Settings">
      <div>
        <p className="mb-2 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
          Appearance
        </p>
        <div className="flex gap-1.5">
          <button
            onClick={() => onSetTheme('light')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-[8px] border px-3 py-2 text-sm transition-colors ${
              theme === 'light'
                ? 'border-pine-600 bg-pine-600 text-paper'
                : 'border-paper-dim text-ink-soft dark:border-white/15 dark:text-white/60'
            }`}
          >
            <Sun size={17} /> Light
          </button>
          <button
            onClick={() => onSetTheme('dark')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-[8px] border px-3 py-2 text-sm transition-colors ${
              theme === 'dark'
                ? 'border-pine-600 bg-pine-600 text-paper'
                : 'border-paper-dim text-ink-soft dark:border-white/15 dark:text-white/60'
            }`}
          >
            <Moon size={17} /> Dark
          </button>
        </div>
      </div>

      <div className="mt-6">
        <p className="mb-2 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">Font</p>
        <select
          value={fontId}
          onChange={(e) => onSetFont(e.target.value)}
          className="w-full rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
        >
          {FONT_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label} — {opt.description}
            </option>
          ))}
        </select>
        <p style={{ fontFamily: selectedFont.body }} className="mt-2 rounded-[8px] border border-paper-dim px-3 py-2 text-sm text-ink dark:border-white/10 dark:text-white/80">
          The quick brown fox jumps over the lazy dog.
        </p>
      </div>

      <div className="mt-6">
        <p className="mb-2 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
          Text size
        </p>
        <select
          value={fontSizeId}
          onChange={(e) => onSetFontSize(e.target.value)}
          className="w-full rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none dark:border-white/10 dark:bg-white/[0.03]"
        >
          {FONT_SIZE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {configured && user && (
        <div className="mt-6">
          <p className="mb-2 font-mono text-[13px] uppercase tracking-wide text-ink-faint dark:text-white/40">
            Account
          </p>
          <div className="flex items-center justify-between rounded-[8px] border border-paper-dim px-3 py-2 dark:border-white/10">
            <span className="truncate text-sm text-ink-soft dark:text-white/70">{user.email}</span>
            <button
              onClick={signOut}
              className="flex shrink-0 items-center gap-1 rounded-[6px] px-2 py-1 text-xs text-priority-high hover:bg-priority-high/10"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      )}

      {!configured && (
        <p className="mt-6 text-[13px] text-ink-faint dark:text-white/40">
          Running in local-only mode — data stays on this device. See the README for how to connect Supabase and sync across devices.
        </p>
      )}
    </Modal>
  )
}
