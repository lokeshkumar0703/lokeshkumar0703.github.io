interface SectionHeaderProps {
  number: string;
  label: string;
  headingId: string;
}

export function SectionHeader({ number, label, headingId }: SectionHeaderProps) {
  return (
    <div className="ns-sh">
      <span className="ns-sh-num" aria-hidden="true">
        ({number})
      </span>
      <h2 id={headingId} className="ns-lab" style={{ margin: 0 }}>
        {label}
      </h2>
    </div>
  );
}
