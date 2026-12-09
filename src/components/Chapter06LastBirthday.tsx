import type { CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter06LastBirthdayProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function Chapter06LastBirthday({ onSelectMemory }: Chapter06LastBirthdayProps) {
  const chapter = storyConfig.chapters.ch06;
  const [wideFrame, ...asideFrames] = getChapterMemories('final-chapter');

  return (
    <section
      id="chapter-06"
      className="chapter chapter--quiet doc-grid"
      data-chapter="chapter-06"
      data-ground="#FDF2EB"
      style={{ '--sec-bg': '#FDF2EB' } as CSSProperties}
      aria-labelledby="ch06-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch06-heading" className="chapter__heading" data-reveal="lines">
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
            species="chamomile"
            size={104}
            interactive
            label="Bloom Chapter 06 flower"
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

      <div className="ch06-milestone-strip" data-reveal="settle" aria-label="Chapter timeline">
        <div className="ch06-step">
          <span className="ch06-step__tag">PART 01</span>
          <span className="ch06-step__name">Early Campus Days</span>
        </div>
        <div className="ch06-step">
          <span className="ch06-step__tag">PART 02</span>
          <span className="ch06-step__name">Shared Little Moments</span>
        </div>
        <div className="ch06-step ch06-step--current">
          <span className="ch06-step__tag">{chapter.milestoneLabel}</span>
          <span className="ch06-step__name">Celebrating You Here</span>
        </div>
        <div className="ch06-step">
          <span className="ch06-step__tag">CONTINUING</span>
          <span className="ch06-step__name">Everything Still Ahead</span>
        </div>
      </div>

      <div className="ch06-frames">
        <div>
          {wideFrame && <MemoryFrame memory={wideFrame} onSelect={onSelectMemory} />}
        </div>

        <div className="ch06-aside">
          {asideFrames.map((frame) => (
            <MemoryFrame key={frame.id} memory={frame} onSelect={onSelectMemory} />
          ))}
          <div className="ch06-hand-card" data-reveal="settle">
            <span className="hand-note">{chapter.handwrittenNote}</span>
            <p className="chapter__subcopy">
              Even as these familiar semesters wrap up, nothing worth keeping gets left behind.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
