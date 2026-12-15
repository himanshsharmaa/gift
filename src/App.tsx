import { useEffect, useRef, useState } from 'react';
import { HAS_ROMANTIC_AUDIO } from './data/audioFlag';
import { storyConfig } from './data/storyConfig';
import { memories, type Memory } from './data/memories';
import {
  getEffectiveMotion,
  gsap,
  registerCustomEases,
  ScrollTrigger,
  SplitText,
  scrollToTarget,
  setMotionPreference,
  setupMatchMediaLifecycle,
  syncMotionAttribute,
  type MotionState,
} from './lib/motion';
import { MemoryGardenCanvas } from './components/MemoryGardenCanvas';
import { ChapterNav, type ChapterNavItem } from './components/ChapterNav';
import { Chapter00Cover } from './components/Chapter00Cover';
import { Chapter01OnceUpon } from './components/Chapter01OnceUpon';
import { Chapter02LittleThings } from './components/Chapter02LittleThings';
import { Chapter03OurWorld } from './components/Chapter03OurWorld';
import { Chapter04DaysWeKeep } from './components/Chapter04DaysWeKeep';
import { Chapter05Birthday } from './components/Chapter05Birthday';
import { Chapter06LastBirthday } from './components/Chapter06LastBirthday';
import { Chapter07Letter } from './components/Chapter07Letter';
import { Chapter08Epilogue } from './components/Chapter08Epilogue';
import { MemoryLightbox } from './components/MemoryLightbox';
import { FilmDirector } from './components/film/FilmDirector';
import {
  createSoundtrackAudioGraph,
  playSoundtrackAudio,
  setSoundtrackAudioLevel,
  type SoundtrackAudioGraph,
} from './lib/soundtrackAudio';

const NAV_ITEMS: ChapterNavItem[] = [
  { id: 'chapter-00', numeral: '00', label: 'Opening' },
  { id: 'chapter-01', numeral: '01', label: 'Once Upon a Time' },
  { id: 'chapter-02', numeral: '02', label: 'The Little Things' },
  { id: 'chapter-03', numeral: '03', label: 'Our Little World' },
  { id: 'chapter-04', numeral: '04', label: 'Days We Keep' },
  { id: 'chapter-05', numeral: '05', label: 'Birthday' },
  { id: 'chapter-06', numeral: '06', label: 'Last College Bday' },
  { id: 'chapter-07', numeral: '07', label: 'A Letter' },
  { id: 'chapter-08', numeral: '08', label: 'Epilogue' },
];

type ExperienceMode = 'ssr-initial' | 'cinema' | 'archive';

