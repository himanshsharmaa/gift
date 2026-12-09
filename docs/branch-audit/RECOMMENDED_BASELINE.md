# Recommended Development Baseline

## Recommendation Summary

| Category | Recommended Branch / Ref | Reason |
|---|---|---|
| **Best Overall Branch (Primary Baseline)** | **`feat/cinematic-birthday-film`** (`f53714a`) | Only branch implementing the complete Three-Act Romantic Film (`OpeningAct` -> `Fade 1` -> `MemoryAct` across Ch01–06 -> `Fade 2` -> `EndingAct` Sunset Finale + Letter) while preserving 100% of `main`'s SSR/No-JS fallback and existing Archive components. |
| **Best for Cinematic Visuals** | **`feat/cinematic-birthday-film`** (`f53714a`) | Full-viewport layered `SakuraBackdrop` (after-rain morning vs warm golden-pink sunset), darkroom typography contrast, distinct Ken Burns / Polaroid / Panorama / Contact Reel / Birthday Cake scenes, clean floating transport HUD. *(Optional art note: historical `turn/3` `CutsceneScenery.tsx` also holds a static closed-eye girl SVG silhouette if desired later.)* |
| **Best for Animation Engineering** | **`feat/cinematic-birthday-film`** (`f53714a`) | Single centralized `FilmClock` + decoupled GSAP reveal/drift timelines + conditional Lenis/ScrollTrigger activation (`Archive` mode only) + `0` per-frame React state updates + reused single Canvas 2D renderer (`CLS: 0.0002`, `0` console errors). |
| **Best for Content & Photo Presentation** | **`feat/cinematic-birthday-film`** (`f53714a`) | Preserves all manifest records in `src/data/memories.ts` identically (`0` diff vs `main`) AND presents them both linearly as photo-dominant cinema scenes (`MemoryAct`) and non-linearly in `Full Scrapbook Index` (`Chapter01`–`08`) + `MemoryLightbox`. |
| **Best for Reliability / Fallback Parity** | **Tie: `feat/cinematic-birthday-film` (`f53714a`) & `main` (`e446480`)** | Both pass `typecheck`, `lint`, `vite build`, SSR prerender, No-JS `9`-section fallback, `404` route, keyboard focus probe, and 5-viewport Playwright QA with `0` console errors. `main` is simpler (`141.98 kB` vs `152.47 kB` JS gzip) because it only offers scroll storytelling. |

---

## Why `feat/cinematic-birthday-film` (`f53714a`) Is the Right Baseline

1. **Direct match to the Three-Act Romantic Film specification:** Open -> `BEGIN OUR FILM` -> Cherry blossom camera push & crossing leaf -> Fade to Black (`"Our Memories"`) -> Hybrid auto/manual photo montage -> Fade to Black (`"Some memories never really fade."`) -> Golden sunset garden return, final photograph, readable Personal Letter drawer, credits, `View Memories`, and `Replay Our Film`.
2. **Strict superset of `main` (`e446480`):** `git merge-base` equals `main`, and switching `experienceMode` to `'archive'` (`Full Scrapbook Index` or `#chapter-01..08`) renders `main`'s scroll storytelling intact without throwing away a single chapter, `BotanicalFlower`, or `MemoryLightbox`.
3. **Production-verified stability:** Isolated build + Chromium verification recorded `0` errors across desktop/mobile/reduced-motion/No-JS/keyboard plus confirmed `FilmClock` auto-advance, pause freeze, pace switching, and replay behavior.

---

## Gaps Remaining in `feat/cinematic-birthday-film` to Address Next

1. **Supply Personal Assets:** Add real photos to `public/memories/` (`src/data/memories.ts`), write personal copy/dates/letter in `src/data/storyConfig.ts`, and optionally add `public/audio/romantic-cinematic.mp3`.
2. **Eyelid Closing & Spiral Memory Tunnel Decision:**
   - Decide whether to keep `feat`'s clean **Hollywood Fade-to-Black** transition (`BlackoutCurtain`), OR optionally wire up an organic eyelid wipe / activate the already-present `MemoryGardenCanvas` `'tunnel'` spiral vortex between Act I and Act II.
3. **Housekeeping Cleanup (recommended small tidy commit):**
   - Remove or integrate unused `src/lib/filmTransitions.ts`.
   - Remove or wire dormant `drawTunnelFrame` (`'tunnel'`) inside `MemoryGardenCanvas.tsx`.
   - Refresh stale `docs/STORYBOARD_MAPPING.md` and `scripts/verify-prototype.mjs` so docs & smoke script match Three-Act Film selectors.
