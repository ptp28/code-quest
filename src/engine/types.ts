import type { Sound } from '../sounds';
import { Direction, Position } from '../types';

/** Everything about a run that can change from one step to the next. */
export interface GameState {
  position: Position;
  facing: Direction;
  /** Items picked up so far, as "x,y" keys. */
  items: string[];
  gateOpen: boolean;
  /** Mr. Fuji's gift has been taken. */
  hasGift: boolean;
  /** The sleeping Snorlax has been woken, and has gone. */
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
  /** In Pallet Town: the tile of whoever, or whatever, the player walked up to. That also ends the run. */
  met?: Position;
}

export interface RunRequest {
  levelIndex: number;
  code: string;
  seeds: number[];
  /** Continue from here instead of the start tile (used by the one-step buttons). */
  from?: GameState;
}
