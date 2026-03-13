import { useRef, useState, useEffect } from 'react';

/* ─── util ─────────────────────────────────────────────────────────────── */
const lerp  = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const IMG_URL =
  'https://images.unsplash.com/photo-1763588122512-d368f0bf8dec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1800';

export function NewFamilySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);   // scroll progress  0 → 1

  useEffect(() => {
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const scrolled    = -el.getBoundingClientRect().top;
      const totalScroll = el.offsetHeight - window.innerHeight;
      if (totalScroll <= 0) return;                              // guard ÷0 / NaN
      const raw = scrolled / totalScroll;
      setP(Number.isFinite(raw) ? clamp(raw, 0, 1) : 0);       // double-check NaN/Inf
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  /* ─────────────────────────────────────────────────────────────────────
   *  IMAGE  — rectangle → fullscreen, all in vh / %
   *  Only use left + width (no right), so width is always respected.
   * ───────────────────────────────────────────────────────────────────── */
  const imgLeftPct   = lerp(16,   0,   p);   // % from left edge
  const imgWidthPct  = lerp(68,  100,  p);   // %
  const imgTopVH     = lerp(42,   0,   p);   // vh from sticky top
  const imgHeightVH  = lerp(22,  100,  p);   // vh   ← pure vh, no window.innerHeight
  const imgRadius    = lerp(10,   0,   p);   // px corner

  /* ─────────────────────────────────────────────────────────────────────
   *  TEXT  — simple `top: X%` positioning, NO transform on the container
   *  (avoids compositor double-paint from inset:0 + translateY)
   *  top: 8% → 35%  (near-top → vertically centred in 100vh)
   * ───────────────────────────────────────────────────────────────────── */
  const textTopPct = lerp(8, 35, p);

  /* colour: black → white, starts at p=0.15 */
  const whiteT    = clamp((p - 0.15) / 0.30, 0, 1);
  const ch        = Math.round(255 * whiteT);
  const textColor = `rgb(${ch},${ch},${ch})`;
  const textShadow = whiteT > 0
    ? `0 2px 18px rgba(0,0,0,${(whiteT * 0.5).toFixed(3)})`
    : 'none';

  /* dark scrim INSIDE image div → never touches white background */
  const scrimAlpha = lerp(0, 0.48, p);

  /* CTA button */
  const btnT       = clamp((p - 0.65) / 0.28, 0, 1);
  const btnOpacity = btnT;
  const btnSlide   = lerp(16, 0, btnT);

  return (
    /*
     *  height: 200vh  →  100vh visible (sticky) + 100vh scroll buffer
     *  The outer div must NOT have overflow:hidden so sticky works.
     */
    <div ref={sectionRef} className="newfamily-scroll-wrapper" style={{ height: '200vh', position: 'relative' }} data-default-cursor>

      {/* ── Sticky viewport ── */}
      <div
        style={{
          position:   'sticky',
          top:        0,
          height:     '100vh',
          overflow:   'hidden',
          background: '#ffffff',
        }}
      >

        {/* ── Image container: only left + width (no right) ── */}
        <div
          style={{
            position:     'absolute',
            left:         `${imgLeftPct.toFixed(3)}%`,
            top:          `${imgTopVH.toFixed(3)}vh`,
            width:        `${imgWidthPct.toFixed(3)}%`,
            height:       `${imgHeightVH.toFixed(3)}vh`,
            borderRadius: `${imgRadius.toFixed(2)}px`,
            overflow:     'hidden',
            zIndex:       0,
          }}
        >
          <img
            src={IMG_URL}
            alt="새가족 환영"
            style={{
              width:          '100%',
              height:         '100%',
              objectFit:      'cover',
              objectPosition: 'center 35%',
              display:        'block',
            }}
          />
          {/* scrim lives inside → only darkens photo area */}
          <div
            style={{
              position:      'absolute',
              inset:         0,
              background:    `rgba(0,0,0,${scrimAlpha.toFixed(3)})`,
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* ── Text block ──
            position: absolute  top: X%  left/right: 0  textAlign: center
            NO inset:0, NO transform on this container → zero compositor artifact  ── */}
        <div
          className="newfamily-text"
          style={{
            position:  'absolute',
            top:       `${textTopPct.toFixed(3)}%`,
            left:      0,
            right:     0,
            textAlign: 'center',
            zIndex:    2,
            padding:   '0 24px',
          }}
        >
          <h2
            style={{
              fontFamily:    "var(--font-main)",
              fontSize:      'var(--fs-section)',
              fontWeight:    800,
              color:         textColor,
              letterSpacing: '0.03em',
              margin:        '0 0 1.2rem',
              textShadow,
            }}
          >
            NEW FAMILY
          </h2>

          <p
            style={{
              fontFamily: "var(--font-main)",
              fontSize:   'var(--fs-p1)',
              color:      textColor,
              lineHeight: 1.85,
              margin:     0,
              textShadow,
            }}
          >
            우리의 사역과 하나님의 역사가 만나는 은혜의 현장
            <br />
            신앙의 다음 단계로 나갈 준비가 되셨습니까?
            <br />
            저희가 도와드리겠습니다.
          </p>

          {/* CTA — slides in during last 30 % of expansion */}
          <div
            style={{
              marginTop:     '2.2rem',
              opacity:       btnOpacity,
              transform:     `translateY(${btnSlide.toFixed(1)}px)`,
              pointerEvents: btnOpacity > 0.05 ? 'auto' : 'none',
            }}
          >
            <a
              href="#"
              style={{
                display:        'inline-flex',
                alignItems:     'center',
                gap:            '10px',
                fontFamily:     "var(--font-main)",
                fontSize:       'var(--fs-p1)',
                fontWeight:     600,
                color:          '#ffffff',
                textDecoration: 'none',
                letterSpacing:  '0.01em',
                paddingBottom:  '4px',
                borderBottom:   '1.5px solid rgba(255,255,255,0.55)',
              }}
            >
              새가족 신청 바로가기
              <svg
                width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12,5 19,12 12,19" />
              </svg>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}