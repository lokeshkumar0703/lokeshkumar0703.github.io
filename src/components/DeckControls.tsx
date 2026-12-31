import { ArrowLeft, ArrowRight } from 'lucide-react';

interface DeckControlsProps {
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  label: string;
}

export function DeckControls({
  onPrev,
  onNext,
  canPrev,
  canNext,
  label,
}: DeckControlsProps) {
  return (
    <div className="ns-arrows" role="group" aria-label={`${label} scroll controls`}>
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label={`Scroll ${label} left`}
      >
        <ArrowLeft size={16} />
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        aria-label={`Scroll ${label} right`}
      >
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
