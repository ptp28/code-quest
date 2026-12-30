import type { Input } from '../regions/types';
import type { Sound } from '../sounds';
import { Direction, Position } from '../types';

/** Everything about a run that can change from one step to the next. */
export interface GameState {
  position: Position;
  facing: Direction;
  /** Items picked up so far, as "x,y" keys. */
  items: string[];
  gateOpen: boolean;
  /** Tiles of ice stepped on, as "x,y". A tile that is in here twice is breaking. */
  cracked: string[];
  /** The tile where a wrong item or a trap went off, as "x,y". */
  sprung?: string;
  /** The town's gift has been taken. */
  hasGift: boolean;
  /** The sleeper has been woken, and has gone. */
  isAwake: boolean;
  won: boolean;
}

/** One thing that happened, in the order the player should watch it happen. */
export interface Frame {
  state: GameState;
  ms: number;
  log?: string;
  /** The log came from the player's own console.log(). */
  isPrint?: boolean;
  message?: string;
  sound?: Sound;
  /** Line of the player's program that caused this, when the browser can tell us. */
  line?: number;
}

export interface RunResult {
  frames: Frame[];
  /** Which variation of the level this run was played on. */
  seed: number;
  won: boolean;
  /** The first mistake, which also ends the run. */
  error?: string;
  errorLine?: number;
  /** Where the function containing errorLine was called from. */
  callLine?: number;
  /** The tile the mistake was about. */
  errorAt?: Position;
  /** In a home town: the tile of whoever, or whatever, the player walked up to. That also ends the run. */
  met?: Position;
  /** Whether it stopped at a loop that can't count, as it compares with nothing or a word. */
  isLoopOdd?: boolean;
}

export interface RunRequest {
  /** Which of REGIONS the level is in. */
  regionIndex: number;
  levelIndex: number;
  /** Play the town's practice round, not the town itself. */
  isPractice: boolean;
  code: string;
  seeds: number[];
  /** Continue from here instead of the start tile (used by the one-step buttons, and in a home town). */
  from?: GameState;
}

export interface RouteRequest {
  regionIndex: number;
  routeIndex: number;
  code: string;
  /** The player's own values for what the route gives. */
  own?: Input;
}

export interface RouteResult {
  won: boolean;
  /** What to show in the window. */
  lines: string[];
  /** How it went with each input it is checked with. */
  tries: { label: string; problem?: string; lines: string[] }[];
  /** A mistake that stopped the program. */
  error?: string;
  errorLine?: number;
}
