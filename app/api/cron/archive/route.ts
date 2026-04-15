import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

/**
 * GET /api/cron/archive — Tự động lưu trữ các yêu cầu đã hoàn thành quá 30 ngày.
 * Được gọi bởi Vercel Cron Job.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  
  // Bảo mật: Kiểm tra CRON_SECRET từ Vercel
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const supabase = getSupabaseAdmin();
    
    // Tính toán mốc thời gian: 30 ngày trước
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Tìm và cập nhật các request status 'done' hoặc 'rejected' có updated_at < thirtyDaysAgo
    const { data, error } = await supabase
      .from('requests')
      .update({ 
        status: 'archived',
        archived_at: new Date().toISOString()
      })
      .in('status', ['done', 'rejected'])
      .lt('updated_at', thirtyDaysAgo.toISOString())
      .select('id');

    if (error) {
      console.error('Cron Archive Error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: 'Lưu trữ thành công',
      archived_count: data?.length || 0,
    });
  } catch (e) {
    console.error('Cron Execution Logic Error:', e);
    return NextResponse.json({ error: 'Lỗi thực thi Cron' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
