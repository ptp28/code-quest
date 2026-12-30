import { same } from '../../engine/map';
import { Direction, Position } from '../../types';
import { shuffled, pick } from '../layout';
import { LevelConfig, Place } from '../types';

/** The columns of the tree houses, and the rows one walks along: past the houses, and over the decks below them. */
const TREES = [3, 9, 15, 21];
const [TOP, LOW] = [3, 9];
/** Where one asks the birds, from the start to the ladder. */
const STANDS: Position[] = [9, 8, 7, 6, 5, 4].map(x => ({ x, y: 15 }));

/** The two columns where one changes between decks and houses, or none. */
const ROUTES = [[0, 1], [1, 3], [0, 3], [1, 2], [0, 2], [2, 3], []];

/** One tile of every ladder and bridge: that is where a loose one breaks. */
const LINKS: Position[] = [
  ...TREES.map(x => ({ x, y: 5 })),
  ...[TOP, LOW].flatMap(y => TREES.slice(0, 3).map(x => ({ x: x + 3, y }))),
];

/** The ways from the first deck to the last, and the ladders and bridges they lead over. */
function plan(changes: number[]): { ways: Direction[]; links: Position[] } {
  const ways: Direction[] = [];
  const links: Position[] = [];
  let y = LOW;
  TREES.forEach((x, i) => {
    if (changes.includes(i)) {
      ways.push(y === LOW ? 'up' : 'down');
      links.push({ x, y: 5 });
      y = y === LOW ? TOP : LOW;
    }
    if (i < 3) {
      ways.push('right');
      links.push({ x: x + 3, y });
    }
  });
  return { ways, links };
}

/** The strong birds tell the way in order. Among them sit weak ones, and one of those has exactly 5. */
const layout = (random: () => number, isBackwards = false): Pick<Place, 'notes' | 'traps'> => {
  const { ways, links } = plan(pick(random, ROUTES));
  const strong = shuffled(random, ways.map((_, i) => (i ? 6 + Math.floor(random() * 4) : 6)));
  const birds = (isBackwards ? [...ways].reverse() : ways).map((way, i) => ({ wings: strong[i], way }));
  for (let i = birds.length; i < STANDS.length; i++) {
    const weak = { wings: i === ways.length ? 5 : 1 + Math.floor(random() * 5), way: pick<Direction>(random, ['up', 'down', 'left', 'right']) };
    birds.splice(Math.floor(random() * (birds.length + 1)), 0, weak);
  }
  return {
    notes: STANDS.map((stand, i) => ({ ...stand, says: birds[i] })),
    traps: {
      at: LINKS.filter(tile => !links.some(link => same(link, tile))),
      sprite: 'treetops',
      says: 'Crack! That one was loose. The way is: first up, then what birds with more than 5 wing power say, and last down.',
    },
  };
};

