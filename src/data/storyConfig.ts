/**
 * Editable Story Configuration — A Garden of Little Memories
 * --------------------------------------------------------------------------
 * Update recipient name, creator name, personal notes, campus stops,
 * birthday wish note, personal letter, and optional audio path here.
 * No fabricated events or dates are invented by default.
 */

export interface CampusStop {
  id: string;
  placeName: string;
  memoryPrompt: string;
  dateHint?: string;
}

export interface LittleMemoryPrompt {
  id: string;
  petalLabel: string;
  title: string;
  date?: string;
  note: string;
  memoryId: string;
}

export interface StoryConfig {
  filmTitle: string;
  gardenTitle: string;
  recipientName: string;
  creatorName: string;
  dedicationLine: string;
  signatureQuote: string;
  cover: {
    reelLabel: string;
    dateLabel: string;
    subtitle: string;
    secondaryLine: string;
    ctaLabel: string;
    gardenHeading: string;
    gardenSubline: string;
    cutsceneCaptions: {
      gardenAfterRain: string;
      noticesLeaf: string;
      leafApproaches: string;
      leafTouches: string;
      eyesClose: string;
      intoMemories: string;
      memoriesAppear: string;
      moreMemories: string;
      memoryCollageQuote: string;
      eyesOpen: string;
      returnToGarden: string;
    };
  };
  chapters: {
    ch01: {
      numeral: string;
      title: string;
      heading: string;
      lead: string;
      subcopy: string;
      marginAnnotation: string;
    };
    ch02: {
      numeral: string;
      title: string;
      heading: string;
      lead: string;
      interactivePrompt: string;
      marginAnnotation: string;
    };
    ch03: {
      numeral: string;
      title: string;
      heading: string;
      lead: string;
      subcopy: string;
      stops: CampusStop[];
    };
    ch04: {
      numeral: string;
      title: string;
      heading: string;
      lead: string;
      subcopy: string;
    };
    ch05: {
      numeral: string;
      title: string;
      heading: string;
      lead: string;
      wishButtonLabel: string;
      wishRevealedTitle: string;
      wishRevealedBody: string;
    };
    ch06: {
      numeral: string;
      title: string;
      heading: string;
      lead: string;
      subcopy: string;
      handwrittenNote: string;
      milestoneLabel: string;
    };
    ch07: {
      numeral: string;
      title: string;
      heading: string;
      openButtonLabel: string;
      closeButtonLabel: string;
      salutation: string;
      paragraphs: string[];
      closing: string;
      signature: string;
    };
    ch08: {
      numeral: string;
      title: string;
      heading: string;
      quote: string;
      closingDeduction: string;
      replayLabel: string;
    };
  };
  littleMemoryPrompts: LittleMemoryPrompt[];
  film: {
    startCta: string;
    openingSubtitle: string;
    blackout1Title: string;
    blackout2Line: string;
    endingHeading: string;
    endingAltLine: string;
    closingCredit: string;
    sceneDurationsSec: {
      opening: number;
      fade1: number;
      shortQuote: number;
      singlePhoto: number;
      pairPhoto: number;
      collage: number;
      birthday: number;
      emotional: number;
      fade2: number;
    };
  };
  audio: {
    enabled: boolean;
    src: string;
    title: string;
    artist: string;
    license: string;
    sourceUrl: string;
    youtubeUrl: string;
  };
}

