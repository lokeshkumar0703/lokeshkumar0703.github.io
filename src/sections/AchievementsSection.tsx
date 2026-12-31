import { m } from 'framer-motion';
import { Star, Trophy } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { ACHIEVEMENTS } from '../data/portfolioData';

export function AchievementsSection() {
  return (
    <section id="achievements" className="ns-section" aria-labelledby="achievements-heading">
      <div className="ns-wrap">
        <SectionHeader number="05" label="ACHIEVEMENTS" headingId="achievements-heading" />

        <div className="ns-ach-grid">
          {ACHIEVEMENTS.map((ach, idx) => (
            <m.article
              key={ach.id}
              className="ns-ach ns-glass"
              initial={{ opacity: 0.96, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <div>
                <div className="ns-ach-icon" aria-hidden="true">
                  {idx === 0 ? <Trophy size={22} /> : <Star size={22} />}
                </div>

                <div className="ns-lab" style={{ marginTop: 18 }}>
                  {ach.year}
                </div>

                <h3>{ach.title}</h3>
                <p className="ns-card-org">{ach.organization}</p>

                <p className="ns-card-desc">{ach.description}</p>
              </div>

              <div>
                <span className="ns-tag">{ach.tag}</span>
              </div>
            </m.article>
          ))}
        </div>
      </div>
    </section>
  );
}
