import { expect, test } from '@jest/globals';
import { ATLAS } from '../sprites/atlas';
import { existsSync, readFileSync } from 'fs';
import { GYMS, LEVELS, Place, PLACES, ROUNDS } from '../levels';
import { FILES, MUSIC } from '../sounds';
import { COMMANDS, countLines, definedFunctions, findSlip } from './code';
import { buildLevel, charAt, key, mapSize, occupiedCells, sleeperCells, talkersIn, WALKABLE } from './map';
import { simulate, simulateAll, startState } from './simulate';

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 1);

LEVELS.forEach((level, index) => {
  const label = `Level ${index + 1}`;

  test(`${label}: the solution wins on every variation, within the star limit`, () => {
    SEEDS.forEach(seed => {
      const result = simulate(level, seed, level.solution);
      expect({ seed, won: result.won, error: result.error }).toEqual({ seed, won: true });
    });
    expect(countLines(level.solution)).toBeLessThanOrEqual(level.starLines);
  });

  test(`${label}: the starter code makes a clean start but does not win`, () => {
    SEEDS.forEach(seed => {
      const result = simulate(level, seed, level.starter);
      expect(result.won).toBe(false);
      expect(result.error).toMatch(/^No mistakes so far!/);
    });
  });

  test(`${label}: the map is sound`, () => checkMap(level));
});

