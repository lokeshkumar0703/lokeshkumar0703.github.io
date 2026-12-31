import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Copy, FileDown, Search } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/portfolioData';
import { copyToClipboard } from '../utils/copyToClipboard';
import { useToast } from './ToastProvider';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { notify } = useToast();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const actions = useMemo<PaletteAction[]>(() => {
    const sectionActions: PaletteAction[] = NAV_ITEMS.map((item) => ({
      id: `section-${item.id}`,
      label: item.label.charAt(0) + item.label.slice(1).toLowerCase(),
      hint: item.href,
      run: () => {
        onClose();
        const target = document.getElementById(item.id);
        target?.scrollIntoView({ behavior: 'smooth' });
      },
    }));

    return [
      ...sectionActions,
      {
        id: 'action-resume',
        label: 'Download Resume (PDF)',
        hint: 'PDF',
        run: () => {
          onClose();
          const a = document.createElement('a');
          a.href = PROFILE.resumeUrl;
          a.download = PROFILE.resumeDownloadName;
          a.click();
        },
      },
      {
        id: 'action-copy-email',
        label: copied ? 'Copied email to clipboard' : 'Copy Email Address',
        hint: PROFILE.email,
        run: async () => {
          const ok = await copyToClipboard(PROFILE.email);
          if (ok) {
            setCopied(true);
            notify(`Copied ${PROFILE.email} to clipboard`, 'success');
            window.setTimeout(() => {
              setCopied(false);
              onClose();
            }, 650);
          }
        },
      },
      {
        id: 'action-github',
        label: 'Open GitHub Profile',
        hint: 'External',
        run: () => {
          onClose();
          window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-linkedin',
        label: 'Open LinkedIn Profile',
        hint: 'External',
        run: () => {
          onClose();
          window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer');
        },
      },
    ];
  }, [copied, notify, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  return (
    <dialog
      ref={dialogRef}
      className="ns-pal"
      aria-label="Quick navigation"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="ns-pal-head">
        <Search size={16} color="#9a9da3" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to section or action…"
          aria-label="Filter navigation targets"
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSelectedIndex((i) => Math.max(0, i - 1));
            } else if (e.key === 'Enter' && filtered[selectedIndex]) {
              e.preventDefault();
              filtered[selectedIndex].run();
            }
          }}
        />
        <span className="ns-lab">ESC</span>
      </div>

      <div className="ns-pal-list" role="listbox">
        {filtered.length === 0 ? (
          <div className="ns-pal-empty">
            No matching sections or commands.
          </div>
        ) : (
          filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={idx === selectedIndex}
              className={`ns-pal-item ${idx === selectedIndex ? 'selected' : ''}`}
              onMouseEnter={() => setSelectedIndex(idx)}
              onClick={item.run}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {item.id === 'action-resume' && <FileDown size={14} color="#ff5a2e" />}
                {item.id === 'action-copy-email' && <Copy size={14} color="#ff5a2e" />}
                {item.label}
              </span>
              <span className="ns-pal-hint">
                {item.hint}
                <ArrowUpRight size={12} />
              </span>
            </button>
          ))
        )}
      </div>
    </dialog>
  );
}
