import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/layout/header';
import { Badge } from '@/components/ui/badge';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { TYPE_META, PRIORITY_META, STATUS_META } from '@/lib/request-meta';
import { formatDateTimeVi, relativeTimeVi, cn } from '@/lib/utils';
import { ArrowLeft, MessageSquare, Clock, Image as ImageIcon } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function MyRequestDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession();
  if (!session) redirect(`/login?redirect=/my-requests/${params.id}`);

  const supabase = getSupabaseAdmin();
  const { data: request } = await supabase
    .from('requests')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!request) notFound();
  if (request.user_id !== session.sub && session.role !== 'admin') {
    notFound();
  }

  const [{ data: images }, { data: history }] = await Promise.all([
    supabase
      .from('request_images')
      .select('*')
      .eq('request_id', params.id)
      .order('created_at'),
    supabase
      .from('status_history')
      .select('*')
      .eq('request_id', params.id)
      .order('created_at'),
  ]);

  const type = TYPE_META[request.type as keyof typeof TYPE_META];
  const priority = PRIORITY_META[request.priority as keyof typeof PRIORITY_META];
  const status = STATUS_META[request.status as keyof typeof STATUS_META];

  return (
    <div className="dark-page">
      <Header />
      <main className="container mx-auto max-w-3xl px-4 py-6">
        <Link
          href="/my-requests"
          className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/80 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách
        </Link>

        <div className="mt-4 space-y-4">
          {/* Title section */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 text-xs text-white/40">
              <span className="font-mono">#{request.request_number}</span>
              <span className={cn('font-medium', type.color)}>
                {type.emoji} {type.label}
              </span>
              <span>·</span>
              <span>{formatDateTimeVi(request.created_at)}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
              {request.title}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge className={status.badge}>{status.label}</Badge>
              <Badge className={priority.badge}>Ưu tiên: {priority.label}</Badge>
            </div>
          </div>

          {/* Description */}
          <div className="glass-card p-6">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/40">
              <MessageSquare className="h-4 w-4" />
              Mô tả
            </h2>
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-white/80">
              {request.description}
            </pre>
          </div>

          {/* Images */}
          {images && images.length > 0 && (
            <div className="glass-card p-6">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/40">
                <ImageIcon className="h-4 w-4" />
                Hình ảnh ({images.length})
              </h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {images.map((img) => (
                  <a
                    key={img.id}
                    href={img.image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-square overflow-hidden rounded-xl border border-white/10 transition hover:border-indigo-500/30"
                  >
                    <Image
                      src={img.image_url}
                      alt={img.file_name}
                      fill
                      className="object-cover transition duration-300 group-hover:scale-110"
                      sizes="(max-width: 640px) 50vw, 250px"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Admin note */}
          {request.admin_note && (
            <div className="glass-card overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
              <div className="p-6">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-indigo-300">
                  <MessageSquare className="h-4 w-4" />
                  Phản hồi từ admin
                </h2>
                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-white/80">
                  {request.admin_note}
                </pre>
              </div>
            </div>
          )}

          {/* Status history */}
          {history && history.length > 0 && (
            <div className="glass-card p-6">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/40">
                <Clock className="h-4 w-4" />
                Lịch sử trạng thái
              </h2>
              <ol className="relative ml-3 border-l border-white/10 space-y-4">
                {history.map((h) => {
                  const newStatus =
                    STATUS_META[h.new_status as keyof typeof STATUS_META];
                  return (
                    <li key={h.id} className="ml-6">
                      <span className="absolute -left-1.5 flex h-3 w-3 items-center justify-center rounded-full bg-indigo-500 ring-4 ring-[#0a0a12]" />
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={newStatus.badge}>
                          {newStatus.label}
                        </Badge>
                        <span className="text-xs text-white/30">
                          {relativeTimeVi(h.created_at)} ·{' '}
                          {formatDateTimeVi(h.created_at)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
