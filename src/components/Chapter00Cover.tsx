import type { CSSProperties, MouseEvent } from 'react';
import { storyConfig } from '../data/storyConfig';
import { emitGardenBurst } from '../lib/motion';
import { SakuraBackdrop } from './SakuraBackdrop';

interface Chapter00CoverProps {
  onBeginStory: () => void;
  onStartCinema?: () => void;
}

/**
 * SSR / No-JS / Archive opening frame mirroring Act I's Cherry Blossom Opening
 * shot so initial paint and hydration match seamlessly with zero layout shift.
 */
export function Chapter00Cover({
  onBeginStory,
  onStartCinema,
}: Chapter00CoverProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'petals'
    );
    if (onStartCinema) {
      onStartCinema();
    } else {
      onBeginStory();
    }
  };

  return (
    <section
      id="chapter-00"
      className="film-theater film-theater--cover"
      data-chapter="chapter-00"
      data-ground="#FFFDF9"
      style={{ '--sec-bg': '#FFFDF9' } as CSSProperties}
      aria-labelledby="cover-title"
    >
      <div className="film-act film-act--opening is-idle">
        <SakuraBackdrop atmosphere="after-rain" />
        <div className="film-grain-layer" aria-hidden="true" />

        <div className="opening-title-card">
          <p className="opening-title-card__credit">
            A FILM FOR {storyConfig.recipientName.toUpperCase()}
          </p>

          <h1 id="cover-title" className="opening-title-card__h1">
            A Little Film About <em>Us</em>
          </h1>

          <p className="opening-title-card__sub">
            {storyConfig.film.openingSubtitle}
          </p>

          <div className="opening-title-card__cta-wrap">
            <a
              href="#chapter-01"
              className="btn-cinema-start"
              onClick={handleClick}
            >
              <span>{storyConfig.film.startCta}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <p className="opening-title-card__byline">
            MADE WITH LOVE BY <strong>{storyConfig.creatorName.toUpperCase()}</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
