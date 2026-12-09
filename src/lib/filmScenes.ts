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

  /* ---- ACT II: THE CINEMATIC MEMORY FILM (Chapters 01–06 · Photographs 1–45) ---- */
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
    memoryIds: ['memory-01'],
  },
  {
    id: 'mem-02-ordinary-days',
    act: 'act-2',
    chapterNumeral: '01',
    chapterTitle: storyConfig.chapters.ch01.title,
    quote: storyConfig.chapters.ch01.subcopy,
    duration: d.pairPhoto,
    transition: 'polaroid-assembly',
    composition: 'pair',
    memoryIds: ['memory-02', 'memory-03'],
  },
  {
    id: 'mem-03-early-frames',
    act: 'act-2',
    chapterNumeral: '01',
    chapterTitle: storyConfig.chapters.ch01.title,
    quote: 'Moments gathered before we realized how fondly we would keep them.',
    duration: d.pairPhoto,
    transition: 'polaroid-assembly',
    composition: 'pair',
    memoryIds: ['memory-04', 'memory-05'],
  },
  {
    id: 'mem-04-little-things',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    subtitle: storyConfig.chapters.ch02.interactivePrompt,
    quote: storyConfig.chapters.ch02.lead,
    duration: d.singlePhoto,
    transition: 'warm-light-leak',
    composition: 'spotlight',
    memoryIds: ['memory-06'],
  },
  {
    id: 'mem-05-little-collage',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    quote: storyConfig.dedicationLine,
    duration: d.collage,
    transition: 'memory-scatter',
    composition: 'collage',
    memoryIds: ['memory-07', 'memory-08', 'memory-09'],
  },
  {
    id: 'mem-06-little-collage-b',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    quote: 'Every unscripted frame kept whole.',
    duration: d.collage,
    transition: 'polaroid-assembly',
    composition: 'collage',
    memoryIds: ['memory-10', 'memory-11', 'memory-12'],
  },
  {
    id: 'mem-07-college-world',
    act: 'act-2',
    chapterNumeral: '03',
    chapterTitle: storyConfig.chapters.ch03.title,
    quote: storyConfig.chapters.ch03.lead,
    secondaryQuote: storyConfig.chapters.ch03.subcopy,
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'world-path',
    memoryIds: ['memory-13', 'memory-14', 'memory-15'],
  },
  {
    id: 'mem-08-college-world-b',
    act: 'act-2',
    chapterNumeral: '03',
    chapterTitle: storyConfig.chapters.ch03.title,
    quote: storyConfig.chapters.ch03.subcopy,
    duration: d.collage,
    transition: 'memory-scatter',
    composition: 'collage',
    memoryIds: ['memory-16', 'memory-17', 'memory-18'],
  },
  {
    id: 'mem-09-keep-spotlight',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    subtitle: storyConfig.chapters.ch04.heading,
    quote: 'Ordinary days quietly became our favourite memories.',
    duration: d.singlePhoto,
    transition: 'warm-light-leak',
    composition: 'spotlight',
    memoryIds: ['memory-19'],
  },
  {
    id: 'mem-10-keep-panorama',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: storyConfig.chapters.ch04.lead,
    duration: d.emotional,
    transition: 'focus-pull',
    composition: 'panorama',
    memoryIds: ['memory-20'],
  },
  {
    id: 'mem-11-keep-pair-a',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: storyConfig.chapters.ch04.subcopy,
    duration: d.pairPhoto,
    transition: 'polaroid-assembly',
    composition: 'pair',
    memoryIds: ['memory-21', 'memory-22'],
  },
  {
    id: 'mem-12-keep-pair-b',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'Light across quiet ridges and shadows beside one another.',
    duration: d.pairPhoto,
    transition: 'warm-light-leak',
    composition: 'pair',
    memoryIds: ['memory-23', 'memory-24'],
  },
  {
    id: 'mem-13-keep-reel-a',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'Frames gathered in soft evening light.',
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'contact-reel',
    memoryIds: ['memory-25', 'memory-26', 'memory-27', 'memory-28'],
  },
  {
    id: 'mem-14-keep-montage-a',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'Held in their own natural proportions.',
    duration: d.collage,
    transition: 'memory-scatter',
    composition: 'collage',
    memoryIds: ['memory-29', 'memory-30', 'memory-31'],
  },
  {
    id: 'mem-15-keep-reel-b',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'Shared afternoons around familiar walls.',
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'contact-reel',
    memoryIds: ['memory-32', 'memory-33', 'memory-34', 'memory-35'],
  },
  {
    id: 'mem-16-keep-montage-b',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: 'Every photograph remaining part of the garden.',
    duration: d.collage,
    transition: 'polaroid-assembly',
    composition: 'collage',
    memoryIds: ['memory-36', 'memory-37', 'memory-38'],
  },
  {
    id: 'mem-17-birthday',
    act: 'act-2',
    chapterNumeral: '05',
    chapterTitle: 'Birthday Memories',
    subtitle: storyConfig.chapters.ch05.heading,
    quote: storyConfig.chapters.ch05.lead,
    duration: d.birthday,
    transition: 'warm-light-leak',
    composition: 'birthday-altar',
    memoryIds: ['memory-39', 'memory-40'],
  },
  {
    id: 'mem-18-birthday-pair',
    act: 'act-2',
    chapterNumeral: '05',
    chapterTitle: 'Birthday Memories',
    quote: storyConfig.chapters.ch05.heading,
    duration: d.pairPhoto,
    transition: 'polaroid-assembly',
    composition: 'pair',
    memoryIds: ['memory-41', 'memory-42'],
  },
  {
    id: 'mem-19-last-college-bday',
    act: 'act-2',
    chapterNumeral: '06',
    chapterTitle: storyConfig.chapters.ch06.title,
    subtitle: storyConfig.chapters.ch06.milestoneLabel,
    quote: storyConfig.chapters.ch06.lead,
    secondaryQuote: storyConfig.chapters.ch06.handwrittenNote,
    duration: d.emotional,
    transition: 'paper-turn',
    composition: 'twilight-still',
    memoryIds: ['memory-43', 'memory-44'],
  },
  {
    id: 'mem-20-twilight-still',
    act: 'act-2',
    chapterNumeral: '06',
    chapterTitle: storyConfig.chapters.ch06.title,
    quote: storyConfig.chapters.ch06.subcopy,
    duration: d.singlePhoto,
    transition: 'focus-pull',
    composition: 'spotlight',
    memoryIds: ['memory-45'],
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

  /* ---- ACT III: ROMANTIC SUNSET CHERRY BLOSSOM FINALE (Photograph 46) ---- */
  {
    id: 'act3-ending',
    act: 'act-3',
    chapterNumeral: 'ACT III',
    chapterTitle: 'The Garden at Sunset',
    quote: storyConfig.film.endingHeading,
    secondaryQuote: storyConfig.film.endingAltLine,
    duration: 0,
    transition: 'petal-wipe',
    memoryIds: ['memory-46'],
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
  { id: 'mem-01-beginning', label: '01 · Once Upon a Time' },
  { id: 'mem-04-little-things', label: '02 · The Little Things' },
  { id: 'mem-07-college-world', label: '03 · Our Little World' },
  { id: 'mem-09-keep-spotlight', label: '04 · The Days We Want to Keep' },
  { id: 'mem-17-birthday', label: '05 · Birthday Memories' },
  { id: 'mem-19-last-college-bday', label: '06 · Last College Birthday' },
  { id: 'act3-ending', label: 'Act III · Sunset Garden & Letter' },
] as const;
