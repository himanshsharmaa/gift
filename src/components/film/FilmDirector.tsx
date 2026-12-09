import { useCallback, useEffect, useRef, useState } from 'react';
import { HAS_ROMANTIC_AUDIO } from '../../data/audioFlag';
import type { Memory } from '../../data/memories';
import { storyConfig } from '../../data/storyConfig';
import { FilmClock } from '../../lib/filmClock';
import {
  FILM_SCENE_COUNT,
  THREE_ACT_SCENES,
  sceneIndexById,
} from '../../lib/filmScenes';
import {
  getEffectiveMotion,
  setGardenMode,
  type MotionState,
} from '../../lib/motion';
import { BlackoutCurtain } from './BlackoutCurtain';
import { EndingAct } from './EndingAct';
import { FilmControls, type FilmPace } from './FilmControls';
import { MemoryAct } from './MemoryAct';
import { OpeningAct } from './OpeningAct';

interface FilmDirectorProps {
  motionState: MotionState;
  lightboxOpen: boolean;
  onToggleMotion: () => void;
  onSelectMemory: (memory: Memory, triggerEl: HTMLElement) => void;
  onOpenArchive: () => void;
}

const PACE_MULTIPLIER: Record<FilmPace, number> = {
  slow: 1.35,
  normal: 1,
  brisk: 0.72,
};

