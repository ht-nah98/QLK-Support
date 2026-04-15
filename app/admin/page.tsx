import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import type { FeatureRequest } from '@/lib/types';
import { AdminDashboard } from './admin-dashboard';

export const metadata = { title: 'Admin Dashboard' };
export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: { page?: string; perPage?: string };
}) {
  const session = await getSession();
  if (!session || session.role !== 'admin') redirect('/login?redirect=/admin');

  const page = Math.max(1, parseInt(searchParams.page || '1', 10));
  const perPage = Math.max(1, parseInt(searchParams.perPage || '20', 10));
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const supabase = getSupabaseAdmin();

  const [listRes, totalRes, newRes, inProgressRes, doneRes, rejectedRes] =
    await Promise.all([
      supabase
        .from('requests')
        .select('*, users:user_id(username, display_name, avatar, discord_id)')
        .order('created_at', { ascending: false })
        .range(from, to),
      supabase.from('requests').select('id', { count: 'exact', head: true }),
      supabase
        .from('requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new'),
      supabase
        .from('requests')
        .select('id', { count: 'exact', head: true })
        .in('status', ['received', 'in_progress']),
      supabase
        .from('requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'done'),
      supabase
        .from('requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'rejected'),
    ]);

  const requests = (listRes.data || []) as (FeatureRequest & {
    users: { username: string; display_name: string | null; avatar: string | null; discord_id: string | null } | null;
  })[];

  const total = totalRes.count ?? 0;
  const newCount = newRes.count ?? 0;
  const inProgress = inProgressRes.count ?? 0;
  const done = doneRes.count ?? 0;
  const rejected = rejectedRes.count ?? 0;

  return (
    <div className="dark-page">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-8">
        <AdminDashboard
          requests={requests}
          stats={{ total, newCount, inProgress, done, rejected }}
          pagination={{ total, page, perPage }}
        />
      </main>
    </div>
  );
}
