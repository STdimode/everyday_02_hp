import { useEffect, useRef, useState } from 'react';

function IconWatchLive() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="5" width="20" height="14" rx="4" stroke="#1a2b6b" strokeWidth="1.5"/>
      <path d="M10 9.5l5 2.5-5 2.5V9.5z" fill="#1a2b6b"/>
    </svg>
  );
}
function IconBulletin() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1a2b6b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2"/>
      <line x1="8" y1="7"  x2="16" y2="7"/>
      <line x1="8" y1="11" x2="16" y2="11"/>
      <line x1="8" y1="15" x2="12" y2="15"/>
    </svg>
  );
}
function IconLocation() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1a2b6b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C8.686 2 6 4.686 6 8c0 4.5 6 13 6 13s6-8.5 6-13c0-3.314-2.686-6-6-6z"/>
      <circle cx="12" cy="8" r="2.2" fill="#1a2b6b" stroke="none"/>
    </svg>
  );
}

const QUICK_MENU = [
  { Icon: IconWatchLive, label: 'watch live' },
  { Icon: IconBulletin,  label: '온라인 주보' },
  { Icon: IconLocation,  label: '예배시간/오시는길' },
];

function easeIO(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

/** 1600px 컨테이너 기준 좌측 여백 (px) — ApplicationSection과 동일한 공식 */
function getContainerLeft(vw: number) {
  const containerW = Math.min(vw, 1600);
  const marginL    = (vw - containerW) / 2;
  const paddingL   = containerW * 0.05;   // padding: 0 5%
  return marginL + paddingL;
}

export function EverydaySection() {
  const wrapRef    = useRef<HTMLDivElement>(null);
  const titleRef   = useRef<HTMLDivElement>(null);
  const subRef     = useRef<HTMLDivElement>(null);
  const menuRef    = useRef<HTMLDivElement>(null);
  const rafRef     = useRef<number | null>(null);
  const startOffsetRef = useRef<{ tx: number; ty: number } | null>(null);

  /** 컨테이너 left/right 값 (px) — 브라우저 크기 변경 시 갱신 */
  const [edgePx, setEdgePx] = useState(() => getContainerLeft(window.innerWidth));

  useEffect(() => {
    const onResize = () => setEdgePx(getContainerLeft(window.innerWidth));
    window.addEventListener('resize', onResize);
    onResize();
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const computeStart = () => {
      const titleEl = titleRef.current;
      if (!titleEl) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w  = titleEl.offsetWidth;
      const h  = titleEl.offsetHeight;
      const finalX = getContainerLeft(vw);
      const finalY = vh * 0.26;
      const centerX = vw * 0.5 - w * 0.5;
      const centerY = vh * 0.5 - h * 0.5;
      startOffsetRef.current = {
        tx: centerX - finalX,
        ty: centerY - finalY,
      };
      if (titleRef.current) {
        titleRef.current.style.transition = 'none';
        titleRef.current.style.transform  =
          `translate(${startOffsetRef.current.tx}px, ${startOffsetRef.current.ty}px)`;
        requestAnimationFrame(() => {
          if (titleRef.current) {
            titleRef.current.style.transition =
              'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
          }
        });
      }
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(computeStart);
    } else {
      computeStart();
    }
    window.addEventListener('resize', computeStart);

    const update = () => {
      const el = wrapRef.current;
      if (!el || !startOffsetRef.current) return;

      const scrolled   = -el.getBoundingClientRect().top;
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const raw = Math.max(0, Math.min(1, scrolled / scrollable));
      const e   = easeIO(isNaN(raw) ? 0 : raw);
      const { tx: startTx, ty: startTy } = startOffsetRef.current;

      if (titleRef.current) {
        titleRef.current.style.transform =
          `translate(${lerp(startTx, 0, e)}px, ${lerp(startTy, 0, e)}px)`;
      }

      const subOp = Math.max(0, Math.min(1, (e - 0.65) / 0.3));
      if (subRef.current) {
        subRef.current.style.opacity   = String(subOp);
        subRef.current.style.transform = `translateY(${lerp(14, 0, subOp)}px)`;
      }

      const menuOp = Math.max(0, Math.min(1, (e - 0.55) / 0.35));
      if (menuRef.current) {
        menuRef.current.style.opacity   = String(menuOp);
        menuRef.current.style.transform = `translateY(${lerp(10, 0, menuOp)}px)`;
      }
    };

    const onScroll = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', computeStart);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    /* 108vh = 100vh visible + 8vh scroll buffer → ApplicationSection 바로 이어짐 */
    <div ref={wrapRef} className="everyday-scroll-wrapper" style={{ height: '160vh' }}>
      <div
        className="sticky top-0 h-screen overflow-hidden"
        style={{ background: '#ffffff' }}
      >
        {/* ── Title ── */}
        <div
          ref={titleRef}
          className="everyday-title-wrap"
          style={{
            position:   'absolute',
            top:        '42%',
            left:       edgePx,
            whiteSpace: 'nowrap',
            willChange: 'transform',
          }}
        >
          <h2
            style={{
              fontFamily:    'var(--font-main)',
              fontSize:      'clamp(3rem, 8vw, 6.67rem)',
              fontWeight:    900,
              letterSpacing: '-0.02em',
              color:         '#0a0a0a',
              margin:        0,
              lineHeight:    1,
            }}
          >
            Everyday,
          </h2>
        </div>

        {/* ── Subtitle ── */}
        <div
          ref={subRef}
          className="everyday-subtitle-wrap"
          style={{
            position:   'absolute',
            top:        '58%',
            left:       edgePx,
            opacity:    0,
            transform:  'translateY(14px)',
            willChange: 'opacity, transform',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
          }}
        >
          <p
            className="everyday-subtitle-p"
            style={{
              fontFamily: 'var(--font-main)',
              fontSize:   '2rem',
              fontWeight: 700,
              color:      '#111',
              lineHeight: 1.65,
              margin:     0,
            }}
          >
            하나님을 찬양하고<br />예배하는 믿음의 공동체
          </p>
        </div>

        {/* ── Quick menu ── */}
        <div
          ref={menuRef}
          className="everyday-quick-menu"
          style={{
            position:   'absolute',
            top:        '44%',
            right:      edgePx,
            opacity:    0,
            transform:  'translateY(10px)',
            display:    'flex',
            gap:        'clamp(2rem, 5vw, 4.5rem)',
            alignItems: 'flex-start',
            willChange: 'opacity, transform',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
          }}
        >
          {QUICK_MENU.map(({ Icon, label }) => (
            <a
              key={label}
              href="#"
              style={{
                display:        'flex',
                flexDirection:  'column',
                alignItems:     'center',
                gap:            10,
                textDecoration: 'none',
              }}
            >
              <Icon />
              <span
                style={{
                  fontFamily:    'var(--font-main)',
                  fontSize:      'var(--fs-p1)',
                  fontWeight:    600,
                  color:         '#1a2b6b',
                  letterSpacing: '-0.01em',
                  textAlign:     'center',
                  whiteSpace:    'nowrap',
                }}
              >
                {label}
              </span>
            </a>
          ))}
        </div>

      </div>
    </div>
  );
}