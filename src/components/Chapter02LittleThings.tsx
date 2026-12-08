import { useState, type CSSProperties } from 'react';
import { storyConfig } from '../data/storyConfig';
import { getChapterMemories, type Memory } from '../data/memories';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';
import { MemoryFrame } from './MemoryFrame';

interface Chapter02LittleThingsProps {
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function Chapter02LittleThings({ onSelectMemory }: Chapter02LittleThingsProps) {
  const chapter = storyConfig.chapters.ch02;
  const photos = getChapterMemories('little-things');
  const [openPromptId, setOpenPromptId] = useState<string | null>(
    storyConfig.littleMemoryPrompts[0]?.id ?? null
  );
  const [heartCount, setHeartCount] = useState(0);

  const handleHeartPop = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHeartCount((c) => c + 1);
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'hearts'
    );
  };

  return (
    <section
      id="chapter-02"
      className="chapter doc-grid"
      data-chapter="chapter-02"
      data-ground="#FFF5F7"
      style={{ '--sec-bg': '#FFF5F7' } as CSSProperties}
      aria-labelledby="ch02-heading"
    >
      <header className="chapter__header">
        <div className="chapter__title-block">
          <div className="chapter__index-wrap">
            <span className="chapter__numeral">CHAPTER {chapter.numeral}</span>
            <span className="chapter__name">{chapter.title}</span>
          </div>
          <h2 id="ch02-heading" className="chapter__heading" data-reveal="lines">
            {chapter.heading}
          </h2>
          <p className="chapter__lead" data-reveal="settle">
            {chapter.lead}
          </p>
        </div>

        <div className="chapter__blossom-slot" data-bloom-scroll>
          <BotanicalFlower
            species="wild-rose"
            size={104}
            interactive
            label="Bloom Chapter 02 rose"
            onBloomClick={(rect) =>
              emitGardenBurst(
                (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                'hearts'
              )
            }
          />
        </div>
      </header>

      <div className="ch02-layout">
        <aside className="ch02-interactive-panel" data-reveal="settle">
          <div className="ch02-prompt-header">
            <h3 className="display-title" style={{ fontSize: 'var(--step-h3)' }}>
              {chapter.interactivePrompt}
            </h3>
            <button
              type="button"
              className={`ch02-heart-btn ${heartCount > 0 ? 'is-popped' : ''}`}
              onClick={handleHeartPop}
              aria-label="Send a tiny heart pop"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#F2B7C5" stroke="#9C445D" strokeWidth="1.6" aria-hidden="true">
                <path d="M12 20.4C12 20.4 4 14.8 4 8.9C4 6.1 6.2 4 8.8 4C10.5 4 11.4 4.9 12 5.9C12.6 4.9 13.5 4 15.2 4C17.8 4 20 6.1 20 8.9C20 14.8 12 20.4 12 20.4Z" />
              </svg>
              <span>{heartCount > 0 ? `${heartCount}` : 'Heart'}</span>
            </button>
          </div>

          <p className="hand-note">{chapter.marginAnnotation}</p>

          <ul className="ch02-petal-list">
            {storyConfig.littleMemoryPrompts.map((item) => {
              const isOpen = openPromptId === item.id;
              const linkedPhoto = photos.find((p) => p.id === item.memoryId);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="ch02-petal-trigger"
                    aria-expanded={isOpen}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setOpenPromptId(isOpen ? null : item.id);
                      if (!isOpen) {
                        emitGardenBurst(
                          (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                          (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                          'hearts'
                        );
                      }
                    }}
                  >
                    <span>
                      <strong>{item.petalLabel}</strong> · {item.title}
                    </span>
                    <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>

                  {isOpen && (
                    <div className="ch02-petal-detail">
                      {item.date && <span className="memory-frame__date">{item.date}</span>}
                      <p className="memory-frame__text">{item.note}</p>
                      {linkedPhoto && (
                        <div>
                          <button
                            type="button"
                            className="btn-story btn-story--tonal"
                            style={{ minHeight: '2.4rem', padding: '0.45rem 1rem', fontSize: 'var(--step-meta)' }}
                            onClick={(e) => onSelectMemory(linkedPhoto, e.currentTarget)}
                          >
                            View {linkedPhoto.title} →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="ch02-scrapbook-grid">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className={index % 2 === 1 ? 'ch02-scrapbook-card--offset' : undefined}
            >
              <MemoryFrame memory={photo} onSelect={onSelectMemory} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
