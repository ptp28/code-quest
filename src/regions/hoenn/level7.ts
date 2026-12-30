import { Direction, Position } from '../../types';
import { pick, ways, withTiles } from '../layout';
import { LevelConfig, Place } from '../types';

const START = { x: 9, y: 16 };

const MAP = [
  'RRRRRRRRRWWWWWWWWWRRRR',
  'RRRRR...MRWWWWWWWWRRRR',
  'R......._RWWWWWWWWRRRR',
  'R....RRRRRWWWWWWWWRRRR',
  'R....RRRRWWWWWWWWRRRRR',
  'R....RR...RWWWWRRRRRRR',
  'R.........R....RRRRRRR',
  'R..R.............R____',
  'R...........RRR.RRRRRR',
  'RRRR.RRRR.RRR...._...T',
  'T..................F_T',
  'T........RRRRRR.RRRRRR',
  'RR.RRR.RRR...........T',
  'T........R.BBBBBB....T',
  'T..........BBBBBB..F..',
  '...._F.....BBBBBB..F..',
  '........_..BBBBBB..F..',
  'TT.........BBBBBB...TT',
  'TT..........._......TT',
  'FFFFFFFFFFFFFFFFFFFFFF',
];

/** The stairways: the ways from the start to the ledge in the middle, and from the ledge to the top. */
const LOW: (Position & { way: string })[] = [{ x: 2, y: 12, way: 'U2 L7 U4' }, { x: 6, y: 12, way: 'U2 L3 U4' }, { x: 15, y: 11, way: 'U2 R1 U2 R5 U2' }];
const HIGH: (Position & { way: string })[] = [{ x: 4, y: 9, way: 'U8' }, { x: 9, y: 9, way: 'U2 L5 U6' }, { x: 15, y: 8, way: 'U3 L11 U5' }];
const TRAILS = LOW.flatMap(low => HIGH.map(high => [low, high]));

/** The way up one stairway and then another. Rocks lie on the other four. */
const layout = ([low, high]: typeof LOW): Pick<Place, 'map' | 'buildings' | 'notes'> => {
  const rocks = [...LOW, ...HIGH].filter(stairs => stairs !== low && stairs !== high);
  const along = Array<Direction>(Math.abs(high.x - low.x)).fill(high.x > low.x ? 'right' : 'left');
  return {
    map: withTiles(MAP, rocks, 'R'),
    buildings: rocks.map(({ x, y }) => ({ sprite: 'rock', x, y })),
    notes: [{ ...START, says: [...ways(low.way), ...along, ...ways(high.way), ...ways('R3')] }],
  };
};

export const level7: LevelConfig = {
  name: 'Mt. Chimney',
  concept: 'Go through a list',
  intro: 'TEAM MAGMA wants more land, and has turned all the signposts! But a hiker has a list of the safe way up. read() gives you all of its steps at once.',
  hints: [
    'read() gives a list here: many directions under one name. const trail = read()',
    'for (const way of trail) goes through the list. In each round, way is the next thing in it.',
    'What to do with each of them? move(way) takes one step that way.',
    'Three lines of loop and collectBadge() are enough, however long the list is.',
  ],
  start: START,
  goal: { x: 7, y: 2 },
  badge: { name: 'Meteorite', sprite: 'meteorite.png', isItem: true },
  victory: "MAXIE: Hmph! Take the METEORITE and page 7. BIRCH's notes tell another way to wake GROUDON, giant of the land! ...LAVARIDGE is over there.",
  page: {
    idea: 'LIST',
    teacher: 'MAXIE',
    says: 'A list keeps many things in order, under one name. for...of takes them out one by one. Even I must admit that this is orderly.',
    caption: 'One round for each thing in the list:',
    example: ["const snacks = ['berry', 'cookie']", 'for (const snack of snacks) {', '  console.log(snack)', '}'].join('\n'),
  },
  starter: '// A whole list of directions!\nconst trail = read()\nconsole.log(trail)\n',
  solution: `const trail = read()
for (const way of trail) {
  move(way)
}
collectBadge()`,
  starLines: 5,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for of', 'console.log'],
  scenery: 'mt_chimney',
  sights: [
    { x: 11, y: 13, w: 6, h: 5, name: 'the cable car', says: 'CABLE CAR. Down to ROUTE 112. The view is free, the way back is not.' },
    { x: 8, y: 1, name: 'the machine', says: 'A strange machine, aimed at the crater. There is an empty holder on it, the size of a METEORITE.' },
    { x: 9, y: 0, w: 9, h: 5, name: 'the crater', says: 'It glows, and it rumbles. It sounds as if it had not slept well.' },
    { x: 19, y: 10, name: 'the sign', says: 'TO THE TOP: left. No, right. Somebody has turned this sign around, twice.' },
    { x: 5, y: 15, name: 'the sign', says: 'MT. CHIMNEY. The arrow points straight at the lava. That cannot be right.' },
    { x: 17, y: 9, name: 'the Poochyena', says: 'POOCHYENA: Grr! It belongs to TEAM MAGMA. It would like somebody to throw a stick.' },
  ],
  people: [
    { who: 'hoennHiker', isMain: true, x: 8, y: 16, facing: 'right', says: [
      'I wrote down every step of the safe way. Take my list, and follow it one by one!',
      'The rocks come down in other places each time. So I write a new list each time. My poor pencil.',
    ] },
    { who: 'grandma', x: 13, y: 18, facing: 'down', says: [
      'LAVA COOKIES! A bag of them is like a list: you take them out one by one, in order.',
      'for (const cookie of bag) eat(cookie). That is how my grandson does it. The bag is always empty.',
    ] },
    { who: 'magma', x: 4, y: 15, facing: 'right', says: [
      'Heh heh. I turned every signpost on this mountain. Nobody will find the way now!',
      '...Which way did I come from?',
    ] },
    { who: 'magmaGirl', x: 20, y: 10, facing: 'left', says: [
      'Rocks fall here all day, and each time other stairways are free. Only that hiker keeps track.',
      'We want more land! What for? Er. To stand on, I think.',
    ] },
    { who: 'maxie', isMain: true, x: 8, y: 2, facing: 'left', says: [
      'MAXIE: With this METEORITE I shall wake GROUDON, deep under MT. CHIMNEY, and there will be more land! You will never get up here.',
      'MAXIE: ARCHIE and his TEAM AQUA want more sea. Sea! One cannot even put a chair on it.',
    ] },
  ],
  ...layout(TRAILS[4]),
  vary: random => layout(pick(random, TRAILS)),
};
