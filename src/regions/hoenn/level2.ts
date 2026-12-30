import { pick, withTiles } from '../layout';
import { Building, LevelConfig, Place } from '../types';

/** The columns with an alley: from the bottom street to the middle one, and from there to the top. */
const LOWER = [8, 14, 20];
const UPPER = [5, 10, 15];
/** Which alleys are open: always one further to the left above, so every run turns the same way. */
const PAIRS = [[14, 5], [20, 10], [8, 5], [20, 15], [14, 10], [20, 5]];

const MAP = [
  'BBBBBB_BBBBBBB____BBBBBB',
  'BBBBBB_BBBBBBB____BBBBBB',
  'BBBBBBFBBBBBBBFFFFBBBBBB',
  'BBBBBB_BBBBBBB____BBBBBB',
  'BBBBBB_BBBBBBB_._FBBBBBB',
  '.....................___',
  'BBBBB.F....F..F.BBBBB___',
  'BBBBB.BBBB.BBBB.BBBBBFFF',
  'BBBBB.BBBB.BBBB.BBBBB___',
  'BBBBB.BBBB.BBBB.BBBBBfff',
  'BBBBB.BBBB.BBBB.BBBBBfff',
  '........................',
  '.......F.._..F.....F....',
  'FFFBBBBB.BBBBB.BBBBB....',
  '_TTBBBBB.BBBBB.BBBBB.OOO',
  'fTTBBBBB.BBBBB.BBBBB.OOO',
  'fTTBBBBB.BBBBB.BBBBB.OOO',
  '_F_BBBBB.BBBBB.BBBBB....',
  '........................',
  'FFFFFFFFFFFFFFFFFFFFFFFF',
];

/** One alley open in each block, a rock in all the others, and a sign with the number of steps at every corner. */
const layout = ([lower, upper]: number[]): Pick<Place, 'map' | 'buildings' | 'notes'> => {
  const rocks: Building[] = [
    ...LOWER.filter(x => x !== lower).map(x => ({ sprite: 'rock' as const, x, y: 17 })),
    ...UPPER.filter(x => x !== upper).map(x => ({ sprite: 'rock' as const, x, y: 10 })),
  ];
  return {
    map: withTiles(MAP, rocks, 'R'),
    buildings: rocks,
    notes: [{ x: 0, y: 18, says: lower }, { x: lower, y: 11, says: lower - upper }, { x: upper, y: 5, says: 20 - upper }],
  };
};

/** A lost stone in every lower alley, and signs that say how far down it lies. */
const stones = (depths: number[]): Pick<Place, 'items' | 'notes'> => ({
  items: LOWER.map((x, i) => ({ x, y: 11 + depths[i] })),
  notes: LOWER.map((x, i) => ({ x, y: 11, says: depths[i] })),
});

