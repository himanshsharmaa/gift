import { useEffect, useState } from 'react';
import type { MotionState } from '../lib/motion';

export interface ChapterNavItem {
  id: string;
  numeral: string;
  label: string;
}

interface ChapterNavProps {
  items: ChapterNavItem[];
  activeId: string;
  motionState: MotionState;
  onToggleMotion: () => void;
  onNavigate: (id: string) => void;
  audioEnabled?: boolean;
  audioPlaying?: boolean;
  onToggleAudio?: () => void;
  onReturnToFilm?: () => void;
}

export function ChapterNav({
  items,
  activeId,
  motionState,
  onToggleMotion,
  onNavigate,
  audioEnabled = false,
  audioPlaying = false,
  onToggleAudio,
  onReturnToFilm,
}: ChapterNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeItem = items.find((i) => i.id === activeId) ?? items[0];

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <>
      <header className="doc-topbar" aria-label="Documentary controls">
        <div className="doc-topbar__group">
          <button
            type="button"
            className="doc-pill"
            data-js-only
            aria-expanded={drawerOpen}
            aria-controls="chapter-index-drawer"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <span className="doc-pill__dot" aria-hidden="true" />
            <span>{activeItem ? `${activeItem.numeral} · ${activeItem.label}` : '00 · Cover'}</span>
            <span aria-hidden="true">{drawerOpen ? '▴' : '▾'}</span>
          </button>
          <a href="#chapter-01" className="doc-pill" data-nojs-only>
            <span className="doc-pill__dot" aria-hidden="true" />
            <span>Jump to Chapter 01</span>
          </a>
          {onReturnToFilm && (
            <button
              type="button"
              className="doc-pill"
              data-js-only
              onClick={onReturnToFilm}
            >
              <span>← Film screening</span>
            </button>
          )}
        </div>

        <div className="doc-topbar__group">
          {audioEnabled && onToggleAudio && (
            <button
              type="button"
              className="doc-pill"
              data-js-only
              aria-pressed={audioPlaying}
              onClick={onToggleAudio}
            >
              <span>{audioPlaying ? 'Sound on' : 'Play music'}</span>
            </button>
          )}
          <button
            type="button"
            className="doc-pill"
            data-js-only
            data-motion-toggle
            aria-pressed={motionState === 'reduce'}
            onClick={onToggleMotion}
          >
            <span>{motionState === 'reduce' ? 'Resume petals' : 'Pause motion'}</span>
          </button>
        </div>
      </header>

      {drawerOpen && (
        <nav
          id="chapter-index-drawer"
          className="chapter-drawer"
          aria-label="Jump to documentary chapter"
        >
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`chapter-drawer__link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setDrawerOpen(false);
                  onNavigate(item.id);
                }}
              >
                <span>
                  {item.numeral} · {item.label}
                </span>
                <span aria-hidden="true">{isActive ? '●' : '○'}</span>
              </a>
            );
          })}
        </nav>
      )}

      <nav className="chapter-rail" aria-label="Documentary chapters">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`chapter-rail__link ${isActive ? 'is-active' : ''}`}
              aria-current={isActive ? 'location' : undefined}
              aria-label={`Chapter ${item.numeral}: ${item.label}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
            >
              <span className="chapter-rail__label">
                {item.numeral} · {item.label}
              </span>
              <span className="chapter-rail__petals" aria-hidden="true" />
            </a>
          );
        })}
      </nav>
    </>
  );
}
