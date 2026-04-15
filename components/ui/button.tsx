'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { sfx } from '@/lib/sfx';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a12] disabled:pointer-events-none disabled:opacity-50 active:scale-95',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-0 shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/35 hover:brightness-110',
        destructive:
          'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30',
        outline:
          'border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:border-white/25',
        secondary:
          'bg-white/10 text-white border border-white/10 hover:bg-white/15',
        ghost: 'text-white/60 hover:bg-white/10 hover:text-white',
        link: 'text-indigo-400 underline-offset-4 hover:underline hover:text-indigo-300',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-lg px-3',
        lg: 'h-11 rounded-lg px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  silent?: boolean;
}

const SFX_VARIANTS = new Set(['default', 'destructive']);

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, silent, onClick, ...props }, ref) => {
    const shouldPlaySfx =
      !silent && SFX_VARIANTS.has(variant ?? 'default');

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (shouldPlaySfx) sfx.play('pop');
      if (onClick) onClick(e);
    };

    const motionProps = props as unknown as HTMLMotionProps<'button'>;
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        onClick={handleClick}
        className={cn(buttonVariants({ variant, size, className }))}
        {...motionProps}
      />
    );
  }
);
Button.displayName = 'Button';

export { buttonVariants };
