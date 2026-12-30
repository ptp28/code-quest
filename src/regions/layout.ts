import { same } from '../engine/map';
import { Direction, Position } from '../types';

// Small helpers for towns that change from run to run

/** One of these, by chance. */
export const pick = <T>(random: () => number, from: T[]): T => from[Math.floor(random() * from.length)];

export const shuffled = <T>(random: () => number, all: T[]): T[] =>
  all.map(one => [random(), one] as const).sort(([a], [b]) => a - b).map(([, one]) => one);

/** The same map with another character on some tiles, such as rocks that lie somewhere else on every run. */
export const withTiles = (map: string[], at: Position[], char: string): string[] =>
  map.map((row, y) => row.split('').map((old, x) => (at.some(p => same(p, { x, y })) ? char : old)).join(''));

/** Every tile of an area. */
export const area = (x: number, y: number, w: number, h: number): Position[] =>
  Array.from({ length: w * h }, (_, i) => ({ x: x + (i % w), y: y + Math.floor(i / w) }));

const WAYS: Record<string, Direction> = { U: 'up', D: 'down', L: 'left', R: 'right' };
const STEP: Record<Direction, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** 'L2 U' is left, left, up. */
export const ways = (short: string): Direction[] =>
  short.split(' ').flatMap(leg => Array<Direction>(Number(leg.slice(1) || 1)).fill(WAYS[leg[0]]));

/** The tiles one stands on along the way, the first one included. `far` is how many steps each direction means. */
export const follow = (start: Position, directions: Direction[], far = 1): Position[] =>
  directions.reduce((path, way) => {
    const { x, y } = path[path.length - 1];
    return [...path, { x: x + far * STEP[way][0], y: y + far * STEP[way][1] }];
  }, [start]);
