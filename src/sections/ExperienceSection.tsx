import { m } from 'framer-motion';
import { Briefcase, MapPin } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { EXPERIENCES } from '../data/portfolioData';
import { listMatchesSkill, skillMatches } from '../utils/skillMatcher';

interface ExperienceSectionProps {
  selectedSkill: string | null;
  onSelectSkill: (skill: string) => void;
}

export function ExperienceSection({
  selectedSkill,
  onSelectSkill,
}: ExperienceSectionProps) {
  return (
    <section id="experience" className="ns-section" aria-labelledby="experience-heading">
      <div className="ns-wrap">
        <SectionHeader number="02" label="EXPERIENCE" headingId="experience-heading" />

        <div style={{ display: 'grid', gap: 20 }}>
          {EXPERIENCES.map((exp) => {
            const isMatched = listMatchesSkill(selectedSkill, exp.technologies);
            const isDimmed = selectedSkill !== null && !isMatched;

            return (
              <m.article
                key={`${exp.company}-${exp.role}`}
                className={`ns-exp-card ${isMatched ? 'is-matched' : ''} ${
                  isDimmed ? 'is-dimmed' : ''
                }`}
                initial={{ opacity: 0.96, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4 }}
              >
                <div className="ns-exp-top">
                  <div>
                    <h3 className="ns-exp-role">{exp.role}</h3>
                    <p className="ns-exp-company">
                      {exp.company}
                      <span className="ns-exp-type">· {exp.type}</span>
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 6,
                    }}
                  >
                    <span
                      className="ns-tag"
                      style={{
                        borderColor: 'rgba(255, 90, 46, 0.45)',
                        color: '#ffb8a4',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Briefcase size={12} aria-hidden="true" />
                      {exp.period}
                    </span>
                    <span
                      className="ns-lab"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      <MapPin size={12} aria-hidden="true" />
                      {exp.location}
                    </span>
                  </div>
                </div>

                <ul className="ns-exp-bullets">
                  {exp.responsibilities.map((item) => (
                    <li key={item}>
                      <span style={{ color: '#ff5a2e' }} aria-hidden="true">
                        →
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="ns-tags" style={{ marginTop: 22 }}>
                  {exp.technologies.map((tech) => {
                    const active =
                      selectedSkill !== null && skillMatches(selectedSkill, tech);
                    return (
                      <button
                        key={tech}
                        type="button"
                        className={`ns-tag ns-tag-btn ${active ? 'is-active' : ''}`}
                        aria-pressed={active}
                        onClick={() => onSelectSkill(tech)}
                      >
                        {tech}
                      </button>
                    );
                  })}
                </div>
              </m.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
