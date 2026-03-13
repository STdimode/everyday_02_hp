import { useState, useRef, useEffect } from 'react';
import { Menu, X, Youtube, ExternalLink, ChevronRight, ChevronLeft } from 'lucide-react';
import logoImg from 'figma:asset/9317c0c322948041665fb1bc98100c5ae96c258b.png';

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface MenuItem {
  label: string;
  sub?: string;          // 옆에 작게 표시되는 영문 서브라벨 (Next Gen용)
  external?: boolean;    // 외부링크 아이콘
  isHeader?: boolean;    // 굵은 섹션 헤더 (Connect의 "신청")
}
interface NavCol {
  id: string;
  en: string;
  items?: MenuItem[];
  watchLive?: boolean;   // WATCH LIVE 특수 컬럼
  gracelife?: boolean;   // Gracelife 바로가기 특수 컬럼
}

const NAV_COLS: NavCol[] = [
  {
    id: 'about',
    en: 'ABOUT',
    items: [
      { label: '비전과 사명' },
      { label: '교역자/STAFF' },
    ],
  },
  {
    id: 'media',
    en: 'MEDIA',
    items: [
      { label: '설교' },
      { label: '찬양' },
      { label: '영상광고' },
      { label: '특별집회' },
      { label: '갤러리' },
    ],
  },
  {
    id: 'discipleship',
    en: 'DISCIPLESHIP',
    items: [
      { label: '새가족양육' },
      { label: '코스별양육' },
      { label: '심대양육' },
    ],
  },
  {
    id: 'nextgen',
    en: 'NEXT GENERATION',
    items: [
      { label: '아가방',  sub: 'Infant' },
      { label: '영아부',  sub: 'Toddler' },
      { label: '유아부',  sub: 'Preschool' },
      { label: '유치부',  sub: 'Kindergarten' },
      { label: 'KIDZ1',  sub: '1st–3rd' },
      { label: 'KIDZ2',  sub: '4th–6th' },
      { label: 'Awana',  sub: '30mo–6th grade' },
      { label: 'ROOTS',  sub: '7th–Youth' },
      { label: 'CEYA 한어청년부' },
      { label: 'KARDIA 영어청년부' },
    ],
  },
  {
    id: 'gracelife',
    en: 'Gracelife(EM)',
    gracelife: true,
  },
  {
    id: 'mission',
    en: 'MISSION',
    items: [
      { label: '소개' },
      { label: '선교사 및 단체' },
      { label: '선교소식' },
      { label: '단기선교헌원' },
    ],
  },
  {
    id: 'give',
    en: 'GIVE',
    items: [
      { label: '온라인헌금', external: true },
      { label: '헌금내역신청' },
    ],
  },
  {
    id: 'connect',
    en: 'CONNECT',
    items: [
      { label: '신청', isHeader: true },
      { label: '새가족신청' },
      { label: '구역예배신청' },
      { label: '교육부서신청' },
      { label: '사역부서(부속기관)신청' },
      { label: '한글학교', external: true },
      { label: '시니어칼리지', external: true },
      { label: '중보기도신청' },
      { label: '온라인주보' },
      { label: '예배시간/오시는 길' },
    ],
  },
  {
    id: 'watchlive',
    en: 'WATCH LIVE',
    watchLive: true,
  },
];

/* GNB 순서 (top bar에 보여줄 항목) */
const GNB_ORDER = ['about','media','discipleship','nextgen','gracelife','mission','give','connect','watchlive'];

interface NavbarProps {
  scrollProgress: number;
}

