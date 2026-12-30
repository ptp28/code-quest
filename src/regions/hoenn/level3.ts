import { LevelConfig, Place } from '../types';

/** The six floor plans of the gym. Only these rows differ; `ends` are the dead ends, or the gap where a corridor has none. */
const PLANS = [
  {
    ends: [{ x: 14, y: 13 }, { x: 18, y: 4 }, { x: 3, y: 3 }],
    rows: [
      '###.##______#########',
      '###.##______######.##',
      '###.####_#########.##',
      '###.####.#########.##',
      '###......#########.##',
      '###.##############.##',
      '###.##############.##',
      '###................##',
      '##################.##',
      '##################.##',
      '##############.....##',
    ],
  },
  {
    ends: [{ x: 14, y: 3 }, { x: 3, y: 5 }, { x: 5, y: 7 }],
    rows: [
      '######______##.######',
      '######______##.######',
      '###.####_#####.######',
      '###.####.#####.######',
      '###.#....#####.######',
      '###.#.########.######',
      '###...########.######',
      '###.##########.######',
      '###.##########.######',
      '###............######',
      '##############.######',
    ],
  },
  {
    ends: [{ x: 14, y: 4 }, { x: 12, y: 9 }, { x: 10, y: 7 }],
    rows: [
      '######______#########',
      '######______##.######',
      '########_#####.######',
      '########.#####.######',
      '########...###.######',
      '##########.###.######',
      '##########...#.######',
      '############.#.######',
      '############...######',
      '##############.######',
      '##############.######',
    ],
  },
  {
    ends: [{ x: 14, y: 12 }, { x: 18, y: 4 }, { x: 14, y: 3 }],
    rows: [
      '######______##.######',
      '######______##.###.##',
      '########_#####.###.##',
      '########.#####.###.##',
      '########.......###.##',
      '##############.###.##',
      '##############.....##',
      '##################.##',
      '##################.##',
      '##############.....##',
      '##############.######',
    ],
  },
  {
    ends: [{ x: 14, y: 5 }, { x: 9, y: 10 }, { x: 3, y: 3 }],
    rows: [
      '###.##______#########',
      '###.##______#########',
      '###.####_#####.######',
      '###.####.#####.######',
      '###......#####.######',
      '###.##########.######',
      '###.##########.######',
      '###.......####.######',
      '#########.####.######',
      '#########.####.######',
      '#########......######',
    ],
  },
  {
    ends: [{ x: 14, y: 13 }, { x: 4, y: 5 }, { x: 16, y: 4 }],
    rows: [
      '######______#########',
      '######______####.####',
      '####.###_#######.####',
      '####.###.#######.####',
      '####.###.........####',
      '####.###########.####',
      '####.###########.####',
      '####.............####',
      '####.################',
      '####.################',
      '####...........######',
    ],
  },
];
const ABOVE = ['#####################', '#####################', '######______#########'];
const BELOW = [
  '##############.######',
  '##############.######',
  '#######.._._....._.##',
  '#######......M.M...##',
  '##############.######',
];

const floor = (n: number): Pick<Place, 'map' | 'scenery'> => ({ map: [...ABOVE, ...PLANS[n].rows, ...BELOW], scenery: `dewford${n + 1}` });
const anyPlan = (random: () => number) => Math.floor(random() * PLANS.length);

