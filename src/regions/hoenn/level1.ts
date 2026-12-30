import { pick, withTiles } from '../layout';
import { LevelConfig, Place } from '../types';

const START = { x: 15, y: 12 };
/** The columns where the fence may be open. */
const GAPS = [12, 8, 10, 7, 13, 9];
const FENCE = Array.from({ length: 10 }, (_, i) => ({ x: 6 + i, y: 9 }));

const MAP = [
  'TTTTTTTT....TTTTTTTTTT',
  'TTTTTTTT....TTTTTTTTTT',
  'TT.BBBB.......BBBB..TT',
  'TT.BBBB..__...BBBB..TT',
  'TT.BBBB_....._BBBB..TT',
  'TT.BBBB_....._BBBB._TT',
  'TT.............._...TT',
  'TT..................TT',
  'TTBBBB..........BBBBTT',
  'TTBBBB..........BBBBTT',
  'TTBBBB..........BBBBTT',
  'TTBBBB..........BBBBTT',
  'TT..............F._.TT',
  'TT..._..............TT',
  'TTTTTTTTTTTT....TTTTTT',
  'TTTTTTTTTTTT....TTTTTT',
];

const layout = (gap: number): Pick<Place, 'map' | 'buildings' | 'notes'> => {
  const fence = FENCE.filter(({ x }) => x !== gap);
  return {
    map: withTiles(MAP, fence, 'F'),
    buildings: fence.map(p => ({ ...p, sprite: 'fence' })),
    notes: [{ ...START, says: START.x - gap }],
  };
};

export const level1: LevelConfig = {
  name: 'Oldale Town',
  concept: 'Read once, use twice',
  intro: 'Every night the fence gets a new gap. The sign where you stand says how many steps to the left it is. read() it, and keep the number!',
  hints: [
    'const steps = read() keeps the number of the sign. From then on, steps stands for that number.',
    'A for loop can go round steps times: for (let i = 0; i < steps; i++) { moveLeft() }',
    'Through the gap it is always 6 steps up.',
    'On the other side, go back to the right just as far as you came. The number is still in steps, so do not read again.',
  ],
  start: START,
  goal: { x: 15, y: 6 },
  badge: { name: 'Potion', sprite: 'potion.png', isItem: true },
  victory: 'CLERK: One number, there and back. It never costs more to use it twice! Page 1 is yours. ROXANNE in RUSTBORO CITY likes things solid.',
  page: {
    idea: 'READ AND KEEP',
    teacher: 'THE CLERK',
    says: 'read() gives you what is written where you stand, and only there. So keep it under a name, and take it along.',
    caption: 'Read it here, and use it as often as you like:',
    example: ['const number = read()', 'console.log(number)', 'console.log(number + 1)'].join('\n'),
  },
  starter: '// What does the sign say today?\nconst steps = read()\nmoveLeft()\n',
  solution: `const steps = read()
for (let i = 0; i < steps; i++) {
  moveLeft()
}
for (let i = 0; i < 6; i++) {
  moveUp()
}
for (let i = 0; i < steps; i++) {
  moveRight()
}
collectBadge()`,
  starLines: 11,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for'],
  scenery: 'oldale',
  sights: [
    { x: 14, y: 2, w: 4, h: 4, name: 'the Poké Mart', says: 'POKé MART. Today: free samples! Please come round to our side of the fence.' },
    { x: 3, y: 2, w: 4, h: 4, name: 'the house', says: 'Someone inside is writing a very long letter about footprints.' },
    { x: 2, y: 8, w: 4, h: 4, name: 'the Pokémon Center', says: 'Welcome to the Pokémon Center! We heal scratches, bites, and splinters from the fence.' },
    { x: 16, y: 8, w: 4, h: 4, name: 'the house', says: 'They have just painted the fence. Again.' },
    { x: 16, y: 12, name: 'the town sign', says: 'OLDALE TOWN. Where things start off scarce. Today: gaps.' },
    { x: 9, y: 3, w: 2, name: 'the Zigzagoon', says: 'ZIGZAGOON: Zig-zag, zig-zag... Its paws are covered in earth.' },
  ],
  people: [
    { who: 'clerk', isMain: true, x: 16, y: 6, facing: 'left', says: [
      "I work at the POKé MART. Come round to our side of the fence, and I'll have a free POTION for you!",
      'PROF. BIRCH left a sheet of paper with us. I used it as a price tag. Sorry.',
    ] },
    { who: 'maniac', x: 5, y: 13, facing: 'right', says: [
      'Footprints! Something digs through our fence every night, and never in the same place. It must be a rare Pokémon!',
      'I drew the footprints. They go zig. Then they go zag. What could it be?',
    ] },
    { who: 'schoolGirl', isMain: true, x: 18, y: 12, facing: 'left', says: [
      "The sign counts the steps to the gap. From there it's always 6 up, and then just as far back as you came.",
      'There is no sign on the other side. You have to remember the number!',
    ] },
  ],
  ...layout(GAPS[0]),
  vary: random => layout(pick(random, GAPS)),
};
