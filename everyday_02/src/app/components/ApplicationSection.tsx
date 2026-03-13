import { UserPlus } from 'lucide-react';
import bgImage from 'figma:asset/dbe9d5eeb07e861d4ccfe6dd335be31a9f39595f.png';
import { FadeUp } from './FadeUp';

/* 십자가 위 성경책 아이콘 — 구역예배 */
function BibleWithCross({ size = 24, color = 'currentColor', strokeWidth = 1.5 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {/* 책 외곽 */}
      <path d="M4 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4z" />
      {/* 척추선 */}
      <line x1="4" y1="6" x2="20" y2="6" />
      {/* 십자가 세로 */}
      <line x1="12" y1="10" x2="12" y2="18" />
      {/* 십자가 가로 */}
      <line x1="9" y1="13" x2="15" y2="13" />
    </svg>
  );
}

/* 펼쳐진 책 아이콘 — 교육부서 */
function OpenBook({ size = 24, color = 'currentColor', strokeWidth = 1.5 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {/* 펼쳐진 책 — 좌측 페이지 */}
      <path d="M2 6C2 6 6 5 12 6V19C6 18 2 19 2 19V6z" />
      {/* 펼쳐진 책 — 우측 페이지 */}
      <path d="M22 6C22 6 18 5 12 6V19C18 18 22 19 22 19V6z" />
      {/* 중앙 척추 */}
      <line x1="12" y1="6" x2="12" y2="19" />
    </svg>
  );
}

/* 심플 십자가 라인 아이콘 — 사역부서 */
function CrossLine({ size = 24, color = 'currentColor', strokeWidth = 1.5 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {/* 세로 */}
      <line x1="12" y1="3" x2="12" y2="21" />
      {/* 가로 */}
      <line x1="6" y1="8" x2="18" y2="8" />
    </svg>
  );
}

/* 기도하는 손 아이콘 — 중보기도 */
function PrayingHands({ size = 24, color = 'currentColor', strokeWidth = 1.5 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21C12 21 3 15 3 9a4 4 0 0 1 8-1 1 1 0 0 0 2 0 4 4 0 0 1 8 1c0 6-9 12-9 12z" />
    </svg>
  );
}

/* ─── Card data ──────────────────────────────────────────────────────────── */
const CARDS = [
  {
    id: 'new-family',
    tag: 'NEW FAMILY',
    title: '새가족신청',
    sub: '신청하기 →',
    Icon: UserPlus,
    bgPos: '0% 0%',
  },
  {
    id: 'cell-group',
    tag: 'CELL GROUP',
    title: '구역예배신청',
    sub: '신청하기 →',
    Icon: BibleWithCross,
    bgPos: '25% 30%',
  },
  {
    id: 'education',
    tag: 'EDUCATION',
    title: '교육부서신청',
    sub: '신청하기 →',
    Icon: OpenBook,
    bgPos: '50% 60%',
  },
  {
    id: 'ministry',
    tag: 'MINISTRY',
    title: '사역부서신청',
    sub: '신청하기 →',
    Icon: CrossLine,
    bgPos: '75% 40%',
  },
  {
    id: 'prayer',
    tag: 'INTERCESSION',
    title: '중보기도신청',
    sub: '신청하기 →',
    Icon: PrayingHands,
    bgPos: '100% 70%',
  },
];

/* ─── Section ───────────────────────────────────────────────────────────── */
export function ApplicationSection() {
  return (
    <section style={{ background: '#ffffff', padding: '30px 0 6rem' }}>
      <div style={{ maxWidth: 1600, margin: '0 auto', padding: '0 5%' }}>

        {/* ── Title (right-aligned) ── */}
        <FadeUp style={{ textAlign: 'right', marginBottom: '3rem' }}>
          <h2
            style={{
              fontFamily: "var(--font-main)",
              fontSize:   'var(--fs-section)',
              fontWeight: 800,
              lineHeight: 0.9,
              letterSpacing: '0.03em',
              color: '#0a0a0a',
              margin: 0,
            }}
          >
            EVERYDAY<br />APPLICATION
          </h2>
        </FadeUp>

        {/* ── Cards grid ── */}
        <div
          className="app-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '1rem',
          }}
        >
          {CARDS.map(({ id, tag, title, sub, Icon, bgPos }, idx) => (
            <FadeUp key={id} delay={idx * 80} style={{ textDecoration: 'none' }}>
              <a
                href="#"
                style={{ textDecoration: 'none' }}
              >
              <div
                className="app-card-inner"
                style={{
                  backgroundImage:    `url(${bgImage})`,
                  backgroundSize:     '300%',
                  backgroundPosition: bgPos,
                  borderRadius:  18,
                  padding:       '22px 18px 16px',
                  height:        260,
                  position:      'relative',
                  overflow:      'hidden',
                  display:       'flex',
                  flexDirection: 'column',
                  transition:    'transform 0.32s ease',
                  cursor:        'none',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-8px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
              >
                {/* navy overlay */}
                <div
                  style={{
                    position:      'absolute',
                    inset:         0,
                    background:    'rgba(10, 25, 70, 0.10)',
                    pointerEvents: 'none',
                    zIndex:        0,
                  }}
                />

                {/* tag */}
                <span
                  style={{
                    position:      'relative',
                    zIndex:        1,
                    fontFamily:    "var(--font-main)",
                    fontSize:      'var(--fs-p3)',
                    fontWeight:    800,
                    letterSpacing: '0.18em',
                    color:         'rgba(255,255,255,0.72)',
                    display:       'block',
                    marginBottom:  6,
                  }}
                >
                  {tag}
                </span>

                {/* title */}
                <span
                  style={{
                    position:      'relative',
                    zIndex:        1,
                    fontFamily:    "var(--font-main)",
                    fontSize:      'var(--fs-p1)',
                    fontWeight:    600,
                    color:         '#ffffff',
                    lineHeight:    1.2,
                    display:       'block',
                  }}
                >
                  {title}
                </span>

                {/* sub action */}
                <span
                  style={{
                    position:      'absolute',
                    zIndex:        1,
                    fontFamily:    "var(--font-main)",
                    fontSize:      '16px',
                    fontWeight:    600,
                    color:         'rgba(255,255,255,0.8)',
                    bottom:        16,
                    left:          18,
                  }}
                >
                  {sub}
                </span>

                {/* icon */}
                <div
                  style={{
                    position: 'absolute',
                    zIndex:   1,
                    right:    18,
                    bottom:   18,
                    opacity:  0.55,
                  }}
                >
                  <Icon size={52} color="#ffffff" strokeWidth={1.3} />
                </div>
              </div>
              </a>
            </FadeUp>
          ))}
        </div>

      </div>
    </section>
  );
}