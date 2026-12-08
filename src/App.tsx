import { useEffect, useRef, useState } from 'react';
import { memories, type Memory } from './data/memories';
import {
  getEffectiveMotion,
  gsap,
  ScrollTrigger,
  SplitText,
  scrollToTarget,
  setMotionPreference,
  setupMatchMediaLifecycle,
  type MotionState,
} from './lib/motion';
import { MemoryGardenCanvas } from './components/MemoryGardenCanvas';
import { ChapterNav, type ChapterNavItem } from './components/ChapterNav';
import { Chapter00Cover } from './components/Chapter00Cover';
import { Chapter01OnceUpon } from './components/Chapter01OnceUpon';
import { MemoryLightbox } from './components/MemoryLightbox';

const NAV_ITEMS: ChapterNavItem[] = [
  { id: 'chapter-00', numeral: '00', label: 'Cover' },
  { id: 'chapter-01', numeral: '01', label: 'Once Upon a Time' },
];

export function App() {
  const [motionState, setMotionState] = useState<MotionState>(() =>
    typeof window !== 'undefined' ? getEffectiveMotion() : 'full'
  );
  const [activeChapter, setActiveChapter] = useState('chapter-00');
  const [lightboxMemory, setLightboxMemory] = useState<Memory | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sync = () => setMotionState(getEffectiveMotion());
    window.addEventListener('garden:motionchange', sync);
    return () => window.removeEventListener('garden:motionchange', sync);
  }, []);

  useEffect(() => {
    // Active chapter indicator works cleanly in both full and reduced motion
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
      { rootMargin: '-40% 0px -45% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));

    const cleanupMotion = setupMatchMediaLifecycle(() => {
      const root = document.documentElement;
      const heading = document.querySelector<HTMLElement>('[data-intro]');
      const items = gsap.utils.toArray<HTMLElement>('[data-intro-item]');
      const media = gsap.utils.toArray<HTMLElement>('[data-intro-media]');
      const hasDeadline = [heading, ...items, ...media]
        .filter((el): el is HTMLElement => Boolean(el))
        .some((el) =>
          el
            .getAnimations()
            .some(
              (a) =>
                'animationName' in a &&
                typeof a.animationName === 'string' &&
                a.animationName.startsWith('intro-deadline') &&
                a.playState !== 'finished'
            )
        );

      const introTweens: gsap.core.Animation[] = [];
      if (!root.hasAttribute('data-intro-owned') && hasDeadline && performance.now() <= 1000) {
        const shifts = items.map((el) => parseFloat(getComputedStyle(el).translate.split(' ')[1]) || 0);
        const scales = media.map((el) => parseFloat(getComputedStyle(el).scale) || 1);
        root.setAttribute('data-intro-owned', '');

        if (heading) {
          SplitText.create(heading, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'rv-line',
            aria: 'auto',
            autoSplit: true,
            onSplit: (self) =>
              introTweens.push(
                gsap.from(self.lines, {
                  yPercent: 115,
                  duration: 0.9,
                  ease: 'gardenReveal',
                  stagger: 0.08,
                  onComplete: () => self.revert(),
                })
              ),
          });
        }
        if (items.length) {
          introTweens.push(
            gsap.from(items, {
              y: (i) => shifts[i],
              duration: 0.65,
              ease: 'gardenEnter',
              delay: 0.25,
              stagger: 0.06,
              clearProps: 'transform,translate,rotate,scale',
            })
          );
        }
        if (media.length) {
          introTweens.push(
            gsap.from(media, {
              scale: (i) => scales[i],
              duration: 1.05,
              ease: 'gardenReveal',
              clearProps: 'transform,translate,rotate,scale',
            })
          );
        }
      } else {
        root.setAttribute('data-intro-owned', '');
      }

      // Ground color hand-off across chapters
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

      // Subtle magnetic label drift inside stationary CTA boxes on pointer-fine desktop
      const magnetCleanup: Array<() => void> = [];
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((btn) => {
          const label = btn.querySelector<HTMLElement>('[data-magnetic-label]');
          if (!label) return;
          const xTo = gsap.quickTo(label, 'x', { duration: 0.4, ease: 'power3.out' });
          const yTo = gsap.quickTo(label, 'y', { duration: 0.4, ease: 'power3.out' });
          let rect: DOMRect | null = null;
          const onEnter = () => { rect = btn.getBoundingClientRect(); };
          const onMove = (e: PointerEvent) => {
            const r = rect ?? btn.getBoundingClientRect();
            const dx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2));
            const dy = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2));
            xTo(dx * 5);
            yTo(dy * 2.5);
          };
          const onLeave = () => {
            rect = null;
            xTo(0);
            yTo(0);
          };
          btn.addEventListener('pointerenter', onEnter);
          btn.addEventListener('pointermove', onMove);
          btn.addEventListener('pointerleave', onLeave);
          magnetCleanup.push(() => {
            btn.removeEventListener('pointerenter', onEnter);
            btn.removeEventListener('pointermove', onMove);
            btn.removeEventListener('pointerleave', onLeave);
            gsap.set(label, { clearProps: 'transform' });
          });
        });
      }

      // Lazy-armed below-the-fold reveals (visible by default!)
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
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

      // Scroll-scrubbed flower blooms at chapter headers
      gsap.utils.toArray<HTMLElement>('[data-bloom-scroll]').forEach((slot) => {
        const petals = slot.querySelectorAll('[data-petal]');
        if (!petals.length) return;
        gsap.fromTo(
          petals,
          { scale: 0.55, rotation: -14, transformOrigin: '50% 85%' },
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

      return () => {
        introTweens.forEach((t) => t.kill());
        magnetCleanup.forEach((fn) => fn());
        root.classList.remove('ground-live');
        root.style.removeProperty('--bg');
      };
    });

    return () => {
      observer.disconnect();
      cleanupMotion();
    };
  }, []);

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

  return (
    <div className="doc-root">
      <div className="paper-substrate" aria-hidden="true" />
      <MemoryGardenCanvas />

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
        Skip to story
      </a>

      <ChapterNav
        items={NAV_ITEMS}
        activeId={activeChapter}
        motionState={motionState}
        onToggleMotion={() =>
          setMotionPreference(motionState === 'reduce' ? 'full' : 'reduce')
        }
        onNavigate={(id) => scrollToTarget(`#${id}`)}
      />

      <main id="main" className="doc-shell">
        <Chapter00Cover onBeginStory={() => scrollToTarget('#chapter-01')} />
        <Chapter01OnceUpon onSelectMemory={openMemory} />
      </main>

      <MemoryLightbox
        memory={lightboxMemory}
        allMemories={memories}
        onClose={closeMemory}
        onChange={setLightboxMemory}
      />
    </div>
  );
}
