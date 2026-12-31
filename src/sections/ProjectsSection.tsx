import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Clock, Github, Star } from 'lucide-react';
import { DeckControls } from '../components/DeckControls';
import { ProjectBannerArt } from '../components/ProjectBannerArt';
import { SectionHeader } from '../components/SectionHeader';
import { PROJECTS } from '../data/portfolioData';
import type { GitHubLiveStats } from '../hooks/useGitHubStats';
import { listMatchesSkill, skillMatches } from '../utils/skillMatcher';

interface ProjectsSectionProps {
  selectedSkill: string | null;
  onSelectSkill: (skill: string) => void;
  githubStats: GitHubLiveStats;
  focusMatchTrigger: number;
}

function getRepoKeyFromUrl(url?: string): string | null {
  if (!url) return null;
  const parts = url.replace(/\/+$/, '').split('/');
  const repo = parts[parts.length - 1];
  return repo ? repo.toLowerCase() : null;
}

export function ProjectsSection({
  selectedSkill,
  onSelectSkill,
  githubStats,
  focusMatchTrigger,
}: ProjectsSectionProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    syncScrollState();
    window.addEventListener('resize', syncScrollState);
    return () => window.removeEventListener('resize', syncScrollState);
  }, [syncScrollState]);

  useEffect(() => {
    if (!selectedSkill || focusMatchTrigger === 0) return;
    const firstMatch = PROJECTS.find((p) =>
      listMatchesSkill(selectedSkill, p.technologies)
    );
    if (!firstMatch) return;
    const card = cardRefs.current[firstMatch.id];
    const track = trackRef.current;
    if (card && track) {
      const targetLeft = Math.max(0, card.offsetLeft - 16);
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [selectedSkill, focusMatchTrigger]);

  const scrollDeck = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(420, el.clientWidth * 0.85);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section id="projects" className="ns-section" aria-labelledby="projects-heading">
      <div className="ns-wrap">
        <SectionHeader number="03" label="PROJECTS" headingId="projects-heading" />

        <p className="ns-section-intro">
          {PROJECTS.length} selected builds spanning full-stack web engineering, applied deep learning, and UI design.
        </p>

        <div
          ref={trackRef}
          className="ns-sc-track"
          onScroll={syncScrollState}
          tabIndex={0}
          aria-label="Featured projects deck"
        >
          {PROJECTS.map((project) => {
            const isMatched = listMatchesSkill(selectedSkill, project.technologies);
            const isDimmed = selectedSkill !== null && !isMatched;
            const repoKey = getRepoKeyFromUrl(project.githubUrl);
            const liveRepo = repoKey ? githubStats.reposByName[repoKey] : undefined;

            return (
              <article
                key={project.id}
                ref={(el) => {
                  cardRefs.current[project.id] = el;
                }}
                className={`ns-proj ${isMatched ? 'is-matched' : ''} ${
                  isDimmed ? 'is-dimmed' : ''
                }`}
              >
                <div className="ns-vis">
                  <ProjectBannerArt
                    motif={project.motif}
                    accentTint={project.accentTint}
                  />
                  <span className="ns-vis-badge">{project.index}</span>
                  {project.badge && <span className="ns-vis-pill">{project.badge}</span>}
                  <span className="ns-vis-wm" aria-hidden="true">
                    {project.index}
                  </span>
                </div>

                <div className="ns-in">
                  <h3>{project.title}</h3>
                  <div className="ns-in-cat">{project.category}</div>
                  <p>{project.description}</p>

                  <ul className="ns-in-feats" aria-label={`${project.title} key features`}>
                    {project.features.map((feat) => (
                      <li key={feat}>
                        <span style={{ color: '#ff5a2e' }} aria-hidden="true">
                          ·
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="ns-tags" style={{ marginTop: 14 }}>
                    {project.technologies.map((tech) => {
                      const active =
                        selectedSkill !== null && skillMatches(selectedSkill, tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          className={`ns-tag ns-tag-sm ns-tag-btn ${active ? 'is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => onSelectSkill(tech)}
                        >
                          {tech}
                        </button>
                      );
                    })}
                  </div>

                  <div className="ns-in-foot">
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ns-ulink"
                      >
                        <Github size={13} aria-hidden="true" />
                        <span>GitHub</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="ns-lab">{project.subtitle}</span>
                    )}

                    {liveRepo && (
                      <span className="ns-repo-live" aria-label="Live GitHub repository metadata">
                        {liveRepo.stars > 0 && (
                          <span className="ns-repo-chip">
                            <Star size={11} aria-hidden="true" />
                            {liveRepo.stars}
                          </span>
                        )}
                        {liveRepo.updatedLabel && (
                          <span className="ns-repo-chip">
                            <Clock size={11} aria-hidden="true" />
                            {liveRepo.updatedLabel}
                          </span>
                        )}
                      </span>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ns-ulink"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <DeckControls
          label="projects"
          canPrev={canPrev}
          canNext={canNext}
          onPrev={() => scrollDeck(-1)}
          onNext={() => scrollDeck(1)}
        />
      </div>
    </section>
  );
}
