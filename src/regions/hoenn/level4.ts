import { pick } from '../layout';
import { Item, LevelConfig, Place } from '../types';

const STREET = 10;
/** The goods on the five stalls, each lying one tile above the street. */
const STALLS: Item[] = (['oranges', 'rope', 'bouquet', 'shell', 'pot'] as const).map((sprite, i) => ({ x: 6 + 3 * i, y: STREET, sprite, up: 16 }));

/** What is in the purse, and the price at each stall. Together they beat every rule that forgets the total. */
const DAYS: [number, number[]][] = [
  [100, [40, 50, 30, 10, 20]], [120, [70, 60, 50, 20, 10]], [90, [20, 80, 30, 50, 40]],
  [150, [60, 100, 90, 40, 30]], [80, [90, 30, 60, 50, 10]], [200, [150, 40, 60, 20, 10]],
];

const layout = ([money, prices]: [number, number[]]): Pick<Place, 'items' | 'duds' | 'notes'> => {
  let total = 0;
  const isBought = prices.map(price => {
    const fits = total + price <= money;
    if (fits) total += price;
    return fits;
  });
  return {
    items: STALLS.filter((_, i) => isBought[i]),
    duds: { at: STALLS.filter((_, i) => !isBought[i]), says: 'The purse cannot pay for that any more! Add the price to your total first, and compare that with your money.',
      passed: 'STERN: Wait! You walked past something the purse could still pay for. If a price fits exactly, that is fine too: <=' },
    notes: [{ x: 3, y: STREET, says: money }, ...STALLS.map(({ x, y }, i) => ({ x, y, says: prices[i] }))],
  };
};

export const level4: LevelConfig = {
  name: 'Slateport City',
  concept: 'A running total',
  intro: 'CAPTAIN STERN needs supplies. The sign says what his purse holds, and each stall its price. Walk by, and buy whatever it can still pay for.',
  hints: [
    'Keep two numbers: const money = read() at the start, and let total = 0 for what you have spent.',
    'The stalls are 3 steps apart. At each one: const price = read(). It fits if total + price <= money. <= means: at most.',
    'If it fits, pickUp() and make the total grow: total = total + price. If not, just walk on.',
    'After the fifth stall it is 3 more steps to the right, and 5 down to the pier.',
  ],
  start: { x: 3, y: STREET },
  goal: { x: 21, y: 15 },
  badge: { name: 'Amulet Coin', sprite: 'amulet-coin.png', isItem: true },
  victory: 'STERN: Not a coin too many! Page 4 is signed, and only a little wet. WATTSON in MAUVILLE CITY has trouble with his lights.',
  page: {
    idea: 'RUNNING TOTAL',
    teacher: 'CAPTAIN STERN',
    says: 'Start a total at 0 before the loop, and let it grow inside. At any moment it knows everything that came before.',
    caption: 'let can change, and a loop can make it grow:',
    example: ['let total = 0', 'for (let i = 0; i < 3; i++) {', '  total = total + 5', '}', 'console.log(total)'].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const money = read()
walk('right', 3)
console.log(money, read())
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const money = read()
let total = 0
for (let i = 0; i < 5; i++) {
  walk('right', 3)
  const price = read()
  if (total + price <= money) {
    pickUp()
    total = total + price
  }
}
walk('right', 3)
walk('down', 5)
collectBadge()`,
  starLines: 18,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'pickUp', 'collectBadge'],
  snippets: ['for', 'if'],
  scenery: 'slateport',
  map: [
    '__...___________BBBBBBB_',
    '__...___________BBBBBBB_',
    '__...___________BBBBBBB_',
    '__...___________BBBBBBB_',
    '__...___________BBBBBBB_',
    '_F...F__________BBBBBBB_',
    '......................__',
    '.....BBBBBBBBBBBBBBB..__',
    '.....BBBBBBBBBBBBBBB..__',
    '..B..BBBBBBBBBBBBBBB..__',
    '......................__',
    '........_..._..._.....__',
    'FFFFFFFFFFFFFFFFFFFF..FF',
    'WWWWWWWWWWWWWWWWWWWW..WW',
    'WWWWWWWWWWWWWWWWWWWW..WW',
    'WWWWWWWWWWWWWWWWWWWWW.WW',
    'WWWWWWWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWWWWWW',
  ],
  itemName: 'purchase',
  found: 'Sold!',
  barriers: [{
    at: [{ x: 21, y: 13 }],
    person: { who: 'hoennSailor', facing: 'up' },
    says: 'SAILOR: Nobody boards before the shopping is done! Is there still something the purse could pay for?',
    opens: 'The sailor steps aside: Welcome aboard!',
  }],
  sights: [
    { x: 5, y: 7, w: 3, h: 3, name: 'the fruit stall', says: 'Oranges from PACIFIDLOG TOWN. They have come further than you have.' },
    { x: 8, y: 7, w: 3, h: 3, name: 'the rope stall', says: 'ESCAPE ROPES. No refunds if you do not come back.' },
    { x: 11, y: 7, w: 3, h: 3, name: 'the flower stall', says: 'Fresh flowers. A WURMPLE has only tasted one of them.' },
    { x: 14, y: 7, w: 3, h: 3, name: 'the shell stall', says: 'Hold one to your ear, and you hear the sea. Or just listen. It is right there.' },
    { x: 17, y: 7, w: 3, h: 3, name: 'the pottery stall', says: 'You look, you buy. You break, you buy too.' },
    { x: 16, y: 0, w: 7, h: 6, name: 'the shipyard', says: "STERN'S SHIPYARD. Something big is being built in there. They say it can dive." },
    { x: 6, y: 2, w: 4, h: 4, name: 'the house', says: 'It smells of salt and fresh paint.' },
    { x: 11, y: 2, w: 4, h: 4, name: 'the house', says: 'NAME RATER. "Out. Your name is fine."' },
    { x: 6, y: 14, w: 2, h: 2, name: 'the Wailmer', says: 'WAILMER: Waaail! It swims beside every ship that leaves, and it always wins.' },
    { x: 2, y: 9, name: 'the sign', says: "CAPTAIN STERN'S PURSE hangs here. Please count it before you go shopping." },
    { x: 16, y: 14, w: 3, h: 3, name: 'the ship', says: 'It is loaded and ready. Only the supplies are missing.' },
  ],
  people: [
    { who: 'stern', isMain: true, x: 20, y: 15, facing: 'right', says: [
      'Ahoy! I sail at noon and need supplies! The sign where you came in says what my purse holds.',
      'Buy whatever the purse can still pay for, in the order you walk by. I am not picky. I am late.',
    ] },
    { who: 'shopkeeper', isMain: true, x: 12, y: 11, facing: 'up', says: [
      'Keep a running total! It starts at 0, and only grows when you buy. Would this price still fit?',
      '<= means: at most. If the purse is empty after it, that is still fine with me!',
    ] },
    { who: 'grandma', x: 8, y: 11, facing: 'up', says: [
      'Each price was less than my money, so I bought it all... At the last stall my purse was empty!',
      'Looking is free, dear. I have been looking since breakfast.',
    ] },
    { who: 'tinyBoy', x: 16, y: 11, facing: 'down', says: [
      'Look at that ship! Is there a submarine under it?',
      'The people in blue stripes asked me about it too. They did not say please.',
    ] },
  ],
  ...layout(DAYS[0]),
  vary: random => layout(pick(random, DAYS)),
};