export function FilmDirector({
  motionState,
  lightboxOpen,
  onToggleMotion,
  onSelectMemory,
  onOpenArchive,
}: FilmDirectorProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [pace, setPace] = useState<FilmPace>('normal');

  // Soundtrack audio state — zero auto-play prior to interaction, silent-safe fallback
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [soundVolume, setSoundVolume] = useState(0.55);
  const [audioFailed, setAudioFailed] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const clockRef = useRef<FilmClock | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastWheelNavRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const scene = THREE_ACT_SCENES[sceneIndex] ?? THREE_ACT_SCENES[0];
  const hasConfiguredAudio = Boolean(
    HAS_ROMANTIC_AUDIO && storyConfig.audio.enabled && storyConfig.audio.src.trim()
  );
  const soundAvailable = hasConfiguredAudio && !audioFailed;

  const paceMultiplier = PACE_MULTIPLIER[pace];
  const effectiveDurationSec =
    scene.duration > 0
      ? (motionState === 'reduce'
          ? Math.max(scene.act === 'fade-1' || scene.act === 'fade-2' ? 1.8 : 4.5, scene.duration * 0.65)
          : scene.duration * paceMultiplier)
      : 0;

  // Keep Canvas 2D atmosphere synchronized per Act & Tunnel emergence scene
  useEffect(() => {
    if (scene.act === 'act-1') {
      setGardenMode('after-rain');
    } else if (scene.act === 'act-3') {
      setGardenMode('sunset');
    } else if (scene.id === 'mem-01-beginning') {
      // Carry the pink-gold spiral vortex from fade-1 directly behind the first emerging photograph
      setGardenMode('tunnel');
    } else if (scene.act === 'fade-1') {
      // Fade 1 enters in blackout darkness before BlackoutCurtain awakens 'tunnel'
      setGardenMode('darkroom');
    } else {
      setGardenMode('darkroom');
    }

    return () => {
      setGardenMode('ambient');
    };
  }, [scene.act, scene.id]);

  // Single centralized FilmClock instance (no per-frame React state)
  useEffect(() => {
    const clock = new FilmClock({
      onProgress: (elapsedMs, totalMs) => {
        const fillEl = progressFillRef.current;
        if (!fillEl || totalMs <= 0) return;
        const frac = Math.min(1, Math.max(0, elapsedMs / totalMs));
        const pct = ((sceneIndex + frac) / Math.max(1, FILM_SCENE_COUNT)) * 100;
        fillEl.style.width = `${pct.toFixed(2)}%`;
      },
      onComplete: () => {
        setSceneIndex((prev) => {
          if (prev + 1 < FILM_SCENE_COUNT) return prev + 1;
          return prev;
        });
      },
    });
    clockRef.current = clock;
    return () => {
      clock.stop();
      clockRef.current = null;
    };
  }, [sceneIndex]);

  // Arm / start / pause / resume FilmClock whenever scene or playback state changes
  useEffect(() => {
    const clock = clockRef.current;
    if (!clock) return;

    const fillEl = progressFillRef.current;
    const basePct = ((sceneIndex + (scene.isFinale ? 1 : 0.02)) / Math.max(1, FILM_SCENE_COUNT)) * 100;
    if (fillEl) {
      fillEl.style.width = `${basePct.toFixed(2)}%`;
    }

    if (!hasStarted || effectiveDurationSec <= 0 || isPaused || lightboxOpen) {
      clock.pause();
      return;
    }

    const totalMs = Math.round(effectiveDurationSec * 1000);
    if (clock.elapsedMs > 0 && clock.elapsedMs < totalMs) {
      clock.resume();
    } else {
      clock.start(totalMs);
    }
  }, [sceneIndex, scene.isFinale, hasStarted, isPaused, lightboxOpen, effectiveDurationSec]);

  // Audio playback & tab-visibility coordination
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !soundAvailable) return;

    audio.volume = soundMuted ? 0 : soundVolume;
    audio.muted = soundMuted;

    if (soundEnabled && hasStarted && !isPaused && !document.hidden) {
      audio.play().catch(() => {
        // Fallback silently if browser policy or missing stream interrupts
      });
    } else {
      audio.pause();
    }
  }, [soundEnabled, soundMuted, soundVolume, soundAvailable, hasStarted, isPaused]);

  useEffect(() => {
    const audioEl = audioRef.current;
    const onVis = () => {
      const activeAudio = audioRef.current ?? audioEl;
      if (document.hidden) {
        activeAudio?.pause();
      } else if (activeAudio && soundAvailable && soundEnabled && !soundMuted && hasStarted && !isPaused) {
        activeAudio.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (audioEl) {
        audioEl.pause();
        audioEl.currentTime = 0;
      }
    };
  }, [soundAvailable, soundEnabled, soundMuted, hasStarted, isPaused]);

  const handleStartFilm = useCallback(() => {
    setHasStarted(true);
    setIsPaused(false);
    setSceneIndex(0);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setHasStarted(true);
    setIsPaused(false);
    setSceneIndex(sceneIndexById('fade-to-memories'));
  }, []);

  const stepSceneManual = useCallback((delta: number) => {
    setHasStarted(true);
    setIsPaused(true); // Per brief: manual selection pauses autoplay until resumed
    setSceneIndex((prev) =>
      Math.max(0, Math.min(FILM_SCENE_COUNT - 1, prev + delta))
    );
  }, []);

  const handleJumpScene = useCallback((id: string) => {
    const targetIdx = sceneIndexById(id);
    setHasStarted(targetIdx > 0);
    setIsPaused(targetIdx > 0 && targetIdx < FILM_SCENE_COUNT - 1);
    setSceneIndex(targetIdx);
  }, []);

  const handleReplayFilm = useCallback(() => {
    clockRef.current?.stop();
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    setSceneIndex(0);
    setIsPaused(false);
    setHasStarted(true);
  }, []);

  const handleViewMemories = useCallback(() => {
    setHasStarted(true);
    setIsPaused(true);
    setSceneIndex(sceneIndexById('mem-01-beginning'));
  }, []);

  const handleTogglePause = useCallback(() => {
    if (!hasStarted) return;
    setIsPaused((p) => !p);
  }, [hasStarted]);

  const handleCyclePace = useCallback(() => {
    setPace((p) => (p === 'normal' ? 'slow' : p === 'slow' ? 'brisk' : 'normal'));
  }, []);

  // Hybrid wheel / trackpad & keyboard navigation
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (lightboxOpen) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.ending-letter-sheet, .film-popover')) return;

      const mag = Math.max(Math.abs(e.deltaY), Math.abs(e.deltaX));
      if (mag < 26) return;

      const now = performance.now();
      if (now - lastWheelNavRef.current < 720) return;

      const forward = e.deltaY > 0 || e.deltaX > 0;
      if (forward && sceneIndex < FILM_SCENE_COUNT - 1) {
        lastWheelNavRef.current = now;
        stepSceneManual(1);
      } else if (!forward && sceneIndex > 0) {
        lastWheelNavRef.current = now;
        stepSceneManual(-1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'ArrowRight' && sceneIndex < FILM_SCENE_COUNT - 1) {
        e.preventDefault();
        stepSceneManual(1);
      } else if (e.key === 'ArrowLeft' && sceneIndex > 0) {
        e.preventDefault();
        stepSceneManual(-1);
      } else if (e.key === ' ' && hasStarted && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        handleTogglePause();
      }
    };

    el.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, sceneIndex, hasStarted, stepSceneManual, handleTogglePause]);

  return (
    <section
      id="chapter-00"
      ref={stageRef}
      className="film-theater"
      data-chapter="chapter-00"
      aria-labelledby="cover-title"
      onTouchStart={(e) => {
        const t = e.target as HTMLElement | null;
        if (t?.closest('input[type="range"], .ending-letter-sheet, .film-popover')) {
          touchStartRef.current = null;
          return;
        }
        const pt = e.changedTouches[0];
        if (pt) touchStartRef.current = { x: pt.clientX, y: pt.clientY };
      }}
      onTouchEnd={(e) => {
        if (!touchStartRef.current || lightboxOpen) return;
        const pt = e.changedTouches[0];
        if (!pt) return;
        const dx = pt.clientX - touchStartRef.current.x;
        const dy = pt.clientY - touchStartRef.current.y;
        touchStartRef.current = null;

        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0 && sceneIndex < FILM_SCENE_COUNT - 1) stepSceneManual(1);
          else if (dx > 0 && sceneIndex > 0) stepSceneManual(-1);
        } else if (Math.abs(dy) > 58 && Math.abs(dy) > Math.abs(dx)) {
          if (dy < 0 && sceneIndex < FILM_SCENE_COUNT - 1) stepSceneManual(1);
          else if (dy > 0 && sceneIndex > 0) stepSceneManual(-1);
        }
      }}
    >
      {/* Continuous Soundtrack Audio (attached ONLY after visitor turns sound ON) */}
      {soundEnabled && soundAvailable && (
        <audio
          ref={audioRef}
          src={storyConfig.audio.src}
          preload="none"
          loop
          onError={() => setAudioFailed(true)}
        />
      )}

      {/* Visually hidden live announcer */}
      <div className="sr-only" aria-live="polite">
        {scene.chapterTitle} — {scene.quote}
      </div>

      {/* Authoritative Act Stage */}
      <div className="film-stage-viewport">
        {scene.act === 'act-1' && (
          <OpeningAct
            hasStarted={hasStarted}
            isPaused={isPaused || getEffectiveMotion() === 'reduce'}
            durationSec={effectiveDurationSec || storyConfig.film.sceneDurationsSec.opening}
            onStartFilm={handleStartFilm}
          />
        )}

        {(scene.act === 'fade-1' || scene.act === 'fade-2') && (
          <BlackoutCurtain
            key={scene.id}
            variant={scene.act}
            title={scene.quote}
            durationSec={effectiveDurationSec || 4}
            isPaused={isPaused}
          />
        )}

        {scene.act === 'act-2' && (
          <MemoryAct
            key={scene.id}
            scene={scene}
            isPaused={isPaused}
            onPauseForInteraction={() => setIsPaused(true)}
            onSelectMemory={onSelectMemory}
          />
        )}

        {scene.act === 'act-3' && (
          <EndingAct
            isPaused={isPaused}
            onSelectMemory={onSelectMemory}
            onReplayFilm={handleReplayFilm}
            onViewMemories={handleViewMemories}
            onOpenArchive={onOpenArchive}
          />
        )}
      </div>

      {/* Minimal Floating Cinema HUD & Transport */}
      <FilmControls
        scene={scene}
        sceneIndex={sceneIndex}
        hasStarted={hasStarted}
        isPaused={isPaused}
        progressFillRef={progressFillRef}
        pace={pace}
        motionState={motionState}
        soundEnabled={soundEnabled}
        soundMuted={soundMuted}
        soundVolume={soundVolume}
        soundAvailable={soundAvailable}
        onTogglePause={handleTogglePause}
        onPrev={() => stepSceneManual(-1)}
        onNext={() => stepSceneManual(1)}
        onSkipIntro={handleSkipIntro}
        onJumpScene={handleJumpScene}
        onCyclePace={handleCyclePace}
        onToggleMotion={onToggleMotion}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onToggleMute={() => setSoundMuted((m) => !m)}
        onVolumeChange={(v) => {
          setSoundVolume(v);
          if (v > 0 && soundMuted) setSoundMuted(false);
        }}
        onOpenArchive={onOpenArchive}
      />
    </section>
  );
}
