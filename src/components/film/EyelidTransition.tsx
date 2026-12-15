import { useEffect, useRef } from 'react';
import { getEffectiveMotion, gsap } from '../../lib/motion';

interface EyelidTransitionProps {
  /** Whether the organic eyelid closure sequence is currently running/closed */
  active: boolean;
  /** Controlled externally on pause/resume so freeze locks cleanly mid-blink */
  isPaused: boolean;
  /** Closure duration in seconds (~1.5s default; brief hold follows) */
  closeDurationSec?: number;
  /** Subtle warm whisper text displayed across the horizontal seam after closing */
  whisperLine?: string;
}

/**
 * Organic Curved Eyelid Closure Overlay (Phase 2)
 * --------------------------------------------------------------------------
 * Sweeps bespoke curved upper & lower eyelid SVG contours toward a delicate
 * horizontal warm rose-black slit before locking cleanly into dark afterglow,
 * driving SVG path `d` attributes directly via GSAP with zero React re-renders.
 */
export function EyelidTransition({
  active,
  isPaused,
  closeDurationSec = 1.65,
  whisperLine = 'Her eyes close…',
}: EyelidTransitionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const upperPathRef = useRef<SVGPathElement | null>(null);
  const upperRimRef = useRef<SVGPathElement | null>(null);
  const lowerPathRef = useRef<SVGPathElement | null>(null);
  const lowerRimRef = useRef<SVGPathElement | null>(null);
  const glowRef = useRef<SVGEllipseElement | null>(null);
  const whisperRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const applyClosureGeometry = (c: number) => {
      const clamped = Math.max(0, Math.min(1, c));
      const midY = 450;
      const upperRimY = -140 + clamped * (midY + 144);
      const upperArchY = -310 + clamped * (midY + 318);
      const lowerRimY = 1040 - clamped * (1040 - midY + 4);
      const lowerArchY = 1210 - clamped * (1210 - midY - 8);

      upperPathRef.current?.setAttribute(
        'd',
        `M 0 0 L 1440 0 L 1440 ${upperRimY.toFixed(1)} Q 720 ${upperArchY.toFixed(1)} 0 ${upperRimY.toFixed(1)} Z`
      );
      upperRimRef.current?.setAttribute(
        'd',
        `M 0 ${upperRimY.toFixed(1)} Q 720 ${upperArchY.toFixed(1)} 1440 ${upperRimY.toFixed(1)}`
      );
      upperRimRef.current?.setAttribute(
        'stroke-width',
        (6 + clamped * 6).toFixed(1)
      );

      lowerPathRef.current?.setAttribute(
        'd',
        `M 0 900 L 1440 900 L 1440 ${lowerRimY.toFixed(1)} Q 720 ${lowerArchY.toFixed(1)} 0 ${lowerRimY.toFixed(1)} Z`
      );
      lowerRimRef.current?.setAttribute(
        'd',
        `M 0 ${lowerRimY.toFixed(1)} Q 720 ${lowerArchY.toFixed(1)} 1440 ${lowerRimY.toFixed(1)}`
      );
      lowerRimRef.current?.setAttribute(
        'stroke-width',
        (4 + clamped * 4).toFixed(1)
      );

      // Horizontal slit glow peaks softly during near-closure then settles into warm rose-black afterglow
      const peak = Math.sin(clamped * Math.PI) * 0.78 + (clamped > 0.88 ? 0.34 : 0);
      glowRef.current?.setAttribute('opacity', peak.toFixed(3));
      root.style.opacity = clamped <= 0.01 ? '0' : String(Math.min(1, clamped * 1.45));
    };

    if (!active) {
      applyClosureGeometry(0);
      tlRef.current?.kill();
      tlRef.current = null;
      return;
    }

    if (getEffectiveMotion() === 'reduce') {
      applyClosureGeometry(1);
      if (whisperRef.current) {
        gsap.set(whisperRef.current, { opacity: 1 });
      }
      return;
    }

    const proxy = { closure: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Progressive gentle narrow-to-slit then full soft closure
      tl.to(proxy, {
        closure: 0.78,
        duration: closeDurationSec * 0.58,
        ease: 'power2.inOut',
        onUpdate: () => applyClosureGeometry(proxy.closure),
      })
        .to(proxy, {
          closure: 1,
          duration: closeDurationSec * 0.42,
          ease: 'power3.in',
          onUpdate: () => applyClosureGeometry(proxy.closure),
        })
        // Warm pink-black seam afterglow lingers while whisper fades cleanly
        .fromTo(
          glowRef.current,
          { attr: { ry: 170 } },
          { attr: { ry: 60, opacity: 0.24 }, duration: 1.15, ease: 'sine.out' },
          closeDurationSec * 0.92
        );

      if (whisperRef.current) {
        tl.fromTo(
          whisperRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.52, ease: 'power2.out' },
          closeDurationSec * 0.96
        ).to(
          whisperRef.current,
          { opacity: 0.14, duration: 0.65, ease: 'power1.in' },
          closeDurationSec + 0.72
        );
      }

      tlRef.current = tl;
      if (pausedRef.current) tl.pause();
    });

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [active, closeDurationSec]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isPaused) tl.pause();
    else tl.resume();
  }, [isPaused]);

  return (
    <div
      ref={rootRef}
      className={`eyelid-curtain ${active ? 'is-active' : ''}`}
      aria-hidden={!active}
      data-eyelid-active={active ? 'true' : 'false'}
    >
      <svg
        className="eyelid-curtain__svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="film-lid-upper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090607" />
            <stop offset="68%" stopColor="#26141B" />
            <stop offset="93%" stopColor="#5E3845" />
            <stop offset="100%" stopColor="#A6667B" />
          </linearGradient>
          <linearGradient id="film-lid-lower" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#090607" />
            <stop offset="68%" stopColor="#26141B" />
            <stop offset="93%" stopColor="#5E3845" />
            <stop offset="100%" stopColor="#A6667B" />
          </linearGradient>
          <radialGradient id="film-lid-glow" cx="50%" cy="50%" r="48%">
            <stop offset="0%" stopColor="#FCE7EE" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#F2B7C5" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#26141B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse
          ref={glowRef}
          cx="720"
          cy="450"
          rx="660"
          ry="170"
          fill="url(#film-lid-glow)"
          opacity="0"
        />

        <path
          ref={upperPathRef}
          d="M 0 0 L 1440 0 L 1440 -140 Q 720 -310 0 -140 Z"
          fill="url(#film-lid-upper)"
        />
        <path
          ref={upperRimRef}
          d="M 0 -140 Q 720 -310 1440 -140"
          fill="none"
          stroke="#190C11"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <path
          ref={lowerPathRef}
          d="M 0 900 L 1440 900 L 1440 1040 Q 720 1210 0 1040 Z"
          fill="url(#film-lid-lower)"
        />
        <path
          ref={lowerRimRef}
          d="M 0 1040 Q 720 1210 1440 1040"
          fill="none"
          stroke="#190C11"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      <div ref={whisperRef} className="eyelid-curtain__whisper">
        <p>{whisperLine}</p>
      </div>
    </div>
  );
}
