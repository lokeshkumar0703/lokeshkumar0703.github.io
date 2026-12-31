import { useCallback, useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { DeckControls } from '../components/DeckControls';
import { ScrollRevealText } from '../components/ScrollRevealText';
import { SectionHeader } from '../components/SectionHeader';
import {
  EDUCATION_ITEMS,
  PROFILE,
  RIGHT_NOW_ITEMS,
  SKILL_CATEGORIES,
} from '../data/portfolioData';
import { skillMatches } from '../utils/skillMatcher';

interface AboutSectionProps {
  selectedSkill: string | null;
  onSelectSkill: (skill: string) => void;
}

export function AboutSection({ selectedSkill, onSelectSkill }: AboutSectionProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [imgError, setImgError] = useState(false);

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

  const scrollDeck = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(360, el.clientWidth * 0.8);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const totalStr = String(SKILL_CATEGORIES.length).padStart(2, '0');

  return (
    <section id="about" className="ns-section" aria-labelledby="about-heading">
      <div className="ns-wrap">
        <SectionHeader number="01" label="ABOUT" headingId="about-heading" />

        <div className="ns-about">
          <m.div
            className="ns-photo"
            initial={{ opacity: 0.96, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45 }}
          >
            {!imgError ? (
              <img
                src={`${import.meta.env.BASE_URL}profile.jpg`}
                alt={PROFILE.fullName}
                width={460}
                height={460}
                decoding="async"
                loading="lazy"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="ns-avatar-fallback">{PROFILE.monogram}</div>
            )}
            <div className="ns-photo-cap">{PROFILE.fullName}</div>
          </m.div>

          <div>
            <ScrollRevealText text={PROFILE.aboutLead} />
            <p className="ns-sub">{PROFILE.aboutSub}</p>
          </div>
        </div>

        {/* Technical Skills — Sticky-Stacking Deck */}
        <div className="ns-deck-block" aria-label="Technical skills toolkit">
          <div className="ns-toolkit-bar">
            <span className="ns-lab">TOOLKIT</span>
            <span className="ns-toolkit-hint">
              Click any skill to highlight matching experience &amp; projects
            </span>
          </div>

          <div
            ref={trackRef}
            className="ns-sc-track"
            onScroll={syncScrollState}
            tabIndex={0}
            aria-label="Technical skills cards"
          >
            {SKILL_CATEGORIES.map((category, idx) => (
              <article key={category.id} className="ns-tk">
                <div className="ns-tk-head">
                  <h3>{category.title}</h3>
                  <span className="ns-tk-idx">
                    {String(idx + 1).padStart(2, '0')} / {totalStr}
                  </span>
                </div>

                <div className="ns-tags">
                  {category.skills.map((skill) => {
                    const isActive =
                      selectedSkill !== null && skillMatches(selectedSkill, skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        className={`ns-tag ns-tag-btn ${isActive ? 'is-active' : ''}`}
                        aria-pressed={isActive}
                        onClick={() => onSelectSkill(skill)}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>

          <DeckControls
            label="toolkit"
            canPrev={canPrev}
            canNext={canNext}
            onPrev={() => scrollDeck(-1)}
            onNext={() => scrollDeck(1)}
          />
        </div>

        {/* Education */}
        <div className="ns-edu" aria-label="Education">
          <div className="ns-lab">EDUCATION</div>

          {EDUCATION_ITEMS.map((edu) => (
            <div key={edu.degree} className="ns-edu-item">
              <h3>{edu.degree}</h3>
              <div className="ns-edu-meta">
                <span>{edu.institution}</span>
                <span aria-hidden="true">·</span>
                <span className="ns-mono-meta">{edu.period}</span>
                <span aria-hidden="true">·</span>
                <span className="ns-mono-meta-bright">{edu.gpa}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Now */}
        <div className="ns-now" aria-label="Current focus and goals">
          <div className="ns-lab">RIGHT NOW</div>

          {RIGHT_NOW_ITEMS.map((item) => (
            <div key={item.label} className="ns-now-row">
              <span style={{ color: '#ff5a2e' }} aria-hidden="true">
                →
              </span>
              <span>
                <strong>{item.label}:</strong> {item.detail}
              </span>
            </div>
          ))}
        </div>

        <figure className="ns-quote-card">
          <figcaption className="ns-quote-eyebrow">
            <span className="ns-star" aria-hidden="true">
              ✦
            </span>
            <span>PERSONAL MOTTO</span>
          </figcaption>
          <blockquote className="ns-quote">
            “Slowly <em>but surely.</em>”
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
