import { useState, useCallback } from 'react';
import { CustomCursor }       from './components/CustomCursor';
import { Navbar }             from './components/Navbar';
import { HeroSection }        from './components/HeroSection';
import { EverydaySection }    from './components/EverydaySection';
import { ApplicationSection } from './components/ApplicationSection';
import { SermonSection }      from './components/SermonSection';
import { MediaNoticeSection } from './components/MediaNoticeSection';
import { NextGenerationSection } from './components/NextGenerationSection';
import { NewFamilySection }      from './components/NewFamilySection';
import { BelowFold }          from './components/BelowFold';
import '../styles/fonts.css';

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleProgress = useCallback((p: number) => {
    setScrollProgress(p);
  }, []);

  return (
    <div style={{ width: '100%', minHeight: '100vh' }}>
      <CustomCursor />
      <Navbar scrollProgress={scrollProgress} />
      <HeroSection onProgress={handleProgress} />
      <EverydaySection />
      <ApplicationSection />
      {/* ── From SermonSection onwards: restore default OS cursor ── */}
      <div data-default-cursor="true">
        <SermonSection />
        <MediaNoticeSection />
        <NextGenerationSection />
        <NewFamilySection />
        <BelowFold />
      </div>
    </div>
  );
}