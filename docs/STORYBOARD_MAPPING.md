# 12-Frame Storyboard Mapping — Existing React Architecture

**Reference:** `Cherry Blossom Memory Garden Storyboard.png`  
**Codebase:** `d:\Projects\gift` (Vite + React + TypeScript + GSAP + Lenis)

---

## 1. Frame-by-Frame Mapping

| Frame | Storyboard Scene | Mapped Component(s) | Existing Assets & Motion Reuse |
|---|---|---|---|
| **01** | **The Garden After Rain** (`0–6s`) | `Chapter00Cover` + `CherryBlossomCutscene` + `MemoryGardenCanvas` (`after-rain` mode) | Self-hosted `Zodiak`/`Switzer` titles visible from paint; Canvas 2D sakura drift + rain-mist golden bokeh; bespoke layered cherry-blossom canopy SVG. |
| **02** | **She Notices the Leaf** (`6–10s`) | `CherryBlossomCutscene` (Beat 2) | Hero cherry-blossom petal detaches from the upper-right sakura branch on a GSAP cubic-bezier curve. |
| **03** | **The Leaf Approaches** (`10–15s`) | `CherryBlossomCutscene` (Beat 3) | Hero petal scales & rotates gracefully along a curved depth path toward the viewer with soft golden aura. |
| **04** | **The Leaf Touches** (`15–18s`) | `CherryBlossomCutscene` (Beat 4) | Petal settles delicately across the center gaze line as warm blush lighting deepens. |
| **05** | **The Eyes Close** (`18–20s`) | `EyelidTransition` | Bespoke upper + lower curved SVG/clip-path organic eyelid silhouettes with delicate eyelash rims sweep together cleanly, pinching to a warm luminous seam (not a plain opacity fade). |
| **06** | **Into the Memories** (`20–25s`) | `MemoryGardenCanvas` (`tunnel` mode) + `CherryBlossomCutscene` (Beat 6) | Canvas 2D switches cleanly into a radial pink-and-gold spiral particle tunnel with depth-scaled sakura petals & golden dust streaming from the core. |
| **07** | **Memories Appear** (`25–40s`) | `CherryBlossomCutscene` (Beat 7) + `MemoryFrame` + `memories.ts` + `MemoryLightbox` | Actual Polaroid entries from `memories.ts` (`early-01`, `little-01`) float smoothly through depth space (`"That little day."`). Clicking opens `MemoryLightbox`. |
| **08** | **More Memories** (`40–55s`) | `CherryBlossomCutscene` (Beat 8) + `MemoryFrame` (`film` style) + `memories.ts` | Actual 35mm film-strip entries from `memories.ts` (`college-01`, `keep-04`) glide diagonally through warm sakura bokeh (`"The places we remember."`). |
| **09** | **Memory Collage** (`55–65s`) | `CherryBlossomCutscene` (Beat 9) + `MemoryFrame` + `BotanicalFlower` | Polaroids (`little-02`, `birthday-01`, `final-01`) + torn paper handwritten note (`"All the little things... The laughter we still carry..."`) assemble beside blooming `BotanicalFlower` blossoms. |
| **10** | **The Eyes Open** (`65–70s`) | `EyelidTransition` (reverse open) | Upper & lower organic eyelids part smoothly as warm golden-pink daylight floods back in (`"She opens her eyes..."`). |
| **11** | **Return to the Garden** (`70–75s`) | `CherryBlossomCutscene` (Beat 11) + `MemoryGardenCanvas` (`ambient` mode) | Cherry blossom canopy & rain-cleared garden return calmly (`"...and returns to the garden, where the memories feel closer than ever."`). |
| **12** | **Interactive Memory World** (`From 75s`) | `InteractiveGardenHub` (inside `Chapter00Cover`) + `Chapter01`–`Chapter08` + `ChapterNav` + `MemoryLightbox` | Interactive glowing blossoms along the garden path (each opens a curated memory/note + scatters petals) + wooden botanical signpost linking directly to Chapters 01, 02, 03, 04, 05, 07 + Replay/Pause/Scroll controls. |

---

## 2. Preserved Components & Guarantees

- **Zero separate apps:** Everything runs inside `src/App.tsx` with existing `GSAP`, `Lenis`, `MemoryGardenCanvas`, `BotanicalFlower`, `MemoryFrame`, `MemoryLightbox`, `storyConfig.ts`, and `memories.ts`.
- **Real photo preservation:** Cutscene Frames 07–09 render exclusively from `memories.ts` via `MemoryFrame` (or matching `isMemoryPlaceholder` safe rendering), never substituting unrelated stock photography.
- **No-JS & Reduced Motion:** Under `data-motion="reduce"` or without JS (`nojs`), the cutscene never locks the viewport; Frame 12's Interactive Memory Garden and Chapters 01–08 render immediately, visibly, and interactively.
