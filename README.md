# TaskTick

A TickTick-inspired task manager: Tasks, Habits, Links, and Errands in one app, built with React + Tailwind. All data lives in memory (`useReducer`) — nothing persists across a page reload yet.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (defaults to http://localhost:5173).

To build a production bundle: `npm run build` (outputs to `dist/`), then `npm run preview` to serve it locally.

## Architecture

- `src/models/` — plain-object data shapes (Item, Habit, List) and small factory functions. No React.
- `src/logic/` — pure functions: date math, filtering/grouping, the quick-add NLP parser. Framework-agnostic on purpose.
- `src/store/` — a `useReducer` + Context store (`AppContext.jsx`, `reducer.js`, `initialState.js`) holding all app state and the action creators every component calls.
- `src/hooks/` — `useSwipe` (mobile swipe-to-complete/delete) and `useDragReorder` (desktop drag-and-drop reordering).
- `src/components/` — presentation only; they read from context via `useAppState`/`useAppActions` and don't hold business logic.
- `src/AppShell.jsx` — the layout that ties sidebar, filter bar, quick add, the four sections, and the three view modes (List / Calendar / Focus) together.

Keeping `models/` and `logic/` free of React imports is what makes a future React Native port straightforward — that layer ports over unchanged.

## Recent changes

- **No more forced Inbox.** Lists are just lists now — create as many as you want, or leave items with no list at all ("No list" is always an option). If you had data from before this change, your old Inbox list is still there, just as an ordinary renamable/deletable list.
- **Habit rename fixed**: "+ New habit" now opens the new habit's edit modal immediately (name field auto-selected) instead of leaving you to hunt for it in the list.
- **Delete is now always visible** on task/errand/link rows and habit cards (previously hidden until hover, which meant it was effectively invisible on touch devices).
- **Recurrence expanded**: Daily/Weekly/Monthly/Yearly, plus **Custom** (every N days/weeks/months) with its own picker in the task detail modal.
- **Blue color palette** — the brand/accent color and neutrals were recolored from green/warm to a blue/cool palette. Priority colors stay red/yellow/blue/gray as originally specified; priority-low's blue was shifted to a lighter cyan so it doesn't blend into the new blue brand color.

## Recent changes

- **Settings** — new gear icon in the sidebar (and "Settings" in the mobile More sheet) opens a Settings modal. Dark mode now lives there instead of a standalone sidebar toggle.
- **Font switcher** — now a dropdown (was a tile grid) with 9 app-wide font pairings: Classic, Modern, Serif, Mono, Rounded, and four handwriting/novelty options (Patrick Hand, Comic Neue, Caveat, Shadows Into Light). A live sample sentence below the dropdown shows the selected font. Applied instantly via CSS custom properties, persists across reloads.
- **Text size** — a separate dropdown (Small/Medium/Large/Extra Large) scales the entire UI proportionally, not just body text, since it changes the root font-size that all of Tailwind's rem-based spacing/type scale builds on.
- **Notes** — a new standalone section (like Habits) for free-form text that isn't task-shaped: no due date, priority, or list assignment, just a title, body, and tags. Add via "+ New note" (opens straight into the edit modal) or quick-add while in the Notes section.
- **Optional cross-device sync** — sign in with email (magic link) or Google via Supabase, and your data (items, habits, lists, folders, sections, theme, font, text size) syncs to a Supabase table and follows you across devices. **Without any setup, the app works exactly as before** — local-only, no sign-in screen, nothing to configure. See "Cross-device sync" below to turn it on.

- **Bigger by default** — bumped the baseline text/heading/icon/spacing size up a notch across the whole app (not just a settings option — the default itself is now bigger). The Text Size setting's "Medium" is now what used to be closer to "Large."

## What's implemented

- Shared Task/Errand/Link data model + a separate Habit model, per the brief
- **Inbox** is the default list — anything created without an explicit list lands there. Every other list is a first-class view: click one in the sidebar and you're looking at just that list.
- **Folders** hold lists (or lists can stay standalone); add/rename/archive/delete for both, from the "⋯" menu on each row
- **Sections within a list** (kanban columns) — add/rename/archive/delete sections, and switch a list between **List** and **Kanban** layouts from the header toggle. Drag cards between columns in Kanban.
- Sidebar: smart lists (Today/Tomorrow/Next 7 Days), the four section nav entries, folders/lists with counts, cross-cutting tags, collapse toggle, dark mode toggle, "Show archived"
- Filter bar: multi-select sections, list/tag/priority/status filters, removable chips, "clear all"
- Quick add with natural-language parsing (dates, times, `#tags`, `!priority`/`!!!`/`!!`/`!`); pasting a URL auto-creates a Link instead of a Task
- **Floating "+" button** for deliberate creation — pick title, type, due date, priority, and list in one modal
- Clicking any Task/Errand/Link/Habit opens a **centered modal** for full editing (not a side panel)
- Habits: streak counts (current + longest), a 12-week check-in heatmap, per-habit detail modal (frequency, weekdays, reminder time), "+ New habit"
- Links: card list with favicon, notes, tags, mark-as-read
- Errands: same row component as Tasks with a location pin treatment and optional due date
- **Completed items collapse**: every list view (Tasks/Errands, Links, Habits) tucks its completed/read/checked-in-today items into a collapsible "Completed (N)" section instead of a separate smart list
- Calendar view (month/week toggle); **clicking a day shows an agenda** of everything due that day below the grid
- Focus/Pomodoro view tied to a selected task, with work/break cycles and a session counter
- Mobile layout: bottom tab bar, a "More" sheet for Calendar/Focus/smart lists/lists/theme, swipe-to-complete (right) and swipe-to-delete (left) on rows
- Desktop drag-and-drop reordering within a due-date/priority group, and between kanban columns
- Dark mode, priority color coding (red/yellow/blue/gray), strike-through+fade completion animation
- No dummy/seed data — the app starts empty except for the Inbox list

## Known simplifications

- **Reordering** is native HTML5 drag-and-drop, desktop only (no drag handle on touch — mobile relies on swipe actions instead of reordering). Kanban drag is desktop-only for the same reason.
- **Quick add** targets Tasks/Errands/Links; Habits are added from the "+ New habit" button in the Habits section instead, since the NLP grammar in the brief is task-shaped.
- **Recurring tasks**: completing one spawns its next occurrence (same subtasks, reset); there's no separate recurrence-series view.
- Section rename in Kanban uses a plain browser prompt rather than an inline field — functional, not fancy; happy to upgrade if you want it inline.
- No persistence yet — see below.

## Persistence

Data now survives a reload via `localStorage` — items, habits, lists, folders, sections, and your dark/light mode preference are saved automatically on every change and restored on load. Transient UI state (active filters, which item is open, current view) intentionally isn't persisted, so you always land back on Inbox in List view.

This is per-browser, per-device storage — clearing site data or switching browsers/devices starts fresh. If you want real multi-device sync later, that's the point where a backend becomes worth it; the data model was written to map cleanly onto that.

## Web vs. mobile app

Recommendation: **ship as a PWA first, evaluate React Native later.**

- The business logic (`models/`, `logic/`, the reducer) has zero React DOM dependencies, so it already ports to React Native without changes.
- What doesn't port for free is every component in `src/components/` (Tailwind classes, `<div>`/`<button>` DOM elements, HTML5 drag-and-drop) — that's a real rewrite of the presentation layer either way.
- A PWA gets you installable-on-homescreen, offline-capable (once paired with `localStorage` or IndexedDB), and push-notification-capable (for habit reminders and due dates) with the codebase you already have, via `vite-plugin-pwa` and a manifest — days, not weeks.
- Move to React Native later if you specifically need: OS-level swipe/haptics fidelity beyond what touch events give you in a WebView, background/OS-scheduled notifications that survive the app being closed, or app-store distribution. At that point the `models/`/`logic/` layer is the part that carries over — the component layer gets rebuilt with RN primitives regardless of when you make the jump.

## Cross-device sync (optional, via Supabase)

**Heads up on testing:** I wrote and wired up this integration carefully, but I don't have a live Supabase project to test the actual network calls against — I verified the app still works perfectly in local-only mode (no `.env` = no sign-in screen, everything behaves exactly as before), but the sign-in flow and cloud read/write calls themselves are unverified against a real backend. Try it, and if something doesn't work as described, tell me the exact error and I'll fix it.

### How it works
- No `.env` file → the app runs exactly as it does now: local-only, `localStorage`, no sign-in screen at all.
- `.env` filled in → a sign-in screen appears (email magic link or "Continue with Google"). Once signed in, your data loads from a Supabase table on that account and pushes back up (debounced ~800ms after each change) so other devices signed into the same account pick it up on their next load/refresh. This is **not** live real-time sync between two open tabs — it's "load on sign-in, save as you go," which is enough for using the app across devices but won't instantly mirror edits between two devices open at the same time.
- `localStorage` still gets written on every change too, as an offline cache/fallback.

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com) → New Project. Note the project's **Project URL** and **anon public key** from Settings → API — you'll need both.

