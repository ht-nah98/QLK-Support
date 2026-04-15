import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { RequestCard } from '@/components/requests/request-card';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import type { FeatureRequest } from '@/lib/types';
import { Inbox, Plus, Sparkles } from 'lucide-react';

export const metadata = { title: 'Yêu cầu của tôi' };
export const dynamic = 'force-dynamic';

export default async function MyRequestsPage() {
  const session = await getSession();
  if (!session) redirect('/login?redirect=/my-requests');

  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('requests')
    .select('*')
    .eq('user_id', session.sub)
    .order('created_at', { ascending: false })
    .limit(100);

  const requests = (data || []) as FeatureRequest[];

  return (
    <div className="dark-page">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Yêu cầu của tôi
            </h1>
            <p className="text-sm text-white/40">
              Tổng cộng {requests.length} yêu cầu
            </p>
          </div>
          <Link href="/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Tạo yêu cầu
            </Button>
          </Link>
        </div>

        {requests.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-4">
              <Inbox className="h-8 w-8 text-indigo-400" />
            </div>
            <p className="text-sm text-white/50 mb-4">
              Bạn chưa có yêu cầu nào.
            </p>
            <Link href="/new">
              <Button size="sm">
                <Sparkles className="h-4 w-4" />
                Tạo yêu cầu đầu tiên
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => (
              <RequestCard
                key={r.id}
                request={r}
                href={`/my-requests/${r.id}`}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