export function Navbar({ scrollProgress }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen]     = useState(false);
  const [hoveredCol, setHoveredCol] = useState<string | null>(null);
  const [mobileSubView, setMobileSubView] = useState<string | null>(null);
  const [isMobile, setIsMobile]     = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // 드로어 닫을 때 서브뷰도 초기화
  const closeDrawer = () => {
    setMobileOpen(false);
    setMobileSubView(null);
  };

  const dark = scrollProgress > 0.28;

  const navBg      = dark ? 'rgba(0,0,0,0.30)'                : '#ffffff';
  const navBorder  = dark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.07)';
  const logoColor  = dark ? '#ffffff'                          : '#1a3a6b';
  const accentColor= dark ? 'rgba(255,255,255,0.4)'            : '#4ea54e';
  const menuColor  = dark ? 'rgba(255,255,255,0.92)'           : '#111111';
  const auxColor   = dark ? 'rgba(255,255,255,0.75)'           : '#444444';
  const divColor   = dark ? 'rgba(255,255,255,0.25)'           : 'rgba(0,0,0,0.18)';

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMega = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 80);
  };

  const orderedCols = GNB_ORDER.map(id => NAV_COLS.find(c => c.id === id)!).filter(Boolean);

  return (
    <>
      <style>{`
        @keyframes megaSlide {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes subFadeIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .mega-item-link {
          display: flex;
          align-items: baseline;
          gap: 5px;
          padding: 3px 0;
          text-decoration: none;
          cursor: pointer;
        }
        .mega-item-link:hover .mega-label { color: #1a3a6b !important; }
        .mega-item-link:hover .mega-sub   { color: #7a93b8 !important; }
      `}</style>

      {/* ── Navbar ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50"
        onMouseLeave={closeMega}
        style={{
          background:     navBg,
          borderBottom:   megaOpen ? '1px solid rgba(0,0,0,0.07)' : navBorder,
          backdropFilter: dark ? 'blur(14px)' : 'none',
          transition:     'background 0.4s ease',
        }}
      >
        {/* ── top bar ── */}
        <div
          className="mx-auto flex items-center justify-between gap-2"
          style={{ maxWidth: '1600px', padding: '13px 28px' }}
        >
          {/* Logo */}
          <a href="#" className="flex items-center shrink-0" style={{ textDecoration:'none' }}>
            <img
              src={logoImg}
              alt="Church Everyday Logo"
              style={{
                height: '36px',
                width: 'auto',
                filter: dark ? 'invert(1)' : 'none',
                transition: 'filter 0.4s ease',
              }}
            />
          </a>

          {/* Desktop GNB */}
          <div className="hidden xl:flex items-center" style={{ gap:'0' }}>
            {orderedCols.map(col => (
              <a
                key={col.id}
                href="#"
                onMouseEnter={openMega}
                style={{
                  textDecoration: 'none',
                  padding: '6px 10px',
                  borderRadius: 4,
                  fontFamily: "var(--font-main)",
                  fontSize: col.id === 'gracelife' ? '12px' : '12.5px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: menuColor,
                  whiteSpace: 'nowrap',
                  transition: 'color 0.2s',
                  background: 'transparent',
                }}
                onMouseOver={e => {
                  (e.currentTarget as HTMLElement).style.color = dark ? '#7eb3ff' : '#1a3a6b';
                }}
                onMouseOut={e => {
                  (e.currentTarget as HTMLElement).style.color = menuColor;
                }}
              >
                {col.en}
              </a>
            ))}
          </div>

          {/* Right */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* WATCH LIVE button */}
            <a
              href="#"
              className="hidden md:flex items-center gap-1.5 rounded-full transition-opacity hover:opacity-85"
              style={{ background:'#FF0000', color:'#fff', padding:'7px 14px', textDecoration:'none' }}
            >
              <Youtube size={12} strokeWidth={2.5} />
              <span style={{ fontFamily:"var(--font-main)", fontSize:'11px', fontWeight:800, letterSpacing:'0.09em' }}>WATCH LIVE</span>
            </a>
            <div className="hidden md:block w-px h-4" style={{ background: divColor }} />
            <div className="hidden md:flex items-center gap-1.5">
              <a href="#" style={{ fontFamily:"var(--font-main)", fontSize:'12px', fontWeight:600, color:auxColor, textDecoration:'none' }} className="hover:opacity-70 transition-opacity">Login</a>
              <span style={{ color:divColor, fontSize:'12px' }}>|</span>
              <a href="#" style={{ fontFamily:"var(--font-main)", fontSize:'12px', fontWeight:600, color:auxColor, textDecoration:'none' }} className="hover:opacity-70 transition-opacity">Join</a>
            </div>
            <button onClick={() => setMobileOpen(true)} className="p-2 rounded transition-colors" aria-label="Open menu"
              style={{ background:'transparent' }}
              onMouseOver={e => (e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')}
              onMouseOut={e => (e.currentTarget.style.background = 'transparent')}
            >
              <Menu size={21} style={{ color:menuColor }} />
            </button>
          </div>
        </div>

        {/* ── Mega Menu ── */}
        {megaOpen && (
          <div
            onMouseEnter={openMega}
            onMouseLeave={closeMega}
            style={{
              position:     'absolute',
              top:          '100%',
              left:         0,
              right:        0,
              background:   '#ffffff',
              borderTop:    '1px solid rgba(0,0,0,0.06)',
              borderBottom: '1px solid rgba(0,0,0,0.08)',
              boxShadow:    '0 20px 50px rgba(0,0,0,0.11)',
              zIndex:       200,
              animation:    'megaSlide 0.2s ease',
            }}
          >
            <div
              style={{
                maxWidth:  '1600px',
                margin:    '0 auto',
                padding:   '1.8rem 28px 2rem',
                display:   'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1.5fr 0.8fr 1fr 0.8fr 1.4fr 0.65fr',
                gap:       '0',
              }}
            >
              {orderedCols.map((col, ci) => (
                <div
                  key={col.id}
                  style={{
                    paddingLeft:  ci === 0 ? 0 : '1.25rem',
                    paddingRight: ci === orderedCols.length - 1 ? 0 : '1.25rem',
                    borderRight:  ci < orderedCols.length - 1 ? '1px solid rgba(0,0,0,0.07)' : 'none',
                  }}
                >
                  {/* Column header */}
                  <div
                    style={{
                      fontFamily:    "var(--font-main)",
                      fontSize:      '11.5px',
                      fontWeight:    900,
                      letterSpacing: '0.08em',
                      color:         '#1a3a6b',
                      paddingBottom: '0.55rem',
                      marginBottom:  '0.7rem',
                      borderBottom:  '2.5px solid #1a3a6b',
                      whiteSpace:    'nowrap',
                    }}
                  >
                    {col.en}
                  </div>

                  {/* Gracelife special */}
                  {col.gracelife && (
                    <a
                      href="#"
                      className="mega-item-link"
                      style={{ display:'flex', alignItems:'center', gap:5 }}
                    >
                      <ExternalLink size={11} style={{ color:'#888', flexShrink:0 }} />
                      <span className="mega-label" style={{ fontFamily:"var(--font-main)", fontSize:'12px', fontWeight:500, color:'#333', transition:'color 0.15s' }}>
                        바로가기
                      </span>
                    </a>
                  )}

                  {/* Watch Live special */}
                  {col.watchLive && (
                    <a
                      href="#"
                      className="mega-item-link"
                      style={{ display:'flex', alignItems:'center', gap:5 }}
                    >
                      <Youtube size={12} style={{ color:'#FF0000', flexShrink:0 }} />
                      <span className="mega-label" style={{ fontFamily:"var(--font-main)", fontSize:'12px', fontWeight:600, color:'#FF0000', transition:'color 0.15s' }}>
                        바로가기
                      </span>
                    </a>
                  )}

                  {/* Regular items */}
                  {col.items && col.items.map((item, ii) => (
                    item.isHeader ? (
                      /* Section sub-header (e.g. "신청" in CONNECT) */
                      <div
                        key={ii}
                        style={{
                          fontFamily:    "var(--font-main)",
                          fontSize:      '12.5px',
                          fontWeight:    800,
                          color:         '#1a3a6b',
                          marginBottom:  '0.35rem',
                          letterSpacing: '0.03em',
                        }}
                      >
                        {item.label}
                      </div>
                    ) : (
                      <a
                        key={ii}
                        href="#"
                        className="mega-item-link"
                      >
                        <span
                          className="mega-label"
                          style={{
                            fontFamily:    "var(--font-main)",
                            fontSize:      '12px',
                            fontWeight:    500,
                            color:         '#333333',
                            letterSpacing: '0.01em',
                            whiteSpace:    'nowrap',
                            transition:    'color 0.15s',
                          }}
                        >
                          {item.label}
                        </span>
                        {item.sub && (
                          <span
                            className="mega-sub"
                            style={{
                              fontFamily:    "var(--font-main)",
                              fontSize:      '10px',
                              fontWeight:    400,
                              color:         '#aaaaaa',
                              whiteSpace:    'nowrap',
                              transition:    'color 0.15s',
                            }}
                          >
                            {item.sub}
                          </span>
                        )}
                        {item.external && (
                          <ExternalLink size={10} style={{ color:'#bbbbbb', flexShrink:0, marginLeft:1 }} />
                        )}
                      </a>
                    )
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col"
          style={{ background:'rgba(8,8,12,0.98)', backdropFilter:'blur(24px)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-10 py-6" style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
            {/* 모바일 서브뷰일 때 뒤로가기 버튼 */}
            {isMobile && mobileSubView ? (
              <button
                onClick={() => setMobileSubView(null)}
                className="flex items-center gap-2 text-white"
                style={{ background:'transparent', border:'none', cursor:'pointer' }}
              >
                <ChevronLeft size={20} style={{ color:'rgba(255,255,255,0.7)' }} />
                <span style={{ fontFamily:"var(--font-main)", fontSize:'0.75rem', fontWeight:700, letterSpacing:'0.18em', color:'rgba(255,255,255,0.5)' }}>
                  MENU
                </span>
              </button>
            ) : (
              <span style={{ fontFamily:"var(--font-main)", fontSize:'0.8rem', fontWeight:800, letterSpacing:'0.22em', color:'rgba(255,255,255,0.5)' }}>
                EVERYDAY CHURCH
              </span>
            )}
            <button onClick={closeDrawer} className="text-white p-1.5">
              <X size={22} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 flex overflow-hidden">

            {/* ── 모바일: 대메뉴 리스트 화면 ── */}
            {isMobile && !mobileSubView && (
              <div
                className="flex-1 flex flex-col justify-center overflow-y-auto"
                style={{ padding:'2rem 2.5rem' }}
              >
                {orderedCols.filter(c => !c.watchLive).map(col => (
                  <button
                    key={col.id}
                    onClick={() => setMobileSubView(col.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.9rem 0',
                      borderBottom: '1px solid rgba(255,255,255,0.06)',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{
                      fontFamily: "var(--font-main)",
                      fontSize: '1.65rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: '#ffffff',
                    }}>
                      {col.en}
                    </span>
                    <ChevronRight size={20} style={{ color:'rgba(255,255,255,0.3)', flexShrink:0 }} />
                  </button>
                ))}
              </div>
            )}

            {/* ── 모바일: 하위메뉴 화면 ── */}
            {isMobile && mobileSubView && (() => {
              const active = orderedCols.find(c => c.id === mobileSubView);
              if (!active) return null;
              return (
                <div
                  className="flex-1 flex flex-col overflow-y-auto"
                  style={{ padding:'2rem 2.5rem', animation:'subFadeIn 0.2s ease' }}
                >
                  <div style={{ fontFamily:"var(--font-main)", fontSize:'0.7rem', fontWeight:800, letterSpacing:'0.2em', color:'#4a7fd4', marginBottom:'2rem' }}>
                    {active.en}
                  </div>
                  {active.gracelife && (
                    <a href="#" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none', padding:'0.7rem 0' }}>
                      <ExternalLink size={15} style={{ color:'rgba(255,255,255,0.4)' }} />
                      <span style={{ fontFamily:"var(--font-main)", fontSize:'1.3rem', fontWeight:500, color:'rgba(255,255,255,0.8)' }}>바로가기</span>
                    </a>
                  )}
                  {active.items && (
                    <div style={{ display:'flex', flexDirection:'column' }}>
                      {active.items.map((item, ii) => (
                        item.isHeader ? (
                          <div key={ii} style={{ fontFamily:"var(--font-main)", fontSize:'0.75rem', fontWeight:800, color:'rgba(255,255,255,0.3)', letterSpacing:'0.1em', marginTop:'1rem', marginBottom:'0.4rem' }}>
                            {item.label}
                          </div>
                        ) : (
                          <a
                            key={ii}
                            href="#"
                            onClick={closeDrawer}
                            style={{ textDecoration:'none', display:'flex', alignItems:'baseline', gap:10, padding:'0.75rem 0', borderBottom:'1px solid rgba(255,255,255,0.05)' }}
                          >
                            <span style={{ fontFamily:"var(--font-main)", fontSize:'1.25rem', fontWeight:500, color:'rgba(255,255,255,0.75)', letterSpacing:'0.02em' }}>
                              {item.label}
                            </span>
                            {item.sub && (
                              <span style={{ fontFamily:"var(--font-main)", fontSize:'0.75rem', color:'rgba(255,255,255,0.25)' }}>
                                {item.sub}
                              </span>
                            )}
                            {item.external && <ExternalLink size={12} style={{ color:'rgba(255,255,255,0.25)' }} />}
                          </a>
                        )
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ── 데스크탑: 기존 50:50 레이아웃 ── */}
            {!isMobile && (
              <>
                {/* Left — main menu list */}
                <div
                  className="flex flex-col justify-center"
                  style={{ width: '50%', padding:'2.5rem 0 2.5rem 3.5rem', borderRight:'1px solid rgba(255,255,255,0.07)', flexShrink:0, gap:0 }}
                >
                  {orderedCols.filter(c => !c.watchLive).map(col => {
                    const isHov = hoveredCol === col.id;
                    return (
                      <div
                        key={col.id}
                        onMouseEnter={() => setHoveredCol(col.id)}
                        onMouseLeave={() => setHoveredCol(null)}
                        style={{
                          padding: '0.55rem 1.2rem 0.55rem 0',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{
                          fontFamily: "var(--font-main)",
                          fontSize: '1.75rem',
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: isHov ? '#4a7fd4' : '#ffffff',
                          transition: 'color 0.2s ease',
                          whiteSpace: 'nowrap',
                        }}>
                          {col.en}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Right — sub menu */}
                <div
                  className="flex flex-col justify-center"
                  style={{ width:'50%', padding:'2.5rem 2.5rem 2.5rem 3.5rem', overflow:'auto' }}
                >
                  {(() => {
                    const active = orderedCols.find(c => c.id === hoveredCol);
                    if (!active) return (
                      <p style={{ fontFamily:"var(--font-main)", fontSize:'0.8rem', color:'rgba(255,255,255,0.12)', letterSpacing:'0.1em' }}>
                        메뉴를 선택하세요
                      </p>
                    );
                    return (
                      <div style={{ animation:'subFadeIn 0.18s ease' }}>
                        <div style={{ fontFamily:"var(--font-main)", fontSize:'0.7rem', fontWeight:800, letterSpacing:'0.18em', color:'#4a7fd4', marginBottom:'1.6rem' }}>
                          {active.en}
                        </div>
                        {active.gracelife && (
                          <a href="#" style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none' }}>
                            <ExternalLink size={14} style={{ color:'rgba(255,255,255,0.4)' }} />
                            <span style={{ fontFamily:"var(--font-main)", fontSize:'1.15rem', fontWeight:500, color:'rgba(255,255,255,0.7)' }}>바로가기</span>
                          </a>
                        )}
                        {active.items && (
                          <div style={{ display:'flex', flexDirection:'column', gap:'0.05rem' }}>
                            {active.items.map((item, ii) => (
                              item.isHeader ? (
                                <div key={ii} style={{ fontFamily:"var(--font-main)", fontSize:'0.75rem', fontWeight:800, color:'rgba(255,255,255,0.3)', letterSpacing:'0.1em', marginTop:'0.8rem', marginBottom:'0.3rem' }}>
                                  {item.label}
                                </div>
                              ) : (
                                <a
                                  key={ii}
                                  href="#"
                                  onClick={closeDrawer}
                                  style={{ textDecoration:'none', display:'flex', alignItems:'baseline', gap:8, padding:'0.45rem 0' }}
                                  onMouseEnter={e => { (e.currentTarget.querySelector('.dl') as HTMLElement).style.color = '#ffffff'; }}
                                  onMouseLeave={e => { (e.currentTarget.querySelector('.dl') as HTMLElement).style.color = 'rgba(255,255,255,0.62)'; }}
                                >
                                  <span className="dl" style={{ fontFamily:"var(--font-main)", fontSize:'1.15rem', fontWeight:500, color:'rgba(255,255,255,0.62)', transition:'color 0.15s', letterSpacing:'0.02em' }}>
                                    {item.label}
                                  </span>
                                  {item.sub && (
                                    <span style={{ fontFamily:"var(--font-main)", fontSize:'0.75rem', color:'rgba(255,255,255,0.22)' }}>
                                      {item.sub}
                                    </span>
                                  )}
                                  {item.external && <ExternalLink size={11} style={{ color:'rgba(255,255,255,0.22)' }} />}
                                </a>
                              )
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-6 px-10 py-5" style={{ borderTop:'1px solid rgba(255,255,255,0.07)' }}>
            <a
              href="#"
              className="flex items-center gap-2 rounded-full px-5 py-2.5"
              style={{ background:'#FF0000', color:'#fff', textDecoration:'none' }}
            >
              <Youtube size={13} />
              <span style={{ fontFamily:"var(--font-main)", fontSize:'11px', fontWeight:800, letterSpacing:'0.1em' }}>WATCH LIVE</span>
            </a>
            <div className="flex items-center gap-2">
              <a href="#" style={{ fontFamily:"var(--font-main)", fontSize:'12px', color:'rgba(255,255,255,0.5)', textDecoration:'none' }} className="hover:text-white transition-colors">Login</a>
              <span style={{ color:'rgba(255,255,255,0.2)', fontSize:'12px' }}>|</span>
              <a href="#" style={{ fontFamily:"var(--font-main)", fontSize:'12px', color:'rgba(255,255,255,0.5)', textDecoration:'none' }} className="hover:text-white transition-colors">Join</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}