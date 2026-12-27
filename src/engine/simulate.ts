import { Place } from '../levels/types';
import { Direction, Position } from '../types';
import { Command, COMMANDS, KEYWORDS, definedFunctions, definedNames, findSlip, isCommand, oneLetterOff, sameLetters } from './code';
import { buildLevel, charAt, covers, distance, key, occupiedCells, same, sleeperCells, talkersIn, WALKABLE } from './map';
import { Frame, GameState, RunResult } from './types';

const MAX_ACTIONS = 600;
const MAX_CHECKS = 20000;
const MAX_PRINTS = 200;
/** How much of a never-ending program to show before saying so. */
const ENDLESS_PREVIEW = 20;
/** How long a step is shown, at normal speed. */
export const STEP_MS = 300;
const SLIDE_MS = 110;
const STEP: Record<Direction, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const ARROWS: Record<string, Direction> = { '^': 'up', v: 'down', '<': 'left', '>': 'right' };
const NAMES: Record<string, string> = {
  T: 'a tree', g: 'the tall grass', f: 'the flowers', R: 'a rock', W: 'the water', H: 'a hedge', F: 'a fence',
  B: 'a building', S: 'the ship', O: 'the fountain', L: 'the ledge', M: 'the quiz machine', '#': 'the wall',
};

/** Thrown to end the player's program: the badge was collected, or a mistake was made. */
class RunOver {
  constructor(readonly error?: string, readonly at?: Position) {}
}

export const startState = (level: Place): GameState => ({
  position: level.start,
  facing: 'down',
  items: [],
  gateOpen: false,
  hasGift: false,
  isAwake: false,
  won: false,
});

/** Lines `new Function` and "use strict" put in front of the player's code. */
const HEADER_LINES = 3;

/** The player's lines in an error stack, innermost first. */
export function linesFrom(stack: string | undefined, code: string): number[] {
  const last = code.split('\n').length;
  return ((stack || '').match(/(?:<anonymous>|> Function):\d+:\d+/g) || [])
    .map(part => Number(part.split(':')[1]) - HEADER_LINES)
    .filter(line => line >= 1 && line <= last);
}

/** Turns the browser's wording into something a beginner can act on. On a route, `given` has the names to use there. */
export function explain(err: unknown, code: string, given?: string[]): string {
  const text = err instanceof Error ? err.message : String(err);
  const early = /'(.+)' before initialization/.exec(text);
  if (early) return `You use ${early[1]} before the line that makes it. Move that line up.`;
  const unknown = /^(?:Can't find variable: )?([\w$]+)(?: is not defined)?$/.exec(text);
  if (unknown && err instanceof ReferenceError) {
    const name = unknown[1];
    if (given && isCommand(name)) return `There is nobody to walk here, so ${name}() does nothing. This program works with text and numbers.`;
    const made = definedNames(code);
    if (made.includes(name)) return `${name} only exists inside the { } where it was made. To use it here too, make it above them.`;
    const known = [...(given || COMMANDS), ...KEYWORDS, 'console', ...made];
    const near = sameLetters(name, known);
    if (near) return `There is no ${name}. Did you mean ${near}? Capital letters matter.`;
    const close = oneLetterOff(name, known);
    if (close) return `There is no ${name}. Did you mean ${close}?`;
    if (name === 'print' || name === 'log') return 'To print something in JavaScript, use console.log().';
    if (name in STEP) return `Put quotes around ${name}, like this: '${name}'`;
    if (new RegExp(`\\b${name}\\s*=[^=]`).test(code)) return `Write let before ${name} the first time you use it: let ${name}`;
    if (new RegExp(`\\bplay\\(\\s*${name}\\b`).test(code)) return `I don't know what ${name} is. Give the gift's tune a name first: const ${name} = takeGift()`;
    return `I don't know what ${name} is. ${given ? `Is it text? Then it needs quotes: '${name}'` : 'Check the spelling.'}`;
  }
  if (/console\.\w+ is not a function/.test(text)) return 'Write console.log() just like that, in small letters.';
  if (/constant variable|assignment to const|readonly property/i.test(text)) return 'A const never changes. For a value that does, use let.';
  const uncallable = /([\w$]+) is not a function/.exec(text);
  if (uncallable) {
    return isCommand(uncallable[1])
      ? `${uncallable[1]} is already a command. Give yours another name.`
      : `${uncallable[1]} is not a function, so ( ) can't follow it.`;
  }
  if (err instanceof RangeError) return 'A function keeps calling itself and never stops.';
  return text;
}

export function printable(value: unknown): string {
  if (typeof value !== 'object') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value); // it refers back to itself
  }
}

