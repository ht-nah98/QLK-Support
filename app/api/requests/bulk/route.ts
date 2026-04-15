import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, AuthError } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { isValidStatusTransition } from '@/lib/validations';
import type { RequestStatus } from '@/lib/types';

const bulkSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('status'),
    ids: z.array(z.string().uuid()).min(1).max(100),
    status: z.enum([
      'new',
      'received',
      'in_progress',
      'done',
      'rejected',
      'archived',
    ]),
  }),
  z.object({
    action: z.literal('archive'),
    ids: z.array(z.string().uuid()).min(1).max(100),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = bulkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dữ liệu không hợp lệ',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: current, error: fetchErr } = await supabase
      .from('requests')
      .select('id, status')
      .in('id', parsed.data.ids);

    if (fetchErr) {
      return NextResponse.json({ error: fetchErr.message }, { status: 500 });
    }

    const targetStatus: RequestStatus =
      parsed.data.action === 'archive' ? 'archived' : parsed.data.status;

    const success: string[] = [];
    const failed: { id: string; reason: string }[] = [];
    const toUpdate: string[] = [];

    for (const row of current || []) {
      if (!isValidStatusTransition(row.status, targetStatus)) {
        failed.push({
          id: row.id,
          reason: `${row.status} → ${targetStatus} không hợp lệ`,
        });
        continue;
      }
      toUpdate.push(row.id);
    }

    const missing = parsed.data.ids.filter(
      (id) => !(current || []).some((r) => r.id === id)
    );
    for (const id of missing) {
      failed.push({ id, reason: 'Không tìm thấy' });
    }

    if (toUpdate.length > 0) {
      const { error: updateErr } = await supabase
        .from('requests')
        .update({ status: targetStatus })
        .in('id', toUpdate);

      if (updateErr) {
        return NextResponse.json(
          { error: updateErr.message },
          { status: 500 }
        );
      }

      await supabase
        .from('status_history')
        .update({ changed_by: session.sub })
        .in('request_id', toUpdate)
        .eq('new_status', targetStatus)
        .is('changed_by', null);

      success.push(...toUpdate);
    }

    return NextResponse.json({ success, failed });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

export const runtime = 'nodejs';
