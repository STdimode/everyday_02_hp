import { FadeUp } from './FadeUp';

const SECTIONS = [
  {
    tag: 'WORSHIP',
    title: 'JOIN US\nTHIS SUNDAY',
    desc: 'Experience genuine worship, inspiring messages, and a community that feels like family. All are welcome at Everyday Church.',
    cta: 'PLAN YOUR VISIT',
    bg: '#ffffff',
    color: '#111111',
    borderColor: '#111111',
  },
  {
    tag: 'MESSAGES',
    title: 'RECENT\nSERMONS',
    desc: 'Missed a Sunday? Catch up with our latest teachings, message series, and special events available on demand.',
    cta: 'WATCH NOW',
    bg: '#0c0c0c',
    color: '#ffffff',
    borderColor: '#ffffff',
  },
  {
    tag: 'COMMUNITY',
    title: 'GET\nCONNECTED',
    desc: 'Find your place in life-giving small groups, serve teams, and community events happening every week.',
    cta: 'EXPLORE',
    bg: '#f5f5f5',
    color: '#111111',
    borderColor: '#111111',
  },
];

const SNS = [
  {
    label: 'Instagram',
    href: '#',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <circle cx="12" cy="12" r="4"/>
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: '#',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" stroke="none"/>
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: '#',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
      </svg>
    ),
  },
  {
    label: 'KakaoTalk',
    href: '#',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="10" rx="10" ry="8"/>
        <path d="M8 13.5 L6.5 17 L10.5 14.5" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

export function BelowFold() {
  return (
    <div className="w-full">
      {SECTIONS.map((s) => (
        null
      ))}

      {/* ── Footer ── */}
      <footer style={{ background: '#060606', padding: '5rem 2.5rem 3rem' }}>
        <div
          className="footer-inner mx-auto flex flex-col md:flex-row justify-between gap-12"
          style={{ maxWidth: '1600px' }}
        >
          {/* Brand + SNS */}
          <FadeUp distance={32}>
            <div
              style={{
                fontFamily: "var(--font-main)",
                fontSize: '2rem',
                letterSpacing: '0.12em',
                color: '#ffffff',
              }}
            >
              EVERYDAY CHURCH
            </div>
            <p
              style={{
                fontFamily: "var(--font-main)",
                fontSize: '0.72rem',
                color: 'rgba(255,255,255,0.3)',
                letterSpacing: '0.08em',
                marginTop: '0.5rem',
              }}
            >
              Faith for Everyday Life
            </p>

            {/* SNS 아이콘 */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.8rem' }}>
              {SNS.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'rgba(255,255,255,0.4)',
                    textDecoration: 'none',
                    transition: 'color 0.2s, border-color 0.2s, background 0.2s',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLAnchorElement;
                    el.style.color = '#ffffff';
                    el.style.borderColor = 'rgba(255,255,255,0.5)';
                    el.style.background = 'rgba(255,255,255,0.06)';
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLAnchorElement;
                    el.style.color = 'rgba(255,255,255,0.4)';
                    el.style.borderColor = 'rgba(255,255,255,0.15)';
                    el.style.background = 'transparent';
                  }}
                >
                  {icon}
                </a>
              ))}
            </div>
          </FadeUp>

          {/* Links */}
          <FadeUp delay={100} distance={32}>
            <div className="footer-links-wrap flex gap-16">
              {[
                ['ABOUT', 'MEDIA', 'DISCIPLESHIP', 'MISSION'],
                ['GIVE', 'CONNECT', 'WATCH LIVE', 'LOGIN'],
              ].map((col, ci) => (
                <div key={ci} className="flex flex-col gap-3">
                  {col.map(link => (
                    <a
                      key={link}
                      href="#"
                      style={{
                        fontFamily: "var(--font-main)",
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        letterSpacing: '0.12em',
                        color: 'rgba(255,255,255,0.38)',
                        textDecoration: 'none',
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#ffffff')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.38)')}
                    >
                      {link}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </FadeUp>
        </div>

        <FadeUp delay={180} distance={20}>
          <div
            className="mx-auto mt-12 pt-8"
            style={{
              maxWidth: '1600px',
              borderTop: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-main)",
                fontSize: '0.6rem',
                color: 'rgba(255,255,255,0.2)',
                letterSpacing: '0.1em',
              }}
            >
              © 2026 EVERYDAY CHURCH. ALL RIGHTS RESERVED.
            </p>
          </div>
        </FadeUp>
      </footer>
    </div>
  );
}