export function App() {
  const [motionState, setMotionState] = useState<MotionState>(() =>
    typeof window !== 'undefined' ? getEffectiveMotion() : 'full'
  );
  // Matches SSR initial HTML (`ssr-initial`) cleanly, then promotes into `cinema` or `archive` on mount
  const [experienceMode, setExperienceMode] = useState<ExperienceMode>('ssr-initial');
  const [activeChapter, setActiveChapter] = useState('chapter-00');
  const [lightboxMemory, setLightboxMemory] = useState<Memory | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioGraphRef = useRef<SoundtrackAudioGraph | null>(null);

  const hasArchiveAudio = Boolean(
    HAS_ROMANTIC_AUDIO && storyConfig.audio.enabled && storyConfig.audio.src.trim()
  );

  // Sync hydration, motion attribute, and pick initial interactive experience mode cleanly
  useEffect(() => {
    document.documentElement.classList.add('js-hydrated');
    registerCustomEases();
    syncMotionAttribute(false);

    const sync = () => setMotionState(getEffectiveMotion());
    const osQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onOsChange = () => syncMotionAttribute(true);

    window.addEventListener('garden:motionchange', sync);
    osQuery.addEventListener('change', onOsChange);

    const raf = window.requestAnimationFrame(() => {
      const hash = window.location.hash;
      const params = new URLSearchParams(window.location.search);
      const wantsArchive =
        params.get('view') === 'archive' ||
        Boolean(hash && hash !== '#chapter-00' && hash !== '#main');
      setExperienceMode(wantsArchive ? 'archive' : 'cinema');
    });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('garden:motionchange', sync);
      osQuery.removeEventListener('change', onOsChange);
    };
  }, []);

  useEffect(() => {
    if (experienceMode === 'archive') return;

    const graph = audioGraphRef.current;
    if (!graph) return;
    audioGraphRef.current = null;
    void graph.context.close().catch((error: unknown) => {
      console.error('Could not close the archive soundtrack audio context.', error);
    });
  }, [experienceMode]);

  useEffect(() => {
    if (experienceMode === 'archive') return;

    const graph = audioGraphRef.current;
    if (!graph) return;
    audioGraphRef.current = null;
    void graph.context.close().catch((error: unknown) => {
      console.error('Could not close the archive soundtrack audio context.', error);
    });
  }, [experienceMode]);

  useEffect(() => {
    if (experienceMode !== 'archive' || !hasArchiveAudio) return;
    const audio = audioRef.current;
    if (!audio) return;

    setSoundtrackAudioLevel(audio, null, 0.8, false);
    void playSoundtrackAudio(audio)
      .then(() => {
        if (!audio.paused) setAudioPlaying(true);
      })
      .catch((error: unknown) => {
        if (
          error instanceof DOMException &&
          (error.name === 'AbortError' || error.name === 'NotAllowedError')
        ) {
          return;
        }
        console.error('Could not autoplay the archive soundtrack.', error);
      });

    return () => {
      audio.pause();
      setAudioPlaying(false);
    };
  }, [experienceMode, hasArchiveAudio]);

  // Archive mode GSAP + ScrollTrigger + Lenis lifecycle (only runs when Archive view is active)
  useEffect(() => {
    if (experienceMode !== 'archive') return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-chapter');
            if (id) setActiveChapter(id);
          }
        }
      },
      { rootMargin: '-38% 0px -45% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));

    const cleanupMotion = setupMatchMediaLifecycle(() => {
      const root = document.documentElement;
      root.setAttribute('data-intro-owned', '');

      // 1. Desktop-only sticky horizontal film strip (zero layout shift)
      const pinCleanups: Array<() => void> = [];
      const isDesktopPin = window.matchMedia('(min-width: 64em)').matches;
      if (isDesktopPin) {
        gsap.utils.toArray<HTMLElement>('[data-pin="horizontal"]').forEach((outer) => {
          const stage = outer.querySelector<HTMLElement>('.ch04-strip-section');
          const track = outer.querySelector<HTMLElement>('[data-pin-track]');
          if (!stage || !track) return;
          outer.classList.add('is-pinned');
          const distance = () => Math.max(0, track.scrollWidth - stage.clientWidth + 24);
          if (distance() > 24) {
            const tween = gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: {
                trigger: outer,
                start: 'top 10%',
                end: 'bottom 90%',
                scrub: true,
                invalidateOnRefresh: true,
                refreshPriority: 1,
              },
            });

            const onFocus = (e: FocusEvent) => {
              const panel = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-pin-panel]');
              const st = tween.scrollTrigger;
              if (!panel || !st) return;
              const d = distance();
              const x = gsap.utils.clamp(
                0,
                d,
                panel.offsetLeft - (stage.clientWidth - panel.offsetWidth) / 2
              );
              scrollToTarget(st.start + (d ? (x / d) * (st.end - st.start) : 0), {
                immediate: true,
              });
            };
            track.addEventListener('focusin', onFocus);

            pinCleanups.push(() => {
              track.removeEventListener('focusin', onFocus);
              outer.classList.remove('is-pinned');
              gsap.set(track, { clearProps: 'transform,translate,rotate,scale' });
            });
          } else {
            outer.classList.remove('is-pinned');
          }
        });
      }

      // 2. Scrubbed paper-ground color morph across chapters
      const groundSections = gsap.utils.toArray<HTMLElement>('[data-ground]');
      const handoffs: ScrollTrigger[] = [];
      const paintGround = () => {
        let idx = -1;
        handoffs.forEach((st, j) => {
          if (st.progress > 0) idx = j;
        });
        const fromSec = groundSections[Math.max(0, idx)];
        const toSec = idx < 0 ? fromSec : groundSections[idx + 1];
        const p = idx < 0 ? 0 : handoffs[idx].progress;
        const fromBg = fromSec?.dataset.ground || '#FFFDF9';
        const toBg = toSec?.dataset.ground || fromBg;
        const bg = gsap.utils.interpolate(fromBg, toBg, p);
        root.style.setProperty('--bg', bg);
      };

      groundSections.slice(1).forEach((sec) => {
        handoffs.push(
          ScrollTrigger.create({
            trigger: sec,
            start: 'top bottom',
            end: 'top 35%',
            onUpdate: paintGround,
            onRefresh: paintGround,
          })
        );
      });
      root.classList.add('ground-live');
      paintGround();

      // 3. Below-the-fold reveals
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        if (el.closest('[data-pin], [data-intro]')) return;
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        const kind = el.dataset.reveal || 'settle';
        ScrollTrigger.create({
          trigger: el,
          start: 'top 92%',
          once: true,
          onEnter: (self) => {
            if (Math.abs(self.getVelocity()) > 3200) return;
            if (kind === 'image') {
              const img = el.querySelector('img');
              gsap.fromTo(
                el,
                { clipPath: 'inset(12% 8% 12% 8%)' },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 1.0,
                  ease: 'gardenReveal',
                  clearProps: 'clipPath',
                }
              );
              if (img) {
                gsap.fromTo(
                  img,
                  { scale: 1.12 },
                  { scale: 1, duration: 1.15, ease: 'gardenReveal', clearProps: 'transform,scale' }
                );
              }
            } else if (kind === 'lines') {
              SplitText.create(el, {
                type: 'lines',
                mask: 'lines',
                linesClass: 'rv-line',
                aria: 'auto',
                autoSplit: true,
                onSplit: (split) =>
                  gsap.from(split.lines, {
                    yPercent: 110,
                    duration: 0.85,
                    ease: 'gardenReveal',
                    stagger: 0.08,
                    onComplete: () => split.revert(),
                  }),
              });
            } else {
              gsap.from(el, {
                y: 22,
                duration: 0.6,
                ease: 'gardenEnter',
                clearProps: 'transform,translate,rotate,scale',
              });
            }
          },
        });
      });

      // 4. Botanical flower blooms & path drawing
      gsap.utils.toArray<HTMLElement>('[data-bloom-scroll]').forEach((slot) => {
        const petals = slot.querySelectorAll('[data-petal]');
        if (!petals.length) return;
        gsap.fromTo(
          petals,
          { scale: 0.52, rotation: -14, transformOrigin: '50% 85%' },
          {
            scale: 1,
            rotation: 0,
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: {
              trigger: slot,
              start: 'top 92%',
              end: 'top 42%',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<SVGPathElement>('[data-path-draw]').forEach((path) => {
        const length = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: path,
              start: 'top 88%',
              end: 'top 35%',
              scrub: true,
            },
          }
        );
      });

      ScrollTrigger.sort();

      return () => {
        pinCleanups.forEach((fn) => fn());
        root.classList.remove('ground-live');
        root.style.removeProperty('--bg');
      };
    });

    return () => {
      observer.disconnect();
      cleanupMotion();
    };
  }, [experienceMode]);

  const openMemory = (memory: Memory, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl;
    setLightboxMemory(memory);
  };

  const closeMemory = () => {
    setLightboxMemory(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  const toggleArchiveAudio = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      let graph = audioGraphRef.current;
      if (!graph) {
        try {
          graph = createSoundtrackAudioGraph(el, 0.8, false);
          audioGraphRef.current = graph;
        } catch (error: unknown) {
          console.error('Could not prepare amplified archive soundtrack playback.', error);
        }
      }

      setSoundtrackAudioLevel(el, graph, 0.8, false);
      if (graph) {
        void graph.context.resume().catch((error: unknown) => {
          console.error('Could not resume the archive soundtrack audio context.', error);
        });
      }

      playSoundtrackAudio(el)
        .then(() => setAudioPlaying(true))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'NotAllowedError') {
            setAudioPlaying(false);
            return;
          }
          console.error('Could not start the archive soundtrack.', error);
          setAudioPlaying(false);
        });
    } else {
      el.pause();
      setAudioPlaying(false);
    }
  };

  const switchToArchive = () => {
    setExperienceMode('archive');
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  const switchToCinema = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setExperienceMode('cinema');
  };

  return (
    <div className="doc-root">
      <div className="paper-substrate" aria-hidden="true" />
      <MemoryGardenCanvas />

      {hasArchiveAudio && experienceMode === 'archive' && (
        <audio ref={audioRef} src={storyConfig.audio.src} preload="none" loop />
      )}

      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('main');
          main?.setAttribute('tabindex', '-1');
          main?.focus({ preventScroll: true });
        }}
      >
        Skip to film
      </a>

      {experienceMode !== 'cinema' && (
        <ChapterNav
          items={NAV_ITEMS}
          activeId={activeChapter}
          motionState={motionState}
          onToggleMotion={() =>
            setMotionPreference(motionState === 'reduce' ? 'full' : 'reduce')
          }
          onNavigate={(id) => scrollToTarget(`#${id}`)}
          audioEnabled={hasArchiveAudio}
          audioPlaying={audioPlaying}
          onToggleAudio={toggleArchiveAudio}
          onReturnToFilm={experienceMode === 'archive' ? switchToCinema : undefined}
        />
      )}

      {experienceMode === 'cinema' ? (
        <main id="main" className="doc-shell">
          <FilmDirector
            motionState={motionState}
            lightboxOpen={Boolean(lightboxMemory)}
            onToggleMotion={() =>
              setMotionPreference(motionState === 'reduce' ? 'full' : 'reduce')
            }
            onSelectMemory={openMemory}
            onOpenArchive={switchToArchive}
          />
        </main>
      ) : (
        <main id="main" className="doc-shell archive-mode">
          <Chapter00Cover
            onBeginStory={() => scrollToTarget('#chapter-01')}
            onStartCinema={switchToCinema}
          />
          <Chapter01OnceUpon onSelectMemory={openMemory} />
          <Chapter02LittleThings onSelectMemory={openMemory} />
          <Chapter03OurWorld onSelectMemory={openMemory} />
          <Chapter04DaysWeKeep onSelectMemory={openMemory} />
          <Chapter05Birthday onSelectMemory={openMemory} />
          <Chapter06LastBirthday onSelectMemory={openMemory} />
          <Chapter07Letter />
          <Chapter08Epilogue
            onSelectMemory={openMemory}
            onReplay={switchToCinema}
          />
        </main>
      )}

      <MemoryLightbox
        memory={lightboxMemory}
        allMemories={memories}
        onClose={closeMemory}
        onChange={setLightboxMemory}
      />
    </div>
  );
}
