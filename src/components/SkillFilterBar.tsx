import { ArrowDown, Sparkles, X } from 'lucide-react';

interface SkillFilterBarProps {
  selectedSkill: string | null;
  experienceMatches: number;
  projectMatches: number;
  onJump: () => void;
  onClear: () => void;
}

export function SkillFilterBar({
  selectedSkill,
  experienceMatches,
  projectMatches,
  onJump,
  onClear,
}: SkillFilterBarProps) {
  if (!selectedSkill) return null;

  const totalMatches = experienceMatches + projectMatches;
  const summaryParts: string[] = [];
  if (experienceMatches > 0) {
    summaryParts.push(`${experienceMatches} experience`);
  }
  if (projectMatches > 0) {
    summaryParts.push(`${projectMatches} ${projectMatches === 1 ? 'project' : 'projects'}`);
  }

  return (
    <div className="ns-filter-bar" role="status" aria-live="polite">
      <div className="ns-filter-bar-info">
        <Sparkles size={14} color="#ff5a2e" aria-hidden="true" />
        <span>
          Skill: <strong>{selectedSkill}</strong>
        </span>
        <span className="ns-filter-bar-sep" aria-hidden="true">
          ·
        </span>
        <span className="ns-filter-bar-count">
          {totalMatches > 0 ? summaryParts.join(', ') : 'Core toolkit skill'}
        </span>
      </div>

      <div className="ns-filter-bar-actions">
        {totalMatches > 0 && (
          <button type="button" className="ns-filter-jump" onClick={onJump}>
            <span>Jump to matches</span>
            <ArrowDown size={13} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="ns-filter-clear"
          onClick={onClear}
          aria-label={`Clear ${selectedSkill} filter`}
        >
          <X size={13} aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
