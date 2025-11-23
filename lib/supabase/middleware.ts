import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Protect employer routes
  if (req.nextUrl.pathname.startsWith('/employer') && !session) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  // Protect candidate routes
  if (req.nextUrl.pathname.startsWith('/candidate') && !session) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  // Protect ATS routes (employer only)
  if (req.nextUrl.pathname.startsWith('/ats') && !session) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  return res
}

export const config = {
  matcher: ['/employer/:path*', '/candidate/:path*', '/ats/:path*']
}
