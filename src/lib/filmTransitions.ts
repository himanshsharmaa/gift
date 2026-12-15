/**
 * filmTransitions — cinematic scene transition helpers built on the existing
 * GSAP + CustomEase setup. Owned by MemoryAct/FilmDirector for scene choreography.
 */

import { emitGardenBurst, gsap, getEffectiveMotion } from './motion';
import type { TransitionKind } from './filmScenes';

export interface TransitionOptions {
  /** Element leaving the stage (may be null when swapping mounted scene views). */
  outgoing: HTMLElement | null;
  /** Element entering the stage. */
  incoming: HTMLElement;
  kind: TransitionKind;
  /** Seconds for the outgoing half. */
  outSeconds?: number;
  /** Seconds for the incoming reveal. */
  inSeconds?: number;
  /** Optional soft scale-up entrance when emerging from the memory tunnel. */
  emergeFromTunnel?: boolean;
}

export interface TransitionHandle {
  timeline: gsap.core.Timeline;
  kill: () => void;
}

const EASE_OUT = 'gardenReveal';
const EASE_MOVE = 'gardenMove';
const EASE_ENTER = 'gardenEnter';

/** Gentle secondary motion flourish on child items without ever hiding typography/photos at opacity 0. */
export function settleSceneDetails(scene: HTMLElement, reduced: boolean): void {
  if (reduced) return;
  const targets = gsap.utils.toArray<HTMLElement>(
    '.cinema-world-stop, .cinema-reel-cell, .ch02-petal-list > li',
    scene
  );
  if (!targets.length) return;
  gsap.from(targets, {
    y: 12,
    duration: 0.65,
    ease: EASE_ENTER,
    stagger: 0.05,
    clearProps: 'transform',
  });
}

/** Emit a small restrained burst from the existing Canvas particle system. */
function burst(
  variant: 'petals' | 'hearts' | 'wish' | 'epilogue',
  xRatio = 0.5,
  yRatio = 0.72
): void {
  if (getEffectiveMotion() === 'reduce') return;
  emitGardenBurst(xRatio, yRatio, variant);
}

function resetScene(el: HTMLElement): void {
  gsap.set(el, {
    clearProps: 'transform,opacity,clipPath,filter,rotation,rotationY,scale',
  });
}

export function playSceneTransition(opts: TransitionOptions): TransitionHandle {
  const reduced = getEffectiveMotion() === 'reduce';
  const { outgoing, incoming, kind, emergeFromTunnel = false } = opts;
  const outS = opts.outSeconds ?? (reduced ? 0.16 : 0.68);
  const inS = opts.inSeconds ?? (reduced ? 0.16 : 0.92);

  if (reduced) {
    gsap.set(incoming, { visibility: 'visible', opacity: 1 });
    const tl = gsap.timeline();
    return { timeline: tl, kill: () => resetScene(incoming) };
  }

  gsap.set(incoming, { visibility: 'visible', zIndex: 10 });

  const tl = gsap.timeline({
    defaults: { ease: EASE_OUT },
    onComplete: () => {
      resetScene(incoming);
      if (outgoing) resetScene(outgoing);
      settleSceneDetails(incoming, false);
    },
  });

  if (outgoing) {
    gsap.set(outgoing, { zIndex: 1 });
    tl.to(outgoing, { opacity: 0, duration: outS, ease: EASE_MOVE }, 0);
  }

  switch (kind) {
    case 'petal-wipe':
      tl.fromTo(
        incoming,
        { clipPath: 'inset(12% 0% 12% 0%)', y: 16, opacity: 0.2 },
        { clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1, duration: inS },
        0
      );
      tl.call(() => burst('petals', 0.5, 0.75), undefined, 0.15);
      break;

    case 'film-strip-slide':
      tl.fromTo(
        incoming,
        { x: 34, opacity: 0.12 },
        { x: 0, opacity: 1, duration: inS, ease: EASE_MOVE },
        0
      );
      break;

    case 'polaroid-assembly':
      tl.fromTo(
        incoming,
        { rotation: -1.8, y: 24, scale: 0.96, opacity: 0.1 },
        { rotation: 0, y: 0, scale: 1, opacity: 1, duration: inS, ease: EASE_ENTER },
        0
      );
      tl.call(() => burst('petals', 0.5, 0.35), undefined, 0.2);
      break;

    case 'memory-scatter':
      tl.fromTo(
        incoming,
        { opacity: 0.1, scale: 0.965 },
        { opacity: 1, scale: 1, duration: inS, ease: EASE_ENTER },
        0
      );
      break;

    case 'warm-light-leak':
      tl.fromTo(
        incoming,
        { opacity: 0.12, scale: 1.02 },
        { opacity: 1, scale: 1, duration: inS, ease: EASE_MOVE },
        0
      );
      tl.call(() => burst('wish', 0.5, 0.45), undefined, 0.15);
      break;

    case 'paper-turn':
      tl.fromTo(
        incoming,
        {
          rotationY: 8,
          transformPerspective: 1000,
          transformOrigin: 'left center',
          opacity: 0.15,
        },
        {
          rotationY: 0,
          opacity: 1,
          duration: inS,
          ease: EASE_MOVE,
          clearProps: 'rotationY,transformPerspective,transformOrigin',
        },
        0
      );
      break;

    case 'focus-pull':
      tl.fromTo(
        incoming,
        {
          filter: 'blur(7px)',
          scale: emergeFromTunnel ? 0.86 : 1.035,
          opacity: 0.18,
        },
        {
          filter: 'blur(0px)',
          scale: 1,
          opacity: 1,
          duration: emergeFromTunnel ? Math.max(inS, 1.15) : inS,
          ease: EASE_OUT,
          clearProps: 'filter,scale',
        },
        0
      );
      if (emergeFromTunnel) {
        tl.call(() => burst('wish', 0.48, 0.48), undefined, 0.25);
      }
      break;

    case 'film-dissolve':
    default:
      tl.fromTo(
        incoming,
        { opacity: 0.12, scale: 1.02 },
        { opacity: 1, scale: 1, duration: inS, ease: EASE_MOVE },
        0
      );
      break;
  }

  return {
    timeline: tl,
    kill: () => {
      tl.kill();
      resetScene(incoming);
      if (outgoing) resetScene(outgoing);
    },
  };
}
