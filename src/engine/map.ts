import { ATLAS } from '../sprites/atlas';
import { Barrier, Place } from '../regions/types';
import { Direction, Position } from '../types';
import { GameState } from './types';

export const key = (p: Position): string => `${p.x},${p.y}`;
export const same = (a: Position, b: Position): boolean => a.x === b.x && a.y === b.y;

/** How many steps apart two tiles are. */
export const distance = (a: Position, b: Position): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export const mapSize = (level: Place) => ({ width: level.map[0].length, height: level.map.length });

/** The map character at a position, or undefined outside the map. */
export const charAt = (level: Place, { x, y }: Position): string | undefined => level.map[y]?.[x];

/** Cells covered by the buildings and people the game adds to the scenery. */
export function occupiedCells(level: Place): Set<string> {
  const cells = new Set<string>();
  (level.buildings || []).forEach(({ sprite, x, y }) => {
    const [, , w, h] = ATLAS[sprite];
    for (let row = 0; row < h / 16; row++) {
      for (let col = 0; col < w / 16; col++) cells.add(key({ x: x + col, y: y + row }));
    }
  });
  (level.people || []).forEach(p => cells.add(key(p)));
  return cells;
}

/** What still has to be done before a barrier opens. */
export const isClosed = ({ ice }: Barrier, level: Place, state: GameState): boolean =>
  (ice ? ice.some(p => !state.cracked.includes(key(p))) : state.items.length < (level.items || []).length);

/** The four tiles the sleeper lies on. */
export const sleeperCells = ({ sleeper: s }: Place): Position[] =>
  (s ? [s, { x: s.x + 1, y: s.y }, { x: s.x, y: s.y + 1 }, { x: s.x + 1, y: s.y + 1 }] : []);

/** Path, carpet and spinner tiles can be walked on; a gate only once it is open. */
export const WALKABLE = '.=<>^vG';

/** Small seeded random generator, so a variation can be replayed exactly. */
function randomFrom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The level as it looks for one seed. Levels without `vary` never change. */
export const buildLevel = (level: Place, seed: number): Place =>
  level.vary ? { ...level, ...level.vary(randomFrom(seed)) } : level;

/** Someone or something that speaks when clicked, by its top-left tile. */
export interface Talker extends Position {
  w: number;
  h: number;
  /** One line per click, in turn. */
  says: string[];
  label: string;
  isPerson?: boolean;
  isSecret?: boolean;
  isMain?: boolean;
}

/** A person's name in people.png as words: hoennHiker is Hiker, and coolGirl is Cool girl. */
const nameOf = (who: string): string => {
  const words = who.replace(/^hoenn(?=[A-Z])/, '').replace(/(?!^)[A-Z]/g, letter => ` ${letter.toLowerCase()}`);
  return words[0].toUpperCase() + words.slice(1);
};

export const talkersIn = (level: Place, state: GameState): Talker[] => [
  ...(level.sights || []).map(({ x, y, w = 1, h = 1, name, says, isSecret }) => ({ x, y, w, h, says: [says], isSecret, label: `Look at ${name}` })),
  ...(level.sleeper && !state.isAwake ? [{
    x: level.sleeper.x, y: level.sleeper.y, w: 2, h: 2, says: [level.sleeper.says], label: `Look at ${level.sleeper.name}`,
  }] : []),
  ...(level.barriers || []).filter(b => isClosed(b, level, state)).flatMap(({ at, says, person }) =>
    at.map(({ x, y }) => ({ x, y, w: 1, h: 1, says: [says], label: person ? `Talk to: ${nameOf(person.who)}` : 'Look at what is in the way' }))),
  ...(level.people || []).map(({ x, y, who, says, isMain }) => ({ x, y, w: 1, h: 1, says, label: `Talk to: ${nameOf(who)}`, isPerson: true, isMain })),
];

/** Whether an area of tiles includes a tile. */
export const covers = ({ x, y, w = 1, h = 1 }: Position & { w?: number; h?: number }, p: Position): boolean =>
  p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;

/** Whether it is too dark to see a tile from where the player stands. */
export const isDark = ({ dark }: Place, tile: Position, from: Position): boolean =>
  !!dark && Math.hypot(tile.x - from.x, tile.y - from.y) > dark.reach && !dark.lit.some(area => covers(area, tile));

/** Which way to turn to look from one tile at another. */
export const directionTo = (from: Position, to: Position): Direction => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
};

/** How long a step is shown, at normal speed. */
export const STEP_MS = 300;

/** How things stand when the player has just arrived. */
export const startState = (level: Place): GameState => ({
  position: level.start,
  facing: 'down',
  items: [],
  cracked: [],
  gateOpen: false,
  hasGift: false,
  isAwake: false,
  won: false,
});
