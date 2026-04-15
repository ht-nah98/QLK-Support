'use client';

import * as React from 'react';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

export interface UploadedImage {
  url: string;
  file_name: string;
  file_size: number;
}

interface ImageUploaderProps {
  value: UploadedImage[];
  onChange: (v: UploadedImage[]) => void;
  max?: number;
  disabled?: boolean;
}

export function ImageUploader({
  value,
  onChange,
  max = 5,
  disabled,
}: ImageUploaderProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = max - value.length;
    const list = Array.from(files).slice(0, remaining);
    if (files.length > remaining) {
      toast({
        title: 'Quá số lượng',
        description: `Chỉ upload được tối đa ${max} ảnh`,
        variant: 'warning',
      });
    }

    setUploading(true);
    const uploaded: UploadedImage[] = [];
    for (const file of list) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast({
            title: `Lỗi upload ${file.name}`,
            description: data.error || 'Không rõ',
            variant: 'error',
          });
          continue;
        }
        uploaded.push(data);
      } catch {
        toast({
          title: `Lỗi mạng`,
          description: file.name,
          variant: 'error',
        });
      }
    }
    onChange([...value, ...uploaded]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  }

  function remove(url: string) {
    onChange(value.filter((img) => img.url !== url));
  }

  const canAdd = value.length < max && !disabled;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {value.map((img) => (
          <div
            key={img.url}
            className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-white/5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.url}
              alt={img.file_name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => remove(img.url)}
              className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 opacity-0 shadow transition group-hover:opacity-100 hover:bg-red-500/80 backdrop-blur"
              aria-label="Xóa"
            >
              <X className="h-3.5 w-3.5 text-white" />
            </button>
          </div>
        ))}

        {canAdd && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={cn(
              'flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-xs transition-all duration-200',
              'border-white/15 text-white/40 hover:border-indigo-400/50 hover:bg-indigo-500/5 hover:text-indigo-300',
              uploading && 'pointer-events-none opacity-60'
            )}
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            <span>{uploading ? 'Đang tải...' : 'Thêm ảnh'}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <p className="text-xs text-white/30">
        Tối đa {max} ảnh, mỗi ảnh ≤ 5MB. JPG/PNG/WEBP/GIF.
      </p>
    </div>
  );
}
