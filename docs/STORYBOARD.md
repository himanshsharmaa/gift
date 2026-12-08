# Documentary Storyboard — A Garden of Little Memories

**Title:** A Little Film About Us  
**Dedicated to:** Ananya  
**Made with love by:** Himansh  
**Occasion:** Birthday celebration in the final college chapter  
**Emotional Thesis:** Celebrating the memories made together during college without framing the transition as an ending.

---

## 1. Story Inventory & Editable Content Architecture

Because personal photographs, real dates, campus places, and private notes will be added directly by Himansh, **no real-world events, dates, or locations are fabricated.** Every personal slot is cleanly separated into `src/data/storyConfig.ts` and `src/data/memories.ts`.

| Category | Status | Location in Code |
|---|---|---|
| Names (`Ananya`, `Himansh`) | Confirmed from brief | `src/data/storyConfig.ts` |
| Opening & chapter poetic framing | Curated, non-melodramatic copy | `src/data/storyConfig.ts` |
| Early days, college, & little things photos | Structured archival frames ready for files | `public/memories/<chapter>/` + `src/data/memories.ts` |
| Dates & locations | Optional fields (`date?`, `location?`) | `src/data/memories.ts` |
| Hidden notes & inside jokes | Editable placeholder drawers (`[Add personal note...]`) | `src/data/memories.ts` & `src/data/storyConfig.ts` |
| Birthday personal letter | Editable template preserving exact salutation/sign-off | `src/data/storyConfig.ts` |
| Optional audio recording / song | Disabled unless `audio.src` is configured | `src/data/storyConfig.ts` |

---

## 2. The Recurring Signature

> **"A memory is a flower. It blooms for a moment, becomes part of the garden, and remains even after the petals fall."**

How the signature progresses across the film:
1. **Seed & Opening Bloom (Ch 00):** A botanical bud unfolds when the documentary opens, scattering petals into the garden canvas as the cover transitions to Chapter 01.
2. **Timeline Stems (Nav Rail):** The persistent chapter indicator draws each visited chapter as a small flower marker opening along a fine botanical stem.
3. **Chapter Blossoms (Ch 01–06):** Each chapter opens with its own SVG botanical species unfolding smoothly as scroll enters, settling into a calm margin vignette.
4. **Memory Interaction Sparks (Ch 02, 05, 07):** Opening a little memory, tapping a heart mark, making a birthday wish, or unfolding the personal letter blooms a nearby blossom and emits a restrained burst of petals and warm golden particles.
5. **The Full Garden (Ch 08):** All motifs gather into a large closing bloom whose petals drift gently outward before offering a soft replay back to the opening credits.

---

## 3. Chapter-by-Chapter Beat Sheet

| Ch | Title | Emotional Beat | Primary Composition | Scroll Budget & Motion |
|---|---|---|---|---|
| **00** | **The Opening Credits** | Quiet anticipation, personal dedication | `100svh` warm archival documentary cover. Film-slate hairline metadata (`REEL 01 · FOR ANANYA`), delicate central bloom emblem, headline *"A Little Film About Us"*, dedication *"MADE WITH LOVE BY HIMANSH"*, primary button **"Begin our little story"** (plus skip/scroll cue). | Gentle intro settle (<= 1.4s). Button blooms flower, releases petal drift, smoothly glides to Ch 01. Never locks scroll. |
| **01** | **Once Upon a Time** | Warm nostalgia, early beginnings | Asymmetric 12-col editorial spread with old-film sprocket perforations, dated timeline markers, and Polaroid-proportioned memory frames with handwritten margin notes. | Scrubbed flower bud opening + clip-inset photo reveal (`1.12 -> 1.0`) + subtle parallax inside frames. |
| **02** | **The Little Things** | Playfulness, fondness, humor | Organic scattered scrapbook cluster + interactive **"Open a little memory"** flower/note cards and clickable tiny heart accents that pop softly and reveal captions/dates/notes. | Gentle stagger settle (`<= 0.5s` spread), click blooms petals & opens memory detail modal/card. |
| **03** | **Our Little World** | Familiarity, gratitude for shared places | Illustrated winding botanical campus path (SVG route drawn cleanly) linking editable place stops (`[Place 01]`, `[Place 02]`, `[Place 03]`) with horizontal/stacked film-strip memory frames. | SVG path `strokeDashoffset` gently scrubs with scroll progress; photos reveal along the path. |
| **04** | **The Days We Want to Keep** | Joyful peak, visual abundance | The most photograph-rich chapter. Varied editorial pacing: 1 full-bleed framed panoramic memory, 2-up asymmetric editorial pair, horizontal film-strip track (vertical stack on mobile/reduced), and quiet still space. | Varied photo transitions (clip reveal, paper slide, subtle settle), punctuated by deliberate stillness. |
| **05** | **The Birthday Chapter** | Celebration, radiant warmth | Warm sunlight-kissed butter-ivory ground shift. Centered portrait/memory vignette framed by botanical flora, illustrated multi-tier birthday cake SVG with candle, and **"Make a wish"** interaction. | Clicking **"Make a wish"** lights/animates the gentle candle glow, releases warm golden sparkles and rose petals, and unveils the birthday keepsake note. |
| **06** | **The Last Birthday in This Chapter** | Tender, bittersweet, grounded hope | Slow, quiet cinematic layout. Wide archival frame with soft warm light-leak tint behind the paper edge (never obscuring text), timeline marker showing the final college milestone, and a still, calm handwritten margin note. Copy: *"One last birthday in these familiar corridors."* | Slower `1200ms` settle pacing; quiet petal deceleration; deliberate breathing room so copy lands without melodrama. |
| **07** | **A Letter for You** | Intimacy, sincerity | Folded linen-textured letter envelope sealed with a pressed-flower wax/botanical ribbon emblem. Button **"Open your letter"** unfolds the stationery sheets smoothly, blooming a corner flower. | Envelope flap rotation + paper unfold transition; readable accessible text both inside `<button>`/`aria-expanded` region and static view. |
| **08** | **The Epilogue** | Optimism, continuity | Final keepsake photograph slot, large serene botanical bloom at rest, subtle particle heart outline formed briefly on arrival/hover, closing dedication, and **"Play our memories again"** button returning cleanly to Ch 00. | Large flower unfold + outward drifting petals + smooth return scroll to top on replay. |

---

## 4. Emotional Guardrails (Do / Do Not)

- **Do:** Maintain warmth, sincerity, lightness, and room to breathe. Every photo frame stays crisp and sharp so real faces and details shine when added.
- **Do Not:** Use generic clipart balloons, flashing neon confetti, heavy black voids, sad breakup clichés, or fabricated details pretending to be Himansh and Ananya's real past.
