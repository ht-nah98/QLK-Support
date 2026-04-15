import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { getSession } from '@/lib/auth';
import { NewRequestForm } from './new-request-form';

export const metadata = { title: 'Tạo yêu cầu mới' };

export default async function NewRequestPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login?redirect=/new');
  }
  return (
    <div className="dark-page">
      <Header />
      <main className="container mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Tạo yêu cầu mới
          </h1>
          <p className="mt-1 text-sm text-white/50">
            Điền thông tin chi tiết để admin xử lý nhanh và chính xác nhất.
          </p>
        </div>
        <NewRequestForm />
      </main>
    </div>
  );
}
