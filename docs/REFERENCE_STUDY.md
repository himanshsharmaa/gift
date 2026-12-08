# Reference Study — Design, Motion & Particle Architecture

**Date:** 2026-12-09  
**Purpose:** Synthesize concrete design, animation, canvas particle, and accessibility patterns before writing application code.

---

## 1. Awwwards Web Design Corpus & Craft Principles

Studied `awwwards-web-design/SKILL.md` and its supporting references (`directions.md`, `jury-lens.md`, `motion.md`, `typography.md`, `color.md`, `layout.md`, `imagery.md`, `interaction.md`, `content-voice.md`, `quality-gates.md`, `casebook.md`).

### Key Patterns Adapted
1. **Material Calm + Editorial Catalogue Hybrid:**
   - Warm ivory paper ground justified literally by the personal scrapbook/documentary journal subject (`era-residence`, `floema` material warmth, `tracing-art` archival clarity).
   - 400ms / 800ms / 1200ms calm motion ladder (`era-residence`, `son-daven`) paired with `expo.out` (`--ease-reveal`) for editorial reveals.
   - Four-corner chrome / persistent reading index (`the-renaissance-edition` chapter rail, `fluid-glass` active section indicator).
2. **Visible-by-Default Boot Contract:**
   - Never start body copy, headings, or photographs at `opacity: 0` waiting for JS or ScrollTrigger.
   - Any above-the-fold intro animation uses a CSS deadline fallback (`--intro-deadline: 2s`) and JS hands off cleanly via `data-intro-owned`.
   - Below-the-fold photo/text reveals settle via transform/clip (`inset(12% 8%)` -> `inset(0%)`) only in the exact frame ScrollTrigger activates, so stalled JS or screenshots never show blank spaces.
3. **Crafted vs. Slop Rules Enforced:**
   - Native cursor kept (`cursor: none` avoided); optional fine-pointer subtle petal attraction or minimal label cue only where appropriate.
   - Hover states never lift/bounce boxes (`hover lift` avoided); state feedback is tonal surface shift, gentle image zoom (`<= 1.04x`) inside `overflow: clip`, or subtle label shift inside a static box.
   - No saturated neon colors, no purple-blue AI gradients, no grain sheet laid over readable text (grain stays strictly on the background substrate layer below text), no tiny `< 12px` labels.

---

## 2. Motion Stack Research (GSAP, ScrollTrigger, Lenis, Motion for React)

### Unified Engine Architecture
- **GSAP + ScrollTrigger + SplitText + CustomEase** (`gsap` v3.15+ / npm latest):
  - `SplitText` (`aria: 'auto'`, `autoSplit: true`, padded `.rv-line-mask`, reverted `onComplete`) used strictly on major display headlines so glyphs are never clipped and screen readers/find-in-page keep clean text nodes.
  - `ScrollTrigger.config({ ignoreMobileResize: true })` prevents iOS URL bar jump-refreshes.
  - All scroll effects and timelines live inside `gsap.matchMedia()` conditioned on `(prefers-reduced-motion: no-preference)` and our in-page `data-motion="full"` state.
  - Reverse scrolling works naturally: scrubbed timelines reverse smoothly without sudden resets, and triggered reveals use `once: true` so elements do not flash off/on when scrolling back up.
- **Lenis (`lenis`) + GSAP Ticker Sync:**
  - Configured with `{ autoRaf: false, lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: true, stopInertiaOnNavigate: true, respectReducedMotion: true }`.
  - Driven from `gsap.ticker.add((time) => lenis.raf(time * 1000))` with `gsap.ticker.lagSmoothing(0)` and `lenis.on('scroll', ScrollTrigger.update)` so smooth scroll and ScrollTrigger never drift by 1 frame.
  - `lenis.stop()` / `lenis.start()` invoked cleanly whenever the Lightbox dialog is open.
- **Motion for React (`motion/react`) Assessment — Unnecessary:**
  - The prompt instructs: *"Do not introduce multiple animation engines for the same element."*
  - Because GSAP already handles timelines, ScrollTrigger, interactive button micro-states, envelope unfolding, and modal transitions cleanly via `@gsap/react` (`useGSAP`), adding Motion for React would double bundle weight and risk conflicting transform/style ownership. We therefore omit `motion` and keep **GSAP + CSS transitions** as our single cohesive stack.

---

## 3. React Bits Particle & Background Patterns (Canvas 2D)

Studied React Bits **Particles**, **Threads**, and **Galaxy** patterns alongside MDN Canvas 2D API:

| Reference | Technique Studied | What We Adapt | What We Reject |
|---|---|---|---|
| **Particles** | Floating sprites, soft glow, gentle cursor repulsion/attraction, click bursts | A single DPR-capped (`<= 2`) `<canvas aria-hidden="true">` rendering soft botanical petals, muted golden sunlight motes, and tiny heart outlines. Pointer proximity softly parts/nudges petals; clicks on flowers/hearts/wish trigger a gentle burst of 14–22 particles. | Dense 200+ neon particle clouds, constellation mesh lines, endless particle explosions on every click. |
| **Threads** | Organic Bezier/sine curves reacting gently to cursor & scroll | Subtle floating silk/stem filaments or soft curved petal drift trajectories (`sin`/`cos` harmonic drift modulated by scroll velocity). | Full-screen bright glowing synthwave wave bands. |
| **Galaxy** | Depth scaling (`z`-layer parallax, size/alpha attenuation) | 3 subtle depth strata for drifting petals (distant soft blur/low alpha, midground crisp petals, foreground slow drifting blooms) creating parallax depth without Three.js. | Cosmic starfields, warp-speed streaks, dark space aesthetics. |

### Performance & Accessibility Guardrails for Canvas 2D
- Zero per-frame React state updates (`useRef` + mutable typed particle pool inside RAF).
- Paused automatically when `document.hidden === true` (`visibilitychange`) or when user activates reduced motion / Pause Decorative Motion.
- Reduced particle budget on mobile (`< 768px`: ~18 ambient petals vs ~36 on desktop).
- Deterministic seed table (`mulberry32` PRNG) for initial garden layout and reproducible burst angles.

---

## 4. Accessibility & Reduced Motion Guidance

- **`prefers-reduced-motion: reduce` + Live In-Page Toggle:**
  - Inline `<script>` in `index.html` sets `data-motion="full|reduce"` before first paint.
  - In `reduce` mode: Lenis disabled, GSAP `matchMedia` reverts scroll transforms/pins, Canvas 2D renders a single serene still botanical arrangement (`0` continuous RAF loops), horizontal film strip becomes a normal vertical/scrollable gallery, and transitions resolve to clean `<= 200ms` opacity/color changes.
  - A persistent accessible toggle ("Pause motion" / "Resume motion") lets any visitor pause ambient petals/animations anytime (satisfying WCAG 2.2.2).
- **Lightbox & Interactive Accessibility:**
  - Native `<dialog>` / `aria-modal="true"` semantics with focus trap, `Escape` key closing, focus restoration to the triggering memory card, `ArrowLeft`/`ArrowRight` navigation, and touch swipe support.
  - Skip-to-content link as first tab stop, `:focus-visible` `2px` cocoa ring (`> 8:1` contrast on ivory), minimum `44x44px` primary touch targets, and strict `>= 4.5:1` text contrast across every chapter surface.