export const level3: LevelConfig = {
  name: 'Dewford Town',
  concept: 'Ask two things at once',
  intro: "BRAWLY's gym is dark, and its walls move on every run. In each of 3 corridors: go up to the first gap on a side, follow it to its end, then take one step up.",
  hints: [
    "! turns an answer round. !canMove('left') is true when the left is closed.",
    '&& means and. As long as the left is closed && the right is closed, keep moving up. That is a while loop.',
    "At a gap, find out which side it is on: let way = 'right', and if canMove('left'), then way = 'left'. Now while canMove(way), move(way).",
    'At the end of a passage, one step up brings you into the next corridor. There are 3 corridors, all the same. A for loop?',
  ],
  start: { x: 14, y: 15 },
  goal: { x: 8, y: 6 },
  badge: { name: 'Knuckle Badge', sprite: '18.png' },
  victory: 'BRAWLY: You felt your way like a surfer! I signed page 3 in the dark. Is it upside down? SLATEPORT CITY is next, across the bay.',
  page: {
    idea: 'AND, NOT',
    teacher: 'BRAWLY',
    says: '&& is only true when both sides are. ! turns yes into no, and no into yes. With the two you can ask for exactly what you need.',
    caption: '! means not, and && means and. This goes right until there is a gap above or below:',
    example: ["while (!canMove('up') &&", "  !canMove('down')) {", '  moveRight()', '}'].join('\n'),
  },
  starter: '// One step into the dark\nmoveUp()\n',
  solution: `for (let i = 0; i < 3; i++) {
  while (!canMove('left') && !canMove('right')) {
    moveUp()
  }
  let way = 'right'
  if (canMove('left')) {
    way = 'left'
  }
  while (canMove(way)) {
    move(way)
  }
  moveUp()
}
collectBadge()`,
  starLines: 16,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'canMove', 'collectBadge'],
  snippets: ['for', 'while', 'if'],
  ...floor(0),
  otherSceneries: PLANS.map((_, n) => floor(n).scenery),
  dark: { reach: 2.9, lit: [{ x: 6, y: 14, w: 14, h: 5 }, { x: 6, y: 0, w: 6, h: 5 }, { x: 8, y: 5, w: 1, h: 2 }] },
  sights: [
    { x: 13, y: 17, name: 'the statue', says: 'DEWFORD GYM. Leader: BRAWLY, a big wave in fighting!' },
    { x: 15, y: 17, name: 'the statue', says: 'Somebody has written on it: "The light switch is up there. With BRAWLY. Of course."' },
    { x: 6, y: 1, w: 6, h: 3, name: "Brawly's hall", says: 'Weights, a mat, and one surfboard. It is very tidy, as far as one can see.' },
  ],
  people: [
    { who: 'brawly', isMain: true, x: 8, y: 5, facing: 'down', says: [
      'Whoa, you want my badge? I trained in the dark, among the waves. Find me without your eyes!',
      'A wave never asks which way. But you can: is the left closed? AND is the right closed? Then keep going!',
    ] },
    { who: 'steven', x: 9, y: 16, facing: 'right', says: [
      'STEVEN: In a dark cave I feel the walls on both sides. The first gap is my way on.',
      'STEVEN: I collect rare stones. In here I have only collected bruises.',
    ] },
    { who: 'fisherman', isMain: true, x: 17, y: 16, facing: 'left', says: [
      'Found a gap? Follow it until you bump your nose. Then go one step up, and the next corridor begins.',
      'I only came in to ask about bait. That was on Tuesday.',
    ] },
    { who: 'youngster', x: 11, y: 16, facing: 'down', says: [
      "I ran up until I couldn't go on, and there was nothing there. I must have passed the gap!",
      'It was on the left yesterday. Today it was on the right. This gym is cheating!',
    ] },
  ],
  vary: random => floor(anyPlan(random)),
  practice: {
    concept: 'Lost at the dead ends',
    intro: 'BRAWLY: There is a SUPER POTION at the very top of each corridor. Pick up all three, and find the gaps on your way back!',
    hints: [
      "First all the way up: while (canMove('up')) moveUp(). There is the potion.",
      'Now the same question as in the town, but going down: as long as both sides are closed, moveDown().',
      'Do that for 3 corridors. After the last passage, one step up leads to BRAWLY.',
    ],
    ...floor(0),
    items: PLANS[0].ends,
    itemName: 'Super Potion',
    vary: random => {
      const n = anyPlan(random);
      return { ...floor(n), items: PLANS[n].ends };
    },
    commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'canMove', 'pickUp', 'collectBadge'],
    people: [
      { who: 'youngster', x: 11, y: 16, facing: 'down', says: ['I ran up until I could not go on, and I dropped my SUPER POTION there. Nobody goes there twice!'] },
    ],
    starter: "while (canMove('up')) {\n  moveUp()\n}\n",
    solution: `for (let i = 0; i < 3; i++) {
  while (canMove('up')) {
    moveUp()
  }
  pickUp()
  while (!canMove('left') && !canMove('right')) {
    moveDown()
  }
  let way = 'right'
  if (canMove('left')) {
    way = 'left'
  }
  while (canMove(way)) {
    move(way)
  }
}
moveUp()
collectBadge()`,
    victory: 'BRAWLY: Up, down, and never lost. Dude, you do not need the light! Good. I forgot which switch it is.',
  },
};