### 2. Create the table
In the Supabase dashboard, open the SQL Editor and run:

```sql
create table if not exists app_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table app_state enable row level security;

create policy "Users can read own state"
  on app_state for select
  using (auth.uid() = user_id);

create policy "Users can insert own state"
  on app_state for insert
  with check (auth.uid() = user_id);

create policy "Users can update own state"
  on app_state for update
  using (auth.uid() = user_id);
```

### 3. Enable email sign-in
Email/password auth is on by default in Supabase, but this app uses **magic links** (no password) via `signInWithOtp`. That works out of the box — nothing to configure unless you want to customize the email template (Authentication → Email Templates).

### 4. Enable Google sign-in (optional)
1. In Google Cloud Console: APIs & Services → Credentials → **Create OAuth client ID** (type: Web application).
2. Add an authorized redirect URI — Supabase shows you the exact one to use under Authentication → Providers → Google (it looks like `https://<your-project-ref>.supabase.co/auth/v1/callback`).
3. Copy the Client ID and Client Secret into Supabase's Google provider settings and save.

### 5. Set your site URL / redirect URLs
In Supabase: Authentication → URL Configuration — add `http://localhost:5173` (and your production URL later) to both the Site URL and Redirect URLs, or magic links / OAuth redirects will bounce back to the wrong place.

