import type React from 'react';
import { isMemoryPlaceholder, type Memory } from '../data/memories';

interface MemoryFrameProps {
  memory: Memory;
  eager?: boolean;
  onSelect?: (memory: Memory, triggerEl: HTMLElement) => void;
  className?: string;
}

export function MemoryFrame({
  memory,
  eager = false,
  onSelect,
  className = '',
}: MemoryFrameProps) {
  const placeholder = isMemoryPlaceholder(memory);
  const frameClass = `memory-frame memory-frame--${memory.frameStyle ?? 'editorial'} ${className}`.trim();
  const ratio = memory.aspectRatio ?? '4 / 5';
  const ar = memory.width > 0 && memory.height > 0 ? +(memory.width / memory.height).toFixed(4) : 0.8;
  const focalX = memory.focalPoint?.x ?? 50;
  const focalY = memory.focalPoint?.y ?? 40;

  return (
    <figure
      className={frameClass}
      style={{ '--frame-ar': ar } as React.CSSProperties}
      data-reveal="settle"
    >
      <button
        type="button"
        className="memory-frame__trigger"
        onClick={(e) => onSelect?.(memory, e.currentTarget)}
        aria-label={
          memory.caption ? `Open ${memory.title}: ${memory.caption}` : `Open ${memory.title}`
        }
      >
        <div
          className="memory-frame__aperture"
          style={{ aspectRatio: ratio }}
          data-reveal="image"
        >
          {memory.frameStyle === 'film' && (
            <>
              <span className="memory-frame__sprockets" aria-hidden="true" />
              <span className="memory-frame__sprockets memory-frame__sprockets--bottom" aria-hidden="true" />
            </>
          )}

          {!placeholder ? (
            <>
              <img
                src={memory.image}
                alt=""
                aria-hidden="true"
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                className="memory-frame__backdrop"
              />
              <img
                src={memory.image}
                alt={memory.alt}
                width={memory.width}
                height={memory.height}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={eager ? 'high' : 'auto'}
                className="memory-frame__img"
                style={{ objectPosition: `${focalX}% ${focalY}%` }}
              />
            </>
          ) : (
            <div className="memory-frame__placeholder">
              <svg
                className="memory-frame__sketch"
                viewBox="0 0 120 96"
                width="104"
                height="84"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="10"
                  y="14"
                  width="100"
                  height="68"
                  rx="4"
                  stroke="#9C445D"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <g transform="translate(60 48)">
                  <path
                    d="M0 -4 C-8 -12 -9 -22 0 -25 C9 -22 8 -12 0 -4 Z"
                    fill="#F7DDE5"
                    stroke="#493A3B"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M0 -4 C-8 -12 -9 -22 0 -25 C9 -22 8 -12 0 -4 Z"
                    transform="rotate(72)"
                    fill="#F2B7C5"
                    stroke="#493A3B"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M0 -4 C-8 -12 -9 -22 0 -25 C9 -22 8 -12 0 -4 Z"
                    transform="rotate(144)"
                    fill="#F7DDE5"
                    stroke="#493A3B"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M0 -4 C-8 -12 -9 -22 0 -25 C9 -22 8 -12 0 -4 Z"
                    transform="rotate(216)"
                    fill="#F2B7C5"
                    stroke="#493A3B"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M0 -4 C-8 -12 -9 -22 0 -25 C9 -22 8 -12 0 -4 Z"
                    transform="rotate(288)"
                    fill="#F7DDE5"
                    stroke="#493A3B"
                    strokeWidth="1.1"
                  />
                  <circle cx="0" cy="0" r="4.2" fill="#F7E9B5" stroke="#493A3B" strokeWidth="1.1" />
                </g>
              </svg>
              <span className="memory-frame__slot-id">{memory.id.toUpperCase()}</span>
              <span className="memory-frame__slot-path">
                Photo slot · {memory.recommendedFile ?? `public/memories/${memory.chapter}/`}
              </span>
            </div>
          )}
        </div>
      </button>

      <figcaption className="memory-frame__caption">
        <div className="memory-frame__meta-row">
          <span className="memory-frame__title">{memory.title}</span>
          {memory.date && <time className="memory-frame__date">{memory.date}</time>}
        </div>
        {memory.caption && <p className="memory-frame__text">{memory.caption}</p>}
        {memory.location && (
          <p className="memory-frame__location">{memory.location}</p>
        )}
      </figcaption>
    </figure>
  );
}
