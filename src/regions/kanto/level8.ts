import { LevelConfig, Quiz } from '../types';

/** Three machines in a row, each with an upper (over 50) and a lower (50 or less) path. */
const quizzes = (numbers: number[]): Quiz[] =>
  numbers.map((number, i) => ({
    at: { x: 2 + i * 5, y: 7 },
    yes: { x: 4 + i * 5, y: 5 },
    no: { x: 4 + i * 5, y: 9 },
    number,
  }));

/** Any number from 1 to 100, but often right at the edge, to catch a >= in place of a >. */
export const quizNumber = (random: () => number): number =>
  random() < 0.4 ? 50 + Math.floor(random() * 2) : 1 + Math.floor(random() * 100);

const NOWHERE = { x: -1, y: -1 };

/** The practice round: machines read from the path above them, with a ball on that very tile if the number is over 50. */
const prizes = (numbers: number[]): Pick<LevelConfig, 'quizzes' | 'items'> => {
  const machines = numbers.map((number, i) => ({ at: { x: 3 + i * 5, y: 5 }, yes: NOWHERE, no: NOWHERE, number }));
  return { quizzes: machines, items: machines.filter(m => m.number > 50).map(m => m.at) };
};

export const level8: LevelConfig = {
  name: 'Cinnabar Island',
  concept: 'Choose with if and else',
  intro: 'BLAINE has set up a quiz. Is the number over 50? Take the upper path, with the smile. If not, take the lower path, with the cross. Neither is wrong!',
  hints: [
    'if (readNumber() > 50) { ... } else { ... } runs only one of the two parts.',
    'Upper path: up 2, right 5, down 2. Lower path: down 2, right 5, up 2.',
    'All 3 machines work the same way, so put your if and else inside a loop.',
  ],
  start: { x: 2, y: 7 },
  goal: { x: 17, y: 7 },
  badge: { name: 'Volcano Badge', sprite: '7.png' },
  victory: 'BLAINE: Hah! You asked first, then you chose! Page 8! They took one of my machines, too. Their trail leads to VIRIDIAN. So does page 9!',
  page: {
    idea: 'IF AND ELSE',
    teacher: 'BLAINE',
    says: 'Asks one question. Yes? The first { } runs. No? The { } after else runs. Always one of them, never both.',
    caption: 'Up if clear, or else down:',
    example: ["if (canMove('up')) {", '  moveUp()', '} else {', '  moveDown()', '}'].join('\n'),
  },
  starter: `if (readNumber() > 50) {
  // Over 50: the upper path
  moveUp()
  moveUp()
} else {
  // 50 or less: the lower path
  moveDown()
  moveDown()
}
`,
  solution: `function right5() {
  for (let i = 0; i < 5; i++) moveRight()
}
for (let quiz = 0; quiz < 3; quiz++) {
  if (readNumber() > 50) {
    moveUp()
    moveUp()
    right5()
    moveDown()
    moveDown()
  } else {
    moveDown()
    moveDown()
    right5()
    moveUp()
    moveUp()
  }
}
collectBadge()`,
  starLines: 21,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'readNumber', 'collectBadge'],
  snippets: ['for', 'function', 'if'],
  scenery: 'cinnabar',
  map: [
    '####################',
    '####################',
    '####################',
    '____________________',
    '____________________',
    '__................__',
    '__.MM__.MM__.MM__.__',
    '__.MM__.MM__.MM__.__',
    '__.____.____.____.__',
    '__................__',
    '____________________',
    '____________________',
    '____________________',
    '____________________',
  ],
  sights: [
    { x: 7, y: 0, w: 8, h: 3, name: 'the machines', says: 'POKéMON LAB. We bring fossils and old code back to life.' },
    { x: 16, y: 0, w: 2, h: 3, name: 'the reviving machine', says: 'It hums. If the fossil is ready, it opens. If not, it keeps humming.' },
    ...[3, 8, 13].map(x => ({ x, y: 6, w: 2, h: 2, name: 'the quiz machine', says: 'POKéMON QUIZ! Stand on my left and call readNumber(). Then choose: over 50, or not?' })),
    { x: 6, y: 8, name: 'the fossil', says: 'The HELIX FOSSIL. It has seen some very old code.' },
    { x: 11, y: 8, name: 'the amber', says: 'OLD AMBER. Is there something inside? If so, it is not telling.' },
    { x: 16, y: 8, name: 'the Omanyte', says: 'OMANYTE takes the upper path if it feels brave, or else the lower one.' },
    { x: 7, y: 10, w: 4, h: 3, name: 'the desk', says: 'A half-finished program is on the screen. It has an if, but no else.' },
    { x: 13, y: 10, w: 4, h: 3, name: 'the shelves', says: 'Books about questions with only two answers.' },
    { x: 16, y: 3, name: 'the Kabuto', says: 'KABUTO: Kabu? It was a fossil until this morning. Wait... have you two met before?' },
  ],
  people: [
    { who: 'blaine', isMain: true, x: 18, y: 7, facing: 'left', says: ['Hah! I am BLAINE! You never know what number my machines will show. Guessing will burn you!', 'Exactly 50 is not over 50, so it takes the lower path. That one catches everybody!', 'I had four of these machines. Then some men in black caps came to admire them. Now I have three.'] },
    { who: 'scientist', x: 15, y: 3, facing: 'down', says: ['BLAINE borrowed our lab for his quiz. We were told it would take five minutes. That was in spring.', 'Each machine asks the same question. Only the number is different.'] },
    { who: 'superNerd', isMain: true, x: 4, y: 11, facing: 'up', says: [
      'if asks a question. Yes? The first { } runs. No? The { } after else runs. Never both.',
      'Both paths meet again at the next machine. Get one machine right, and you have them all.',
      "One path is the other with 'up' and 'down' changed over. And move('up') takes a word... Think about it!",
      'I learned all 100 answers by heart. Then he changed the questions.',
    ] },
  ],
  quizzes: quizzes([73, 20, 88]),
  vary: random => ({ quizzes: quizzes([0, 1, 2].map(() => quizNumber(random))) }),
  practice: {
    concept: 'Ball or no ball?',
    intro: 'BLAINE: Stay on the upper path, and read each machine from above. Over 50 drops a ball at your feet! If not, just walk on.',
    hints: [
      'Take 1 step right. Now you are above the first machine, and readNumber() works there.',
      'An if can do without else. If the answer is no, the program simply goes on below the }.',
      'For each machine: 1 step right, ask, maybe pickUp(), then 4 steps right. Put that in a loop.',
    ],
    start: { x: 2, y: 5 },
    goal: { x: 17, y: 5 },
    itemName: 'Poké Ball',
    commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'readNumber', 'pickUp', 'collectBadge'],
    ...prizes([73, 20, 88]),
    vary: random => prizes([0, 1, 2].map(() => quizNumber(random))),
    starter: `moveRight()
if (readNumber() > 50) {
  // There is a ball here
}
// Walk on to the next machine
`,
    solution: `for (let quiz = 0; quiz < 3; quiz++) {
  moveRight()
  if (readNumber() > 50) {
    pickUp()
  }
  for (let i = 0; i < 4; i++) {
    moveRight()
  }
}
collectBadge()`,
    victory: 'BLAINE: Hah! Sometimes the best answer is to do nothing at all! I tell my MAGMAR that every day. It never listens.',
    people: [
      { who: 'blaine', isMain: true, x: 18, y: 7, facing: 'left', says: ['Hah! The balls move on every run. So ask the machine, not your eyes!', 'Exactly 50 is not over 50. No ball for you!'] },
      { who: 'superNerd', isMain: true, x: 4, y: 11, facing: 'up', says: [
        'if without else? Of course. No means: do nothing, and carry on below the }.',
        'pickUp() with nothing there ends the run. I dropped my notes finding that out.',
      ] },
    ],
    sights: [3, 8, 13].map(x => ({ x, y: 6, w: 2, h: 2, name: 'the quiz machine', says: 'POKéMON QUIZ! Stand above my left side and call readNumber(). Over 50 wins a ball.' })),
  },
};
