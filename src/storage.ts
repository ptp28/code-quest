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
  speed: number;
  /** Larger letters, without the pixels. */
  isTextLarge: boolean;
  /** The town or route the player was last in, by name. */
  level: string;
  /** The player's program for each level and route, by name. */
  programs: Record<string, string>;
  /** The program that won each practice round, by level name. */
  practised: Record<string, string>;
  /** The program that won each route, by route name. */
  travelled: Record<string, string>;
  /** How often the player has talked to someone or looked at something, by town and tile. */
  talks: Record<string, number>;
  /** What the player typed in the boxes on the routes, by route name and box. */
  typed: Record<string, string>;
}

// Changing this would lose everyone's progress
const PREFIX = 'code-quest-';

/**
 * Some places had other names before, and progress is saved by name. This may happen only once:
 * Safari Zone was a town, and is now a route.
 */
function renamePlaces(): void {
  try {
    if (window.localStorage.getItem(PREFIX + 'renamed')) return;
    for (const name of ['level', 'stars', 'programs', 'practised', 'travelled']) {
      const text = window.localStorage.getItem(PREFIX + name);
      if (text) {
        window.localStorage.setItem(PREFIX + name, text
          .replace('"First Steps"', '"Pewter City"')
          .replace('"The Crossing"', '"Cerulean City"')
          .replace(/"Safari Zone( practice)?"/g, '"Fuchsia City$1"')
          .replace('"Silence Bridge"', '"Safari Zone"'));
      }
    }
    window.localStorage.setItem(PREFIX + 'renamed', 'true');
  } catch {
    // Storage is blocked, so there is nothing to rename
  }
}

function read<T>(name: string, fallback: T, isValid: (value: any) => boolean): T {
  try {
    const value = JSON.parse(window.localStorage.getItem(PREFIX + name) || 'null');
    return value !== null && isValid(value) ? value : fallback;
  } catch {
    return fallback; // unreadable or blocked storage: start fresh
  }
}

const isStrings = (value: any) => Array.isArray(value) && value.every(v => typeof v === 'string');
const isCounts = (value: any) => typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(k => typeof value[k] === 'number');
const isPrograms = (value: any) => typeof value === 'object' && !Array.isArray(value) && isStrings(Object.keys(value).map(k => value[k]));

export function loadSaved(): Saved {
  renamePlaces();
  return {
    badges: read('badges', [], isStrings),
    stars: read('stars', [], isStrings),
    player: read<Saved['player']>('player', null, v => v === 'red' || v === 'leaf'),
    isMuted: read('isMuted', false, v => typeof v === 'boolean'),
    isMusicOn: read('isMusicOn', true, v => typeof v === 'boolean'),
    isTextLarge: read('isTextLarge', false, v => typeof v === 'boolean'),
    speed: read('speed', 1, v => [1, 2, 4].includes(v)),
    level: read('level', '', v => typeof v === 'string'),
    programs: read('programs', {}, isPrograms),
    practised: read('practised', {}, isPrograms),
    travelled: read('travelled', {}, isPrograms),
    talks: read('talks', {}, isCounts),
    typed: read('typed', {}, isPrograms),
  };
}

export function save<K extends keyof Saved>(name: K, value: Saved[K]): void {
  try {
    window.localStorage.setItem(PREFIX + name, JSON.stringify(value));
  } catch {
    // Storage is blocked or full; progress still shows until the page closes
  }
}
