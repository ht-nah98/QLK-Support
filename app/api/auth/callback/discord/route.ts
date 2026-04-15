import { NextRequest, NextResponse } from 'next/server';
import { exchangeDiscordCode, fetchDiscordUser } from '@/lib/discord';
import { getSupabaseAdmin } from '@/lib/supabase';
import {
  signSession,
  resolveDiscordUserRole,
  sessionCookieOptions,
  SESSION_COOKIE,
} from '@/lib/auth';

const STATE_COOKIE = 'qlk-oauth-state';
const REDIRECT_COOKIE = 'qlk-oauth-redirect';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const savedState = req.cookies.get(STATE_COOKIE)?.value;
  const savedRedirect = req.cookies.get(REDIRECT_COOKIE)?.value || '/';

  if (!code) {
    return redirectWithError(req, 'Thiếu authorization code');
  }

  if (!state || state !== savedState) {
    return redirectWithError(req, 'OAuth state không hợp lệ');
  }

  try {
    // 1. Exchange code for access token
    const tokenResp = await exchangeDiscordCode(code);

    // 2. Fetch Discord user info
    const discordUser = await fetchDiscordUser(tokenResp.access_token);

    // 3. Determine role
    const role = resolveDiscordUserRole(discordUser.id);

    // 4. Upsert user in DB
    const supabase = getSupabaseAdmin();
    const { data: existing, error: findErr } = await supabase
      .from('users')
      .select('*')
      .eq('discord_id', discordUser.id)
      .maybeSingle();

    if (findErr) throw findErr;

    let userId: string;

    if (existing) {
      userId = existing.id;
      const { error: updErr } = await supabase
        .from('users')
        .update({
          username: discordUser.username,
          display_name: discordUser.global_name,
          avatar: discordUser.avatar,
          role,
        })
        .eq('id', userId);
      if (updErr) throw updErr;
    } else {
      const { data: created, error: insErr } = await supabase
        .from('users')
        .insert({
          discord_id: discordUser.id,
          username: discordUser.username,
          display_name: discordUser.global_name,
          avatar: discordUser.avatar,
          role,
        })
        .select('id')
        .single();
      if (insErr) throw insErr;
      userId = created.id;
    }

    // 5. Create session JWT
    const token = await signSession({
      sub: userId,
      discord_id: discordUser.id,
      username: discordUser.global_name || discordUser.username,
      avatar: discordUser.avatar,
      role,
      auth_method: 'discord',
    });

    // 6. Determine redirect target
    const target =
      role === 'admin' && savedRedirect === '/'
        ? '/admin'
        : savedRedirect;

    const res = NextResponse.redirect(new URL(target, req.url));
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    // Clear oauth temp cookies
    res.cookies.delete(STATE_COOKIE);
    res.cookies.delete(REDIRECT_COOKIE);
    return res;
  } catch (err) {
    console.error('[Discord OAuth] Callback error:', err);
    return redirectWithError(req, 'Đăng nhập Discord thất bại');
  }
}

function redirectWithError(req: NextRequest, message: string): NextResponse {
  const url = new URL('/login', req.url);
  url.searchParams.set('error', message);
  return NextResponse.redirect(url);
}
