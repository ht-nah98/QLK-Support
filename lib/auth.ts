import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { SessionPayload, UserRole } from './types';

export const SESSION_COOKIE = 'qlk-session';
const SESSION_EXPIRY_SECONDS = 60 * 60 * 24; // 24 hours

function getJwtKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET không hợp lệ (cần ít nhất 32 ký tự)');
  }
  return new TextEncoder().encode(secret);
}

/**
 * Sign a JWT session token (HS256, 24h expiry).
 */
export async function signSession(
  payload: Omit<SessionPayload, 'iat' | 'exp'>
): Promise<string> {
  return new SignJWT({ ...payload } as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_EXPIRY_SECONDS}s`)
    .sign(getJwtKey());
}

/**
 * Verify and decode a JWT session token. Returns null if invalid/expired.
 */
export async function verifySession(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey(), {
      algorithms: ['HS256'],
    });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Read session from HTTP-only cookie (server-side only).
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/**
 * Cookie options for session.
 */
export function sessionCookieOptions(maxAge = SESSION_EXPIRY_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

/**
 * Determine user role based on Discord ID.
 */
export function resolveDiscordUserRole(discordId: string): UserRole {
  const admins = (process.env.ADMIN_DISCORD_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return admins.includes(discordId) ? 'admin' : 'user';
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Throw if session not present or not admin.
 */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new AuthError('Chưa đăng nhập', 401);
  if (session.role !== 'admin') throw new AuthError('Không có quyền truy cập', 403);
  return session;
}

/**
 * Throw if session not present.
 */
export async function requireUser(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new AuthError('Chưa đăng nhập', 401);
  return session;
}
