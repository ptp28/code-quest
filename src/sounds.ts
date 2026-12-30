/** The games' own sounds, put in public/sounds by scripts/pick_sounds.py. */
export const FILES = {
  step: 'step.wav',
  bump: 'bump.wav',
  cave: 'cave.wav',
  pad: 'pad.wav',
  spin: 'spin.wav',
  machine: 'machine.wav',
  right: 'right.wav',
  mistake: 'mistake.wav',
  unlock: 'unlock.wav',
  boom: 'boom.wav',
  crack: 'crack.wav',
  break: 'break.wav',
  fall: 'fall.wav',
  select: 'select.wav',
  page: 'page.wav',
  item: 'item.mp3',
  gift: 'gift.mp3',
  flute: 'flute.mp3',
  badge: 'badge.mp3',
  hoennItem: 'hoennItem.mp3',
  hoennGift: 'hoennGift.mp3',
  hoennBadge: 'hoennBadge.mp3',
};
export type Sound = keyof typeof FILES;
/** The longer ones. They never play over each other, and the music waits for them. */
const TUNES: Sound[] = ['item', 'gift', 'flute', 'badge', 'hoennItem', 'hoennGift', 'hoennBadge'];
/** The walking theme from Pokémon GO, over and over in the background. */
export const MUSIC = 'music.mp3';
/** Sounds that are softer than the rest; 1 is full volume. */
const VOLUME: Partial<Record<Sound, number>> = { step: 0.5 };

const soundUrl = (file: string) => `${process.env.PUBLIC_URL}/sounds/${file}`;

const buffers: Partial<Record<Sound, AudioBuffer>> = {};
let context: AudioContext | undefined;
let tune: AudioBufferSourceNode | undefined;
let isMuted = false;
const music = new Audio(soundUrl(MUSIC));
music.loop = true;
music.volume = 0.3;
let isMusicOn = false;

const playMusic = () => { if (isMusicOn && context && !tune) music.play().catch(() => undefined); };

/** Browsers only allow sound after a click or a key press, so call this from one. */
export function prepareSounds(): void {
  if (context) {
    if (context.state !== 'running') context.resume().catch(() => undefined);
    if (music.paused) playMusic();
    return;
  }
  if (!window.AudioContext) return;
  const created = new AudioContext();
  context = created;
  playMusic();
  (Object.keys(FILES) as Sound[]).forEach(async name => {
    try {
      const response = await fetch(soundUrl(FILES[name]));
      buffers[name] = await created.decodeAudioData(await response.arrayBuffer());
    } catch {
      // A missing sound is simply not heard
    }
  });
}

export function playSound(name: Sound): void {
  const buffer = buffers[name];
  if (!context || !buffer || isMuted) return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  const gain = context.createGain();
  gain.gain.value = VOLUME[name] ?? 1;
  source.connect(gain).connect(context.destination);
  if (TUNES.includes(name)) {
    tune?.stop();
    tune = source;
    music.pause();
    source.onended = () => {
      if (tune !== source) return;
      tune = undefined;
      playMusic();
    };
  }
  source.start();
}

export function setMuted(value: boolean): void {
  isMuted = value;
  if (value) tune?.stop();
}

export function setMusic(value: boolean): void {
  isMusicOn = value;
  if (value) playMusic();
  else music.pause();
}
