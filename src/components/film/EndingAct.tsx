import { useEffect, useMemo, useRef, useState } from 'react';
import { memories, type Memory } from '../../data/memories';
import { storyConfig } from '../../data/storyConfig';
import { emitGardenBurst, getEffectiveMotion, gsap } from '../../lib/motion';
import { BotanicalFlower } from '../BotanicalFlower';
import { MemoryFrame } from '../MemoryFrame';
import { SakuraBackdrop } from '../SakuraBackdrop';

interface EndingActProps {
  isPaused: boolean;
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
  onReplayFilm: () => void;
  onViewMemories: () => void;
  onOpenArchive: () => void;
}

export function EndingAct({
  isPaused,
  onSelectMemory,
  onReplayFilm,
  onViewMemories,
  onOpenArchive,
}: EndingActProps) {
  const bgRef = useRef<HTMLDivElement | null>(null);
  const midRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);

  const [letterOpen, setLetterOpen] = useState(false);

  const finalPhoto = useMemo(
    () => memories.find((m) => m.chapter === 'epilogue') ?? memories[memories.length - 1],
    []
  );

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (getEffectiveMotion() === 'reduce') return;

    const ctx = gsap.context(() => {
      // Content reveal ALWAYS runs on entering Act III even when reached via manual jump/pause
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 1.05, ease: 'power2.out', delay: 0.18 }
        );
      }

      const tl = gsap.timeline({ defaults: { ease: 'power1.out' } });

      // Gentle pull-back from wide sunset tree shot
      if (bgRef.current) {
        tl.fromTo(bgRef.current, { scale: 1.05 }, { scale: 1, duration: 10 }, 0);
      }
      if (midRef.current) {
        tl.fromTo(midRef.current, { scale: 1.1, y: 6 }, { scale: 1, y: 0, duration: 10 }, 0);
      }
      if (fgRef.current) {
        tl.fromTo(fgRef.current, { scale: 1.16, y: -8 }, { scale: 1, y: 0, duration: 10 }, 0);
      }

      tlRef.current = tl;
      if (pausedRef.current) tl.pause();
    });

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, []);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isPaused) tl.pause();
    else tl.resume();
  }, [isPaused]);

  const handleToggleLetter = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const next = !letterOpen;
    setLetterOpen(next);
    if (next) {
      emitGardenBurst(
        (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
        (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
        'epilogue'
      );
    }
  };

  const letter = storyConfig.chapters.ch07;

  return (
    <div className="film-act film-act--ending" data-act="act-3">
      <SakuraBackdrop
        atmosphere="sunset"
        bgRef={bgRef}
        midRef={midRef}
        fgRef={fgRef}
      />

      <div className="film-grain-layer" aria-hidden="true" />

      <div ref={contentRef} className="ending-stage">
        <div className="ending-photo-col">
          {finalPhoto && (
            <MemoryFrame
              memory={finalPhoto}
              eager
              onSelect={onSelectMemory}
            />
          )}
        </div>

        <div className="ending-copy-col">
          <div className="ending-emblem-row">
            <BotanicalFlower species="garden-lotus" size={66} bloomed />
            <span className="ending-kicker">ACT III · THE SUNSET GARDEN</span>
          </div>

          <h1 id="cover-title" className="ending-heading">{storyConfig.film.endingHeading}</h1>

          <p className="ending-subline">
            {storyConfig.film.endingAltLine}
          </p>

          <p className="ending-dedication">
            {storyConfig.dedicationLine}
          </p>

          <div className="ending-actions">
            <button
              type="button"
              className="btn-cinema-start"
              aria-expanded={letterOpen}
              aria-controls="ending-letter-drawer"
              onClick={handleToggleLetter}
            >
              <span>{letterOpen ? 'Fold the Letter' : 'Open the Letter'}</span>
            </button>

            <button
              type="button"
              className="btn-cinema-tonal"
              onClick={onViewMemories}
            >
              View Memories
            </button>

            <button
              type="button"
              className="btn-cinema-tonal"
              onClick={onReplayFilm}
            >
              Replay Our Film ↺
            </button>

            <button
              type="button"
              className="btn-cinema-link"
              onClick={onOpenArchive}
            >
              Full Scrapbook Index
            </button>
          </div>

          {letterOpen && (
            <article
              id="ending-letter-drawer"
              className="ending-letter-sheet"
              aria-label="Personal Birthday Letter"
            >
              <p className="ending-letter-salutation">{letter.salutation}</p>
              {letter.paragraphs.map((p, idx) => (
                <p key={idx} className="ending-letter-body">
                  {p}
                </p>
              ))}
              <div className="ending-letter-signoff">
                <span>{letter.closing}</span>
                <span className="hand-note">{letter.signature}</span>
              </div>
            </article>
          )}

          <p className="ending-credits">
            {storyConfig.film.closingCredit}
          </p>
        </div>
      </div>
    </div>
  );
}
