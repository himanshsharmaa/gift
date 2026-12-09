import { useEffect, useMemo, useRef, useState } from 'react';
import { memories, type Memory } from '../../data/memories';
import { storyConfig } from '../../data/storyConfig';
import type { FilmScene } from '../../lib/filmScenes';
import { emitGardenBurst, getEffectiveMotion, gsap } from '../../lib/motion';
import { BotanicalFlower } from '../BotanicalFlower';
import { MemoryFrame } from '../MemoryFrame';

interface MemoryActProps {
  scene: FilmScene;
  isPaused: boolean;
  onPauseForInteraction: () => void;
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
}

export function MemoryAct({
  scene,
  isPaused,
  onPauseForInteraction,
  onSelectMemory,
}: MemoryActProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);
  const [wishMade, setWishMade] = useState(false);
  const [heartCount, setHeartCount] = useState(0);
  const [openPromptId, setOpenPromptId] = useState<string | null>(null);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  const sceneMemories = useMemo(() => {
    const map = new Map(memories.map((m) => [m.id, m]));
    return (scene.memoryIds ?? [])
      .map((id) => map.get(id))
      .filter((m): m is Memory => Boolean(m));
  }, [scene.memoryIds]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    if (getEffectiveMotion() === 'reduce') {
      gsap.set(node, { opacity: 1, scale: 1, x: 0, filter: 'none' });
      return;
    }

    const dur = Math.max(4, scene.duration || 8);
    const ctx = gsap.context(() => {
      // 1. Entrance reveal ALWAYS completes smoothly even when autoplay is paused from manual stepping
      const enterTl = gsap.timeline();
      if (scene.transition === 'focus-pull') {
        enterTl.fromTo(
          node,
          { opacity: 0.2, filter: 'blur(6px)', scale: 1.03 },
          {
            opacity: 1,
            filter: 'blur(0px)',
            scale: 1,
            duration: 0.95,
            ease: 'power2.out',
            clearProps: 'filter',
          },
          0
        );
      } else if (scene.transition === 'film-strip-slide') {
        enterTl.fromTo(
          node,
          { opacity: 0, x: 32 },
          { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' },
          0
        );
      } else if (scene.transition === 'polaroid-assembly') {
        enterTl.fromTo(
          node,
          { opacity: 0, y: 20, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'power2.out' },
          0
        );
      } else {
        enterTl.fromTo(
          node,
          { opacity: 0, scale: 1.015 },
          { opacity: 1, scale: 1, duration: 0.85, ease: 'power2.out' },
          0
        );
      }

      // 2. Ongoing slow Ken Burns drift/pull-back obeys Play/Pause
      const photoEls = gsap.utils.toArray<HTMLElement>('.memory-frame__aperture', node);
      if (photoEls.length) {
        const isPullBack = scene.composition === 'twilight-still';
        const driftTl = gsap.timeline();
        driftTl.fromTo(
          photoEls,
          { scale: isPullBack ? 1.04 : 1.0 },
          {
            scale: isPullBack ? 0.98 : 1.045,
            duration: dur,
            ease: 'sine.inOut',
          },
          0.2
        );
        tlRef.current = driftTl;
        if (pausedRef.current) driftTl.pause();
      }
    });

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [scene.id, scene.transition, scene.composition, scene.duration]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isPaused) tl.pause();
    else tl.resume();
  }, [isPaused]);

  const handleOpenPhoto = (m: Memory, el: HTMLElement) => {
    onPauseForInteraction();
    onSelectMemory(m, el);
  };

  const renderComposition = () => {
    const [m1, m2, m3, m4, m5, m6] = sceneMemories;

    switch (scene.composition) {
      case 'spotlight':
        return (
          <div className="cinema-comp cinema-comp--spotlight">
            <div className="cinema-comp__photo">
              {m1 && <MemoryFrame memory={m1} eager onSelect={handleOpenPhoto} />}
            </div>
            <div className="cinema-comp__copy">
              <p className="cinema-kicker">
                CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
              </p>
              <h1 id="cover-title" className="cinema-quote">“{scene.quote}”</h1>
              {scene.subtitle && <p className="cinema-hand">{scene.subtitle}</p>}

              {scene.id === 'mem-03-little-things' && (
                <div className="cinema-little-actions">
                  <button
                    type="button"
                    className={`cinema-pill-btn ${heartCount > 0 ? 'is-lit' : ''}`}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHeartCount((c) => c + 1);
                      onPauseForInteraction();
                      emitGardenBurst(
                        (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                        (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                        'hearts'
                      );
                    }}
                  >
                    ♡ {heartCount > 0 ? `${heartCount} little hearts` : 'Send a heart'}
                  </button>

                  <div className="cinema-note-chips">
                    {storyConfig.littleMemoryPrompts.map((p) => {
                      const open = openPromptId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`cinema-pill-btn ${open ? 'is-lit' : ''}`}
                          onClick={() => {
                            onPauseForInteraction();
                            setOpenPromptId(open ? null : p.id);
                          }}
                        >
                          {p.petalLabel}
                        </button>
                      );
                    })}
                  </div>
                  {openPromptId && (
                    <p className="cinema-revealed-note">
                      {storyConfig.littleMemoryPrompts.find((p) => p.id === openPromptId)?.note}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      case 'pair':
        return (
          <div className="cinema-comp cinema-comp--pair">
            <header className="cinema-comp__banner">
              <p className="cinema-kicker">
                CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
              </p>
              <h1 id="cover-title" className="cinema-quote cinema-quote--compact">“{scene.quote}”</h1>
            </header>
            <div className="cinema-pair-grid">
              {m1 && (
                <div className="cinema-tilt-left">
                  <MemoryFrame memory={m1} eager onSelect={handleOpenPhoto} />
                </div>
              )}
              {m2 && (
                <div className="cinema-tilt-right">
                  <MemoryFrame memory={m2} eager onSelect={handleOpenPhoto} />
                </div>
              )}
            </div>
          </div>
        );

      case 'collage':
        return (
          <div className="cinema-comp cinema-comp--collage">
            <div className="cinema-collage-grid">
              {m1 && (
                <div className="cinema-collage-a">
                  <MemoryFrame memory={m1} eager onSelect={handleOpenPhoto} />
                </div>
              )}
              <div className="cinema-collage-center">
                <BotanicalFlower species="wild-rose" size={76} bloomed />
                <p className="cinema-kicker">
                  CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
                </p>
                <h1 id="cover-title" className="cinema-hand">{scene.quote}</h1>
              </div>
              {m2 && (
                <div className="cinema-collage-b">
                  <MemoryFrame memory={m2} eager onSelect={handleOpenPhoto} />
                </div>
              )}
              {m3 && (
                <div className="cinema-collage-c">
                  <MemoryFrame memory={m3} eager onSelect={handleOpenPhoto} />
                </div>
              )}
            </div>
          </div>
        );

      case 'world-path':
        return (
          <div className="cinema-comp cinema-comp--world">
            <header className="cinema-comp__banner">
              <p className="cinema-kicker">
                CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
              </p>
              <h1 id="cover-title" className="cinema-quote cinema-quote--compact">“{scene.quote}”</h1>
            </header>
            <div className="cinema-world-stops">
              {storyConfig.chapters.ch03.stops.map((stop, idx) => {
                const photo = sceneMemories[idx];
                return (
                  <div key={stop.id} className="cinema-world-stop">
                    <span className="cinema-stop-tag">✿ {stop.label} · {stop.placeName}</span>
                    {photo && <MemoryFrame memory={photo} eager onSelect={handleOpenPhoto} />}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'panorama':
        return (
          <div className="cinema-comp cinema-comp--panorama">
            <div className="cinema-panorama-frame">
              {m1 && <MemoryFrame memory={m1} eager onSelect={handleOpenPhoto} />}
            </div>
            <div className="cinema-panorama-caption">
              <p className="cinema-kicker">
                CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
              </p>
              <h1 id="cover-title" className="cinema-quote cinema-quote--compact">“{scene.quote}”</h1>
            </div>
          </div>
        );

      case 'contact-reel':
        return (
          <div className="cinema-comp cinema-comp--reel">
            <header className="cinema-comp__banner">
              <p className="cinema-kicker">
                CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
              </p>
              <h1 id="cover-title" className="cinema-quote cinema-quote--compact">“{scene.quote}”</h1>
            </header>
            <div className="cinema-reel-strip">
              {[m1, m2, m3, m4, m5, m6]
                .filter((x): x is Memory => Boolean(x))
                .slice(0, 4)
                .map((m) => (
                  <div key={m.id} className="cinema-reel-cell">
                    <MemoryFrame memory={m} eager onSelect={handleOpenPhoto} />
                  </div>
                ))}
            </div>
          </div>
        );

      case 'birthday-altar':
        return (
          <div className="cinema-comp cinema-comp--birthday">
            <div className="cinema-bday-photos">
              {m1 && <MemoryFrame memory={m1} eager onSelect={handleOpenPhoto} />}
              {m2 && (
                <div className="cinema-bday-secondary">
                  <MemoryFrame memory={m2} eager onSelect={handleOpenPhoto} />
                </div>
              )}
            </div>

            <div className="cinema-bday-wish">
              <p className="cinema-kicker">
                CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
              </p>
              <h1 id="cover-title" className="cinema-quote cinema-quote--compact">
                “{scene.quote}”
              </h1>

              <svg
                className="cinema-cake-svg"
                viewBox="0 0 260 200"
                width="180"
                height="138"
                fill="none"
                aria-label="Illustrated birthday cake with softly glowing candle"
              >
                <ellipse cx="130" cy="180" rx="94" ry="11" fill="#FFFDF9" opacity="0.92" />
                <rect x="56" y="128" width="148" height="48" rx="14" fill="#F7DDE5" />
                <path
                  d="M56 142 Q76 154 96 142 Q114 130 130 142 Q146 154 166 142 Q184 130 204 142"
                  stroke="#FFFDF9"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect x="82" y="86" width="96" height="44" rx="12" fill="#FFF9F2" />
                <path
                  d="M82 100 Q98 110 114 100 Q130 90 146 100 Q162 110 178 100"
                  stroke="#F2B7C5"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <rect x="125" y="48" width="10" height="38" rx="4" fill="#F5D0BB" />
                <g>
                  <circle
                    cx="130"
                    cy="30"
                    r={wishMade ? 26 : 13}
                    fill="#F7E9B5"
                    opacity={wishMade ? 0.62 : 0.34}
                  />
                  <path
                    d="M130 14 C136 24 137 35 130 39 C123 35 124 24 130 14 Z"
                    fill="#F7E9B5"
                  />
                </g>
              </svg>

              <button
                type="button"
                className="btn-cinema-start"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setWishMade(true);
                  onPauseForInteraction();
                  emitGardenBurst(
                    (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                    (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                    'wish'
                  );
                }}
              >
                <span>
                  {wishMade
                    ? 'Wish lit in the garden ✨'
                    : storyConfig.chapters.ch05.wishButtonLabel}
                </span>
              </button>

              {wishMade && (
                <div className="cinema-wish-card" role="region" aria-live="polite">
                  <strong>{storyConfig.chapters.ch05.wishRevealedTitle}</strong>
                  <p>{storyConfig.chapters.ch05.wishRevealedBody}</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'twilight-still':
      default:
        return (
          <div className="cinema-comp cinema-comp--twilight">
            <div className="cinema-twilight-grid">
              {m1 && (
                <div className="cinema-twilight-wide">
                  <MemoryFrame memory={m1} eager onSelect={handleOpenPhoto} />
                </div>
              )}
              <div className="cinema-twilight-aside">
                <p className="cinema-kicker">
                  CHAPTER {scene.chapterNumeral} · {scene.chapterTitle}
                </p>
                <h1 id="cover-title" className="cinema-quote cinema-quote--compact">“{scene.quote}”</h1>
                {scene.secondaryQuote && (
                  <p className="cinema-hand">{scene.secondaryQuote}</p>
                )}
                <p className="cinema-subline">
                  {storyConfig.chapters.ch06.subcopy}
                </p>
                {m2 && <MemoryFrame memory={m2} eager onSelect={handleOpenPhoto} />}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`film-act film-act--memories film-tone--${scene.composition ?? 'spotlight'}`}
      data-act="act-2"
      data-scene-id={scene.id}
    >
      <div className="film-grain-layer film-grain-layer--dark" aria-hidden="true" />
      <div className="film-vignette" aria-hidden="true" />

      <div ref={stageRef} className="memory-stage-frame">
        {renderComposition()}
      </div>
    </div>
  );
}
