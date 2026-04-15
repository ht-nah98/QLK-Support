import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '@/lib/supabase';
import { signSession, sessionCookieOptions, SESSION_COOKIE } from '@/lib/auth';
import { adminLoginSchema } from '@/lib/validations';

// Simple in-memory rate limit (per IP). Resets on cold start.
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60 * 1000;

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';

  if (!rateLimit(ip)) {
    return NextResponse.json(
      { error: 'Quá nhiều lần thử. Vui lòng đợi.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Username và password không được để trống',
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { username, password } = parsed.data;

  const supabase = getSupabaseAdmin();
  const { data: admin, error } = await supabase
    .from('admin_accounts')
    .select('id, username, password_hash')
    .eq('username', username)
    .maybeSingle();

  if (error) {
    console.error('[AdminLogin] DB error:', error);
    return NextResponse.json({ error: 'Lỗi hệ thống' }, { status: 500 });
  }

  if (!admin) {
    return NextResponse.json(
      { error: 'Sai thông tin đăng nhập' },
      { status: 401 }
    );
  }

  const ok = await bcrypt.compare(password, admin.password_hash);
  if (!ok) {
    return NextResponse.json(
      { error: 'Sai thông tin đăng nhập' },
      { status: 401 }
    );
  }

  const token = await signSession({
    sub: admin.id,
    username: admin.username,
    role: 'admin',
    auth_method: 'admin_credentials',
  });

  const res = NextResponse.json({
    success: true,
    user: {
      id: admin.id,
      username: admin.username,
      role: 'admin',
    },
  });

  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
}
