import media_thumbnail1 from 'figma:asset/d41eebfb62e96b82b40b30bb5244e661c5606c75.png';
import media_thumbnail2 from 'figma:asset/be6629a74716234af73cd29a0c5ad04111886f3f.png';
import media_thumbnail3 from 'figma:asset/c23783b4b058c093cdd6d340f8616e59b473137c.png';
import media_thumbnail4 from 'figma:asset/4c5bc59806a5c7a38a876082d804075ec08a9274.png';
import { useState, useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { FadeUp } from './FadeUp';

/* ─── card data ─────────────────────────────────────────────────────────── */

const CARDS = [
  {
    id: 0,
    img: media_thumbnail1,
    title: "사별 가족모임 '슬픔을 넘어 소망으로'",
    sub:   '2026.03.28 ~ 05.09',
  },
  {
    id: 1,
    img: media_thumbnail2,
    title: 'Easter Hope Festival 2026',
    sub:   '2026.04.20',
  },
  {
    id: 2,
    img: media_thumbnail3,
    title: '에브리데이 청년 수련회',
    sub:   '2026.07.04 ~ 07.06',
  },
  {
    id: 3,
    img: media_thumbnail4,
    title: '에브리데이 창립 30주년 감사예배',
    sub:   '2026.10.11',
  },
  {
    id: 4,
    img: media_thumbnail1,
    title: '제자훈련 성경 집중 세미나',
    sub:   '2026.05.15 ~ 05.17',
  },
  {
    id: 5,
    img: media_thumbnail2,
    title: '에브리데이 성탄 칸타타',
    sub:   '2026.12.20',
  },
  {
    id: 6,
    img: media_thumbnail3,
    title: '에브리데이 가을 축제',
    sub:   '2026.09.20',
  },
];

/* ─── layout ─────────────────────────────────────────────────────────────
   16 : 9  cards
   Center card is fully opaque; side cards ≈ 0.5 opacity
──────────────────────────────────────────────────────────────────────── */

const CARD_W = 840;                              // active card width  (px)  ← 560 × 1.5
const CARD_H = Math.round(CARD_W * 9 / 16);     // = 473 px  (16 : 9)
const STEP   = 630;                              // px between card centres  ← 420 × 1.5

const N = CARDS.length;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* wrap index into [0, N-1] */
const wrapIdx = (i: number) => ((i % N) + N) % N;

/*
 * Returns transform values for a card at `offset` from centre.
 * Uses smooth hyperbolic functions so transitions look natural during drag.
 *
 *  abs=0  → scale 1.00,  opacity 1.00
 *  abs=1  → scale 0.83,  opacity 0.50
 *  abs=2  → scale 0.71,  opacity 0.29
 */
function derive(offset: number, dragging: boolean) {
  const abs     = Math.abs(offset);
  const scale   = 1 / (1 + abs * 0.20);
  const opacity = 1 / (1 + abs * 1.20);
  const x       = offset * STEP;
  const zIndex  = Math.max(1, Math.round(30 - abs * 4));
  const shadow  = 'none';
  const transition = dragging
    ? 'none'
    : 'transform 0.48s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.42s ease, box-shadow 0.4s ease';
  return { scale, opacity, x, zIndex, shadow, transition };
}

/* ─── component ─────────────────────────────────────────────────────────── */

export function MediaNoticeSection() {
  /* pos is now UNBOUNDED — integers correspond to centred cards */
  const [pos, setPos] = useState(3);
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({ startX: 0, startPos: 0 });

  /* ── navigation helpers — no clamp, infinite loop ── */
  const goPrev = () => setPos(p => Math.round(p) - 1);
  const goNext = () => setPos(p => Math.round(p) + 1);

  /* dot click: jump to nearest occurrence of index i */
  const goTo = (i: number) => {
    setPos(p => {
      const cur     = Math.round(p);
      const curMod  = wrapIdx(cur);
      let   diff    = i - curMod;
      if (diff >  N / 2) diff -= N;
      if (diff < -N / 2) diff += N;
      return cur + diff;
    });
  };

  const snap = () => setPos(p => Math.round(p));

  /* ── drag / swipe ── */
  function onTrackPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    dragRef.current = { startX: e.clientX, startPos: pos };
    setDragging(true);
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  }
  function onTrackPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const delta = e.clientX - dragRef.current.startX;
    setPos(dragRef.current.startPos - delta / STEP);   /* no clamp */
  }
  function onTrackPointerUp() {
    if (!dragging) return;
    setDragging(false);
    snap();
  }

  /* active card uses modulo so it wraps around */
  const activeIdx  = wrapIdx(Math.round(pos));
  const activeCard = CARDS[activeIdx];

  /* render a window of ±4 virtual slots around current centre */
  const centre         = Math.round(pos);
  const RENDER_RADIUS  = 4;
  const virtualIndices = Array.from(
    { length: RENDER_RADIUS * 2 + 1 },
    (_, k) => centre - RENDER_RADIUS + k,
  );

  return (
    <section
      style={{
        background: '#ffffff',
        padding:    '5.5rem 0 5rem',
        overflow:   'hidden',
        position:   'relative',
      }}
      data-default-cursor
    >
      {/* ── Header ── */}
      <FadeUp style={{ textAlign: 'center', marginBottom: '3rem', maxWidth: 1600, margin: '0 auto 3rem' }}>
        <h2
          style={{
            fontFamily:    "var(--font-main)",
            fontSize:      'var(--fs-section)',
            fontWeight:    800,
            color:         '#111111',
            letterSpacing: '0.06em',
            margin:        0,
          }}
        >
          MEDIA NOTICE
        </h2>
      </FadeUp>

      {/* ── Carousel wrapper ── */}
      <FadeUp delay={120} distance={32}>
        <div className="media-carousel-scale" style={{ position: 'relative' }}>

          {/* ── Track (draggable area) ── */}
          <div
            style={{
              position:    'relative',
              width:       '100%',
              height:      CARD_H + 60,
              cursor:      dragging ? 'grabbing' : 'grab',
              userSelect:  'none',
              WebkitUserSelect: 'none' as React.CSSProperties['WebkitUserSelect'],
              touchAction: 'pan-y',
            }}
            onPointerDown={onTrackPointerDown}
            onPointerMove={onTrackPointerMove}
            onPointerUp={onTrackPointerUp}
            onPointerLeave={onTrackPointerUp}
          >
            {virtualIndices.map(virtualIdx => {
              const off = virtualIdx - pos;
              if (Math.abs(off) > RENDER_RADIUS - 0.5) return null;
              const card = CARDS[wrapIdx(virtualIdx)];
              const { scale, opacity, x, zIndex, shadow, transition } = derive(off, dragging);

              return (
                <div
                  key={virtualIdx}
                  style={{
                    position:     'absolute',
                    left:         '50%',
                    top:          '50%',
                    width:        CARD_W,
                    height:       CARD_H,
                    marginLeft:   -CARD_W / 2,
                    marginTop:    -(CARD_H / 2) - 8,
                    borderRadius: 18,
                    overflow:     'hidden',
                    transform:    `translateX(${x.toFixed(2)}px) scale(${scale.toFixed(5)})`,
                    opacity:      +opacity.toFixed(4),
                    zIndex,
                    boxShadow:    shadow,
                    transition,
                    pointerEvents:'none',
                  }}
                >
                  <ImageWithFallback
                    src={card.img}
                    alt={card.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
              );
            })}
          </div>

        </div>
      </FadeUp>

      {/* ── Left arrow — no disabled state (infinite) ── */}
      <button
        aria-label="Previous"
        className="media-arrow"
        onMouseDown={e => { e.stopPropagation(); e.preventDefault(); goPrev(); }}
        style={{
          position:       'absolute',
          left:           '3.5%',
          top:            `calc(5.5rem + ${(CARD_H + 60) / 2 + 48}px)`,
          zIndex:         100,
          width:          48,
          height:         48,
          borderRadius:   '50%',
          background:     'rgba(255,255,255,0.88)',
          border:         '1px solid rgba(0,0,0,0.08)',
          backdropFilter: 'blur(8px)',
          boxShadow:      '0 2px 14px rgba(0,0,0,0.14)',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          cursor:         'pointer',
          opacity:        1,
          transition:     'opacity 0.2s, transform 0.15s',
          padding:        0,
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.12)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15,18 9,12 15,6" />
        </svg>
      </button>

      {/* ── Right arrow — no disabled state (infinite) ── */}
      <button
        aria-label="Next"
        className="media-arrow"
        onMouseDown={e => { e.stopPropagation(); e.preventDefault(); goNext(); }}
        style={{
          position:       'absolute',
          right:          '3.5%',
          top:            `calc(5.5rem + ${(CARD_H + 60) / 2 + 48}px)`,
          zIndex:         100,
          width:          48,
          height:         48,
          borderRadius:   '50%',
          background:     'rgba(255,255,255,0.88)',
          border:         '1px solid rgba(0,0,0,0.08)',
          backdropFilter: 'blur(8px)',
          boxShadow:      '0 2px 14px rgba(0,0,0,0.14)',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          cursor:         'pointer',
          opacity:        1,
          transition:     'opacity 0.2s, transform 0.15s',
          padding:        0,
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.12)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9,18 15,12 9,6" />
        </svg>
      </button>

      {/* ── Active card caption ── */}
      <FadeUp delay={200} distance={24} style={{ textAlign: 'center', minHeight: 54, maxWidth: 1600, margin: '0 auto' }}>
        <p
          key={activeCard.id}
          style={{
            fontFamily:  "var(--font-main)",
            fontSize:    'var(--fs-p1)',
            fontWeight:  700,
            color:       '#1a1a1a',
            margin:      '0 0 0.4rem',
          }}
        >
          {activeCard.title}
        </p>
      </FadeUp>

      {/* ── Pill dot pagination ── */}
      <FadeUp delay={240} distance={16} style={{ display: 'flex', justifyContent: 'center', gap: 6, maxWidth: 1600, margin: '1.5rem auto 0' }}>
        {CARDS.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            onPointerDown={e => e.stopPropagation()}
            style={{
              width:        i === activeIdx ? 24 : 7,
              height:       7,
              borderRadius: 4,
              background:   i === activeIdx ? '#1a1a1a' : '#d0d0d0',
              border:       'none',
              padding:      0,
              cursor:       'pointer',
              transition:   'width 0.35s ease, background 0.3s ease',
            }}
          />
        ))}
      </FadeUp>

      {/* ── VIEW ALL ── */}
      <FadeUp delay={260} distance={16} style={{ textAlign: 'center', maxWidth: 1600, margin: '3rem auto 0' }}>
        <a
          href="#"
          style={{
            fontFamily:     "var(--font-main)",
            fontSize:       'var(--fs-p3)',
            fontWeight:     700,
            color:          '#555',
            textDecoration: 'none',
            letterSpacing:  '0.08em',
            display:        'inline-flex',
            alignItems:     'center',
            gap:            '6px',
            paddingBottom:  2,
            borderBottom:   '1px solid transparent',
            transition:     'color 0.25s, border-color 0.25s',
          }}
          onMouseEnter={e => {
            const a = e.currentTarget as HTMLAnchorElement;
            a.style.color = '#111';
            a.style.borderBottomColor = '#111';
          }}
          onMouseLeave={e => {
            const a = e.currentTarget as HTMLAnchorElement;
            a.style.color = '#555';
            a.style.borderBottomColor = 'transparent';
          }}
        >
          VIEW ALL
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12,5 19,12 12,19" />
          </svg>
        </a>
      </FadeUp>
    </section>
  );
}