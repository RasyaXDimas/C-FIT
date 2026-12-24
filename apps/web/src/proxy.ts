import { NextResponse, type NextRequest } from 'next/server';

import { sessionCookie } from '@/lib/session-cookie';

// Only a fast first gate: a visitor without a cookie never reaches a page. Whether the cookie is
// a live session, and whether it is an admin's, is decided by the layouts, which read the database.
export function proxy(request: NextRequest): NextResponse {
  if (request.cookies.has(sessionCookie().name)) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/workspace/:path*', '/versions/:path*', '/account/:path*', '/admin/:path*'],
};
