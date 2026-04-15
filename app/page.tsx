import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { PROFILE } from '@/lib/profile';
import {
  ArrowRight,
  Inbox,
  Mail,
  CheckCircle2,
  Plus,
  Shield,
  Zap,
  Sparkles,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const session = await getSession();
  const isLoggedIn = !!session;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0a12] text-white">
      {/* Animated background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/30 blur-[120px]" />
        <div className="absolute right-1/4 top-1/3 h-[400px] w-[400px] translate-x-1/2 rounded-full bg-fuchsia-600/25 blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[120px]" />
      </div>

      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Header with dark styles */}
      <div className="border-b border-white/5 bg-black/20 backdrop-blur-xl">
        <Header />
      </div>

      <main className="container mx-auto max-w-xl px-4 py-10 md:py-14">
        {/* Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] shadow-2xl backdrop-blur-xl">
          {/* Cover */}
          <div className="relative h-28 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500" />
            <div
              className="absolute inset-0 opacity-40 mix-blend-overlay"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 30%, #fff 1px, transparent 1px), radial-gradient(circle at 70% 60%, #fff 1px, transparent 1px)',
                backgroundSize: '40px 40px, 60px 60px',
              }}
            />
            {/* verified badge */}
            <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/30 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              <Shield className="h-3 w-3 text-emerald-400" />
              Verified PO
            </div>
          </div>

          {/* Body */}
          <div className="relative px-6 pb-6">
            {/* Avatar overlap */}
            <div className="absolute -top-14 left-6">
              <div className="relative">
                <div className="rounded-full bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 p-[3px]">
                  <div className="rounded-full bg-[#0a0a12] p-1">
                    <Image
                      src={PROFILE.avatar}
                      alt={PROFILE.name}
                      width={96}
                      height={96}
                      className="rounded-full"
                      priority
                      sizes="(max-width: 768px) 96px, 96px"
                    />
                  </div>
                </div>
                <span className="absolute bottom-1.5 right-1.5 h-4 w-4 rounded-full border-2 border-[#0a0a12] bg-emerald-500 shadow-md shadow-emerald-500/50">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-75" />
                </span>
              </div>
            </div>

            {/* Level ribbon (top right, align with avatar) */}
            <div className="flex justify-end pt-3">
              <Suspense fallback={<div className="h-6 w-16 animate-pulse rounded-lg bg-white/5 skeleton-shimmer" />}>
                <UserLevelBadge />
              </Suspense>
            </div>

            {/* Name + handle */}
            <div className="mt-6">
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-extrabold tracking-tight">
                  {PROFILE.name}
                </h1>
                <CheckCircle2 className="h-5 w-5 fill-blue-500 text-white" />
              </div>
              <p className="mt-0.5 text-sm text-white/50">
                @{PROFILE.username} · Product Owner QLK
              </p>
            </div>

            {/* Bio */}
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">
              {PROFILE.bio}
            </p>

            {/* Social icons row */}
            <div className="mt-4 flex items-center gap-1.5">
              <SocialIcon
                href={PROFILE.socials.discord}
                label="Discord"
                color="hover:bg-[#5865F2]/20 hover:text-[#5865F2] hover:border-[#5865F2]/40"
              >
                <DiscordIcon className="h-3.5 w-3.5" />
              </SocialIcon>
              <SocialIcon
                href={PROFILE.socials.github}
                label="GitHub"
                color="hover:bg-white/10 hover:text-white hover:border-white/40"
              >
                <GithubIcon className="h-3.5 w-3.5" />
              </SocialIcon>
              <SocialIcon
                href={`mailto:${PROFILE.socials.email}`}
                label="Email"
                color="hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/40"
                external={false}
              >
                <Mail className="h-3.5 w-3.5" />
              </SocialIcon>
            </div>

            {/* Stats row */}
            <Suspense fallback={<StatsSkeleton />}>
              <DashboardStats />
            </Suspense>

            {/* CTA */}
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              {isLoggedIn ? (
                <>
                  <Link href="/new" className="flex-1">
                    <Button
                      className="group relative w-full overflow-hidden border-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30 transition hover:shadow-xl hover:shadow-purple-500/40"
                      size="lg"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-0 transition-opacity group-hover:opacity-100" />
                      <span className="relative flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Tạo yêu cầu mới
                      </span>
                    </Button>
                  </Link>
                  <Link href="/my-requests" className="flex-1">
                    <Button
                      className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10"
                      size="lg"
                      variant="outline"
                    >
                      <Inbox className="h-4 w-4" />
                      Yêu cầu của tôi
                    </Button>
                  </Link>
                </>
              ) : (
                <Link href="/login" className="flex-1">
                  <Button
                    className="group relative w-full overflow-hidden border-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30"
                    size="lg"
                  >
                    <span className="relative flex items-center gap-2">
                      <DiscordIcon className="h-4 w-4" />
                      Đăng nhập Discord để gửi yêu cầu
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Footer strip */}
          <div className="border-t border-white/5 bg-black/30 px-6 py-3">
            <div className="flex items-center justify-between text-[11px] text-white/40">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-amber-300" />
                QLK-Support · Hệ thống nội bộ
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                Đang online
              </span>
            </div>
          </div>
        </div>

        {/* 4 loại yêu cầu */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/60">
              Loại yêu cầu được hỗ trợ
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <TypeChip emoji="🐞" label="Báo lỗi" color="from-red-500/10 to-red-500/5 border-red-500/20" />
            <TypeChip emoji="✨" label="Tính năng mới" color="from-violet-500/10 to-violet-500/5 border-violet-500/20" />
            <TypeChip emoji="🔄" label="Cập nhật" color="from-blue-500/10 to-blue-500/5 border-blue-500/20" />
            <TypeChip emoji="⚡" label="Cải tiến" color="from-amber-500/10 to-amber-500/5 border-amber-500/20" />
          </div>
        </div>
      </main>
    </div>
  );
}

