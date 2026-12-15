import { useEffect, useRef, useState } from 'react';
import { storyConfig } from '../../data/storyConfig';
import { emitGardenBurst, getEffectiveMotion, gsap } from '../../lib/motion';
import { SakuraBackdrop } from '../SakuraBackdrop';
import { EyelidTransition } from './EyelidTransition';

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
  const actRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const midRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);
  const characterRef = useRef<HTMLDivElement | null>(null);
  const leafRef = useRef<HTMLDivElement | null>(null);
  const titleCardRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);

  const [eyelidActive, setEyelidActive] = useState(false);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const actNode = actRef.current;
    if (!hasStarted) {
      actNode?.setAttribute('data-opening-beat', 'idle');
      tlRef.current?.kill();
      tlRef.current = null;
      return;
    }

    const closeDur = Math.min(1.9, Math.max(1.35, durationSec * 0.14));

    if (getEffectiveMotion() === 'reduce') {
      actNode?.setAttribute('data-opening-beat', 'reduced');
      const id = window.setTimeout(() => setEyelidActive(true), 1200);
      return () => window.clearTimeout(id);
    }

    const total = Math.max(10, durationSec);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' } });

      // Ensure eyelid starts open at timeline t=0
      tl.call(() => {
        setEyelidActive(false);
        actNode?.setAttribute('data-opening-beat', 'camera-push');
      }, [], 0.01);

      // 1. Slow, continuous three-depth camera push toward the mature sakura tree
      if (bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { scale: 1, x: 0, y: 0 },
          { scale: 1.05, x: -10, y: 4, duration: total * 0.78, ease: 'power1.inOut' },
          0
        );
      }
      if (midRef.current) {
        tl.fromTo(
          midRef.current,
          { scale: 1, x: 0, y: 0 },
          { scale: 1.11, x: -18, y: 8, duration: total * 0.78, ease: 'power1.inOut' },
          0
        );
      }
      if (fgRef.current) {
        tl.fromTo(
          fgRef.current,
          { scale: 1, x: 0, y: 0 },
          { scale: 1.2, x: -28, y: -12, duration: total * 0.78, ease: 'power1.inOut' },
          0
        );
      }

      // 2. Hold film title long enough to appreciate, then softly clear to reveal the garden & silhouette
      if (titleCardRef.current) {
        tl.fromTo(
          titleCardRef.current,
          { opacity: 0.98, y: 0 },
          { opacity: 1, duration: total * 0.2 },
          0
        ).to(
          titleCardRef.current,
          { opacity: 0, y: -16, duration: total * 0.11, ease: 'power2.in' },
          total * 0.22
        );
      }

      // 3. Soft side-profile silhouette emerges gently under the sakura tree looking up at the falling leaf
      if (characterRef.current) {
        tl.call(() => actNode?.setAttribute('data-opening-beat', 'silhouette-notice'), [], total * 0.27);
        tl.fromTo(
          characterRef.current,
          { opacity: 0, y: 18, scale: 0.96 },
          { opacity: 0.92, y: 0, scale: 1, duration: total * 0.14, ease: 'power2.out' },
          total * 0.27
        ).to(
          characterRef.current,
          { scale: 1.08, x: -6, duration: total * 0.28, ease: 'sine.inOut' },
          total * 0.42
        );
      }

      // 4. Distinct hero sakura leaf detaches from canopy branch -> glides purposefully toward her eyes
      if (leafRef.current) {
        tl.call(() => {
          actNode?.setAttribute('data-opening-beat', 'leaf-approach');
          emitGardenBurst(0.36, 0.22, 'petals');
        }, [], total * 0.29);

        tl.fromTo(
          leafRef.current,
          { xPercent: -30, yPercent: -36, scale: 0.52, rotation: -36, opacity: 0 },
          {
            opacity: 0.98,
            xPercent: -6,
            yPercent: -14,
            scale: 1.05,
            rotation: 16,
            duration: total * 0.2,
            ease: 'power1.out',
          },
          total * 0.29
        )
          .to(
            leafRef.current,
            {
              xPercent: 10,
              yPercent: 2,
              scale: 2.05,
              rotation: -10,
              opacity: 1,
              duration: total * 0.18,
              ease: 'sine.inOut',
            },
            total * 0.49
          )
          .call(() => {
            emitGardenBurst(0.52, 0.48, 'wish');
          }, [], total * 0.65)
          .to(
            leafRef.current,
            { opacity: 0, scale: 2.55, duration: total * 0.08, ease: 'power1.in' },
            total * 0.67
          );
      }

      // 5. Signature organic Eyelid Closure sweeps over viewport (1.65s) + brief pink-black afterglow
      tl.call(() => {
        actNode?.setAttribute('data-opening-beat', 'eyelid-close');
        setEyelidActive(true);
      }, [], total * 0.66);

      tl.to({}, { duration: closeDur + 1.1 }, total * 0.66);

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
    setEyelidActive(false);
    emitGardenBurst(
      (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
      (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
      'petals'
    );
    onStartFilm();
  };

  return (
    <div
      ref={actRef}
      className={`film-act film-act--opening ${hasStarted ? 'is-playing' : 'is-idle'}`}
      data-act="act-1"
      data-opening-beat="idle"
    >
      <SakuraBackdrop
        atmosphere="after-rain"
        bgRef={bgRef}
        midRef={midRef}
        fgRef={fgRef}
      />

      <div className="film-grain-layer" aria-hidden="true" />

      {/* Graceful stylized character silhouette beneath the cherry tree (revealed once title lifts) */}
      {hasStarted && (
        <div ref={characterRef} className="opening-silhouette" aria-hidden="true">
          <svg
            viewBox="0 0 320 420"
            width="240"
            height="315"
            preserveAspectRatio="xMidYMax meet"
          >
            <defs>
              <linearGradient id="sil-hair" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3B2B2D" />
                <stop offset="100%" stopColor="#261A1B" />
              </linearGradient>
              <linearGradient id="sil-dress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF9F2" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#EED6DC" stopOpacity="0.92" />
              </linearGradient>
              <radialGradient id="sil-rim" cx="40%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#FFF4CE" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F2B7C5" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Warm backlight aura around silhouette */}
            <ellipse cx="165" cy="182" rx="134" ry="158" fill="url(#sil-rim)" />

            {/* Soft dress collar & shoulders */}
            <path
              d="M 162 214 C 122 226 102 262 92 318 C 84 358 80 390 78 418 L 248 418 C 244 385 237 350 226 312 C 214 260 194 224 162 214 Z"
              fill="url(#sil-dress)"
              stroke="#52383B"
              strokeWidth="1.4"
              strokeOpacity="0.38"
            />
            <path d="M 148 190 C 150 206 146 218 140 226 L 178 226 C 174 214 172 200 174 188 Z" fill="#F0D4C1" />

            {/* Upward-tilted gentle right-facing editorial side profile looking skyward */}
            <g transform="rotate(-14 162 152)">
              {/* Swept back crown & soft flowing lower hair */}
              <path
                d="M 164 76 C 126 76 102 104 102 146 C 102 178 114 202 128 214 C 136 220 144 216 148 206 C 142 184 146 154 158 134 C 166 120 176 112 186 110 C 188 92 180 76 164 76 Z"
                fill="url(#sil-hair)"
              />
              {/* Soft profile face turning upward right (nose ridge, gentle lips, softly rounded chin) */}
              <path
                d="M 150 96 C 168 96 184 108 188 126 C 194 134 198 141 196 145 C 193 148 189 148 188 151 C 190 154 190 158 187 161 C 189 164 187 168 184 170 C 180 178 172 186 158 186 C 142 186 132 172 132 152 C 132 128 136 104 150 96 Z"
                fill="#F0D4C1"
              />
              {/* Swept side bang framing forehead softly */}
              <path
                d="M 162 82 C 144 82 130 98 128 122 C 136 108 152 102 172 106 C 182 108 188 116 190 124 C 190 100 178 82 162 82 Z"
                fill="url(#sil-hair)"
              />
              {/* Soft curving eyelash line & blush cheek */}
              <path
                d="M 170 132 C 174 129 180 130 183 134"
                stroke="#493A3B"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="169" cy="148" rx="8" ry="4.5" fill="#F2B7C5" opacity="0.42" />
              {/* Half-up hair bow & flowing blush silk ribbon */}
              <g transform="translate(110 134) rotate(-8)">
                <path
                  d="M 0 0 C -18 -14 -34 -12 -32 0 C -34 12 -18 14 0 0 Z"
                  fill="#F2B7C5"
                  stroke="#52383B"
                  strokeWidth="1.1"
                />
                <path
                  d="M 0 2 Q -14 26 -24 44 M 2 3 Q -2 28 -8 48"
                  fill="none"
                  stroke="#EB9FB5"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <circle r="4.8" fill="#F7DDE5" stroke="#52383B" strokeWidth="1" />
              </g>
            </g>
          </svg>
        </div>
      )}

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

      {/* Signature Organic Curved Eyelid Closure Overlay */}
      <EyelidTransition
        active={eyelidActive}
        isPaused={isPaused}
        closeDurationSec={Math.min(1.9, Math.max(1.35, durationSec * 0.14))}
        whisperLine="Her eyes close…"
      />
    </div>
  );
}
