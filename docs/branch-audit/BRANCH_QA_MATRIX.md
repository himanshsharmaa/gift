# Branch Verification & QA Matrix

All automated checks below were executed cleanly **after creating isolated temporary Git worktrees** outside `D:\Projects\gift` (linking existing read-only `node_modules` via directory junction without package installation or modifying any workspace file), and removing the temporary worktrees afterward.

---

## 1. Build & Runtime Test Results Summary

| Check | `main` (`e446480`) | `feat/cinematic-birthday-film` (`f53714a`) |
|---|---|---|
| **TypeScript (`npm run typecheck`)** | **PASS** (exit `0`, `0` errors) | **PASS** (exit `0`, `0` errors) |
| **ESLint (`npm run lint`)** | **PASS** (exit `0`, `0` errors) | **PASS** (exit `0`, `0` errors, `0` warnings) |
| **Production Build (`vite build` + SSR + `prerender.mjs`)** | **PASS** (`47` client / `21` SSR modules; `141.98 kB` JS gzip, `6.58 kB` CSS gzip) | **PASS** (`58` client / `31` SSR modules; `152.47 kB` JS gzip, `9.95 kB` CSS gzip) |
| **Desktop `1440×900` Playwright (`qa-suite.mjs`)** | **PASS** (`0` console errors, `0` failed requests) | **PASS** (`0` console errors, `0` failed requests) |
| **Mobile `390×844` Playwright (`qa-suite.mjs`)** | **PASS** (`0` console errors) | **PASS** (`0` console errors) |
| **Responsive `1920×1080`, `1024×768`, `360×800`** | **PASS** (`overflowX: false` on all viewports) | **PASS** (`overflowX: false` on all viewports) |
| **Core Web Vitals (`1440×900`)** | Boot LCP `892ms`, CLS `0.0003` -> `0.0004` | Boot LCP `1196ms`, CLS `0` -> `0.0002` |
| **Reduced Motion + Reload Persistence** | **PASS** (`LCP 212ms`, `hasLenis: false`, persists) | **PASS** (`LCP 236ms`, `hasLenis: false`, persists) |
| **No-JS (`javaScriptEnabled: false`)** | **PASS** (`9` sections, `A Little Film About Us`, letter visible) | **PASS** (`9` sections, `A Little Film About Us`, letter visible) |
| **404 Fallback Route** | **PASS** (`404`, `"This petal drifted away."`) | **PASS** (`404`, `"This petal drifted away."`) |
| **Keyboard Navigation & Focus Rings** | **PASS** (`16` stops, `anyMissingRing: false`) | **PASS** (`14` stops, `anyMissingRing: false`) |
| **DOM Font / Target Accessibility Probe** | **PASS** (`h1Count: 1`, `textUnder12px: 0`, `targetsUnder24px: []` on 1440 & 390) | **PASS** (`h1Count: 1`, `textUnder12px: 0`, `targetsUnder24px: []` on 1440 & 390) |
| **Supplemental Film Clock / Pause / Pace / Replay Probe** | N/A | **PASS** (`task-677`: Pause held progress at `7.85%` over `4.5s`; Resume auto-advanced `fade-1` -> `act-2` `mem-01-beginning`; Pace cycled to `Pace: Slow`; `View Memories` & `Replay Our Film` verified) |

---

## 2. Detailed Verification Provenance & Explicit Unverified Scope

- **Browser Verification (Playwright Chromium `headless: true`):**
  - `main` (`e446480`): verified full 9-chapter scroll, Ch04 horizontal film strip, Ch02 heart pop (`1`), Ch05 birthday wish, Ch07 folded envelope open, `MemoryLightbox` arrow navigation & Escape close, reverse scroll restoring `#FFFDF9`.
  - `feat/cinematic-birthday-film` (`f53714a`): verified idle Act I pre-start, `BEGIN OUR FILM` start, `Skip intro`, `fade-1` (`"Our Memories"`), `mem-01-beginning` Spotlight, `MemoryLightbox`, mouse-wheel step advancing to `mem-02-ordinary-days`, menu jump to `05 · Birthday Memories` + `"Make a wish"`, Ch06 Twilight, `fade-2` (`"Some memories never really fade."`), Act III Sunset + `Open the Letter`, switch to `Full Scrapbook Index` (Archive Ch02 heart pop `1`) and return to Cinema mode, plus automated `FilmClock` advancement, Pause/Resume freeze, Pace cycle, `View Memories`, and `Replay Our Film`.
- **Not Verified / Blocked on Supplied Assets:**
  - Actual user JPEG/WebP loading, face framing (`focalPoint`), and image LCP when large photography replaces placeholders (`public/memories/` contains placeholder `.gitkeep` entries only).
  - Live `.mp3` playback and volume curve (`public/audio/` contains `.gitkeep` only; `HAS_ROMANTIC_AUDIO = false` prevents `404` console noise).
  - Real finger swipe (`touchstart`/`touchend` horizontal/vertical threshold) on `FilmDirector.tsx` was inspected in source (`Math.abs(dx) > 48`) — mobile Playwright run exercised `tap` navigation & `overflowX` checks rather than dragging synthetic swipe events.
  - Legacy `scripts/verify-prototype.mjs` on `feat/cinematic-birthday-film` was NOT executed (by source inspection it queries removed `button.btn-story` from the pre-film cover).
  - Internal agent checkpoints (`refs/agents/.../turn/0..3`) were source-inspected only and **NOT VERIFIED** at runtime.
