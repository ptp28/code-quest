import { expect, test } from '@jest/globals';
import { REGIONS } from '../regions';
import { kanto } from '../regions/kanto';
import { runRoute } from './runRoute';
import { printable } from './simulate';

const ROUTES = kanto.routes;

/** Programs that miss the point of each route, so they must not win it. */
const SHORTCUTS: Record<string, string[]> = {
  'Route 101': ["console.log('HELP ME UP THIS TREE!')"],
  'Cycling Road': ['function mayRide(age, withFriend) {\n  return age >= 10 && withFriend\n}', 'function mayRide(age, withFriend) {\n  return withFriend\n}', 'function mayRide(age, withFriend) {\n  return age > 10 || withFriend\n}'],
  'Route 117': ["console.log('It hatched after 4 days')", 'console.log(needed / 250)'],
  'Jagged Pass': ["console.log('M')\nconsole.log('A')\nconsole.log('G')\nconsole.log('M')\nconsole.log('A')", 'for (const letter of password) {\n  console.log(password)\n}'],
  'Fiery Path': ["for (let i = 0; i < pack.length; i++) {\n  console.log(i + '. ' + pack[i])\n}", "for (let i = 0; i < 3; i++) {\n  console.log((i + 1) + '. ' + pack[i])\n}"],
  'Meteor Falls': ['console.log(finds)', "let line = ''\nfor (const find of finds) {\n  line = line + find + ', '\n}\nconsole.log(line)"],
  'Weather Institute': ['function forecast(today) {\n  return today + 3\n}', 'function forecast(today) {\n  return { today: 21, tomorrow: 24 }\n}'],
  'Mt. Pyre': ["console.log('6 words')", "console.log(sentence.split(' '))"],
  'Lilycove Contest': ["for (const name of names) {\n  console.log('*' + name + '*')\n}", "console.log(['*SKITTY*', '*WHISMUR*', '*MILOTIC*'])"],
  'Seafloor Cavern': ['console.log(seen)', 'console.log({ WAILMER: 2, LUVDISC: 1 })', 'const count = {}\nfor (const kind of seen) {\n  count[kind] = seen.length\n}\nconsole.log(count)'],
  'Sealed Chamber': ["console.log('DIG')", 'console.log(wall)'],
  'Cave of Origin': ["console.log('#')\nconsole.log('##')\nconsole.log('###')\nconsole.log('####')", "for (let row = 1; row <= steps; row++) {\n  console.log('#')\n}"],
  'Sky Pillar': ['const place = Math.floor(Math.random() * wild.length)\nfor (let floor = 1; floor <= 50; floor++) {\n  console.log(wild[place])\n}', 'for (let floor = 1; floor <= 50; floor++) {\n  console.log(wild[floor % wild.length])\n}', 'for (let floor = 1; floor <= 50; floor++) {\n  console.log(wild[Math.floor(Math.random() * 5)])\n}'],
  'Petalburg Woods': ["console.log(name + ' ' + seen)\nconsole.log(seen + 1)", 'console.log(`SHROOMISH 3`)\nconsole.log(`4`)'],
  "Mr. Briney's Boat": ["console.log(name)\nconsole.log('=====')", 'console.log(name)\nconsole.log(name.length)'],
  'Seashore House': ['console.log(Math.floor(price / friends))', 'console.log(167)'],
  'Cable Car': ["console.log(Math.round(minutes / 60) + ' ' + minutes % 60)", "console.log('2 hours and 15 minutes')", "console.log(minutes / 60)"],
  'Route 1': [`console.log('a')\nconsole.log('a')\nconsole.log('a')\nconsole.log('a')`],
  'Mt. Moon': [`console.log('3 MAGIKARP and a bag:')\nconsole.log(1550)`, `console.log(3 * 500)`],
  'Route 25': [`console.log('BILLCLEFAIRY')\nconsole.log('CLEFAIRYBILL')`, `console.log(human + pokemon)`, `console.log('human' + 'pokemon')\nconsole.log('pokemon' + 'human')`],
  'Rock Tunnel': [`console.log('Dark')\nfor (let i = 1; i <= 3; i++) {\n  console.log('Step ' + i)\n}\nconsole.log('Out')`, `console.log('Dark')\nfor (let i = 1; i <= steps; i++) {\n  console.log('Step 1')\n}\nconsole.log('Out')`, `console.log('Dark')\nfor (let i = 0; i < steps; i++) {\n  console.log('Step ' + i)\n}\nconsole.log('Out')`],
  'Underground Path': [`console.log('ANTIDOTE')\nconsole.log('NUGGET')\nconsole.log('half a sandwich')`, `console.log(found)`],
  'Safari Zone': [`console.log('Total: 61 kg')`, `let total = 0\nfor (const kilo of catches) {\n  total = kilo\n}\nconsole.log('Total: ' + total)`],
  'Saffron Gate': [`function serve(drink) {\n  console.log('GUARD: Ahh, TEA!')\n}`, `function serve(drink) {\n  console.log('TEA, FRESH WATER, SODA POP, LEMONADE')\n}`],
  'Seafoam Islands': [`function isCalm(boulders) {\n  return true\n}`, `function isCalm(boulders) {\n  return boulders === 2\n}`, `function isCalm(boulders) {\n  console.log(boulders >= 2)\n}`],
  'Route 21': [`function rate(caught) {\n  if (caught > 100) {\n    return 'a'\n  } else if (caught > 10) {\n    return 'b'\n  } else {\n    return 'c'\n  }\n}`, `function rate(caught) {\n  if (caught >= 10) {\n    return 'b'\n  } else if (caught >= 100) {\n    return 'a'\n  } else {\n    return 'c'\n  }\n}`, `function rate(caught) {\n  return 'Nice.'\n}`],
  'Cerulean Cave': ['console.log(70)', 'levels.sort()\nconsole.log(levels[levels.length - 1])', 'console.log(levels)', 'let highest = levels[0]\nfor (const level of levels) {\n  if (level < highest) {\n    highest = level\n  }\n}\nconsole.log(highest)'],
  'Victory Road': [`function hit(target, power) {\n  target.hp = Math.max(0, target.hp - power)\n  console.log(target.name + ' has ' + target.hp + ' HP left')\n}\n\nwhile (mine.hp > 0 && rival.hp > 0) {\n  hit(rival, mine.power)\n  hit(mine, rival.power)\n}\nif (mine.hp > 0) {\n  console.log(mine.name + ' wins!')\n} else {\n  console.log(rival.name + ' wins!')\n}\n`, `function hit(target, power) {\n  target.hp = Math.max(0, target.hp - power)\n  console.log(target.name + ' has ' + target.hp + ' HP left')\n}\n\nwhile (mine.hp > 0 && rival.hp > 0) {\n  hit(rival, mine.power)\n  if (rival.hp > 0) {\n    hit(mine, rival.power)\n  }\n}\nconsole.log(mine.name + ' wins!')\n`, `function hit(target, power) {\n  target.hp = Math.max(0, target.hp - power)\n  console.log(target.name + ' has ' + target.hp + ' HP left')\n}\n\nhit(rival, mine.power)\nhit(mine, rival.power)\n// Take turns while both have HP. Then say who wins\n`],
};

