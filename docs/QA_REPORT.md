# Verification & QA Report — Three-Act Cherry Blossom Film (*A Little Film About Us*)

Measured on production build (`dist/`) executed in headless Chromium via [qa-suite.mjs](file:///d:/Projects/gift/scripts/qa-suite.mjs) and [verify-prototype.mjs](file:///d:/Projects/gift/scripts/verify-prototype.mjs) after the final source edit (`2026-12-09T18:11:41Z`) on branch `feat/cherry-blossom-cutscene` (branched from `feat/cinematic-birthday-film` @ `f53714a`).

## 1. Static Checks & Production Build

| Check | Command | Observed Result |
|---|---|---|
| TypeScript | `npm run typecheck` (`tsc -b --noEmit`) | Passed (exit `0`, `0` errors) |
| ESLint | `npm run lint` (`eslint .`) | Passed (exit `0`, `0` errors, `0` warnings) |
| Prebuild Audio Check | `npm run prebuild` (`node scripts/sync-audio-flag.mjs`) | Passed (`HAS_ROMANTIC_AUDIO = false` until `public/audio/romantic-cinematic.mp3` is added) |
| Client Build | `vite build` | `60` modules; `dist/index.html` `2.46 kB` (`0.99 kB` gzip), `dist/assets/index-d1-iGugJ.css` `49.53 kB` (`10.32 kB` gzip), `dist/assets/index-Bm_4yZw7.js` `488.73 kB` (`155.62 kB` gzip), `274ms` |
| SSR + Prerender | `vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs` | `33` modules (`dist-ssr/entry-server.js` `197.39 kB`, `41.36 kB` gzip), `54ms`; prerendered `dist/index.html` and `dist/404.html` cleanly |

## 2. Cherry Blossom Cutscene, Eyelid & Three-Act Flow Verified in Chromium

- **Act I — The Garden After Rain Opening** (`evidence/qa/shots/1440_act1_idle.png`, `1440_act1_leaf_notice.png`, `evidence/prototype/mobile_01_leaf_and_silhouette.png`):
  - Full-viewport 3-layer cherry blossom garden (`SakuraBackdrop`), foreground framing branches, rain droplets, wet light-reflecting path, shared landmarks (wooden bench and stone lantern), upward-gazing side-profile silhouette with blush bow and ribbon tails, three-layer camera push after clicking `BEGIN OUR FILM`, and distinct crossing foreground pink sakura leaf drifting toward the eyes.
- **Signature Eyelid Closure Transition** (`1440_act1_eyelids.png`, `evidence/prototype/desktop_02_eyelids_closing.png`):
  - Verified `eyelidObserved: true` (`[data-eyelid-active="true"]`). Curved upper and lower SVG eyelid paths (`EyelidTransition.tsx`) sweep smoothly toward a narrow horizontal seam before settling into warm rose-black afterglow and revealing centered cream script `Her eyes close…`.
- **Transition 1 — Blackout to Active Pink-Gold Memory Tunnel** (`1440_fade1_blackout_tunnel.png`, `evidence/prototype/mobile_02_tunnel.png`):
  - Solid dark blackout holds briefly, displays `Our Memories`, awakens `MemoryGardenCanvas` in `'tunnel'` mode (`setGardenMode('tunnel')` + burst pulses), and dissolves the fill curtain to reveal the helical pink-gold spiral vortex behind the title.
- **Act II — Memory Film** (`1440_act2_spotlight.png`, `390_act2_spotlight.png`, `1440_act2_pair.png`, `1440_act2_birthday.png`, `1440_act2_twilight.png`, `1440_lightbox.png`):
  - `mem-01-beginning` (`EARLY-01`, *"Every beautiful story starts somewhere."*) emerges automatically from the active `'tunnel'` canvas (`autoAdvancedScene: "mem-01-beginning"`), then transitions into `'darkroom'` across subsequent scenes.
  - Verified manual `Next →`, `Pause`/`Resume` toggle (`pausedLabel: "Resume"`), debounced wheel advance, chapter jump menu (`01`–`06`), `Pace: 1× / Slow / Brisk`, heart burst counter (`heartLabel: "1"`), `MemoryLightbox` traversal (`Frame 01 · The Beginning` → `Frame 02 · Ordinary Afternoon`, `Escape` close), Chapter 05 birthday cake `"Make a wish"` reveal (`wishVisible: true`), and Twilight Finale.
- **Transition 2 — Fade to Black** (`1440_fade2_blackout.png`):
  - Smooth dark dissolve displaying centered cream italic line `Some memories never really fade.`.
- **Act III — Warm Sunset Garden Finale** (`1440_act3_sunset.png`, `1440_act3_letter_open.png`, `390_act3_ending.png`, `390_act3_letter.png`):
  - Returns to the same sakura garden bathed in amber-rose sunset light with lit lantern landmark, reveals final photo `EPILOGUE-01`, *"To all the little chapters still waiting for us."*, interactive Personal Letter drawer (`letterVisible: true`), `View Memories`, `Replay Our Film`, closing credit *"Made with love, Himansh."*, and `"Full Scrapbook Index"` mode transition into scrollable archive Chapters `01–08`.
- **Continuous Browser Video Recordings:**
  - Full QA walkthrough video: `evidence/qa/video/page@c8be3a70701eafd912fb869b4d33f721.webm`
  - Opening → Eyelid → Tunnel → Memory prototype video: `evidence/prototype/video/page@81dea09913ac5321651ffadc27cf6449.webm`

## 3. Accessibility, Performance & Responsive Matrix

| Metric / Scenario | Observed Result |
|---|---|
| Console Errors & Failed Network (`1440×900`, `390×844`) | `0` (`errors: []`, `failed: []`) |
| Horizontal Overflow (`1920×1080`, `1440×900`, `1024×768`, `390×844`, `360×800`) | `overflowX: false` across all 5 tested viewports |
| Core Web Vitals (`1440×900`) | Boot LCP `1244ms` (`H1`); Boot CLS `0`; Post-interaction CLS `0.0015` |
| Reduced Motion (`prefers-reduced-motion: reduce`) | `dataMotion: "reduce"`, `hasLenis: false`, LCP `244ms`; manual toggle persists across reload and overrides live OS flips |
| Semantic Landmarks & Type (`1440×900` & `390×844`) | `h1Count: 1`, `mainLandmark: true`, `skipLink: true`, `textHiddenNow: 0`, `minTextPx`: `12.48` (`1440`) / `12.16` (`390`), `textUnder12px: 0`, `targetsUnder24px: []`, `exposedCanvases: 0` |
| Keyboard Tab Walk | `14` focusable stops, `anyMissingRing: false`, first stop `"Skip to film"` |
| No-JS (`javaScriptEnabled: false`) | `h1Text: "A Little Film About Us"`, `9` visible chapters/sections, `letterVisibleWithoutJS: true` |
| 404 Route (`/non-existent-route`) | HTTP `404`, `"This petal drifted away."` |

## 4. Remaining Limitations & Editable Assets Pending Supply

- **Personal Photographs Pending:** Real photography is not invented; [src/data/memories.ts](file:///d:/Projects/gift/src/data/memories.ts) intentionally uses `placeholder: true` slots until Himansh places image files under `public/memories/<chapter>/`.
- **Optional Audio File Pending:** `public/audio/romantic-cinematic.mp3` is not present in the workspace yet (`HAS_ROMANTIC_AUDIO = false`), so soundtrack playback itself waits for an authorized `.mp3` asset; fallback silent UX and toggle UI were verified cleanly with zero `404`s.
- **Physical Touch Swipe:** Mobile viewport (`390×844`, `360×800`) layout, tap interactions, and menu/letter drawers were verified in Chromium emulation; touch swipe handlers (`onTouchStart`/`onTouchEnd` in [FilmDirector.tsx](file:///d:/Projects/gift/src/components/film/FilmDirector.tsx)) were verified by source inspection rather than physical multi-touch hardware gestures.
- **Staged Source Edits:** All changes remain uncommitted on branch `feat/cherry-blossom-cutscene` awaiting user review.
