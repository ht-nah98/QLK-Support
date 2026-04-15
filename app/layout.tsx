import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/toast';
import { BackgroundFX } from '@/components/layout/background-vfx';

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || 'https://qlk-support.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'Tiến Anh (@anhht98) — PO QLK · QLK-Support',
    template: '%s | QLK-Support',
  },
  description:
    'Hệ thống tiếp nhận feedback, báo lỗi và yêu cầu tính năng cho bộ công cụ QLK. Quy trình chuẩn hóa, minh bạch và chuyên nghiệp.',
  keywords: ['QLK', 'Support', 'Feedback', 'Bug Report', 'Feature Request', 'Product Management'],
  authors: [{ name: 'Tiến Anh', url: 'https://github.com/anhht98' }],
  creator: 'Tiến Anh',
  openGraph: {
    title: 'Tiến Anh (@anhht98) — PO QLK Support',
    description:
      'Gửi và theo dõi các yêu cầu hỗ trợ cho bộ tool QLK một cách chuẩn hóa.',
    url: APP_URL,
    siteName: 'QLK-Support',
    locale: 'vi_VN',
    type: 'website',
    images: [
      { url: '/api/og', width: 1200, height: 630, alt: 'Tiến Anh — QLK-Support' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tiến Anh (@anhht98) — PO QLK Support',
    description: 'Hệ thống gửi yêu cầu hỗ trợ cho bộ tool QLK.',
    images: ['/api/og'],
  },
  category: 'technology',
};

export const viewport = {
  themeColor: '#0a0a12',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen bg-[#0a0a12] text-white antialiased">
        <BackgroundFX />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
