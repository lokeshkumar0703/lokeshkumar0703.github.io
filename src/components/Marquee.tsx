import { MARQUEE_SKILLS } from '../data/portfolioData';

export function Marquee() {
  return (
    <div className="ns-mq" aria-label="Core technical skills marquee">
      <div className="ns-mq-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="ns-mq-group" aria-hidden={dup === 1}>
            {MARQUEE_SKILLS.map((skill) => (
              <span key={`${dup}-${skill}`} className="ns-mq-item">
                {skill}{' '}
                <span className="ns-star" style={{ marginLeft: 14 }}>
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
