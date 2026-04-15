import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireAdmin, AuthError } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import {
  updateRequestSchema,
  isValidStatusTransition,
} from '@/lib/validations';

/**
 * GET /api/requests/[id] — chi tiết request.
 * User chỉ xem được request của mình. Admin xem được tất cả.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const supabase = getSupabaseAdmin();
    const { data: request, error } = await supabase
      .from('requests')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !request) {
      return NextResponse.json(
        { error: 'Không tìm thấy yêu cầu' },
        { status: 404 }
      );
    }

    if (session.role !== 'admin' && request.user_id !== session.sub) {
      return NextResponse.json({ error: 'Không có quyền' }, { status: 403 });
    }

    const [{ data: images }, { data: history }, { data: user }] =
      await Promise.all([
        supabase
          .from('request_images')
          .select('*')
          .eq('request_id', params.id)
          .order('created_at'),
        supabase
          .from('status_history')
          .select('*')
          .eq('request_id', params.id)
          .order('created_at'),
        supabase
          .from('users')
          .select('id, discord_id, username, display_name, avatar')
          .eq('id', request.user_id)
          .single(),
      ]);

    return NextResponse.json({
      request,
      images: images || [],
      history: history || [],
      user: user || null,
    });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

/**
 * PATCH /api/requests/[id] — admin update status / admin_note.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = updateRequestSchema.safeParse(body);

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
      .eq('id', params.id)
      .single();

    if (fetchErr || !current) {
      return NextResponse.json(
        { error: 'Không tìm thấy yêu cầu' },
        { status: 404 }
      );
    }

    const update: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) {
      if (!isValidStatusTransition(current.status, parsed.data.status)) {
        return NextResponse.json(
          {
            error: `Không thể chuyển từ "${current.status}" sang "${parsed.data.status}"`,
          },
          { status: 400 }
        );
      }
      update.status = parsed.data.status;
    }
    if (parsed.data.admin_note !== undefined) {
      update.admin_note = parsed.data.admin_note;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { error: 'Không có thay đổi' },
        { status: 400 }
      );
    }

    const { data: updated, error: updateErr } = await supabase
      .from('requests')
      .update(update)
      .eq('id', params.id)
      .select('*')
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    if (update.status) {
      await supabase
        .from('status_history')
        .update({ changed_by: session.sub })
        .eq('request_id', params.id)
        .eq('new_status', update.status)
        .is('changed_by', null);
    }

    return NextResponse.json({ request: updated });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

/**
 * DELETE /api/requests/[id] — admin hard delete.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('requests')
      .delete()
      .eq('id', params.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

export const runtime = 'nodejs';
