import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

interface RadioCardGroupProps<V extends string = string> {
  options: SelectOption<V>[];
  value: V | null;
  onChange: (v: V) => void;
  name: string;
  columns?: 2 | 3 | 4;
  disabled?: boolean;
}

export function RadioCardGroup<V extends string = string>({
  options,
  value,
  onChange,
  name,
  columns = 2,
  disabled,
}: RadioCardGroupProps<V>) {
  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
  }[columns];

  return (
    <div className={cn('grid gap-2', gridCols)}>
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              'relative flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition-all duration-200',
              'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]',
              selected && 'border-indigo-500/70 bg-indigo-500/10 ring-1 ring-indigo-500/30 shadow-lg shadow-indigo-500/5',
              disabled && 'pointer-events-none opacity-50'
            )}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              disabled={disabled}
              className="sr-only"
            />
            <div className="flex items-center gap-2">
              {opt.icon}
              <span className="text-sm font-medium text-white/90">{opt.label}</span>
            </div>
            {opt.description && (
              <span className="text-xs text-white/40">
                {opt.description}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}
