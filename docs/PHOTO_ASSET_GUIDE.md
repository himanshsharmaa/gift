# Photo & Audio Asset Placement Guide

This documentary is designed so **Ananya & Himansh's real photographs** sit at the emotional center without requiring any layout changes when you add them.

> **Privacy Note:** Keep original high-resolution photos backed up safely outside this project. Never upload private photos to third-party servers without consent. If you publish this site to a public URL, anyone with that URL can view the photos inside `public/memories/`.

---

## 1. Folder Structure

Place your photographs inside `public/memories/` using the chapter folders below:

```text
public/
└── memories/
    ├── early-days/         # Chapter 01 — Once Upon a Time
    ├── little-things/      # Chapter 02 — The Little Things
    ├── college/            # Chapter 03 — Our Little World
    ├── favourite-moments/  # Chapter 04 — The Days We Want to Keep
    ├── birthday/           # Chapter 05 — The Birthday Chapter
    ├── final-chapter/      # Chapter 06 — The Last Birthday in This Chapter & Epilogue
    └── audio/              # Optional personal voice note or instrumental track
```

---

## 2. Recommended Photo Inventory & Aspect Ratios

| Chapter | Memory ID | Recommended Folder & Filename | Preferred Orientation / Ratio |
|---|---|---|---|
| **Ch 01: Early Days** | `early-01` | `early-days/early-01.jpg` | Portrait (`3:4`) or `4:5` |
| **Ch 01: Early Days** | `early-02` | `early-days/early-02.jpg` | Landscape (`4:3`) |
| **Ch 01: Early Days** | `early-03` | `early-days/early-03.jpg` | Square / Polaroid (`1:1`) |
| **Ch 02: Little Things** | `little-01` | `little-things/little-01.jpg` | Polaroid (`4:5`) |
| **Ch 02: Little Things** | `little-02` | `little-things/little-02.jpg` | Polaroid (`1:1`) |
| **Ch 02: Little Things** | `little-03` | `little-things/little-03.jpg` | Polaroid (`4:5`) |
| **Ch 02: Little Things** | `little-04` | `little-things/little-04.jpg` | Landscape (`4:3`) |
| **Ch 03: College World** | `college-01` | `college/college-01.jpg` | Landscape (`16:10`) |
| **Ch 03: College World** | `college-02` | `college/college-02.jpg` | Portrait (`4:5`) |
| **Ch 03: College World** | `college-03` | `college/college-03.jpg` | Landscape (`4:3`) |
| **Ch 04: Days We Keep** | `keep-01` | `favourite-moments/keep-01.jpg` | Wide Cinematic (`16:9` or `3:2`) |
| **Ch 04: Days We Keep** | `keep-02` | `favourite-moments/keep-02.jpg` | Portrait (`3:4`) |
| **Ch 04: Days We Keep** | `keep-03` | `favourite-moments/keep-03.jpg` | Portrait (`3:4`) |
| **Ch 04: Days We Keep** | `keep-04` | `favourite-moments/keep-04.jpg` | Film Strip (`4:3`) |
| **Ch 04: Days We Keep** | `keep-05` | `favourite-moments/keep-05.jpg` | Film Strip (`4:3`) |
| **Ch 04: Days We Keep** | `keep-06` | `favourite-moments/keep-06.jpg` | Film Strip (`4:3`) |
| **Ch 04: Days We Keep** | `keep-07` | `favourite-moments/keep-07.jpg` | Portrait (`4:5`) |
| **Ch 05: Birthday** | `birthday-01` | `birthday/birthday-01.jpg` | Portrait (`4:5` — centerpiece!) |
| **Ch 05: Birthday** | `birthday-02` | `birthday/birthday-02.jpg` | Square / Candid (`1:1`) |
| **Ch 06: Last College Bday** | `final-01` | `final-chapter/final-01.jpg` | Cinematic Wide (`16:10`) |
| **Ch 06: Last College Bday** | `final-02` | `final-chapter/final-02.jpg` | Portrait (`4:5`) |
| **Ch 08: Epilogue** | `epilogue-01` | `final-chapter/epilogue-01.jpg` | Landscape (`3:2` or `4:3`) |

---

## 3. How to Wire Your Real Photos & Memories

Open `src/data/memories.ts` and edit each entry:

1. **Image path (`image`):** Set to `"/memories/early-days/early-01.jpg"` (matching the file you dropped into `public/memories/...`) and set `hasPhoto: true` (or remove the placeholder flag—any non-empty valid file automatically renders as your photograph once `src` is active; we include `isPlaceholder?: boolean` or check cleanly). Even simpler: when you place the file at the exact path and flip `placeholder: false` (or point `image` to the real file), the photo renders immediately inside the archival frame!
2. **Prevent Face Cropping (`focalPoint`):** Adjust `{ x: 50, y: 30 }` (percentages from top-left) so faces always remain framed safely. For example, `{ x: 50, y: 22 }` keeps tall portraits centered on her face and smile.
3. **Edit Captions, Dates & Notes:** Update `title`, `caption`, `date`, `location`, `note`, and `alt` (descriptive text for accessibility).
4. **Reorder or Add More:** Change `order` or append new `Memory` items to any chapter array.
5. **Edit Your Personal Letter & Names:** Open `src/data/storyConfig.ts` to customize:
   - `recipientName` (`"Ananya"`)
   - `creatorName` (`"Himansh"`)
   - `letter` paragraphs (`salutation`, `paragraphs`, `closing`, `signature`)
   - `birthdayWishMessage` (the keepsake note revealed when clicking "Make a wish")
   - `campusStops` (optional favorite places for Chapter 03)
   - `audio` (`src: "/memories/audio/our-song.mp3"` if you later add a track or voice note)

---

## 4. Image Quality Tips

- Export photos as **WebP** or **JPEG** (`1400–2000px` on the long edge, quality `82–88`) so colors stay natural and mobile loading stays fast.
- Do not overwrite your original camera roll files; save web-sized copies into `public/memories/`.
- Keep phone screenshots or vertical photos paired with `"3 / 4"` or `"4 / 5"` `aspectRatio` in `src/data/memories.ts`.
