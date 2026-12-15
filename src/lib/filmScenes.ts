import { storyConfig } from '../data/storyConfig';

/**
 * Authoritative Three-Act Scene Registry — A Little Film About Us
 * --------------------------------------------------------------------------
 * ACT I  -> act1-opening (Cherry Blossom Opening — held until user presses Start)
 * FADE 1 -> fade-to-memories ("Our Memories")
 * ACT II -> mem-01 .. mem-09 (Photo-led Memory Montage across Chapters 01–06)
 * FADE 2 -> fade-to-ending ("Some memories never really fade.")
 * ACT III -> act3-ending (Golden Sunset Garden + Epilogue Photo + Letter + Credits)
 */

export type TransitionKind =
  | 'film-dissolve'
  | 'petal-wipe'
  | 'film-strip-slide'
  | 'polaroid-assembly'
  | 'memory-scatter'
  | 'warm-light-leak'
  | 'paper-turn'
  | 'focus-pull';

export type FilmActId = 'act-1' | 'fade-1' | 'act-2' | 'fade-2' | 'act-3';

export type MemoryComposition =
  | 'spotlight'
  | 'pair'
  | 'collage'
  | 'world-path'
  | 'panorama'
  | 'contact-reel'
  | 'birthday-altar'
  | 'twilight-still';

export interface FilmScene {
  id: string;
  act: FilmActId;
  chapterNumeral: string;
  chapterTitle: string;
  subtitle?: string;
  quote: string;
  secondaryQuote?: string;
  duration: number;
  transition: TransitionKind;
  composition?: MemoryComposition;
  memoryIds?: string[];
  requiresUserAction?: boolean;
  isFinale?: boolean;
}

const d = storyConfig.film.sceneDurationsSec;

