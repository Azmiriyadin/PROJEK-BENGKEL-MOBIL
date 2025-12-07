import { NextResponse, type NextRequest } from 'next/server'

// This middleware is now much simpler. It just allows requests to pass through.
// Authentication checks are now handled in the DashboardLayout client-side
// for a smoother user experience with Firebase's client-side auth state.
export function middleware(request: NextRequest) {
  return NextResponse.next()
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
