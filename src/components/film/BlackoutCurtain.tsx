import { useEffect, useRef } from 'react';
import { storyConfig } from '../../data/storyConfig';
import { getEffectiveMotion, gsap } from '../../lib/motion';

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
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const tlNode = titleRef.current;
    const wrapNode = wrapRef.current;
    if (!wrapNode || !tlNode) return;

    if (getEffectiveMotion() === 'reduce') {
      gsap.set(wrapNode, { opacity: 1 });
      gsap.set(tlNode, { opacity: 1, y: 0 });
      return;
    }

    const total = Math.max(2.8, durationSec);
    const ctx = gsap.context(() => {
      // Fade in curtain + intermission title smoothly even when reached via manual step/pause
      gsap.fromTo(
        wrapNode,
        { opacity: 0.25 },
        { opacity: 1, duration: Math.min(0.9, total * 0.28), ease: 'power2.inOut' }
      );
      gsap.fromTo(
        tlNode,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.85, delay: 0.35, ease: 'power2.out' }
      );

      // Gentle fade-out at end of blackout only runs when autoplay is active
      const outTl = gsap.timeline();
      outTl.to(
        tlNode,
        { opacity: 0, y: -8, duration: total * 0.2, ease: 'power2.in' },
        total * 0.76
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
      ref={wrapRef}
      className={`film-act film-act--blackout film-act--${variant}`}
      data-act={variant}
    >
      <div className="film-grain-layer film-grain-layer--dark" aria-hidden="true" />
      <div ref={titleRef} className="blackout-title-wrap">
        <span className="blackout-eyebrow">
          {variant === 'fade-1' ? 'ACT II' : storyConfig.recipientName.toUpperCase()}
        </span>
        <h1 id="cover-title" className="blackout-heading">{title}</h1>
      </div>
    </div>
  );
}
