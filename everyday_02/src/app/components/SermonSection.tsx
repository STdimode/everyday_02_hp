import { useRef, useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import thumbSunday    from 'figma:asset/4657b1b59f29c498d4b8441ec21374954ca7d998.png';
import thumbWednesday from 'figma:asset/c298236c01a9bd75ef077e6cc0e38ba2f1f684f0.png';
import thumbDawn      from 'figma:asset/7fd47b88ba2a3f4ee7005abb51367a3501c2f6df.png';
import sermonBg       from 'figma:asset/dc9996b7692f3f864f9b8e2e9ba0fc0a5995cd15.png';

/* ─── constants ─────────────────────────────────────────────────────────── */

const GOLD  = '#C8A96E';

const SERMONS = [
  {
    id: 0,
    category: '에브리데이 주일설교',
    title: '삼각형의삶을 살라',
    preacher: '김지찬 교수',
    date: '2026.03.08',
    label: '주일설교',
    thumb: thumbSunday,
  },
  {
    id: 1,
    category: '에브리데이 수요기도회',
    title: '신앙 경험과 성경',
    preacher: '손창민 담임목사',
    date: '2026.03.08',
    label: '수요기도회',
    thumb: thumbWednesday,
  },
  {
    id: 2,
    category: '에브리데이 새벽기도회',
    title: '새벽기도회',
    preacher: 'Church Everyday',
    date: '2026.03.08',
    label: '새벽기도회',
    thumb: thumbDawn,
  },
];

/*
 * Scroll phases — section height: 400vh  ➜  scrollable: 300vh
 *
 * Phase 0 (0.03 → 0.42): Card 1 slides up (~117vh)
 * Dwell   (0.42 → 0.56): Card 1 sits still
 * Phase 1 (0.56 → 0.97): Card 2 slides up (~123vh)
 */
const PHASES = [
  { enter: 0.03, peak: 0.42 },
  { enter: 0.56, peak: 0.97 },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/* ─── main component ────────────────────────────────────────────────────── */

export function SermonSection() {
  const wrapRef = useRef<HTMLDivElement>(null);

  /* raw scroll prog → lerped display prog */
  const rawProgRef      = useRef(0);
  const displayProgRef  = useRef(0);
  const [prog, setProg] = useState(0);
  const rafRef          = useRef<number | null>(null);

  useEffect(() => {
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = () => {
      const diff = rawProgRef.current - displayProgRef.current;
      if (Math.abs(diff) < 0.0003) {
        displayProgRef.current = rawProgRef.current;
      } else {
        displayProgRef.current = lerp(displayProgRef.current, rawProgRef.current, 0.07);
        rafRef.current = requestAnimationFrame(tick);
      }
      setProg(displayProgRef.current);
    };

    const onScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      const scrolled   = -el.getBoundingClientRect().top;
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const p = Math.max(0, Math.min(1, scrolled / scrollable));
      rawProgRef.current = isNaN(p) ? 0 : p;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  /* which card is "on top" right now */
  const activeCard =
    prog >= PHASES[1].enter ? 2 :
    prog >= PHASES[0].enter ? 1 : 0;

  /* translateY string for each card */
  function cardY(idx: number): string {
    if (idx === 0) return '0%';
    const phase = PHASES[idx - 1];
    if (prog < phase.enter) return '100%';
    if (prog >= phase.peak) return '0%';
    const raw = (prog - phase.enter) / (phase.peak - phase.enter);
    const t   = easeInOutCubic(raw);
    return `${((1 - t) * 100).toFixed(4)}%`;
  }

  /* ── scroll to a specific card by clicking nav ── */
  const NAV_TARGET_PROGS = [0.01, 0.42, 0.97];
  function scrollToCard(j: number) {
    const el = wrapRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const targetScroll = el.offsetTop + NAV_TARGET_PROGS[j] * scrollable;
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  }

  return (
    /* 400vh scroll track */
    <div ref={wrapRef} className="sermon-scroll-wrapper" style={{ height: '400vh' }} data-default-cursor>

      {/* ── sticky viewport ── */}
      <div
        style={{
          position:        'sticky',
          top:             0,
          height:          '100vh',
          backgroundColor: '#000',
        }}
      >
        {/* ── cards clip zone — full viewport ── */}
        <div
          style={{
            position: 'absolute',
            top:      0,
            left:     0,
            right:    0,
            bottom:   0,
            overflow: 'hidden',
            zIndex:   10,
          }}
        >
          {SERMONS.map((s, i) => {
            const yVal = cardY(i);

            return (
              <div
                key={s.id}
                style={{
                  position:       'absolute',
                  inset:          0,
                  zIndex:         i + 1,
                  transform:      `translateY(${yVal})`,
                  willChange:     'transform',
                  display:        'flex',
                  flexDirection:  'column',
                  alignItems:     'center',
                  justifyContent: 'center',
                  gap:            '1.6rem',
                  background:     '#000000',
                }}
              >
                {/* ── full-bleed background photo ── */}
                <img
                  src={sermonBg}
                  alt=""
                  aria-hidden="true"
                  style={{
                    position:       'absolute',
                    inset:          0,
                    width:          '100%',
                    height:         '100%',
                    objectFit:      'cover',
                    objectPosition: 'center',
                    display:        'block',
                    zIndex:         0,
                  }}
                />

                {/* ── black overlay ── */}
                <div
                  style={{
                    position:      'absolute',
                    inset:         0,
                    background:    'rgba(0,0,0,0.68)',
                    zIndex:        1,
                    pointerEvents: 'none',
                  }}
                />

                {/* ── content group: SERMON title + grid ── */}
                <div
                  className="sermon-content-group"
                  style={{
                    display:       'flex',
                    flexDirection: 'column',
                    alignItems:    'center',
                    gap:           '3rem',
                    width:         '100%',
                    position:      'relative',
                    zIndex:        2,
                  }}
                >
                  {/* SERMON title */}
                  <span
                    style={{
                      fontFamily:    "var(--font-main)",
                      fontSize:      'var(--fs-section)',
                      fontWeight:    800,
                      color:         '#ffffff',
                      letterSpacing: '0.16em',
                      textAlign:     'center',
                    }}
                  >
                    SERMON
                  </span>

                  {/* ── grid: thumbnail + info ── */}
                  <div
                    className="sermon-grid"
                    style={{
                      display:             'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap:                 '5%',
                      alignItems:          'center',
                      width:               '100%',
                      maxWidth:            1600,
                      padding:             '0 5%',
                    }}
                  >
                    {/* ── LEFT: thumbnail ── */}
                    <div
                      style={{
                        borderRadius: 14,
                        overflow:     'hidden',
                        aspectRatio:  '16/9',
                        position:     'relative',
                        background:   '#0a0a0a',
                        boxShadow:    '0 24px 64px rgba(0,0,0,0.55)',
                      }}
                    >
                      <ImageWithFallback
                        src={s.thumb}
                        alt={s.category}
                        style={{
                          width:      '100%',
                          height:     '100%',
                          objectFit:  'cover',
                          display:    'block',
                        }}
                      />
                    </div>

                    {/* ── RIGHT: info + pagination ── */}
                    <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>

                      {/* text info */}
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontFamily:    "var(--font-main)",
                            fontSize:      '20px',
                            color:         'rgba(255,255,255,0.55)',
                            margin:        '0 0 0.75rem',
                            fontWeight:    400,
                            letterSpacing: '0.01em',
                          }}
                        >
                          {s.category}
                        </p>

                        <h2
                          style={{
                            fontFamily:  "var(--font-main)",
                            fontSize:    'clamp(1.4rem, 2.4vw, 2.1rem)',
                            fontWeight:  700,
                            color:       '#ffffff',
                            margin:      '0 0 1.4rem',
                            lineHeight:  1.15,
                          }}
                        >
                          {s.title}
                        </h2>

                        <p
                          style={{
                            fontFamily: "var(--font-main)",
                            fontSize:   'var(--fs-h3)',
                            color:      'rgba(255,255,255,0.75)',
                            margin:     '0 0 0.3rem',
                            fontWeight: 600,
                          }}
                        >
                          {s.preacher}
                        </p>

                        <p
                          style={{
                            fontFamily:    "var(--font-main)",
                            fontSize:      'var(--fs-p2)',
                            color:         'rgba(255,255,255,0.42)',
                            margin:        0,
                            letterSpacing: '0.04em',
                          }}
                        >
                          {s.date}
                        </p>

                        <div style={{ marginTop: '2rem' }}>
                          <button
                            style={{
                              width:          54,
                              height:         54,
                              borderRadius:   '50%',
                              background:     'rgba(255,255,255,0.08)',
                              border:         '1.5px solid rgba(255,255,255,0.28)',
                              display:        'flex',
                              alignItems:     'center',
                              justifyContent: 'center',
                              cursor:         'none',
                              backdropFilter: 'blur(4px)',
                              transition:     'background 0.2s, border-color 0.2s',
                            }}
                            onMouseEnter={e => {
                              const el = e.currentTarget as HTMLButtonElement;
                              el.style.background  = `rgba(200,169,110,0.22)`;
                              el.style.borderColor = GOLD;
                            }}
                            onMouseLeave={e => {
                              const el = e.currentTarget as HTMLButtonElement;
                              el.style.background  = 'rgba(255,255,255,0.08)';
                              el.style.borderColor = 'rgba(255,255,255,0.28)';
                            }}
                          >
                            <svg
                              width="20" height="20" viewBox="0 0 24 24"
                              fill="none" stroke="white"
                              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                            >
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12,5 19,12 12,19" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* ── vertical pagination ── */}
                      <div
                        style={{
                          display:       'flex',
                          flexDirection: 'column',
                          gap:           '1.8rem',
                          paddingLeft:   '1.6rem',
                          borderLeft:    '1px solid rgba(255,255,255,0.12)',
                          flexShrink:    0,
                        }}
                      >
                        {SERMONS.map((sermon, j) => {
                          const on = j === i;
                          return (
                            <div
                              key={sermon.id}
                              onClick={() => scrollToCard(j)}
                              style={{
                                display:    'flex',
                                alignItems: 'center',
                                gap:        '0.65rem',
                                cursor:     'pointer',
                              }}
                            >
                              <div
                                style={{
                                  width:        on ? 9 : 6,
                                  height:       on ? 9 : 6,
                                  borderRadius: '50%',
                                  background:   on ? '#7EC8F4' : 'rgba(255,255,255,0.22)',
                                  flexShrink:   0,
                                  transition:   'all 0.3s',
                                  boxShadow:    on ? `0 0 10px #7EC8F488` : 'none',
                                }}
                              />
                              <span
                                style={{
                                  fontFamily:    "var(--font-main)",
                                  fontSize:      'var(--fs-p3)',
                                  fontWeight:    on ? 700 : 400,
                                  color:         on ? '#7EC8F4' : 'rgba(255,255,255,0.28)',
                                  letterSpacing: '0.04em',
                                  whiteSpace:    'nowrap',
                                  transition:    'color 0.3s',
                                }}
                              >
                                {sermon.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── scroll hint ── */}
        <div
          style={{
            position:      'absolute',
            bottom:        '2rem',
            left:          '50%',
            transform:     'translateX(-50%)',
            display:       'flex',
            flexDirection: 'column',
            alignItems:    'center',
            gap:           8,
            zIndex:        25,
            opacity:       Math.max(0, 1 - prog / 0.04),
            transition:    'opacity 0.3s',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily:    "var(--font-main)",
              fontSize:      '0.5rem',
              letterSpacing: '0.24em',
              color:         'rgba(255,255,255,0.38)',
              fontWeight:    700,
            }}
          >
            SCROLL
          </span>
          <svg width="14" height="20" viewBox="0 0 14 20" fill="none">
            <path
              d="M7 0 L7 16 M1 11 L7 18 L13 11"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

      </div>
    </div>
  );
}