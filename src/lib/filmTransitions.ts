/**
 * filmTransitions — cinematic scene transitions built on the existing GSAP
 * setup. FilmDirector owns *when* a transition plays; this module owns *how*
 * it looks, reusing the garden eases and the `garden:burst` particle bus.
 */

import { emitGardenBurst, gsap, getEffectiveMotion } from './motion';
import type { TransitionKind } from './filmScenes';

export interface TransitionOptions {
  /** Element leaving the stage (may be null on the first scene). */
  outgoing: HTMLElement | null;
  /** Element entering the stage. */
  incoming: HTMLElement;
  kind: TransitionKind;
  /** Seconds for the outgoing half (entering runs in parallel-ish). */
  outSeconds?: number;
  inSeconds?: number;
}

export interface TransitionHandle {
  timeline: gsap.core.Timeline;
  kill: () => void;
}

const EASE_OUT = 'gardenReveal';
const EASE_MOVE = 'gardenMove';
const EASE_ENTER = 'gardenEnter';

/** Sensible "settle" reveal for content inside a scene, independent of scroll. */
export function revealSceneContent(scene: HTMLElement, reduced: boolean): void {
  if (reduced) return;
  const targets = gsap.utils.toArray<HTMLElement>(
    '[data-reveal], figure, .ch02-petal-list > li, .ch03-stop-card, .ch04-strip-track > [data-pin-panel]',
    scene
  ).filter((el) => !el.closest('[data-pin], [data-intro]'));

  if (!targets.length) return;
  gsap.fromTo(
    targets,
    { y: 26, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.7,
      ease: EASE_ENTER,
      stagger: 0.06,
      clearProps: 'transform,opacity',
    }
  );
}

/** Emit a small restrained burst from the existing Canvas particle system. */
function burst(variant: 'petals' | 'hearts' | 'wish' | 'epilogue', xRatio = 0.5, yRatio = 0.8): void {
  if (getEffectiveMotion() === 'reduce') return;
  emitGardenBurst(xRatio, yRatio, variant);
}

function resetScene(el: HTMLElement): void {
  gsap.set(el, { clearProps: 'transform,opacity,clipPath,filter,rotation,rotationY,scale' });
}

export function playSceneTransition(opts: TransitionOptions): TransitionHandle {
  const reduced = getEffectiveMotion() === 'reduce';
  const { outgoing, incoming, kind } = opts;
  const outS = opts.outSeconds ?? (reduced ? 0.18 : 0.72);
  const inS = opts.inSeconds ?? (reduced ? 0.18 : 0.85);

  gsap.set(incoming, { visibility: 'visible', opacity: 0, zIndex: 2 });

  const tl = gsap.timeline({
    defaults: { ease: EASE_OUT },
    onComplete: () => {
      resetScene(incoming);
      resetScene(outgoing ?? incoming);
      revealSceneContent(incoming, reduced);
    },
  });

  if (outgoing) {
    gsap.set(outgoing, { zIndex: 1 });
    tl.to(
      outgoing,
      { opacity: 0, duration: outS, ease: EASE_MOVE },
      0
    );
  }

  switch (kind) {
    case 'petal-wipe':
      tl.fromTo(
        incoming,
        { clipPath: 'inset(100% 0% 0% 0%)', y: 18 },
        { clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1, duration: inS },
        0
      );
      tl.call(() => burst('petals', 0.5, 0.86), undefined, 0.15);
      break;

    case 'film-strip-slide':
      tl.fromTo(
        incoming,
        { xPercent: 7, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: inS, ease: EASE_MOVE },
        0
      );
      break;

    case 'polaroid-assembly':
      tl.fromTo(
        incoming,
        { rotation: -2.5, y: 30, scale: 0.965, opacity: 0 },
        { rotation: 0, y: 0, scale: 1, opacity: 1, duration: inS, ease: EASE_ENTER },
        0
      );
      tl.call(() => burst('petals', 0.5, 0.3), undefined, 0.2);
      break;

    case 'memory-scatter':
      tl.fromTo(
        incoming,
        { opacity: 0, scale: 0.98 },
        { opacity: 1, scale: 1, duration: inS, ease: EASE_ENTER },
        0
      );
      break;

    case 'warm-light-leak':
      tl.fromTo(
        incoming,
        { opacity: 0, scale: 1.015 },
        { opacity: 1, scale: 1, duration: inS, ease: EASE_MOVE },
        0
      );
      tl.call(() => burst('wish', 0.5, 0.42), undefined, 0.1);
      break;

    case 'paper-turn':
      tl.fromTo(
        incoming,
        {
          rotationY: 12,
          transformPerspective: 900,
          transformOrigin: 'left center',
          opacity: 0,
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
        { filter: 'blur(14px)', scale: 1.06, opacity: 0.25 },
        {
          filter: 'blur(0px)',
          scale: 1,
          opacity: 1,
          duration: inS,
          ease: EASE_OUT,
          clearProps: 'filter,scale',
        },
        0
      );
      break;

    case 'film-dissolve':
    default:
      tl.fromTo(
        incoming,
        { opacity: 0, scale: 1.028 },
        { opacity: 1, scale: 1, duration: inS, ease: EASE_MOVE },
        0
      );
      break;
  }

  if (outgoing) {
    tl.call(() => {
      gsap.set(outgoing, { visibility: 'hidden', opacity: 0 });
    });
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