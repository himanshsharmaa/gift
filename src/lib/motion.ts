import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

const STORE_KEY = 'garden-motion';

export type MotionState = 'full' | 'reduce';

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let mainMatchMedia: gsap.MatchMedia | null = null;
let pausedDecorative = false;

export function isOsReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function getSavedMotionPref(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}

export function getEffectiveMotion(): MotionState {
  if (isOsReducedMotion() || getSavedMotionPref() === 'reduce' || pausedDecorative) {
    return 'reduce';
  }
  return 'full';
}

export function syncMotionAttribute(announce = true): MotionState {
  if (typeof document === 'undefined') return 'full';
  const next = getEffectiveMotion();
  const root = document.documentElement;
  const changed = root.dataset.motion !== next;
  root.dataset.motion = next;
  root.classList.toggle('motion-ok', next === 'full');
  if (changed && announce) {
    window.dispatchEvent(new CustomEvent('garden:motionchange', { detail: next }));
  }
  return next;
}

export function setMotionPreference(next: MotionState): MotionState {
  if (typeof window === 'undefined') return 'full';
  try {
    if (next === 'reduce') {
      localStorage.setItem(STORE_KEY, 'reduce');
      pausedDecorative = true;
    } else {
      localStorage.removeItem(STORE_KEY);
      pausedDecorative = false;
    }
  } catch {
    pausedDecorative = next === 'reduce';
  }
  const state = syncMotionAttribute(true);
  ScrollTrigger.refresh();
  return state;
}

export type GardenCanvasMode = 'ambient' | 'after-rain' | 'sunset' | 'darkroom' | 'tunnel';

export function setGardenMode(mode: GardenCanvasMode): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('garden:mode', { detail: mode }));
}

export function emitGardenBurst(
  xRatio: number,
  yRatio: number,
  variant: 'petals' | 'hearts' | 'wish' | 'epilogue' = 'petals'
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('garden:burst', {
      detail: { xRatio, yRatio, variant },
    })
  );
}

export function getLenisInstance(): Lenis | null {
  return activeLenis;
}

export function pauseSmoothScroll(): void {
  activeLenis?.stop();
}

export function resumeSmoothScroll(): void {
  activeLenis?.start();
}

export function scrollToTarget(
  target: string | number | HTMLElement,
  opts: { offset?: number; immediate?: boolean; duration?: number } = {}
): void {
  if (typeof window === 'undefined') return;
  const reduced = getEffectiveMotion() === 'reduce';
  if (activeLenis && !reduced) {
    activeLenis.scrollTo(target, {
      offset: opts.offset ?? 0,
      immediate: opts.immediate ?? false,
      duration: opts.duration ?? 1.15,
    });
    return;
  }
  let top: number;
  if (typeof target === 'number') {
    top = target;
  } else {
    const el =
      typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    top = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0);
  }
  window.scrollTo({ top, behavior: 'auto' });
}

export function registerCustomEases(): void {
  const cs = getComputedStyle(document.documentElement);
  const defs: Array<[string, string, string]> = [
    ['gardenMicro', '--ease-out-cubic', '.33,1,.68,1'],
    ['gardenEnter', '--ease-out-quart', '.25,1,.5,1'],
    ['gardenReveal', '--ease-out-expo', '.16,1,.3,1'],
    ['gardenExit', '--ease-in-cubic', '.32,0,.67,0'],
    ['gardenMove', '--ease-in-out-quart', '.76,0,.24,1'],
    ['gardenAmbient', '--ease-in-out-sine', '.37,0,.63,1'],
  ];
  for (const [name, prop, fallback] of defs) {
    const raw = cs.getPropertyValue(prop);
    const match = raw.match(/cubic-bezier\(([^)]+)\)/);
    CustomEase.create(name, match ? match[1].replace(/\s+/g, '') : fallback);
  }
}

export function startSmoothScroll(): () => void {
  if (activeLenis) return () => {};
  const lenis = new Lenis({
    lerp: 0.075,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    syncTouch: false,
    anchors: true,
    stopInertiaOnNavigate: true,
    autoRaf: false,
    respectReducedMotion: true,
  });
  activeLenis = lenis;

  const onScroll = (e: Lenis) => {
    ScrollTrigger.update();
    window.dispatchEvent(
      new CustomEvent('garden:scroll', {
        detail: { velocity: e.velocity, scroll: e.scroll, progress: e.progress },
      })
    );
  };
  lenis.on('scroll', onScroll);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  tickerCallback = tick;
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    gsap.ticker.lagSmoothing(500, 33);
    lenis.off('scroll', onScroll);
    lenis.destroy();
    activeLenis = null;
  };
}

export function setupMatchMediaLifecycle(setupFull: () => (() => void) | void): () => void {
  if (typeof window === 'undefined') return () => {};
  ScrollTrigger.config({ ignoreMobileResize: true });
  registerCustomEases();
  syncMotionAttribute(false);

  const rebuild = () => {
    mainMatchMedia?.revert();
    const mm = gsap.matchMedia();
    mainMatchMedia = mm;

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (getEffectiveMotion() === 'reduce') {
        document.documentElement.setAttribute('data-intro-owned', '');
        return;
      }
      const stopLenis = startSmoothScroll();
      const cleanupFull = setupFull();
      return () => {
        if (typeof cleanupFull === 'function') cleanupFull();
        stopLenis();
      };
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      document.documentElement.setAttribute('data-intro-owned', '');
    });
  };

  rebuild();

  const onMotionChange = () => {
    rebuild();
    ScrollTrigger.refresh();
  };
  const osQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onOsChange = () => {
    syncMotionAttribute(true);
  };

  window.addEventListener('garden:motionchange', onMotionChange);
  osQuery.addEventListener('change', onOsChange);

  const onFonts = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(onFonts);

  return () => {
    window.removeEventListener('garden:motionchange', onMotionChange);
    osQuery.removeEventListener('change', onOsChange);
    mainMatchMedia?.revert();
    mainMatchMedia = null;
  };
}

export { gsap, ScrollTrigger, SplitText };
