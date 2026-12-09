import { useEffect, useRef } from 'react';
import { storyConfig } from '../../data/storyConfig';
import { emitGardenBurst, getEffectiveMotion, gsap } from '../../lib/motion';
import { SakuraBackdrop } from '../SakuraBackdrop';

interface OpeningActProps {
  hasStarted: boolean;
  isPaused: boolean;
  durationSec: number;
  onStartFilm: () => void;
}

export function OpeningAct({
  hasStarted,
  isPaused,
  durationSec,
  onStartFilm,
}: OpeningActProps) {
  const bgRef = useRef<HTMLDivElement | null>(null);
  const midRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);
  const leafRef = useRef<HTMLDivElement | null>(null);
  const titleCardRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (!hasStarted || getEffectiveMotion() === 'reduce') {
      tlRef.current?.kill();
      tlRef.current = null;
      return;
    }

    const total = Math.max(8, durationSec);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' } });

      // Smooth three-depth camera push toward the mature sakura tree
      if (bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { scale: 1, x: 0, y: 0 },
          { scale: 1.045, x: -8, y: 4, duration: total, ease: 'power1.inOut' },
          0
        );
      }
      if (midRef.current) {
        tl.fromTo(
          midRef.current,
          { scale: 1, x: 0, y: 0 },
          { scale: 1.1, x: -16, y: 6, duration: total, ease: 'power1.inOut' },
          0
        );
      }
      if (fgRef.current) {
        tl.fromTo(
          fgRef.current,
          { scale: 1, x: 0, y: 0 },
          { scale: 1.18, x: -24, y: -10, duration: total, ease: 'power1.inOut' },
          0
        );
      }

      // Hold the film title long enough to appreciate, then soften out to reveal pure garden + falling leaf
      if (titleCardRef.current) {
        tl.fromTo(
          titleCardRef.current,
          { opacity: 0.96, y: 0 },
          { opacity: 1, duration: total * 0.28 },
          0
        ).to(
          titleCardRef.current,
          { opacity: 0, y: -14, duration: total * 0.14, ease: 'power2.in' },
          total * 0.3
        );
      }

      // Single distinct falling leaf crossing the composition
      if (leafRef.current) {
        tl.fromTo(
          leafRef.current,
          { xPercent: -26, yPercent: -34, scale: 0.55, rotation: -38, opacity: 0 },
          {
            opacity: 0.96,
            xPercent: 4,
            yPercent: -6,
            scale: 1.05,
            rotation: 16,
            duration: total * 0.28,
            ease: 'power1.out',
          },
          total * 0.24
        ).to(
          leafRef.current,
          {
            xPercent: 30,
            yPercent: 24,
            scale: 1.55,
            rotation: -14,
            opacity: 0.92,
            duration: total * 0.34,
            ease: 'sine.inOut',
          },
          total * 0.52
        ).to(
          leafRef.current,
          { opacity: 0, duration: total * 0.1 },
          total * 0.88
        );
      }

      tlRef.current = tl;
      if (pausedRef.current) tl.pause();
    });

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [hasStarted, durationSec]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isPaused) tl.pause();
    else tl.resume();
  }, [isPaused]);

  const handleStartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'petals'
    );
    onStartFilm();
  };

  return (
    <div
      className={`film-act film-act--opening ${hasStarted ? 'is-playing' : 'is-idle'}`}
      data-act="act-1"
    >
      <SakuraBackdrop
        atmosphere="after-rain"
        bgRef={bgRef}
        midRef={midRef}
        fgRef={fgRef}
      />

      <div className="film-grain-layer" aria-hidden="true" />

      {/* Single distinct falling foreground sakura leaf during Act I */}
      {hasStarted && (
        <div className="hero-petal-layer" aria-hidden="true">
          <div ref={leafRef} className="hero-petal hero-petal--film">
            <svg viewBox="0 0 80 80" width="84" height="84">
              <defs>
                <radialGradient id="act1-leaf-grad" cx="42%" cy="38%" r="65%">
                  <stop offset="0%" stopColor="#FFF7FA" />
                  <stop offset="50%" stopColor="#F5B8CB" />
                  <stop offset="100%" stopColor="#D67996" />
                </radialGradient>
              </defs>
              <path
                d="M 40 6 C 58 14 70 36 62 56 C 56 69 45 74 40 72 C 35 74 24 69 18 56 C 10 36 22 14 40 6 Z"
                fill="url(#act1-leaf-grad)"
                stroke="#FFFDF9"
                strokeWidth="1.2"
              />
              <path
                d="M 40 16 Q 42 42 40 68 M 40 36 Q 50 30 56 26 M 40 44 Q 29 38 24 33"
                fill="none"
                stroke="#FFF0F4"
                strokeWidth="1.1"
                opacity="0.7"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Centered Cinema Title Card */}
      <div ref={titleCardRef} className="opening-title-card">
        <p className="opening-title-card__credit">
          A FILM FOR {storyConfig.recipientName.toUpperCase()}
        </p>

        <h1 id="cover-title" className="opening-title-card__h1">
          A Little Film About <em>Us</em>
        </h1>

        <p className="opening-title-card__sub">
          {storyConfig.film.openingSubtitle}
        </p>

        {!hasStarted ? (
          <div className="opening-title-card__cta-wrap">
            <button
              type="button"
              className="btn-cinema-start"
              onClick={handleStartClick}
            >
              <span>{storyConfig.film.startCta}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <p className="opening-title-card__playing-hint" aria-live="polite">
            {isPaused ? 'Paused in the garden' : 'Scene I · After the rain'}
          </p>
        )}

        <p className="opening-title-card__byline">
          MADE WITH LOVE BY <strong>{storyConfig.creatorName.toUpperCase()}</strong>
        </p>
      </div>
    </div>
  );
}
