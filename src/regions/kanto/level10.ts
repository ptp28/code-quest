import { area, withTiles } from '../layout';
import { LevelConfig, Place } from '../types';
import { quizNumber } from './level8';

const MAP = [
  '############################',
  '############################',
  '############################',
  '.............._#############',
  '...............#############',
  '...............#############',
  '...............######_######',
  '#############.######...#####',
  '#############.######...#####',
  '#############.######...#####',
  '...............#####...#####',
  '_..............#####...#####',
  '...............#####...#####',
  '...............######.######',
  '#.###################.######',
  '#.###################.######',
  '#.###################G######',
  '...##.#.#.##.#.#......_.....',
  '...##.....##...#............',
  '......XX.....X.#............',
  '._..........................',
];

/** The top of each of Bruno's pillars. Like all pillars here, they fill three tiles. */
const STONES = [[12, 10], [10, 11], [8, 10], [6, 11], [4, 10], [2, 11]];

/** What changes: the columns of Lorelei's ice, what Agatha's machines show, and the columns of Lance's claws. */
interface Day {
  ice: [number, number];
  numbers: [number, number];
  claws: [number, number];
}

const layout = ({ ice, numbers, claws: [right, left] }: Day): Pick<Place, 'map' | 'buildings' | 'quizzes' | 'items' | 'sights'> => {
  const cold = [{ x: ice[0], y: 3 }, { x: ice[1], y: 4 }].map(p => ({ ...p, sprite: 'icePillar' as const }));
  const stones = STONES.map(([x, y]) => ({ x, y, sprite: 'stonePillar' as const }));
  const claws = [{ x: right, y: 18 }, { x: left, y: 16 }].map(p => ({ ...p, sprite: 'claw' as const }));
  const pillars = [...cold, ...stones, ...claws];
  return {
    map: withTiles(MAP, pillars.flatMap(({ x, y }) => area(x, y, 1, 3)), '#'),
    buildings: [...pillars, ...[6, 7, 13].map(x => ({ x, y: 19, sprite: 'grave' as const }))],
    quizzes: numbers.map((number, i) => {
      const x = 4 + 7 * i;
      return { at: { x, y: 19 }, yes: { x: x + 1, y: 18 }, no: { x: x + 1, y: 20 }, number };
    }),
    items: [{ x: right - 1, y: 20 }, { x: left + 1, y: 18 }],
    sights: [
      ...cold.map(({ x, y }) => ({ x, y, h: 3, name: 'the ice', says: 'So cold that your sleeve sticks to it. LORELEI moves the ice before every visitor.' })),
      ...stones.map(({ x, y }) => ({ x, y, h: 3, name: 'the stone pillar', says: 'BRUNO carried it in himself. All six stand 2 steps apart.' })),
      ...claws.map(({ x, y }) => ({ x, y, h: 3, name: 'the dragon claw', says: 'It is never where it was. LANCE says he does not move them.' })),
      ...[3, 10].map(x => ({ x, y: 17, w: 2, h: 2, name: 'the quiz machine', says: 'Over 50, the upper path. If not, the lower path. BLAINE has his fourth machine back. AGATHA has two of her own.' })),
      { x: 1, y: 0, h: 3, name: 'the entrance', says: 'POKéMON LEAGUE. It closed behind you. There is only one way now.' },
      { x: 20, y: 1, w: 3, h: 4, name: 'the HALL OF FAME', says: 'Behind this door they write down the names of the Champions.' },
    ],
  };
};

