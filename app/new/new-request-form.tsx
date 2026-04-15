'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioCardGroup, SelectOption } from '@/components/ui/select';
import { ImageUploader, UploadedImage } from '@/components/forms/image-uploader';
import { useToast } from '@/components/ui/toast';
import { Loader2, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '@/lib/sfx';
import type { RequestType, RequestPriority } from '@/lib/types';
import {
  TYPE_META,
  PRIORITY_META,
  DESCRIPTION_PROMPTS,
} from '@/lib/request-meta';

const TYPE_OPTIONS: SelectOption<RequestType>[] = (
  Object.keys(TYPE_META) as RequestType[]
).map((k) => ({
  value: k,
  label: `${TYPE_META[k].emoji} ${TYPE_META[k].label}`,
  description: TYPE_META[k].description,
}));

const PRIORITY_OPTIONS: SelectOption<RequestPriority>[] = (
  Object.keys(PRIORITY_META) as RequestPriority[]
).map((k) => ({
  value: k,
  label: PRIORITY_META[k].label,
  description: PRIORITY_META[k].description,
}));

export function NewRequestForm() {
  const router = useRouter();
  const { toast } = useToast();

  const [type, setType] = useState<RequestType | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<RequestPriority | null>(null);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type || !priority) {
      toast({
        title: 'Thiếu thông tin',
        description: 'Chọn loại và mức ưu tiên',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          title,
          description,
          priority,
          images: images.map((i) => i.url),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: 'Không gửi được',
          description:
            data.error ||
            Object.values(data.issues || {})
              .flat()
              .join(', ') ||
            'Vui lòng kiểm tra lại',
          variant: 'error',
        });
        return;
      }
      toast({
        title: 'Đã gửi yêu cầu',
        description: `Mã #${data.request.request_number}`,
        variant: 'success',
      });

      // Success feedback
      sfx.play('success');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#ec4899'],
      });

      router.push(`/my-requests/${data.request.id}`);
      router.refresh();
    } catch {
      toast({
        title: 'Lỗi kết nối',
        description: 'Không thể kết nối tới máy chủ',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const guidedPrompt = type ? DESCRIPTION_PROMPTS[type] : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass-card p-6 space-y-5">
        <div className="space-y-2">
          <Label className="text-white/80">Loại yêu cầu *</Label>
          <RadioCardGroup
            name="type"
            options={TYPE_OPTIONS}
            value={type}
            onChange={setType}
            columns={4}
            disabled={submitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="title" className="text-white/80">Tiêu đề *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Mô tả ngắn gọn (10-100 ký tự)"
            maxLength={100}
            minLength={10}
            required
            disabled={submitting}
          />
          <p className="text-xs text-white/30">
            {title.length}/100 ký tự
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-white/80">Mô tả chi tiết *</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              guidedPrompt ||
              'Hãy mô tả chi tiết: hiện trạng, mong muốn, lý do, các bước tái hiện nếu có...'
            }
            rows={10}
            maxLength={3000}
            minLength={30}
            required
            disabled={submitting}
            className="font-mono text-sm"
          />
          <p className="text-xs text-white/30">
            {description.length}/3000 ký tự (tối thiểu 30)
          </p>
        </div>

        <div className="space-y-2">
          <Label className="text-white/80">Mức ưu tiên *</Label>
          <RadioCardGroup
            name="priority"
            options={PRIORITY_OPTIONS}
            value={priority}
            onChange={setPriority}
            columns={3}
            disabled={submitting}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-white/80">Hình ảnh minh họa</Label>
          <ImageUploader
            value={images}
            onChange={setImages}
            max={5}
            disabled={submitting}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={submitting}
          className="text-white/50 hover:text-white"
        >
          Hủy
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Gửi yêu cầu
        </Button>
      </div>
    </form>
  );
}
