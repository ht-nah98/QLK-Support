import { NextRequest, NextResponse } from 'next/server';
import { buildDiscordAuthUrl } from '@/lib/discord';
import { randomHex } from '@/lib/utils';

const STATE_COOKIE = 'qlk-oauth-state';
const REDIRECT_COOKIE = 'qlk-oauth-redirect';

export async function GET(req: NextRequest) {
  const redirectParam = req.nextUrl.searchParams.get('redirect') || '/';
  const state = randomHex(16);

  const authUrl = buildDiscordAuthUrl(state);
  const res = NextResponse.redirect(authUrl);

  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 10 * 60, // 10 minutes
  };

  res.cookies.set(STATE_COOKIE, state, cookieOpts);
  res.cookies.set(REDIRECT_COOKIE, redirectParam, cookieOpts);

  return res;
}
