import { supabase } from '../lib/supabaseClient.js'

const TABLE = 'app_state'

/** Returns the saved JSON blob for this user, or null if none exists yet or Supabase isn't configured. */
export async function fetchCloudState(userId) {
  if (!supabase) return null
  const { data, error } = await supabase.from(TABLE).select('data').eq('user_id', userId).maybeSingle()
  if (error) {
    console.error('fetchCloudState error:', error.message)
    return null
  }
  return data?.data ?? null
}

/** Upserts this user's row with the given JSON blob. Fire-and-forget; caller decides how to handle failures. */
export async function saveCloudState(userId, payload) {
  if (!supabase) return
  const { error } = await supabase
    .from(TABLE)
    .upsert({ user_id: userId, data: payload, updated_at: new Date().toISOString() })
  if (error) {
    console.error('saveCloudState error:', error.message)
  }
}
