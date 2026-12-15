import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  createSoundtrackAudioGraph,
  playSoundtrackAudio,
  setSoundtrackAudioLevel,
  type SoundtrackAudioGraph,
} from '../../lib/soundtrackAudio';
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

  // Try autoplay; browsers that block it get a clear one-tap fallback.
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [soundVolume, setSoundVolume] = useState(0.8);
  const [audioFailed, setAudioFailed] = useState(false);
  const [soundNeedsGesture, setSoundNeedsGesture] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const clockRef = useRef<FilmClock | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioGraphRef = useRef<SoundtrackAudioGraph | null>(null);
  const autoplayAttemptedRef = useRef(false);
  const autoplayPendingRef = useRef(false);
  const soundInteractionRef = useRef(false);
  const lastWheelNavRef = useRef(0);
  const wheelAccumulatorRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const scene = THREE_ACT_SCENES[sceneIndex] ?? THREE_ACT_SCENES[0];
  const soundAvailable = !audioFailed;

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

  useEffect(() => () => {
    audioRef.current?.pause();
    const graph = audioGraphRef.current;
    if (graph) {
      void graph.context.close().catch((error: unknown) => {
        console.error('Could not close the soundtrack audio context.', error);
      });
    }
  }, []);

  const startSoundtrack = useCallback(() => {
    soundInteractionRef.current = true;
    setSoundNeedsGesture(false);

    const audio = audioRef.current;
    if (!audio) {
      console.error('The soundtrack audio element is unavailable.');
      setAudioFailed(true);
      return;
    }

    let graph = audioGraphRef.current;
    if (!graph) {
      try {
        graph = createSoundtrackAudioGraph(audio, soundVolume, soundMuted);
        audioGraphRef.current = graph;
      } catch (error: unknown) {
        console.error('Could not prepare amplified soundtrack playback.', error);
      }
    }

    setSoundtrackAudioLevel(audio, graph, soundVolume, soundMuted);
    if (graph) {
      void graph.context.resume().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          setSoundEnabled(false);
          setSoundNeedsGesture(true);
          return;
        }
        console.error('Could not resume the soundtrack audio context.', error);
        setAudioFailed(true);
        setSoundEnabled(false);
      });
    }

    void playSoundtrackAudio(audio).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setSoundEnabled(false);
        setSoundNeedsGesture(true);
        return;
      }
      console.error('Could not start the soundtrack.', error);
      setAudioFailed(true);
      setSoundEnabled(false);
    });
  }, [soundMuted, soundVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || autoplayAttemptedRef.current) return;

    autoplayAttemptedRef.current = true;
    autoplayPendingRef.current = true;
    setSoundtrackAudioLevel(audio, null, soundVolume, soundMuted);

    void playSoundtrackAudio(audio).then(
      () => {
        autoplayPendingRef.current = false;
        if (soundInteractionRef.current || audio.paused) return;
        setSoundEnabled(true);
        setSoundNeedsGesture(false);
      },
      (error: unknown) => {
        autoplayPendingRef.current = false;
        if (soundInteractionRef.current) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          setSoundNeedsGesture(true);
          return;
        }
        console.error('Could not autoplay the soundtrack.', error);
        setAudioFailed(true);
      }
    );
  }, [soundMuted, soundVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setSoundtrackAudioLevel(audio, audioGraphRef.current, soundVolume, soundMuted);

    if (autoplayPendingRef.current) return;
    if (!soundEnabled || isPaused || audioFailed) {
      audio.pause();
    }
  }, [soundEnabled, soundMuted, soundVolume, audioFailed, hasStarted, isPaused]);

  const handleStartFilm = useCallback(() => {
    setHasStarted(true);
    setIsPaused(false);
    setSceneIndex(0);
    setSoundEnabled(true);
    startSoundtrack();
  }, [startSoundtrack]);

  const handleSkipIntro = useCallback(() => {
    setHasStarted(true);
    setIsPaused(false);
    setSceneIndex(sceneIndexById('fade-to-memories'));
    setSoundEnabled(true);
    startSoundtrack();
  }, [startSoundtrack]);

  const stepSceneManual = useCallback((delta: number) => {
    setHasStarted(true);
    setIsPaused(true); // Per brief: manual selection pauses autoplay until resumed
    audioRef.current?.pause();
    setSceneIndex((prev) =>
      Math.max(0, Math.min(FILM_SCENE_COUNT - 1, prev + delta))
    );
  }, []);

  const handleJumpScene = useCallback((id: string) => {
    const targetIdx = sceneIndexById(id);
    setHasStarted(targetIdx > 0);
    setIsPaused(targetIdx > 0 && targetIdx < FILM_SCENE_COUNT - 1);
    if (targetIdx === 0 || targetIdx < FILM_SCENE_COUNT - 1) {
      audioRef.current?.pause();
    } else if (soundEnabled) {
      startSoundtrack();
    }
    setSceneIndex(targetIdx);
  }, [soundEnabled, startSoundtrack]);

  const handleReplayFilm = useCallback(() => {
    clockRef.current?.stop();
    setSceneIndex(0);
    setIsPaused(false);
    setHasStarted(true);
    if (soundEnabled) startSoundtrack();
  }, [soundEnabled, startSoundtrack]);

  const handleViewMemories = useCallback(() => {
    setHasStarted(true);
    setIsPaused(true);
    setSceneIndex(sceneIndexById('mem-01-beginning'));
    audioRef.current?.pause();
  }, []);

  const handleToggleSound = useCallback(() => {
    soundInteractionRef.current = true;
    setSoundNeedsGesture(false);
    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);
    if (nextEnabled && !isPaused) startSoundtrack();
    else if (!nextEnabled) audioRef.current?.pause();
  }, [soundEnabled, isPaused, startSoundtrack]);

  const handleToggleMute = useCallback(() => {
    soundInteractionRef.current = true;
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    if (audioRef.current) {
      setSoundtrackAudioLevel(audioRef.current, audioGraphRef.current, soundVolume, nextMuted);
    }
  }, [soundMuted, soundVolume]);

  const handleTogglePause = useCallback(() => {
    if (!hasStarted) return;
    if (isPaused) {
      setIsPaused(false);
      if (soundEnabled) startSoundtrack();
    } else {
      setIsPaused(true);
      audioRef.current?.pause();
    }
  }, [hasStarted, isPaused, soundEnabled, startSoundtrack]);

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

      e.preventDefault();
      const rawDelta = e.deltaY || e.deltaX;
      const delta = e.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? rawDelta * 16
        : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? rawDelta * window.innerHeight
          : rawDelta;
      wheelAccumulatorRef.current += Math.max(-100, Math.min(100, delta));

      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumulatorRef.current = 0;
        wheelResetTimerRef.current = null;
      }, 320);

      if (Math.abs(wheelAccumulatorRef.current) < 70) return;

      const now = performance.now();
      if (now - lastWheelNavRef.current < 560) return;

      const forward = wheelAccumulatorRef.current > 0;
      wheelAccumulatorRef.current = 0;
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

    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
      wheelAccumulatorRef.current = 0;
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
      <audio
        ref={audioRef}
        src={storyConfig.audio.src}
        preload="none"
        loop
        data-testid="film-bgm"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onError={(event) => {
          console.error('Could not load the soundtrack.', event.currentTarget.error);
          setAudioFailed(true);
          setSoundEnabled(false);
        }}
      />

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
        soundNeedsGesture={soundNeedsGesture}
        onTogglePause={handleTogglePause}
        onPrev={() => stepSceneManual(-1)}
        onNext={() => stepSceneManual(1)}
        onSkipIntro={handleSkipIntro}
        onJumpScene={handleJumpScene}
        onCyclePace={handleCyclePace}
        onToggleMotion={onToggleMotion}
        onToggleSound={handleToggleSound}
        onToggleMute={handleToggleMute}
        onVolumeChange={(v) => {
          setSoundVolume(v);
          if (audioRef.current) {
            setSoundtrackAudioLevel(audioRef.current, audioGraphRef.current, v, soundMuted);
          }
          if (v > 0 && soundMuted) {
            setSoundMuted(false);
            if (audioRef.current) {
              setSoundtrackAudioLevel(audioRef.current, audioGraphRef.current, v, false);
            }
          }
        }}
        onOpenArchive={onOpenArchive}
      />
    </section>
  );
}
