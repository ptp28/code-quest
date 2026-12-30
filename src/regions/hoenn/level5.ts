import { pick, shuffled } from '../layout';
import { LevelConfig, Place } from '../types';

const ROW = 11;
/** The balls lie two steps apart. */
const BALLS = [4, 6, 8, 10, 12, 14];

/** Puts a ball everywhere, and those that are not real among the duds. */
const balls = (isReal: (i: number) => boolean): Pick<Place, 'items' | 'duds'> => {
  const at = (wanted: boolean) => BALLS.filter((_, i) => isReal(i) === wanted).map(x => ({ x, y: ROW }));
  return { items: at(true), duds: { at: at(false), sprite: 'voltorb', says: 'BOOM! That was no ball. It was a VOLTORB!' } };
};

/**
 * A number for every ball. Among the real ones are an even and an odd one that is not in the table of 9. Among the duds are
 * an even one, an odd one, and one that ends in 3, 6 or 9. So no other rule than the table of 3 ever wins.
 */
const newNumbers = (random: () => number): number[] => {
  const numbers: number[] = [];
  const is3 = random() < 0.5;
  const rules: ((n: number) => boolean)[] = [
    n => n % 6 === 0,
    n => n % 6 === 3 && n % 9 !== 0,
    n => n % 3 !== 0 && n % 2 === 0,
    n => n % 3 !== 0 && n % 2 === 1 && ![3, 9].includes(n % 10),
    n => n % 3 !== 0 && [3, 6, 9].includes(n % 10),
    n => (n % 3 === 0) === is3,
  ];
  const all = Array.from({ length: 56 }, (_, i) => i + 4);
  rules.forEach(rule => numbers.push(pick(random, all.filter(n => rule(n) && !numbers.includes(n)))));
  return shuffled(random, numbers);
};

const layout = (numbers: number[]): Pick<Place, 'items' | 'duds' | 'notes'> => ({
  ...balls(i => numbers[i] % 3 === 0),
  notes: numbers.map((says, i) => ({ x: BALLS[i], y: ROW, says })),
});

/** Every 2nd or every 3rd ball is real, and the note at the start says which. */
const everyFew = (few: number): Pick<Place, 'items' | 'duds' | 'notes'> => ({
  ...balls(i => (i + 1) % few === 0),
  notes: [{ x: 2, y: ROW, says: few }],
});

