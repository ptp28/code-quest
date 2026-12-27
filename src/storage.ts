import { Player } from './types';

/** What the game remembers in this browser between visits. */
export interface Saved {
  /** Names of the badges earned so far. */
  badges: string[];
  /** Names of the levels finished within their star limit. */
  stars: string[];
  player: Player | null;
  isMuted: boolean;
  isMusicOn: boolean;
  /** The level last played, by name. */
  level: string;
  /** The player's program for each level, by level name. */
  programs: Record<string, string>;
}

// The game's first name. Changing it would lose everyone's progress.
const PREFIX = 'code-quest-';

function read<T>(name: string, fallback: T, isValid: (value: any) => boolean): T {
  try {
    // Two towns had other names at first
    const text = (window.localStorage.getItem(PREFIX + name) || 'null').replace('"First Steps"', '"Pewter City"').replace('"The Crossing"', '"Cerulean City"');
    const value = JSON.parse(text);
    return value !== null && isValid(value) ? value : fallback;
  } catch {
    return fallback; // unreadable or blocked storage: start fresh
  }
}

const isStrings = (value: any) => Array.isArray(value) && value.every(v => typeof v === 'string');

export const loadSaved = (): Saved => ({
  badges: read('badges', [], isStrings),
  stars: read('stars', [], isStrings),
  player: read<Saved['player']>('player', null, v => v === 'red' || v === 'leaf'),
  isMuted: read('isMuted', false, v => typeof v === 'boolean'),
  isMusicOn: read('isMusicOn', true, v => typeof v === 'boolean'),
  level: read('level', '', v => typeof v === 'string'),
  programs: read('programs', {}, v => typeof v === 'object' && !Array.isArray(v) && isStrings(Object.keys(v).map(k => v[k]))),
});

export function save<K extends keyof Saved>(name: K, value: Saved[K]): void {
  try {
    window.localStorage.setItem(PREFIX + name, JSON.stringify(value));
  } catch {
    // Storage is blocked or full; progress still shows until the page closes
  }
}
