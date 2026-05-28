import { createServerClient } from '@supabase/ssr'
import type { ReadonlyRequestCookies } from '@supabase/ssr'

/**
 * Supabase SERVER client (for SSR / server actions).
 *
 * ⚠️  This project is a Vite SPA — `next/headers` is not available.
 *      Use `src/utils/supabase/client.ts` for all browser-side data fetching.
 *      This file is provided for future migration to Next.js or a server runtime.
 *
 * Usage (Next.js App Router):
 *   import { createClient } from '@/utils/supabase/server'
 *   import { cookies } from 'next/headers'
 *   const supabase = createClient(await cookies())
 */
export function createClient(cookieStore: ReadonlyRequestCookies) {
  return createServerClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        // Server clients are read-only — writes are handled by middleware
        setAll() {},
      },
    }
  )
}
