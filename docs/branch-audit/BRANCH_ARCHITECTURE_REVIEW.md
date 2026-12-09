# Architecture, Motion & Code Quality Review

Inspection of actual TypeScript, React, CSS, Vite, SSR, and GSAP/Lenis engineering across `main` (`e446480`) and `feat/cinematic-birthday-film` (`f53714a`).

---

## 1. Architecture & Framework Alignment

| Area | `main` (`e446480`) | `feat/cinematic-birthday-film` (`f53714a`) | Review Notes |
|---|---|---|---|
| **Stack & Dependencies** | React `19.3.1`, Vite `8.4.2`, TypeScript `6.0.3`, GSAP `3.15.1`, `@gsap/react`, Lenis `1.3.30`, Playwright `1.65.2`. | Identical runtime and dev dependencies (`package-lock.json` diff = empty). Added `predev`/`prebuild` hook calling `scripts/sync-audio-flag.mjs`. | Zero unnecessary libraries (no Three.js/R3F/Framer Motion duplication). |
| **Motion Ownership** | `src/lib/motion.ts` owns GSAP + CustomEase + Lenis (`gsap.ticker` RAF owner) across all scroll chapters. | Preserves `src/lib/motion.ts` untouched for scroll Archive mode; adds `src/lib/filmClock.ts` (`requestAnimationFrame` scene timer) for Cinema playback so Cinema wheel/swipe never fight Lenis! | **Strong architectural decision:** `App.tsx` only activates Lenis + ScrollTrigger when `experienceMode === 'archive'`, preventing competing wheel handlers during 100svh Cinema mode. |
| **Per-frame React State** | Clean — GSAP animates DOM/Canvas directly without React re-renders per frame. | Clean — `FilmClock.onProgress` writes directly to `progressFillRef.current.style.width`, avoiding 60fps React reconciliations! | Sound engineering discipline. |
| **Canvas 2D Engine** | Single `<canvas className="garden-canvas" aria-hidden="true">` (`324` lines). | Upgraded in place (`467` lines) sharing one `<canvas>` across ambient, after-rain, darkroom, sunset, and dormant tunnel modes. Changed `.doc-shell` stacking (`base.css`) so Canvas particles drift *between* background `SakuraBackdrop` (`z: 0`) and sharp foreground cards (`z: 10`). | Single canvas constraint cleanly honored. |
| **SSR & Hydration Safety** | `entry-server.tsx` renders static 9 chapters cleanly; `prerender.mjs` builds `index.html` and `404.html`. | `App.tsx` initializes `experienceMode` to `'ssr-initial'` matching SSR HTML byte-for-byte, then switches to `'cinema'` (or `'archive'` for `#chapter-01..08` / `?view=archive`) inside `requestAnimationFrame` after mount. | Prevents React hydration mismatch while preserving 100% No-JS content visibility. |
| **Audio Readiness** | `storyConfig.audio.enabled: false` static config; `<audio preload="none">` only if enabled. | `scripts/sync-audio-flag.mjs` writes `src/data/audioFlag.ts` (`HAS_ROMANTIC_AUDIO`) before `dev` and `build`, preventing browser 404 console errors when `/public/audio/romantic-cinematic.mp3` is absent, while supporting live sound toggle, mute, and volume slider once added. | Smart zero-dependency workaround (`tsconfig.node.json` stays clean without `@types/node`), though requires re-running `dev`/`build` after adding the `.mp3`. |

---

## 2. Code Quality & Maintainability Audit on `feat/cinematic-birthday-film`

### Strengths
- Clean modular separation under `src/components/film/`: `FilmDirector` (controller + input), `OpeningAct` (Act I), `BlackoutCurtain` (Fades 1–2), `MemoryAct` (Act II 8 compositions), `EndingAct` (Act III), `FilmControls` (HUD & mixer).
- `tsconfig` (`strict: true`, `noUnusedLocals`, `noUnusedParameters`) and `eslint` (`react-hooks/recommended`) both pass with **`0` errors and `0` warnings**.
- Reveal/Entrance GSAP timelines inside `OpeningAct`, `BlackoutCurtain`, `MemoryAct`, and `EndingAct` decouple initial scene visibility (`enterTl`) from playback pause (`pausedRef`), preventing manually jumped scenes from freezing invisible or blurry.

### Technical Debt & Gaps Identified (Source Inspection Only — Not Yet Cleaned)
1. **Unused module (`src/lib/filmTransitions.ts`, 199 lines):** Present in commit `f53714a` with `0` imports anywhere in `src/` (`git grep filmTransitions` shows only its own docblock). `MemoryAct.tsx` implements its own GSAP entrance tweens instead.
2. **Dormant `'tunnel'` mode in `MemoryGardenCanvas.tsx` (lines 209–262):** `GardenCanvasMode` includes `'tunnel'`, and Canvas draws a pink-gold vortex when set, yet `FilmDirector.tsx` never selects `'tunnel'`.
3. **Stale documentation file (`docs/STORYBOARD_MAPPING.md`):** Documents an older 12-frame `CherryBlossomCutscene` + `EyelidTransition` + `InteractiveGardenHub` architecture removed before `f53714a`.
4. **Legacy prototype QA script (`scripts/verify-prototype.mjs`):** Unmodified from `main`, still selects `button.btn-story`, which no longer exists on the initial Film cover (`.btn-cinema-start` is used on Cinema Act I). *(The primary `scripts/qa-suite.mjs` IS updated and passing.)*
5. **Dual semantic audio handling:** `FilmDirector` handles sound cleanly in Cinema mode (`hasStarted && !isPaused`), whereas switching to `'archive'` mode resets audio playback into Archive `<audio>` element cleanly rather than carrying an unbroken playback timestamp across Cinema -> Archive transitions.
6. **Type sizes slightly under 12px on 390px:** Earlier draft runs flagged `11.84px` metadata badges on mobile; `f53714a` tightened CSS and reached `minTextPx: 12.16px` (`textUnder12px: 0`) on `390×844`!
7. **Media placeholders intact:** Neither branch invents stock images or fake life dates (`public/memories/` has placeholder `.gitkeep` folders; `memories.ts` carries `placeholder: true` frames ready for replacement).
