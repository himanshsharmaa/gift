# Design System — A Garden of Little Memories

**Direction Statement:**  
`Material calm (+ Editorial catalogue) for Ananya's Birthday Documentary: A botanical flower blooms from gathered petals when the visitor opens the cover, scrolls across chapters, opens a memory, or makes a birthday wish, leaving every revealed photograph rooted in the garden. Ground #FFFDF9 / #FFF9F2, ink #493A3B / #332526, owned rose #9C445D / #D98199 (+ sage #C8D8C0 & butter sunlight #F7E9B5 for botanical/birthday chapters). Display Zodiak at 80–120px (1440) / 47–58px (390), paired with Switzer body and restrained handwritten notes. Clock power3/expo (400 / 800 / 1200ms calm ladder).`

---

## 1. Color System & Contrast Verification

The palette pairs warm archival cotton-paper grounds with deep cocoa-brown ink and botanical accents reserved strictly for illustrations, pressed-flower blossoms, and chapter washes. Secondary inks use solid mixed values rather than translucent alpha so contrast remains compliant across every surface.

### Surface & Ground Tokens
| Token | Hex | Role |
|---|---|---|
| `--bg-ivory` | `#FFFDF9` | Primary ground: Ch 00, Ch 04, Ch 07, Ch 08 |
| `--bg-paper` | `#FFF9F2` | Warm archival paper: Ch 01, Ch 02 |
| `--bg-sage-wash` | `#EFF4EC` | Soft botanical paper wash: Ch 03 (College World) |
| `--bg-butter-wash` | `#FCF5DC` | Sunlight-warmed paper wash: Ch 05 (Birthday Chapter) |
| `--bg-peach-wash` | `#FDF2EB` | Sunset light-leak paper wash: Ch 06 (Last College Birthday) |
| `--bg-blush-tint` | `#F7DDE5` | Interactive floral card fill & petal tone |
| `--surface-card` | `#FFFFFF` | Polaroid / archival mat board & envelope paper |
| `--surface-raise` | `color-mix(in oklab, var(--fg) 5%, var(--bg))` | Quiet tonal button / control surface |

### Ink & Botanical Accent Tokens
| Token | Hex | Contrast vs `#FFFDF9` | Role |
|---|---|---|---|
| `--fg-deep` | `#332526` | `14.42:1` | Display titles, hero lockups, primary controls |
| `--fg` | `#493A3B` | `10.59:1` | Primary body copy, captions, notes |
| `--fg-muted` | `#6B5657` | `6.68:1` | Dates, chapter indexes, metadata (passes `>= 4.5:1` on all chapter grounds; `#8B7475` was rejected after failing at `3.39:1` on blush) |
| `--accent-rose-ink` | `#9C445D` | `6.08:1` | Readable interactive rose ink, active chapter indicators, primary button surface (with `#FFFDF9` ink at `6.08:1`) |
| `--accent-rose` | `#D98199` | decorative | Pressed petals, flower blooms, subtle borders |
| `--accent-strawberry` | `#F2B7C5` | decorative | Inner petal gradients, soft blush seals |
| `--accent-peach` | `#F5D0BB` | decorative | Warm light-leak wash edges & peach blossoms |
| `--accent-butter` | `#F7E9B5` | decorative | Candlelight glow halo, sparkle motes, pollen centers |
| `--accent-lavender` | `#E7DEF3` | decorative | Forget-me-not / evening blossom accents |
| `--accent-sage` | `#C8D8C0` | decorative | Botanical stems, leaves, campus path markers |
| `--accent-sage-ink` | `#3F5239` | `8.34:1` | Readable botanical badge/location ink |

### Section Ground Hand-Off Rules
- Chapter ground changes occur cleanly across generous section padding (`clamp(5rem, 8vw, 9rem)`) via scrubbed `--bg` interpolation, while `--fg` flips cleanly so mid-transition contrast never drops below `4.5:1`.
- Zero rainbow gradients, zero `#000` black voids, and zero neon accents.

---

## 2. Typography System (Self-Hosted WOFF2)

Self-hosted in `public/fonts/` so external CDNs or offline viewing never degrade font rendering:

1. **Display Serif (`--font-display`):** **Zodiak** (Indian Type Foundry / Fontshare, OFL — Variable + Roman/Italic weights 400, 500, 700). Warm editorial serifs with subtle calligraphic charm that match pressed flowers and vintage documentary title cards.
2. **Body & UI Sans (`--font-body`):** **Switzer** (Indian Type Foundry / Fontshare, OFL — weights 400, 500, 600). Clean, legible neo-grotesk for story copy, captions, buttons, and lightbox metadata.
3. **Handwritten Accent (`--font-hand`):** **La Belle Aurore** / restrained calligraphic note face (OFL, self-hosted WOFF2) used **sparingly** (`<= 1–2` short personal margin annotations per chapter, never for navigation or body paragraphs).