function checkMap(level: Place) {
  SEEDS.forEach(seed => {
    const built = buildLevel(level, seed);
    const { width, height } = mapSize(built);
    built.map.forEach(row => expect(row).toHaveLength(width));
    expect(built.map.join('')).toMatch(/^[TgfRWHFBSOLM#_.=<>^vG]+$/);

    // Nothing may cover a walkable tile, another object, or stick out of the map
    const objects = [...(built.buildings || []).map(b => ({ ...b, w: ATLAS[b.sprite][2] / 16, h: ATLAS[b.sprite][3] / 16 })),
      ...(built.people || []).map(p => ({ ...p, w: 1, h: 1 }))];
    expect(occupiedCells(built).size).toBe(objects.reduce((sum, o) => sum + o.w * o.h, 0));
    occupiedCells(built).forEach(cell => {
      const [x, y] = cell.split(',').map(Number);
      expect(x >= 0 && y >= 0 && x < width && y < height).toBe(true);
      expect({ cell, walkable: WALKABLE.includes(built.map[y][x]) }).toEqual({ cell, walkable: false });
    });

    (built.sights || []).forEach(({ name, x, y, w = 1, h = 1 }) =>
      expect({ name, inside: x >= 0 && y >= 0 && x + w <= width && y + h <= height }).toEqual({ name, inside: true }));
    sleeperCells(built).forEach(p => expect(charAt(built, p)).toBe('.'));

    // Every walkable tile can be reached, so nothing looks open that isn't
    const seen = new Set([key(built.start)]);
    const queue = [built.start];
    while (queue.length) {
      const p = queue.shift()!;
      const next = [{ x: p.x + 1, y: p.y }, { x: p.x - 1, y: p.y }, { x: p.x, y: p.y + 1 }, { x: p.x, y: p.y - 1 }];
      (built.portals || []).forEach(([a, b]) => {
        if (key(a) === key(p)) next.push(b);
        if (key(b) === key(p)) next.push(a);
      });
      next.forEach(n => {
        if (WALKABLE.includes(charAt(built, n) || '#') && !seen.has(key(n))) {
          seen.add(key(n));
          queue.push(n);
        }
      });
    }
    const walkable = built.map.join('').split('').filter(c => WALKABLE.includes(c)).length;
    expect(seen.size).toBe(walkable);
    [...(built.isHome ? [] : [built.goal]), ...(built.exits || []), ...(built.gift ? [built.gift] : []), ...(built.items || []),
      ...(built.quizzes || []).flatMap(q => (built.isPractice ? [q.at] : [q.at, q.yes, q.no]))]
      .forEach(p => expect(seen.has(key(p))).toBe(true));
  });
}

/** Programs that miss the point of each practice round, so they must not win it. */
const SHORTCUTS: string[][] = [
  ['moveLeft()\nmoveLeft()\nmoveLeft()\ncollectBadge()'],
  [ROUNDS[2].solution.replace('portal()\n', '').replace('moveDown()', 'portal()\nmoveDown()')],
  [ROUNDS[3].starter.replace('i < 6', 'i < 5'), ROUNDS[3].solution.replace('i < 5', 'i < 6')],
  [ROUNDS[4].solution.replace('  pickUp()\n', ''), ROUNDS[4].solution.replace('  pickUp()\n', '').replace('}\n', '}\npickUp()\n')],
  [ROUNDS[5].solution.replace('play(song)', "play('song')"), ROUNDS[5].solution.replace('play(song)', "play('so mi do')"), ROUNDS[5].solution.replace('const song = ', '')],
  [ROUNDS[6].solution.replace('  pickUp()\n', ''), 'moveLeft()\n' + ROUNDS[6].solution.split('}\nmoveLeft()')[0] + '}\nsearchPond()\nsearchPond()\nsearchPond()\ncollectBadge()'],
  [ROUNDS[7].solution.replace('i < 2', 'i < 3'), ROUNDS[7].solution.replace("while (canMove('left')) {", 'for (let j = 0; j < 4; j++) {')],
  [ROUNDS[8].solution.replace('> 50', '>= 50'), ROUNDS[8].solution.replace('readNumber() > 50', 'true'), ROUNDS[8].solution.replace('    pickUp()\n', '')],
  [ROUNDS[9].solution.replace('readNumber() > 50', 'true'), ROUNDS[9].solution.replace(/ {2}pickUp\(\)\n/g, ''), ROUNDS[9].solution.replace("while (canMove('left')) {", 'for (let j = 0; j < 13; j++) {')],
];

LEVELS.forEach((level, index) => {
  const round = ROUNDS[index + 1];

  test(`Practice ${index + 1}: can be won every time, but not with a shortcut or the town's own solution`, () => {
    SEEDS.forEach(seed => {
      const result = simulate(round, seed, round.solution);
      expect({ seed, won: result.won, error: result.error }).toEqual({ seed, won: true, error: undefined });
    });
    [round.starter, level.solution, ...SHORTCUTS[index]].forEach(code => {
      expect([code, findSlip(code)]).toEqual([code, undefined]);
      expect([code, simulateAll(round, SEEDS, code).won]).toEqual([code, false]);
    });
    const used: string[] = round.solution.match(/\w+(?=\()/g) || [];
    COMMANDS.filter(name => used.includes(name)).forEach(name => expect(round.commands).toContain(name));
  });

  test(`Practice ${index + 1}: the map is sound, and everyone replaced was there`, () => {
    checkMap(round);
    const { people = [], sights = [] } = level.practice;
    people.forEach(person => expect(round.people).toContain(person));
    sights.forEach(sight => expect(round.sights).toContain(sight));
    expect(round.intro.length).toBeLessThanOrEqual(135);
  });
});

const lose = (level: number, code: string) => {
  const result = simulateAll(LEVELS[level - 1], SEEDS.slice(0, 12), code);
  expect(result.won).toBe(false);
  return result;
};

test('Pallet Town: every program carries on, people talk when walked into, and startGame() works anywhere', () => {
  const [pallet] = PLACES;
  checkMap(pallet);
  const run = (code: string, from = startState(pallet)) => {
    const result = simulate(pallet, 1, code, from);
    return { ...result, state: result.frames[result.frames.length - 1]?.state };
  };
  const walk = run(pallet.starter);
  expect(walk).toMatchObject({ won: false, error: expect.stringMatching(/^No mistakes so far!.*startGame/), state: { position: { x: 5, y: 6 } } });
  expect(run('moveDown()', walk.state)).toMatchObject({ state: { position: { x: 5, y: 7 } } });
  expect(run('startGame()', walk.state).won).toBe(true);
  expect(run(pallet.solution).won).toBe(true);
  const hello = run('moveLeft()\nmoveRight()');
  expect(hello.error).toBeUndefined();
  expect(hello).toMatchObject({ met: { x: 2, y: 6 }, state: { facing: 'left', position: pallet.start } });
  expect(run('collectBadge()').error).toMatch(/startGame/);
  expect(lose(1, 'startGame()').error).toMatch(/already started/);

  // Everything that talks stands in the way, next to a tile one can reach
  talkersIn(pallet, walk.state).forEach(({ label, x, y, w, h }) => {
    const open = (px: number, py: number) => WALKABLE.includes(charAt(pallet, { x: px, y: py }) || '#');
    const tiles = Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w)]);
    expect([label, tiles.some(([px, py]) => open(px, py))]).toEqual([label, false]);
    expect([label, tiles.some(([px, py]) => open(px + 1, py) || open(px - 1, py) || open(px, py + 1) || open(px, py - 1))]).toEqual([label, true]);
  });
});

