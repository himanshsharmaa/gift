import { useState, type CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';

export function Chapter07Letter() {
  const chapter = storyConfig.chapters.ch07;
  const [letterOpen, setLetterOpen] = useState(false);

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const next = !letterOpen;
    setLetterOpen(next);
    if (next) {
      emitGardenBurst(
        (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
        (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
        'petals'
      );
    }
  };

  return (
    <section
      id="chapter-07"
      className="chapter doc-grid"
      data-chapter="chapter-07"
      data-ground="#FFFDF9"
      style={{ '--sec-bg': '#FFFDF9' } as CSSProperties}
      aria-labelledby="ch07-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch07-heading" className="chapter__heading" data-reveal="lines">
            {chapter.heading}
          </h2>
        </div>

        <div className="chapter__blossom-slot" data-bloom-scroll>
          <BotanicalFlower
            species="forget-me-not"
            size={96}
            interactive
            bloomed={letterOpen}
            label="Bloom letter seal flower"
            onBloomClick={(rect) =>
              emitGardenBurst(
                (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                'petals'
              )
            }
          />
        </div>
      </header>

      <div className="ch07-envelope-stage">
        <div className="ch07-envelope-card" data-reveal="settle">
          <div className="ch07-envelope-flap">
            <div className="ch07-seal">
              <BotanicalFlower species="forget-me-not" size={52} bloomed={letterOpen} />
              <div>
                <p className="memory-frame__title">
                  For {storyConfig.recipientName}
                </p>
                <p className="memory-frame__date">
                  From {storyConfig.creatorName}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn-story"
              data-magnetic
              data-js-only
              aria-expanded={letterOpen}
              aria-controls="personal-letter-sheet"
              onClick={handleToggle}
            >
              <span data-magnetic-label>
                {letterOpen ? chapter.closeButtonLabel : chapter.openButtonLabel}
              </span>
            </button>
          </div>

          <article
            id="personal-letter-sheet"
            className={`ch07-letter-sheet ${letterOpen ? '' : 'is-folded'}`}
          >
            <p className="ch07-letter-salutation">{chapter.salutation}</p>

            {chapter.paragraphs.map((p, idx) => (
              <p key={idx} className="ch07-letter-body">
                {p}
              </p>
            ))}

            <div className="ch07-letter-footer">
              <div>
                <p className="ch07-letter-body">{chapter.closing}</p>
                <p className="hand-note" style={{ marginTop: '0.35rem' }}>
                  {chapter.signature}
                </p>
              </div>
              <BotanicalFlower species="cosmos" size={64} bloomed />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
