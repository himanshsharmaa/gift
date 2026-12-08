/**
 * Editable Photo & Memory Manifest — A Garden of Little Memories
 * --------------------------------------------------------------------------
 * Place actual photographs inside `public/memories/<chapter>/`, then update
 * `image` to the matching path (e.g. "/memories/early-days/early-01.jpg") and
 * set `placeholder: false` (or keep `placeholder` unset once a real path is supplied).
 *
 * IMPORTANT: No imaginary dates, places, or stock photographs are invented.
 * Adjust `focalPoint: { x, y }` (0–100%) to keep faces safely centered.
 */

export type ChapterKey =
  | 'early-days'
  | 'little-things'
  | 'college'
  | 'favourite-moments'
  | 'birthday'
  | 'final-chapter'
  | 'epilogue';

export type FrameStyle = 'film' | 'polaroid' | 'editorial' | 'strip';

export interface Memory {
  id: string;
  image: string;
  placeholder?: boolean;
  chapter: ChapterKey;
  title: string;
  caption: string;
  date?: string;
  location?: string;
  note?: string;
  alt: string;
  focalPoint?: {
    x: number;
    y: number;
  };
  aspectRatio?: string;
  frameStyle?: FrameStyle;
  recommendedFile?: string;
  order: number;
}

export const memories: Memory[] = [
  // ---- CHAPTER 01: ONCE UPON A TIME ----
  {
    id: 'early-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/early-days/early-01.jpg',
    chapter: 'early-days',
    title: 'Frame 01 · The Beginning',
    caption: '[Caption for your first early photograph together]',
    date: '[Add date if known]',
    note: '[Optional short note about how this day felt]',
    alt: 'Archival frame reserved for early memory 01',
    focalPoint: { x: 50, y: 32 },
    aspectRatio: '3 / 4',
    frameStyle: 'film',
    order: 1,
  },
  {
    id: 'early-02',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/early-days/early-02.jpg',
    chapter: 'early-days',
    title: 'Frame 02 · Ordinary Afternoon',
    caption: '[Caption for an early candid moment]',
    date: '[Add date if known]',
    alt: 'Archival frame reserved for early memory 02',
    focalPoint: { x: 50, y: 40 },
    aspectRatio: '4 / 3',
    frameStyle: 'polaroid',
    order: 2,
  },
  {
    id: 'early-03',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/early-days/early-03.jpg',
    chapter: 'early-days',
    title: 'Frame 03 · Early Smile',
    caption: '[Caption for another early photograph]',
    date: '[Add date if known]',
    note: '[Optional note tucked beneath the frame]',
    alt: 'Archival frame reserved for early memory 03',
    focalPoint: { x: 50, y: 35 },
    aspectRatio: '1 / 1',
    frameStyle: 'polaroid',
    order: 3,
  },

  // ---- CHAPTER 02: THE LITTLE THINGS ----
  {
    id: 'little-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/little-things/little-01.jpg',
    chapter: 'little-things',
    title: 'Little Moment 01',
    caption: '[Caption for a funny or candid little moment]',
    date: '[Optional date]',
    note: '[Hidden note revealed when Ananya opens this memory]',
    alt: 'Scrapbook frame reserved for little moment 01',
    focalPoint: { x: 50, y: 35 },
    aspectRatio: '4 / 5',
    frameStyle: 'polaroid',
    order: 1,
  },
  {
    id: 'little-02',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/little-things/little-02.jpg',
    chapter: 'little-things',
    title: 'Little Moment 02',
    caption: '[Caption for a shared coffee, snack, or small ritual]',
    date: '[Optional date]',
    note: '[Hidden note about an inside joke]',
    alt: 'Scrapbook frame reserved for little moment 02',
    focalPoint: { x: 50, y: 40 },
    aspectRatio: '1 / 1',
    frameStyle: 'polaroid',
    order: 2,
  },
  {
    id: 'little-03',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/little-things/little-03.jpg',
    chapter: 'little-things',
    title: 'Little Moment 03',
    caption: '[Caption for an unposed everyday smile]',
    date: '[Optional date]',
    note: '[Short handwritten thought for Ananya]',
    alt: 'Scrapbook frame reserved for little moment 03',
    focalPoint: { x: 50, y: 30 },
    aspectRatio: '4 / 5',
    frameStyle: 'polaroid',
    order: 3,
  },
  {
    id: 'little-04',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/little-things/little-04.jpg',
    chapter: 'little-things',
    title: 'Little Moment 04',
    caption: '[Caption for a small detail from a day together]',
    date: '[Optional date]',
    alt: 'Scrapbook frame reserved for little moment 04',
    focalPoint: { x: 50, y: 50 },
    aspectRatio: '4 / 3',
    frameStyle: 'editorial',
    order: 4,
  },

  // ---- CHAPTER 03: OUR LITTLE WORLD (COLLEGE) ----
  {
    id: 'college-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/college/college-01.jpg',
    chapter: 'college',
    title: 'Campus Frame 01',
    caption: '[Caption for a favourite place on or near campus]',
    location: '[Add place name]',
    date: '[Optional date]',
    alt: 'College path frame reserved for place 01',
    focalPoint: { x: 50, y: 42 },
    aspectRatio: '16 / 10',
    frameStyle: 'film',
    order: 1,
  },
  {
    id: 'college-02',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/college/college-02.jpg',
    chapter: 'college',
    title: 'Campus Frame 02',
    caption: '[Caption for time spent between classes or events]',
    location: '[Add place name]',
    date: '[Optional date]',
    alt: 'College path frame reserved for place 02',
    focalPoint: { x: 50, y: 32 },
    aspectRatio: '4 / 5',
    frameStyle: 'polaroid',
    order: 2,
  },
  {
    id: 'college-03',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/college/college-03.jpg',
    chapter: 'college',
    title: 'Campus Frame 03',
    caption: '[Caption for an evening walk or favourite hangout]',
    location: '[Add place name]',
    date: '[Optional date]',
    alt: 'College path frame reserved for place 03',
    focalPoint: { x: 50, y: 45 },
    aspectRatio: '4 / 3',
    frameStyle: 'film',
    order: 3,
  },

  // ---- CHAPTER 04: THE DAYS WE WANT TO KEEP ----
  {
    id: 'keep-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-01.jpg',
    chapter: 'favourite-moments',
    title: 'Panorama 01',
    caption: '[Caption for a favourite wide photograph together]',
    date: '[Optional date]',
    location: '[Optional location]',
    alt: 'Wide editorial frame reserved for favourite moment 01',
    focalPoint: { x: 50, y: 40 },
    aspectRatio: '16 / 9',
    frameStyle: 'editorial',
    order: 1,
  },
  {
    id: 'keep-02',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-02.jpg',
    chapter: 'favourite-moments',
    title: 'Diptych Left',
    caption: '[Caption for left portrait in the two-photo spread]',
    date: '[Optional date]',
    alt: 'Portrait editorial frame reserved for favourite moment 02',
    focalPoint: { x: 50, y: 30 },
    aspectRatio: '3 / 4',
    frameStyle: 'editorial',
    order: 2,
  },
  {
    id: 'keep-03',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-03.jpg',
    chapter: 'favourite-moments',
    title: 'Diptych Right',
    caption: '[Caption for right portrait in the two-photo spread]',
    date: '[Optional date]',
    alt: 'Portrait editorial frame reserved for favourite moment 03',
    focalPoint: { x: 50, y: 30 },
    aspectRatio: '3 / 4',
    frameStyle: 'editorial',
    order: 3,
  },
  {
    id: 'keep-04',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-04.jpg',
    chapter: 'favourite-moments',
    title: 'Film Strip 01',
    caption: '[Caption for film strip frame 01]',
    date: '[Optional date]',
    alt: 'Film strip frame reserved for favourite moment 04',
    focalPoint: { x: 50, y: 42 },
    aspectRatio: '4 / 3',
    frameStyle: 'strip',
    order: 4,
  },
  {
    id: 'keep-05',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-05.jpg',
    chapter: 'favourite-moments',
    title: 'Film Strip 02',
    caption: '[Caption for film strip frame 02]',
    date: '[Optional date]',
    alt: 'Film strip frame reserved for favourite moment 05',
    focalPoint: { x: 50, y: 42 },
    aspectRatio: '4 / 3',
    frameStyle: 'strip',
    order: 5,
  },
  {
    id: 'keep-06',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-06.jpg',
    chapter: 'favourite-moments',
    title: 'Film Strip 03',
    caption: '[Caption for film strip frame 03]',
    date: '[Optional date]',
    alt: 'Film strip frame reserved for favourite moment 06',
    focalPoint: { x: 50, y: 42 },
    aspectRatio: '4 / 3',
    frameStyle: 'strip',
    order: 6,
  },
  {
    id: 'keep-07',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/favourite-moments/keep-07.jpg',
    chapter: 'favourite-moments',
    title: 'Still Frame 07',
    caption: '[Caption for a quiet still favourite photograph]',
    date: '[Optional date]',
    note: '[Optional note beside this keepsake frame]',
    alt: 'Archival frame reserved for favourite moment 07',
    focalPoint: { x: 50, y: 34 },
    aspectRatio: '4 / 5',
    frameStyle: 'polaroid',
    order: 7,
  },

  // ---- CHAPTER 05: THE BIRTHDAY CHAPTER ----
  {
    id: 'birthday-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/birthday/birthday-01.jpg',
    chapter: 'birthday',
    title: 'Portrait of Ananya',
    caption: '[Caption for your favourite portrait of Ananya]',
    date: '[Birthday / memory date]',
    note: '[A birthday note celebrating her smile]',
    alt: 'Birthday centerpiece frame reserved for portrait of Ananya',
    focalPoint: { x: 50, y: 26 },
    aspectRatio: '4 / 5',
    frameStyle: 'editorial',
    order: 1,
  },
  {
    id: 'birthday-02',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/birthday/birthday-02.jpg',
    chapter: 'birthday',
    title: 'Birthday Keepsake',
    caption: '[Caption for a joyful candid birthday or celebration frame]',
    date: '[Optional date]',
    alt: 'Birthday keepsake frame reserved for celebration memory',
    focalPoint: { x: 50, y: 35 },
    aspectRatio: '1 / 1',
    frameStyle: 'polaroid',
    order: 2,
  },

  // ---- CHAPTER 06: THE LAST BIRTHDAY IN THIS CHAPTER ----
  {
    id: 'final-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/final-chapter/final-01.jpg',
    chapter: 'final-chapter',
    title: 'Familiar Corridors',
    caption: '[Caption for a photograph that feels like your college chapter]',
    location: '[Optional place]',
    date: '[Optional date]',
    alt: 'Wide cinematic frame reserved for final college chapter 01',
    focalPoint: { x: 50, y: 40 },
    aspectRatio: '16 / 10',
    frameStyle: 'film',
    order: 1,
  },
  {
    id: 'final-02',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/final-chapter/final-02.jpg',
    chapter: 'final-chapter',
    title: 'Quiet Stillness',
    caption: '[Caption for a calm frame from recent months together]',
    date: '[Optional date]',
    note: '[Short note about carrying these memories forward]',
    alt: 'Archival frame reserved for final college chapter 02',
    focalPoint: { x: 50, y: 35 },
    aspectRatio: '4 / 5',
    frameStyle: 'polaroid',
    order: 2,
  },

  // ---- CHAPTER 08: THE EPILOGUE ----
  {
    id: 'epilogue-01',
    image: '',
    placeholder: true,
    recommendedFile: '/memories/final-chapter/epilogue-01.jpg',
    chapter: 'epilogue',
    title: 'Still Unfolding',
    caption: '[Caption for your closing photograph looking ahead together]',
    date: '[Optional date]',
    alt: 'Closing epilogue frame reserved for final keepsake photograph',
    focalPoint: { x: 50, y: 38 },
    aspectRatio: '3 / 2',
    frameStyle: 'editorial',
    order: 1,
  },
];

export function getChapterMemories(chapter: ChapterKey): Memory[] {
  return memories
    .filter((m) => m.chapter === chapter)
    .sort((a, b) => a.order - b.order);
}

export function isMemoryPlaceholder(m: Memory): boolean {
  return Boolean(m.placeholder) || !m.image.trim();
}
