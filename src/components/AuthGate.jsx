import { useState } from 'react'
import { CheckSquare, Mail } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'

export default function AuthGate({ children }) {
  const { user, loading, configured, signInWithEmail, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)

  // No Supabase configured at all — run in local-only mode, no gate.
  if (!configured) return children

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-paper dark:bg-paper-dark">
        <p className="font-mono text-xs text-ink-faint">Loading…</p>
      </div>
    )
  }

  if (user) return children

  const handleEmailSignIn = async (e) => {
    e.preventDefault()
    setError(null)
    setSending(true)
    const { error } = await signInWithEmail(email)
    setSending(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <div className="flex h-screen items-center justify-center bg-paper px-4 dark:bg-paper-dark">
      <div className="w-full max-w-sm rounded-2xl border border-paper-dim bg-white/70 p-6 shadow-panel dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mb-5 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-pine-600 text-paper">
            <CheckSquare size={18} strokeWidth={2.25} />
          </span>
          <h1 className="font-display text-xl text-ink dark:text-white/90">TaskTick</h1>
        </div>

        {sent ? (
          <p className="text-sm text-ink-soft dark:text-white/60">
            Check <span className="font-medium">{email}</span> for a sign-in link.
          </p>
        ) : (
          <>
            <p className="mb-5 text-sm text-ink-faint">Sign in to sync your data across devices.</p>

            <button
              onClick={signInWithGoogle}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-[8px] border border-paper-dim py-2 text-sm text-ink hover:bg-paper-dim dark:border-white/15 dark:text-white/80 dark:hover:bg-white/10"
            >
              Continue with Google
            </button>

            <div className="my-3 flex items-center gap-2 font-mono text-[13px] text-ink-faint">
              <div className="h-px flex-1 bg-paper-dim dark:bg-white/10" />
              or
              <div className="h-px flex-1 bg-paper-dim dark:bg-white/10" />
            </div>

            <form onSubmit={handleEmailSignIn} className="space-y-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-[8px] border border-paper-dim bg-white/50 p-2 text-sm outline-none focus:border-pine-500 dark:border-white/10 dark:bg-white/[0.03]"
              />
              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-pine-600 py-2 text-sm text-paper hover:bg-pine-700 disabled:opacity-60"
              >
                <Mail size={16} /> {sending ? 'Sending…' : 'Send magic link'}
              </button>
            </form>

            {error && <p className="mt-2 text-xs text-priority-high">{error}</p>}
          </>
        )}
      </div>
    </div>
  )
}
