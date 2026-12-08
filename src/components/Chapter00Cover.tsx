import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { storyConfig } from '../data/storyConfig';
import { emitGardenBurst } from '../lib/motion';
import { BotanicalFlower } from './BotanicalFlower';

interface Chapter00CoverProps {
  onBeginStory: () => void;
}

export function Chapter00Cover({ onBeginStory }: Chapter00CoverProps) {
  const [emblemBloomed, setEmblemBloomed] = useState(false);
  const [reelReady, setReelReady] = useState(false);

  useEffect(() => {
    let active = true;
    const finish = () => {
      if (active) setReelReady(true);
    };
    const timer = window.setTimeout(finish, 900);
    document.fonts?.ready.then(() => {
      window.setTimeout(finish, 260);
    });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const handleBegin = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'petals'
    );
    setEmblemBloomed(true);
    onBeginStory();
  };

  return (
    <section
      id="chapter-00"
      className="cover-fold"
      data-chapter="chapter-00"
      data-ground="#FFFDF9"
      style={{ '--sec-bg': '#FFFDF9' } as CSSProperties}
      aria-labelledby="cover-title"
    >
      <div className="cover-fold__meta-top" data-intro-item>
        <span>{storyConfig.cover.reelLabel}</span>
        <span aria-live="polite" style={{ minWidth: '28ch', textAlign: 'right' }}>
          {reelReady ? `Ready when you are · ${storyConfig.cover.dateLabel}` : 'Gathering our little memories...'}
        </span>
      </div>

      <div className="cover-fold__stage">
        <div className="cover-fold__copy">
          <p className="cover-fold__eyebrow" data-intro-item>
            A FILM FOR {storyConfig.recipientName.toUpperCase()}
          </p>

          <h1 id="cover-title" className="cover-fold__h1" data-intro>
            A Little Film About <em>Us</em>
          </h1>

          <p className="cover-fold__subtitle" data-intro-item>
            {storyConfig.cover.subtitle}
          </p>

          <p className="cover-fold__secondary" data-intro-item>
            {storyConfig.cover.secondaryLine}
          </p>

          <div className="cover-fold__actions" data-intro-item>
            <a
              href="#chapter-01"
              className="btn-story"
              data-magnetic
              onClick={handleBegin}
            >
              <span data-magnetic-label>{storyConfig.cover.ctaLabel}</span>
              <span className="btn-story__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>

        <div className="cover-fold__emblem" data-intro-media>
          <BotanicalFlower
            species="wild-rose"
            size={140}
            interactive
            bloomed={emblemBloomed}
            label="Tap flower emblem to scatter petals"
            onBloomClick={(rect) => {
              setEmblemBloomed((v) => !v);
              emitGardenBurst(
                (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                'petals'
              );
            }}
          />
          <div>
            <p className="cover-fold__signature-quote">
              “{storyConfig.dedicationLine}”
            </p>
          </div>
        </div>
      </div>

      <div className="cover-fold__dedication" data-intro-item>
        <span>
          MADE WITH LOVE BY <strong>{storyConfig.creatorName.toUpperCase()}</strong>
        </span>
        <span className="hand-note">{storyConfig.gardenTitle}</span>
      </div>
    </section>
  );
}