export const level5: LevelConfig = {
  name: 'Mauville City',
  concept: 'What is left over',
  intro: 'WATTSON marked his real balls: 3 fits into their number, as in 3, 6 and 9. All others are VOLTORB! read() each one, and pick up the real ones.',
  hints: [
    '% gives what is left over. 9 % 3 is 0, because nothing is left. 10 % 3 is 1. === asks if two things are the same: read() % 3 === 0.',
    'The balls lie 2 steps apart, and there are 6 of them: a for loop with two steps and one question.',
    'if (read() % 3 === 0) { pickUp() } leaves all the others alone. No else needed.',
    'The beam goes out with the last real ball. Then it is 6 steps up and 4 to the left.',
  ],
  start: { x: 2, y: ROW },
  goal: { x: 10, y: 5 },
  badge: { name: 'Dynamo Badge', sprite: '19.png' },
  victory: 'WATTSON: Wahahaha! You left every dud alone! I signed page 5. It may tingle. The next note blew west, to VERDANTURF TOWN!',
  page: {
    idea: 'REMAINDER',
    teacher: 'WATTSON',
    says: '% shares a number out, and tells you what is left over. Is nothing left? Then it fits exactly. Good for every 2nd, every 3rd, every 10th thing.',
    caption: '17 shared by 5 leaves 2. And 15 leaves nothing:',
    example: ['console.log(17 % 5)', 'if (15 % 5 === 0) {', "  console.log('It fits!')", '}'].join('\n'),
  },
  starter: '// Two steps to the first ball\nmoveRight()\nmoveRight()\nconsole.log(read())\n',
  solution: `for (let i = 0; i < 6; i++) {
  moveRight()
  moveRight()
  if (read() % 3 === 0) {
    pickUp()
  }
}
for (let i = 0; i < 6; i++) {
  moveUp()
}
for (let i = 0; i < 4; i++) {
  moveLeft()
}
collectBadge()`,
  starLines: 14,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'pickUp', 'collectBadge'],
  snippets: ['for', 'if'],
  scenery: 'mauville',
  map: [
    '####################',
    '####################',
    '####################',
    '#RR.MMMMM.._.MMMMRR#',
    '#RR...MMM......MM..#',
    '#.....MMM_.........#',
    '#..................#',
    '##############..####',
    '##############..####',
    '##############..####',
    '#........_...M..MMM#',
    '#................MM#',
    '#......_...........#',
    '####################',
  ],
  itemName: 'real ball',
  barriers: [{
    at: [{ x: 14, y: 10 }, { x: 15, y: 10 }],
    sprite: 'spark',
    says: 'Bzzt! The beam is still on. It only goes out when you have every real ball.',
    opens: 'And the beam goes out!',
  }],
  sights: [
    { x: 6, y: 3, w: 3, h: 3, name: 'the generator', says: 'It hums. It would like to hum louder, but somebody left balls all over the floor.' },
    { x: 4, y: 3, w: 2, name: 'the control panel', says: '6 BALLS IN THE HALL. SOME OF THEM ARE NOT BALLS. HAVE A NICE DAY.' },
    { x: 13, y: 3, w: 2, name: 'the control panel', says: 'A big red button. The label says: WATTSON, NO.' },
    { x: 15, y: 3, w: 2, h: 2, name: 'the barrels', says: 'NEW MAUVILLE POWER. Contains: spare lightning. Keep dry.' },
    { x: 17, y: 10, w: 2, h: 2, name: 'the barrels', says: 'These are empty. One of them giggles when you knock. VOLTORB?' },
    { x: 13, y: 10, name: 'the coil', says: 'A coil. It makes one half of the beam.' },
    { x: 16, y: 10, name: 'the coil', says: 'A coil. It makes the other half of the beam.' },
    { x: 11, y: 3, name: 'the Pikachu', says: 'PIKACHU: Pika! Its cheeks crackle. It is charging the generator, and it is very proud of it.' },
  ],
  people: [
    { who: 'wattson', isMain: true, x: 9, y: 5, facing: 'right', says: [
      'Wahahaha! Bring in every real ball and that beam goes out! But touch a single dud, and... BOOM!',
      'I put the lights out by laughing once. Wahaha! Nobody else laughed.',
    ] },
    { who: 'engineer', isMain: true, x: 9, y: 10, facing: 'down', says: [
      "Divide a real ball's number by 3 and nothing is left over. That's what % is for: it gives what is left.",
      'My brother works for DEVON. He has rocks in the alleys. I have VOLTORB. We do not talk about work.',
    ] },
    { who: 'youngster', x: 7, y: 12, facing: 'up', says: [
      'Free balls! I picked them all up... BOOM! Some of them are VOLTORB. Read the number first.',
      '9 % 3 is 0. 10 % 3 is 1. 11 % 3 is 2. And 12 % 3 is 0 again! It goes round and round.',
    ] },
  ],
  ...layout([12, 14, 15, 25, 26, 21]),
  vary: random => layout(newNumbers(random)),
  practice: {
    concept: 'Every few balls',
    intro: 'WATTSON: No numbers on the balls today! read() the mat at the door. If it says 3, only every 3rd ball is real. Wahahaha!',
    hints: [
      'Read the mat once, before you start walking: const few = read().',
      'Count the balls with the loop: for (let i = 1; i <= 6; i++). Ball number i is real when i % few === 0.',
      'After the last ball it is the old way: 6 up, 4 to the left.',
    ],
    ...everyFew(3),
    vary: random => everyFew(pick(random, [2, 3])),
    people: [
      { who: 'engineer', isMain: true, x: 9, y: 10, facing: 'down', says: ['Ball 3 and ball 6, or ball 2, 4 and 6. Count them, and ask what is left over: i % few.'] },
      { who: 'youngster', x: 7, y: 12, facing: 'up', says: ['I took the first one. BOOM! Start counting at 1, not at 0.'] },
    ],
    starter: '// What does the mat say today?\nconst few = read()\nconsole.log(few)\n',
    solution: `const few = read()
for (let i = 1; i <= 6; i++) {
  moveRight()
  moveRight()
  if (i % few === 0) {
    pickUp()
  }
}
for (let i = 0; i < 6; i++) {
  moveUp()
}
for (let i = 0; i < 4; i++) {
  moveLeft()
}
collectBadge()`,
    victory: 'WATTSON: Wahahaha! You counted, and never went BOOM. I shall have to think of something meaner!',
  },
};
