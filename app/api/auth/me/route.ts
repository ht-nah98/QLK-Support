import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({
    user: {
      id: session.sub,
      discord_id: session.discord_id || null,
      username: session.username,
      avatar: session.avatar || null,
      role: session.role,
      auth_method: session.auth_method,
    },
  });
}