export const level2: LevelConfig = {
  name: 'Rustboro City',
  concept: 'A function with two inputs',
  intro: 'ROXANNE waits by her gym at the top. Rocks close other alleys on every run. read() the sign where a street begins: it says how many steps to walk. The second street goes left.',
  hints: [
    'walk(way, steps) has two inputs. Inside, a for loop goes round steps times, and each round is one move(way).',
    "read() gives the number on the sign where you stand. It can go right into the brackets: walk('right', read()).",
    'Only the streets have signs, one where you enter each of them. The alleys have none, as they never change: 7 steps up, and later 6.',
    'The way is: right, up, left, up, right. Five calls of walk(), and only the streets need read().',
  ],
  start: { x: 0, y: 18 },
  goal: { x: 20, y: 5 },
  badge: { name: 'Stone Badge', sprite: '17.png' },
  victory: 'ROXANNE: Three streets, two alleys, and not one rock on your nose. Solid work! Page 2 is yours. BRAWLY in DEWFORD TOWN is next. He trains in the dark.',
  page: {
    idea: 'TWO INPUTS',
    teacher: 'ROXANNE',
    says: 'A function can take more than one input. The first value goes to the first name, the second to the second. So mind the order!',
    caption: 'Any way, any number of steps. Here, 3 down:',
    example: ['function walk(way, steps) {', '  for (let i = 0; i < steps; i++)', '    move(way)', '}', "walk('down', 3)"].join('\n'),
  },
  starter: "// It only takes one step yet\nfunction walk(way, steps) {\n  move(way)\n}\nwalk('right', 3)\n",
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
walk('right', read())
walk('up', 7)
walk('left', read())
walk('up', 6)
walk('right', read())
collectBadge()`,
  starLines: 11,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'function'],
  scenery: 'rustboro',
  sights: [
    { x: 18, y: 0, w: 6, h: 5, name: 'the gym', says: 'RUSTBORO CITY GYM. Leader: ROXANNE, the Rock-loving honors student!' },
    { x: 17, y: 4, name: 'the gym sign', says: 'Challengers, please wipe your feet. The rocks have just been dusted.' },
    { x: 0, y: 0, w: 6, h: 5, name: 'Devon Corporation', says: 'DEVON CORPORATION. We make things for trainers. Today: a machine that forgets where it puts rocks.' },
    { x: 7, y: 0, w: 7, h: 5, name: "the Trainers' School", says: "TRAINERS' SCHOOL. On the board: one function, many uses. Homework: rocks." },
    { x: 6, y: 7, w: 4, h: 4, name: 'the Pokémon Center', says: 'Welcome to the Pokémon Center! Did you walk into a rock? You are the ninth today.' },
    { x: 11, y: 7, w: 4, h: 4, name: 'the Poké Mart', says: 'On sale: signs with numbers on them. Somebody bought all but one.' },
    { x: 0, y: 6, w: 5, h: 5, name: 'the house', says: 'It smells of stone soup.' },
    { x: 16, y: 6, w: 5, h: 5, name: "the Cutter's house", says: "THE CUTTER'S HOUSE. He can cut any tree. Rocks, he says, are not trees." },
    { x: 3, y: 13, w: 5, h: 5, name: 'the house', says: 'Someone counts stairs in there. ...12, 13, 12. And again.' },
    { x: 9, y: 13, w: 5, h: 5, name: 'the house', says: 'A child is lining up pebbles by size. ROXANNE would be proud.' },
    { x: 15, y: 13, w: 5, h: 5, name: 'the house', says: 'Through the window: a GEODUDE, asleep in a flower pot.' },
    { x: 21, y: 14, w: 3, h: 3, name: 'the fountain', says: 'There is a pebble at the bottom. It looks happy.' },
    { x: 1, y: 17, name: 'the town sign', says: 'RUSTBORO CITY. The city probing the integration of nature and science.' },
  ],
  people: [
    { who: 'roxanne', isMain: true, x: 21, y: 5, facing: 'left', says: [
      "I'm ROXANNE, and I like things solid. Write one good function, and let it carry you all the way to me!",
      'Which way first, then how many steps. Swap the two, and your function will be very confused.',
    ] },
    { who: 'schoolBoy', isMain: true, x: 2, y: 17, facing: 'left', says: [
      "walk('down', 3)! The first input says which way, the second how many steps.",
      'At school we wrote moveRight() 20 times. Then MISS ROXANNE showed us walk(). We all sighed.',
    ] },
    { who: 'schoolGirl', x: 10, y: 12, facing: 'up', says: [
      'Every street has a sign where you enter it. The middle street takes you back to the LEFT. People always miss that!',
      'read() is a number, just like 7 is. So it can stand wherever a 7 can.',
    ] },
    { who: 'engineer', x: 14, y: 4, facing: 'down', says: [
      'Rocks from the tunnel end up in other alleys every day. DEVON CORPORATION is working on it!',
      'One day I followed the numbers from the day before. Look at my nose.',
    ] },
    { who: 'tinyBoy', x: 16, y: 4, facing: 'down', says: [
      'MISS ROXANNE teaches at our school. Even her homework is about rocks.',
      'I found a page of PROF. BIRCH! It says "rocks: hard". That is all it says.',
    ] },
  ],
  ...layout(PAIRS[0]),
  vary: random => layout(pick(random, PAIRS)),
  practice: {
    concept: 'There and back',
    intro: 'ROXANNE: Three of my stones fell into the lower alleys. Each sign says how many steps down. Fetch them all, and come back up!',
    hints: [
      'A second function can use the first one: function fetch(steps) { walk down, pickUp(), walk up again }.',
      'The way back up is as long as the way down. steps knows it both times, so read the sign only once.',
      'The alleys are 8, then 6, then 6 steps along the street. The badge is 3 steps after the last one.',
    ],
    start: { x: 0, y: 11 },
    goal: { x: 23, y: 11 },
    map: MAP,
    buildings: [],
    ...stones([3, 5, 2]),
    itemName: 'Hard Stone',
    vary: random => stones(LOWER.map(() => 2 + Math.floor(random() * 5))),
    commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'pickUp', 'collectBadge'],
    people: [
      { who: 'schoolGirl', x: 10, y: 12, facing: 'up', says: ['The sign is up on the street. Down in the alley there is nothing to read, so remember the number!'] },
      { who: 'engineer', x: 14, y: 4, facing: 'down', says: ['No rocks in the alleys today! Only the ones that belong to ROXANNE.'] },
    ],
    starter: "function walk(way, steps) {\n  for (let i = 0; i < steps; i++) {\n    move(way)\n  }\n}\nwalk('right', 8)\n",
    solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
function fetch(steps) {
  walk('down', steps)
  pickUp()
  walk('up', steps)
}
walk('right', 8)
fetch(read())
walk('right', 6)
fetch(read())
walk('right', 6)
fetch(read())
walk('right', 3)
collectBadge()`,
    victory: 'ROXANNE: One number, used twice. You did not even read the sign again. My stones and I thank you!',
  },
};
