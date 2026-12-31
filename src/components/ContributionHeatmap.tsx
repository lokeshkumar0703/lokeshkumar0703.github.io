import { KeyboardEvent, useMemo, useRef, useState } from 'react';
import type { GitHubLiveStats } from '../hooks/useGitHubStats';

const LEVELS = ['#161b26', '#253347', '#3f526d', '#687e9d', '#94a9c6'];
const COLS = 35;
const ROWS = 7;

// 35×7 pixel-art matrix spelling "THANK YOU" in bright glowing squares
const THANK_YOU_PATTERN: readonly string[] = [
  '...................................',
  '.###.#.#..#..#..#.#.#..#.#.###.#.#.',
  '..#..#.#.#.#.##.#.#.#..#.#.#.#.#.#.',
  '..#..###.###.#.##.##....#..#.#.#.#.',
  '..#..#.#.#.#.#..#.#.#...#..#.#.#.#.',
  '..#..#.#.#.#.#..#.#.#...#..###.###.',
  '...................................',
];

const FIRST_LIT_INDEX = 1 * COLS + 1;

interface HeatmapCell {
  idx: number;
  col: number;
  color: string;
  isLit: boolean;
  twinkles: boolean;
  delay?: string;
  tooltip: string;
}

function formatReadableDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

interface ContributionHeatmapProps {
  stats: GitHubLiveStats;
}

export function ContributionHeatmap({ stats }: ContributionHeatmapProps) {
  const [hoveredTip, setHoveredTip] = useState<string | null>(null);
  const [activeCellIdx, setActiveCellIdx] = useState<number>(FIRST_LIT_INDEX);
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const cells = useMemo<HeatmapCell[]>(() => {
    const total = COLS * ROWS;
    const hasLiveDays = stats.isLiveCalendar && stats.recentDays.length === total;

    return Array.from({ length: total }, (_, idx) => {
      const row = Math.floor(idx / COLS);
      const col = idx % COLS;
      const isLit = THANK_YOU_PATTERN[row]?.[col] === '#';

      if (hasLiveDays) {
        const day = stats.recentDays[idx];
        const dateLabel =
          day.count === 0
            ? `No public contributions · ${formatReadableDate(day.date)}`
            : `${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} · ${formatReadableDate(day.date)}`;

        return {
          idx,
          col,
          color: LEVELS[day.level] ?? LEVELS[0],
          isLit,
          twinkles: !isLit && day.count > 0 && idx % 7 === 0,
          delay: isLit ? `${(col * 0.055).toFixed(2)}s` : `${((idx % 7) * 0.42).toFixed(2)}s`,
          tooltip: isLit ? `Thank you for visiting! (${dateLabel})` : dateLabel,
        };
      }

      const hash = ((idx * 37 + 17) ^ (idx * 13 + 5)) % 11;
      const level = hash < 5 ? 0 : hash < 8 ? 1 : 2;
      return {
        idx,
        col,
        color: LEVELS[level],
        isLit,
        twinkles: !isLit && (idx * 19) % 17 === 0,
        delay: isLit ? `${(col * 0.055).toFixed(2)}s` : `${((idx % 7) * 0.42).toFixed(2)}s`,
        tooltip: isLit
          ? 'Thank you for visiting!'
          : 'GitHub activity · lokeshkumar0703',
      };
    });
  }, [stats.isLiveCalendar, stats.recentDays]);

  const rows = useMemo(() => {
    return Array.from({ length: ROWS }, (_, rowIdx) =>
      cells.slice(rowIdx * COLS, (rowIdx + 1) * COLS)
    );
  }, [cells]);

  const moveFocusTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(COLS * ROWS - 1, nextIdx));
    setActiveCellIdx(clamped);
    setHoveredTip(cells[clamped]?.tooltip ?? null);
    cellRefs.current[clamped]?.focus();
  };

  const handleCellKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const row = Math.floor(idx / COLS);
    const col = idx % COLS;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocusTo(row * COLS + Math.min(COLS - 1, col + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocusTo(row * COLS + Math.max(0, col - 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocusTo(Math.min(ROWS - 1, row + 1) * COLS + col);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocusTo(Math.max(0, row - 1) * COLS + col);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocusTo(row * COLS);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocusTo(row * COLS + COLS - 1);
    }
  };

  return (
    <div
      className="ns-cg ns-glass"
      aria-label="GitHub contribution activity visualization spelling Thank You"
      onMouseLeave={() => setHoveredTip(null)}
    >
      <div className="ns-cg-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          {stats.isLiveCalendar && <span className="ns-live-dot" aria-hidden="true" />}
          <span>CONTRIBUTIONS</span>
        </span>
        <span>
          {stats.isLiveCalendar && stats.total26Weeks !== null
            ? `${stats.total26Weeks} IN 35 WEEKS`
            : 'LAST 35 WEEKS'}
        </span>
      </div>

      <div className="ns-hm-scroll">
        <div
          className="ns-hm"
          role="grid"
          aria-label="Contribution grid spelling Thank You (use arrow keys to navigate)"
        >
          {rows.map((rowCells, rowIdx) => (
            <div key={rowIdx} className="ns-hm-row" role="row">
              {rowCells.map((cell) => (
                <div key={cell.idx} role="gridcell" className="ns-hm-slot">
                  <button
                    ref={(el) => {
                      cellRefs.current[cell.idx] = el;
                    }}
                    type="button"
                    tabIndex={cell.idx === activeCellIdx ? 0 : -1}
                    className={`ns-hm-cell ${cell.isLit ? 'you' : ''} ${
                      cell.twinkles ? 'tw' : ''
                    }`}
                    style={{
                      backgroundColor: cell.color,
                      animationDelay: cell.delay,
                    }}
                    aria-label={cell.tooltip}
                    title={cell.tooltip}
                    onMouseEnter={() => setHoveredTip(cell.tooltip)}
                    onFocus={() => {
                      setActiveCellIdx(cell.idx);
                      setHoveredTip(cell.tooltip);
                    }}
                    onClick={() => {
                      setActiveCellIdx(cell.idx);
                      setHoveredTip(cell.tooltip);
                    }}
                    onKeyDown={(e) => handleCellKeyDown(e, cell.idx)}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="ns-cg-foot">
        <span className="ns-cg-tip">
          {hoveredTip ? (
            <strong style={{ color: '#ece8df', fontWeight: 500 }}>{hoveredTip}</strong>
          ) : (
            <>
              Those bright squares say <strong style={{ color: '#ece8df' }}>thank you.</strong>
            </>
          )}
        </span>
        <span>
          {stats.publicRepoCount !== null
            ? `${stats.publicRepoCount} public repos`
            : '1 new collaborator'}
        </span>
      </div>
    </div>
  );
}
