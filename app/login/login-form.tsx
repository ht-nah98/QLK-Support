'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import { Loader2, ArrowLeft, Shield } from 'lucide-react';

export function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const redirect = searchParams.get('redirect') || '/';
  const errorParam = searchParams.get('error');
  const [showAdmin, setShowAdmin] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: 'Đăng nhập thất bại',
          description: data.error || 'Vui lòng thử lại',
          variant: 'error',
        });
        return;
      }
      toast({
        title: 'Đăng nhập thành công',
        description: `Chào ${data.user.username}!`,
        variant: 'success',
      });
      router.push('/admin');
      router.refresh();
    } catch {
      toast({
        title: 'Lỗi kết nối',
        description: 'Không thể kết nối tới máy chủ',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Glass card */}
      <div className="glass-card overflow-hidden">
        {/* Header gradient strip */}
        <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

        <div className="p-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 font-semibold mb-4"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white text-sm font-bold shadow-lg shadow-purple-500/25">
              Q
            </span>
            <span className="text-lg text-white">QLK-Support</span>
          </Link>
          <h1 className="text-xl font-bold text-white">Đăng nhập</h1>
          <p className="mt-1 text-sm text-white/50">
            {showAdmin
              ? 'Đăng nhập với tài khoản admin'
              : 'Đăng nhập bằng Discord để tiếp tục'}
          </p>
        </div>

        <div className="px-8 pb-6 space-y-4">
          {errorParam && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {errorParam}
            </div>
          )}

          {!showAdmin ? (
            <a
              href={`/api/auth/discord?redirect=${encodeURIComponent(redirect)}`}
              className="block"
            >
              <Button
                className="w-full bg-[#5865F2] hover:bg-[#4752c4] text-white border-0 shadow-lg shadow-[#5865F2]/25 hover:shadow-xl hover:shadow-[#5865F2]/35 h-11"
                size="lg"
              >
                <DiscordIcon className="h-5 w-5" />
                Đăng nhập bằng Discord
              </Button>
            </a>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-white/70">Tên đăng nhập</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  disabled={loading}
                  placeholder="admin"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/70">Mật khẩu</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  placeholder="••••••••"
                />
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <Shield className="h-4 w-4" />
                Đăng nhập Admin
              </Button>
            </form>
          )}
        </div>

        <div className="border-t border-white/5 bg-black/20 px-8 py-4 text-center">
          <button
            type="button"
            onClick={() => setShowAdmin((v) => !v)}
            className="text-xs text-white/40 hover:text-white/70 underline-offset-4 hover:underline transition"
          >
            {showAdmin ? (
              <span className="inline-flex items-center gap-1">
                <ArrowLeft className="h-3 w-3" />
                Quay lại đăng nhập Discord
              </span>
            ) : (
              'Đăng nhập admin với username/password'
            )}
          </button>
        </div>
      </div>
    </div>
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
