/**
 * Editable Story Configuration — A Garden of Little Memories
 * --------------------------------------------------------------------------
 * Update recipient name, creator name, personal notes, campus stops,
 * birthday wish note, personal letter, and optional audio path here.
 * No fabricated events or dates are invented by default.
 */

export interface CampusStop {
  id: string;
  label: string;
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
      title: 'Once Upon a Time',
      heading: 'Where the garden first took root.',
      lead: 'Every beautiful story starts somewhere.',
      subcopy:
        'We did not know that these ordinary days would quietly become some of our favourite memories.',
      marginAnnotation: 'Reel 01 · the earliest frames',
    },
    ch02: {
      numeral: '02',
      title: 'The Little Things',
      heading: 'The small moments that stayed.',
      lead: 'Maybe it was never about the big moments. Maybe it was always about the little things.',
      interactivePrompt: 'Open a little memory',
      marginAnnotation: 'Tap any blossom or tiny heart to unfold a memory',
    },
    ch03: {
      numeral: '03',
      title: 'Our Little World',
      heading: 'Familiar paths and shared corners.',
      lead: 'Some places become special because of the people we experience them with.',
      subcopy:
        'This little world gave us more memories than we could have imagined.',
      stops: [
        {
          id: 'stop-1',
          label: 'Stop 01',
          placeName: '[Add Favourite Campus Spot]',
          memoryPrompt: '[Add a short shared memory from this place in src/data/storyConfig.ts]',
          dateHint: '[Optional date or semester]',
        },
        {
          id: 'stop-2',
          label: 'Stop 02',
          placeName: '[Add Second Favourite Spot]',
          memoryPrompt: '[Add what happened here, an inside joke, or why this corner mattered]',
          dateHint: '[Optional date or semester]',
        },
        {
          id: 'stop-3',
          label: 'Stop 03',
          placeName: '[Add Evening Walk or Hangout Spot]',
          memoryPrompt: '[Add a quiet memory from walking back or spending time here]',
          dateHint: '[Optional date or semester]',
        },
      ],
    },
    ch04: {
      numeral: '04',
      title: 'The Days We Want to Keep',
      heading: 'Frames gathered in warm light.',
      lead: 'Moments that deserve to live beyond a camera roll.',
      subcopy:
        'A documentary montage of photographs kept exactly as they felt.',
    },
    ch05: {
      numeral: '05',
      title: 'The Birthday Chapter',
      heading: 'Today, the world gets a little brighter because it is your day.',
      lead: 'To the girl who made so many ordinary days feel special.',
      wishButtonLabel: 'Make a wish',
      wishRevealedTitle: 'A birthday wish for you, Ananya',
      wishRevealedBody:
        '[Edit this personal birthday wish note in src/data/storyConfig.ts. Tell Ananya what you wish for her year ahead.]',
    },
    ch06: {
      numeral: '06',
      title: 'The Last Birthday in This Chapter',
      heading: 'One last birthday in these familiar corridors.',
      lead: 'Maybe this chapter of college is coming to a close, but the memories we made here are going nowhere.',
      subcopy:
        'We may not get to celebrate every birthday in these same places, but we will always have the moments that made them special.',
      handwrittenNote: 'Not an ending. Only turning a page.',
      milestoneLabel: 'THE FINAL COLLEGE BIRTHDAY',
    },
    ch07: {
      numeral: '07',
      title: 'A Letter for You',
      heading: 'Held inside paper and pressed petals.',
      openButtonLabel: 'Open your letter',
      closeButtonLabel: 'Fold letter',
      salutation: 'Dear Ananya,',
      paragraphs: [
        '[Write your personal birthday message here inside src/data/storyConfig.ts.]',
        '[Share what these college years and her presence in your life have meant to you, in your own honest words.]',
        '[Add a warm thought for everything waiting ahead after this college chapter.]',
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
      title: '[Little Memory 01]',
      date: '[Date if known]',
      note: '[Add an inside joke, late tea run, or tiny moment you both smile about]',
      memoryId: 'memory-06',
    },
    {
      id: 'lm-2',
      petalLabel: 'Second blossom',
      title: '[Little Memory 02]',
      date: '[Date if known]',
      note: '[Add a conversation or candid moment worth keeping]',
      memoryId: 'memory-07',
    },
    {
      id: 'lm-3',
      petalLabel: 'Third blossom',
      title: '[Little Memory 03]',
      date: '[Date if known]',
      note: '[Add a shared tradition or funny photograph story]',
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
    src: '/audio/romantic-cinematic.mp3',
    title: 'Romantic Score',
  },
};
