import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createClient as createAdminSupabase } from '@supabase/supabase-js'

// Admin client that bypasses RLS — for role lookups in middleware
function getAdminDb() {
  return createAdminSupabase(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Get authenticated user from session (uses cookies, no DB round-trip)
  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Public routes — no auth needed
  const publicRoutes = ['/login', '/register', '/forgot-password', '/ref']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

  // Not logged in → send to login
  if (!user && !isPublicRoute && pathname !== '/') {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    const isAdminRoute   = pathname.startsWith('/admin')
    const isStudentRoute = pathname.startsWith('/student')
    const isRoot         = pathname === '/'
    const needsRoleCheck = isAdminRoute || isStudentRoute || isRoot || isPublicRoute

    if (needsRoleCheck) {
      // Use service role client to bypass RLS for role lookup
      const adminDb = getAdminDb()
      const { data: profile } = await adminDb
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      const role = profile?.role ?? 'student'

      // Logged-in user on auth pages → redirect to their dashboard
      if (isPublicRoute && !pathname.startsWith('/ref')) {
        const url = request.nextUrl.clone()
        url.pathname = role === 'admin' ? '/admin/dashboard' : '/student/dashboard'
        return NextResponse.redirect(url)
      }

      // Root → redirect to correct dashboard
      if (isRoot) {
        const url = request.nextUrl.clone()
        url.pathname = role === 'admin' ? '/admin/dashboard' : '/student/dashboard'
        return NextResponse.redirect(url)
      }

      // Non-admin trying to access admin routes → send to student dashboard
      if (isAdminRoute && role !== 'admin') {
        const url = request.nextUrl.clone()
        url.pathname = '/student/dashboard'
        return NextResponse.redirect(url)
      }

      // Admin trying to access student routes → send to admin dashboard
      if (isStudentRoute && role === 'admin') {
        const url = request.nextUrl.clone()
        url.pathname = '/admin/dashboard'
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
