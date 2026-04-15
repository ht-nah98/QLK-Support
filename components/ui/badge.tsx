import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-indigo-500/20 text-indigo-300',
        secondary:
          'border-transparent bg-white/10 text-white/70',
        destructive:
          'border-transparent bg-red-500/15 text-red-300',
        outline: 'text-white/80 border-white/20',
        success:
          'border-transparent bg-emerald-500/15 text-emerald-400',
        warning:
          'border-transparent bg-amber-500/15 text-amber-400',
        info: 'border-transparent bg-blue-500/15 text-blue-400',
        danger:
          'border-transparent bg-red-500/15 text-red-400',
        muted:
          'border-transparent bg-white/10 text-white/50',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
