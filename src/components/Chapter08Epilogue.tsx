import { useState, type CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter08EpilogueProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
  onReplay: () => void;
}

export function Chapter08Epilogue({
  onSelectMemory,
  onReplay,
}: Chapter08EpilogueProps) {
  const chapter = storyConfig.chapters.ch08;
  const [finalPhoto] = getChapterMemories('epilogue');
  const [bloomed, setBloomed] = useState(false);

  const handleReplay = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setBloomed(true);
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'epilogue'
    );
    onReplay();
  };

  return (
    <footer
      id="chapter-08"
      className="chapter doc-grid"
      data-chapter="chapter-08"
      data-ground="#FFF9F2"
      style={{ '--sec-bg': '#FFF9F2' } as CSSProperties}
      aria-labelledby="ch08-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch08-heading" className="chapter__heading" data-reveal="lines">
            {chapter.heading}
          </h2>
        </div>
      </header>

      <div className="ch08-epilogue">
        <div className="ch08-finale-photo">
          {finalPhoto && <MemoryFrame memory={finalPhoto} onSelect={onSelectMemory} />}
        </div>

        <div className="ch08-closing-card" data-reveal="settle">
          <div data-bloom-scroll>
            <BotanicalFlower
              species="garden-lotus"
              size={156}
              interactive
              bloomed={bloomed}
              label="Bloom closing epilogue flower"
              onBloomClick={(rect) => {
                setBloomed((v) => !v);
                emitGardenBurst(
                  (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                  (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                  'epilogue'
                );
              }}
            />
          </div>

          <blockquote className="ch08-quote">“{chapter.quote}”</blockquote>

          <p className="chapter__subcopy">{chapter.closingDeduction}</p>

          <button
            type="button"
            className="btn-story"
            data-magnetic
            onClick={handleReplay}
          >
            <span data-magnetic-label>{chapter.replayLabel}</span>
            <span aria-hidden="true">↺</span>
          </button>
        </div>
      </div>

      <div className="ch08-footer-colophon">
        <span>
          {storyConfig.filmTitle} · For {storyConfig.recipientName}, made by {storyConfig.creatorName}
        </span>
        <a
          href={storyConfig.audio.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="music-attribution"
        >
          “{storyConfig.audio.title}” by {storyConfig.audio.artist} · {storyConfig.audio.license}
        </a>
        <a
          href={storyConfig.audio.youtubeUrl}
          target="_blank"
          rel="noreferrer"
          className="music-attribution"
        >
          Listen on YouTube
        </a>
        <span className="hand-note">A Garden of Little Memories</span>
      </div>
    </footer>
  );
}
