/**
 * Scene registry for the automatic cinematic film.
 *
 * Declares *which* chapters play in the film and *how long* each stays on
 * screen. Playback itself is owned by FilmDirector; transitions live in
 * filmTransitions.ts.
 *
 * One entry per existing chapter component. The FilmDirector owns playback;
 * this file only declares *what* plays and *how long* it stays on screen, so
 * pacing can be tuned without touching motion code.
 *
 * Durations follow the brief's pacing budget:
 * credits 4-6s, single photo 6-8s, pair 8-10s, collage 10-14s, birthday
 * 10-14s, emotional 10-15s, letter manual, epilogue 8-12s.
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

export interface FilmScene {
  /** Stable scene identity, matches the chapter element id in the DOM. */
  id: string;
  /** Chapter numeral shown in the HUD. */
  numeral: string;
  /** Short label for chapter selection. */
  label: string;
  /** Full scene title used for the live region. */
  title: string;
  /** Seconds the scene holds before the next transition (0 = manual). */
  duration: number;
  /** How the scene enters. */
  transition: TransitionKind;
  /** Requires an explicit user action before playback continues. */
  requiresUserAction?: boolean;
  /** Marks the closing scene (film ends here instead of looping). */
  isFinale?: boolean;
}

export const FILM_SCENES: readonly FilmScene[] = [
  {
    id: 'chapter-00',
    numeral: '00',
    label: 'Opening Credits',
    title: 'A Little Film About Us',
    duration: 5,
    transition: 'warm-light-leak',
  },
  {
    id: 'chapter-01',
    numeral: '01',
    label: 'Once Upon a Time',
    title: 'Once Upon a Time',
    duration: 8,
    transition: 'film-dissolve',
  },
  {
    id: 'chapter-02',
    numeral: '02',
    label: 'The Little Things',
    title: 'The Little Things',
    duration: 12,
    transition: 'memory-scatter',
  },
  {
    id: 'chapter-03',
    numeral: '03',
    label: 'Our Little World',
    title: 'Our Little World',
    duration: 11,
    transition: 'film-strip-slide',
  },
  {
    id: 'chapter-04',
    numeral: '04',
    label: 'The Days We Want to Keep',
    title: 'The Days We Want to Keep',
    duration: 13,
    transition: 'polaroid-assembly',
  },
  {
    id: 'chapter-05',
    numeral: '05',
    label: 'The Birthday Chapter',
    title: 'The Birthday Chapter',
    duration: 14,
    transition: 'warm-light-leak',
  },
  {
    id: 'chapter-06',
    numeral: '06',
    label: 'The Last College Birthday',
    title: 'The Last Birthday in This Chapter',
    duration: 12,
    transition: 'paper-turn',
  },
  {
    id: 'chapter-07',
    numeral: '07',
    label: 'A Letter for You',
    title: 'A Letter for You',
    duration: 0,
    transition: 'paper-turn',
    requiresUserAction: true,
  },
  {
    id: 'chapter-08',
    numeral: '08',
    label: 'Epilogue',
    title: 'The Epilogue',
    duration: 12,
    transition: 'petal-wipe',
    isFinale: true,
  },
] as const;

export const FILM_SCENE_COUNT = FILM_SCENES.length;

export function sceneIndexById(id: string): number {
  const idx = FILM_SCENES.findIndex((s) => s.id === id);
  return idx < 0 ? 0 : idx;
}