test('every level has a picture the size of its map, and there are eight gyms', () => {
  PLACES.forEach(level => {
    const png = readFileSync(`public/sprites/maps/${level.scenery}.png`);
    const { width, height } = mapSize(level);
    // A PNG file says how wide and tall it is at bytes 16 and 20
    expect([level.name, png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([level.name, width * 16, height * 16]);
  });
  expect(GYMS).toHaveLength(8);
});

test('every sound has its file, as the game says nothing when one is missing', () => {
  [MUSIC, ...Object.values(FILES)].forEach(file => {
    expect([file, existsSync(`public/sounds/${file}`)]).toEqual([file, true]);
  });
});

test('levels that change cannot be won with fixed or lucky programs', () => {
  const upper = 'moveUp(); moveUp(); for (let j = 0; j < 5; j++) moveRight(); moveDown(); moveDown()\n';
  lose(8, `for (let i = 0; i < 3; i++) { ${upper} }\ncollectBadge()`);
  lose(8, LEVELS[7].solution.replace('> 50', '>= 50'));
  lose(9, LEVELS[8].solution.replace('> 50', '>= 50'));
  lose(7, 'for (let p = 0; p < 3; p++) { for (let i = 0; i < 12; i++) moveRight(); portal() }\ncollectBadge()');
});

test('Snorlax only wakes to the tune Mr. Fuji gave on this run', () => {
  const { solution } = LEVELS[4];
  const change = (from: string, to: string) => {
    expect(solution).toContain(from);
    return lose(5, solution.replace(from, to)).error;
  };
  expect(change('play(tune)', "play('so mi do')")).toMatch(/Snorlax sleeps on.*every run/);
  expect(change('play(tune)', "play('tune')")).toMatch(/You played "tune"/);
  expect(change('play(tune)', 'play()')).toMatch(/needs a tune/);
  expect(change('play(tune)\n', '')).toMatch(/walked into the sleeping Snorlax/);
  expect(change('play(tune)', 'play(takeGift)')).toMatch(/takeGift needs brackets/);
  expect(change('play(tune)', 'movRight()')).toMatch(/Did you mean moveRight/);
  expect(change('const tune = takeGift()\n', 'play(tune)\nconst tune = takeGift()\n')).toMatch(/You use tune before/);
  expect(change('takeGift()', 'takeGift')).toMatch(/takeGift needs brackets/);
  expect(change('const tune = takeGift()', 'takeGift()')).toMatch(/const tune = takeGift\(\)/);
  expect(change('const tune = takeGift()\n', "const tune = 'la'\n")).toMatch(/Mr. Fuji's gift first/);
  expect(change('play(tune)\n', 'takeGift()\n')).toMatch(/already given/);
  expect(change('const tune = takeGift()\n', 'const tune = takeGift()\nplay(tune)\n')).toMatch(/can't hear you/);
  expect(lose(5, 'const tune = takeGift()').error).toMatch(/in front of Mr. Fuji/);
  expect(lose(5, 'collectBadge()').error).toMatch(/no badge in Lavender Town/);
  expect(lose(1, 'takeGift()').error).toMatch(/Nobody here has a gift/);
  expect(lose(1, "play('la')").error).toMatch(/nobody here to wake/);
});

test('the one-step buttons cannot win Lavender Town', () => {
  const [level, seed] = [LEVELS[4], 1];
  const almost = simulate(level, seed, level.solution.slice(0, level.solution.lastIndexOf('for')));
  let { state } = almost.frames[almost.frames.length - 1];
  expect(state.isAwake).toBe(true);
  const steps = [1, 2, 3].map(() => {
    const result = simulate(level, seed, 'moveDown()', state);
    state = result.frames[result.frames.length - 1].state;
    return result;
  });
  expect(steps.map(s => s.won)).toEqual([false, false, false]);
  expect(steps[2].error).toMatch(/way out.*one program/);
});

test('bumping into things says whether the level changes', () => {
  expect(lose(7, 'for (let i = 0; i < 20; i++) moveRight()').error).toMatch(/walked into a house\. This level changes on every run\.$/);
  expect(lose(5, 'for (let i = 0; i < 20; i++) moveUp()').error).toMatch(/walked into someone\.$/);
  expect(lose(3, 'for (let i = 0; i < 9; i++) moveUp()').error).toMatch(/walked into the edge of the map\.$/);
});

test('one loop cannot replace the function in level 6', () => {
  const visit = 'for (let i = 0; i < 4; i++) moveDown()\nmoveRight()\nmoveRight()\npickUp()\nmoveRight()\nmoveRight()\nfor (let i = 0; i < 4; i++) moveUp()\n';
  lose(6, `for (let i = 0; i < 3; i++) {\n${visit}moveRight()\nmoveRight()\n}\ncollectBadge()`);
});

test('the first mistake ends the run and is the one explained', () => {
  expect(lose(6, LEVELS[5].solution.replace('  pickUp()\n', '')).error).toMatch(/3 more Safari Balls/);
  expect(lose(8, 'moveUp()\nmoveUp()\nmoveRight()\nmoveRight()\nmoveLeft()\n'.repeat(9)).error).toMatch(/Bzzt/);
  expect(lose(9, LEVELS[8].solution.replace('pickUp()\n', '')).error).toMatch(/gate is locked.*Gate Key/);
  expect(lose(2, 'moveRight()\nportal()\nmoveDown()\nmoveDown()')).toMatchObject({ error: expect.stringMatching(/standing on one/), errorLine: 2 });
  expect(lose(1, 'try { moveUp(); moveUp(); moveUp() } catch (e) {}\nmoveRight()').error).toMatch(/moveUp\(\) walked into the gym/);
  const helper = lose(1, 'function go(move, n) {\n  for (let i = 0; i < n; i++) move()\n}\ngo(moveRight, 9)');
  expect(helper).toMatchObject({ errorLine: 2, callLine: 4, errorAt: { x: 8, y: 10 } });
});

test('loops that never end are stopped, without a long replay', () => {
  const pacing = lose(1, 'while (true) { moveRight(); moveLeft() }');
  expect(pacing.error).toMatch(/never finish/);
  expect(pacing.frames.length).toBeLessThanOrEqual(20);
  expect(lose(7, "while (canMove('right')) {}").error).toMatch(/never finish/);
});

test.each([
  ['moveRight()\nmoveright()', 2, /Did you mean moveRight/],
  ['move_right()', 1, /Did you mean moveRight/],
  ['moveRight()\nmoveRight', 2, /needs brackets/],
  ['let n = readNumber\nmoveUp()', 1, /needs brackets/],
  ['while (canMove) moveUp()', 1, /needs brackets/],
  ['moveRight(3)', 1, /one step/],
  ["move('right', 3)", 1, /one step.*loop/],
  ['move', 1, /move\('right'\)/],
  ['move()', 1, /direction in quotes/],
  ['move(right)', 1, /Put quotes around right/],
  ["moveRight()\nmove('Right')", 2, /small letters.*move\('right'\)/],
  ["move('rigth')", 1, /'rigth' is not a direction/],
  ["canMove('north')", 1, /'north' is not a direction/],
  ["Move('up')", 1, /Did you mean move/],
  ["move('left')\nmove('left')\nmove('left')\nmove('left')\nmove('left')\nmove('left')", undefined, /move\('left'\) walked into/],
  ['go right', 1, /don't understand "go right"/],
  ['For (let i = 0; i < 3; i++) {\n  moveUp()\n}', 1, /small letters/],
  ['for (let i = 0, i < 3, i++) {\n  moveUp()\n}', 1, /two ; marks/],
  ['for (let i = 0; i < 3; i++) {\n  moveUp()\n', 1, /\{ is never closed/],
  ['moveRight()\nmoveRight(\nmoveUp()', 2, /\( is never closed/],
  ['moveRight()\n}', 2, /has no \{ before it/],
  ['for i in range(3):\n  moveUp()', 1, /for \(let i = 0/],
  ['def go():\n  moveUp()', 1, /function/],
  ["while canMove('right'):\n  moveRight()", 1, /while \(/],
  ['canMove(right)', 1, /Put quotes around right/],
  ['canMove()', 1, /direction in quotes/],
  ['for (i = 0; i < 3; i++) moveRight()', 1, /Write let/],
  ['function go() {\n  moveRight()\n}\ngo', 4, /go needs brackets/],
  ['const a = 1\nconst a = 2', 2, /already have something called a/],
  ['if (canMove("up")) {\n  moveUp()\n} else (canMove("right")) {\n  moveRight()\n}', 3, /\} else \{/],
  ["while (canMove('right') = true) moveRight()", 1, /===/],
  ['let a = 1\nif (a = 2) moveRight()', 2, /===/],
  ['moveRight()\n# go', 2, /\/\/ a note/],
  // eslint-disable-next-line no-template-curly-in-string
  ['console.log(`step ${1}`)\nmoveRight()\n}', 3, /\} has no \{ before it/],
  ['let a = moveRight.toString() +', 1, /at the end/],
  ['for (let i = 0; i < Math.max(1, 2); i++) {\n  moveRight()\n', 1, /\{ is never closed/],
  ['for (let i = 0, i < 3; i++) { moveUp(); }', 1, /two ; marks/],
  ['let n =', 1, /at the end/],
  ['for (let i = 0; i < 3; i++); {\n  moveUp()\n}', 1, /Take away the ;/],
  ['if (n => 50) moveUp()', 1, />= instead of =>/],
  ['while (!canMove) moveUp()', 1, /needs brackets/],
  ["If (canMove('up'))\n  moveUp()", 1, /Did you mean if/],
  ["Console.log('hi')", 1, /Did you mean console/],
  ['const go = async () => { await null }\ngo()', 1, /don't need/],
  ['function go() { go() }\ngo()', undefined, /keeps calling itself/],
  ['function walk() {\n  moveRight()\n}', undefined, /never used it. Write walk\(\)/],
  ['', undefined, /no commands/],
  ['function moveUp() {}\nmoveUp()', undefined, /already a command/],
  ['const moveUp = 3\nmoveUp()', 2, /already a command/],
  ["while (false) {\n  moveUp()\n}", undefined, /the answer was no/],
])('explains: %s', (code, line, message) => {
  expect(simulate(LEVELS[0], 1, code)).toMatchObject({
    error: expect.stringMatching(message),
    ...(line && { errorLine: line }),
  });
});

test('ordinary JavaScript is left alone', () => {
  const styles = [
    '/*\nmoveUp\n*/\nconst walk = (step, n) => Array.from({ length: n }).forEach(() => step());\nwalk(\n  moveRight,\n  3\n);\nwalk(moveUp, 2);\ncollectBadge();',
    '[moveRight, moveRight, moveRight, moveUp, moveUp].forEach(step => step())\nconst loop = {}\nloop.self = loop\nconsole.log(loop)\ncollectBadge()',
    'for (let i = 0; i < 3; i++, moveRight());\nmoveUp()\nmoveUp()\ncollectBadge()',
    'for (const step of [moveRight, moveRight, moveRight, moveUp, moveUp]) step()\ncollectBadge()\nmoveLeft()',
  ];
  styles.forEach(code => expect(simulate(LEVELS[0], 1, code)).toMatchObject({ won: true }));
});

test('move() takes a direction from anywhere, and gives way to a name of the player\'s own', () => {
  const programs = [
    "for (const way of ['right', 'right', 'right', 'up', 'up']) move(way)\ncollectBadge()",
    "['right', 'right', 'right', 'up', 'up'].forEach(move)\ncollectBadge()",
    "const way = 'right'\nwhile (canMove(way)) move(way)\nmove('up')\nmove('up')\ncollectBadge()",
    'const move = moveRight\nmove()\nmove()\nmove()\nmoveUp()\nmoveUp()\ncollectBadge()',
    "function move(way, steps) {\n  for (let i = 0; i < steps; i++) way()\n}\nmove(moveRight, 3)\nmove(moveUp, 2)\ncollectBadge()",
  ];
  programs.forEach(code => expect([code, simulate(LEVELS[0], 1, code).won]).toEqual([code, true]));
  const same = (code: string) => simulate(LEVELS[0], 1, code).frames.map(({ state, sound }) => ({ state, sound }));
  expect(same("move('right')\nmove('up')")).toEqual(same('moveRight()\nmoveUp()'));
});

test('move() earns no star that was out of reach before', () => {
  const trip = (go: string, up: string, down: string, right: string) => `function go(way, n) {
  for (let i = 0; i < n; i++) ${go}
}
function trip(there, back, n) {
  go(there, 2)
  go(${right}, n)
  go(back, 2)
}
`;
  const quiz = (n: number, up: string, down: string) => `if (readNumber() > 50) trip(${up}, ${down}, ${n})\nelse trip(${down}, ${up}, ${n})\n`;
  const lengths = [["move(way)", "'up'", "'down'", "'right'"], ['way()', 'moveUp', 'moveDown', 'moveRight']].map(([go, up, down, right]) => {
    const cinnabar = `${trip(go, up, down, right)}for (let q = 0; q < 3; q++) {\n${quiz(5, up, down)}}\ncollectBadge()`;
    expect(simulateAll(LEVELS[7], SEEDS, cinnabar)).toMatchObject({ won: true });
    const viridian = `${trip(go, up, down, right)}while (canMove('right')) moveRight()\nportal()\ngo(${right}, 2)\n${quiz(4, up, down)}go(${right}, 2)\npickUp()\ngo(${right}, 2)\ngo(${up}, 5)\ncollectBadge()`;
    expect(simulateAll(LEVELS[8], SEEDS, viridian)).toMatchObject({ won: true });
    return [countLines(cinnabar), countLines(viridian)];
  });
  expect(lengths[0]).toEqual(lengths[1]);
});

test('a flood of printing is cut short', () => {
  expect(simulate(LEVELS[0], 1, 'for (let i = 0; i < 100000; i++) console.log(i)').frames.length).toBe(200);
});

test('lines are counted by statement, so joining them up does not earn a star', () => {
  expect(countLines('moveUp(); moveUp(); moveUp()')).toBe(3);
  expect(countLines('// note\n\nfor (let i = 0; i < 3; i++) {\n  moveUp(); // up\n}\n/* a\nb */')).toBe(3);
});

test('the examples shown on arrival are short, correct, and only use commands that exist', () => {
  LEVELS.forEach(({ page }) => {
    expect([page.idea, findSlip(page.example)]).toEqual([page.idea, undefined]);
    expect(page.example.split('\n').length).toBeLessThanOrEqual(5);
    // A misspelt command is still correct code, so look at the names too; console.log() has a dot before it
    const known: string[] = [...COMMANDS, ...definedFunctions(page.example)];
    const called = page.example.match(/(?<![.\w])\w+(?=\()/g) || [];
    expect(called.filter(name => !known.includes(name))).toEqual([]);
  });
});
