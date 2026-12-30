import { Position } from '../../types';
import { area, pick, ways, withTiles } from '../layout';
import { Building, LevelConfig, Place } from '../types';

const START = { x: 4, y: 14 };

const MAP = [
  'WWWWWWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWBBBBWWWWWWWWWWWW',
  'WWWWWWWWBBBBWWWWWWWWWWWW',
  'WWWWWWW_BBBB_WWWWWBBBWWW',
  'WWWWWWW_BBBB_WWWW_BBB_WW',
  'WWWWWWW.F.._.WWWW_BBB_WW',
  'WWWWWWW.............__WW',
  'WWWWWWWWW.WWWWWWWWW.WWWW',
  'WWWWWWWWW.WWWWWWWWW.WWWW',
  'WWWWWWWWW...........WWWW',
  'WWWWWWWWW.WWWWWWWWW.WWWW',
  'WWWBBBWWW.WWWBBBWWW.WWWW',
  'WW_BBB_WW.WW_BBB_WW.WWWW',
  'WW_BBB_WW.WW_BBB_WW.WWWW',
  'WW_F................WWWW',
  'WWWW.WWWWWWWWW.WWWWWWWWW',
  'WWWW.WWWWWWWWW.WWWWWWWWW',
  'WWWW...........WWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWWWWWW',
];

/** The bridges: the first tile, and how many tiles to the right or down. */
const BRIDGES: Record<string, [number, number, number, 'right' | 'down']> = {
  first: [7, 14, 2, 'right'], junction: [9, 14, 1, 'right'], second: [10, 14, 2, 'right'], third: [17, 14, 3, 'right'],
  south: [5, 17, 9, 'right'], southStart: [4, 16, 2, 'down'], southEnd: [14, 16, 2, 'down'],
  top: [13, 6, 4, 'right'], middleTop: [9, 8, 2, 'down'], middle: [9, 10, 4, 'down'], rightTop: [19, 8, 2, 'down'], right: [19, 10, 4, 'down'],
  crossLeft: [10, 9, 2, 'right'], cross: [12, 9, 4, 'right'], crossRight: [16, 9, 3, 'right'],
};
const SOUTH = ['south', 'southStart', 'southEnd'];
const EAST = ['third', 'right'];

/** The way over the rafts, and the bridges the tide has taken. So only this one way is left. */
const TIDES: [string, string[]][] = [
  ['R5 U8 R10', [...SOUTH, ...EAST, 'cross']],
  ['D3 R10 U3 R5 U8', ['first', 'junction', 'second', 'middle', 'top']],
  ['R5 U5 R10 U3', [...SOUTH, ...EAST, 'top']],
  ['D3 R10 U3 L5 U8 R10', ['first', ...EAST, 'cross']],
  ['R15 U8', [...SOUTH, 'middle', 'top']],
  ['D3 R10 U3 L5 U5 R10 U3', ['first', ...EAST, 'top']],
];

/** Every bridge is made of two pictures in turn, so that its logs end whole. */
const logs = (name: string): Building[] => {
  const [x, y, length, way] = BRIDGES[name];
  const isOdd = name === 'second' || name === 'third' ? 1 : 0;
  return Array.from({ length }, (_, i) => (way === 'right'
    ? { x: x + i, y, sprite: (i + isOdd) % 2 ? 'logRight' : 'logLeft' }
    : { x, y: y + i, sprite: i % 2 ? 'logBottom' : 'logTop' }));
};

const layout = ([way, gone]: [string, string[]]): Pick<Place, 'map' | 'mats' | 'notes'> => {
  const water: Position[] = gone.flatMap(name => {
    const [x, y, length, to] = BRIDGES[name];
    return area(x, y, to === 'right' ? length : 1, to === 'down' ? length : 1);
  });
  return {
    map: withTiles(MAP, water, 'W'),
    mats: Object.keys(BRIDGES).filter(name => !gone.includes(name)).flatMap(logs),
    notes: [{ ...START, says: way.split(' ').map(leg => ({ way: ways(leg)[0], steps: Number(leg.slice(1)) })) }],
  };
};