export const THREE_ACT_SCENES: readonly FilmScene[] = [
  /* ---- ACT I: CHERRY BLOSSOM AFTER RAIN OPENING ---- */
  {
    id: 'act1-opening',
    act: 'act-1',
    chapterNumeral: 'ACT I',
    chapterTitle: 'The Garden After Rain',
    quote: storyConfig.film.openingSubtitle,
    duration: d.opening,
    transition: 'warm-light-leak',
  },

  /* ---- TRANSITION 1: FADE TO BLACK ("Our Memories") ---- */
  {
    id: 'fade-to-memories',
    act: 'fade-1',
    chapterNumeral: '·',
    chapterTitle: storyConfig.film.blackout1Title,
    quote: storyConfig.film.blackout1Title,
    duration: d.fade1,
    transition: 'film-dissolve',
  },

  /* ---- ACT II: THE CINEMATIC MEMORY FILM (six connected chapters) ---- */
  {
    id: 'mem-01-beginning',
    act: 'act-2',
    chapterNumeral: '01',
    chapterTitle: storyConfig.chapters.ch01.title,
    subtitle: storyConfig.chapters.ch01.marginAnnotation,
    quote: storyConfig.chapters.ch01.lead,
    duration: d.singlePhoto,
    transition: 'focus-pull',
    composition: 'spotlight',
    memoryIds: ['memory-05'],
  },
  {
    id: 'mem-02-expressions',
    act: 'act-2',
    chapterNumeral: '01',
    chapterTitle: storyConfig.chapters.ch01.title,
    quote: 'The smile, the eyes and the little expressions I notice every time.',
    duration: d.collage,
    transition: 'polaroid-assembly',
    composition: 'collage',
    memoryIds: ['memory-01', 'memory-04', 'memory-12', 'memory-18', 'memory-20'],
  },
  {
    id: 'mem-03-little-things',
    act: 'act-2',
    chapterNumeral: '01',
    chapterTitle: storyConfig.chapters.ch01.title,
    quote: 'Cute, beautiful and completely herself in ordinary moments.',
    duration: d.collage,
    transition: 'memory-scatter',
    composition: 'collage',
    memoryIds: ['memory-06', 'memory-07', 'memory-08', 'memory-09', 'memory-10', 'memory-11'],
  },
  {
    id: 'mem-04-art-interlude',
    act: 'act-2',
    chapterNumeral: '01',
    chapterTitle: 'An Artistic Interlude',
    quote: 'A separate artistic portrait inspired by her, not a real memory.',
    duration: d.singlePhoto,
    transition: 'warm-light-leak',
    composition: 'spotlight',
    memoryIds: ['memory-44'],
  },
  {
    id: 'mem-05-kinder-joy',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    subtitle: 'Earrings, Kinder Joy and the details that stayed.',
    quote: storyConfig.chapters.ch02.lead,
    duration: d.pairPhoto,
    transition: 'polaroid-assembly',
    composition: 'pair',
    memoryIds: ['memory-04', 'memory-21'],
  },
  {
    id: 'mem-06-affection',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    quote: 'Little gestures that became my favourite keepsakes.',
    duration: d.collage,
    transition: 'warm-light-leak',
    composition: 'collage',
    memoryIds: ['memory-26', 'memory-34', 'memory-41', 'memory-42'],
  },
  {
    id: 'mem-07-triund-night',
    act: 'act-2',
    chapterNumeral: '03',
    chapterTitle: storyConfig.chapters.ch03.title,
    quote: 'Under the same night sky, our separate frames became part of one trip.',
    duration: d.pairPhoto,
    transition: 'focus-pull',
    composition: 'pair',
    memoryIds: ['memory-02', 'memory-28'],
  },
  {
    id: 'mem-08-mountains',
    act: 'act-2',
    chapterNumeral: '03',
    chapterTitle: storyConfig.chapters.ch03.title,
    quote: 'Mountain paths, a smiling pause and a quiet bench in McLeodganj.',
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'world-path',
    memoryIds: ['memory-16', 'memory-17', 'memory-39'],
  },
  {
    id: 'mem-09-sunset-rain',
    act: 'act-2',
    chapterNumeral: '03',
    chapterTitle: storyConfig.chapters.ch03.title,
    quote: 'Sunset, a rainbow after rain, and the morning shadows that followed.',
    duration: d.collage,
    transition: 'warm-light-leak',
    composition: 'collage',
    memoryIds: ['memory-23', 'memory-03', 'memory-24'],
  },
  {
    id: 'mem-10-birthday-before',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'A birthday when we were already close, even before anything needed a label.',
    duration: d.pairPhoto,
    transition: 'polaroid-assembly',
    composition: 'pair',
    memoryIds: ['memory-19', 'memory-29'],
  },
  {
    id: 'mem-11-alpha-mall',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'Shared outings, small laughter and afternoons spent side by side.',
    duration: d.collage,
    transition: 'memory-scatter',
    composition: 'collage',
    memoryIds: ['memory-31', 'memory-43'],
  },
  {
    id: 'mem-12-campus-sunsets',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'The campus sunsets when she turned golden in the light.',
    duration: d.pairPhoto,
    transition: 'warm-light-leak',
    composition: 'pair',
    memoryIds: ['memory-27', 'memory-38'],
  },
  {
    id: 'mem-14-little-world',
    act: 'act-2',
    chapterNumeral: '05',
    chapterTitle: storyConfig.chapters.ch05.title,
    quote: 'Classroom corners, DNS, a campus bench and a sidewalk kiss.',
    duration: d.collage,
    transition: 'polaroid-assembly',
    composition: 'collage',
    memoryIds: ['memory-22', 'memory-15', 'memory-13', 'memory-14'],
  },
  {
    id: 'mem-15-bench-and-sidewalk',
    act: 'act-2',
    chapterNumeral: '05',
    chapterTitle: storyConfig.chapters.ch05.title,
    quote: 'Some places became special because we were close to each other in them.',
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'contact-reel',
    memoryIds: ['memory-37', 'memory-33', 'memory-35', 'memory-36'],
  },
  {
    id: 'mem-16-birthday-wish',
    act: 'act-2',
    chapterNumeral: '06',
    chapterTitle: storyConfig.chapters.ch06.title,
    subtitle: storyConfig.chapters.ch06.milestoneLabel,
    quote: 'I hope this year feels as bright and beautiful as the moments we have shared.',
    duration: d.birthday,
    transition: 'warm-light-leak',
    composition: 'birthday-altar',
    memoryIds: ['memory-32', 'memory-39'],
  },

  /* ---- TRANSITION 2: FADE TO BLACK ("Some memories never really fade.") ---- */
  {
    id: 'fade-to-ending',
    act: 'fade-2',
    chapterNumeral: '·',
    chapterTitle: 'Interlude',
    quote: storyConfig.film.blackout2Line,
    duration: d.fade2,
    transition: 'film-dissolve',
  },

  /* ---- ACT III: ROMANTIC SUNSET CHERRY BLOSSOM FINALE ---- */
  {
    id: 'act3-ending',
    act: 'act-3',
    chapterNumeral: 'ACT III',
    chapterTitle: 'The Garden at Sunset',
    quote: storyConfig.film.endingHeading,
    secondaryQuote: storyConfig.film.endingAltLine,
    duration: 0,
    transition: 'petal-wipe',
    requiresUserAction: true,
    isFinale: true,
  },
] as const;

export const FILM_SCENES = THREE_ACT_SCENES;
export const FILM_SCENE_COUNT = THREE_ACT_SCENES.length;

export function sceneIndexById(id: string): number {
  const idx = THREE_ACT_SCENES.findIndex((s) => s.id === id);
  return idx < 0 ? 0 : idx;
}

export function getActLabel(act: FilmActId): string {
  switch (act) {
    case 'act-1':
      return 'ACT I · THE GARDEN AFTER RAIN';
    case 'fade-1':
      return 'INTERMISSION I';
    case 'act-2':
      return 'ACT II · OUR MEMORIES';
    case 'fade-2':
      return 'INTERMISSION II';
    case 'act-3':
      return 'ACT III · SUNSET FINALE';
  }
}

/** Curated chapter jump points shown in the sleek film menu. */
export const FILM_CHAPTER_STOPS = [
  { id: 'act1-opening', label: 'Act I · Cherry Blossom Opening' },
  { id: 'mem-01-beginning', label: '01 · The Little Things About You' },
  { id: 'mem-05-kinder-joy', label: '02 · The Little Things I Keep' },
  { id: 'mem-07-triund-night', label: '03 · Under the Same Sky' },
  { id: 'mem-10-birthday-before', label: '04 · Days That Became Ours' },
  { id: 'mem-14-little-world', label: '05 · Our Little World' },
  { id: 'mem-16-birthday-wish', label: '06 · A Wish For You' },
  { id: 'act3-ending', label: 'Act III · Sunset Garden & Letter' },
] as const;
