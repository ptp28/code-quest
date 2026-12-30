import { Direction } from '../../types';
import { SpriteName } from '../../sprites/atlas';
import { follow, pick, ways, withTiles } from '../layout';
import { LevelConfig, Person, Place } from '../types';

const START = { x: 16, y: 16 };
const COLOURS = ['red', 'blue', 'yellow', 'green'] as const;

const MAP = [
  '.........................',
  '...BBBBBB....BBBBBBBBB...',
  'TT.BBBBBB.TT.BBBBBBBBB...',
  'TT.BBBBBB.TT.BBBBBBBBB...',
  '...BBBBBB....BBBBBBBBB...',
  '..FBBBBBB._..BBBBBBBBB...',
  '._....__.....BBBBBBBBB...',
  '........._...BBBBBBBBB...',
  'RRRRRR..RRR..BBBBBBBBB...',
  'RRRRRR..RRR..._.._.._....',
  'WWW.......R..............',
  'WWW.WW.WW.RRRRRRRRRRRRRRR',
  'WWW.WW.WW.RRRRRRRRRRRRRRR',
  'WWW.............WWWWWWWWW',
  'WWW.WW.WW.WW.WW.WWWWWWWWW',
  'WWW.WW.WW.WW.WW..._..WWWW',
  'WWW..................WWWW',
  'WWWWWWWWWWWWWWWW.....WWWW',
  'WWWWWWWWWWWWWWWWWWWWWWWWW',
];

const PEOPLE: Person[] = [
  { who: 'tate', isMain: true, x: 6, y: 6, facing: 'down', says: [
    'TATE: We are two, but we think as one. I think of a colour...',
    'TATE: I said that first. LIZA only said it earlier.',
  ] },
  { who: 'liza', isMain: true, x: 7, y: 6, facing: 'down', says: [
    'LIZA: ...and I know where it leads! Can you keep up with both of us?',
    'LIZA: turn[colour] is how we do it. He gives the colour, I give what stands behind it.',
  ] },
  { who: 'steven', x: 9, y: 7, facing: 'down', says: [
    'STEVEN: At low tide the sandbars show. From one coloured tile to the next it is always three steps.',
    'STEVEN: I live here. My house is full of stones. I offered the twins one. They both chose the same.',
  ] },
  { who: 'engineer', x: 17, y: 9, facing: 'down', says: [
    'Our rocket has a table too: it looks up a word and finds out what to do. One table, any order!',
    'Look up "launch", find "engines on". Look up "lunch", find "sandwich". We mixed them up once.',
  ] },
  { who: 'hoennSailor', isMain: true, x: 18, y: 15, facing: 'down', says: [
    "Look at the arrows on the sand! Red may be 'up' today and 'left' tomorrow. Read them first.",
    'My boat brought you here. It also brings the post, and one very seasick SPOINK.',
  ] },
];

/** Which way red, blue, yellow and green mean, the way from mark to mark, and where Wingull sit on the sand. */
const DAYS: [string, string, [number, number][]][] = [
  ['U L R D', 'U L L L L U R U', [[13, 16], [12, 15], [9, 11], [6, 12]]],
  ['L R U D', 'L L L L U R U U', [[15, 14], [12, 14], [9, 15], [6, 14]]],
  ['D U R L', 'U L D L U U L U', [[13, 16], [10, 13], [7, 16], [4, 13]]],
  ['R D L U', 'L U L D L U U U', [[15, 15], [10, 16], [9, 12], [4, 16]]],
  ['U R D L', 'U L L D L U U U', [[13, 16], [12, 14], [7, 13], [4, 16]]],
  ['L U D R', 'L L U L L U R U', [[15, 14], [12, 15], [7, 16], [9, 12]]],
];

const capital = (word: string) => word[0].toUpperCase() + word.slice(1);

const layout = ([meanings, way, gulls]: typeof DAYS[number], isTurned = false): Pick<Place, 'map' | 'people' | 'mats' | 'notes'> => {
  const means = ways(meanings);
  const colourOf = (direction: Direction) => COLOURS[means.indexOf(direction)];
  const legs = ways(way);
  const marks = follow({ x: 15, y: 16 }, legs, 3).slice(0, -1).map((at, i) => ({ ...at, says: colourOf(legs[i]) }));
  const birds: Person[] = gulls.map(([x, y], i) => ({
    ...(i === 1
      ? { who: 'wingullFlying', says: ['WINGULL: Kyuu! It is looking for a warm spot. The others have taken them all.'] }
      : { who: 'wingull', says: ['WINGULL: Kyuu! It has found a warm spot, and it is not going anywhere.'] }),
    x, y, facing: 'left',
  }));
  return {
    map: withTiles(MAP, birds, '_'),
    people: [...PEOPLE, ...birds],
    mats: [
      ...marks.map(({ x, y, says }) => ({ x, y, sprite: `mark${capital(says)}` as SpriteName })),
      ...COLOURS.map((colour, i) => ({ x: 18 + (i % 2), y: 16 + Math.floor(i / 2), sprite: `arrow${capital(colour)}${capital(means[i])}` as SpriteName })),
    ],
    notes: [
      { ...START, says: Object.fromEntries(COLOURS.map((colour, i) => (isTurned ? [means[i], colour] : [colour, means[i]]))) },
      ...marks,
    ],
  };
};