export const level14: LevelConfig = {
  name: 'Pacifidlog Town',
  concept: 'A list of records',
  intro: 'The tide took some bridges, and only one path still holds. read() gives it as a list. Each part of it has a way and a number of steps.',
  hints: [
    'read() gives a list, and every thing in it is a record: leg.way and leg.steps.',
    'for (const leg of read()) goes through the list. In each round, leg is one of the records.',
    'And walk(leg.way, leg.steps) walks it. You have had walk() since RUSTBORO.',
    'So it is one loop with one line in it, and then collectBadge().',
  ],
  start: START,
  goal: { x: 19, y: 6 },
  badge: { name: 'Big Pearl', sprite: 'big-pearl.png', isItem: true },
  victory: 'OLD MAN: A BIG PEARL, and page 14. KYOGRE and GROUDON fight in SOOTOPOLIS: rain, sun, rain! Only RAYQUAZA, up in the sky, can calm them.',
  page: {
    idea: 'LIST OF RECORDS',
    teacher: 'THE OLD MAN',
    says: 'A list can hold records. Take them out one by one, and ask each for its facts. Most things worth knowing come like this.',
    caption: 'Two records, one after the other:',
    example: ["const crew = [{ name: 'PEEKO', age: 3 },", "  { name: 'WAILMER', age: 9 }]", 'for (const one of crew) {', '  console.log(one.name, one.age)', '}'].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const legs = read()
console.log(legs[0].way, legs[0].steps)
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
for (const leg of read()) {
  walk(leg.way, leg.steps)
}
collectBadge()`,
  starLines: 11,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for of', 'for', 'function'],
  scenery: 'pacifidlog',
  sights: [
    { x: 8, y: 1, w: 4, h: 4, name: 'the Pokémon Center', says: 'It floats too. The nurse says one gets used to it. She says it holding on to the door.' },
    { x: 8, y: 5, name: 'the sign', says: "PACIFIDLOG TOWN. Where the morning sun smiles upon the waters." },
    { x: 3, y: 11, w: 3, h: 3, name: 'the raft house', says: 'The house creaks. It is not falling apart. It is only talking.' },
    { x: 13, y: 11, w: 3, h: 3, name: 'the raft house', says: 'A fishing rod hangs out of the window. Somebody is having breakfast.' },
    { x: 18, y: 3, w: 3, h: 3, name: "the old man's house", says: 'A calendar with nothing but tides on it. And a drawing of RAYQUAZA, asleep on top of the SKY PILLAR.' },
    { x: 3, y: 14, name: 'the sign', says: "TODAY'S WAY to the old man's raft, leg by leg. read() it from beside the sign." },
    { x: 4, y: 7, w: 2, h: 2, name: 'the Wailmer', says: 'WAILMER: Waaail! It brings the post here. Sometimes it brings the postman, too.' },
    { x: 4, y: 1, name: 'the Wingull', says: 'WINGULL: Kyuu! It has no need of bridges.' },
    { x: 21, y: 11, name: 'the Wingull', says: 'WINGULL: Kyuu! It has seen you. It has also seen your sandwich.' },
  ],
  people: [
    { who: 'grandpa', isMain: true, x: 20, y: 6, facing: 'left', says: [
      'The tide loosens our bridges every night. In the morning I write down which way still holds.',
      'These rafts lie on a colony of CORSOLA. We are their guests, so we wipe our feet.',
    ] },
    { who: 'schoolGirl', x: 11, y: 5, facing: 'down', says: [
      'Our whole town floats! When a big wave comes, the soup sways too.',
      'Over SOOTOPOLIS it pours, then the sun burns, then it pours again. KYOGRE wants more sea, and GROUDON more land!',
    ] },
    { who: 'fisherman', isMain: true, x: 16, y: 13, facing: 'right', says: [
      "The old man's list is one leg after another. Each leg has two parts: its way and its steps.",
      'I have caught nothing all day. It is a good list, too, but short.',
    ] },
  ],
  ...layout(TIDES[0]),
  vary: random => layout(pick(random, TIDES)),
};
