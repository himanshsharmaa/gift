import { useEffect, useRef, type CSSProperties } from 'react';
import { isMemoryPlaceholder, type Memory } from '../data/memories';
import { pauseSmoothScroll, resumeSmoothScroll } from '../lib/motion';

interface MemoryLightboxProps {
  memory: Memory | null;
  allMemories: Memory[];
  onClose: () => void;
  onChange: (memory: Memory) => void;
}

export function MemoryLightbox({
  memory,
  allMemories,
  onClose,
  onChange,
}: MemoryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (memory) {
      if (!dlg.open) dlg.showModal();
      pauseSmoothScroll();
    } else if (dlg.open) {
      dlg.close();
      resumeSmoothScroll();
    }
    return () => {
      resumeSmoothScroll();
    };
  }, [memory]);

  useEffect(() => {
    if (!memory) return;
    const idx = allMemories.findIndex((m) => m.id === memory.id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && idx >= 0) {
        onChange(allMemories[(idx + 1) % allMemories.length]);
      } else if (e.key === 'ArrowLeft' && idx >= 0) {
        onChange(allMemories[(idx - 1 + allMemories.length) % allMemories.length]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [memory, allMemories, onClose, onChange]);

  const idx = memory ? allMemories.findIndex((m) => m.id === memory.id) : -1;
  const goPrev = () => {
    if (idx < 0) return;
    onChange(allMemories[(idx - 1 + allMemories.length) % allMemories.length]);
  };
  const goNext = () => {
    if (idx < 0) return;
    onChange(allMemories[(idx + 1) % allMemories.length]);
  };

  return (
    <dialog
      ref={dialogRef}
      className="memory-lightbox"
      aria-labelledby="lightbox-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (dx > 52) goPrev();
        else if (dx < -52) goNext();
        touchStartX.current = null;
      }}
    >
      {memory && (
        <div className="memory-lightbox__panel">
          <div className="memory-lightbox__bar">
            <span className="memory-frame__slot-id">
              {idx + 1} / {allMemories.length} · {memory.title}
            </span>
            <button
              type="button"
              className="doc-pill"
              onClick={onClose}
              aria-label="Close memory lightbox"
            >
              Close ×
            </button>
          </div>

          <div className="memory-lightbox__body">
            <div
              className="memory-lightbox__media"
              style={{
                aspectRatio: memory.aspectRatio ?? '4 / 5',
                '--frame-ar':
                  memory.width > 0 && memory.height > 0
                    ? +(memory.width / memory.height).toFixed(4)
                    : 0.8,
              } as CSSProperties}
            >
              {!isMemoryPlaceholder(memory) ? (
                <>
                  <img
                    src={memory.image}
                    alt=""
                    aria-hidden="true"
                    className="memory-frame__backdrop"
                  />
                  <img
                    src={memory.image}
                    alt={memory.alt}
                    width={memory.width}
                    height={memory.height}
                    className="memory-frame__img"
                    style={{
                      objectPosition: `${memory.focalPoint?.x ?? 50}% ${memory.focalPoint?.y ?? 40}%`,
                    }}
                  />
                </>
              ) : (
                <div className="memory-frame__placeholder">
                  <span className="memory-frame__slot-id">{memory.id.toUpperCase()}</span>
                  <span className="memory-frame__slot-path">
                    Place photograph at {memory.recommendedFile}
                  </span>
                </div>
              )}
            </div>

            <div className="memory-lightbox__details">
              <h3 id="lightbox-title" className="display-title" style={{ fontSize: 'var(--step-h3)' }}>
                {memory.title}
              </h3>
              {memory.date && <p className="memory-frame__date">{memory.date}</p>}
              {memory.location && (
                <p className="memory-frame__location">{memory.location}</p>
              )}
              {memory.caption && <p className="memory-frame__text">{memory.caption}</p>}
              {memory.note && (
                <blockquote className="hand-note memory-lightbox__note">
                  {memory.note}
                </blockquote>
              )}

              <div className="memory-lightbox__nav">
                <button type="button" className="btn-story btn-story--tonal" onClick={goPrev}>
                  ← Previous
                </button>
                <button type="button" className="btn-story btn-story--tonal" onClick={goNext}>
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
