import type { CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter01OnceUponProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function Chapter01OnceUpon({ onSelectMemory }: Chapter01OnceUponProps) {
  const chapter = storyConfig.chapters.ch01;
  const photos = getChapterMemories('early-days');
  const [first, second, third] = photos;

  return (
    <section
      id="chapter-01"
      className="chapter doc-grid"
      data-chapter="chapter-01"
      data-ground="#FFF9F2"
      style={{ '--sec-bg': '#FFF9F2' } as CSSProperties}
      aria-labelledby="ch01-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch01-heading" className="chapter__heading" data-reveal="lines">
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
            species="cosmos"
            size={104}
            interactive
            label="Bloom Chapter 01 cosmos flower"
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

      <div className="ch01-grid">
        <div className="ch01-primary">
          {first && <MemoryFrame memory={first} eager onSelect={onSelectMemory} />}
        </div>

        <div className="ch01-side">
          <div className="ch01-timeline-note" data-reveal="settle">
            <span className="hand-note">{chapter.marginAnnotation}</span>
            <p className="chapter__subcopy">
              Every frame holds its natural proportions so faces, laughter, and the warmth of the room remain untouched.
            </p>
          </div>
          {second && <MemoryFrame memory={second} onSelect={onSelectMemory} />}
          {third && <MemoryFrame memory={third} onSelect={onSelectMemory} />}
        </div>
      </div>
    </section>
  );
}
