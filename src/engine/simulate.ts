import { Place, Written } from '../regions/types';
import { Direction, Position } from '../types';
import { Command, COMMANDS, KEYWORDS, METHODS, definedFunctions, definedNames, findSlip, isCommand, oneLetterOff, sameLetters, watchLoops } from './code';
import { buildLevel, charAt, covers, distance, isClosed, key, occupiedCells, same, sleeperCells, talkersIn, WALKABLE } from './map';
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
  B: 'a building', S: 'the ship', O: 'the fountain', L: 'the ledge', M: 'the quiz machine', I: 'a block of ice', X: 'a grave', '#': 'the wall',
};

/** Thrown to end the player's program: the badge was collected, or a mistake was made. */
class RunOver {
  constructor(readonly error?: string, readonly at?: Position) {}
}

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

/** Lines `new Function` and "use strict" put in front of the player's code. */
const HEADER_LINES = 3;

/** The player's lines in an error stack, innermost first. */
export function linesFrom(stack: string | undefined, code: string): number[] {
  const last = code.split('\n').length;
  return ((stack || '').match(/(?:<anonymous>|> Function):\d+:\d+/g) || [])
    .map(part => Number(part.split(':')[1]) - HEADER_LINES)
    .filter(line => line >= 1 && line <= last);
}

/** What a program was working with when it went wrong. */
interface Setting {
  /** On a route, the names to use there. */
  given?: string[];
  /** What the records in this town keep, such as side and steps. */
  facts?: string[];
}