/**
 * Plays a whole program at once and records every step, to be animated afterwards.
 * Because nothing waits for the animation, canMove() and readNumber() always answer
 * for exactly where the character is at that point in the program. The run ends at
 * the badge or at the first mistake, so the player always sees what went wrong first.
 */
export function simulate(baseLevel: Place, seed: number, code: string, from?: GameState): RunResult {
  const level = buildLevel(baseLevel, seed);
  const occupied = occupiedCells(level);
  const items = level.items || [];
  const asleep = sleeperCells(level);
  const mapVaries = level.map !== baseLevel.map && !from;
  const frames: Frame[] = [];
  const result: RunResult = { frames, seed, won: false };
  let state = from || startState(level);
  let actions = 0;
  let checks = 0;
  let prints = 0;
  let over: RunOver | undefined;

  const slip = findSlip(code);
  if (slip) return { ...result, error: slip.message, errorLine: slip.line };

  const record = (change: Partial<GameState>, extra: Partial<Frame>, line?: number) => {
    state = { ...state, ...change };
    frames.push({ state, ms: STEP_MS, line, ...extra });
  };
  const end: (error?: string, at?: Position) => never = (error, at) => {
    over = new RunOver(error, at);
    if (error) {
      const [line, ...callers] = linesFrom(new Error().stack, code);
      result.error = error;
      result.errorLine = line;
      result.callLine = callers.filter(l => l !== line).pop();
      result.errorAt = at;
    }
    throw over;
  };
  const endless = () => {
    frames.splice(ENDLESS_PREVIEW);
    end('This program would never finish. Look for a loop that never ends.');
  };
  /** Starts a command, and says which line it is on. */
  const begin = (): number | undefined => {
    if (over) throw over; // the program caught it and carried on
    if (++actions > MAX_ACTIONS) endless();
    return linesFrom(new Error().stack, code)[0];
  };

  const missingItems = () => items.length - state.items.length;
  const isOpen = (p: Position): boolean => {
    const char = charAt(level, p);
    if (char === undefined || !WALKABLE.includes(char) || occupied.has(key(p))) return false;
    if (!state.isAwake && asleep.some(q => same(p, q))) return false;
    return char !== 'G' || state.gateOpen || !missingItems();
  };
  const ahead = (direction: Direction): Position => ({
    x: state.position.x + STEP[direction].x,
    y: state.position.y + STEP[direction].y,
  });
  const nameAt = (p: Position): string => {
    if ((level.people || []).some(q => same(p, q))) return 'someone';
    if (occupied.has(key(p))) return 'a house';
    if (asleep.some(q => same(p, q))) return 'the sleeping Snorlax';
    const sight = (level.sights || []).find(s => covers(s, p));
    if (sight) return sight.name;
    const char = charAt(level, p);
    return char ? NAMES[char] || 'the edge of the path' : 'the edge of the map';
  };

  const readDirection = (command: string, given: unknown): Direction => {
    if (over) throw over;
    const known = Object.keys(STEP) as Direction[];
    const way = known.find(d => d === given);
    if (way) return way;
    const near = typeof given === 'string' && known.find(d => d === given.trim().toLowerCase());
    if (near) end(`Write '${near}' in small letters, without spaces: ${command}('${near}')`);
    if (typeof given === 'string') end(`'${given}' is not a direction. Use 'up', 'down', 'left' or 'right'.`);
    return end(`${command} needs a direction in quotes: ${command}('up'), 'down', 'left' or 'right'.`);
  };

  const slide = (line?: number) => {
    let arrow = ARROWS[charAt(level, state.position) || ''];
    // A ring of arrows would spin forever, so stop after crossing the map a few times
    for (let i = 0; arrow && i < 200; i++) {
      const next = ahead(arrow);
      if (!isOpen(next) || charAt(level, next) === 'G') return;
      const isTurn = (charAt(level, state.position) || '') in ARROWS;
      record({ position: next, facing: arrow }, { ms: SLIDE_MS, ...(isTurn && { sound: 'spin' }) }, line);
      arrow = ARROWS[charAt(level, next) || ''] || arrow;
    }
  };

  const step = (direction: Direction, name: string) => {
    const line = begin();
    const next = ahead(direction);
    const isGate = charAt(level, next) === 'G';
    if (level.isHome && talkersIn(level, state).some(t => covers(t, next))) {
      record({ facing: direction }, { log: `${name}: said hello` }, line);
      result.met = next;
      end();
    }
    if (!isOpen(next)) {
      record({ facing: direction }, { log: `${name}: blocked`, sound: 'bump' }, line);
      end(isGate ? `The gate is locked. You need the ${level.itemName} first.` : `${name} walked into ${nameAt(next)}.${mapVaries ? ' This level changes on every run.' : ''}`, next);
    }
    const opening = isGate && !state.gateOpen;
    const quiz = (level.quizzes || []).find(q => same(q.yes, next) || same(q.no, next));
    const isRight = quiz && same(quiz.number > 50 ? quiz.yes : quiz.no, next);
    record({ position: next, facing: direction, gateOpen: state.gateOpen || opening }, {
      log: name,
      sound: opening ? 'unlock' : isRight ? 'right' : 'step',
      ...(opening && { message: 'The key fits! The gate swings open.' }),
    }, line);

    if (quiz && !isRight) {
      end(`Bzzt! The machine showed ${quiz.number}, which is ${quiz.number > 50 ? 'over 50, so take the upper path, with the smile' : 'not over 50, so take the lower path, with the cross'}.`, next);
    }
    slide(line);
    if ((level.exits || []).some(p => same(p, state.position))) {
      if (from) end('This is the way out! Put all your steps in one program to leave town.', state.position);
      record({ won: true }, { log: `Left ${level.name}`, sound: 'gift' }, line);
      end();
    }
  };

  const api: Record<Command, (...args: any[]) => unknown> = {
    moveUp: () => step('up', 'moveUp()'),
    moveDown: () => step('down', 'moveDown()'),
    moveLeft: () => step('left', 'moveLeft()'),
    moveRight: () => step('right', 'moveRight()'),
    move: (direction: unknown) => {
      const way = readDirection('move', direction);
      step(way, `move('${way}')`);
    },
    portal: () => {
      const line = begin();
      const pair = (level.portals || []).find(([a, b]) => same(a, state.position) || same(b, state.position));
      if (!pair) end(`portal() only works on a ${level.portalStyle === 'pad' ? 'teleport pad' : 'cave'}, and you're not standing on one yet.`, state.position);
      record({ position: same(pair[0], state.position) ? pair[1] : pair[0] }, { log: 'portal()', sound: level.portalStyle === 'pad' ? 'pad' : 'cave' }, line);
    },
    pickUp: () => {
      const line = begin();
      const here = key(state.position);
      if (state.items.includes(here)) end(`You already picked up the ${level.itemName} here.`, state.position);
      if (!items.some(i => key(i) === here)) end('There is nothing to pick up here.', state.position);
      const count = state.items.length + 1;
      record({ items: [...state.items, here] }, {
        ms: 500,
        sound: 'item',
        log: 'pickUp()',
        message: `You found a ${level.itemName}!${items.length > 1 ? ` That's ${count} of ${items.length}.` : ''}`,
      }, line);
    },
    canMove: (direction: unknown) => {
      if (over) throw over;
      if (++checks > MAX_CHECKS) endless();
      return isOpen(ahead(readDirection('canMove', direction)));
    },
    readNumber: () => {
      const line = begin();
      const quiz = (level.quizzes || []).find(q => same(q.at, state.position));
      if (!quiz) end('readNumber() only works right in front of a quiz machine.', state.position);
      record({}, { ms: 600, sound: 'machine', log: `readNumber() gave ${quiz.number}`, message: `The machine shows ${quiz.number}.` }, line);
      return quiz.number;
    },
    takeGift: () => {
      const line = begin();
      const { gift, tune } = level;
      if (!gift) end('Nobody here has a gift for you.', state.position);
      if (state.hasGift) end('Mr. Fuji has already given you his gift.', state.position);
      if (distance(state.position, gift) > 1) end("takeGift() only works right in front of Mr. Fuji, and you're not there yet.", state.position);
      record({ hasGift: true }, {
        ms: 1500,
        sound: 'gift',
        log: `takeGift() gave '${tune}'`,
        message: `MR. FUJI: Take this POKé FLUTE. Today it wakes Pokémon with the tune "${tune}".`,
      }, line);
      return tune;
    },
    play: (tune: unknown) => {
      const line = begin();
      if (!asleep.length || state.isAwake) end('There is nobody here to wake.', state.position);
      if (tune === undefined) end('play() needs a tune inside its brackets. Keep the one Mr. Fuji gives you: const tune = takeGift(), then play(tune).', state.position);
      if (!state.hasGift) end("You have nothing to play yet. Take Mr. Fuji's gift first.", state.position);
      if (!asleep.some(p => distance(p, state.position) === 1)) end("Snorlax can't hear you from here. Play right in front of it.", state.position);
      if (tune !== level.tune) {
        end(`Snorlax sleeps on. You played "${printable(tune)}", but today's tune was "${level.tune}". It changes on every run, so keep what takeGift() gives you and play that.`, state.position);
      }
      record({ isAwake: true }, {
        ms: 3000,
        sound: 'flute',
        log: `play('${tune}')`,
        message: `♪ ${tune} ♪ SNORLAX woke up! It yawned, stretched, and lumbered off to the mountains.`,
      }, line);
    },
    collectBadge: () => {
      const line = begin();
      if (level.isHome) end(`There is no badge in ${level.name}. Your journey begins with startGame().`, state.position);
      if (level.exits) end(`There is no badge in ${level.name}. Its road south is the way on.`, state.position);
      if (!same(state.position, level.goal)) end(`You're not on the ${level.badge.name} yet.`, state.position);
      const missing = missingItems();
      if (missing) end(`Not yet! You still need ${missing} more ${level.itemName}${missing > 1 ? 's' : ''}.`, state.position);
      record({ won: true }, { log: 'collectBadge()', sound: 'badge' }, line);
      end();
    },
    startGame: () => {
      const line = begin();
      if (!level.isHome) end('Your game has already started! You only need startGame() in Pallet Town.', state.position);
      record({ won: true }, { log: 'startGame()', sound: 'gift' }, line);
      end();
    },
  };

  const print = (prefix: string) => (...args: unknown[]) => {
    if (++prints <= MAX_PRINTS) {
      const line = linesFrom(new Error().stack, code)[0];
      frames.push({ state, ms: 0, log: prefix + args.map(printable).join(' '), isPrint: true, line });
    }
  };
  const playerConsole = { log: print(''), info: print(''), warn: print('Warning: '), error: print('Error: ') };

  try {
    // In a block of its own, so a program may use the name of a command for something else
    // eslint-disable-next-line no-new-func
    const program = new Function(...COMMANDS, 'console', `"use strict"; {\n${code}\n}`);
    program(...COMMANDS.map(name => api[name]), playerConsole);
  } catch (err) {
    if (!over) {
      const [line, ...callers] = linesFrom(err instanceof Error ? err.stack : undefined, code);
      result.error = explain(err, code);
      result.errorLine = line;
      if (!(err instanceof RangeError)) result.callLine = callers.filter(l => l !== line).pop();
    }
  }
  result.won = state.won;
  if (!result.won && !result.error && !result.met) result.error = explainUnfinished(level, state, frames.length > 0, code);
  return result;
}

