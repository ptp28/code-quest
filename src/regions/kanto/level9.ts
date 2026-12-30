import { quizNumber } from './level8';
import { LevelConfig } from '../types';

const MAP = [
  '#######################',
  '#######################',
  '_______________________',
  '___________.___________',
  '___________.___________',
  '___________.___________',
  '###########.###########',
  '###########G###########',
  '___________..........<_',
  '____.....___#######__._',
  '____.MM_.___#######__._',
  '__...MM_....v___>..v_._',
  '____.___.___.___.__._._',
  '____.....___>...^__>.^_',
  '#######################',
  '#######################',
  '_______________________',
  '_______________________',
];

/** The tunnel changes length, and the machine shows a new number. */
const layout = (length: number, number: number): Pick<LevelConfig, 'map' | 'portals' | 'quizzes'> => ({
  map: MAP.map((row, y) => (y === 16 ? `__${'='.repeat(length)}.`.padEnd(row.length, '_') : row)),
  portals: [[{ x: 2 + length, y: 16 }, { x: 2, y: 11 }]],
  quizzes: [{ at: { x: 4, y: 11 }, yes: { x: 6, y: 9 }, no: { x: 6, y: 13 }, number }],
});

export const level9: LevelConfig = {
  name: 'Viridian Gym',
  concept: 'Everything together',
  intro: 'Page 9. This gym puts it all together: a tunnel that changes, a quiz, spinning floors, and a locked gate. Its key is in the Poké Ball.',
  hints: [
    "Take it one part at a time. The tunnel: while (canMove('right')) { moveRight() }. After the }, on a new line: portal().",
    'Step right twice, then read the machine. Both paths are 2, 4 and 2 steps long. The key is 2 steps further on, so pickUp() before you go on.',
    'Two more steps right take you onto an arrow, and the floor carries you along. After the ride: up 5, through the gate, to the badge.',
  ],
  start: { x: 2, y: 16 },
  goal: { x: 11, y: 3 },
  badge: { name: 'Earth Badge', sprite: '8.png' },
  victory: 'GIOVANNI: An idea is worth more when nobody else has it. And you read my gym like a book. Bah. The pen! Then off to the POKéMON LEAGUE. Page 10 is there.',
  page: {
    idea: 'PROGRAM',
    teacher: 'GIOVANNI',
    says: 'Every page before it, working together. Nobody writes it all at once. Build one part, run it, then build the next.',
    caption: 'One part at a time:',
    example: ['// Run this part first', 'moveRight()', '// Then add the next', 'moveLeft()'].join('\n'),
  },
  starter: "// One part at a time. The tunnel:\nwhile (canMove('right')) {\n  moveRight()\n}\n",
  solution: `function go(move, steps) {
  for (let i = 0; i < steps; i++) move()
}
while (canMove('right')) moveRight()
portal()
go(moveRight, 2)
if (readNumber() > 50) {
  go(moveUp, 2)
  go(moveRight, 4)
  go(moveDown, 2)
} else {
  go(moveDown, 2)
  go(moveRight, 4)
  go(moveUp, 2)
}
go(moveRight, 2)
pickUp()
go(moveRight, 2)
go(moveUp, 5)
collectBadge()`,
  starLines: 20,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'portal', 'pickUp', 'canMove', 'readNumber', 'collectBadge'],
  snippets: ['for', 'function', 'while', 'if'],
  scenery: 'viridian',
  portalStyle: 'pad',
  items: [{ x: 10, y: 11 }],
  itemName: 'Gate Key',
  sights: [
    { x: 5, y: 10, w: 2, h: 2, name: 'the quiz machine', says: 'POKéMON QUIZ! Over 50, the upper path. If not, the lower path.' },
    { x: 10, y: 6, h: 2, name: 'the statue', says: 'VIRIDIAN POKéMON GYM. Leader: ???' },
    { x: 12, y: 6, h: 2, name: 'the statue', says: 'A list of winners is carved into the stone. There is room for one more.' },
    { x: 12, y: 9, w: 7, h: 2, name: 'the wall', says: 'You hear the floor spinning on the other side.' },
  ],
  people: [
    { who: 'giovanni', isMain: true, x: 11, y: 2, facing: 'down', says: ['I am GIOVANNI. So OAK has sent you, with his little book. This page stays blank.', 'Nobody gets through my gym in one go. They build one part, run it, then build the next. How annoying.'] },
    { who: 'rocket', x: 9, y: 3, facing: 'down', says: ['The boss had the tunnel rebuilt. Again. It is a different length every time!', 'You will need a key for that gate, kid.', 'The boss of TEAM ROCKET collects ideas. He never shows them to anybody. Not even to us.'] },
    { who: 'rocket', x: 13, y: 3, facing: 'down', says: ['I stepped on one of those arrows this morning. I have only just stopped.', 'One step is enough. The floor does the rest.', 'Nice teleport pad, eh? It fell off the back of SAFFRON. And do not tell BLAINE about the machine.'] },
    { who: 'guide', isMain: true, x: 1, y: 16, facing: 'right', says: [
      'Yo! Champ in the making! Get the tunnel working first and run it. Then add the next part.',
      'while for the tunnel, if for the quiz, for on the long walks. You know every one of them!',
      'Want the star? A function can take a number: function up(n) { for (let i = 0; i < n; i++) moveUp() } Then up(5) walks five.',
      'The leader has been away for months. They say he is back today. Nobody dares to say his name.',
    ] },
  ],
  ...layout(13, 64),
  vary: random => layout(4 + Math.floor(random() * 14), quizNumber(random)),
  practice: {
    concept: 'The spare key',
    intro: 'GIOVANNI: My spare key is behind the quiz. Fetch it, return the way you went, and leave by the tunnel. I shall not say please.',
    hints: [
      'One part at a time. First finish the upper path: down 2, then pickUp(). Then return: up 2, left4(), down 2.',
      'The lower path is the same trip, with up and down changed over. One function trip(there, back) with move(there) and move(back) can do both.',
      "After the last }: left 2, then portal(). Now the tunnel runs the other way: while (canMove('left')) { moveLeft() }.",
    ],
    start: { x: 4, y: 11 },
    goal: { x: 2, y: 16 },
    items: [{ x: 8, y: 11 }],
    itemName: 'Spare Key',
    starter: `function right4() {
  for (let i = 0; i < 4; i++) moveRight()
}
function left4() {
  for (let i = 0; i < 4; i++) moveLeft()
}
if (readNumber() > 50) {
  moveUp()
  moveUp()
  right4()
  // Down 2, take the key, and return
} else {
  // The lower path: up and down change over
}
// Then the pad, and the tunnel
`,
    solution: `function right4() {
  for (let i = 0; i < 4; i++) moveRight()
}
function left4() {
  for (let i = 0; i < 4; i++) moveLeft()
}
if (readNumber() > 50) {
  moveUp()
  moveUp()
  right4()
  moveDown()
  moveDown()
  pickUp()
  moveUp()
  moveUp()
  left4()
  moveDown()
  moveDown()
} else {
  moveDown()
  moveDown()
  right4()
  moveUp()
  moveUp()
  pickUp()
  moveDown()
  moveDown()
  left4()
  moveUp()
  moveUp()
}
moveLeft()
moveLeft()
portal()
while (canMove('left')) {
  moveLeft()
}
collectBadge()`,
    victory: 'GIOVANNI: You came back. With the key. Nobody ever comes back with the key. Hmph. You may keep the pen.',
  },
};
