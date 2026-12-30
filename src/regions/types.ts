import { PEOPLE, SpriteName } from '../sprites/atlas';
import { Command } from '../engine/commands';
import type { Sound } from '../sounds';
import { Direction, Player, Position } from '../types';

export interface Person extends Position {
  who: keyof typeof PEOPLE;
  facing: Direction;
  /** One line per click, in turn. */
  says: string[];
  /** Has a bubble until spoken to: the town's teacher, and whoever explains the idea best. */
  isMain?: boolean;
  /** Drawn as the hero's `rival`, if the region has one. */
  isRival?: boolean;
}

/** What a note can say: a number, a word, a list or a record. */
export type Written = number | string | Written[] | { [name: string]: Written };

/** Something written that read() gives back when the player stands on it. */
export interface Note extends Position {
  says: Written;
}

/** Something to pick up: a ball, if it has no picture of its own. */
export interface Item extends Position {
  sprite?: SpriteName;
  /** How many pixels above its tile it lies, such as on a counter behind it. */
  up?: number;
}

/** Closes these tiles until every item is picked up. With `ice`, until every tile of that ice has been stepped on. */
export interface Barrier {
  at: Position[];
  /** What is in the way: a picture, or a person. */
  sprite?: SpriteName;
  person?: Pick<Person, 'who' | 'facing'>;
  ice?: Position[];
  /** When clicking on it or walking into it. */
  says: string;
  /** What one reads as it opens. */
  opens: string;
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

export type Snippet = 'for' | 'function' | 'while' | 'if' | 'console.log' | 'for of' | 'gaps';

/** What one town adds to the professor's notebook, the Codedex. */
export interface Page {
  idea: string;
  teacher: string;
  says: string;
  /** What the example does, in a few words. */
  caption: string;
  /** Up to 5 short lines, also shown on arrival. So it must not give away the way to the badge. */
  example: string;
}

/** Something to be given. takeGift() works on its tile and beside it, and answers with the town's `tune`. */
export interface Gift extends Position {
  /** Who gives it, such as 'Mr. Fuji'. */
  from: string;
  sprite: SpriteName;
  /** What they say as they give it. */
  message: (tune: string) => string;
}

/** A Pokémon that blocks the way until it hears the town's `tune`. It lies on 2x2 tiles; this is the top-left one. */
export interface Sleeper extends Position {
  name: string;
  sprite: SpriteName;
  /** What one reads when clicking on it. */
  says: string;
  /** What happens when it wakes up. */
  wakes: string;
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
  /** Who teaches a newcomer to click, and what is shown in place of the intro until they have. Nobody else has a bubble before. */
  greeter?: Position & { calls: string };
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
   * Blocked:  T tree   g tall grass   f flower   R rock   W water   H hedge   I block of ice   X grave
   *           F fence   B building   S ship   O fountain   L ledge
   *           M machine   # wall   _ any other ground
   * It only says where one can walk. The game draws carpets, arrows and gates;
   * the rest is painted in the scenery, so the two must agree.
   */
  map: string[];
  /** The picture behind the level: a file in public/sprites/maps, made by scripts/build_maps.py. */
  scenery: string;
  /** The pictures `vary` may put in its place. */
  otherSceneries?: string[];
  /** Buildings and other things in the way that vary, by their top-left tile. All others are part of the scenery. */
  buildings?: Building[];
  /** Flat things that vary, and that one can walk over: signs on the ground, bridges, ice. */
  mats?: Building[];
  /** What appears when the town is won. It hovers, in front of everything else. */
  finale?: Building[];
  people?: Person[];
  sights?: Sight[];
  portals?: [Position, Position][];
  portalStyle?: 'cave' | 'pad';
  /** All of these must be picked up before the badge or gate will open. */
  items?: Item[];
  itemName?: string;
  /** Said in place of "You found a ...!" */
  found?: string;
  /** They look like items, but picking one up ends the run. `says` tells why, or `passed` if a real item was left lying before it. `sprite` is what it turns into. */
  duds?: { at: Item[]; sprite?: SpriteName; says: string; passed?: string };
  barriers?: Barrier[];
  /** They look like any other tile, but stepping on one ends the run. With a `sprite`, that is what is left of the tile. */
  traps?: { at: Position[]; sprite?: SpriteName; says: string };
  /** Every tile of it bears the player once. */
  ice?: Position[];
  notes?: Note[];
  /** Only tiles this near to the player can be seen, and these areas. The lights go on with the win. */
  dark?: { reach: number; lit: (Position & { w: number; h: number })[] };
  quizzes?: Quiz[];
  /** A town with a sleeper needs a gift and a tune as well. */
  gift?: Gift;
  tune?: string;
  sleeper?: Sleeper;
  /** Stepping on one of these wins the level, in place of collecting a badge at `goal`. */
  exits?: Position[];
  /** Changes made afresh for every run, so the program can't rely on fixed numbers. */
  vary?: (random: () => number) => Partial<Place>;
  /**
   * The region's first town, such as Pallet Town. There is no route to find: every program carries on from where the player stands,
   * whoever they walk into starts talking, and startGame() wins from anywhere.
   */
  isHome?: boolean;
  /** The extra round offered once the town is won. Short stops without a gym may have none. */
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
}

/** What a program is given: names and their values. Each route knows its own. */
export type Input = Record<string, any>;

/** What a program did with one input. */
export interface Outcome {
  input: Input;
  /** What it printed. */
  lines: string[];
  /** What its function gave back, on a route with a `call`. */
  value?: unknown;
}

/** The road from one town to the next, with a small program to write. There is no map here, only text. */
export interface Route {
  /** Also what its program is saved under, so no town may have the same name. */
  name: string;
  title: string;
  who: keyof typeof PEOPLE;
  ask: string;
  /** The one new thing here. */
  idea: string;
  caption: string;
  /** The heading above whatever the program prints. */
  panel: string;
  /** The names a program can use here. The player can change the values. */
  given?: Input;
  /** The function the player writes. The game calls it once for each case. */
  call?: string;
  snippets: Snippet[];
  /** Shown one at a time. After the last one, a solution is offered. */
  hints: string[];
  starter: string;
  solution: string;
  /** A program must be right with every one of these. */
  cases: Input[];
  label: (input: Input) => string;
  /** How to show what the function gave back. */
  show?: (value: unknown, input: Input) => string;
  /** Says what is wrong, if anything. It looks at facts, never at the player's wording. */
  check: (outcome: Outcome, input: Input, code: string, all: Outcome[]) => string | undefined;
  /** Said when the program is right. */
  after: string;
}

/** How the player looks in a region, as files in public/sprites. */
export interface Hero {
  /** In capitals, as in messages. */
  name: string;
  portrait: string;
  walk: string;
  victory: string;
  /** Who the player meets as their rival: whoever they did not choose. */
  rival?: keyof typeof PEOPLE;
}

/** What the professor of a region has to say, before the first town and after the last. */
export interface Story {
  /** `sprite` is a file in public/sprites. */
  professor: { name: string; shortName: string; sprite: string };
  opening: string[];
  ending: {
    talk: string[];
    /** Follows the player's name and "congratulations!". */
    praise: string;
    /** What became of everyone. It is given the player's name. */
    after: (player: string) => string;
    /** Where to go from here. */
    next: string;
  };
}

/** A part of the world with a map of its own, such as Kanto. It has its own Codedex pages, badges and ending. */
export interface Region {
  name: string;
  heroes: Record<Player, Hero>;
  story: Story;
  /** Tunes that sound different here. */
  tunes?: Partial<Record<Sound, Sound>>;
  /** The towns that teach something, in play order. */
  levels: LevelConfig[];
  /** Every town on the map. Home comes first, so a level's place here is also its number. */
  places: Place[];
  /** The practice round of each town, with the same numbers as `places`. Home has none, so there it is just the town. */
  rounds: Place[];
  /** The levels with a gym. Some give an item instead of a badge, such as Lavender Town's flute. */
  gyms: LevelConfig[];
  /** The one at index n leads on from `places[n]`. */
  routes: Route[];
}
