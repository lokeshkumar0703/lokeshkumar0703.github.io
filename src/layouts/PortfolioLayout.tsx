import { ReactNode, useEffect, useMemo, useState } from 'react';
import { CommandPalette } from '../components/CommandPalette';
import { Navbar } from '../components/Navbar';
import { StarryAsciiCanvas } from '../components/StarryAsciiCanvas';
import { NAV_ITEMS } from '../data/portfolioData';
import { useActiveSection } from '../hooks/useActiveSection';

interface PortfolioLayoutProps {
  children: ReactNode;
}

export function PortfolioLayout({ children }: PortfolioLayoutProps) {
  const sectionIds = useMemo(() => NAV_ITEMS.map((n) => n.id), []);
  const { activeId, scrollProgress } = useActiveSection(sectionIds);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <a href="#main-content" className="ns-skip">
        Skip to main content
      </a>
      <StarryAsciiCanvas />
      <div className="ns-shell">
        <Navbar
          activeId={activeId}
          scrollProgress={scrollProgress}
          onOpenPalette={() => setPaletteOpen(true)}
        />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
