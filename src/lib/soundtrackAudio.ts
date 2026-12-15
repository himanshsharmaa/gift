const SOUNDTRACK_GAIN = 8;

export interface SoundtrackAudioGraph {
  context: AudioContext;
  gain: GainNode;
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
