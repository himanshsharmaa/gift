const SOUNDTRACK_GAIN = 8;
const SOUNDTRACK_START_OFFSET_SECONDS = 2;

export interface SoundtrackAudioGraph {
  context: AudioContext;
  gain: GainNode;
}

export function playSoundtrackAudio(audio: HTMLAudioElement): Promise<void> {
  if (audio.currentTime < SOUNDTRACK_START_OFFSET_SECONDS) {
    const skipQuietLead = () => {
      if (audio.currentTime < SOUNDTRACK_START_OFFSET_SECONDS) {
        audio.currentTime = SOUNDTRACK_START_OFFSET_SECONDS;
      }
    };

    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
      skipQuietLead();
    } else {
      audio.addEventListener('loadedmetadata', skipQuietLead, { once: true });
    }
  }

  return audio.play();
}

export function createSoundtrackAudioGraph(
  audio: HTMLAudioElement,
  volume: number,
  muted: boolean
): SoundtrackAudioGraph | null {
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    audio.volume = volume;
    audio.muted = muted;
    return null;
  }

  const context = new AudioContextConstructor();
  const source = context.createMediaElementSource(audio);
  const gain = context.createGain();
  const compressor = context.createDynamicsCompressor();

  gain.gain.value = muted ? 0 : volume * SOUNDTRACK_GAIN;
  compressor.threshold.value = -8;
  compressor.knee.value = 6;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.25;

  source.connect(gain);
  gain.connect(compressor);
  compressor.connect(context.destination);

  audio.volume = 1;
  audio.muted = muted;
  return { context, gain };
}

export function setSoundtrackAudioLevel(
  audio: HTMLAudioElement,
  graph: SoundtrackAudioGraph | null,
  volume: number,
  muted: boolean
): void {
  audio.muted = muted;
  if (!graph) {
    audio.volume = volume;
    return;
  }

  audio.volume = 1;
  graph.gain.gain.setTargetAtTime(
    muted ? 0 : volume * SOUNDTRACK_GAIN,
    graph.context.currentTime,
    0.02
  );
}