### Fluid Type Scale (Anchored in `rem`, `MAX <= 2.5x MIN`)
| Token | Mobile (`390px`) | Desktop (`1440px`) | Leading | Tracking | Usage |
|---|---|---|---|---|---|
| `--step-hero` | `52px` (`3.25rem`) | `112px` (`7.0rem`) | `0.94` | `-0.02em` | Ch 00 cover title (`h1`) |
| `--step-display` | `40px` (`2.5rem`) | `80px` (`5.0rem`) | `0.98` | `-0.018em` | Chapter display headings (`h2`) |
| `--step-h3` | `24px` (`1.5rem`) | `36px` (`2.25rem`) | `1.12` | `-0.01em` | Sub-beats, letter salutation, modal titles |
| `--step-lead` | `18px` (`1.125rem`) | `23px` (`1.4375rem`) | `1.45` | `0` | Poetic chapter lead lines |
| `--step-body` | `16px` (`1.0rem`) | `18px` (`1.125rem`) | `1.6` | `0` | Editorial prose & personal letter |
| `--step-meta` | `13px` (`0.8125rem`) | `14px` (`0.875rem`) | `1.4` | `+0.03em` | Dates, chapter markers, controls (`>= 12px` floor enforced) |
| `--step-hand` | `18px` (`1.125rem`) | `22px` (`1.375rem`) | `1.35` | `0` | Polaroid margin annotations & date stamps |

---

## 3. Spacing, Grid & Paper Substrate

- **Grid:** 12 columns on desktop (`>= 768px`), `--margin: clamp(1.25rem, 0.786rem + 1.905vw, 3rem)` (`20px -> 48px`), `--gutter: clamp(0.75rem, 0.56rem + 0.8vw, 1.5rem)` (`12px -> 24px`). 6 columns on mobile (`< 768px`).
- **Reading Measure:** Body copy capped at `54ch`–`62ch`; headlines at `14ch`–`18ch` so lines remain balanced.
- **Paper Substrate Texture:** Subtle SVG `feTurbulence` paper grain rendered strictly inside a `z-index: -1` substrate pseudo-layer at `opacity: 0.035` (`pointer-events: none`), NEVER layered over text, UI controls, or photographs.
- **Light Leaks:** Soft radial corner sunlight wash (`opacity: 0.25` in `#F5D0BB` / `#F7E9B5` on Ch 05 & Ch 06 backgrounds only, dithered cleanly with paper texture).

---

## 4. Photograph Frames & Archival Placeholders

Every photograph is framed according to its chapter's documentary grammar—never cropped abruptly over faces, always preserving natural aspect ratio (`aspect-ratio` set via manifest to keep `CLS = 0`), with `object-position: ${x}% ${y}%`:

1. **Documentary Sprocket Film Frame (Ch 01, Ch 04):** Ivory border with subtle vintage 35mm sprocket edge cutouts along top/bottom or sides, archival frame counter (`FRAME 04A`), date label, and crisp image mat.
2. **Mounted Polaroid Print (Ch 01, Ch 02, Ch 04):** Crisp `#FFFFFF` archival paper border (`10px` sides/top, `44px` bottom margin for handwritten caption/date), tiny translucent washi-tape or pressed-leaf corner tab (`pointer-events: none`).
3. **Editorial Full-Bleed / Wide Mat (Ch 04, Ch 06, Ch 08):** Clean museum mat frame with thin `1px` cocoa-tint hairline (`14%` opacity) and separate editorial caption column below/beside the photo (never overlapping faces).
4. **Placeholder State (Before Real Photos Arrive):**
   - Renders an artistic botanical line-art camera/flower etching inside the exact target aspect-ratio frame on warm tinted paper (`#F9F2E8`), displaying the **Memory ID, recommended folder path, preferred orientation/aspect, and editable caption**, so Himansh can visually inspect the complete documentary layout immediately and drop files in with zero guesswork.

---

## 5. Botanical SVG & Canvas 2D Garden Grammar

