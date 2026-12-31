import { m } from 'framer-motion';
import { Award } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { CERTIFICATIONS } from '../data/portfolioData';

export function CertificationsSection() {
  return (
    <section id="certs" className="ns-section" aria-labelledby="certs-heading">
      <div className="ns-wrap">
        <SectionHeader number="04" label="CERTIFICATIONS" headingId="certs-heading" />

        <div className="ns-cert-grid">
          {CERTIFICATIONS.map((cert, idx) => (
            <m.article
              key={cert.id}
              className="ns-cert ns-glass"
              initial={{ opacity: 0.96, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <span className="ns-lab">{cert.category}</span>
                  <Award size={16} color="#ff5a2e" aria-hidden="true" />
                </div>

                <h3>{cert.title}</h3>
                <p className="ns-card-issuer">{cert.issuer}</p>
              </div>

              <p className="ns-card-desc">{cert.description}</p>
            </m.article>
          ))}
        </div>
      </div>
    </section>
  );
}
