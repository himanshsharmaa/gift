# Storyboard & Cinematic Architecture Mapping (*A Little Film About Us*)

**Branch:** `feat/cherry-blossom-cutscene`  
**Reference:** [Cherry Blossom Memory Garden Storyboard.png](file:///d:/Projects/gift/docs/Cherry%20Blossom%20Memory%20Garden%20Storyboard.png)  
**Architecture:** Single Vite + React + TypeScript + GSAP + Lenis experience in [App.tsx](file:///d:/Projects/gift/src/App.tsx), backed by `FilmClock`, `FilmDirector`, `filmTransitions.ts`, and one shared Canvas 2D renderer ([MemoryGardenCanvas.tsx](file:///d:/Projects/gift/src/components/MemoryGardenCanvas.tsx)).

---

## 1. Narrative Beat-by-Beat Mapping

| Sequence Step | Visual & Emotional Beat | Actual Component & Mode | Key Mechanism |
|---|---|---|---|
| **Act I (Idle)** | Cherry blossom garden after rain (`A Little Film About Us`, `BEGIN OUR FILM`) | [OpeningAct.tsx](file:///d:/Projects/gift/src/components/film/OpeningAct.tsx) + [SakuraBackdrop.tsx](file:///d:/Projects/gift/src/components/SakuraBackdrop.tsx) (`atmosphere="after-rain"`) | 3-depth parallax garden (sunlit rain streaks, wet reflecting stone lane, wooden bench, lantern, mature sakura trunk, foreground boughs) + Canvas `'after-rain'` petals. Held until Start press. |
| **Act I (Camera & Silhouette)** | Slow push toward tree; title softens; she notices falling leaf | [OpeningAct.tsx](file:///d:/Projects/gift/src/components/film/OpeningAct.tsx) | GSAP parallax camera push (`1.05×`–`1.20×`), frosted title lifts out, stylized upward-gazing side-profile silhouette (`opening-silhouette`) appears softly beneath canopy. |
| **Act I (Falling Leaf)** | Single hero pink leaf drifts purposefully across her gaze toward eyes | [OpeningAct.tsx](file:///d:/Projects/gift/src/components/film/OpeningAct.tsx) (`.hero-petal--film`) | GSAP curved flight (`xPercent: -30 -> 10`, `scale: 0.52 -> 2.05`), petal burst sparks near close-up eye line. |
| **Phase 2 Transition** | Organic curved eyelids close smoothly over entire viewport | [EyelidTransition.tsx](file:///d:/Projects/gift/src/components/film/EyelidTransition.tsx) | GSAP directly drives curved upper & lower SVG lid contours toward thin rose-lit horizontal slit, settling into warm dark afterglow (`"Her eyes close…"`). Zero per-frame React state updates. |
| **Fade 1 → Tunnel** | Full blackness holds briefly → `"Our Memories"` → pink-gold memory tunnel emerges | [BlackoutCurtain.tsx](file:///d:/Projects/gift/src/components/film/BlackoutCurtain.tsx) (`variant="fade-1"`) + [MemoryGardenCanvas.tsx](file:///d:/Projects/gift/src/components/MemoryGardenCanvas.tsx) (`'tunnel'`) | `blackout-curtain-fill` (`z: 3`) holds opaque blackout above Canvas (`z: 2`), then activates `setGardenMode('tunnel')` + `emitGardenBurst` and dissolves cleanly to reveal rotating pink-gold spiral vortex behind `"Our Memories"`. |
| **Act II Scene 01** | Actual photograph emerges out of the pink-gold tunnel | [MemoryAct.tsx](file:///d:/Projects/gift/src/components/film/MemoryAct.tsx) (`mem-01-beginning`) + [filmTransitions.ts](file:///d:/Projects/gift/src/lib/filmTransitions.ts) | `FilmDirector` preserves `'tunnel'` behind `early-01` emerging via `playSceneTransition(..., { emergeFromTunnel: true })`. |
| **Act II Scenes 02–09** | Full-screen darkroom memory montage across Ch01–Ch06 | [MemoryAct.tsx](file:///d:/Projects/gift/src/components/film/MemoryAct.tsx) + [filmTransitions.ts](file:///d:/Projects/gift/src/lib/filmTransitions.ts) + [MemoryFrame.tsx](file:///d:/Projects/gift/src/components/MemoryFrame.tsx) | Varied compositions (`pair`, `collage`, `world-path`, `panorama`, `contact-reel`, `birthday-altar`, `twilight-still`), subtle Ken Burns camera drift/pull-back, interactive Ch02 notes & Ch05 Birthday Cake wish, click-to-zoom [MemoryLightbox.tsx](file:///d:/Projects/gift/src/components/MemoryLightbox.tsx). |
| **Fade 2** | Second fade to black (`"Some memories never really fade."`) | [BlackoutCurtain.tsx](file:///d:/Projects/gift/src/components/film/BlackoutCurtain.tsx) (`variant="fade-2"`) | Slow dark dissolve bridging Chapter 06 Twilight into the sunset finale. |
| **Act III Finale** | Return to same cherry blossom garden at warm golden sunset + letter + credits | [EndingAct.tsx](file:///d:/Projects/gift/src/components/film/EndingAct.tsx) + [SakuraBackdrop.tsx](file:///d:/Projects/gift/src/components/SakuraBackdrop.tsx) (`atmosphere="sunset"`) | Same tree/bench/lantern landmark under warm sunset glow, gentle camera pull-back, `epilogue-01`, *"To all the little chapters still waiting for us."*, interactive Personal Letter drawer (`Open the Letter`), `View Memories`, `Replay Our Film`, and `Full Scrapbook Index`. |

---

## 2. Safeguards & Fallbacks

- **Hybrid Navigation & Pacing:** [FilmDirector.tsx](file:///d:/Projects/gift/src/components/film/FilmDirector.tsx) synchronizes `FilmClock` autoplay (`Slow`, `1×`, `Brisk`) with Pause/Resume, tab-visibility suspend, Lightbox pause, debounced wheel/trackpad stepping, mobile touch swipe, and keyboard arrows.
- **Audio Safety:** [sync-audio-flag.mjs](file:///d:/Projects/gift/scripts/sync-audio-flag.mjs) checks `public/audio/romantic-cinematic.mp3` before dev/build so absent audio never fires browser `404` console noise while volume/mute/play UI activates cleanly once supplied.
- **SSR, No-JS & Archive Fallback:** Initial SSR HTML renders Act I opening (`Chapter00Cover`) plus full semantic `Chapter01`–`Chapter08` so prerendered `dist/index.html` and No-JS browsers read every chapter and personal letter cleanly.
