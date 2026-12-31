import { useCallback, useEffect, useMemo, useState } from 'react';
import { domAnimation, LazyMotion } from 'framer-motion';
import { SkillFilterBar } from './components/SkillFilterBar';
import { ToastProvider } from './components/ToastProvider';
import { EXPERIENCES, PROJECTS } from './data/portfolioData';
import { useGitHubStats } from './hooks/useGitHubStats';
import { PortfolioLayout } from './layouts/PortfolioLayout';
import { AboutSection } from './sections/AboutSection';
import { AchievementsSection } from './sections/AchievementsSection';
import { CertificationsSection } from './sections/CertificationsSection';
import { ContactSection } from './sections/ContactSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { FooterSection } from './sections/FooterSection';
import { HeroSection } from './sections/HeroSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { listMatchesSkill, skillMatches } from './utils/skillMatcher';

function PortfolioApp() {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [focusMatchTrigger, setFocusMatchTrigger] = useState(0);
  const [lastJumpTarget, setLastJumpTarget] = useState<'experience' | 'projects' | null>(null);
  const githubStats = useGitHubStats();

  const handleSelectSkill = useCallback((skill: string) => {
    setSelectedSkill((prev) => {
      if (prev && skillMatches(prev, skill)) return null;
      return skill;
    });
    setLastJumpTarget(null);
  }, []);

  const experienceMatches = useMemo(() => {
    if (!selectedSkill) return 0;
    return EXPERIENCES.filter((e) => listMatchesSkill(selectedSkill, e.technologies)).length;
  }, [selectedSkill]);

  const projectMatches = useMemo(() => {
    if (!selectedSkill) return 0;
    return PROJECTS.filter((p) => listMatchesSkill(selectedSkill, p.technologies)).length;
  }, [selectedSkill]);

  const handleJumpToMatches = useCallback(() => {
    if (!selectedSkill) return;

    let target: 'experience' | 'projects' | null = null;
    if (experienceMatches > 0 && projectMatches > 0) {
      target = lastJumpTarget === 'experience' ? 'projects' : 'experience';
    } else if (experienceMatches > 0) {
      target = 'experience';
    } else if (projectMatches > 0) {
      target = 'projects';
    }

    if (!target) return;
    setLastJumpTarget(target);
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    if (target === 'projects') {
      setFocusMatchTrigger((n) => n + 1);
    }
  }, [selectedSkill, experienceMatches, projectMatches, lastJumpTarget]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedSkill) {
        const openDialog = document.querySelector('dialog[open]');
        if (!openDialog) {
          setSelectedSkill(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSkill]);

  return (
    <PortfolioLayout>
      <HeroSection />
      <AboutSection
        selectedSkill={selectedSkill}
        onSelectSkill={handleSelectSkill}
      />
      <ExperienceSection
        selectedSkill={selectedSkill}
        onSelectSkill={handleSelectSkill}
      />
      <ProjectsSection
        selectedSkill={selectedSkill}
        onSelectSkill={handleSelectSkill}
        githubStats={githubStats}
        focusMatchTrigger={focusMatchTrigger}
      />
      <CertificationsSection />
      <AchievementsSection />
      <ContactSection githubStats={githubStats} />
      <FooterSection />

      <SkillFilterBar
        selectedSkill={selectedSkill}
        experienceMatches={experienceMatches}
        projectMatches={projectMatches}
        onJump={handleJumpToMatches}
        onClear={() => setSelectedSkill(null)}
      />
    </PortfolioLayout>
  );
}

export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <ToastProvider>
        <PortfolioApp />
      </ToastProvider>
    </LazyMotion>
  );
}

export default App;