/** Nothing went wrong, but the program stopped before the badge. */
function explainUnfinished(level: Place, state: GameState, didSomething: boolean, code: string): string {
  if (!level.isHome && same(state.position, level.goal)) return `You're standing on the ${level.badge.name}! Now add collectBadge().`;
  if (!didSomething) {
    const unused = definedFunctions(code).find(name => (code.match(new RegExp(`\\b${name}\\b`, 'g')) || []).length === 1);
    if (unused) return `You taught the game ${unused}, but never used it. Write ${unused}() below it.`;
    const replaced = definedFunctions(code).find(isCommand);
    if (replaced) return `${replaced} is already a command. Give your function another name.`;
    const hasActions = COMMANDS.some(name => name !== 'canMove' && new RegExp(`^[^/\n]*\\b${name}\\(`, 'm').test(code));
    return hasActions
      ? 'Nothing happened. Your loop or if asked a question first, and the answer was no.'
      : 'Your program has no commands to follow yet.';
  }
  if (level.isHome) return 'No mistakes so far! Your next program carries on from here. Ready for the road? Then write startGame().';
  if (level.exits) return `No mistakes so far! Your program ended here, ${state.isAwake ? 'and the road south is clear' : 'before the road out of town'}. What comes next?`;
  return `No mistakes so far! Your program ended here, before the ${level.badge.name}. What comes next?`;
}

/**
 * Tries the program on several variations. If any of them fails, that is the one to
 * show, so a lucky guess can't win a level that changes on every run.
 */
export function simulateAll(level: Place, seeds: number[], code: string, from?: GameState): RunResult {
  let first: RunResult | undefined;
  for (const seed of level.vary && !from ? seeds : seeds.slice(0, 1)) {
    const result = simulate(level, seed, code, from);
    if (!result.won) return result;
    first = first || result;
  }
  return first!;
}
