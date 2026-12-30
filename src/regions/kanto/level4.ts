import { LevelConfig } from '../types';

export const level4: LevelConfig = {
  name: 'Celadon City',
  concept: 'Loop a pattern of steps',
  intro: "ERIKA's gym is at the end of the pale street, which zigzags the same way all along. Put the whole pattern inside one loop.",
  hints: [
    'A loop can hold several commands. They all run, in order, every time around.',
    'One zigzag is 4 steps right, then 2 steps up.',
    'The zigzag repeats 4 times.',
  ],
  start: { x: 6, y: 17 },
  goal: { x: 22, y: 9 },
  badge: { name: 'Rainbow Badge', sprite: '4.png' },
  victory: 'ERIKA: How lovely. You found one petal, and had the whole flower. Page 4 is yours. MR. FUJI in LAVENDER TOWN needs a gentle helper.',
  page: {
    idea: 'PATTERN',
    teacher: 'ERIKA',
    says: 'Several steps that come round again together. Find where it starts over, and put one round inside a loop.',
    caption: 'Left and right, three times:',
    example: ['for (let i = 0; i < 3; i++) {', '  moveLeft()', '  moveRight()', '}'].join('\n'),
  },
  starter: '// Find the pattern, then repeat it\nfor (let i = 0; i < 1; i++) {\n  moveRight()\n}\n',
  solution: `for (let i = 0; i < 4; i++) {
  moveRight()
  moveRight()
  moveRight()
  moveRight()
  moveUp()
  moveUp()
}
collectBadge()`,
  starLines: 9,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'collectBadge'],
  snippets: ['for'],
  scenery: 'celadon',
  map: [
    '_BBBBBBBBB_BBBBBBB__________',
    '_BBBBBBBBB_BBBBBBB__________',
    '_BBBBBBBBB_BBBBBBB_TTTTTTTT_',
    '_BBBBBBBBB_BBBBBBB_TTTTTTTT_',
    '_BBBBBBBBB_BBBBBBB_BBBBBBBB_',
    '_BBBBBBBBB_BBBBBBB_BBBBBBBB_',
    '_BBBBBBBBB_BBBBBBB_BBBBBBBB_',
    '_BBBBBBBBB_BBBBBBB_BBBBBBBB_',
    '_BBBBBBBBB____.____BBBBBBBB_',
    '_BBBBBBBBB____._______._____',
    '_BBBBBBBBB____.______f._____',
    '___............___....._____',
    '_BBBBBBBB_____.__f._________',
    '_BBBBBBBB_____....._________',
    '_BBBBBBBB____f._____________',
    '_BBBBBBBB_....._______BBBBB_',
    '_BBBBBBBBf._____WWWWW_BBBBB_',
    '..........._OOO_WWWWW_BBBBB_',
    '__________._OOO_WWWWW_BBBBB_',
    'TTTTTTTT__._OOO_WWWWW_BBBBB_',
    'TTTTTTTT__..................',
  ],
  sights: [
    { x: 1, y: 0, w: 9, h: 11, name: 'the Department Store', says: 'CELADON DEPT. STORE. Everything a coder needs, on repeat, on every floor.' },
    { x: 11, y: 0, w: 7, h: 8, name: 'the Celadon Mansion', says: 'CELADON MANSION. Four floors, all the same. Somebody must have used a loop.' },
    { x: 19, y: 4, w: 8, h: 5, name: 'the gym', says: 'CELADON CITY GYM. Leader: ERIKA, the Nature-Loving Princess!' },
    { x: 1, y: 12, w: 4, h: 5, name: 'the apartments', says: 'It is locked. Somebody inside is practising a dance. There goes the same turn again!' },
    { x: 5, y: 12, w: 4, h: 5, name: 'the apartments', says: 'Something smells delicious. Better not walk in uninvited.' },
    { x: 22, y: 15, w: 5, h: 5, name: 'the Pokémon Center', says: 'Welcome to the Pokémon Center! Even loops need a rest sometimes.' },
    { x: 12, y: 17, w: 3, h: 3, name: 'the fountain', says: 'The water goes up, and down, and up again.' },
    { x: 24, y: 12, w: 2, h: 2, name: 'the Snorlax', says: 'SNORLAX is fast asleep in the sun. Its friend in Lavender Town sleeps just as well.' },
    { x: 17, y: 17, w: 3, h: 2, name: 'the swimmers', says: 'They are swimming lengths. There, and back. There, and back.' },
    { x: 8, y: 19, name: 'the Celebi', says: 'CELEBI travels through time. It has seen this street before. And before. And before.' },
    { x: 19, y: 15, name: 'the Poliwrath', says: 'POLIWRATH: Croak! The swirl on its belly goes round, and round, and round.' },
  ],
  people: [
    { who: 'erika', isMain: true, x: 23, y: 9, facing: 'left', says: ['Hello... I am ERIKA. Lovely weather, is it not? My streets repeat, like petals on a flower.', 'Find one petal, and you have found them all.'] },
    { who: 'gardener', isMain: true, x: 20, y: 10, facing: 'right', says: [
      'I water this street in one little pattern, again and again. Find where it starts over, and you have it.',
      'Put the walk right and the walk up inside the same { }. The loop does both, in order, every time round.',
      'ERIKA sometimes nods off among the flowers. We all whisper until she wakes.',
    ] },
    { who: 'coolBoy', x: 18, y: 15, facing: 'right', says: [
      'This is POLIWRATH, my best friend! It was a POLIWHIRL until I gave it a WATER STONE.',
      'Writing the same line a few times inside a loop is quite all right. You can always tidy it up another day.',
    ] },
  ],
  practice: {
    concept: 'One under every flower',
    intro: 'GARDENER: I dropped a ball under each red flower. Start up here, get all 4 with pickUp(), then the badge at the bottom.',
    hints: [
      'Walk one flower with your finger. What do you do from this corner to the next one, in order?',
      'Down 2, left 1, pick up. How many more steps left until the street turns down again?',
      'pickUp() belongs inside the loop, between the first step left and the other three.',
    ],
    start: { x: 22, y: 9 },
    goal: { x: 6, y: 17 },
    items: [{ x: 21, y: 11 }, { x: 17, y: 13 }, { x: 13, y: 15 }, { x: 9, y: 17 }],
    itemName: 'Poké Ball',
    commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'pickUp', 'collectBadge'],
    starter: '// Find the new pattern, then repeat it\nfor (let i = 0; i < 1; i++) {\n  moveDown()\n}\n',
    solution: `for (let i = 0; i < 4; i++) {
  moveDown()
  moveDown()
  moveLeft()
  pickUp()
  moveLeft()
  moveLeft()
  moveLeft()
}
collectBadge()`,
    victory: 'GARDENER: All 4! And I only had to explain one flower. ERIKA is asleep, so I will thank you for both of us. Quietly.',
    people: [
      { who: 'gardener', isMain: true, x: 20, y: 10, facing: 'right', says: [
        'There is a hole in my basket. It lets one ball go at every flower. Very regular, for a hole.',
        'pickUp() takes the ball you stand on. It is one more step of the pattern, like any other.',
      ] },
    ],
  },
};
