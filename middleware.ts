import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import type { SessionPayload } from './lib/types';

const SESSION_COOKIE = 'qlk-session';

async function verify(token: string): Promise<SessionPayload | null> {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verify(token) : null;

  // Admin routes
  if (pathname.startsWith('/admin')) {
    if (!session) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== 'admin') {
      const homeUrl = new URL('/', req.url);
      homeUrl.searchParams.set('error', 'forbidden');
      return NextResponse.redirect(homeUrl);
    }
    return NextResponse.next();
  }

  // User-protected routes
  if (pathname.startsWith('/new') || pathname.startsWith('/my-requests')) {
    if (!session) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Redirect logged-in users away from /login
  if (pathname === '/login' && session) {
    const target = session.role === 'admin' ? '/admin' : '/';
    return NextResponse.redirect(new URL(target, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/new/:path*', '/my-requests/:path*', '/login'],
};
