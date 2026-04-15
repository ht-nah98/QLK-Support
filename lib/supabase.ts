import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase client với service_role key.
 * CHỈ dùng ở server-side. Bypass RLS hoàn toàn - cần tự enforce auth ở API layer.
 */
let serviceClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (serviceClient) return serviceClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  serviceClient = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return serviceClient;
}

/**
 * Supabase client với anon key - dùng cho client-side (nếu cần).
 * Respect RLS.
 */
export function getSupabaseAnon(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, anonKey);
}

// Storage bucket constant
export const STORAGE_BUCKET = 'request-img';
