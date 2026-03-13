import { useRef, useEffect, useState, ReactNode, CSSProperties } from 'react';

interface FadeUpProps {
  children: ReactNode;
  /** delay before animation starts (ms) */
  delay?: number;
  /** total animation duration (ms) */
  duration?: number;
  /** starting Y offset (px) */
  distance?: number;
  /** IntersectionObserver threshold */
  threshold?: number;
  className?: string;
  style?: CSSProperties;
  /** render as a block-level tag (default: div) */
  as?: keyof JSX.IntrinsicElements;
}

export function FadeUp({
  children,
  delay    = 0,
  duration = 750,
  distance = 48,
  threshold = 0.12,
  className,
  style,
  as: Tag = 'div',
}: FadeUpProps) {
  const ref     = useRef<HTMLElement>(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVis(true);
          obs.unobserve(el);
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  const baseStyle: CSSProperties = {
    opacity:    vis ? 1 : 0,
    transform:  vis ? 'translateY(0px)' : `translateY(${distance}px)`,
    transition: `opacity ${duration}ms ease ${delay}ms, transform ${duration}ms cubic-bezier(0.22,0.68,0,1.2) ${delay}ms`,
    ...style,
  };

  /* TypeScript-safe cast via unknown */
  const Comp = Tag as unknown as React.ElementType;
  return (
    <Comp ref={ref} className={className} style={baseStyle}>
      {children}
    </Comp>
  );
}
