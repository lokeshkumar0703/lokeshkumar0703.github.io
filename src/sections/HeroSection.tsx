import { m } from 'framer-motion';
import { ArrowUpRight, FileDown, Github, Linkedin } from 'lucide-react';
import { Marquee } from '../components/Marquee';
import { PROFILE } from '../data/portfolioData';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection() {
  return (
    <section id="top" className="ns-hero" aria-label="Introduction">
      <div className="ns-wrap ns-hero-body">
        <m.h1
          className="ns-name"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <span className="ns-name-first">{PROFILE.firstName}</span>
          <span className="ns-name-last">
            {PROFILE.lastName}
            <span className="ns-dot">.</span>
          </span>
        </m.h1>

        <m.p
          className="ns-lead"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        >
          {PROFILE.tagline}
        </m.p>

        <m.p
          className="ns-role"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, delay: 0.18, ease: EASE }}
        >
          <span>{PROFILE.roleMeta}</span>
          <span className="ns-star" aria-hidden="true">
            ✦
          </span>
          <span>{PROFILE.roleStack}</span>
          <span className="ns-star" aria-hidden="true">
            ✦
          </span>
          <span>{PROFILE.locationShort}</span>
        </m.p>

        <m.div
          className="ns-cta"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24, ease: EASE }}
        >
          <a href="#projects" className="ns-pill go">
            <span>View projects</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>

          <a href="#contact" className="ns-pill">
            Get in touch
          </a>

          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeDownloadName}
            className="ns-pill"
          >
            <FileDown size={15} aria-hidden="true" />
            <span>Download Resume</span>
          </a>
        </m.div>

        <m.div
          className="ns-hero-socials"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.3, ease: EASE }}
        >
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ns-ulink"
          >
            <Github size={13} aria-hidden="true" />
            <span>GitHub</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>

          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ns-ulink"
          >
            <Linkedin size={13} aria-hidden="true" />
            <span>LinkedIn</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </m.div>
      </div>

      <Marquee />
    </section>
  );
}
