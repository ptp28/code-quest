import { expect, test } from '@jest/globals';
import { PLACES } from '../levels';
import { ROUTES } from '../routes';
import { runRoute } from './runRoute';

/** Programs that miss the point of each route, so they must not win it. */
const SHORTCUTS: string[][] = [
  [`console.log('a')\nconsole.log('a')\nconsole.log('a')\nconsole.log('a')`],
  [`console.log('3 MAGIKARP and a bag:')\nconsole.log(1550)`, `console.log(3 * 500)`],
  [`console.log('BILLCLEFAIRY')\nconsole.log('CLEFAIRYBILL')`, `console.log(human + pokemon)`, `console.log('human' + 'pokemon')\nconsole.log('pokemon' + 'human')`],
  [`console.log('Dark')\nfor (let i = 1; i <= 3; i++) {\n  console.log('Step ' + i)\n}\nconsole.log('Out')`, `console.log('Dark')\nfor (let i = 1; i <= steps; i++) {\n  console.log('Step 1')\n}\nconsole.log('Out')`, `console.log('Dark')\nfor (let i = 0; i < steps; i++) {\n  console.log('Step ' + i)\n}\nconsole.log('Out')`],
  [`console.log('ANTIDOTE')\nconsole.log('NUGGET')\nconsole.log('half a sandwich')`, `console.log(found)`],
  [`console.log('Total: 61 kg')`, `let total = 0\nfor (const kilo of catches) {\n  total = kilo\n}\nconsole.log('Total: ' + total)`],
  [`function serve(drink) {\n  console.log('GUARD: Ahh, TEA!')\n}`, `function serve(drink) {\n  console.log('TEA, FRESH WATER, SODA POP, LEMONADE')\n}`],
  [`function isCalm(boulders) {\n  return true\n}`, `function isCalm(boulders) {\n  return boulders === 2\n}`, `function isCalm(boulders) {\n  console.log(boulders >= 2)\n}`],
  [`function rate(caught) {\n  if (caught > 100) {\n    return 'a'\n  } else if (caught > 10) {\n    return 'b'\n  } else {\n    return 'c'\n  }\n}`, `function rate(caught) {\n  if (caught >= 10) {\n    return 'b'\n  } else if (caught >= 100) {\n    return 'a'\n  } else {\n    return 'c'\n  }\n}`, `function rate(caught) {\n  return 'Nice.'\n}`],
  [`function hit(target, power) {\n  target.hp = Math.max(0, target.hp - power)\n  console.log(target.name + ' has ' + target.hp + ' HP left')\n}\n\nwhile (mine.hp > 0 && rival.hp > 0) {\n  hit(rival, mine.power)\n  hit(mine, rival.power)\n}\nif (mine.hp > 0) {\n  console.log(mine.name + ' wins!')\n} else {\n  console.log(rival.name + ' wins!')\n}\n`, `function hit(target, power) {\n  target.hp = Math.max(0, target.hp - power)\n  console.log(target.name + ' has ' + target.hp + ' HP left')\n}\n\nwhile (mine.hp > 0 && rival.hp > 0) {\n  hit(rival, mine.power)\n  if (rival.hp > 0) {\n    hit(mine, rival.power)\n  }\n}\nconsole.log(mine.name + ' wins!')\n`, `function hit(target, power) {\n  target.hp = Math.max(0, target.hp - power)\n  console.log(target.name + ' has ' + target.hp + ' HP left')\n}\n\nhit(rival, mine.power)\nhit(mine, rival.power)\n// Take turns while both have HP. Then say who wins\n`],
];

ROUTES.forEach((route, index) => {
  test(`${route.name}: can be won, but not with the starter or a shortcut`, () => {
    const { won, error, tries } = runRoute(route, route.solution, route.given);
    expect([won, error, tries.filter(({ problem }) => problem)]).toEqual([true, undefined, []]);
    const starter = runRoute(route, route.starter, route.given);
    expect([starter.won, starter.error]).toEqual([false, undefined]);
    expect(starter.lines.length).toBeGreaterThan(0);
    SHORTCUTS[index].forEach(code => {
      const shortcut = runRoute(route, code, route.given);
      expect([code, shortcut.won, shortcut.error]).toEqual([code, false, undefined]);
    });
    [route.ask, route.after, ...route.hints].forEach(text => expect(text.length).toBeLessThanOrEqual(135));
  });
});

test('there is a route on from every town, and none shares its name with one', () => {
  expect(ROUTES).toHaveLength(PLACES.length);
  expect(ROUTES.filter(route => PLACES.some(place => place.name === route.name))).toEqual([]);
});

test("a program is shown with the player's own values", () => {
  const { lines, won } = runRoute(ROUTES[2], ROUTES[2].solution, { human: 'ASH', pokemon: 'MEW' });
  expect(won).toBe(true);
  expect(lines).toContain('Out came ASHMEW!');
});

test.each([
  ["console.log('Hello)", 1, /missing its closing quote/],
  ['console.log(\u2018Hello\u2019)', 1, /curly/],
  ["console.log('I'm here')", 1, /ends it too early/],
  ["console.log('a')\nconsole.log('Step ' 3)", 2, /use \+/],
  ["console.log 'Hello'", 1, /needs brackets/],
  ["console.log('a')\nconsole.log(Hello)", 2, /needs quotes: 'Hello'/],
  ["log('Hello')", 1, /console\.log\(\)/],
  ["console.Log('Hello')", 1, /small letters/],
  ['moveUp()', 1, /nobody to walk/],
  ['console.log(Bring a cardigan)', 1, /'Bring a cardigan'/],
  ['console.log(3 x 500 + 50)', 1, /write \*/],
  ['for (const a of [1]) {\n  let total = a\n}\nconsole.log(total)', 4, /only exists inside/],
  ['const total = 0\ntotal = 1', 2, /const never changes/],
  ["const catches = 1\nconsole.log(catche)", 2, /mean catches/],
  ["for (let i = 0; i < 9; i--) {\n  console.log('a')\n}", undefined, /keeps on printing/],
])('a slip on a route is explained: %s', (code, line, message) => {
  const result = runRoute(ROUTES[0], code);
  expect(result.error).toMatch(message);
  expect(result.errorLine).toBe(line);
});

test('a function must keep its name, and hand its answer back', () => {
  expect(runRoute(ROUTES[7], 'function calm() {\n  return true\n}').error).toMatch(/no function called isCalm/);
  expect(runRoute(ROUTES[7], 'function isCalm(b) {\n  console.log(b >= 2)\n}').tries[0].problem).toMatch(/return/);
});

test('a name that is given may be used for something else', () => {
  expect(runRoute(ROUTES[3], 'const steps = 2\nconsole.log(steps)').error).toBeUndefined();
});

test('sums on Mt. Moon that miss say why', () => {
  const problem = (code: string) => runRoute(ROUTES[1], code).tries[0].problem;
  expect(problem("console.log('500 + 500 + 500 + 50')")).toMatch(/quotes around the sum/);
  expect(problem('3 * 500 + 50')).toMatch(/inside console\.log/);
  expect(problem(ROUTES[1].starter)).toMatch(/not what 3 fish/);
});

test("a long answer with the player's own values is cut short, not called endless", () => {
  const { won, lines } = runRoute(ROUTES[3], ROUTES[3].solution, { steps: 500 });
  expect(won).toBe(true);
  expect(lines[lines.length - 1]).toBe('...and so on.');
});
