import { createServerClient } from '@supabase/ssr'
import type { CookieOptions } from '@supabase/ssr'

/**
 * Supabase MIDDLEWARE helper.
 *
 * Use this to refresh the user's session in server middleware,
 * ensuring the auth token stays valid across requests.
 *
 * Next.js usage (middleware.ts at project root):
 * ------------------------------------------------
 * import { NextResponse, type NextRequest } from 'next/server'
 * import { updateSession } from '@/utils/supabase/middleware'
 *
 * export async function middleware(request: NextRequest) {
 *   return await updateSession(request)
 * }
 *
 * export const config = {
 *   matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
 * }
 */
export async function updateSession(request: Request) {
  const response = new Response()

  const supabase = createServerClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          // Parse cookies from the request header
          const cookieHeader = request.headers.get('cookie') ?? ''
          return cookieHeader.split(';').map((c) => {
            const [name, ...rest] = c.trim().split('=')
            return { name: name.trim(), value: rest.join('=') }
          })
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.headers.append(
              'Set-Cookie',
              `${name}=${value}; Path=${options?.path ?? '/'}; SameSite=Lax`
            )
          })
        },
      },
    }
  )

  // Refresh the session — must be called before any other Supabase calls
  await supabase.auth.getUser()

  return response
}
