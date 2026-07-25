// Supabase is entirely optional. Without a .env file supplying these two
// vars, the app runs in local-only mode (localStorage) exactly as before —
// nothing here should ever throw just because Supabase isn't configured.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null
