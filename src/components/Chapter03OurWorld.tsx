import type { CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter03OurWorldProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function Chapter03OurWorld({ onSelectMemory }: Chapter03OurWorldProps) {
  const chapter = storyConfig.chapters.ch03;
  const photos = getChapterMemories('college');

  return (
    <section
      id="chapter-03"
      className="chapter doc-grid"
      data-chapter="chapter-03"
      data-ground="#EFF4EC"
      style={{ '--sec-bg': '#EFF4EC' } as CSSProperties}
      aria-labelledby="ch03-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch03-heading" className="chapter__heading" data-reveal="lines">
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
            size={108}
            interactive
            label="Bloom Chapter 03 chamomile daisy"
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

      <div className="ch03-world">
        <div className="ch03-path-wrap">
          <svg
            className="ch03-svg-connector"
            viewBox="0 0 1200 60"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 24 38 C 220 8, 390 54, 600 30 C 810 6, 980 50, 1176 24"
              stroke="#3F5239"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="6 7"
            />
            <path
              data-path-draw
              d="M 24 38 C 220 8, 390 54, 600 30 C 810 6, 980 50, 1176 24"
              stroke="#3F5239"
              strokeOpacity="0.62"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="195" cy="25" r="5" fill="#C8D8C0" stroke="#3F5239" strokeWidth="1.5" />
            <circle cx="600" cy="30" r="5" fill="#F7DDE5" stroke="#493A3B" strokeWidth="1.5" />
            <circle cx="1005" cy="35" r="5" fill="#C8D8C0" stroke="#3F5239" strokeWidth="1.5" />
          </svg>

          <div className="ch03-stops-grid">
            {chapter.stops.map((stop, idx) => {
              const photo = photos[idx];
              return (
                <article key={stop.id} className="ch03-stop-card" data-reveal="settle">
                  <div className="ch03-stop-badge">
                    <span aria-hidden="true">✿</span>
                    <span>{stop.label}</span>
                    {stop.dateHint && <span>· {stop.dateHint}</span>}
                  </div>
                  <h3 className="ch03-stop-title">{stop.placeName}</h3>
                  <p className="chapter__subcopy">{stop.memoryPrompt}</p>
                  {photo && <MemoryFrame memory={photo} onSelect={onSelectMemory} />}
                </article>
              );
            })}
          </div>

          {photos.length > chapter.stops.length && (
            <div className="ch03-extra-grid">
              {photos.slice(chapter.stops.length).map((photo) => (
                <MemoryFrame key={photo.id} memory={photo} onSelect={onSelectMemory} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
