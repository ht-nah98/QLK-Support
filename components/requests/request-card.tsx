'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { TYPE_META, PRIORITY_META, STATUS_META } from '@/lib/request-meta';
import { relativeTimeVi } from '@/lib/utils';
import type { FeatureRequest } from '@/lib/types';
import { cn } from '@/lib/utils';
import { motion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { MouseEvent } from 'react';

interface RequestCardProps {
  request: FeatureRequest;
  href: string;
}

export function RequestCard({ request, href }: RequestCardProps) {
  const type = TYPE_META[request.type];
  const priority = PRIORITY_META[request.priority];
  const status = STATUS_META[request.status];

  // Spotlight effect logic
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const background = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, rgba(99, 102, 241, 0.15), transparent 80%)`;

  return (
    <Link
      href={href}
      onMouseMove={handleMouseMove}
      className="group relative block rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-lg transition-all duration-200 hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/5"
    >
      {/* Spotlight overlay */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{ background }}
      />

      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-white/40">
            <span className="font-mono">#{request.request_number}</span>
            <span className={cn('font-medium', type.color)}>
              {type.emoji} {type.label}
            </span>
            <span>·</span>
            <span>{relativeTimeVi(request.created_at)}</span>
          </div>
          <h3 className="mt-1 line-clamp-1 font-semibold text-white group-hover:text-indigo-200 transition-colors">
            {request.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-white/50">
            {request.description}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge className={status.badge}>{status.label}</Badge>
          <Badge className={priority.badge}>{priority.label}</Badge>
        </div>
      </div>
    </Link>
  );
}
