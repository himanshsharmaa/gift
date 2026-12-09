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

  /* ---- ACT II: THE CINEMATIC MEMORY FILM (Chapters 01–06) ---- */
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
    memoryIds: ['early-01'],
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
    memoryIds: ['early-02', 'early-03'],
  },
  {
    id: 'mem-03-little-things',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    subtitle: storyConfig.chapters.ch02.interactivePrompt,
    quote: storyConfig.chapters.ch02.lead,
    duration: d.singlePhoto,
    transition: 'warm-light-leak',
    composition: 'spotlight',
    memoryIds: ['little-01'],
  },
  {
    id: 'mem-04-little-collage',
    act: 'act-2',
    chapterNumeral: '02',
    chapterTitle: storyConfig.chapters.ch02.title,
    quote: storyConfig.dedicationLine,
    duration: d.collage,
    transition: 'memory-scatter',
    composition: 'collage',
    memoryIds: ['little-02', 'little-03', 'little-04'],
  },
  {
    id: 'mem-05-college-world',
    act: 'act-2',
    chapterNumeral: '03',
    chapterTitle: storyConfig.chapters.ch03.title,
    quote: storyConfig.chapters.ch03.lead,
    secondaryQuote: storyConfig.chapters.ch03.subcopy,
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'world-path',
    memoryIds: ['college-01', 'college-02', 'college-03'],
  },
  {
    id: 'mem-06-keep-panorama',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    subtitle: storyConfig.chapters.ch04.heading,
    quote: 'Ordinary days quietly became our favourite memories.',
    duration: d.emotional,
    transition: 'warm-light-leak',
    composition: 'panorama',
    memoryIds: ['keep-01'],
  },
  {
    id: 'mem-07-keep-reel',
    act: 'act-2',
    chapterNumeral: '04',
    chapterTitle: storyConfig.chapters.ch04.title,
    quote: storyConfig.chapters.ch04.subcopy,
    duration: d.collage,
    transition: 'film-strip-slide',
    composition: 'contact-reel',
    memoryIds: ['keep-02', 'keep-03', 'keep-04', 'keep-05', 'keep-06', 'keep-07'],
  },
  {
    id: 'mem-08-birthday',
    act: 'act-2',
    chapterNumeral: '05',
    chapterTitle: 'Birthday Memories',
    subtitle: storyConfig.chapters.ch05.heading,
    quote: storyConfig.chapters.ch05.lead,
    duration: d.birthday,
    transition: 'warm-light-leak',
    composition: 'birthday-altar',
    memoryIds: ['birthday-01', 'birthday-02'],
  },
  {
    id: 'mem-09-last-college-bday',
    act: 'act-2',
    chapterNumeral: '06',
    chapterTitle: storyConfig.chapters.ch06.title,
    subtitle: storyConfig.chapters.ch06.milestoneLabel,
    quote: storyConfig.chapters.ch06.lead,
    secondaryQuote: storyConfig.chapters.ch06.handwrittenNote,
    duration: d.emotional,
    transition: 'paper-turn',
    composition: 'twilight-still',
    memoryIds: ['final-01', 'final-02'],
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
    memoryIds: ['epilogue-01'],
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
  { id: 'mem-03-little-things', label: '02 · The Little Things' },
  { id: 'mem-05-college-world', label: '03 · Our Little World' },
  { id: 'mem-06-keep-panorama', label: '04 · The Days We Want to Keep' },
  { id: 'mem-08-birthday', label: '05 · Birthday Memories' },
  { id: 'mem-09-last-college-bday', label: '06 · Last College Birthday' },
  { id: 'act3-ending', label: 'Act III · Sunset Garden & Letter' },
] as const;
