import type { ProjectItem } from '../types/portfolio';

interface ProjectBannerArtProps {
  motif: ProjectItem['motif'];
  accentTint: string;
}

export function ProjectBannerArt({ motif, accentTint }: ProjectBannerArtProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle at 22% 28%, ${accentTint}, transparent 62%)`,
      }}
    >
      <svg
        viewBox="0 0 400 200"
        fill="none"
        style={{
          width: '100%',
          height: '100%',
          opacity: 0.24,
        }}
      >
        {motif === 'honey' && (
          <g stroke="#ece8df" strokeWidth="1.2">
            <polygon points="75,55 100,40 125,55 125,85 100,100 75,85" />
            <polygon points="125,85 150,70 175,85 175,115 150,130 125,115" />
            <polygon points="75,115 100,100 125,115 125,145 100,160 75,145" />
            <polygon
              points="125,25 150,10 175,25 175,55 150,70 125,55"
              stroke="#ff5a2e"
            />
          </g>
        )}

        {motif === 'camera' && (
          <g stroke="#ece8df" strokeWidth="1.2">
            <rect x="64" y="54" width="136" height="92" rx="12" />
            <circle cx="132" cy="100" r="30" stroke="#ff5a2e" />
            <circle cx="132" cy="100" r="14" />
            <line x1="92" y1="54" x2="106" y2="38" />
            <line x1="106" y1="38" x2="158" y2="38" />
            <line x1="158" y1="38" x2="172" y2="54" />
          </g>
        )}

        {motif === 'vision' && (
          <g stroke="#ece8df" strokeWidth="1.2">
            <rect x="64" y="42" width="152" height="114" rx="6" strokeDasharray="6 4" />
            <circle cx="140" cy="99" r="28" stroke="#ff5a2e" />
            <circle cx="140" cy="99" r="9" />
            <line x1="140" y1="55" x2="140" y2="143" strokeOpacity="0.5" />
            <line x1="96" y1="99" x2="184" y2="99" strokeOpacity="0.5" />
          </g>
        )}

        {motif === 'motion' && (
          <g stroke="#ece8df" strokeWidth="1.2">
            <ellipse cx="140" cy="100" rx="68" ry="26" transform="rotate(-18 140 100)" stroke="#ff5a2e" />
            <ellipse cx="140" cy="100" rx="52" ry="20" transform="rotate(14 140 100)" />
            <circle cx="140" cy="100" r="8" />
          </g>
        )}
      </svg>
    </div>
  );
}
