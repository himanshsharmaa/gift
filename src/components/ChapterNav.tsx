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
}: ChapterNavProps) {
  const activeItem = items.find((i) => i.id === activeId) ?? items[0];

  return (
    <>
      <header className="doc-topbar" aria-label="Documentary controls">
        <div className="doc-topbar__group">
          <a
            href="#chapter-00"
            className="doc-pill"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('chapter-00');
            }}
            aria-label="Return to opening credits"
          >
            <span className="doc-pill__dot" aria-hidden="true" />
            <span>{activeItem ? `${activeItem.numeral} · ${activeItem.label}` : '00 · Cover'}</span>
          </a>
        </div>

        <div className="doc-topbar__group">
          {audioEnabled && onToggleAudio && (
            <button
              type="button"
              className="doc-pill"
              aria-pressed={audioPlaying}
              onClick={onToggleAudio}
            >
              <span>{audioPlaying ? 'Sound on' : 'Play music'}</span>
            </button>
          )}
          <button
            type="button"
            className="doc-pill"
            data-motion-toggle
            aria-pressed={motionState === 'reduce'}
            onClick={onToggleMotion}
          >
            <span>{motionState === 'reduce' ? 'Resume petals' : 'Pause motion'}</span>
          </button>
        </div>
      </header>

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
