import { LevelConfig } from './types';

export const level6: LevelConfig = {
  name: 'Safari Zone',
  concept: 'Write your own function',
  intro: 'KOGA only opens his gym to those who bring 3 Safari Balls, one from each pond. Teach the game to visit one pond, then use that three times.',
  hints: [
    'function visitPond() { ... } teaches a new command. Nothing happens until you write visitPond() below it.',
    'After pickUp(), finish the trip around the pond: 2 steps right, then 4 steps up.',
    'The ponds are not evenly spaced. After each visitPond(), walk to the next one: 2 steps, then 3, then 1 to the badge.',
  ],
  start: { x: 2, y: 9 },
  goal: { x: 20, y: 9 },
  badge: { name: 'Soul Badge', sprite: '5.png' },
  victory: 'KOGA: Swift and silent. Taught once, used three times. Page 6 is written. But take care: in SAFFRON, the streets will not keep still.',
  page: {
    idea: 'FUNCTION',
    teacher: 'KOGA',
    says: 'A new command that you teach once. It does nothing at all until you call it by its name.',
    example: ['function hop() {', '  moveUp()', '  moveRight()', '}', 'hop()', 'hop()'].join('\n'),
  },
  starter: `function visitPond() {
  for (let i = 0; i < 4; i++) {
    moveDown()
  }
  moveRight()
  moveRight()
  pickUp()
  // Finish going around the pond
}

visitPond()
// Now walk to the next pond
`,
  solution: `function visitPond() {
  for (let i = 0; i < 4; i++) {
    moveDown()
  }
  moveRight()
  moveRight()
  pickUp()
  moveRight()
  moveRight()
  for (let i = 0; i < 4; i++) {
    moveUp()
  }
}
visitPond()
moveRight()
moveRight()
visitPond()
moveRight()
moveRight()
moveRight()
visitPond()
moveRight()
collectBadge()`,
  starLines: 23,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'pickUp', 'collectBadge'],
  snippets: ['for', 'function'],
  scenery: 'safari',
  map: [
    '____________L______________',
    '_BBBBB______L_TTTTTTTTTTTT_',
    '_BBBBB__ggg_L_TTTTTTTTTTTT_',
    '_BBBBB__ggg_L______________',
    '_BBBBB______L____BBBBBBB___',
    '__._________L____BBBBBBB___',
    'LL.LLLLLLLLLL____BBBBBBB___',
    '__.______________BBBBBBB___',
    '__.______________BBBBBBB___',
    '__.WWW...WWW....WWW..__B___',
    '__.WWW._.WWW.__.WWW.___B___',
    '__.WWW._.WWW.__.WWW._BBBBB_',
    '__.WWW._.WWW.__.WWW._BBBBB_',
    '__....._.....__....._BBBBB_',
    '___f_f___f_f____f_f__BBBBB_',
    '___________________________',
  ],
  items: [{ x: 4, y: 13 }, { x: 10, y: 13 }, { x: 17, y: 13 }],
  itemName: 'Safari Ball',
  sights: [
    { x: 1, y: 1, w: 5, h: 4, name: "the warden's house", says: "SAFARI ZONE WARDEN'S HOME. Lost Safari Balls are not refunded." },
    { x: 17, y: 4, w: 7, h: 5, name: 'the gym', says: 'FUCHSIA CITY GYM. Leader: KOGA, the Poisonous Ninja Master!' },
    { x: 23, y: 9, h: 2, name: 'the sign', says: 'FUCHSIA CITY GYM. No entry without 3 Safari Balls!' },
    { x: 21, y: 11, w: 5, h: 4, name: 'the rest house', says: 'REST HOUSE. Name your technique, then put your feet up.' },
    { x: 3, y: 9, w: 3, h: 4, name: 'the pond', says: 'PSYDUCK is splashing about in the first pond. It has forgotten how to get out.' },
    { x: 9, y: 9, w: 3, h: 4, name: 'the pond', says: 'SLOWPOKE is in the second pond. It is just like the first pond. SLOWPOKE has not noticed.' },
    { x: 16, y: 9, w: 3, h: 4, name: 'the pond', says: 'SEEL has the third pond. It is just like the other two. Only the walk to it is longer.' },
    { x: 9, y: 3, name: 'the Pokémon in the grass', says: 'The tall grass rustles. Something looks out, and looks away again.' },
    { x: 7, y: 5, name: 'the Chansey', says: 'CHANSEY watches you go round the pond. Then it goes round too.' },
    { x: 14, y: 4, name: 'the Kangaskhan', says: 'KANGASKHAN showed its little one the way around once. Now it only has to call.' },
  ],
  people: [
    { who: 'koga', x: 21, y: 9, facing: 'left', says: ['Fwahahaha! I am KOGA. A ninja learns a technique once, then calls it by name.', 'Teach visitPond() properly, and three ponds are no harder than one.'] },
    { who: 'ranger', x: 4, y: 5, facing: 'down', says: ['Every pond is exactly the same. Teach yourself one and you know all three!', 'Mind the gaps between them, though. Those are all different.'] },
    { who: 'picnicker', x: 13, y: 11, facing: 'left', says: [
      'function visitPond() { ... } only teaches the trick. To do it, write visitPond() on a line of its own.',
      'Start at the top of the pond and finish at the top. Then the same function works at the next one.',
      'I packed sandwiches for one. Then that KANGASKHAN smelled them from right across the field.',
    ] },
  ],
};
