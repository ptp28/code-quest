import { area, pick, ways, withTiles } from '../layout';
import { LevelConfig, Place } from '../types';

const START = { x: 23, y: 8 };
const GYM = { x: 4, y: 15 };
/** The left column of each street. */
const STREETS = [8, 14, 21];

const MAP = [
  'RRRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRRRRRRRR',
  'RWWWWWWBBBB__BBBBRRRRRRR',
  'RWWWWWWBBBB__BBBB_____TT',
  'RWWWWWWBBBBT_BBBB_____TT',
  'RWWWWWWBBBBTTBBBB_____TT',
  'RWWWWWWBBBB__T..______TT',
  'R______T..TTFT..FFFFF_TT',
  'R_______................',
  'R_______................',
  'RBBBBBBT..FFFF..FFFFF..T',
  'RBBBBBB_..BBBB..BBBBB..T',
  'RBBBBBBT..BBBB..BBBBB..T',
  'RBBBBBB_..BBBB..BBBBB..T',
  'RBBBBBBT..BBBB..BBBBB..T',
  'R.._...................T',
  'R......................T',
  'LLLLLLLLLLLLLLLLLLLLLLLL',
];

/** The street that is open, and a way through it. */
const DAYS: [number, string][] = [
  [14, 'L8 D7 L11'], [21, 'L1 D8 L18 U1'], [8, 'L5 D1 L10 D6 L4'],
  [14, 'D1 L9 D6 L6 D1 L4 U1'], [21, 'L2 D7 L10 D1 L7 U1'], [8, 'L15 D8 L4 U1'],
];

const layout = ([open, way]: [number, string]): Pick<Place, 'map' | 'buildings' | 'notes'> => {
  const fences = STREETS.filter(x => x !== open).flatMap(x => area(x, 10, 2, 1));
  return {
    map: withTiles(MAP, fences, 'F'),
    buildings: fences.map(p => ({ ...p, sprite: 'greyFence' })),
    notes: [{ ...START, says: ways(way).reverse() }],
  };
};

/** The same list, but one reads it at the gym. */
const wayHome = (day: [number, string]): Pick<Place, 'map' | 'buildings' | 'notes'> => {
  const { notes, ...town } = layout(day);
  return { ...town, notes: [{ ...GYM, says: notes![0].says }] };
};

export const level8: LevelConfig = {
  name: 'Lavaridge Town',
  concept: 'A list from its end',
  intro: 'This list is the way to the gym, but the hiker wrote the LAST step first. So go through it from its end.',
  hints: [
    'Everything in a list has a number, and counting begins at 0: trail[0] is the first, trail[1] the second.',
    'trail.length says how many there are. So the last one is trail[trail.length - 1].',
    'A loop can count down: for (let i = trail.length - 1; i >= 0; i--). i-- makes i one smaller.',
    'In the loop, move(trail[i]) takes one step. Nothing else is needed, but do not lose the - 1.',
  ],
  start: START,
  goal: GYM,
  badge: { name: 'Heat Badge', sprite: '20.png' },
  victory: 'FLANNERY: You never lost your cool! Page 8 is signed. Sorry about the burnt corner. In FALLARBOR TOWN, something fell from the sky!',
  page: {
    idea: 'PLACE IN A LIST',
    teacher: 'FLANNERY',
    says: 'Each thing in a list has a number: list[0] is the first. list.length says how many there are, so the last is one less than that!',
    caption: 'The last of three. And a loop that counts down, 3, 2, 1:',
    example: ["const team = ['NUMEL', 'MAGBY', 'VULPIX']", 'console.log(team[team.length - 1])', 'for (let i = 3; i > 0; i--) {', '  console.log(i)', '}'].join('\n'),
  },
  starter: '// This is the last step, not the first\nconst trail = read()\nconsole.log(trail[0])\nconsole.log(trail.length)\n',
  solution: `const trail = read()
for (let i = trail.length - 1; i >= 0; i--) {
  move(trail[i])
}
collectBadge()`,
  starLines: 5,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'console.log'],
  scenery: 'lavaridge',
  sights: [
    { x: 1, y: 2, w: 6, h: 5, name: 'the hot spring', says: 'Aah. An old man says: I walked in forwards. To get out, I take the same steps, from the last to the first.' },
    { x: 1, y: 7, w: 6, h: 3, name: 'the sand bath', says: 'Someone is buried up to the neck. "It is so warm in here that I forgot to mind."' },
    { x: 1, y: 10, w: 6, h: 5, name: 'the gym', says: 'LAVARIDGE TOWN GYM. Leader: FLANNERY, one with a fiery passion that burns!' },
    { x: 7, y: 2, w: 4, h: 5, name: 'the Pokémon Center', says: 'The back door leads to the spring. Half of the guests are only here for that.' },
    { x: 13, y: 2, w: 4, h: 4, name: 'the Poké Mart', says: 'Sold out: ICE HEALS. Still here: many, many towels.' },
    { x: 12, y: 7, name: 'the town sign', says: 'LAVARIDGE TOWN. An excellent place for relaxing. Two streets a day are closed to rake the sand.' },
    { x: 10, y: 11, w: 4, h: 4, name: 'the house', says: 'Steam comes out of the window. Somebody is ironing a cape.' },
    { x: 16, y: 11, w: 5, h: 4, name: 'the herb shop', says: 'HERB SHOP. Good for you, and it tastes like it.' },
  ],
  people: [
    { who: 'flannery', isMain: true, x: 3, y: 15, facing: 'right', says: [
      'Welcome to LAVARIDGE! The spring is hot, and so am I. Can you find my gym without getting steamed up?',
      "I've only just become a GYM LEADER. I practise looking strict in front of the mirror. It fogs up.",
    ] },
    { who: 'hoennHiker', isMain: true, x: 21, y: 7, facing: 'down', says: [
      'I wrote down the way to the gym, but I began with the last step. The first one is at the very bottom.',
      'A list of 26 has the numbers 0 to 25. There is no number 26! I fell over that once.',
    ] },
  ],
  ...layout(DAYS[0]),
  vary: random => layout(pick(random, DAYS)),
  practice: {
    concept: 'The way home',
    intro: 'FLANNERY: Now go home! This is the list you came by, last step first. But every step has to go the other way round.',
    hints: [
      'The list already begins at the gym, so this time for...of goes through it in the right order.',
      "But if it says 'left', you must go right. Write a function back(way) with an if for each direction.",
      "Three of them turn up: 'left', 'down' and 'up'.",
    ],
    start: GYM,
    goal: START,
    ...wayHome(DAYS[0]),
    vary: random => wayHome(pick(random, DAYS)),
    people: [
      { who: 'hoennHiker', isMain: true, x: 21, y: 7, facing: 'down', says: ['If I came down the street, I go home up the street. That is all there is to it. And yet I got lost.'] },
    ],
    starter: '// The first step home: which way?\nconst trail = read()\nconsole.log(trail[0])\n',
    solution: `function back(way) {
  if (way === 'left') { moveRight() }
  if (way === 'down') { moveUp() }
  if (way === 'up') { moveDown() }
}
for (const way of read()) {
  back(way)
}
collectBadge()`,
    victory: 'FLANNERY: There and back with a single list! That is what I call energy saving. Not my strong point.',
  },
};