REGIONS.flatMap(region => region.routes).forEach(route => {
  test(`${route.name}: can be won, but not with the starter or a shortcut`, () => {
    const { won, error, tries } = runRoute(route, route.solution, route.given);
    expect([won, error, tries.filter(({ problem }) => problem)]).toEqual([true, undefined, []]);
    const starter = runRoute(route, route.starter, route.given);
    expect([starter.won, starter.error]).toEqual([false, undefined]);
    expect(starter.lines.length).toBeGreaterThan(0);
    SHORTCUTS[route.name].forEach(code => {
      const shortcut = runRoute(route, code, route.given);
      expect([code, shortcut.won, shortcut.error]).toEqual([code, false, undefined]);
    });
    [route.ask, route.after, ...route.hints].forEach(text => expect(text.length).toBeLessThanOrEqual(135));
  });
});

test('there is a route on from every town, and no two places share a name', () => {
  REGIONS.forEach(({ places, routes }) => expect(routes).toHaveLength(places.length));
  // Progress is saved by these names, so they must differ between regions too
  const names = REGIONS.flatMap(({ places, routes }) => [...places, ...routes].map(({ name }) => name));
  const badges = REGIONS.flatMap(({ places }) => places.map(({ badge }) => badge.name));
  [names, badges].forEach(all => expect(all.filter((name, i) => all.indexOf(name) !== i)).toEqual([]));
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

test('slips the players made are explained', () => {
  const said = (name: string, code: string) => {
    const { error, tries } = runRoute(REGIONS.flatMap(region => region.routes).find(route => route.name === name)!, code);
    return error || tries.find(({ problem }) => problem)?.problem;
  };
  expect(said('Victory Road', 'while (mine.hp > 0 and rival.hp > 0) {\n}')).toMatch(/write && for "and"/);
  expect(said('Victory Road', 'if (!(mine.hp > 0 or rival.hp > 0)) {\n}')).toMatch(/write \|\| for "or"/);
  expect(said('Victory Road', 'if (not mine.hp) {\n}')).toMatch(/write ! for "not"/);
  expect(said('Victory Road', 'console.log(True)')).toMatch(/Did you mean true/);
  expect(said('Victory Road', 'console.log(len(mine.name))')).toMatch(/name\.length/);
  expect(said('Victory Road', 'if (mine.hp > 0) {\n} elif (rival.hp > 0) {\n}')).toMatch(/else if/);
  expect(said('Underground Path', 'for thing in found:\n  console.log(thing)')).toMatch(/for \(const thing of found\)/);
  expect(said('Seafoam Islands', 'function isCalm(boulders) {\n  return boulders = 2\n}')).toMatch(/write === instead/);
  expect(said('Route 21', "function rate(caught) {\n  if (10 < caught < 100) return 'b'\n}")).toMatch(/10 < caught && caught < 100/);
  expect(said('Route 25', "console.log(human + ' ' + pokemon)")).toMatch(/no space/);
  expect(said('Saffron Gate', "function serve(drink) {\n  return 'Ahh, ' + drink\n}")).toMatch(/nobody heard/);
  expect(said("Mr. Briney's Boat", 'for (let i = 0; i < name.lenght; i++) {\n}')).toMatch(/name\.lenght is undefined/);
  expect(said('Mt. Moon', '=3 * 500 + 50')).toMatch(/Take away the =/);
  expect(said('Mt. Moon', 'function sum {\n}')).toMatch(/function sum\(\) \{/);
  expect(printable([NaN, undefined, { a: NaN, b: 'null' }])).toBe('[NaN,undefined,{"a":NaN,"b":"null"}]');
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

test('Hoenn explains slips with text, and takes a right answer in any form', () => {
  const on = (name: string) => REGIONS[1].routes.find(route => route.name === name)!;
  const said = (name: string, code: string) => {
    const { error, tries } = runRoute(on(name), code);
    return error || tries.find(({ problem }) => problem)?.problem;
  };
  expect(said('Route 101', 'console.log(text.toUpperCase())')).toMatch(/names you are given: cry/);
  expect(said('Route 101', 'console.log(cry.toUpperCase)')).toMatch(/needs brackets/);
  expect(said('Route 101', 'console.log(cry.toUppercase())')).toMatch(/Did you mean toUpperCase/);
  expect(said('Seashore House', 'console.log(math.round(price / friends))')).toMatch(/Did you mean Math/);
  expect(said('Seashore House', "console.log(Math.round('Each pays ' + price / friends))")).toMatch(/NaN means/);
  expect(said('Fiery Path', "for (let i = 0; i < pack.length; i++) {\n  console.log((i + 1) + '. ' + pack)\n}")).toMatch(/whole pack/);
  expect(said('Lilycove Contest', "function ribbon(name) {\n  '*' + name + '*'\n}\nconsole.log(names.map(ribbon))")).toMatch(/return/);
  expect(said('Lilycove Contest', on('Lilycove Contest').solution.replace('map(ribbon)', 'map(ribbon())'))).toMatch(/just the name: map\(ribbon\)/);
  expect(said('Cave of Origin', "let all = '#'\nfor (let i = 2; i <= steps; i++) {\n  all = all + '\\n' + '#'.repeat(i)\n}\nconsole.log(all)")).toBeUndefined();
});

test("a long answer with the player's own values is cut short, not called endless", () => {
  const { won, lines } = runRoute(ROUTES[3], ROUTES[3].solution, { steps: 500 });
  expect(won).toBe(true);
  expect(lines[lines.length - 1]).toBe('...and so on.');
});
