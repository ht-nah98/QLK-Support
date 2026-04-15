'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { X, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';

type ToastVariant = 'default' | 'success' | 'error' | 'warning';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toast: (t: Omit<ToastItem, 'id'>) => void;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = React.useCallback(
    (input: Omit<ToastItem, 'id'>) => {
      const id = Math.random().toString(36).slice(2, 10);
      const item: ToastItem = {
        duration: 4000,
        variant: 'default',
        ...input,
        id,
      };
      setToasts((prev) => [...prev, item]);
      if (item.duration && item.duration > 0) {
        setTimeout(() => dismiss(id), item.duration);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onClose={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const VARIANT_CONFIG = {
  default: {
    bg: 'bg-white/[0.08] border-white/10',
    icon: <Info className="h-4 w-4 text-white/70" />,
  },
  success: {
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
  },
  error: {
    bg: 'bg-red-500/10 border-red-500/20',
    icon: <AlertCircle className="h-4 w-4 text-red-400" />,
  },
  warning: {
    bg: 'bg-amber-500/10 border-amber-500/20',
    icon: <AlertTriangle className="h-4 w-4 text-amber-400" />,
  },
};

function ToastCard({
  toast,
  onClose,
}: {
  toast: ToastItem;
  onClose: () => void;
}) {
  const config = VARIANT_CONFIG[toast.variant || 'default'];

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-right-4',
        config.bg
      )}
    >
      <div className="mt-0.5 flex-shrink-0">{config.icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">{toast.title}</p>
        {toast.description && (
          <p className="text-xs mt-1 text-white/60">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="text-white/30 hover:text-white/70 flex-shrink-0 transition"
        aria-label="Đóng"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
