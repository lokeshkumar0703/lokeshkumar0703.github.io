import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds: string[]): {
  activeId: string;
  scrollProgress: number;
} {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? 'top');
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

      const offset = 180;
      let current = sectionIds[0] ?? 'top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (scrollY + offset >= top) {
          current = id;
        }
      }

      if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
        current = sectionIds[sectionIds.length - 1] ?? current;
      }

      setActiveId(current);
    };

    const onHashChange = () => {
      const hashId = window.location.hash.replace('#', '');
      if (hashId && sectionIds.includes(hashId)) {
        setActiveId(hashId);
      }
      window.setTimeout(updateScroll, 120);
      window.setTimeout(updateScroll, 480);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('scrollend', updateScroll, { passive: true });
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('scrollend', updateScroll);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('resize', updateScroll);
    };
  }, [sectionIds]);

  return { activeId, scrollProgress };
}
