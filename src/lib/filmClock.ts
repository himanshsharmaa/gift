/**
 * FilmClock — the single centralized scene clock for the cinematic film.
 *
 * One rAF loop per playing scene, driven by requestAnimationFrame so it never
 * competes with the GSAP ticker (which owns Lenis). It is visibility-aware:
 * a hidden tab stops the clock instead of racing forward.
 */

export interface FilmClockHandlers {
  /** Called every frame while playing: elapsed ms and total ms. */
  onProgress?: (elapsedMs: number, totalMs: number) => void;
  /** Called once when the scene duration is reached. */
  onComplete?: () => void;
}

const MAX_FRAME_MS = 250;

export class FilmClock {
  private rafId = 0;
  private lastFrame = 0;
  private elapsed = 0;
  private total = 0;
  private running = false;
  private handlers: FilmClockHandlers;

  constructor(handlers: FilmClockHandlers = {}) {
    this.handlers = handlers;
  }

  get isRunning(): boolean {
    return this.running;
  }

  get elapsedMs(): number {
    return this.elapsed;
  }

  /** Arm the clock for a scene. `totalMs <= 0` means "waits for the user". */
  arm(totalMs: number): void {
    this.stop();
    this.total = Math.max(0, totalMs);
    this.elapsed = 0;
    if (this.total > 0) {
      this.handlers.onProgress?.(0, this.total);
    }
  }

  start(totalMs?: number): void {
    if (typeof totalMs === 'number') {
      this.arm(totalMs);
    }
    if (this.total <= 0 || this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    this.tick();
  }

  pause(): void {
    if (!this.running) return;
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  resume(): void {
    if (this.running || this.total <= 0) return;
    this.running = true;
    this.lastFrame = performance.now();
    this.tick();
  }

  stop(): void {
    this.pause();
    this.elapsed = 0;
  }

  private tick = (): void => {
    if (!this.running) return;
    const now = performance.now();
    const dt = Math.min(MAX_FRAME_MS, now - this.lastFrame);
    this.lastFrame = now;

    if (!this.isBlocked()) {
      this.elapsed += dt;
      if (this.elapsed >= this.total) {
        this.elapsed = this.total;
        this.running = false;
        this.rafId = 0;
        this.handlers.onProgress?.(this.total, this.total);
        this.handlers.onComplete?.();
        return;
      }
      this.handlers.onProgress?.(this.elapsed, this.total);
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  private isBlocked(): boolean {
    return typeof document !== 'undefined' && document.hidden;
  }
}