'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, Inbox, LayoutDashboard, Plus } from 'lucide-react';
import { discordAvatarUrl } from '@/lib/utils';

interface Me {
  id: string;
  discord_id: string | null;
  username: string;
  avatar: string | null;
  role: 'user' | 'admin';
  auth_method: 'discord' | 'admin_credentials';
}

export function Header() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setMe(d.user))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setMe(null);
    router.push('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-black/20 backdrop-blur-xl">
      <div className="container mx-auto max-w-6xl flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white text-xs font-bold shadow-lg shadow-purple-500/20">
            Q
          </span>
          <span>QLK-Support</span>
        </Link>

        <nav className="flex items-center gap-1">
          {loading ? null : me ? (
            <>
              {me.role === 'admin' && (
                <Link href="/admin">
                  <Button size="sm" variant="ghost" className="text-white/60 hover:text-white hover:bg-white/10">
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              )}
              <Link href="/my-requests">
                <Button size="sm" variant="ghost" className="text-white/60 hover:text-white hover:bg-white/10">
                  <Inbox className="h-4 w-4" />
                  <span className="hidden sm:inline">Yêu cầu của tôi</span>
                </Button>
              </Link>
              <Link href="/new">
                <Button size="sm" className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-0 shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-shadow">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Tạo yêu cầu</span>
                </Button>
              </Link>
              <div className="flex items-center gap-2 pl-2 ml-1 border-l border-white/10">
                {me.discord_id && (
                  <Image
                    src={discordAvatarUrl(me.discord_id, me.avatar)}
                    alt={me.username}
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-full ring-2 ring-white/10"
                    sizes="28px"
                  />
                )}
                <span className="text-sm font-medium text-white/80 hidden md:inline">
                  {me.username}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={logout}
                  aria-label="Đăng xuất"
                  className="text-white/40 hover:text-white hover:bg-white/10 h-8 w-8"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm" className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-0 shadow-lg shadow-purple-500/25">
                Đăng nhập
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