async function UserLevelBadge() {
  const supabase = getSupabaseAdmin();
  const { count } = await supabase
    .from('requests')
    .select('id', { count: 'exact', head: true });
  const total = count ?? 0;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-2.5 py-1 text-xs font-bold text-amber-300 shadow-lg shadow-amber-500/10">
      <Zap className="h-3 w-3 fill-amber-300" />
      Lv.{Math.max(1, Math.floor(total / 5) + 1)}
    </div>
  );
}

async function DashboardStats() {
  const supabase = getSupabaseAdmin();
  const [total, done, inProgress] = await Promise.all([
    supabase.from('requests').select('id', { count: 'exact', head: true }),
    supabase
      .from('requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'done'),
    supabase
      .from('requests')
      .select('id', { count: 'exact', head: true })
      .in('status', ['received', 'in_progress']),
  ]);

  const stats = {
    total: total.count ?? 0,
    done: done.count ?? 0,
    inProgress: inProgress.count ?? 0,
  };

  return (
    <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-black/30">
      <StatCell
        value={stats.total}
        label="yêu cầu"
        accent="text-indigo-300"
      />
      <StatCell
        value={stats.inProgress}
        label="đang xử lý"
        accent="text-amber-300"
      />
      <StatCell
        value={stats.done}
        label="hoàn thành"
        accent="text-emerald-300"
      />
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-black/30 skeleton-shimmer">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-2 py-4">
          <div className="h-6 w-10 rounded bg-white/5" />
          <div className="h-3 w-16 rounded bg-white/5" />
        </div>
      ))}
    </div>
  );
}

function StatCell({
  value,
  label,
  accent,
}: {
  value: number;
  label: string;
  accent: string;
}) {
  return (
    <div className="flex flex-col items-center gap-0.5 py-3">
      <div className={`text-xl font-bold ${accent}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-white/50">
        {label}
      </div>
    </div>
  );
}

function SocialIcon({
  href,
  label,
  color,
  children,
  external = true,
}: {
  href: string;
  label: string;
  color: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/60 transition ${color}`}
    >
      {children}
    </a>
  );
}

function TypeChip({
  emoji,
  label,
  color,
}: {
  emoji: string;
  label: string;
  color: string;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl border bg-gradient-to-br ${color} px-3 py-2 text-sm`}
    >
      <span className="text-lg">{emoji}</span>
      <span className="font-medium text-white/90">{label}</span>
    </div>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25-1.845-.276-3.68-.276-5.487 0-.164-.394-.405-.875-.617-1.25a.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 00.031.056 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 01.078.01c.12.098.246.197.373.29a.077.077 0 01-.006.128 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.84 19.84 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 00-.031-.03zM8.02 15.33c-1.183 0-2.158-1.085-2.158-2.419 0-1.333.956-2.419 2.158-2.419 1.21 0 2.177 1.095 2.158 2.42 0 1.333-.956 2.418-2.158 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
