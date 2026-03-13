import { useEffect, useRef } from 'react';
import heroBg from 'figma:asset/de28a8e5bb7a247aae6caa0940eba570f516171e.png';

const BG_IMAGE = heroBg;

// ─── RECT: each vertex migrates to nearest screen corner ─────────────────────
const RECT: [number, number][] = [
  [0,   0  ], // 0  → top-left
  [100, 0  ], // 1  → top-right
  [100, 0  ], // 2  → top-right
  [100, 0  ], // 3  → top-right
  [100, 100], // 4  → bottom-right
  [100, 100], // 5  → bottom-right
  [100, 100], // 6  → bottom-right
  [0,   100], // 7  → bottom-left
  [0,   100], // 8  → bottom-left
  [0,   100], // 9  → bottom-left
  [0,   0  ], // 10 → top-left
  [0,   0  ], // 11 → top-left
];

/**
 * Compute cross polygon vertices that maintain a visually consistent
 * cross shape regardless of viewport aspect ratio.
 *
 * Desktop calibration (1920×1080):
 *   vSpan=76% → 76%×1080=821px tall
 *   armX=32%  → 32%×1920=614px wide
 *   TARGET = 821/614 ≈ 1.337
 *
 * On portrait screens, we shrink vSpan so the cross arm stays proportional.
 */
