import { PEOPLE, SpriteName } from '../sprites/atlas';
import { Command } from '../engine/code';
import { Direction, Position } from '../types';

export interface Person extends Position {
  who: keyof typeof PEOPLE;
  facing: Direction;
  /** One line per click, in turn. */
  says: string[];
}

/** Something painted into the scenery that has a name and something to say when clicked. */
export interface Sight extends Position {
  /** In tiles; 1 by 1 if left out. */
  w?: number;
  h?: number;
  /** With its article, such as 'the gym': also used when the player walks into it. */
  name: string;
  says: string;
  /** Not needed for anything, but the game counts how many have been found. */
  isSecret?: boolean;
}

export interface Building extends Position {
  sprite: SpriteName;
}

/** Stand on `at` to read the machine, then walk through `yes` (a smile) if it is over 50, else `no` (a cross). */
export interface Quiz {
  at: Position;
  yes: Position;
  no: Position;
  number: number;
}

export type Snippet = 'for' | 'function' | 'while' | 'if' | 'console.log' | 'for of';

/** What one town adds to Oak's notebook, the Codedex. */
export interface Page {
  idea: string;
  teacher: string;
  says: string;
  /** What the example does, in a few words. */
  caption: string;
  /** Up to 5 short lines, also shown on arrival. So it must not give away the way to the badge. */
  example: string;
}

/** A town to walk around in. */
export interface Place {
  name: string;
  /** The programming idea this level teaches. */
  concept: string;
  /** Filled in when the level is won. */
  page?: Page;
  /** Shown when you arrive. */
  intro: string;
  /** Shown when the player asks for help, one at a time. */
  hints: string[];
  start: Position;
  goal: Position;
  /** Collected at the goal. `sprite` is a file name in public/sprites/badges. */
  badge: { name: string; sprite: string; /** Not a gym badge. */ isItem?: boolean };
  /** The gym leader's words when the badge is won. */
  victory: string;
  /** What the editor starts with. */
  starter: string;
  /** A program that completes the level; debug mode puts it in the editor. */
  solution: string;
  /** Finish within this many lines to earn the star. */
  starLines?: number;
  /** Offered as quick-insert buttons. */
  commands: Command[];
  /** Ready-made code shapes offered beside the commands. */
  snippets?: Snippet[];
  /**
   * One string per row, one character per tile. All rows must be the same length.
   * Walkable: . path   = carpet   < > ^ v spinner arrow   G gate (needs every item)
   * Blocked:  T tree   g tall grass   f flower   R rock   W water   H hedge
   *           F fence   B building   S ship   O fountain   L ledge
   *           M quiz machine   # wall   _ any other ground
   * It only says where one can walk. The game draws carpets, arrows and gates;
   * the rest is painted in the scenery, so the two must agree.
   */
  map: string[];
  /** The picture behind the level: a file in public/sprites/maps, made by scripts/build_maps.py. */
  scenery: string;
  /** Buildings that vary, by their top-left tile. All others are part of the scenery. */
  buildings?: Building[];
  people?: Person[];
  sights?: Sight[];
  portals?: [Position, Position][];
  portalStyle?: 'cave' | 'pad';
  /** All of these must be picked up before the badge or gate will open. */
  items?: Position[];
  itemName?: string;
  quizzes?: Quiz[];
  /** Where the flute lies; takeGift() works on that tile and beside it, and answers with `tune`. */
  gift?: Position;
  tune?: string;
  /** Top-left of the 2x2 tiles where Snorlax blocks the way until it hears `tune`. */
  sleeper?: Position;
  /** Stepping on one of these wins the level, in place of collecting a badge at `goal`. */
  exits?: Position[];
  /** Changes made afresh for every run, so the program can't rely on fixed numbers. */
  vary?: (random: () => number) => Partial<Place>;
  /**
   * Pallet Town. There is no route to find: every program carries on from where the player stands,
   * whoever they walk into starts talking, and startGame() wins from anywhere.
   */
  isHome?: boolean;
  /** The extra round offered once the town is won. */
  practice?: Practice;
  /** This is such a round, and not the town itself. */
  isPractice?: boolean;
}

/**
 * One more go at a town's idea, on the same map: whatever is given here replaces the town's own.
 * `people` and `sights` only replace the ones on the same tile.
 */
export type Practice = Partial<Place> & Pick<Place, 'concept' | 'intro' | 'hints' | 'starter' | 'solution' | 'victory'>;

/** A town that teaches an idea. */
export interface LevelConfig extends Place {
  page: Page;
  starLines: number;
  practice: Practice;
}
