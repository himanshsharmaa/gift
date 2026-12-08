# Project Audit — A Garden of Little Memories

**Date:** 2026-12-09  
**Workspace:** `d:\Projects\gift`  
**Recipient / Sender:** `Ananya` / `Himansh`  
**Workflow:** Gravitas Engineering Discipline + Awwwards Web Design (10-Step Loop)

---

## 1. Initial Workspace Grounding

An inspection of `d:\Projects\gift` was performed prior to scaffolding any application code:

- **Existing Repository / Code:** Empty directory (`NO_GIT_REPO`, zero source files, no existing `package.json`, no pre-existing routes or assets).
- **Available Runtimes:**
  - Node.js `v22.13.1`
  - npm `10.9.2`
  - Python `3.10.8` & `3.14.2`
  - Google Chrome installed at `C:\Program Files\Google\Chrome\Application\chrome.exe`
- **Installed Skills:**
  - `awwwards-web-design` (global: `C:\Users\xploit\.agents\skills\awwwards-web-design\SKILL.md`)
  - `gravitas` (installed locally to `.agents\skills\gravitas\SKILL.md`; `doctor.py` confirmed `gravitas_core_detected: true`)
  - `gsap-core`, `gsap-scrolltrigger`, `gsap-performance`

---

## 2. Technical Architecture Assessment

Because no existing repository exists, we are selecting the leanest architecture capable of delivering cinematic scroll choreography, responsive photography frames, and deterministic botanical particle motion:

| Layer | Selection | Rationale |
|---|---|---|
| **App Framework** | Vite + React + TypeScript | Fast HMR, strict static typing for the editable photo/memory manifest (`src/data/memories.ts`), clean modular components, small bundle footprint. |
| **Static/No-JS Resilience** | Build-time HTML Prerender (`scripts/prerender.mjs`) + `hydrateRoot` | Satisfies the Awwwards *Visible-by-Default* house law: all chapters, headings, captions, letters, and photo slots exist in server/static `index.html` even if JavaScript is disabled or slow. |
| **Motion Engine** | GSAP (`gsap`, `ScrollTrigger`, `SplitText`, `CustomEase`, `@gsap/react`) + Lenis (`lenis`) | Single unified scroll/timeline authority. Lenis runs with `autoRaf: false` driven strictly by `gsap.ticker` and synced to `ScrollTrigger.update`. Motion is wrapped inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` and gated by `<html data-motion="full|reduce">`. |
| **Particle / Flower Garden** | Native HTML5 Canvas 2D (`MemoryGardenCanvas`) | Prompt explicitly prohibits installing Three.js / R3F just for floating hearts/petals. A single DPR-capped, offscreen-paused Canvas 2D engine renders drifting petals, twinkling sunbeams, cursor gentle parting, and deterministic click/scroll bursts at 60fps with zero WebGL bloat. |
| **Duplicate Engines Avoided** | No Framer Motion (`motion/react`), no Three.js, no React Three Fiber | Eliminates competing scroll/animation loops on the same DOM nodes. |
| **Typography Hosting** | Self-hosted WOFF2 fonts (`public/fonts/`) | Eliminates third-party font CDN latency/failures and avoids overused Google Fonts defaults. |

---

## 3. What Needs to Be Built

1. **Documentation & Design Specs:** `docs/STORYBOARD.md`, `docs/REFERENCE_STUDY.md`, `DESIGN.md`, `docs/PHOTO_ASSET_GUIDE.md`, and `docs/QA_REPORT.md`.
2. **Design & Motion Core:** Tokenized warm botanical paper palette, fluid typography scale, `boot.html` motion-gate snippet with CSS intro deadline, and a clean reduced-motion / pause toggle.
3. **Configurable Personalization & Photo Manifest:**
   - `src/data/storyConfig.ts` (recipient name `Ananya`, creator `Himansh`, documentary copy, editable personal letter, optional audio path).
   - `src/data/memories.ts` (typed `Memory` manifest mapped to `public/memories/*` folders, per-photo focal point, aspect ratio, chapter, optional date/location/personal note, and graceful archival frames when photos are not yet added).
4. **Canvas 2D Memory Garden & SVG Botanical Library:**
   - Bespoke SVG botanical flowers (Cosmos, Wild Rose, Daisy, Forget-Me-Not, Tulip/Peony forms) that bloom across chapters and interactions.
   - Single Canvas 2D backdrop layer behind content (`aria-hidden="true"`, DPR capped, reduced-motion static fallback, burst method for interactive blooms/hearts/cake wish).
5. **9 Documentary Chapters (00 through 08) + Persistent Chrome:**
   - Chapter 00 (Opening Credits / Documentary Cover)
   - Chapter 01 (Once Upon a Time)
   - Chapter 02 (The Little Things + interactive "Open a little memory")
   - Chapter 03 (Our Little World / College path)
   - Chapter 04 (The Days We Want to Keep / Multi-layout editorial montage)
   - Chapter 05 (The Birthday Chapter + interactive illustrated cake & "Make a wish")
   - Chapter 06 (The Last Birthday in This Chapter / Hopeful college milestone)
   - Chapter 07 (A Letter for You + interactive unfolding letter)
   - Chapter 08 (The Epilogue + closing flower bloom + "Play our memories again")
   - Supporting utilities: Accessible Photo Lightbox (keyboard Esc + arrow keys + touch swipe), Persistent Botanical Chapter Rail, Optional Audio Toggle (off by default, no autoplay), Motion/Pause Controls, and custom 404 route.
6. **Automated Verification & QA Evidence:** TypeScript check, production build + prerender check, Playwright multi-viewport (`1920x1080`, `1440x900`, `1024x768`, `390x844`, `360x800`) and multi-scenario (`normal`, `nojs`, `reduced`, `cdn-blocked`, keyboard tab walk, live motion toggle, reverse scroll) audit.
