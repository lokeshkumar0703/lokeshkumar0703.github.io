import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/portfolioData';

interface NavbarProps {
  activeId: string;
  scrollProgress: number;
  onOpenPalette: () => void;
}

export function Navbar({ activeId, scrollProgress, onOpenPalette }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [diamondX, setDiamondX] = useState(28);
  const navRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const updateDiamond = () => {
      const nav = navRef.current;
      if (!nav) return;

      const activeLink = linkRefs.current[activeId];
      if (activeLink && activeLink.offsetParent !== null) {
        const navRect = nav.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const center = linkRect.left - navRect.left + linkRect.width / 2 - 4;
        setDiamondX(Math.max(24, Math.min(navRect.width - 32, center)));
      } else {
        const usable = Math.max(40, nav.clientWidth - 64);
        setDiamondX(28 + scrollProgress * usable);
      }
    };

    updateDiamond();
    window.addEventListener('resize', updateDiamond);
    return () => window.removeEventListener('resize', updateDiamond);
  }, [activeId, scrollProgress]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    const onPointerDown = (e: MouseEvent | PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (drawerRef.current?.contains(target)) return;
      if (menuBtnRef.current?.contains(target)) return;
      setMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header>
        <nav ref={navRef} className="ns-nav" aria-label="Primary navigation">
          <a href="#top" className="ns-logo" aria-label={`${PROFILE.fullName} — Home`}>
            <b aria-hidden="true">{PROFILE.monogram}</b>
            <span>{PROFILE.brandName}</span>
          </a>

          <ul className="ns-nl">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  ref={(el) => {
                    linkRefs.current[item.id] = el;
                  }}
                  href={item.href}
                  className={activeId === item.id ? 'on' : undefined}
                  aria-current={activeId === item.id ? 'page' : undefined}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="ns-nav-actions">
            <button
              type="button"
              className="ns-kbd"
              onClick={onOpenPalette}
              aria-label="Open quick navigation (Ctrl K)"
            >
              Ctrl K
            </button>

            <a href="#contact" className="ns-hire">
              Hire me
            </a>

            <button
              ref={menuBtnRef}
              type="button"
              className="ns-mb"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <X size={15} /> : <Menu size={15} />}
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>

          <span
            className="ns-prog"
            aria-hidden="true"
            style={{ transform: `translateX(${diamondX}px) rotate(45deg)` }}
          />
        </nav>
      </header>

      {menuOpen && (
        <div
          ref={drawerRef}
          id="mobile-nav-drawer"
          className="ns-menu"
          role="dialog"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeId === item.id ? 'on' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <span>{item.label}</span>
              <span className="ns-menu-hint">↗</span>
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenPalette();
            }}
            style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: 4 }}
          >
            <span>QUICK JUMP</span>
            <span className="ns-menu-hint-accent">CTRL K</span>
          </button>
        </div>
      )}
    </>
  );
}
