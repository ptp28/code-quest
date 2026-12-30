import { pick, withTiles } from '../layout';
import { LevelConfig, Person, Place } from '../types';

const [ROAD, PIT] = [9, 11];
/** The column of each crater. */
const CRATERS = [3, 7, 11, 15, 19];
const START = { x: CRATERS[0], y: ROAD };

const MAP = [
  'RRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRRRRRRR',
  'TTTTBBBBTTBBBBBRRRRRRRR',
  'TTTTBBBBTTBBBBBRRBBBBRR',
  '....BBBB..BBBBBRRBBBBRR',
  '....BBBB.RBBBBBR_BBBB..',
  '...._..F.RBBBBBR_BBBB..',
  '..........F.....F......',
  '.......................',
  '.F.....................',
  '.......................',
  '._.....................',
  '.......................',
  '.......................',
  'TTTT.............TTTTTT',
  'TTTT.............TTTTTT',
];

const TOWNSFOLK: Person[] = [
  { who: 'grandpa', x: 4, y: 6, facing: 'left', says: [
    'Ash from MT. CHIMNEY fills the craters. From above they all look alike. Only the list on the sign knows how deep they are.',
    'I made a glass flute from the ash once. It plays one note. It is a sad one.',
  ] },
  { who: 'schoolBoy', isMain: true, x: 1, y: 11, facing: 'right', says: [
    'I look at one crater after another, and only remember which one was the deepest so far.',
    'I keep its place, not its depth. If I know the place, I can always look up the depth.',
  ] },
];

/** Between them, these beat every shortcut, such as the last one deeper than its neighbour. */
const DEPTHS = [
  [12, 30, 9, 48, 25], [20, 61, 35, 14, 52], [33, 18, 47, 40, 70], [55, 10, 41, 16, 38],
  [8, 24, 90, 31, 47], [44, 15, 39, 28, 46], [45, 60, 20, 30, 10],
];

const layout = (depths: number[]): Pick<Place, 'map' | 'goal' | 'people' | 'notes'> => {
  const x = CRATERS[depths.indexOf(Math.max(...depths))];
  return {
    map: withTiles(MAP, [{ x: x + 2, y: PIT }], '_'),
    goal: { x, y: PIT },
    notes: [{ ...START, says: depths }],
    people: [{ who: 'engineer', isMain: true, x: x + 2, y: PIT, facing: 'left', says: [
      "I'm PROFESSOR COZMO. A piece of a star fell here! It must have made the deepest crater of them all.",
      'I study things from space. My mother says I should come down to earth. The stars do, after all.',
    ] }, ...TOWNSFOLK],
  };
};

export const level9: LevelConfig = {
  name: 'Fallarbor Town',
  concept: 'The biggest in a list',
  intro: 'A piece of a star falls into the deepest crater, another one on every run. read() gives a list of the five depths, from left to right.',
  hints: [
    'Remember the best place so far: let best = 0. That is the first crater, until you find a deeper one.',
    'Go through the others: for (let i = 1; i < depths.length; i++). Is depths[i] > depths[best]? Then best = i.',
    'After the loop, best is the place of the deepest crater: 0 for the first, 4 for the last.',
    "The craters are 4 steps apart: walk('right', best * 4), and then 2 steps down.",
  ],
  start: START,
  badge: { name: 'Star Piece', sprite: 'star-piece.png', isItem: true },
  victory: "COZMO: It's a STAR PIECE, straight from space! Keep it, and page 9. I'll keep the crater. NORMAN's gym is in PETALBURG CITY.",
  page: {
    idea: 'THE BIGGEST',
    teacher: 'PROFESSOR COZMO',
    says: 'Take the first as the best so far. Look at each of the others, and if one is better, remember that one. At the end you know.',
    caption: 'The longest name so far, here with two:',
    example: ["const names = ['MEW', 'SOLROCK']", 'let best = 0', 'if (names[1].length >', '  names[best].length) best = 1', 'console.log(names[best])'].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const depths = read()
console.log(depths)
walk('right', 4)
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const depths = read()
let best = 0
for (let i = 1; i < depths.length; i++) {
  if (depths[i] > depths[best]) {
    best = i
  }
}
walk('right', best * 4)
walk('down', 2)
collectBadge()`,
  starLines: 15,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'if'],
  scenery: 'fallarbor',
  sights: [
    { x: 10, y: 2, w: 5, h: 5, name: 'the Contest Hall', says: 'POKéMON CONTEST HALL. Today: cute. Yesterday: tough. The SKITTY won both.' },
    { x: 4, y: 2, w: 4, h: 4, name: "Cozmo's house", says: "PROFESSOR COZMO'S HOUSE. A telescope looks out of the chimney." },
    { x: 17, y: 3, w: 4, h: 4, name: 'the Pokémon Center', says: 'They sweep the doorstep every hour. The ash is winning.' },
    { x: 1, y: 9, name: 'the sign', says: 'CRATER FIELD. Depths in metres, from left to right.' },
    { x: 16, y: 7, name: 'the Skitty', says: 'SKITTY: Nya! It is waiting for its turn on the stage.' },
  ],
  ...layout(DEPTHS[0]),
  vary: random => layout(pick(random, DEPTHS)),
};
