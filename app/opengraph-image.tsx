import { ImageResponse } from 'next/og';

export const alt = 'Rizky Sendiko — The Kotlin Specialist';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          background: 'linear-gradient(135deg, #4D2DB7 0%, #341A8C 55%, #190C47 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            fontSize: '28px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: 'rgba(255,255,255,0.85)',
          }}
        >
          <div
            style={{
              width: '18px',
              height: '18px',
              backgroundColor: '#E8B50D',
            }}
          />
          <span>sendiko.dev</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <div
            style={{
              fontSize: '86px',
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: '-0.04em',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <span>Rizky Sendiko,</span>
            <span style={{ display: 'flex' }}>
              The Kotlin Specialist
              <span style={{ color: '#E8B50D' }}>.</span>
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: '3px',
              backgroundColor: '#E8B50D',
            }}
          />

          <div
            style={{
              fontSize: '30px',
              color: 'rgba(255,255,255,0.82)',
              letterSpacing: '-0.01em',
            }}
          >
            Native Android, Jetpack Compose & cross-platform mobile engineering
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