export const level10: LevelConfig = {
  name: 'Indigo Plateau',
  concept: 'One job, one function',
  intro: 'The POKéMON LEAGUE! Four rooms, then the Champion. It looks like a lot. Two small functions, walk and run, do most of it.',
  hints: [
    "LORELEI: run('right') stops at the ice, wherever it is. The gap is below: run('down'), run('right'). The next gap is above.",
    "BRUNO: 3 times the same: walk('left', 2), up 3, left 2, down 3. Use walk(), because here you know the numbers. Then run down.",
    'AGATHA: teach ghosts(steps): 3 right, readNumber(), 1 right, then the upper or lower path past the graves. Call it with 3, then 2.',
    'LANCE: run down and right, pickUp(). Up 2, run left, pickUp(). Up 1, run right, and run up all the way to the Champion.',
  ],
  start: { x: 1, y: 3 },
  goal: { x: 21, y: 7 },
  badge: { name: 'Master Ball', sprite: 'master-ball.png', isItem: true },
  victory: "BLUE: You beat ME? With functions?! Fine. Give me the pen. Page 10. And take my MASTER BALL. I never needed it. Obviously.",
  page: {
    idea: 'SMALL JOBS',
    teacher: 'BLUE',
    says: 'Too big? Cut it up. Give each small job a function with a good name. A name in the ( ) makes it fit in more than one place.',
    caption: 'One function, for any way:',
    example: ['function hop(way) {', '  move(way)', '}', "hop('right')", "hop('left')"].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) move(way)
}
function run(way) {
  while (canMove(way)) move(way)
}
// Lorelei
run('right')
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) move(way)
}
function run(way) {
  while (canMove(way)) move(way)
}
function around(there, back, steps) {
  move(there)
  walk('right', steps)
  move(back)
}
function ghosts(steps) {
  walk('right', 3)
  const number = readNumber()
  move('right')
  if (number > 50) {
    around('up', 'down', steps)
  } else {
    around('down', 'up', steps)
  }
}
// Lorelei
run('right')
run('down')
run('right')
run('up')
run('right')
run('down')
// Bruno
for (let i = 0; i < 3; i++) {
  walk('left', 2)
  walk('up', 3)
  walk('left', 2)
  walk('down', 3)
}
run('down')
// Agatha
ghosts(3)
ghosts(2)
// Lance
run('down')
run('right')
pickUp()
walk('up', 2)
run('left')
pickUp()
move('up')
run('right')
// The Champion
run('up')
collectBadge()`,
  starLines: 48,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'pickUp', 'canMove', 'readNumber', 'collectBadge'],
  snippets: ['for', 'function', 'while', 'if'],
  scenery: 'indigo',
  itemName: 'Dragon Scale',
  people: [
    { who: 'lorelei', isMain: true, x: 14, y: 3, facing: 'left', says: [
      'LORELEI: My ice stands somewhere else every time. Do not count your steps. Run until something stops you.',
      'LORELEI: Down, along and up again. The last thing that stops you is me.',
    ] },
    { who: 'bruno', isMain: true, x: 0, y: 11, facing: 'right', says: [
      'BRUNO: My pillars never move! Neither do I! So count: 2 left, 3 up, 2 left, 3 down. Three times! Hoo hah!',
      'BRUNO: If you write the same thing twice, let a loop carry it. Even I do.',
    ] },
    { who: 'agatha', isMain: true, x: 1, y: 20, facing: 'up', says: [
      'AGATHA: Two machines, child, and graves behind each: 3 steps past the first, 2 past the other. One function with a number in its ( ) does both.',
      'AGATHA: OAK was tough and handsome once. Now he walks about with a notebook. Is it any good?',
    ] },
    { who: 'lance', isMain: true, x: 22, y: 17, facing: 'left', says: [
      'LANCE: Each of my claws guards a DRAGON SCALE. Run until the claw stops you, and pick it up. With both, the gate opens.',
      'LANCE: Three rooms, and a small function for every job. That is what I call taming a dragon.',
    ] },
    { who: 'rival', isMain: true, x: 21, y: 6, facing: 'down', says: [
      'BLUE: Took you long enough! I am the Champion. I wrote my way in here in one go. ...All right, in eleven goes.',
      'BLUE: See a job twice? Make it a function. Change the ( ), use it again. That is all there is to it. I never said that.',
    ] },
  ],
  ...layout({ ice: [5, 10], numbers: [64, 23], claws: [25, 18] }),
  vary: random => layout({
    ice: [3 + Math.floor(random() * 4), 8 + Math.floor(random() * 4)],
    numbers: [quizNumber(random), quizNumber(random)],
    claws: [24 + Math.floor(random() * 4), 16 + Math.floor(random() * 4)],
  }),
};