### Bespoke Botanical Flower Library (`src/components/BotanicalFlower.tsx`)
Five distinct multi-layer SVG blossoms sharing one clean fine-line ink (`#493A3B` stroke at `1.2px`, `stroke-linecap: round`) + translucent pastel petal fills:
1. **Wild Rose / Peony** (Ch 00 Cover, Ch 05 Birthday) — layered curved petals unfurling radially from an amber pollen core.
2. **Cosmos Blossom** (Ch 01 Early Days, Ch 02 Little Things) — 8 notched petals with delicate radial vein lines.
3. **Botanical Sprig & Chamomile Daisy** (Ch 03 College Path, Ch 06 Last College Birthday) — slender sage stem + small clustered daisies.
4. **Pressed Forget-Me-Not** (Ch 04 Days We Keep, Ch 07 Letter Seal) — 5 rounded petals with golden stamen ring.
5. **Full Garden Bloom** (Ch 08 Epilogue) — multi-petal radiant lotus-rose composition that opens outward as petals drift.

### Canvas 2D Memory Garden (`src/components/MemoryGardenCanvas.tsx`)
- Single fixed `<canvas aria-hidden="true">` behind content (`z-index: 0`), DPR clamped to `min(dpr, 2)`.
- Renders 3 calm depth strata:
  - Soft sun-mote sparkles (`#F7E9B5`, gentle opacity sine shimmer).
  - Floating organic petals (2-bezier teardrop/rose-petal shapes rotating softly in 2.5D tilt, tinted `#F7DDE5`, `#F2B7C5`, `#F5D0BB`, `#E7DEF3`).
  - Subtle tiny outline hearts (drawn sparingly on interactions and Ch 02/05/08 accents).
- **Cursor Interaction:** On fine pointers, moving near drifting petals gently parts them aside (`<= 45px` repulsion radius, damped velocity) like brushing past flower petals in a quiet garden.
- **Deterministic Burst API (`emitGardenBurst(x, y, variant)`):** Emits 14–22 petals/sparkles/hearts on explicit user interaction (opening story, memory card, heart pop, cake wish, letter unfold, epilogue bloom). Zero infinite explosions.

---

## 6. Motion Tokens & Choreography Ladder

| Token | Value | Curve | Use |
|---|---|---|---|
| `--dur-1` | `120ms` | `--ease-micro` (`cubic-bezier(.33,1,.68,1)`) | Press feedback |
| `--dur-2` | `200ms` | `--ease-micro` | Hover tone shifts, focus rings, button states |
| `--dur-3` | `400ms` | `--ease-enter` (`cubic-bezier(.25,1,.5,1)`) | Calm micro-UI enters, modal fades |
| `--dur-4` | `600ms` | `--ease-move` (`cubic-bezier(.76,0,.24,1)`) | Memory card reveals, envelope unfold |
| `--dur-5` | `800ms` | `--ease-reveal` (`cubic-bezier(.16,1,.3,1)`) | Display line rises, photo clip-inset reveals |
| `--dur-6` | `1200ms` | `--ease-reveal` | Cover opening bloom & calm chapter transitions |

- **One Easing Family:** `power2`/`power3`/`expo` deceleration for entrances, `power2.in` for exits, `none` (`linear`) strictly for scroll-scrubbed timelines.
- **Visible-by-Default Guarantee:** All copy, photos, and controls render visible in initial HTML/CSS. Scroll reveals lazily apply `inset(10% 8%)` or `y: 22px` only at trigger time, and revert cleanly.

---

## 7. Responsive Re-Composition

| Breakpoint | Width | Key Re-Composition Decisions |
|---|---|---|
| **Desktop Wide** | `1920 x 1080` | Full 12-col asymmetric editorial compositions, persistent floating right/left botanical chapter rail, horizontal film strip pin in Ch 04 (`<= 140vh`), cursor petal parting enabled. |
| **Laptop** | `1440 x 900` | Ideal reference composition (`100svh` cover cleanly framed with zero vertical clipping). |
| **Tablet** | `1024 x 768` | Simplified 2-column scrapbook clusters, compact chapter indicator pill, ambient petal count reduced to `24`. |
| **Mobile** | `390 x 844` | Distinct stacked editorial layout: zero pinned horizontal tracks (Ch 04 turns into native smooth snap cards / vertical film strip), full-width photo cards with captions beneath, bottom floating compact chapter + motion pill (`44x44px` touch targets), ambient particles reduced to `16`, pointer hover/repulsion disabled. |
| **Small Mobile** | `360 x 800` | Fluid type floors (`>= 16px` body, `>= 13px` meta, `52px` display hero scaled smoothly without overflow), zero horizontal scroll. |
