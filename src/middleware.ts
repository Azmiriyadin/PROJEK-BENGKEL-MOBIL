import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Jika pengguna mencoba mengakses halaman utama atau halaman login,
  // paksa alihkan mereka ke dasbor.
  if (pathname === '/login' || pathname === '/') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/ (API routes)
     * - _public/ (public assets)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|_public).*)',
  ],
}
