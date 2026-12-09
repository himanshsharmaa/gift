# Verification & QA Report — Three-Act Romantic Film (*A Little Film About Us*)

Measured on production build (`dist/`) executed in headless Chrome via [qa-suite.mjs](file:///d:/Projects/gift/scripts/qa-suite.mjs) after the final code edit (`2026-12-09T16:25:18Z`).

## 1. Static Checks & Production Build

| Check | Command | Observed Result |
|---|---|---|
| TypeScript | `npm run typecheck` (`tsc -b --noEmit`) | Passed (exit `0`, `0` errors) |
| ESLint | `npm run lint` (`eslint .`) | Passed (exit `0`, `0` errors, `0` warnings) |
| Prebuild Audio Check | `npm run prebuild` (`node scripts/sync-audio-flag.mjs`) | Passed (`HAS_ROMANTIC_AUDIO = false` cleanly until `public/audio/romantic-cinematic.mp3` is added) |
| Client Build | `vite build` | `58` modules; CSS `47.86 kB` (`9.95 kB` gzip), JS `477.78 kB` (`152.47 kB` gzip) |
| SSR + Prerender | `vite build --ssr src/entry-server.tsx && node scripts/prerender.mjs` | `31` modules (`177.40 kB`); prerendered `dist/index.html` and `dist/404.html` cleanly |

## 2. Three-Act Cinematic Flow Verified in Chrome

- **Act I — The Garden After Rain Opening** (`evidence/qa/shots/1440_act1_idle.png`, `1440_act1_playing.png`):
  - Full-viewport layered cherry blossom tree environment (`SakuraBackdrop`), foreground framing branches, rain droplets, wet light-reflecting stone path, subtle grain, and single crossing falling petal during the three-layer camera push after clicking `BEGIN OUR FILM`.
- **Transition 1 — Fade to Black** (`1440_fade1_blackout.png`):
  - Smooth dark dissolve showing centered cream italic heading **`Our Memories`**.
- **Act II — Memory Film** (`1440_act2_spotlight.png`, `1440_act2_pair.png`, `1440_act2_birthday.png`, `1440_act2_twilight.png`, `1440_lightbox.png`):
  - Verified automatic timed progression + manual `Next →`, debounced wheel advance (which pauses autoplay per specification), chapter jump menu (`01`–`06`), `Pace: 1× / Slow / Brisk`, `MemoryLightbox` opening & arrow-key traversal (`Frame 01 · The Beginning` → `Frame 02 · Ordinary Afternoon`), Chapter 05 birthday cake `"Make a wish"` reveal, and Twilight Finale.
- **Transition 2 — Fade to Black** (`1440_fade2_blackout.png`):
  - Smooth dark dissolve displaying **`Some memories never really fade.`**.
- **Act III — Warm Sunset Garden Finale** (`1440_act3_sunset.png`, `1440_act3_letter_open.png`, `390_act3_ending.png`):
  - Returns to the same mature cherry blossom tree bathed in sunset amber light, reveals final photo `EPILOGUE-01`, *"To all the little chapters still waiting for us."*, interactive Personal Letter drawer (`#ending-letter-drawer`), `View Memories`, `Replay Our Film`, closing credit *"Made with love, Himansh."*, and `"Full Scrapbook Index"` mode transition into scrollable archive Chapters `01–08`.
- **Browser Video Recording:** Saved by Playwright during verification under `evidence/qa/video/`.

## 3. Accessibility, Performance & Responsive Matrix

| Metric / Scenario | Observed Result |
|---|---|
| Console Errors (`1440×900`, `390×844`) | `0` (`errors: []`, `failed: []`) |
| Horizontal Overflow (`1920×1080`, `1440×900`, `1024×768`, `390×844`, `360×800`) | `overflowX: false` across all 5 viewports |
| Core Web Vitals (`1440×900`) | Boot LCP `1180ms` (`H1`); Boot CLS `0`; Post-walkthrough CLS `0.0002` |
| Reduced Motion (`prefers-reduced-motion: reduce`) | `dataMotion: "reduce"`, `hasLenis: false`, LCP `244ms`, toggles & persists across reloads |
| Semantic Landmarks & Type (`1440` & `390`) | `h1Count: 1`, `mainLandmark: true`, `skipLink: true`, `textHiddenNow: 0`, `textUnder12px: 0`, `targetsUnder24px: []`, `exposedCanvases: 0` |
| Keyboard Tab Walk | `14` focusable stops, `anyMissingRing: false`, first stop `"Skip to film"` |
| No-JS (`javaScriptEnabled: false`) | `h1Text: "A Little Film About Us"`, `9` visible chapters/sections, `letterVisibleWithoutJS: true` |
| 404 Route (`/non-existent-route`) | HTTP `404`, `"This petal drifted away."` |

## 4. Editable Assets Pending Supply by Himansh

- **Photographs:** Place real photos in `public/memories/<chapter>/` and update `image` + `placeholder: false` in [src/data/memories.ts](file:///d:/Projects/gift/src/data/memories.ts).
- **Personal Copy:** Edit birthday messages, college chapter stop names/notes, captions, and Personal Letter paragraphs in [src/data/storyConfig.ts](file:///d:/Projects/gift/src/data/storyConfig.ts).
- **Optional Romantic Soundtrack:** Place a legally usable `.mp3` at `public/audio/romantic-cinematic.mp3` and rebuild/run `npm run dev` (the `predev`/`prebuild` script sets `HAS_ROMANTIC_AUDIO` automatically). Until then, sound controls remain safely silent with zero network `404` errors.
