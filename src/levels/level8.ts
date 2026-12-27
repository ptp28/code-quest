import { LevelConfig, Quiz } from './types';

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
  victory: 'BLAINE: Hah! You asked first, then you chose! Page 8! They took one of my machines, too. Their trail leads to VIRIDIAN. So does your last page!',
  page: {
    idea: 'IF AND ELSE',
    teacher: 'BLAINE',
    says: 'Asks one question. Yes? The first { } runs. No? The { } after else runs. Always one of them, never both.',
    example: ['if (readNumber() > 50) {', '  moveUp()', '} else {', '  moveDown()', '}'].join('\n'),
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
  starLines: 19,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'readNumber', 'collectBadge'],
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
    { who: 'blaine', x: 18, y: 7, facing: 'left', says: ['Hah! I am BLAINE! You never know what number my machines will show. Guessing will burn you!', 'Exactly 50 is not over 50, so it takes the lower path. That one catches everybody!', 'I had four of these machines. Then some men in black caps came to admire them. Now I have three.'] },
    { who: 'scientist', x: 15, y: 3, facing: 'down', says: ['BLAINE borrowed our lab for his quiz. We were told it would take five minutes. That was in spring.', 'Each machine asks the same question. Only the number is different.'] },
    { who: 'superNerd', x: 4, y: 11, facing: 'up', says: [
      'if asks a question. Yes? The first { } runs. No? The { } after else runs. Never both.',
      'Both paths meet again at the next machine. Get one machine right, and you have them all.',
      'I learned all 100 answers by heart. Then he changed the questions.',
    ] },
  ],
  quizzes: quizzes([73, 20, 88]),
  vary: random => ({ quizzes: quizzes([0, 1, 2].map(() => quizNumber(random))) }),
};