function computeCross(vw: number, vh: number): [number, number][] {
  const ARM_X_SPAN = 32;                            // horizontal arm width % (34→66)
  const TARGET     = (76 * 1080) / (32 * 1920);    // ≈ 1.337
  const vSpanRaw   = TARGET * ARM_X_SPAN * vw / vh;
  const vSpan      = Math.max(36, Math.min(76, vSpanRaw));

  const vTop = (100 - vSpan) / 2;
  const vBot = vTop + vSpan;

  // Horizontal bar relative position within vertical span
  // Original ratios: top=(32-12)/76≈0.263, bot=(44-12)/76≈0.421
  const hTop = vTop + (20 / 76) * vSpan;
  const hBot = vTop + (32 / 76) * vSpan;

  return [
    [46, vTop], // 0  top-left of vertical
    [54, vTop], // 1  top-right of vertical
    [54, hTop], // 2  inner corner top-right
    [66, hTop], // 3  right arm top
    [66, hBot], // 4  right arm bottom
    [54, hBot], // 5  inner corner bottom-right
    [54, vBot], // 6  bottom-right of vertical
    [46, vBot], // 7  bottom-left of vertical
    [46, hBot], // 8  inner corner bottom-left
    [34, hBot], // 9  left arm bottom
    [34, hTop], // 10 left arm top
    [46, hTop], // 11 inner corner top-left
  ];
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function buildClipPath(cross: [number, number][], e: number): string {
  return `polygon(${cross.map(([x, y], i) =>
    `${lerp(x, RECT[i][0], e).toFixed(2)}% ${lerp(y, RECT[i][1], e).toFixed(2)}%`
  ).join(', ')})`;
}

interface HeroSectionProps {
  onProgress: (p: number) => void;
}

export function HeroSection({ onProgress }: HeroSectionProps) {
  const wrapRef      = useRef<HTMLDivElement>(null);
  const clipRef      = useRef<HTMLDivElement>(null);
  const imgRef       = useRef<HTMLImageElement>(null);
  const ovRef        = useRef<HTMLDivElement>(null);
  const leftTextRef  = useRef<HTMLDivElement>(null);
  const rightTextRef = useRef<HTMLDivElement>(null);
  const hintRef      = useRef<HTMLDivElement>(null);
  const hintTextRef  = useRef<HTMLSpanElement>(null);
  const hintLineRef  = useRef<HTMLDivElement>(null);
  const rafRef       = useRef<number | null>(null);
  const crossRef     = useRef<[number, number][]>(
    computeCross(window.innerWidth, window.innerHeight)
  );

  useEffect(() => {
    const update = () => {
      const el = wrapRef.current;
      if (!el) return;

      const scrolled   = -el.getBoundingClientRect().top;
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const raw  = Math.max(0, Math.min(1, scrolled / scrollable));
      const prog = isNaN(raw) ? 0 : raw;
      const e    = easeInOutQuart(prog);

      onProgress(prog);

      // ── Clip path ──
      if (clipRef.current) {
        clipRef.current.style.clipPath = buildClipPath(crossRef.current, e);
      }

      // ── Image parallax ──
      if (imgRef.current) {
        imgRef.current.style.transform = `scale(1.06) translateY(${(e * 4).toFixed(1)}%)`;
      }

      // ── Cinematic overlay ──
      if (ovRef.current) {
        const ov1 = (0.12 + e * 0.32).toFixed(2);
        const ov2 = (0.22 + e * 0.38).toFixed(2);
        ovRef.current.style.background =
          `linear-gradient(160deg, rgba(0,0,0,${ov1}) 0%, rgba(0,0,0,${ov2}) 100%)`;
      }

      // ── Text color: black → white ──
      const textT      = Math.max(0, Math.min(1, (e - 0.1) / 0.5));
      const tv         = Math.round(lerp(10, 255, textT));
      const textColor  = `rgb(${tv},${tv},${tv})`;
      const shadowOp   = Math.max(0, Math.min(0.8, e * 1.2)).toFixed(2);
      const textShadow = `0 2px 28px rgba(0,0,0,${shadowOp})`;

      // ── Text slide ──
      const slideT = Math.max(0, Math.min(1, e / 0.45));
      const leftTx = lerp(0, -3, slideT);
      if (leftTextRef.current) {
        leftTextRef.current.style.transform  = `translateX(${leftTx}vw)`;
        leftTextRef.current.style.opacity    = '1';
        leftTextRef.current.style.color      = textColor;
        leftTextRef.current.style.textShadow = textShadow;
      }

      const rightTx = lerp(0, 3, slideT);
      if (rightTextRef.current) {
        rightTextRef.current.style.transform  = `translateX(${rightTx}vw)`;
        rightTextRef.current.style.opacity    = '1';
        rightTextRef.current.style.color      = textColor;
        rightTextRef.current.style.textShadow = textShadow;
      }

      // ── Scroll hint ──
      if (hintRef.current) {
        hintRef.current.style.opacity = String(Math.max(0, 1 - prog * 2.2));
      }
      const hintV = Math.round(lerp(100, 255, Math.min(1, prog * 3)));
      if (hintTextRef.current) {
        hintTextRef.current.style.color = `rgb(${hintV},${hintV},${hintV})`;
      }
      if (hintLineRef.current) {
        hintLineRef.current.style.background = `rgb(${hintV},${hintV},${hintV})`;
      }
    };

    const onResize = () => {
      crossRef.current = computeCross(window.innerWidth, window.innerHeight);
      update();
    };

    const onScroll = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [onProgress]);

  // Initial clipPath (before any scroll)
  const initCross = computeCross(
    typeof window !== 'undefined' ? window.innerWidth  : 1920,
    typeof window !== 'undefined' ? window.innerHeight : 1080,
  );

  return (
    /* hero-scroll-wrapper: CSS overrides height for tablet/mobile */
    <div ref={wrapRef} className="hero-scroll-wrapper" style={{ height: '320vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden">

        {/* Pure white base */}
        <div className="absolute inset-0" style={{ background: '#ffffff' }} />

        {/* ── Image inside cross clip ── */}
        <div
          ref={clipRef}
          className="absolute inset-0"
          style={{
            clipPath:  buildClipPath(initCross, 0),
            willChange: 'clip-path',
          }}
        >
          <img
            ref={imgRef}
            src={BG_IMAGE}
            alt="Worship"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ transform: 'scale(1.06) translateY(0%)', transition: 'transform 0.04s linear' }}
          />
          <div ref={ovRef} className="absolute inset-0" />
        </div>

        {/* ── "WELCOME TO" ── */}
        <div
          ref={leftTextRef}
          className="hero-text-left absolute z-10 select-none pointer-events-none"
          style={{
            top:        '20%',
            left:       '17%',
            transform:  'translateX(0)',
            color:      'rgb(10,10,10)',
            willChange: 'transform',
          }}
        >
          <p
            style={{
              fontFamily:    'var(--font-main)',
              fontSize:      'clamp(1.4rem, 5.25vw, 4.5rem)',
              fontWeight:    700,
              lineHeight:    0.9,
              letterSpacing: '0.04em',
            }}
          >
            WELCOME<br />TO
          </p>
        </div>

        {/* ── "EVERYDAY CHURCH" ── */}
        <div
          ref={rightTextRef}
          className="hero-text-right absolute z-10 select-none pointer-events-none"
          style={{
            top:        '47%',
            left:       '60%',
            transform:  'translateX(0)',
            color:      'rgb(10,10,10)',
            willChange: 'transform',
          }}
        >
          <p
            style={{
              fontFamily:    'var(--font-main)',
              fontSize:      'clamp(1.4rem, 5.25vw, 4.5rem)',
              fontWeight:    700,
              lineHeight:    0.9,
              letterSpacing: '0.04em',
            }}
          >
            EVERYDAY<br />CHURCH
          </p>
        </div>

        {/* ── Scroll hint ── */}
        <div
          ref={hintRef}
          className="absolute left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          style={{ opacity: 1, bottom: '1.25rem' }}
        >
          <span
            ref={hintTextRef}
            style={{
              fontFamily:    'var(--font-main)',
              fontSize:      '0.52rem',
              letterSpacing: '0.24em',
              color:         'rgb(130,130,130)',
              fontWeight:    700,
            }}
          >
            SCROLL
          </span>
          <div
            ref={hintLineRef}
            style={{ width: 1, height: '2.5rem', background: 'rgb(130,130,130)', animation: 'pulse 1.8s ease-in-out infinite' }}
          />
        </div>

      </div>
    </div>
  );
}
