import { ImageResponse } from 'next/og';

export const runtime = 'edge';

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || 'https://qlk-support.vercel.app';

export async function GET() {
  const avatarUrl = `${APP_URL}/avatar.png`;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0a12',
          backgroundImage:
            'radial-gradient(ellipse at top left, #4338ca 0%, transparent 50%), radial-gradient(ellipse at bottom right, #be185d 0%, transparent 50%)',
          padding: 40,
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Glass Card */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'row',
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 28,
            overflow: 'hidden',
            boxShadow: '0 25px 80px rgba(0,0,0,0.5)',
          }}
        >
          {/* Left: Avatar + Badge */}
          <div
            style={{
              width: 320,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 30px',
              backgroundImage:
                'linear-gradient(180deg, rgba(99,102,241,0.15) 0%, rgba(168,85,247,0.1) 50%, rgba(236,72,153,0.1) 100%)',
              borderRight: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {/* Avatar ring */}
            <div
              style={{
                width: 160,
                height: 160,
                borderRadius: 80,
                backgroundImage:
                  'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
                padding: 4,
                display: 'flex',
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 76,
                  backgroundColor: '#0a0a12',
                  padding: 4,
                  display: 'flex',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarUrl}
                  alt="avatar"
                  width={144}
                  height={144}
                  style={{ borderRadius: 72, objectFit: 'cover' }}
                />
              </div>
            </div>

            {/* Verified badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: 'rgba(16,185,129,0.15)',
                border: '1px solid rgba(16,185,129,0.3)',
                borderRadius: 999,
                padding: '6px 14px',
                fontSize: 16,
                color: '#6ee7b7',
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  backgroundColor: '#10b981',
                  borderRadius: 4,
                  display: 'flex',
                }}
              />
              Verified PO
            </div>

            {/* Level badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                backgroundImage:
                  'linear-gradient(90deg, rgba(245,158,11,0.2), rgba(249,115,22,0.2))',
                border: '1px solid rgba(251,191,36,0.35)',
                color: '#fcd34d',
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              ⚡ Lv.1
            </div>
          </div>

          {/* Right: Content */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: '40px 48px',
            }}
          >
            {/* Name row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 800,
                  color: 'white',
                  letterSpacing: -1,
                  display: 'flex',
                }}
              >
                Tiến Anh
              </div>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                ✓
              </div>
            </div>

            {/* Handle */}
            <div
              style={{
                fontSize: 22,
                color: 'rgba(255,255,255,0.45)',
                marginBottom: 20,
                display: 'flex',
              }}
            >
              @anhht98 · Product Owner QLK
            </div>

            {/* Description */}
            <div
              style={{
                fontSize: 22,
                color: 'rgba(255,255,255,0.75)',
                lineHeight: 1.5,
                display: 'flex',
                marginBottom: 30,
              }}
            >
              Nơi tiếp nhận feedback, bug report, feature request về tool QLK một cách chuẩn hóa và có hệ thống.
            </div>

            {/* Footer: Chips + CTA */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Chip emoji="🐞" label="Báo lỗi" bg="rgba(239,68,68,0.15)" border="rgba(239,68,68,0.3)" />
                <Chip emoji="✨" label="Tính năng" bg="rgba(168,85,247,0.15)" border="rgba(168,85,247,0.3)" />
                <Chip emoji="🔄" label="Cập nhật" bg="rgba(59,130,246,0.15)" border="rgba(59,130,246,0.3)" />
                <Chip emoji="⚡" label="Cải tiến" bg="rgba(245,158,11,0.15)" border="rgba(245,158,11,0.3)" />
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundImage:
                    'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: 12,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                QLK-Support →
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}

function Chip({
  emoji,
  label,
  bg,
  border,
}: {
  emoji: string;
  label: string;
  bg: string;
  border: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        backgroundColor: bg,
        border: `1px solid ${border}`,
        color: 'rgba(255,255,255,0.9)',
        padding: '6px 12px',
        borderRadius: 10,
        fontSize: 15,
        fontWeight: 500,
      }}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </div>
  );
}