export const level11: LevelConfig = {
  name: 'Fortree City',
  concept: 'Build your own list',
  intro: "Some bridges are loose. Make a list: first 'up', then the way of each bird with more than 5 wing power, and last 'down'. Then walk it, 6 steps for each.",
  hints: [
    'read() gives a record for each bird: bird.wings and bird.way. The birds sit one step apart.',
    "Begin with your own list: const ways = ['up'], for the first ladder. ways.push(bird.way) puts one more at its end.",
    "Only if bird.wings > 5! After the six birds, ways.push('down') for the last ladder.",
    'Then go through your list with for...of. Every way in it means 6 steps.',
  ],
  start: STANDS[0],
  goal: { x: 21, y: 15 },
  badge: { name: 'Feather Badge', sprite: '22.png' },
  victory: 'WINONA: First you listened, then you flew. Page 11! TEAM AQUA loosened my bridges, and ran to LILYCOVE CITY. To go shopping!',
  page: {
    idea: 'GROWING LIST',
    teacher: 'WINONA',
    says: 'A list can start empty and grow. push() puts one more thing at its end. So you can collect first, and use it all later.',
    caption: 'Two in the list, and then three:',
    example: ["const flock = ['TAILLOW', 'SWABLU']", "flock.push('SKARMORY')", 'console.log(flock)', 'console.log(flock.length)'].join('\n'),
  },
  starter: '// The first two birds. Which one is strong?\nconst bird = read()\nconsole.log(bird.wings, bird.way)\nmoveLeft()\nconsole.log(read())\n',
  solution: `const ways = ['up']
for (let i = 0; i < 6; i++) {
  const bird = read()
  if (bird.wings > 5) {
    ways.push(bird.way)
  }
  moveLeft()
}
ways.push('down')
for (const way of ways) {
  for (let i = 0; i < 6; i++) {
    move(way)
  }
}
collectBadge()`,
  starLines: 15,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'for of', 'if'],
  scenery: 'fortree',
  map: [
    'TTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTBBBTTTBBBTTTBBBTTTBBBTT',
    'TTBBBTTTBBBTTTBBBTTTBBBTT',
    'TT.....................TT',
    'TTT.TTTTT.TTTTT.TTTTT.TTT',
    'TTT.TTTTT.TTTTT.TTTTT.TTT',
    'TTT.TTTTT.TTTTT.TTTTT.TTT',
    'TT..BTTT.._TTT..BTTT...TT',
    'TT...TTT...TTT...TTT...TT',
    'TT.....................TT',
    'TTT.TTTTTTTTTTTTTTTTT.TTT',
    'TTT.TTTTTTTTTTTTTTTTT.TTT',
    'T...........T.BBBBBB....T',
    'T........._.T.BBBBBB....T',
    'T...._._._..T.BBBBBB....T',
    'T...........T.BBBBBB.._.T',
    'T..._._._...T.BBBBBB....T',
    'T...........T.........._T',
    'TTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  sights: [
    ...TREES.map((x, i) => ({
      x: x - 1, y: 1, w: 3, h: 2, name: 'the tree house',
      says: ['Up here you can hear the rain long before you feel it.', 'They keep their slippers on a branch.', 'A SWABLU has moved in. It pays in feathers.', 'No stairs, no cellar, best view in HOENN.'][i],
    })),
    { x: 14, y: 12, w: 6, h: 5, name: 'the gym', says: 'FORTREE CITY GYM. Leader: WINONA, the bird user taking flight into the world!' },
    { x: 13, y: 6, name: 'the tree', isSecret: true, says: "KECLEON: ... You found it! Nobody here but us leaves, says its face." },
    ...[9, 7, 5].map(x => ({ x, y: 14, name: 'the bird', says: 'WINGULL: Kyuu! Stand beside it on the path, and read() what it knows.' })),
    ...[8, 6, 4].map(x => ({ x, y: 16, name: 'the bird', says: 'WINGULL: Kyuu? Strong or weak? read() tells you, from the path beside it.' })),
  ],
  people: [
    { who: 'winona', isMain: true, x: 22, y: 15, facing: 'left', says: [
      'I am WINONA. The wind shook my bridges today. Can you tell a strong bird from a weak one?',
      'First listen, then collect, then fly. Most people begin with flying. It is a long way down.',
    ] },
    { who: 'aquaGirl', x: 10, y: 7, facing: 'down', says: [
      'Shh! TEAM AQUA loosened some bridges and ladders. Only the strong birds know which ones hold.',
      "We want more sea! I can't swim. I have not told the boss.",
    ] },
    { who: 'hoennPicnicker', isMain: true, x: 10, y: 13, facing: 'left', says: [
      'Trust a bird with more than 5 wing power, and write its way down. With exactly 5, it is only guessing.',
      'My list began empty. Then I pushed, and pushed. Now it is longer than my arm.',
    ] },
    { who: 'littleGirl', x: 9, y: 2, facing: 'down', says: [
      'I live up here! From one ladder or bridge to the next it is always six steps.',
      'When I drop my spoon, breakfast is over.',
    ] },
    { who: 'grandpa', x: 23, y: 17, facing: 'left', says: [
      'First up the ladder, last down the other one. In between, I ask the birds. Always have.',
      'People ask why I live in a tree. I ask them why they do not.',
    ] },
  ],
  ...layout(() => 0),
  vary: random => layout(random),
  practice: {
    concept: 'Collect, then turn round',
    intro: 'WINONA: Today the birds call the way from its end: the last part first. Collect it all, and then walk your list backwards.',
    hints: [
      "The whole list is the wrong way round, so it begins with 'down' and ends with 'up'.",
      'Collect as before, with push(). Only the strong birds!',
      'Then go from the last thing to the first: for (let i = ways.length - 1; i >= 0; i--). Each ways[i] means 6 steps.',
    ],
    ...layout(() => 0, true),
    vary: random => layout(random, true),
    people: [
      { who: 'hoennPicnicker', isMain: true, x: 10, y: 13, facing: 'left', says: ['The first bird told me the last part of the way. I was there before I had left. In my head, at least.'] },
    ],
    starter: "// The last ladder comes first\nconst ways = ['down']\nconsole.log(read())\n",
    solution: `const ways = ['down']
for (let i = 0; i < 6; i++) {
  const bird = read()
  if (bird.wings > 5) {
    ways.push(bird.way)
  }
  moveLeft()
}
ways.push('up')
for (let i = ways.length - 1; i >= 0; i--) {
  for (let step = 0; step < 6; step++) {
    move(ways[i])
  }
}
collectBadge()`,
    victory: 'WINONA: You turned the wind itself around! My birds are flying backwards to celebrate. Please do not ask them to.',
  },
};
