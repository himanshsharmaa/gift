import type { CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter04DaysWeKeepProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function Chapter04DaysWeKeep({ onSelectMemory }: Chapter04DaysWeKeepProps) {
  const chapter = storyConfig.chapters.ch04;
  const photos = getChapterMemories('favourite-moments');
  const [panorama, diptychLeft, diptychRight, strip1, strip2, strip3, stillFrame] = photos;

  return (
    <section
      id="chapter-04"
      className="chapter doc-grid"
      data-chapter="chapter-04"
      data-ground="#FFFDF9"
      style={{ '--sec-bg': '#FFFDF9' } as CSSProperties}
      aria-labelledby="ch04-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch04-heading" className="chapter__heading" data-reveal="lines">
            {chapter.heading}
          </h2>
          <p className="chapter__lead" data-reveal="settle">
            {chapter.lead}
          </p>
          <p className="chapter__subcopy" data-reveal="settle">
            {chapter.subcopy}
          </p>
        </div>

        <div className="chapter__blossom-slot" data-bloom-scroll>
          <BotanicalFlower
            species="forget-me-not"
            size={104}
            interactive
            label="Bloom Chapter 04 forget-me-not"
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

      {panorama && (
        <div className="ch04-panorama">
          <MemoryFrame memory={panorama} onSelect={onSelectMemory} />
        </div>
      )}

      {(diptychLeft || diptychRight) && (
        <div className="ch04-diptych">
          <div>
            {diptychLeft && <MemoryFrame memory={diptychLeft} onSelect={onSelectMemory} />}
          </div>
          <div className="ch04-diptych__right">
            {diptychRight && <MemoryFrame memory={diptychRight} onSelect={onSelectMemory} />}
          </div>
        </div>
      )}

      <div className="ch04-strip-outer" data-pin="horizontal">
        <div className="ch04-strip-section">
          <div className="ch04-strip-header">
            <h3 className="display-title" style={{ fontSize: 'var(--step-h3)' }}>
              Contact Sheet · Reel 04
            </h3>
            <span className="hand-note">Three prints side by side</span>
          </div>
          <div className="ch04-strip-track" data-pin-track>
            {[strip1, strip2, strip3].filter(Boolean).map((m) => (
              <div key={m.id} data-pin-panel>
                <MemoryFrame memory={m} onSelect={onSelectMemory} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {stillFrame && (
        <div className="ch04-still-finale">
          <MemoryFrame memory={stillFrame} onSelect={onSelectMemory} />
          <div className="ch01-timeline-note" data-reveal="settle">
            <span className="hand-note">A pause to keep the frame still</span>
            <p className="chapter__subcopy">
              Not every photograph needs to move. Some frames exist simply so you can linger on them for a second longer.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
