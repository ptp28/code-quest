import { Position } from '../../types';
import { pick } from '../layout';
import { LevelConfig, Place, Written } from '../types';

const START = { x: 8, y: 13 };
const GOAL = { x: 8, y: 4 };
/** The columns of the doors in each wall, the first wall first. */
const WALLS = [{ y: 11, doors: [4, 6, 10, 12] }, { y: 6, doors: [1, 3, 13, 15] }];

/** The door that is right in each wall, and what the card in each room says about the way there. */
const layout = (random: () => number, card: (side: 'left' | 'right', steps: number) => Written): Pick<Place, 'notes' | 'traps'> => {
  const right = WALLS.map(({ doors }) => pick(random, doors));
  const rooms: Position[] = [START, { x: right[0], y: 7 }, { x: right[1], y: 4 }];
  return {
    notes: rooms.map((room, i) => {
      const to = i < 2 ? right[i] : GOAL.x;
      return { ...room, says: card(to < room.x ? 'left' : 'right', Math.abs(to - room.x)) };
    }),
    traps: {
      at: WALLS.flatMap(({ y, doors }, i) => doors.filter(x => x !== right[i]).map(x => ({ x, y }))),
      says: 'The wrong door! It leads straight back to the entrance. The card has two things on it: a side, and a number of steps.',
    },
  };
};

const oneSide = (side: string, steps: number) => ({ side, steps });

/** Both sides have a number, and the bigger one is right. */
const bothSides = (random: () => number) => (side: string, steps: number) => {
  const less = Math.floor(random() * steps);
  return side === 'left' ? { left: steps, right: less } : { left: less, right: steps };
};

export const level10: LevelConfig = {
  name: 'Petalburg City',
  concept: 'Facts that belong together',
  intro: 'Three rooms. Where you come into each one, read() gives a record with two facts: room.side and room.steps. They lead to the right door.',
  hints: [
    'const room = read() gives one thing with two facts in it. A dot takes them out: room.side, room.steps.',
    "So walk(room.side, room.steps) takes you below the right door. From there: while (canMove('up')) moveUp().",
    'You stop exactly where the next card can be read. So the same lines work in every room: a loop of 3.',
    'read() once in each room, and keep the whole record. In the last room there is no door, only NORMAN.',
  ],
  start: START,
  goal: GOAL,
  badge: { name: 'Balance Badge', sprite: '21.png' },
  victory: 'NORMAN: You kept side and steps together, room after room. That is balance. Page 10 is yours. Now look up: FORTREE CITY is in the trees.',
  page: {
    idea: 'RECORD',
    teacher: 'NORMAN',
    says: 'Facts that belong together go into one record. Each has a name, and a dot takes it out. So nothing gets mixed up.',
    caption: 'One name, two facts. The dot picks one:',
    example: ["const pet = { size: 0.4, food: 'all' }", 'console.log(pet.size)', 'console.log(pet.food)'].join('\n'),
  },
  starter: '// Two facts on one card\nconst room = read()\nconsole.log(room.side)\nconsole.log(room.steps)\n',
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
for (let i = 0; i < 3; i++) {
  const room = read()
  walk(room.side, room.steps)
  while (canMove('up')) {
    moveUp()
  }
}
collectBadge()`,
  starLines: 13,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'canMove', 'read', 'collectBadge'],
  snippets: ['for', 'while', 'function'],
  scenery: 'petalburg',
  map: [
    '#################',
    '#################',
    '.M.M..BBBBB..M.M.',
    '.M.M..BBBBB..M.M.',
    '.................',
    '#.#.#########.#.#',
    '#.#.#########.#.#',
    '.................',
    '.................',
    '.._..........._..',
    '####.#.###.#.####',
    '####.#.###.#.####',
    '............._...',
    '.................',
  ],
  sights: [
    ...[1, 3, 13, 15].map(x => ({ x, y: 2, h: 2, name: 'the statue', says: 'PETALBURG CITY GYM. Leader: NORMAN, a man in the pursuit of power!' })),
    { x: 6, y: 2, w: 5, h: 2, name: "Norman's platform", says: 'Weights, neatly in a row. The biggest one has a coat hanging on it.' },
    { x: 7, y: 10, w: 2, name: 'the card', says: 'A card with two facts. Stand below it, or where you come out of a door, and read() it.' },
    { x: 7, y: 5, w: 2, name: 'the card', says: 'The card of the middle room. read() it from where you came in.' },
    { x: 13, y: 10, w: 2, name: 'the flowers', says: 'Fresh flowers. Even a strict gym may have flowers.' },
  ],
  people: [
    { who: 'norman', isMain: true, x: 8, y: 3, facing: 'down', says: [
      'Welcome to PETALBURG GYM. Do not hurry here. Read every card in full, then walk.',
      'A side without a number is a guess. A number without a side is one too.',
    ] },
    { who: 'wally', isMain: true, x: 13, y: 12, facing: 'left', says: [
      'I... I read only half of the card. It holds two things: room.side and room.steps. You need both.',
      'I came all the way from VERDANTURF on my own! Well, with KIRLIA. She did the talking.',
    ] },
    { who: 'youngster', x: 14, y: 9, facing: 'left', says: [
      'I took the first door I came to, and landed back at the entrance! The right door may be further on.',
      'All the doors look open. canMove() says so too. But only the card knows which one is right.',
    ] },
    { who: 'hoennPicnicker', x: 2, y: 9, facing: 'right', says: [
      'Once through the right door, go up until something stops you. There you can read the next card.',
      'I have been in this room four times today. It is quite a nice room.',
    ] },
  ],
  ...layout(() => 0, oneSide),
  vary: random => layout(random, oneSide),
  practice: {
    concept: 'The bigger side',
    intro: 'NORMAN: New cards! Each now has room.left and room.right. The bigger number wins: go to that side, and that many steps.',
    hints: [
      'Compare the two facts of one record: if (room.left > room.right).',
      "Then walk('left', room.left), else walk('right', room.right). After that it goes up, as before.",
      'They are never the same, so one if and one else are enough.',
    ],
    ...layout(() => 0, bothSides(() => 0.5)),
    vary: random => layout(random, bothSides(random)),
    people: [
      { who: 'wally', isMain: true, x: 13, y: 12, facing: 'left', says: ['Now there is a number for each side! KIRLIA pointed at the bigger one. I think she can read.'] },
    ],
    starter: '// Which side is bigger?\nconst room = read()\nconsole.log(room.left, room.right)\n',
    solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
for (let i = 0; i < 3; i++) {
  const room = read()
  if (room.left > room.right) {
    walk('left', room.left)
  } else {
    walk('right', room.right)
  }
  while (canMove('up')) {
    moveUp()
  }
}
collectBadge()`,
    victory: 'NORMAN: You weighed one side against the other, and only then walked. I have nothing to add. That is rare.',
  },
};
