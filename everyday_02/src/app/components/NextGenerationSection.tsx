import { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';

/* ─── department data ───────────────────────────────────────────────────── */

const DEPTS = [
  {
    id: 0,
    name:  '아가방',
    sub:   'Infant',
    label: '영유아부서',
    img:   'https://images.unsplash.com/photo-1768657890007-4f555034dca3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 1,
    name:  '영아부',
    sub:   'Toddler',
    label: '영유아부서',
    img:   'https://images.unsplash.com/photo-1637667798459-0c3276ca3033?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwdG95cyUyMGNvbG9yZnVsJTIwYmxvY2tzJTIwbm8lMjBwZW9wbGV8ZW58MXx8fHwxNzczMzc1MDY5fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    id: 2,
    name:  '유아부',
    sub:   'Preschool',
    label: '유아부서',
    img:   'https://images.unsplash.com/photo-1766918780916-228d10b071be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b2RkbGVyJTIwdG95cyUyMHBhc3RlbCUyMG51cnNlcnklMjBubyUyMHBlb3BsZXxlbnwxfHx8fDE3NzMzNzUwNzB8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    id: 3,
    name:  '유치부',
    sub:   'Kindergarten',
    label: '유아부서',
    img:   'https://images.unsplash.com/photo-1624623327915-f15709381438?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 4,
    name:  'KIDZ1',
    sub:   '1st–3rd Grade',
    label: '아동부',
    img:   'https://images.unsplash.com/photo-1765671852816-bc894199c87e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 5,
    name:  'KIDZ2',
    sub:   '4th–6th Grade',
    label: '아동부',
    img:   'https://images.unsplash.com/photo-1564429097439-e400382dc893?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 6,
    name:  'Awana',
    sub:   'Bible Program',
    label: '아동부',
    img:   'https://images.unsplash.com/photo-1672867138294-8aa5591041de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 7,
    name:  'ROOTS',
    sub:   'Youth Group',
    label: '청소년부',
    img:   'https://images.unsplash.com/photo-1610070835951-156b6921281d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 8,
    name:  'CEYA',
    sub:   '한어청년부',
    label: '청년부',
    img:   'https://images.unsplash.com/photo-1711993429293-5f2abb9fd250?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
  {
    id: 9,
    name:  'KARDIA',
    sub:   '영어청년부',
    label: '청년부',
    img:   'https://images.unsplash.com/photo-1750284743584-10142975ecd9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=900',
  },
];

const CARD_W = 480;
const CARD_H = Math.round(480 * 9 / 16); // 270px — 16:9

/* zigzag vertical offsets */
const ZIGZAG = [0, 170, 60, 0, 170, 60, 0, 170, 60, 0];

/* total row height */
const ROW_H = Math.max(...ZIGZAG) + CARD_H + 80 + 48;

/* ─── component ─────────────────────────────────────────────────────────── */

export function NextGenerationSection() {
  const wrapRef    = useRef<HTMLDivElement>(null);
  const stickyRef  = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [prog,    setProg]    = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  /* maxTx: how many px the track must travel horizontally */
  const maxTxRef = useRef(3000);
  const [maxTx, setMaxTx] = useState(3000);

  /* lerp state */
  const txRef          = useRef(0);
  const targetRef      = useRef(0);
  const rawProgRef     = useRef(0);
  const displayProgRef = useRef(0);
  const rafRef         = useRef(0);

  /* ── measure track overflow width ── */
  const measure = () => {
    const content = contentRef.current;
    const sticky  = stickyRef.current;
    if (!content || !sticky) return;
    const max = Math.max(0, content.scrollWidth - sticky.clientWidth);
    maxTxRef.current = max;
    setMaxTx(max);
  };

  useLayoutEffect(() => {
    measure();
  }, []);

  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  /* ── RAF lerp tick ── */
  const lerpTick = () => {
    let needsMore = false;

    /* horizontal translation — clamped to maxTx (no looping) */
    const txDiff = targetRef.current - txRef.current;
    if (Math.abs(txDiff) < 0.3) {
      txRef.current = targetRef.current;
    } else {
      txRef.current += txDiff * 0.11;
      needsMore = true;
    }
    if (contentRef.current) {
      contentRef.current.style.transform = `translateX(-${txRef.current.toFixed(2)}px)`;
    }

    /* progress bar lerp */
    const pDiff = rawProgRef.current - displayProgRef.current;
    if (Math.abs(pDiff) < 0.0003) {
      displayProgRef.current = rawProgRef.current;
    } else {
      displayProgRef.current += pDiff * 0.11;
      needsMore = true;
    }
    setProg(displayProgRef.current);

    if (needsMore) {
      rafRef.current = requestAnimationFrame(lerpTick);
    }
  };

  /* ── scroll → translate ── */
  useEffect(() => {
    const onScroll = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;

      const scrolled   = -wrap.getBoundingClientRect().top;
      const scrollable = wrap.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      /* clamp p to [0,1] — once p=1, sticky releases and page scrolls on */
      const p = Math.max(0, Math.min(1, scrolled / scrollable));

      rawProgRef.current = p;
      targetRef.current  = p * maxTxRef.current;   /* clamped, no repeat */

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(lerpTick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    /*
     * height = 100vh (sticky) + maxTx (scroll budget for horizontal travel).
     * When the user has scrolled maxTx pixels beyond the section top,
     * p reaches 1, the track is fully translated, and normal page scroll
     * resumes — the next section scrolls into view naturally.
     */
    <div
      ref={wrapRef}
      style={{ height: `calc(100vh + ${maxTx}px)` }}
      data-default-cursor
    >
      {/* ── sticky container ── */}
      <div
        ref={stickyRef}
        className="nextgen-sticky"
        style={{
          position:       'sticky',
          top:            0,
          height:         '100vh',
          background:     '#141414',
          overflow:       'hidden',
          display:        'flex',
          flexDirection:  'column',
          justifyContent: 'flex-start',
          paddingTop:     '5.5rem',
          paddingBottom:  '2rem',
        }}
      >
        {/* ── Header ── */}
        <div className="nextgen-header" style={{ textAlign: 'center', marginBottom: '3rem', flexShrink: 0 }}>
          <h2
            style={{
              fontFamily:    "var(--font-main)",
              fontSize:      'var(--fs-section)',
              fontWeight:    800,
              color:         '#ffffff',
              letterSpacing: '0.03em',
              margin:        0,
            }}
          >
            NEXT GENERATION
          </h2>
        </div>

        {/* ── Horizontal track (clips overflow) ── */}
        <div style={{ overflow: 'hidden', flexShrink: 0 }}>
          <div
            ref={contentRef}
            className="nextgen-track"
            style={{
              display:    'flex',
              alignItems: 'flex-start',
              gap:        '64px',
              padding:    '0 8%',
              width:      'max-content',
              height:     ROW_H,
              willChange: 'transform',
            }}
          >
            {DEPTS.map((d, i) => {
              const isHov  = hovered === d.id;
              const zigTop = ZIGZAG[i] ?? 0;

              return (
                <div
                  key={d.id}
                  style={{
                    flexShrink: 0,
                    width:      CARD_W,
                    marginTop:  zigTop,
                  }}
                  onMouseEnter={() => setHovered(d.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* thumbnail */}
                  <div
                    style={{
                      width:        CARD_W,
                      height:       CARD_H,
                      borderRadius: 10,
                      overflow:     'hidden',
                      cursor:       'pointer',
                      position:     'relative',
                    }}
                  >
                    <ImageWithFallback
                      src={d.img}
                      alt={d.name}
                      style={{
                        width:      '100%',
                        height:     '100%',
                        objectFit:  'cover',
                        transform:  isHov ? 'scale(1.06)' : 'scale(1)',
                        transition: 'transform 0.55s cubic-bezier(0.25,0.46,0.45,0.94)',
                        display:    'block',
                      }}
                    />
                    {/* ── hover arrow overlay ── */}
                    <div
                      style={{
                        position:       'absolute',
                        bottom:         14,
                        right:          14,
                        width:          44,
                        height:         44,
                        borderRadius:   '50%',
                        border:         '2px solid rgba(255,255,255,0.85)',
                        display:        'flex',
                        alignItems:     'center',
                        justifyContent: 'center',
                        opacity:        isHov ? 1 : 0,
                        transform:      isHov ? 'scale(1) translate(0,0)' : 'scale(0.7) translate(6px,6px)',
                        transition:     'opacity 0.3s ease, transform 0.35s cubic-bezier(0.25,0.46,0.45,0.94)',
                        pointerEvents:  'none',
                        background:     'rgba(0,0,0,0.18)',
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path
                          d="M4 9h10M10 5l4 4-4 4"
                          stroke="rgba(255,255,255,0.95)"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* text */}
                  <div style={{ marginTop: '0.85rem', paddingLeft: '0.1rem', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                    <span
                      style={{
                        display:       'block',
                        fontFamily:    "var(--font-main)",
                        fontSize:      'var(--fs-p1)',
                        fontWeight:    700,
                        color:         '#ffffff',
                        letterSpacing: '-0.01em',
                        lineHeight:    1.2,
                        whiteSpace:    'nowrap',
                      }}
                    >
                      {d.name}
                    </span>
                    <span
                      style={{
                        display:       'block',
                        fontFamily:    "var(--font-main)",
                        fontSize:      '16px',
                        fontWeight:    400,
                        color:         'rgba(255,255,255,0.45)',
                        letterSpacing: '0.04em',
                        whiteSpace:    'nowrap',
                      }}
                    >
                      {d.sub}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Progress bar (0 → 100% as cards scroll to the end) ── */}
        <div
          className="nextgen-progress"
          style={{
            padding:    '0 8%',
            marginTop:  '2rem',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              flex:         1,
              height:       1,
              background:   'rgba(255,255,255,0.15)',
              borderRadius: 1,
              overflow:     'hidden',
              position:     'relative',
            }}
          >
            <div
              style={{
                position:     'absolute',
                top:          0,
                left:         `${(prog * 70).toFixed(2)}%`,
                width:        '30%',
                height:       '100%',
                background:   '#ffffff',
                borderRadius: 1,
                transition:   'left 0.08s linear',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}