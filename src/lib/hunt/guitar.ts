/** Matches the Fretboard drawing: strings from top to bottom, frets left to right. */
export type Note = { string: number; fret: number };

const names = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ');
const openStrings = [64, 59, 55, 50, 45, 40];
const wires = [
  60, 222.8, 376.4, 521.4, 658.3, 787.5, 909.4, 1024.5, 1133.1, 1235.6, 1332.4,
  1423.8, 1510, 1591.4,
];

export const STRINGS = openStrings.length;
export const FRETS = wires.length - 1;

/** The four notes from the top of the incline. */
export const tune: Note[] = [
  { string: 1, fret: 5 },
  { string: 2, fret: 5 },
  { string: 2, fret: 7 },
  { string: 3, fret: 5 },
];

export const isSameNote = (a?: Note, b?: Note) =>
  a?.string === b?.string && a?.fret === b?.fret;

const pitch = ({ string, fret }: Note) => openStrings[string]! + fret;

export const noteName = (note: Note) => names[pitch(note) % 12]!;

/** How far down the drawing each string is. */
export const stringY = [203, 235, 267, 299, 331, 363];

export function fretX(fret: number) {
  if (fret === 0) return 30;
  return (wires[fret - 1]! + wires[fret]!) / 2;
}

/** The note under a point in the drawing. */
export function noteAt(x: number, y: number): Note {
  const wire = wires.findIndex((edge) => x < edge);
  const distances = stringY.map((height) => Math.abs(height - y));
  return {
    string: distances.indexOf(Math.min(...distances)),
    fret: wire === -1 ? FRETS : wire,
  };
}

let audio: AudioContext | undefined;
const sounds = new Map<number, AudioBuffer>();

/** A plucked string: a burst of noise that keeps passing through a soft filter. */
function makeSound(context: AudioContext, midi: number) {
  const { sampleRate } = context;
  const period = Math.round(sampleRate / (440 * 2 ** ((midi - 69) / 12)));
  const buffer = context.createBuffer(1, sampleRate * 2, sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] =
      i < period
        ? Math.random() * 2 - 1
        : 0.498 * (samples[i - period]! + (samples[i - period - 1] ?? 0));
  }
  return buffer;
}

/** Browsers only allow sound after a click or key press, so call it from one. */
export function pluck(note: Note, delay = 0) {
  audio ??= new AudioContext();
  void audio.resume();
  const midi = pitch(note);
  const buffer = sounds.get(midi) ?? makeSound(audio, midi);
  sounds.set(midi, buffer);

  const source = audio.createBufferSource();
  const volume = audio.createGain();
  volume.gain.value = 0.5;
  source.buffer = buffer;
  source.connect(volume).connect(audio.destination);
  source.start(audio.currentTime + delay);
}

/** Starts any sound the browser was still holding back. */
export const resumeSound = () => void audio?.resume();

export const playTune = () =>
  tune.forEach((note, index) => pluck(note, index * 0.55));