/** Turns the browser's wording into something a beginner can act on. */
export function explain(err: unknown, code: string, { given, facts = [] }: Setting = {}): string {
  const text = err instanceof Error ? err.message : String(err);
  const early = /'(.+)' before initialization/.exec(text);
  if (early && isCommand(early[1])) return `${early[1]} is already a command. Give yours another name.`;
  if (early) return `You use ${early[1]} before the line that makes it. Move that line up.`;
  const unknown = /^(?:Can't find variable: )?([\w$]+)(?: is not defined)?$/.exec(text);
  if (unknown && err instanceof ReferenceError) {
    const name = unknown[1];
    if (given && isCommand(name)) return `There is nobody to walk here, so ${name}() does nothing. This program works with text and numbers.`;
    const made = definedNames(code);
    if (made.includes(name)) return `${name} only exists inside the { } where it was made. To use it here too, make it above them.`;
    const known = [...(given || COMMANDS), ...KEYWORDS, 'true', 'false', 'console', 'Math', ...made];
    const near = sameLetters(name, known);
    if (near) return `There is no ${name}. Did you mean ${near}? Capital letters matter.`;
    const close = oneLetterOff(name, known);
    if (close) return `There is no ${name}. Did you mean ${close}?`;
    if (name === 'print' || name === 'log') return 'To print something in JavaScript, use console.log().';
    if (name === 'len') return 'To count, write .length behind the name of a list or text, like this: name.length';
    if (name in STEP) return `Put quotes around ${name}, like this: '${name}'`;
    if (new RegExp(`\\b${name}\\s*=[^=]`).test(code)) return `Write let before ${name} the first time you use it: let ${name}`;
    if (new RegExp(`\\bplay\\(\\s*${name}\\b`).test(code)) return `I don't know what ${name} is. Give the gift's tune a name first: const ${name} = takeGift()`;
    if (facts.includes(name)) {
      const record = /(\w+)\s*=\s*read\(\)/.exec(code)?.[1] || 'record';
      return `${name} is part of what you read. Write the name of the record and a dot before it, like this: ${record}.${name}`;
    }
    const names = given?.length ? ` The names you are given: ${given.join(', ')}.` : '';
    return `I don't know what ${name} is.${given ? names : ' Check the spelling.'} Is it text? Then it needs quotes: '${name}'`;
  }
  if (/console\.\w+ is not a function/.test(text)) return 'Write console.log() just like that, in small letters.';
  if (/constant variable|assignment to const|readonly property/i.test(text)) return 'A const never changes. For a value that does, use let.';
  if (/is not iterable|not a function or its return value/.test(text)) return 'for...of goes through a list, and this is not a list.';
  const called = /\.(map|forEach)\(\s*([\w$]+)\(\)\s*\)/.exec(code);
  if (called && /function/.test(text)) return `${called[1]}() calls the function for you, so give it just the name: ${called[1]}(${called[2]})`;
  const uncallable = /([\w$]+) is not a function/.exec(text);
  if (uncallable) {
    if (uncallable[1] === 'append') return 'There is no append here. To put something at the end of a list, use push().';
    const dotted = new RegExp(`([\\w$]+)\\.${uncallable[1]}\\(`).exec(code);
    if (dotted && isCommand(uncallable[1])) {
      return `${uncallable[1]}() is a command of its own, so no dot goes before it.${uncallable[1] === 'read' ? ` To look up what it says, use square brackets: ${dotted[1]}[read()]` : ''}`;
    }
    if (METHODS.includes(uncallable[1])) return `This can't do ${uncallable[1]}. Is it really the list or text you meant?`;
    const near = sameLetters(uncallable[1], METHODS) || oneLetterOff(uncallable[1], METHODS);
    if (near) return `There is no ${uncallable[1]}. Did you mean ${near}?`;
    return isCommand(uncallable[1])
      ? `${uncallable[1]} is already a command. Give yours another name.`
      : `${uncallable[1]} is not a function, so ( ) can't follow it.`;
  }
  const missing = /(?:reading '|evaluating '.*[.[])([\w$]+)/.exec(text);
  if (missing && /undefined|null/.test(text)) return `You ask for ${missing[1]}, but there is nothing there to take it from. Is it spelled right, and is the list that long?`;
  if (err instanceof RangeError) return 'A function keeps calling itself and never stops.';
  return text;
}

export function printable(value: unknown): string {
  if (typeof value !== 'object') return String(value);
  try {
    // On its own, JSON writes null for NaN and leaves out what is undefined. Those are just what one is looking for
    return JSON.stringify(value, (_, part) => (part === undefined || (typeof part === 'number' && !Number.isFinite(part)) ? `<${part}>` : part))
      .replace(/"<(undefined|NaN|-?Infinity)>"/g, '$1');
  } catch {
    return String(value); // it refers back to itself
  }
}

/** The start of a list is enough to show what kind of list it is. */
const LIST_PREVIEW = 6;

/** What a note says, in the message box. */
export function describe(note: Written): string {
  if (Array.isArray(note)) {
    const more = note.length > LIST_PREVIEW ? `... ${note.length} in all` : '';
    return `a list: ${[...note.slice(0, LIST_PREVIEW).map(one => (typeof one === 'object' ? `{ ${describe(one)} }` : one)), more].filter(part => part !== '').join(', ')}`;
  }
  if (typeof note === 'object') return Object.entries(note).map(([name, value]) => `${name}: ${value}`).join(', ');
  return String(note);
}

/** Why a loop can't count with a value, or nothing if it can. */
export function explainCount(value: unknown, name: string): string | undefined {
  const kind = notANumber(value);
  return kind && `This loop can't count, because ${name} is ${kind}. Did the right values go into the brackets, in the right order?`;
}

function notANumber(value: unknown): string | undefined {
  if (value === undefined) return 'undefined, which means: nothing';
  if (Array.isArray(value)) return 'a list';
  if (value && typeof value === 'object') return 'a record';
  return Number.isNaN(Number(value)) ? `${typeof value === 'string' ? `'${value}'` : value}, and not a number` : undefined;
}

/**
 * Plays a program. A loop that compares with nothing, or with a word, goes round no times and says nothing.
 * So if a program fails, it is played again with an eye on that, as it would be the first mistake.
 */
export function simulate(level: Place, seed: number, code: string, from?: GameState): RunResult {
  const result = play(level, seed, code, from);
  if (!result.error) return result;
  try {
    const watched = play(level, seed, watchLoops(code), from, true);
    return watched.isLoopOdd ? watched : result;
  } catch {
    return result; // it can't even be read
  }
}

/**
 * Plays a whole program at once and records every step, to be animated afterwards.
 * Because nothing waits for the animation, canMove() and readNumber() always answer
 * for exactly where the character is at that point in the program. The run ends at
 * the badge or at the first mistake, so the player always sees what went wrong first.
 */
function play(baseLevel: Place, seed: number, code: string, from?: GameState, isWatched = false): RunResult {
  const level = buildLevel(baseLevel, seed);
  const occupied = occupiedCells(level);
  const items = level.items || [];
  const barriers = level.barriers || [];
  const ice = new Set((level.ice || []).map(key));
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
  const barrierAt = (p: Position) => barriers.find(b => b.at.some(q => same(p, q)) && isClosed(b, level, state));
  /** What the barriers say that open with a change to the state. */
  const openedBy = (change: Partial<GameState>): string[] =>
    barriers.filter(b => isClosed(b, level, state) && !isClosed(b, level, { ...state, ...change })).map(b => b.opens);
  const isOpen = (p: Position): boolean => {
    const char = charAt(level, p);
    if (char === undefined || !WALKABLE.includes(char) || occupied.has(key(p))) return false;
    if (!state.isAwake && asleep.some(q => same(p, q))) return false;
    if (barrierAt(p)) return false;
    return char !== 'G' || state.gateOpen || !missingItems();
  };
  const ahead = (direction: Direction): Position => ({
    x: state.position.x + STEP[direction].x,
    y: state.position.y + STEP[direction].y,
  });
  const nameAt = (p: Position): string => {
    if ((level.people || []).some(q => same(p, q))) return 'someone';
    if (asleep.some(q => same(p, q))) return `the sleeping ${level.sleeper!.name}`;
    const sight = (level.sights || []).find(s => covers(s, p));
    if (sight) return sight.name;
    const char = charAt(level, p);
    if (char === 'B' && occupied.has(key(p))) return 'a house';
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
      end(barrierAt(next)?.says || (isGate ? `The gate is locked. You need the ${level.itemName} first.` : `${name} walked into ${nameAt(next)}.${mapVaries ? ' This level changes on every run.' : ''}`), next);
    }
    if (level.traps?.sprite && level.traps.at.some(p => same(p, next))) {
      record({ facing: direction, sprung: key(next) }, { log: name, sound: 'fall' }, line);
      end(level.traps.says, next);
    }
    const opening = isGate && !state.gateOpen;
    const quiz = (level.quizzes || []).find(q => same(q.yes, next) || same(q.no, next));
    const isRight = quiz && same(quiz.number > 50 ? quiz.yes : quiz.no, next);
    const isIce = ice.has(key(next));
    const isWeak = state.cracked.includes(key(next));
    const cracked = isIce ? [...state.cracked, key(next)] : state.cracked;
    const [opens] = openedBy({ cracked });
    const news = opening ? 'The key fits! The gate swings open.' : opens;
    record({ position: next, facing: direction, gateOpen: state.gateOpen || opening, cracked }, {
      log: name,
      sound: opening ? 'unlock' : isRight ? 'right' : isIce ? 'crack' : 'step',
      ...(news && { message: news }),
    }, line);

    if (isWeak) {
      record({ sprung: key(next) }, { sound: 'break' }, line);
      end('Crash! You had been on this tile before, and the ice only bears you once.', next);
    }
    if (level.traps?.at.some(p => same(p, next))) end(level.traps.says, next);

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
    move: (...given: unknown[]) => {
      const [direction] = given;
      if (given.length && direction === undefined) {
        const [, record, name] = /move\(\s*(\w+)\.(\w+)\s*\)/.exec(code) || [];
        end(name && definedNames(code).includes(name)
          ? `${record}.${name} looks for something called "${name}". To look up what is in ${name}, use square brackets: ${record}[${name}]`
          : 'move() was given undefined, which means: nothing. A list or a record has no such place in it.');
      }
      if (direction && typeof direction === 'object') end(`move() takes one direction at a time. ${Array.isArray(direction) ? 'Go through the list with a loop.' : 'Take one thing out of the record, with a dot or square brackets.'}`);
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
      const { duds } = level;
      if (duds?.at.some(p => key(p) === here)) {
        record({ sprung: here }, { log: 'pickUp()', sound: duds.sprite ? 'boom' : 'select' }, line);
        const isPassed = items.some(i => !state.items.includes(key(i)) && frames.some(f => same(f.state.position, i)));
        end((isPassed && duds.passed) || duds.says, state.position);
      }
      if (!items.some(i => key(i) === here)) end('There is nothing to pick up here.', state.position);
      const count = state.items.length + 1;
      const change = { items: [...state.items, here] };
      record(change, {
        ms: 500,
        sound: 'item',
        log: 'pickUp()',
        message: [level.found || `You found a ${level.itemName}!`, items.length > 1 && `That's ${count} of ${items.length}.`, ...openedBy(change)].filter(Boolean).join(' '),
      }, line);
    },
    canMove: (direction: unknown) => {
      if (over) throw over;
      // Where one should read(), feeling for the way would win without it
      if (level.commands.includes('read') && !level.commands.includes('canMove')) end(`canMove() doesn't work in ${level.name}. Here, read() tells you what you need.`);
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
    read: () => {
      const line = begin();
      const note = level.notes?.find(n => same(n, state.position));
      if (!note) end(`There is nothing to read here. ${level.notes ? 'Are you where you meant to be?' : ''}`.trim(), state.position);
      record({}, { ms: 600, sound: 'page', log: `read() gave ${printable(note.says)}`, message: `You read: ${describe(note.says)}` }, line);
      return JSON.parse(JSON.stringify(note.says)); // the program may change its copy
    },
    takeGift: () => {
      const line = begin();
      const { gift, tune } = level;
      if (!gift) end('Nobody here has a gift for you.', state.position);
      if (state.hasGift) end(`${gift.from} has already given you the gift.`, state.position);
      if (distance(state.position, gift) > 1) end(`takeGift() only works right in front of ${gift.from}, and you're not there yet.`, state.position);
      record({ hasGift: true }, {
        ms: 1500,
        sound: 'gift',
        log: `takeGift() gave '${tune}'`,
        message: gift.message(tune!),
      }, line);
      return tune;
    },
    play: (tune: unknown) => {
      const line = begin();
      const { sleeper, gift } = level;
      if (!sleeper || state.isAwake) end('There is nobody here to wake.', state.position);
      if (tune === undefined) end(`play() needs a tune inside its brackets. Keep the one ${gift!.from} gives you: const tune = takeGift(), then play(tune).`, state.position);
      if (!state.hasGift) end(`You have nothing to play yet. Take ${gift!.from}'s gift first.`, state.position);
      if (!asleep.some(p => distance(p, state.position) === 1)) end(`${sleeper.name} can't hear you from here. Play right in front of it.`, state.position);
      if (tune !== level.tune) {
        end(`${sleeper.name} sleeps on. You played "${printable(tune)}", but today's tune was "${level.tune}". It changes on every run, so keep what takeGift() gives you and play that.`, state.position);
      }
      record({ isAwake: true }, {
        ms: 3000,
        sound: 'flute',
        log: `play('${tune}')`,
        message: `♪ ${tune} ♪ ${sleeper.wakes}`,
      }, line);
    },
    collectBadge: () => {
      const line = begin();
      if (level.isHome) end(`There is no badge in ${level.name}. Your journey begins with startGame().`, state.position);
      if (level.exits) end(`There is no badge in ${level.name}. The road out of town is the way on.`, state.position);
      if (!same(state.position, level.goal)) end(`You're not on the ${level.badge.name} yet.`, state.position);
      const missing = missingItems();
      if (missing) end(`Not yet! You still need ${missing} more ${level.itemName}${missing > 1 ? 's' : ''}.`, state.position);
      record({ won: true }, { log: 'collectBadge()', sound: 'badge' }, line);
      end();
    },
    startGame: () => {
      const line = begin();
      if (!level.isHome) end('Your game has already started! You only need startGame() in the first town.', state.position);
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
  const compared = (value: unknown, name: string) => {
    const problem = isWatched && explainCount(value, name);
    if (problem) {
      result.isLoopOdd = true;
      end(problem);
    }
    return value;
  };
  const playerConsole = { log: print(''), info: print(''), warn: print('Warning: '), error: print('Error: ') };

  try {
    // In a block of its own, so a program may use the name of a command for something else
    // eslint-disable-next-line no-new-func
    const program = new Function(...COMMANDS, 'console', '_compared', `"use strict"; {\n${code}\n}`);
    program(...COMMANDS.map(name => api[name]), playerConsole, compared);
  } catch (err) {
    if (!over) {
      const [line, ...callers] = linesFrom(err instanceof Error ? err.stack : undefined, code);
      const facts = (level.notes || []).flatMap(({ says }) => (typeof says === 'object' ? Object.keys(says) : []));
      result.error = explain(err, code, { facts });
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
