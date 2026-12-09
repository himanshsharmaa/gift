# Integration & Conflict Assessment Plan

**Audit finding:** Merging or fast-forwarding **`feat/cinematic-birthday-film` (`f53714a`)** onto **`main` (`e446480`)** carries **zero Git textual merge conflicts** at this snapshot because `feat/cinematic-birthday-film` is strictly `2` commits ahead and `0` commits behind `main`.

*(Safety caveat: remote `origin` was NOT fetched per read-only rules. Always confirm remote status via `git fetch origin` before fast-forwarding or pushing `main`.)*

---

## 1. Overlap & Architectural Risk Matrix

| File / Subsystem | Status Between `main` and `feat/cinematic-birthday-film` | Risk Level | Integration Notes |
|---|---|---|---|
| `src/App.tsx` | Heavily rewritten (`242` line diff) | **Low (clean fast-forward), Medium (semantic care)** | Replaces initial unconditional Lenis boot with `'ssr-initial' -> 'cinema' / 'archive'` mode router so Lenis & `FilmDirector` never contend for wheel events. Preserve conditional effect guard `[experienceMode]`. |
| `src/lib/motion.ts` | Small additive edit (`+7` lines) | **Very Low** | Only widens `GardenCanvasMode` to include `'after-rain' | 'sunset' | 'darkroom' | 'tunnel'` and adds `setGardenMode()`. Backward compatible with `main`. |
| `src/components/MemoryGardenCanvas.tsx` | Additive expansion (`324 -> 467` lines) | **Low** | Preserves single `<canvas>` loop and existing bursts; adds tunnel & mode atmosphere branches. Note: `'tunnel'` branch is currently uncalled. |
| `src/components/Chapter00Cover.tsx` | Rewritten (`112` line diff) | **Low** | Aligned visually with Act I `OpeningAct` while preserving semantic `<h1>`, SSR static fallback anchor, and burst feedback. |
| `src/components/ChapterNav.tsx` | Additive prop (`+12` lines) | **Very Low** | Adds optional `onReturnToFilm` pill visible only in Archive mode. |
| `src/components/Chapter01`–`08`, `MemoryFrame`, `MemoryLightbox`, `BotanicalFlower` | Identical (`0` line diff!) | **None** | `feat/cinematic-birthday-film` reuses every existing chapter & media component unchanged. |
| `src/data/memories.ts` | Identical (`0` line diff!) | **None** | Manifest untouched across branches. |
| `src/data/storyConfig.ts` | Additive edit (`+76` line diff) | **Very Low** | Adds `film` and updated `cover` metadata + configures `/audio/romantic-cinematic.mp3`; keeps all existing `ch01`–`ch08` keys intact. |
| `src/styles/base.css` & `src/main.tsx` | Minimal tweaks (`+13` lines CSS, `film.css` import) | **Low** | Drops `z-index: 1` stacking trap on `.doc-shell` and transparent header band so dark Fades & Cinema stages render seamlessly over Canvas. |
| `src/entry-server.tsx` & `scripts/prerender.mjs` | Identical (`0` line diff!) | **None** | SSR + `404.html` generation preserved cleanly. |

---

## 2. Recommended Ordered Integration Sequence (Once Approved by User)

If moving forward cleanly on `feat/cinematic-birthday-film` (and preparing to merge back into `main` later):

1. **Sync check with remote (no overwrite):**
   - Run `git fetch origin` and check `git log HEAD..origin/main` to verify remote `main` has not diverged while offline.
2. **Switch / continue work on `feat/cinematic-birthday-film` (or fast-forward `main` only after reviewing gaps):**
   - Because `feat` is `2` clean commits ahead of `e446480`, merging `feat/cinematic-birthday-film` into `main` via `--ff-only` lands every 3-Act feature with zero conflict markers once cleanup & asset insertion are ready.
3. **Targeted housekeeping commit on `feat/cinematic-birthday-film` (before personal assets):**
   - Either delete dead `src/lib/filmTransitions.ts` OR wire `MemoryAct` cleanly through it so there is zero unreferenced motion helper.
   - Refresh `docs/STORYBOARD_MAPPING.md` to accurately reflect `OpeningAct` / `BlackoutCurtain` / `MemoryAct` / `EndingAct` (or add optional eyelid/tunnel beats if desired).
   - Update `scripts/verify-prototype.mjs` selector (`button.btn-cinema-start`) or deprecate in favor of `scripts/qa-suite.mjs`.
4. **Optionally pull reference SVG art (`f336081`):**
   - Treat historical agent checkpoint `refs/agents/.../checkpoints/turn/3` **strictly as reference** — do **NOT** merge it (its tree overwrites `App.tsx`/`filmScenes.ts` backward cleanly without `src/components/film/*`). If a girl silhouette or park bench/lantern from `f336081:src/components/cutscene/CutsceneScenery.tsx` is wanted inside `SakuraBackdrop.tsx`, cherry-pick only the SVG paths manually.
5. **Supply final memories & optional soundtrack, then run full Gate:**
   - Populate `public/memories/*` & `src/data/memories.ts`, finalize `src/data/storyConfig.ts`, add `public/audio/romantic-cinematic.mp3` if desired, run `npm run typecheck; npm run lint; npm run build; node scripts/qa-suite.mjs`, visually verify real photographs on desktop & mobile, then fast-forward `main`.
