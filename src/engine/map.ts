import { ATLAS } from '../sprites/atlas';
import { Place } from '../levels/types';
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

/** The four tiles Snorlax sleeps on. */
export const sleeperCells = ({ sleeper: s }: Place): Position[] =>
  (s ? [s, { x: s.x + 1, y: s.y }, { x: s.x, y: s.y + 1 }, { x: s.x + 1, y: s.y + 1 }] : []);

/** Path, carpet and spinner tiles can be walked on; a gate only once it is open. */
export const WALKABLE = '.=<>^vG';

/** Small seeded random generator, so a variation can be replayed exactly. */
export function randomFrom(seed: number): () => number {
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
}

export const talkersIn = (level: Place, { isAwake }: GameState): Talker[] => [
  ...(level.sights || []).map(({ x, y, w = 1, h = 1, name, says, isSecret }) => ({ x, y, w, h, says: [says], isSecret, label: `Look at ${name}` })),
  ...(level.sleeper && !isAwake ? [{
    ...level.sleeper, w: 2, h: 2, says: ['SNORLAX is fast asleep, right across the road. Shouting does nothing. It needs music.'], label: 'Look at Snorlax',
  }] : []),
  ...(level.people || []).map(({ x, y, says }) => ({ x, y, w: 1, h: 1, says, label: 'Talk to this person', isPerson: true })),
];

/** Whether an area of tiles includes a tile. */
export const covers = ({ x, y, w = 1, h = 1 }: Position & { w?: number; h?: number }, p: Position): boolean =>
  p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;

/** Which way to turn to look from one tile at another. */
export const directionTo = (from: Position, to: Position): Direction => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
};
