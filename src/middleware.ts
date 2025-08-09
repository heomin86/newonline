import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { Database } from '@/types/database'

// Define route patterns
const publicRoutes = [
  '/',
  '/lectures',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/callback',
  '/terms',
  '/privacy',
  '/support',
  '/about'
]

const authRoutes = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password'
]

const protectedRoutes = [
  '/dashboard',
  '/profile',
  '/my-lectures',
  '/settings'
]

const instructorRoutes = [
  '/instructor',
  '/instructor/lectures',
  '/instructor/create',
  '/instructor/analytics'
]

const adminRoutes = [
  '/admin'
]

function isRouteMatched(pathname: string, routes: string[]): boolean {
  return routes.some(route => {
    if (route === pathname) return true
    if (route.endsWith('*')) {
      return pathname.startsWith(route.slice(0, -1))
    }
    return pathname.startsWith(route + '/')
  })
}

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const pathname = req.nextUrl.pathname

  // Skip middleware for static files and API routes (except auth API)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') ||
    (pathname.startsWith('/api') && !pathname.startsWith('/api/auth'))
  ) {
    return res
  }

  try {
    // Create a Supabase client configured to use cookies
    const supabase = createMiddlewareClient<Database>({ req, res })

    // Refresh session if expired - required for Server Components
    const { data: { session }, error } = await supabase.auth.getSession()

    if (error) {
      console.error('Middleware auth error:', error)
      // Don't block the request, let the page handle the error
      return res
    }

    const user = session?.user
    let userProfile = null

    // Get user profile if authenticated
    if (user) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        userProfile = profile
      } catch (profileError) {
        console.error('Error fetching user profile:', profileError)
      }
    }

    // Handle auth routes (redirect if already authenticated)
    if (isRouteMatched(pathname, authRoutes)) {
      if (user) {
        const redirectTo = req.nextUrl.searchParams.get('redirect') || '/dashboard'
        return NextResponse.redirect(new URL(redirectTo, req.url))
      }
      return res
    }

    // Handle protected routes
    if (isRouteMatched(pathname, protectedRoutes)) {
      if (!user) {
        const loginUrl = new URL('/auth/login', req.url)
        loginUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(loginUrl)
      }
      return res
    }

    // Handle instructor routes
    if (isRouteMatched(pathname, instructorRoutes)) {
      if (!user) {
        const loginUrl = new URL('/auth/login', req.url)
        loginUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(loginUrl)
      }

      if (userProfile?.role !== 'instructor' && userProfile?.role !== 'admin') {
        return NextResponse.redirect(new URL('/unauthorized', req.url))
      }
      return res
    }

    // Handle admin routes
    if (isRouteMatched(pathname, adminRoutes)) {
      if (!user) {
        const loginUrl = new URL('/auth/login', req.url)
        loginUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(loginUrl)
      }

      if (userProfile?.role !== 'admin') {
        return NextResponse.redirect(new URL('/unauthorized', req.url))
      }
      return res
    }

    // Handle public routes and all other routes
    return res

  } catch (error) {
    console.error('Middleware error:', error)
    // Don't block the request, let the page handle the error
    return res
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}