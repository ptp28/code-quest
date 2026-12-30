import { LevelConfig } from '../types';

export const level3: LevelConfig = {
  name: 'Vermilion Harbor',
  concept: 'Repeat with a for loop',
  intro: "LT. SURGE's badge is a very long walk down and around the quay. A for loop repeats a command, so you don't have to.",
  hints: [
    'Change the 3 in the first line to walk further. Everything between { and } is repeated.',
    'Use one loop for each straight part of the walk.',
    'Down 5, right 17, then up 4.',
  ],
  start: { x: 4, y: 6 },
  goal: { x: 21, y: 7 },
  badge: { name: 'Thunder Badge', sprite: '3.png' },
  victory: "LT. SURGE: Shocking! The loop did the marching. That's page 3, kid! Next is ERIKA in CELADON. Her street is trickier than mine!",
  page: {
    idea: 'FOR LOOP',
    teacher: 'LT. SURGE',
    says: 'Repeats everything between { and }. The number after < is how many times. The i only keeps count.',
    caption: 'Up, two times:',
    example: ['for (let i = 0; i < 2; i++) {', '  moveUp()', '}'].join('\n'),
  },
  starter: '// This repeats moveDown() 3 times.\n// Change only the 3. Leave the rest.\nfor (let i = 0; i < 3; i++) {\n  moveDown()\n}\n',
  solution: `for (let i = 0; i < 5; i++) {
  moveDown()
}
for (let i = 0; i < 17; i++) {
  moveRight()
}
for (let i = 0; i < 4; i++) {
  moveUp()
}
collectBadge()`,
  starLines: 10,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'collectBadge'],
  snippets: ['for'],
  scenery: 'vermilion',
  map: [
    'TTT..TTTTTTTTTTTTTTTTTTTTTTT',
    'TTT..TTTTTTTTTTTTTTTTTTTTTTT',
    'TT_..TTTTTTTTTTTT_BBBBBBB_TT',
    'TT_..TTTTTTTTTTTT_BBBBBBB_TT',
    'TT_.._____________BBBBBBB_TT',
    'TT_.._____________BBBBBBB_TT',
    'TT_.._____________BBBBBBB_TT',
    'TT_.._BBBBBBBBBBBBBB_.____TT',
    'TT_.._BBBBBBBBBBBBBBf..f__TT',
    'TT_.._BBBBBBBBBBBBBBf..f__TT',
    'TT_.._B.BBBBBBBBB.BB_..___TT',
    'TT_....................___TT',
    'TT_......._............___TT',
    'TT_..WWWWS_SSSSSSWWWW..___TT',
    '_WW..WWWWSSSSSSSSWWWW..WWWTT',
    'WWW..WWWWSSSSSSSSWWWW..WWWTT',
    'WWW..WWWWWWWWWWWWWWWW..WWWWW',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  ],
  sights: [
    { x: 6, y: 7, w: 5, h: 4, name: 'the house', says: 'A song drifts out of the window. The chorus comes round again and again.' },
    { x: 11, y: 7, w: 5, h: 4, name: 'the Pokémon Center', says: 'Welcome to the Pokémon Center! Your code looks tired. Shall we restore it to full health?' },
    { x: 16, y: 7, w: 4, h: 4, name: 'the house', says: 'Nobody is home.' },
    { x: 18, y: 2, w: 7, h: 5, name: 'the gym', says: 'VERMILION CITY GYM. Leader: LT. SURGE, the Lightning American!' },
    { x: 9, y: 13, w: 8, h: 3, name: 'the S.S. Anne', says: 'The S.S. ANNE! She sails around the world, over and over. Now that is a loop.' },
    { x: 11, y: 5, name: 'the Machop', says: 'MACHOP is stomping the land flat. Stomp, stomp, stomp. It never asks how many are left.' },
  ],
  people: [
    { who: 'surge', isMain: true, x: 22, y: 7, facing: 'left', says: ['Hey, kid! LT. SURGE here. The badge is right in front of me. March!', 'In the army we repeat orders. In code, a loop does it for you!'] },
    { who: 'sailor', x: 10, y: 12, facing: 'up', says: ['Twenty-six steps! My feet hurt. If only something could repeat them for me...', 'I counted the long part of the quay. Seventeen steps to the right!'] },
    { who: 'oldMan', isMain: true, x: 9, y: 5, facing: 'right', says: [
      'for (let i = 0; i < 5; i++) { ... } runs whatever is between { and } five times. To go further, change the 5.',
      'Never mind the i. It only keeps count, so that MACHOP and you do not have to.',
      'MACHOP is stomping this land flat for me. I gave the order once. The loop does the rest.',
      'There will be a building here one day. I have been saying that since 1996.',
    ] },
  ],
  practice: {
    concept: 'The night watch',
    intro: 'SAILOR: My night watch runs from lighthouse to lighthouse. But my loops march me off the road! Can you mend them?',
    hints: [
      'Run it, and watch where he leaves the road. Which loop took him there, and how many steps too far?',
      'Mended one? Run it again. Everything between { and } is repeated. Does all of it belong in there?',
      'Up 5, right 17, down 5. Then, after the last }, collectBadge().',
    ],
    start: { x: 4, y: 16 },
    goal: { x: 21, y: 16 },
    starter: `// The SAILOR's orders. Run them first
for (let i = 0; i < 6; i++) {
  moveUp()
}
for (let i = 0; i < 17; i++) {
  moveRight()
}
for (let i = 0; i < 5; i++) {
  moveDown()
  collectBadge()
}
`,
    solution: `for (let i = 0; i < 5; i++) {
  moveUp()
}
for (let i = 0; i < 17; i++) {
  moveRight()
}
for (let i = 0; i < 5; i++) {
  moveDown()
}
collectBadge()`,
    victory: 'SAILOR: Both lamps lit, and my socks are dry! I will march to your loops every night.',
    people: [
      { who: 'surge', isMain: true, x: 22, y: 7, facing: 'left', says: ['I lent the SAILOR my badge. It shines nicely at the end of the pier.', 'A loop does what you wrote, kid, not what you meant. So read it like an order!'] },
      { who: 'sailor', x: 10, y: 12, facing: 'up', says: ['The first lamp is where you stand. The other one is across the harbor.', 'I only fell in twice this week. That is my best yet.'] },
    ],
  },
};
