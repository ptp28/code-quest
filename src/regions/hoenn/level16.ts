import { same } from '../../engine/map';
import { Direction, Position } from '../../types';
import { SpriteName } from '../../sprites/atlas';
import { area, follow, pick, ways, withTiles } from '../layout';
import { LevelConfig, Place } from '../types';

const NUGGETS = [4, 6, 8, 10].map(x => ({ x, y: 4 }));
/** Where Phoebe's first mat and Drake's way begin. */
const [MATS, DRAKE] = [{ x: 12, y: 10 }, { x: 15, y: 19 }];
const COLOURS = ['orange', 'blue', 'pink', 'green'];

const MAP = [
  '#########################',
  '#########################',
  '#########################',
  '#......_......###########',
  '#.............###########',
  '#.............###########',
  '############.######.#####',
  '############.######.#####',
  '############.######.#####',
  '#......_......#####.#####',
  '#.............#####.#####',
  '#.............#####.#####',
  '#.............#####.#####',
  '##.################.#####',
  '##.############.........#',
  '##.############......._.#',
  '#..........._.#.........#',
  '#.............#.........#',
  '#.............#.........#',
  '#.......................#',
  '#########################',
];

/** What one run asks for in each of the four rooms. */
interface Day {
  /** Sidney: a number for each nugget. */
  numbers: number[];
  /** Phoebe: which way orange, blue, pink and green mean, and the way from mat to mat. */
  means: string;
  mats: string;
  /** Glacia: how many steps to the ice. */
  steps: number;
  /** Drake: the way past the rocks. */
  trail: string;
}

const DAYS: Day[] = [
  { numbers: [12, 18, 7, 20], means: 'L D U R', mats: 'L D L U L2 D L', steps: 6, trail: 'R2 U3 R D R U3' },
  { numbers: [14, 8, 24, 9], means: 'D R L U', mats: 'D L3 U L D L', steps: 4, trail: 'U R2 U2 R2 U2' },
  { numbers: [16, 21, 10, 6], means: 'U L R D', mats: 'L2 D L U L2 D', steps: 7, trail: 'U3 R2 D2 R2 U4' },
  { numbers: [5, 28, 22, 32], means: 'R U D L', mats: 'L D L2 U L2 D', steps: 3, trail: 'R5 U3 L U2' },
  { numbers: [30, 15, 36, 26], means: 'L U R D', mats: 'D L U L2 D L2', steps: 5, trail: 'R U2 R2 U2 R U' },
  { numbers: [40, 4, 11, 34], means: 'D L U R', mats: 'L2 D L2 U L D', steps: 8, trail: 'R3 U2 R2 U2 L U' },
];

/** A rock straight ahead wherever the way turns, so that only Drake's list leads past them. */
function rocksAlong(trail: Direction[]): Position[] {
  const path = follow(DRAKE, trail);
  const rocks: Position[] = [];
  trail.forEach((way, i) => {
    if (!i || way === trail[i - 1]) return;
    const [, rock] = follow(path[i], [trail[i - 1]]);
    const isInRoom = rock.x >= 15 && rock.x <= 23 && rock.y >= 14 && rock.y <= 19;
    if (isInRoom && ![...path, ...rocks].some(p => same(p, rock))) rocks.push(rock);
  });
  return rocks;
}

const layout = ({ numbers, means, mats, steps, trail }: Day): Pick<Place, 'map' | 'items' | 'duds' | 'buildings' | 'mats' | 'barriers' | 'ice' | 'notes'> => {
  const isReal = (i: number) => numbers[i] % 4 === 0;
  const nuggets = NUGGETS.map(at => ({ ...at, sprite: 'nugget' as const }));

  const [turns, legs] = [ways(means), ways(mats)];
  const path = follow(MATS, legs, 2);
  const marks = legs.map((way, i) => ({ ...path[i], says: COLOURS[turns.indexOf(way)] }));
  const gaps = legs.flatMap((way, i) => (way === 'up' || way === 'down' ? [path[i].x] : []));
  const graves = area(1, 11, 13, 1).filter(({ x }) => !gaps.includes(x));

  const ice = area(2 + steps, 17, 12 - steps, 3);
  const blocks = area(1 + steps, 17, 1, 3);
  const rocks = rocksAlong(ways(trail));
  return {
    map: withTiles(withTiles(withTiles(MAP, graves, 'X'), blocks, 'I'), rocks, 'R'),
    items: nuggets.filter((_, i) => isReal(i)),
    duds: { at: nuggets.filter((_, i) => !isReal(i)), says: "Fool's gold! It crumbles in your hand. Only numbers that 4 divides exactly are real." },
    buildings: [
      ...graves.map(p => ({ ...p, sprite: 'grave' as const })),
      ...blocks.map(p => ({ ...p, sprite: 'iceBlock' as const })),
      ...rocks.map(p => ({ ...p, sprite: 'boulder' as const })),
    ],
    mats: [
      ...marks.map(({ x, y, says }) => ({ x: x - 0.25, y: y - 0.25, sprite: `mat${says[0].toUpperCase()}${says.slice(1)}` as SpriteName })),
      ...ice.map(p => ({ ...p, sprite: p.y === 17 ? 'iceTop' as const : 'ice' as const })),
    ],
    barriers: [
      {
        at: [{ x: 12, y: 7 }],
        person: { who: 'poochyena', facing: 'down' },
        says: 'POOCHYENA: Grr! It only moves when SIDNEY has all the real nuggets.',
        opens: 'POOCHYENA wags its tail, and makes way.',
      },
      {
        at: [{ x: 14, y: 19 }],
        sprite: 'iceBlock',
        ice,
        says: 'A block of ice closes the doorway. It only melts when you have stepped on all of the ice.',
        opens: 'Every tile! The block of ice melts away.',
      },
    ],
    ice,
    notes: [
      ...NUGGETS.map((at, i) => ({ ...at, says: numbers[i] })),
      { x: 12, y: 9, says: Object.fromEntries(COLOURS.map((colour, i) => [colour, turns[i]])) },
      ...marks,
      { x: 2, y: 16, says: { steps, width: 12 - steps } },
      { ...DRAKE, says: ways(trail) },
    ],
  };
};

