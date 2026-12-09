import { useState, type CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter05BirthdayProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function Chapter05Birthday({ onSelectMemory }: Chapter05BirthdayProps) {
  const chapter = storyConfig.chapters.ch05;
  const [portrait, keepsake, ...extraPhotos] = getChapterMemories('birthday');
  const [wishMade, setWishMade] = useState(false);

  const handleWish = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setWishMade(true);
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'wish'
    );
  };

  return (
    <section
      id="chapter-05"
      className="chapter doc-grid"
      data-chapter="chapter-05"
      data-ground="#FCF5DC"
      style={{ '--sec-bg': '#FCF5DC' } as CSSProperties}
      aria-labelledby="ch05-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch05-heading" className="chapter__heading" data-reveal="lines">
            {chapter.heading}
          </h2>
          <p className="chapter__lead" data-reveal="settle">
            {chapter.lead}
          </p>
        </div>

        <div className="chapter__blossom-slot" data-bloom-scroll>
          <BotanicalFlower
            species="wild-rose"
            size={112}
            interactive
            bloomed={wishMade}
            label="Bloom Chapter 05 birthday flower"
            onBloomClick={(rect) =>
              emitGardenBurst(
                (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                'wish'
              )
            }
          />
        </div>
      </header>

      <div className="ch05-stage">
        <div className="ch05-portrait">
          {portrait && <MemoryFrame memory={portrait} onSelect={onSelectMemory} />}
        </div>

        <div className="ch05-cake-altar" data-reveal="settle">
          <svg
            className="ch05-cake-svg"
            viewBox="0 0 260 210"
            fill="none"
            aria-label="Illustrated pastel birthday cake with candle"
          >
            {/* Plate */}
            <ellipse cx="130" cy="186" rx="98" ry="13" fill="#FFFDF9" stroke="#493A3B" strokeWidth="1.5" />
            {/* Lower tier */}
            <rect x="52" y="132" width="156" height="50" rx="14" fill="#F7DDE5" stroke="#493A3B" strokeWidth="1.5" />
            <path
              d="M52 146 Q72 158 92 146 Q112 134 130 146 Q148 158 168 146 Q188 134 208 146"
              stroke="#FFFDF9"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Upper tier */}
            <rect x="78" y="88" width="104" height="46" rx="12" fill="#FFF9F2" stroke="#493A3B" strokeWidth="1.5" />
            <path
              d="M78 102 Q96 113 114 102 Q130 92 146 102 Q164 113 182 102"
              fill="none"
              stroke="#F2B7C5"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Small botanical petals on cake */}
            <circle cx="96" cy="158" r="4" fill="#F7E9B5" stroke="#493A3B" strokeWidth="1" />
            <circle cx="130" cy="162" r="4.5" fill="#C8D8C0" stroke="#3F5239" strokeWidth="1" />
            <circle cx="164" cy="158" r="4" fill="#F7E9B5" stroke="#493A3B" strokeWidth="1" />

            {/* Candle */}
            <rect x="124" y="48" width="12" height="40" rx="4" fill="#F5D0BB" stroke="#493A3B" strokeWidth="1.4" />
            <line x1="130" y1="48" x2="130" y2="41" stroke="#493A3B" strokeWidth="1.4" strokeLinecap="round" />

            {/* Soft candle aura & flame */}
            <g className={`ch05-candle-glow ${wishMade ? 'is-lit' : ''}`}>
              <circle
                cx="130"
                cy="30"
                r={wishMade ? 24 : 14}
                fill="#F7E9B5"
                fillOpacity={wishMade ? 0.65 : 0.32}
              />
              <path
                d="M130 14 C137 24 138 35 130 39 C122 35 123 24 130 14 Z"
                fill={wishMade ? '#F7E9B5' : '#FCE5B4'}
                stroke="#9C445D"
                strokeWidth="1.2"
              />
              <path
                d="M130 22 C133 27 133 34 130 36 C127 34 127 27 130 22 Z"
                fill="#FFFDF9"
              />
            </g>
          </svg>

          <div>
            <button
              type="button"
              className="btn-story"
              data-magnetic
              aria-expanded={wishMade}
              onClick={handleWish}
            >
              <span data-magnetic-label>
                {wishMade ? 'Wish lit in the garden ✨' : chapter.wishButtonLabel}
              </span>
            </button>
          </div>

          {wishMade && (
            <div className="ch05-wish-reveal" role="region" aria-label={chapter.wishRevealedTitle}>
              <h3 className="display-title" style={{ fontSize: 'var(--step-h3)' }}>
                {chapter.wishRevealedTitle}
              </h3>
              <p className="memory-frame__text">{chapter.wishRevealedBody}</p>
            </div>
          )}
        </div>
      </div>

      {keepsake && (
        <div className="ch05-keepsake-row">
          <div className="ch05-keepsake-text" data-reveal="settle">
            <span className="hand-note">Happy Birthday, {storyConfig.recipientName}</span>
            <p className="chapter__subcopy">
              A celebration of everything you are, tucked beside flowers that stay in bloom whenever you return here.
            </p>
          </div>
          <div className="ch05-keepsake-photo">
            <MemoryFrame memory={keepsake} onSelect={onSelectMemory} />
          </div>
        </div>
      )}
      {extraPhotos.length > 0 && (
        <div className="ch05-extra-row">
          {extraPhotos.map((m) => (
            <MemoryFrame key={m.id} memory={m} onSelect={onSelectMemory} />
          ))}
        </div>
      )}
    </section>
  );
}
