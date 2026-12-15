import { useEffect, useState } from 'react';
import {
  FILM_CHAPTER_STOPS,
  FILM_SCENE_COUNT,
  getActLabel,
  type FilmScene,
} from '../../lib/filmScenes';
import type { MotionState } from '../../lib/motion';
import { storyConfig } from '../../data/storyConfig';

export type FilmPace = 'slow' | 'normal' | 'brisk';

export interface FilmControlsProps {
  scene: FilmScene;
  sceneIndex: number;
  hasStarted: boolean;
  isPaused: boolean;
  progressFillRef: React.RefObject<HTMLDivElement | null>;
  pace: FilmPace;
  motionState: MotionState;
  soundEnabled: boolean;
  soundMuted: boolean;
  soundVolume: number;
  soundAvailable: boolean;
  soundNeedsGesture: boolean;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSkipIntro: () => void;
  onJumpScene: (sceneId: string) => void;
  onCyclePace: () => void;
  onToggleMotion: () => void;
  onToggleSound: () => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
  onOpenArchive: () => void;
}

export function FilmControls({
  scene,
  sceneIndex,
  hasStarted,
  isPaused,
  progressFillRef,
  pace,
  motionState,
  soundEnabled,
  soundMuted,
  soundVolume,
  soundAvailable,
  soundNeedsGesture,
  onTogglePause,
  onPrev,
  onNext,
  onSkipIntro,
  onJumpScene,
  onCyclePace,
  onToggleMotion,
  onToggleSound,
  onToggleMute,
  onVolumeChange,
  onOpenArchive,
}: FilmControlsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOpen, setSoundOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen && !soundOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSoundOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, soundOpen]);

  const isDarkStage = scene.act !== 'act-1' && scene.act !== 'act-3';
  const baseProgress = Math.round(((sceneIndex + 0.02) / Math.max(1, FILM_SCENE_COUNT)) * 100);

  const paceLabel =
    pace === 'slow' ? 'Pace: Slow' : pace === 'brisk' ? 'Pace: Brisk' : 'Pace: 1×';

  return (
    <div className={`film-chrome ${isDarkStage ? 'film-chrome--dark' : 'film-chrome--light'}`}>
      {/* Top Whisper Header */}
      <header className="film-topbar" aria-label="Film controls and navigation">
        <div className="film-topbar__left">
          <button
            type="button"
            className="film-pill film-pill--act"
            aria-expanded={menuOpen}
            aria-controls="film-chapter-menu"
            onClick={() => {
              setMenuOpen((v) => !v);
              setSoundOpen(false);
            }}
          >
            <span className="film-pill__dot" aria-hidden="true" />
            <span className="film-label-full">{getActLabel(scene.act)}</span>
            <span className="film-label-short">
              {scene.act === 'act-1'
                ? 'Act I'
                : scene.act === 'act-3'
                  ? 'Act III'
                  : scene.act === 'act-2'
                    ? 'Act II'
                    : 'Break'}
            </span>
            <span aria-hidden="true">{menuOpen ? '▴' : '▾'}</span>
          </button>

          {menuOpen && (
            <div
              id="film-chapter-menu"
              className="film-popover film-popover--left"
              role="dialog"
              aria-label="Jump to film scene"
            >
              <p className="film-popover__heading">Chapters & Acts</p>
              <ul className="film-menu-list">
                {FILM_CHAPTER_STOPS.map((stop) => (
                  <li key={stop.id}>
                    <button
                      type="button"
                      className={`film-menu-btn ${scene.id === stop.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setMenuOpen(false);
                        onJumpScene(stop.id);
                      }}
                    >
                      {stop.label}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="film-popover__divider" />
              <button
                type="button"
                className="film-menu-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenArchive();
                }}
              >
                Browse Full Scrapbook Index ↗
              </button>
            </div>
          )}
        </div>

        <div className="film-topbar__right">
          {hasStarted && scene.act === 'act-2' && (
            <button
              type="button"
              className="film-pill"
              onClick={onCyclePace}
              aria-label="Adjust automatic film pace"
            >
              <span className="film-label-full">{paceLabel}</span>
              <span className="film-label-short">
                {pace === 'slow' ? 'Slow' : pace === 'brisk' ? 'Brisk' : '1×'}
              </span>
            </button>
          )}

          {/* Soundtrack Audio Popover */}
          <div className="film-sound-wrap">
            <button
              type="button"
              className="film-pill"
              aria-expanded={soundOpen}
              aria-label="Soundtrack controls"
              onClick={() => {
                setSoundOpen((v) => !v);
                setMenuOpen(false);
              }}
            >
              <span aria-hidden="true">{soundEnabled && !soundMuted ? '♪' : '♪̸'}</span>
              <span className="film-label-full">
                {!soundEnabled
                  ? soundNeedsGesture ? 'Tap for music' : 'Sound Off'
                  : soundMuted ? 'Muted' : 'Sound On'}
              </span>
              <span className="film-label-short">
                {!soundEnabled
                  ? soundNeedsGesture ? 'Tap' : 'Off'
                  : soundMuted ? 'Muted' : 'On'}
              </span>
            </button>

            {soundOpen && (
              <div
                className="film-popover film-popover--right"
                role="dialog"
                aria-label="Romantic soundtrack mixer"
              >
                <p className="film-popover__heading">Soundtrack</p>
                <div className="film-sound-row">
                  <button
                    type="button"
                    className="film-menu-btn"
                    onClick={onToggleSound}
                  >
                    {soundEnabled ? 'Turn Sound Off' : 'Enable Sound'}
                  </button>
                  {soundEnabled && (
                    <button
                      type="button"
                      className="film-menu-btn"
                      onClick={onToggleMute}
                    >
                      {soundMuted ? 'Unmute' : 'Mute'}
                    </button>
                  )}
                </div>

                {soundEnabled && (
                  <label className="film-volume-label">
                    <span>Volume ({Math.round(soundVolume * 100)}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={soundMuted ? 0 : soundVolume}
                      onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    />
                  </label>
                )}

                <p className="film-audio-hint">
                  {soundNeedsGesture && !soundEnabled &&
                    'Your browser blocked autoplay. Select Enable Sound to start the music. '}
                  {soundAvailable
                    ? (
                      <>
                        Music: <a href={storyConfig.audio.sourceUrl} target="_blank" rel="noreferrer">
                          “{storyConfig.audio.title}” by {storyConfig.audio.artist}
                        </a>{' '}
                        ({storyConfig.audio.license}).{' '}
                        <a href={storyConfig.audio.youtubeUrl} target="_blank" rel="noreferrer">
                          Listen on YouTube
                        </a>
                      </>
                    )
                    : 'The soundtrack could not be played in this browser. You can still enjoy the film silently.'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            className="film-pill"
            data-motion-toggle
            aria-pressed={motionState === 'reduce'}
            onClick={onToggleMotion}
          >
            <span className="film-label-full">
              {motionState === 'reduce' ? 'Enable motion' : 'Pause motion'}
            </span>
            <span className="film-label-short">
              {motionState === 'reduce' ? 'Motion+' : 'Calm'}
            </span>
          </button>
        </div>
      </header>

      {/* Bottom Whisper Transport & Hairline Progress (shown cleanly once film starts or past Act I idle) */}
      {(hasStarted || scene.act !== 'act-1') && (
        <div
          className="film-transport-dock"
          role="region"
          aria-label="Film playback transport"
        >
          <div className="film-transport-meta">
            <span className="film-transport-scene">
              {scene.act === 'act-2'
                ? `${scene.chapterNumeral} · ${scene.chapterTitle}`
                : scene.chapterTitle}
            </span>
          </div>

          <div className="film-transport-buttons">
            <button
              type="button"
              className="film-pill"
              disabled={sceneIndex <= 0}
              onClick={onPrev}
              aria-label="Previous film scene"
            >
              ← Prev
            </button>

            {scene.duration > 0 && (
              <button
                type="button"
                className="film-pill film-pill--accent"
                onClick={onTogglePause}
                aria-pressed={isPaused}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            )}

            {scene.act === 'act-1' && (
              <button
                type="button"
                className="film-pill"
                onClick={onSkipIntro}
              >
                Skip intro →
              </button>
            )}

            {scene.act !== 'act-1' && sceneIndex < FILM_SCENE_COUNT - 1 && (
              <button
                type="button"
                className="film-pill"
                onClick={onNext}
                aria-label="Next film scene"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Whisper-thin hairline progress bar along bottom viewport edge (updated outside React state via ref) */}
      <div
        className="film-progress-track"
        role="progressbar"
        aria-label="Film progression"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={baseProgress}
      >
        <div
          ref={progressFillRef}
          className="film-progress-fill"
          style={{ width: `${baseProgress}%` }}
        />
      </div>
    </div>
  );
}