export const storyConfig: StoryConfig = {
  filmTitle: 'A Little Film About Us',
  gardenTitle: 'A Garden of Little Memories',
  recipientName: 'Ananya',
  creatorName: 'Himansh',
  dedicationLine: 'A memory is a flower. It blooms for a moment, becomes part of the garden, and remains even after the petals fall.',
  signatureQuote: 'Every photograph here is a flower planted in time.',
  cover: {
    reelLabel: 'REEL 01 · BIRTHDAY ARCHIVE',
    dateLabel: 'THE COLLEGE CHAPTER',
    subtitle: 'Some stories are not written in books. They live in little moments.',
    secondaryLine: 'An archive of photographs, laughter, places and everything in between.',
    ctaLabel: 'Begin our little story',
    gardenHeading: 'Take a Little Walk Through Our Memories',
    gardenSubline: 'Some memories are waiting in the blossoms to be discovered.',
    cutsceneCaptions: {
      gardenAfterRain: 'A quiet garden after the rain...',
      noticesLeaf: 'A single petal detaches from the branch...',
      leafApproaches: '...and drifts gently toward her...',
      leafTouches: 'It brushes her eyelids... and she closes her eyes...',
      eyesClose: 'The world slowly closes with her...',
      intoMemories: '...and she falls into a world of our memories.',
      memoriesAppear: 'That little day.',
      moreMemories: 'The places we remember.',
      memoryCollageQuote: 'All the little things... The laughter we still carry...',
      eyesOpen: 'She opens her eyes...',
      returnToGarden: '...and returns to the garden, where the memories feel closer than ever.',
    },
  },
  chapters: {
    ch01: {
      numeral: '01',
      title: 'The Little Things About You',
      heading: 'The little details I notice.',
      lead: 'I could look at a hundred pictures and still find something new to love about you.',
      subcopy:
        'Your smile, your eyes, your playful expressions and the way ordinary moments feel warmer with you.',
      marginAnnotation: 'Reel 01 · you',
    },
    ch02: {
      numeral: '02',
      title: 'The Little Things I Keep',
      heading: 'The moments that stayed.',
      lead: 'It is the little things about you that I remember the most.',
      interactivePrompt: 'Open a little memory',
      marginAnnotation: 'Tap any blossom or tiny heart to unfold a memory',
    },
    ch03: {
      numeral: '03',
      title: 'Under the Same Sky',
      heading: 'Across mountains, sunsets and rain.',
      lead: 'That trip was not perfect, but some of my favourite memories are still from those days.',
      subcopy:
        'Under the same sky, we found night, mountain paths, rain, sunset and morning waiting for us.',
      stops: [
        {
          id: 'stop-1',
          placeName: 'Near DNS',
          memoryPrompt: 'Cheek kisses and one of their cutest selfies together.',
          dateHint: undefined,
        },
        {
          id: 'stop-2',
          placeName: 'Campus Bench',
          memoryPrompt: 'A shared bench where they looked into each other eyes and held each other close.',
          dateHint: undefined,
        },
        {
          id: 'stop-3',
          placeName: 'Campus Sidewalk',
          memoryPrompt: 'Standing together in the middle of the sidewalk for a kiss.',
          dateHint: undefined,
        },
      ],
    },
    ch04: {
      numeral: '04',
      title: 'Days That Became Ours',
      heading: 'Shared days in warm light.',
      lead: 'Somewhere along the way, being together became my favourite part of the day.',
      subcopy:
        'From little outings to campus sunsets, ordinary places became part of our story.',
    },
    ch05: {
      numeral: '05',
      title: 'Our Little World',
      heading: 'Close, familiar and ours.',
      lead: 'I do not think I could ever get tired of being this close to you.',
      wishButtonLabel: 'Make a wish',
      wishRevealedTitle: 'A birthday wish for you, Ananya',
      wishRevealedBody:
        'May this year bring you peace, clarity, happiness and the confidence to choose what feels right for you. I hope we get to make many more beautiful memories together.',
    },
    ch06: {
      numeral: '06',
      title: 'A Wish For You',
      heading: 'A wish for every chapter ahead.',
      lead: 'Today, I hope you feel loved in every little way you deserve.',
      subcopy:
        'I am happy for the memories we have made and excited for all the ones still waiting for us.',
      handwrittenNote: 'More laughter. More closeness. More little memories.',
      milestoneLabel: 'HAPPY BIRTHDAY',
    },
    ch07: {
      numeral: '07',
      title: 'A Letter for You',
      heading: 'Held inside paper and pressed petals.',
      openButtonLabel: 'Open your letter',
      closeButtonLabel: 'Fold letter',
      salutation: 'Dear Ananya,',
      paragraphs: [
        'You mean more to me than I can fit into a photograph or a letter. I notice the little things about you — your smile, your eyes, your playful expressions and the way your face lights up.',
        'I am grateful for our friendship, our closeness and every memory we have shared. The earrings, the Kinder Joy, the quiet moments and the laughter all feel precious because they are with you.',
        'For this birthday, I wish you happiness, clarity and gentleness for yourself. I hope we get to make many more memories together, baby cat.',
      ],
      closing: 'Happy Birthday.',
      signature: 'With love, Himansh',
    },
    ch08: {
      numeral: '08',
      title: 'The Epilogue',
      heading: 'To all the little chapters still waiting for us.',
      quote:
        'The best memories are not the ones we plan. They are the ones we keep finding ourselves smiling about.',
      closingDeduction:
        'This is not the end of our story. Just a little archive of a chapter I never want to forget.',
      replayLabel: 'Play our memories again',
    },
  },
  littleMemoryPrompts: [
    {
      id: 'lm-1',
      petalLabel: 'First blossom',
      title: 'A Childhood Smile',
      date: undefined,
      note: 'A small nostalgic frame that feels as warm as the person behind it.',
      memoryId: 'memory-06',
    },
    {
      id: 'lm-2',
      petalLabel: 'Second blossom',
      title: 'A Beautiful Selfie',
      date: undefined,
      note: 'One of those ordinary photographs that never feels ordinary to keep.',
      memoryId: 'memory-07',
    },
    {
      id: 'lm-3',
      petalLabel: 'Third blossom',
      title: 'A Playful Portrait',
      date: undefined,
      note: 'A little expression that still brings a smile.',
      memoryId: 'memory-08',
    },
  ],
  film: {
    startCta: 'BEGIN OUR FILM',
    openingSubtitle: 'A collection of moments, memories and everything in between.',
    blackout1Title: 'Our Memories',
    blackout2Line: 'Some memories never really fade.',
    endingHeading: 'To all the little chapters still waiting for us.',
    endingAltLine: 'The chapter may change, but the memories stay.',
    closingCredit: 'Made with love, Himansh.',
    sceneDurationsSec: {
      opening: 13.5,
      fade1: 5.2,
      shortQuote: 6,
      singlePhoto: 8,
      pairPhoto: 10,
      collage: 12,
      birthday: 13,
      emotional: 11,
      fade2: 4.6,
    },
  },
  audio: {
    enabled: true,
    src: `${import.meta.env.BASE_URL}audio/romantic-cinematic.mp3`,
    title: 'And Then We Rest',
    artist: 'Scott Buckley',
    license: 'CC BY 4.0',
    sourceUrl: 'https://www.scottbuckley.com.au/library/and-then-we-rest/',
    youtubeUrl: 'https://www.youtube.com/watch?v=kYHrRv6cZMQ',
  },
};