export const level16: LevelConfig = {
  name: 'Ever Grande City',
  concept: 'Everything together',
  intro: 'The POKéMON LEAGUE! Four rooms, four ideas you know. read() in each. Write one part, run it, then the next.',
  hints: [
    'SIDNEY: the nuggets lie 2 steps apart. Real ones have read() % 4 === 0. Then 2 to the right, and 5 down.',
    'PHOEBE: read() the table just inside her room, take a step down, and look up 8 mats: walk(turn[read()], 2). Then 4 down.',
    'GLACIA: const ice = read() at the end of the passage. ice.steps right, then 3 rows: one down, ice.width - 1 along, turn round. Then 2 right.',
    "DRAKE: read() behind the ice gives the whole way: for (const next of read()) { move(next) }. The Champion waits 8 steps up.",
  ],
  start: { x: 2, y: 4 },
  goal: { x: 19, y: 6 },
  badge: { name: "King's Rock", sprite: 'kings-rock.png', isItem: true },
  victory: "STEVEN: A remainder, a table, a sweep and a list, all in one program. That's the last page. You are the Champion of HOENN!",
  page: {
    idea: 'PIECE BY PIECE',
    teacher: 'STEVEN',
    says: 'Small parts hand things on: what one gives, the next one uses. Keep each part small. Every long journey is a few short ones in a row.',
    caption: 'Two small parts, joined below:',
    example: ['function half(n) { return n / 2 }', "function shout(t) { return t + '!' }", "console.log(shout('It is ' + half(8)))"].join('\n'),
  },
  starter: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
// Sidney
walk('right', 2)
console.log(read())
`,
  solution: `function walk(way, steps) {
  for (let i = 0; i < steps; i++) {
    move(way)
  }
}
// Sidney
for (let i = 0; i < 4; i++) {
  walk('right', 2)
  if (read() % 4 === 0) { pickUp() }
}
walk('right', 2)
walk('down', 5)
// Phoebe
const turn = read()
moveDown()
for (let i = 0; i < 8; i++) {
  walk(turn[read()], 2)
}
walk('down', 4)
// Glacia
const ice = read()
walk('right', ice.steps)
let way = 'right'
for (let row = 0; row < 3; row++) {
  moveDown()
  walk(way, ice.width - 1)
  if (way === 'right') { way = 'left' } else { way = 'right' }
}
walk('right', 2)
// Drake
for (const next of read()) { move(next) }
// The Champion
walk('up', 8)
collectBadge()`,
  starLines: 29,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'pickUp', 'collectBadge'],
  snippets: ['for', 'for of', 'if'],
  scenery: 'ever_grande',
  itemName: 'nugget',
  sights: [
    { x: 1, y: 0, w: 3, h: 3, name: 'the entrance', says: 'POKéMON LEAGUE. You came in here. It looks smaller from the inside.' },
    { x: 15, y: 0, w: 9, h: 6, name: "the Champion's hall", says: 'There is a wall with the names of all Champions. The last line is still empty.' },
  ],
  people: [
    { who: 'sidney', isMain: true, x: 7, y: 3, facing: 'down', says: [
      "SIDNEY: Fool's gold, mostly! Only numbers that 4 divides exactly are real. Bring all of those, and POOCHYENA moves.",
      'SIDNEY: WATTSON does the same with 3. I took 4. I am one better.',
    ] },
    { who: 'phoebe', isMain: true, x: 7, y: 9, facing: 'down', says: [
      'PHOEBE: read() my table just inside my room: it says which way each colour means. Then follow my mats, two steps each time.',
      'PHOEBE: The ghosts say hello. They also say your shoelace is undone.',
    ] },
    { who: 'glacia', isMain: true, x: 12, y: 16, facing: 'down', says: [
      'GLACIA: read() my card where the passage ends. Then step on all of my ice, no tile twice: three rows, there and back and there.',
      'GLACIA: I came from far away for the warm weather. Then I built this. Do not ask.',
    ] },
    { who: 'drake', isMain: true, x: 22, y: 15, facing: 'left', says: [
      'DRAKE: read() my list as you leave the ice, and follow every word. Skip one, and you hit the rocks! After that, just go up.',
      'DRAKE: I have sailed all the seas of HOENN. The rocks in here are my favourites. They stay where they are.',
    ] },
    { who: 'steven', isMain: true, x: 20, y: 6, facing: 'left', says: [
      'STEVEN: You came for the last page? Four rooms, four ideas you know. Write one part, run it, then write the next.',
      'STEVEN: DEWFORD, MOSSDEEP, and now here. No, I did not follow you. You followed me.',
    ] },
  ],
  ...layout(DAYS[0]),
  vary: random => layout(pick(random, DAYS)),
};
