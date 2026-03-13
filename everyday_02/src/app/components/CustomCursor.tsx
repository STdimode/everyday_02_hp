import { useEffect, useRef } from 'react';

export function CustomCursor() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef  = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let cx = tx, cy = ty;
    let rot = 0;
    let raf = 0;
    let targetOpacity = 1;
    let currentOpacity = 1;

    const checkZone = () => {
      // Method 1: pointer-based (works for normal elements)
      const el = document.elementFromPoint(tx, ty);
      const inDefaultByPointer = !!el?.closest('[data-default-cursor]');

      // Method 2: rect-based (catches overflow:hidden / absolute-stacked zones)
      const zones = document.querySelectorAll('[data-default-cursor]');
      const inDefaultByRect = Array.from(zones).some(zone => {
        const r = zone.getBoundingClientRect();
        return tx >= r.left && tx <= r.right && ty >= r.top && ty <= r.bottom;
      });

      const inDefaultZone = inDefaultByPointer || inDefaultByRect;
      if (inDefaultZone) {
        targetOpacity = 0;
        document.documentElement.style.cursor = 'auto';
      } else {
        targetOpacity = 1;
        document.documentElement.style.cursor = 'none';
      }
    };

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      checkZone();
    };

    const onScroll = () => {
      checkZone();
    };

    const tick = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      rot += 0.59;

      // Smooth opacity lerp (speed: fast-in, normal-out)
      const speed = targetOpacity === 0 ? 0.08 : 0.06;
      currentOpacity += (targetOpacity - currentOpacity) * speed;

      if (wrapRef.current) {
        wrapRef.current.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
        wrapRef.current.style.opacity   = currentOpacity.toFixed(3);
      }
      if (svgRef.current) {
        svgRef.current.style.transform = `rotate(${rot.toFixed(1)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    document.documentElement.style.cursor = 'none';
    window.addEventListener('mousemove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      document.documentElement.style.cursor = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 99999,
        willChange: 'transform',
      }}
    >
      {/* Center dot */}
      <div
        style={{
          position: 'absolute',
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: '#111',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Rotating text ring */}
      <div style={{ position: 'absolute', transform: 'translate(-55px, -55px)' }}>
        <svg
          ref={svgRef}
          width={110}
          height={110}
          viewBox="0 0 110 110"
          style={{ display: 'block', transformOrigin: 'center', willChange: 'transform' }}
        >
          <defs>
            <path
              id="everydayCursorPath"
              d="M55,55 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
            />
          </defs>
          <text
            style={{
              fontSize: '8.8px',
              fontFamily: 'var(--font-main)',
              fontWeight: 700,
              letterSpacing: '2.8px',
              fill: '#111',
            }}
          >
            <textPath href="#everydayCursorPath">
              WELCOME TO EVERYDAY CHURCH •&nbsp;
            </textPath>
          </text>
        </svg>
      </div>
    </div>
  );
}