import { Building, LevelConfig } from '../types';

const LEFT = 2; // the streets start here
const WIDE = 17; // from there to the last house
const STREETS = [7, 12, 17];
const BADGE = { x: 10, y: 23 };
/** Street lengths that whole houses fit: widths of the houses along the street. */
const HOUSES: Record<number, number[]> = { 4: [4], 5: [5], 8: [4, 4], 9: [4, 5], 12: [4, 4, 4], 13: [4, 5, 4] };
const LENGTHS = Object.keys(HOUSES).map(Number);

/** Low houses stand back from the street. Tall ones stand one tile forward, and so close it off. */
const terrace = (y: number, length: number): Building[] => {
  let x = LEFT;
  const place = (width: number, sprite: Building['sprite'], top: number) => {
    x += width;
    return { sprite, x: x - width, y: top };
  };
  return [
    ...HOUSES[length].map(w => place(w, w === 5 ? 'lilacHouse' : 'greenLow', y - 4)),
    ...HOUSES[WIDE - length].map((w, i) => place(w, w === 5 ? 'greenWide' : i ? 'greenHouse' : 'greenHouseDoor', y - 4)),
  ];
};

/** Three streets, each ending at a pad. The last pad leads to the badge. */
const layout = (lengths: number[]): Pick<LevelConfig, 'map' | 'buildings' | 'portals'> => {
  const end = (n: number) => ({ x: LEFT + lengths[n] - 1, y: STREETS[n] });
  return {
    map: MAP.map((row, y) => {
      const open = STREETS.includes(y) ? lengths[STREETS.indexOf(y)] : 0;
      return y < 3 || y > 17 ? row : row.slice(0, LEFT) + '.'.repeat(open) + 'B'.repeat(WIDE - open) + row.slice(LEFT + WIDE);
    }),
    buildings: STREETS.flatMap((y, n) => terrace(y, lengths[n])),
    portals: [[end(0), { x: LEFT, y: STREETS[1] }], [end(1), { x: LEFT, y: STREETS[2] }], [end(2), BADGE]],
  };
};

/** The city without its three terraces, which layout() adds. Sabrina stands where the last street ends, so the rest is only to look at. */
const MAP = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TF___________________BBBBBBBBB_FT',
  'TFBBBBBBBBBBBBBBBBB____________FT',
  'TFBBBBBBBBBBBBBBBBB_____OOO____FT',
  'TFBBBBBBBBBBBBBBBBB_____OOO____FT',
  'TFBBBBBBBBBBBBBBBBB_____OOO____FT',
  'TFBBBBBBBBBBBBBBBBB____________FT',
  'TF.........____________________FT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];

/** Three streets of different lengths, in any order. */
const newLayout = (random: () => number) => {
  const left = [...LENGTHS];
  return layout(STREETS.map(() => left.splice(Math.floor(random() * left.length), 1)[0]));
};

