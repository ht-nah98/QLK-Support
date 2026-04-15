import { Suspense } from 'react';
import { LoginForm } from './login-form';

export const metadata = {
  title: 'Đăng nhập',
};

export default function LoginPage() {
  return (
    <div className="dark-page flex items-center justify-center p-4">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
