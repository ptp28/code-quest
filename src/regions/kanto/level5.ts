import { LevelConfig } from '../types';

/** Three notes, different on every run. */
const newTune = (random: () => number): string =>
  Array.from({ length: 3 }, () => ['do', 're', 'mi', 'fa', 'so', 'la', 'ti'][Math.floor(random() * 7)]).join(' ');

const snorlax = {
  name: 'Snorlax',
  sprite: 'snorlax' as const,
  says: 'SNORLAX is fast asleep, right across the road. Shouting does nothing. It needs music.',
  wakes: 'SNORLAX woke up! It yawned, stretched, and lumbered off to the mountains.',
};

export const level5: LevelConfig = {
  name: 'Lavender Town',
  concept: 'Keep an answer in a variable',
  intro: "Snorlax is asleep on the road south. Get Mr. Fuji's flute, wake Snorlax with its tune, then walk out of town past where it slept.",
  hints: [
    "Some commands give you something back. const tune = takeGift() keeps Mr. Fuji's answer under the name tune.",
    'Walk to Snorlax: 13 right, then 4 down. Then play(tune), with no quotes, because tune is a name and not a word.',
    'Once Snorlax has gone, walk 3 more steps down. Leaving town wins the level, so there is no badge to collect.',
  ],
  start: { x: 5, y: 20 },
  goal: { x: 18, y: 22 },
  exits: [{ x: 18, y: 22 }, { x: 19, y: 22 }],
  badge: { name: 'Poké Flute', sprite: 'flute.png', isItem: true },
  victory: 'MR. FUJI: You gave the tune a name, and it was there when you needed it. Page 5 is yours, and so is the flute. KOGA waits in FUCHSIA CITY.',
  page: {
    idea: 'VARIABLE',
    teacher: 'MR. FUJI',
    says: 'A name for something you want to keep. const makes the name. After that, write it without quotes to get the thing back.',
    caption: 'Keep a word, then print it:',
    example: ["const friend = 'CUBONE'", 'console.log(friend)'].join('\n'),
  },
  starter: `// Walk up to Mr. Fuji
for (let i = 0; i < 5; i++) {
  moveUp()
}
// Take his gift, and keep its tune
const tune = takeGift()
`,
  solution: `for (let i = 0; i < 5; i++) {
  moveUp()
}
const tune = takeGift()
for (let i = 0; i < 13; i++) {
  moveRight()
}
for (let i = 0; i < 4; i++) {
  moveDown()
}
play(tune)
for (let i = 0; i < 3; i++) {
  moveDown()
}`,
  starLines: 14,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'takeGift', 'play'],
  snippets: ['for'],
  scenery: 'lavender',
  map: [
    'TTTTTTTTTBBBBBBBTTTTTTTTT',
    'TTTTTTTTTBBBBBBBTTTTTTTTT',
    'TTTTTTTTTBBBBBBBTTTTTTTTT',
    'TTTTTTTTTBBBBBBBTTTTTTTTT',
    'TTTTTTT__BBBBBBB__TTTTTTT',
    'TTTTTTT__BBBBBBB__TTTTTTT',
    'TTTTTTT__BBBBBBB__TTTTTTT',
    'TTTTTTT__BBBBBBB__TTTTTTT',
    'T________BBBBBBB________T',
    'T__BBBBB_BBBBBBB_BBBBB__T',
    'T__BBBBB_BBBBBBB_BBBBB__T',
    'T__BBBBB_BBBBBBB_BBBBB__T',
    'T__BBBBB_BBBBBBB_BBBBB__T',
    'T________BBBBBBB__._____T',
    'T_ff_._ffBBBBBBBff.ff___T',
    'T____...............____T',
    'T____...............____T',
    'T____..___________..____T',
    'T____..____RRR____..____T',
    'TTTTT..TTffRRRffTT..TTTTT',
    'TTTTT..TT__RRR__TT..TTTTT',
    'TTTTT..TTffRRRffTT..TTTTT',
    'TTTTT..TTHHHHHHHTT..TTTTT',
  ],
  gift: {
    x: 5,
    y: 14,
    from: 'Mr. Fuji',
    sprite: 'flute',
    message: tune => `MR. FUJI: Take this POKé FLUTE. Today it wakes Pokémon with the tune "${tune}".`,
  },
  sleeper: { ...snorlax, x: 18, y: 20 },
  tune: 'so mi do',
  vary: random => ({ tune: newTune(random) }),
  sights: [
    { x: 9, y: 0, w: 7, h: 15, name: 'the Pokémon Tower', says: 'POKéMON TOWER. Becalm the spirits of Pokémon.' },
    { x: 3, y: 9, w: 5, h: 4, name: "Mr. Fuji's house", says: "LAVENDER VOLUNTEER POKéMON HOUSE. MR. FUJI's door is never locked." },
    { x: 17, y: 9, w: 5, h: 4, name: 'the house', says: 'The NAME RATER lives here. He says a good name helps you remember what something is for.' },
    { x: 11, y: 18, w: 3, h: 4, name: 'the memorial', says: 'Fresh flowers, and a name kept in stone, so that nobody forgets.' },
    { x: 14, y: 20, name: 'the Cubone', says: 'CUBONE is sitting quietly by the memorial. It looks glad of the company.' },
  ],
  people: [
    { who: 'fuji', isMain: true, x: 5, y: 13, facing: 'down', says: ['Hello, child. I am MR. FUJI. That poor Snorlax only wakes to the right tune.', 'The tune is new each time. Do not learn it by heart. Give it a name, and use the name.'] },
    { who: 'nameRater', isMain: true, x: 20, y: 13, facing: 'down', says: [
      'I am the NAME RATER. const tune = takeGift() means: take the gift, and call what comes back tune. A fine name!',
      "Never put quotes around a name. play(tune) plays the notes. play('tune') only plays the word.",
      'Somebody once brought me a MAGIKARP called WHALE. I let them keep it.',
    ] },
    { who: 'channeler', x: 10, y: 18, facing: 'right', says: [
      'Do you believe in ghosts? No? Then who is that standing behind you?',
      'The spirits whisper... Stand right beside SNORLAX when you play. It is a very deep sleeper.',
    ] },
  ],
  practice: {
    concept: 'A name of your own',
    intro: 'MR. FUJI: SNORLAX lay down again, on the west road. The walking is written. Take my tune, name it yourself, and play it.',
    hints: [
      'Two lines are missing, where the notes say so. The first takes the gift and gives it a name.',
      'const song = takeGift() keeps the tune under the name song. Any name will do, such as wakeUp or lullaby.',
      'Then play(song), with the very same name and no quotes.',
    ],
    start: { x: 18, y: 18 },
    goal: { x: 5, y: 22 },
    exits: [{ x: 5, y: 22 }, { x: 6, y: 22 }],
    sleeper: { ...snorlax, x: 5, y: 20 },
    starter: `// To Mr. Fuji
for (let i = 0; i < 3; i++) {
  moveUp()
}
for (let i = 0; i < 13; i++) {
  moveLeft()
}
// 1. Take the gift here, and give it a name
// To Snorlax
for (let i = 0; i < 4; i++) {
  moveDown()
}
// 2. Play it here, by that name
// Out of town
for (let i = 0; i < 3; i++) {
  moveDown()
}
`,
    solution: `// To Mr. Fuji
for (let i = 0; i < 3; i++) {
  moveUp()
}
for (let i = 0; i < 13; i++) {
  moveLeft()
}
const song = takeGift()
// To Snorlax
for (let i = 0; i < 4; i++) {
  moveDown()
}
play(song)
// Out of town
for (let i = 0; i < 3; i++) {
  moveDown()
}
`,
    victory: 'MR. FUJI: You chose the name, and you remembered it. SNORLAX has gone home to its own bed at last.',
  },
};