export const level13: LevelConfig = {
  name: 'Mossdeep City',
  concept: 'Look it up',
  intro: '8 coloured tiles lie 3 steps apart, the first just left of you. read() here gives a record to use as a table: which way each colour means.',
  hints: [
    "const turn = read() is a record, such as { red: 'up', blue: 'left' }. turn.red is 'up' then.",
    'If the name is in a variable, use square brackets: turn[colour]. That looks up whatever colour stands for.',
    'The first tile is one step to the left. On each tile: const colour = read(), and then 3 steps turn[colour].',
    'There are 8 tiles: one loop for them, and a small one in it for the 3 steps.',
  ],
  start: START,
  goal: { x: 6, y: 7 },
  badge: { name: 'Mind Badge', sprite: '23.png' },
  victory: 'TATE & LIZA: Two halves, together! Page 13. But we feel it: MAXIE woke GROUDON, and KYOGRE is next. Quick, to PACIFIDLOG, out at sea!',
  page: {
    idea: 'LOOK IT UP',
    teacher: 'TATE & LIZA',
    says: 'A record can be a table: look up a word, and find what stands behind it. In square brackets the word may come from anywhere.',
    caption: 'Look up what a PIKACHU is:',
    example: ["const type = { PIKACHU: 'electric',", "  ABRA: 'psychic' }", "const who = 'PIKACHU'", 'console.log(type[who])'].join('\n'),
  },
  starter: '// The table, and the first coloured tile\nconst turn = read()\nmoveLeft()\nconst colour = read()\nconsole.log(turn, colour)\n',
  solution: `const turn = read()
moveLeft()
for (let i = 0; i < 8; i++) {
  const colour = read()
  for (let step = 0; step < 3; step++) {
    move(turn[colour])
  }
}
collectBadge()`,
  starLines: 9,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'console.log'],
  scenery: 'mossdeep',
  sights: [
    { x: 3, y: 1, w: 6, h: 5, name: 'the gym', says: 'MOSSDEEP CITY GYM. Leaders: TATE & LIZA, the mystic combination!' },
    { x: 2, y: 5, name: 'the gym sign', says: 'Please think quietly. They can hear you.' },
    { x: 13, y: 1, w: 9, h: 8, name: 'the Space Center', says: 'MOSSDEEP SPACE CENTER. Today: a launch! Or tomorrow. It depends on the wind, and on the sandwiches.' },
    { x: 22, y: 14, w: 3, h: 2, name: 'the boat', says: 'It rocks gently. There is a letter for PROF. BIRCH under the seat, from 1998.' },
  ],
  ...layout(DAYS[0]),
  vary: random => layout(pick(random, DAYS)),
  practice: {
    concept: 'Turn the table round',
    intro: 'LIZA: My table goes the other way round! It says which colour each way has. So first make one of your own, from colour to way.',
    hints: [
      "table.up gives a colour now, such as 'red'. You need the opposite: turn.red should be 'up'.",
      'Begin with an empty record: const turn = {}. Then turn[table[way]] = way fills in one entry.',
      "Do that for every way: for (const way of ['up', 'down', 'left', 'right']). The rest is as before.",
    ],
    ...layout(DAYS[0], true),
    vary: random => layout(pick(random, DAYS), true),
    starter: "// Which colour means up today?\nconst table = read()\nconsole.log(table.up)\nmoveLeft()\n",
    solution: `const table = read()
const turn = {}
for (const way of ['up', 'down', 'left', 'right']) {
  turn[table[way]] = way
}
moveLeft()
for (let i = 0; i < 8; i++) {
  const colour = read()
  for (let step = 0; step < 3; step++) {
    move(turn[colour])
  }
}
collectBadge()`,
    victory: 'TATE & LIZA: You thought it from my side, and from hers! From now on we count you as a third twin.',
  },
};
