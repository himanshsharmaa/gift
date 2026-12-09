import { useEffect, useRef } from 'react';
import { storyConfig } from '../../data/storyConfig';
import { emitGardenBurst, getEffectiveMotion, gsap, setGardenMode } from '../../lib/motion';

interface BlackoutCurtainProps {
  variant: 'fade-1' | 'fade-2';
  title: string;
  durationSec: number;
  isPaused: boolean;
}

export function BlackoutCurtain({
  variant,
  title,
  durationSec,
  isPaused,
}: BlackoutCurtainProps) {
  const fillRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const fillNode = fillRef.current;
    const tlNode = titleRef.current;
    if (!fillNode || !tlNode) return;

    const reduced = getEffectiveMotion() === 'reduce';
    if (reduced) {
      gsap.set(fillNode, { opacity: variant === 'fade-1' ? 0.25 : 0.96 });
      gsap.set(tlNode, { opacity: 1, y: 0 });
      if (variant === 'fade-1') {
        setGardenMode('tunnel');
      }
      return;
    }

    const total = Math.max(3.2, durationSec);
    const ctx = gsap.context(() => {
      // 1. Enter timeline: Full blackout -> Title -> (for fade-1) Pink-Gold Memory Tunnel emerges
      const enterTl = gsap.timeline();

      enterTl
        .set(fillNode, { opacity: 1 })
        .fromTo(
          tlNode,
          { opacity: 0, y: 12, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9, delay: 0.45, ease: 'power2.out' },
          0
        );

      if (variant === 'fade-1') {
        // Hold brief pure black beat, then awaken Canvas pink-gold spiral vortex cleanly underneath
        enterTl
          .call(
            () => {
              setGardenMode('tunnel');
              emitGardenBurst(0.5, 0.5, 'wish');
            },
            [],
            total * 0.34
          )
          .to(
            fillNode,
            { opacity: 0.08, duration: Math.min(1.8, total * 0.34), ease: 'sine.inOut' },
            total * 0.36
          );
      }

      // 2. Exit dissolve obeys Play/Pause so paused viewer can linger cleanly
      const outTl = gsap.timeline();
      outTl.to(
        tlNode,
        { opacity: 0, y: -10, scale: 1.04, duration: total * 0.18, ease: 'power2.in' },
        total * 0.8
      );

      tlRef.current = outTl;
      if (pausedRef.current) outTl.pause();
    });

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [variant, durationSec]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isPaused) tl.pause();
    else tl.resume();
  }, [isPaused]);

  return (
    <div
      className={`film-act film-act--blackout film-act--${variant}`}
      data-act={variant}
    >
      {/* Solid dark curtain sitting above Canvas initially, dissolving in fade-1 to expose pink-gold vortex */}
      <div ref={fillRef} className="blackout-curtain-fill" aria-hidden="true" />
      <div className="film-grain-layer film-grain-layer--dark" aria-hidden="true" />

      <div ref={titleRef} className="blackout-title-wrap">
        <span className="blackout-eyebrow">
          {variant === 'fade-1' ? 'ACT II' : storyConfig.recipientName.toUpperCase()}
        </span>
        <h1 id="cover-title" className="blackout-heading">
          {title}
        </h1>
      </div>
    </div>
  );
}
