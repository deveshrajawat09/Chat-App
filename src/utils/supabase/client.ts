import { createBrowserClient } from '@supabase/ssr'

/**
 * Singleton Supabase browser client.
 * Import this anywhere in the app — one instance is reused.
 *
 * Usage:
 *   import { supabase } from '@/utils/supabase/client'
 *   const { data } = await supabase.from('table').select()
 */
export const supabase = createBrowserClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
)

/**
 * Factory function (for cases where a fresh client is needed).
 */
export function createClient() {
  return supabase
}
