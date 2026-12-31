import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { GiantWordmark } from '../components/GiantWordmark';
import { PROFILE, SOCIAL_LINKS } from '../data/portfolioData';
import { useLocalTime } from '../hooks/useLocalTime';

export function FooterSection() {
  const istTime = useLocalTime();

  return (
    <footer className="ns-footer">
      <div className="ns-wrap">
        <p className="ns-footer-lead">{PROFILE.footerLead}</p>

        <div className="ns-footer-meta">
          <div>
            <div className="ns-lab">SOCIALS</div>
            <div className="ns-social-row">
              {SOCIAL_LINKS.map((item) => {
                const isExternal = item.kind !== 'email';
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="ns-social-btn"
                    aria-label={item.label}
                    title={item.label}
                  >
                    {item.kind === 'linkedin' && <Linkedin size={18} aria-hidden="true" />}
                    {item.kind === 'email' && <Mail size={18} aria-hidden="true" />}
                    {item.kind === 'github' && <Github size={18} aria-hidden="true" />}
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <div className="ns-lab">LOCATION</div>
            <div className="ns-footer-loc">{PROFILE.locationFull}</div>
            <div className="ns-footer-time">Local time {istTime} IST</div>
          </div>
        </div>

        <GiantWordmark text={PROFILE.giantWordmark} />

        <div className="ns-footer-bottom">
          <span className="ns-lab">© 2026 {PROFILE.fullName}</span>
          <a href="#top" className="ns-ulink">
            <span>Back to top</span>
            <ArrowUp size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
