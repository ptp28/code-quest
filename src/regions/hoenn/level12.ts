import { SpriteName } from '../../sprites/atlas';
import { shuffled } from '../layout';
import { Item, LevelConfig, Place } from '../types';

const START = { x: 2, y: 3 };
const AISLE = 9;
const STOPS = [4, 6, 8, 10, 12];
const GOODS: SpriteName[] = ['candy', 'lemon', 'sunglasses', 'milk', 'spoon', 'egg', 'magnet'];

/** What stands where on the counter, and the list: two or three of these, never in the order of the counter. */
const layout = (random: () => number): Pick<Place, 'items' | 'duds' | 'notes'> => {
  const counter = shuffled(random, GOODS).slice(0, STOPS.length);
  const wanted = shuffled(random, counter).slice(0, random() < 0.5 ? 2 : 3);
  const places = wanted.map(good => counter.indexOf(good));
  const list = places.every((place, i) => !i || place > places[i - 1]) ? wanted.reverse() : wanted;
  const items: Item[] = counter.map((sprite, i) => ({ x: STOPS[i], y: AISLE, sprite, up: 20 }));
  return {
    items: items.filter(({ sprite }) => list.includes(sprite!)),
    duds: { at: items.filter(({ sprite }) => !list.includes(sprite!)), says: 'That is not on your list! Ask list.includes() before you pick something up.' },
    notes: [{ ...START, says: list }, ...counter.map((says, i) => ({ x: STOPS[i], y: AISLE, says }))],
  };
};

export const level12: LevelConfig = {
  name: 'Lilycove City',
  concept: 'Is it on the list?',
  intro: 'The department store has moved everything again! Your shopping list hangs by the lift. Take what is on it, and nothing else.',
  hints: [
    "read() by the lift gives your list. Then it is 6 steps down to the counter, and there is something to read every 2 steps.",
    'list.includes(name) answers with yes or no: is this name in the list?',
    'So in the loop: if (list.includes(read())) { pickUp() }. All the rest stays on the counter.',
    'After the fifth thing go 2 more steps to the right, and 5 up to the counter with the badge.',
  ],
  start: START,
  goal: { x: 14, y: 4 },
  badge: { name: 'Revive', sprite: 'revive.png', isItem: true },
  victory: "CLERK: Nothing missing! A REVIVE, and page 12. ARCHIE of TEAM AQUA is off to wake KYOGRE, the giant of the sea! Quick, to MOSSDEEP CITY!",
  page: {
    idea: 'IS IT IN THERE?',
    teacher: 'THE CLERK',
    says: 'includes() looks through the whole list for you, and answers true or false. So you can put it straight into an if.',
    caption: 'true, and then false:',
    example: ["const bag = ['TEA', 'ROPE']", "console.log(bag.includes('TEA'))", "console.log(bag.includes('POTION'))"].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const list = read()
walk('down', 6)
walk('right', 2)
console.log(list, read())
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
const list = read()
walk('down', 6)
for (let i = 0; i < 5; i++) {
  walk('right', 2)
  if (list.includes(read())) {
    pickUp()
  }
}
walk('right', 2)
walk('up', 5)
collectBadge()`,
  starLines: 16,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'pickUp', 'collectBadge'],
  snippets: ['for', 'if'],
  scenery: 'lilycove',
  map: [
    '################',
    '################',
    '################',
    '.B.BBBBBBBBBBB..',
    '...BBBBBBBBBBB..',
    '...BBBBBBBBBBB..',
    '...BBBBBBBBBBB.B',
    '...BBBBBBBBBBB..',
    '...BBBBBBBBBBB..',
    '................',
    'B......_..._...B',
  ],
  itemName: 'thing from the list',
  found: 'Into the bag!',
  barriers: [{
    at: [{ x: 14, y: 6 }],
    person: { who: 'archie', facing: 'up' },
    says: 'ARCHIE: Forty dolls for TEAM AQUA! No, fifty! You can wait, or finish your own list first.',
    opens: "ARCHIE: Keep your dolls! I have BIRCH's notes about the sea, and they tell me how to wake KYOGRE! He leaves the till.",
  }],
  sights: [
    { x: 1, y: 3, name: 'the shopping list', says: 'YOUR SHOPPING LIST. read() it from the tile in front of the lift.' },
    { x: 1, y: 0, w: 2, h: 3, name: 'the lift', says: 'FIFTH FLOOR: this and that. The music in here has only one tune.' },
    { x: 13, y: 4, name: 'the till', says: 'It rings every time, even when nobody touches it.' },
    { x: 14, y: 0, w: 2, h: 3, name: 'the stairs', says: 'Up to the roof. There is a vending machine, and a sale on Sundays.' },
    { x: 6, y: 0, w: 5, h: 2, name: 'the windows', says: 'From up here you can see the sea. Something large and blue is moving in the bay.' },
    { x: 15, y: 6, name: 'the plant', says: 'A plant. Price tag: "Not for sale. I live here."' },
  ],
  people: [
    { who: 'aqua', x: 11, y: 10, facing: 'up', says: [
      'That is ARCHIE at the till, our boss! TEAM AQUA wants more sea. And dolls, for the submarine. It is lonely down there.',
      "The boss found PROF. BIRCH's notes about the sea. MAXIE has those about the land, and they do not speak.",
    ] },
    { who: 'clerk', isMain: true, x: 12, y: 5, facing: 'right', says: [
      'Welcome to the top floor! Your shopping list hangs by the lift. Bring me all of it, and nothing else.',
      'Our hundredth customer today gets a present. We are at ninety-nine. No pressure.',
    ] },
    { who: 'shopkeeper', x: 8, y: 6, facing: 'down', says: [
      "We put our goods in a new place every day. Don't trust the place, trust the name.",
      'Yesterday the milk was here. Today it is a magnet. Nobody has complained about the coffee yet.',
    ] },
    { who: 'schoolGirl', isMain: true, x: 7, y: 10, facing: 'up', says: [
      'At every shelf I ask: is this on my list? That is all includes() does.',
      'I went shopping without a list once. I now own four pairs of sunglasses.',
    ] },
  ],
  ...layout(() => 0.4),
  vary: layout,
};