### 6. Configure this app
Copy `.env.example` to `.env` in the project root and fill in the two values:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Then `npm install && npm run dev` (or rebuild). You should now see a sign-in screen instead of the app.

## Deploying to Vercel

1. Push this project to a GitHub (or GitLab/Bitbucket) repo — Vercel deploys from a git repo, not a zip upload.
2. At [vercel.com](https://vercel.com) → **Add New → Project** → import that repo. Vercel auto-detects Vite (build command `vite build`, output `dist`) — the included `vercel.json` makes this explicit, but you shouldn't need to change anything.
3. **If you set up Supabase**: before the first deploy, add the two env vars under Project Settings → Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   
   These get baked in at build time (Vite convention), so they must be set *before* you deploy, not after — if you add them later, trigger a redeploy.
4. Deploy. Vercel gives you a `https://your-project.vercel.app` URL (plus you can attach a custom domain under Project Settings → Domains).
5. **If using Supabase auth**, go back to Supabase → Authentication → URL Configuration and add your new Vercel URL to both **Site URL** and **Redirect URLs** — otherwise magic links and Google sign-in will redirect to the wrong place (or fail) once you're no longer on `localhost`.

After that, every push to your main branch auto-deploys (Vercel's default), and pull requests get their own preview URLs.

## Using it as an app on Android

The app is already set up as an installable **PWA** (progressive web app) — no Play Store submission needed:

1. Deploy it somewhere with HTTPS (Vercel gives you this automatically — PWA install prompts require HTTPS, so `localhost` works for testing but nothing else does without it).
2. On the Android phone, open that URL in **Chrome**.
3. Tap the **⋮** menu → **Add to Home screen** / **Install app** (Chrome usually also shows an install banner automatically after a visit or two).
4. It installs with its own icon (the blue checkmark mark), opens full-screen with no browser chrome, and shows up in the app drawer like a native app. The service worker also lets it launch even with a flaky connection.

This gives you a real app-like experience without any app-store review process. If you specifically want it listed in the **Google Play Store** later, the path is wrapping this same PWA as a **Trusted Web Activity** (via Google's [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) CLI) — that's a bigger, separate step involving a signing key and a Play Console account; say the word if you want to go that route and I'll walk you through it.
