import { NextRequest, NextResponse } from 'next/server';
import { requireUser, AuthError, getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { createRequestSchema } from '@/lib/validations';

/**
 * POST /api/requests — tạo request mới (user).
 */
export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const parsed = createRequestSchema.safeParse(body);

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

    // Spam Protection: Rate limit check (60 seconds)
    const { data: lastRequest } = await supabase
      .from('requests')
      .select('created_at')
      .eq('user_id', session.sub)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (lastRequest) {
      const lastTime = new Date(lastRequest.created_at).getTime();
      const now = Date.now();
      const secondsSinceLast = (now - lastTime) / 1000;

      if (secondsSinceLast < 60) {
        return NextResponse.json(
          {
            error: `Vui lòng đợi ${Math.ceil(60 - secondsSinceLast)} giây trước khi gửi yêu cầu tiếp theo.`,
          },
          { status: 429 }
        );
      }
    }

    const { type, title, description, priority, images } = parsed.data;

    const { data: request, error: insertErr } = await supabase
      .from('requests')
      .insert({
        user_id: session.sub,
        type,
        title,
        description,
        priority,
        status: 'new',
      })
      .select('*')
      .single();

    if (insertErr || !request) {
      return NextResponse.json(
        { error: insertErr?.message || 'Không tạo được yêu cầu' },
        { status: 500 }
      );
    }

    if (images && images.length > 0) {
      const imageRows = images.map((url) => ({
        request_id: request.id,
        image_url: url,
        file_name: url.split('/').pop() || 'image',
        file_size: 0,
      }));
      await supabase.from('request_images').insert(imageRows);
    }

    return NextResponse.json({ request }, { status: 201 });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

/**
 * GET /api/requests — list requests của user hiện tại.
 * Admin có thể xem tất cả nếu query ?scope=all (được dùng ở /admin).
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const priority = searchParams.get('priority');
    const q = searchParams.get('q')?.trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get('limit') || '20', 10))
    );
    const offset = (page - 1) * limit;

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('requests')
      .select(
        'id, request_number, user_id, type, title, description, priority, status, admin_note, created_at, updated_at, archived_at',
        { count: 'exact' }
      );

    if (scope === 'all') {
      if (session.role !== 'admin') {
        return NextResponse.json(
          { error: 'Không có quyền' },
          { status: 403 }
        );
      }
    } else {
      query = query.eq('user_id', session.sub);
    }

    if (status) query = query.eq('status', status);
    if (type) query = query.eq('type', type);
    if (priority) query = query.eq('priority', priority);
    if (q) {
      query = query.textSearch('fts', q, {
        config: 'simple',
        type: 'websearch',
      });
    }

    query = query.order('created_at', { ascending: false }).range(
      offset,
      offset + limit - 1
    );

    const { data, error, count } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      requests: data || [],
      total: count ?? 0,
      page,
      limit,
    });
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

export const runtime = 'nodejs';
