import { shuffled, withTiles } from '../layout';
import { LevelConfig, Person, Place } from '../types';

const [STREET, GARDEN] = [12, 10];
/** The columns of the doors, from the east, where one comes in. */
const DOORS = [18, 13, 8, 3];
const NAMES = ['WANDA', 'WALTER', 'WALLY', 'WADE'];

const MAP = [
  'RRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRRRRRTT',
  'TT___________________TT',
  'TT___________________TT',
  'TTBBBB_BBBB_BBBB_BBBBTT',
  'TTBBBB_BBBB_BBBB_BBBBTT',
  'TTBBBB_BBBB_BBBB_BBBBTT',
  'TTBBBB_BBBB_BBBB_BBBBTT',
  'TT_..___..___..___.._TT',
  'TTF.FFFF.FFFF.FFFF.FFTT',
  'TT.....................',
  'TT..._........_........',
  'TTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTT',
];

const TOWNSFOLK: Person[] = [
  { who: 'gentleman', isMain: true, x: 14, y: 13, facing: 'right', says: [
    "I'm WALLY's uncle. When you've found his name, stop looking. Otherwise you'll walk straight past him.",
    'break ends a loop at once, however many rounds are left. I use it for my tea.',
  ] },
  { who: 'schoolGirl', x: 5, y: 13, facing: 'right', says: [
    "All our houses look the same. That's why everybody has a name sign out front.",
    "Is it his? read() === 'WALLY' asks exactly that. Capital letters, please, we are proud of them.",
  ] },
  { who: 'hoennHiker', x: 13, y: 3, facing: 'down', says: [
    'This is RUSTURF TUNNEL. We dig by hand, so the Pokémon inside can sleep. Shhh!',
    'We are nearly through. We have been nearly through for a year.',
  ] },
];

/** The names on the signs, from the east. Wally waits in his garden, with his Kirlia. */
const layout = (names: string[]): Pick<Place, 'map' | 'goal' | 'people' | 'notes'> => {
  const x = DOORS[names.indexOf('WALLY')];
  return {
    map: withTiles(MAP, [{ x: x + 1, y: GARDEN }], '_'),
    goal: { x, y: GARDEN },
    notes: DOORS.map((door, i) => ({ x: door, y: STREET, says: names[i] })),
    people: [
      { who: 'wally', isMain: true, x: x + 1, y: GARDEN, facing: 'left', says: [
        "Hi, I'm WALLY! The air here is good for me. Our houses look so alike that even I mix them up.",
        "One day I'll travel through HOENN too. Will you tell me what it is like?",
      ] },
      { who: 'kirlia', x: x + 2, y: GARDEN, facing: 'left', says: ["KIRLIA: Kir! It holds on to WALLY's sleeve."] },
      ...TOWNSFOLK,
    ],
  };
};

export const level6: LevelConfig = {
  name: 'Verdanturf Town',
  concept: 'Look until you find it',
  intro: 'Which house is WALLY\'s? Each has a sign on the street, and he moves to another house on every run. Go from sign to sign, and stop when it says WALLY.',
  hints: [
    "Four signs, 5 steps apart: a for loop with walk('left', 5) in it. You begin at the first sign.",
    "In the loop, ask first and walk later: if (read() === 'WALLY') { break }",
    'break ends the loop at once. The program goes on below its }, and you stand at the right sign.',
    "After the loop it is 2 steps up, to WALLY's door.",
  ],
  start: { x: DOORS[0], y: STREET },
  traps: { at: [{ x: 2, y: STREET }], says: "You walked past all four signs! WALLY's name was on one of them, just like that: 'WALLY', in capitals." },
  badge: { name: 'Soothe Bell', sprite: 'soothe-bell.png', isItem: true },
  victory: "WALLY: You found me! This bell always calms me down. Take it, and page 6. One day I'll travel too! Look, smoke over MT. CHIMNEY!",
  page: {
    idea: 'FIND AND STOP',
    teacher: 'WALLY',
    says: 'When you look for something, stop once you have it. break ends a loop at once, however many rounds are left.',
    caption: 'This stops at 4, long before 100:',
    example: ['for (let i = 1; i < 100; i++) {', '  console.log(i)', '  if (i === 4) { break }', '}'].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
console.log(read())
walk('left', 5)
console.log(read())
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
for (let i = 0; i < 4; i++) {
  if (read() === 'WALLY') {
    break
  }
  walk('left', 5)
}
walk('up', 2)
collectBadge()`,
  starLines: 13,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'if'],
  scenery: 'verdanturf',
  sights: [
    { x: 17, y: 6, w: 4, h: 4, name: 'the first house', says: 'A house with a garden. It looks exactly like the one next to it.' },
    { x: 12, y: 6, w: 4, h: 4, name: 'the second house', says: 'It looks exactly like the ones on both sides.' },
    { x: 7, y: 6, w: 4, h: 4, name: 'the third house', says: 'Somebody has tied a ribbon to the door, to find it again. All four have one now.' },
    { x: 2, y: 6, w: 4, h: 4, name: 'the last house', says: 'The last house. Same roof, same door, best view of the woods.' },
  ],
  ...layout(NAMES),
  vary: random => layout(shuffled(random, NAMES)),
};