export const level7: LevelConfig = {
  name: 'Saffron City',
  concept: 'Repeat while something is true',
  intro: "SAFFRON's streets change length on every run, so counting won't work. Walk each one to its end, then take the pad with portal().",
  hints: [
    "while (canMove('right')) { moveRight() } walks until something is in the way.",
    'Every street ends at a teleport pad. portal() takes you to the next one.',
    'There are 3 streets, and all of them work the same way. That sounds like a job for a for loop.',
  ],
  start: { x: LEFT, y: STREETS[0] },
  goal: BADGE,
  badge: { name: 'Marsh Badge', sprite: '6.png' },
  victory: 'SABRINA: I foresaw this. Page 7 is yours. But TEAM ROCKET stole one of my pads! They want one page to stay blank. See BLAINE on CINNABAR.',
  page: {
    idea: 'WHILE LOOP',
    teacher: 'SABRINA',
    says: 'Asks a question before every round. As long as the answer is yes, it goes on. For when nobody knows how many.',
    caption: 'Up, until something is in the way:',
    example: ["while (canMove('up')) {", '  moveUp()', '}'].join('\n'),
  },
  starter: "// Walks as long as the way is clear\nwhile (canMove('right')) {\n  moveRight()\n}\n",
  solution: `for (let i = 0; i < 3; i++) {
  while (canMove('right')) {
    moveRight()
  }
  portal()
}
collectBadge()`,
  starLines: 7,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'canMove', 'portal', 'collectBadge'],
  snippets: ['for', 'while'],
  scenery: 'saffron',
  portalStyle: 'pad',
  sights: [
    { x: 21, y: 3, w: 9, h: 15, name: 'Silph Co.', says: 'SILPH CO., makers of the teleport pad. A note on the door: ONE PAD MISSING. PLEASE BRING IT BACK.' },
    { x: 2, y: 18, w: 5, h: 5, name: 'the house', says: 'Rulers are sold out all over town. Nobody can measure these streets.' },
    { x: 7, y: 18, w: 7, h: 5, name: 'the gym', says: 'SAFFRON CITY GYM. Leader: SABRINA, the Master of Psychic Pokémon!' },
    { x: 14, y: 18, w: 5, h: 5, name: 'the Pokémon Center', says: 'Welcome to the Pokémon Center! We had a street outside this morning. It was longer then.' },
    { x: 24, y: 19, w: 3, h: 3, name: 'the fountain', says: 'You toss in a coin, and wish for a shorter street.' },
    { x: 21, y: 21, name: 'the Clefairy', says: 'CLEFAIRY: Pippi! It looks both ways before it hops.' },
    { x: 28, y: 21, name: 'the Pidgeot', says: 'PIDGEOT: Bibii! It never counts its wing beats. It just flaps while it is in the air.' },
  ],
  people: [
    { who: 'sabrina', isMain: true, x: 11, y: 23, facing: 'left', says: ['I am SABRINA. I had a vision of your arrival, one step at a time.', 'You cannot know how long the street is. You can only ask if the way is clear.'] },
    { who: 'girl', x: 22, y: 21, facing: 'down', says: ['The houses here move about at night. Do not count. Look, then step!', "'right' wears quotes because it is only a word. A name, like tune, goes without. The NAME RATER told me."] },
    { who: 'blackBelt', isMain: true, x: 20, y: 13, facing: 'left', says: [
      "while (canMove('right')) { moveRight() } Ask, step. Ask, step. That is my training!",
      'Use for when you know how many times. Use while when you do not.',
      'Our dojo used to be next door to the gym. We challenged SABRINA once. She already knew.',
    ] },
    { who: 'officer', x: 23, y: 18, facing: 'down', says: [
      'Men with a red R carried off one of our teleport pads last night. I was guarding the other door.',
      "move('right') is the same step as moveRight(). But now the direction is a word, just like in canMove('right').",
      'If the way is clear, move along. If it is not, take the pad. I say it all day long.',
    ] },
  ],
  ...layout([9, 12, 5]),
  vary: newLayout,
  practice: {
    concept: 'Lost in the last street',
    intro: 'GIRL: The houses moved, and now you are lost! Every pad works both ways. Find the badge, where the first street begins.',
    hints: [
      "You don't know how far along the street you are. But you can ask: canMove('left').",
      'At the left end of the last street is the pad you once came out of. portal() there takes you one street back.',
      'There are 3 streets to walk, but only 2 pads between them. What comes after the last walk?',
    ],
    start: { x: LEFT + 2, y: STREETS[2] },
    goal: { x: LEFT, y: STREETS[0] },
    vary: random => {
      const town = newLayout(random);
      const length = town.map[STREETS[2]].split('.').length - 1;
      return { ...town, start: { x: LEFT + 1 + Math.floor(random() * (length - 2)), y: STREETS[2] } };
    },
    starter: '// The streets change, and so does the start\n',
    solution: `for (let i = 0; i < 2; i++) {
  while (canMove('left')) {
    moveLeft()
  }
  portal()
}
while (canMove('left')) {
  moveLeft()
}
collectBadge()`,
    victory: 'GIRL: You made it! Three walks, two pads, and not one step counted. They will have moved again by the time you turn around.',
  },
};
