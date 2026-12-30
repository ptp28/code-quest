import { Position } from '../../types';
import { area, pick, withTiles } from '../layout';
import { LevelConfig, Place } from '../types';

/** The first and last column of each floor, from the bottom up. Together the floors are always 9 rows high. */
const ROOMS = [[10, 13], [8, 15], [6, 15]];
const LEAST_WIDTH = [3, 4, 7];
const HEIGHTS = [[2, 3, 4], [3, 3, 3]];
const [ENTRANCE, EXIT, BOTTOM] = [10, 15, 18];

/** The ice of one floor. One comes in at a corner of it, and leaves above the column `out`. */
interface Floor extends Position {
  side: 'left' | 'right';
  width: number;
  height: number;
  from: number;
  out: number;
}

/**
 * Every way to lay out the floors. One goes up a row at each end, so after an odd number of rows one is in the opposite corner,
 * and after an even one above where one began. There the next floor begins. Each floor has more ice than the one before.
 */
function allFloors(heights: number[], done: Floor[] = []): Floor[][] {
  const n = done.length;
  const from = n ? done[n - 1].out : ENTRANCE;
  if (n === ROOMS.length) return from === EXIT ? [done] : [];
  const [first, last] = ROOMS[n];
  const height = heights[n];
  const bottom = n ? done[n - 1].y - 3 : BOTTOM;
  const found: Floor[][] = [];
  for (let width = LEAST_WIDTH[n]; width <= last - first + 1; width++) {
    (['right', 'left'] as const).forEach(side => {
      const far = from + (width - 1) * (side === 'right' ? 1 : -1);
      if (far < first || far > last || (n && width * height <= done[n - 1].width * done[n - 1].height)) return;
      const out = height % 2 ? far : from;
      found.push(...allFloors(heights, [...done, { side, width, height, x: Math.min(from, far), y: bottom - height + 1, from, out }]));
    });
  }
  return found;
}

/** The blocks of ice that fill the rest of each room. */
const blocksIn = (floors: Floor[]): Position[] => floors.flatMap(({ x, y, width, height }, n) =>
  area(ROOMS[n][0], y, ROOMS[n][1] - ROOMS[n][0] + 1, height).filter(p => p.x < x || p.x >= x + width));

const LAYOUTS = HEIGHTS.flatMap(heights => allFloors(heights)).filter(floors => blocksIn(floors).length <= 18);

const layout = (floors: Floor[]): Pick<Place, 'map' | 'scenery' | 'buildings' | 'mats' | 'barriers' | 'ice' | 'notes'> => {
  const blocks = blocksIn(floors);
  const iceOf = ({ x, y, width, height }: Floor) => area(x, y, width, height);
  const ice = floors.flatMap(iceOf);
  const paths = [{ x: ENTRANCE, y: 20 }, { x: ENTRANCE, y: 19 }, { x: EXIT, y: 3 }, ...floors.flatMap(({ out, y }) => area(out, y - 2, 1, 2))];
  return {
    map: withTiles(withTiles(Array<string>(21).fill('#'.repeat(22)), [...ice, ...paths], '.'), blocks, 'I'),
    scenery: floors[0].height === 2 ? 'sootopolis_low' : 'sootopolis_high',
    buildings: blocks.map(p => ({ ...p, sprite: 'iceBlock' })),
    mats: floors.map(({ out, y }) => ({ x: out - 0.5, y: y - 2, sprite: 'iceStairs' })),
    barriers: floors.map(floor => ({
      at: [{ x: floor.out, y: floor.y - 1 }],
      sprite: 'iceBlock',
      ice: iceOf(floor),
      says: 'A block of ice closes the way up. It only melts when you have stepped on every tile of this floor.',
      opens: 'Every tile! The block of ice melts away.',
    })),
    ice,
    notes: floors.map(({ from, y, side, width, height }) => ({ x: from, y: y + height - 1, says: { side, width, height } })),
  };
};

/** Two in the pools beside the ice, until the town is won. In the practice round they have gone home. */
const fight = (floors: Floor[]): ReturnType<typeof layout> => {
  const rest = layout(floors);
  return { ...rest, buildings: [...(rest.buildings || []), { x: 0, y: 5, sprite: 'groudon' }, { x: 19, y: 10, sprite: 'kyogre' }] };
};

const noCards = (floors: Floor[]): Partial<Place> => ({ ...layout(floors), notes: undefined });

export const level15: LevelConfig = {
  name: 'Sootopolis City',
  concept: 'Loops in loops',
  intro: 'RAYQUAZA wakes when all the ice has rung! 3 floors: step on every tile once, row by row. The first tile of each floor says how: read().',
  hints: [
    'One row: move(side) as long as it is wide. You already stand on the first tile, so it is width - 1 steps.',
    "Then moveUp() and turn round: if (side === 'left') { side = 'right' } else { side = 'left' }.",
    'Do that for every row: a loop over the rows, and in it a loop over the steps. Put it all into function sweep(side, width, height).',
    'The last moveUp() takes you off the ice. 2 more, and you are on the next floor. After the third, 2 more lead to the badge.',
  ],
  start: { x: ENTRANCE, y: 20 },
  goal: { x: EXIT, y: 3 },
  badge: { name: 'Rain Badge', sprite: '24.png' },
  victory: "JUAN: Magnifique! All my ice rang, and RAYQUAZA came down! Look, those two are quiet as lambs. Page 15! Now, on to EVER GRANDE CITY!",
  page: {
    idea: 'LOOPS IN LOOPS',
    teacher: 'JUAN',
    says: 'A loop may live inside another. For each round of the outer one, the inner one runs from start to end. Rows and steps, like a dance.',
    caption: 'Two rows, and three stars in each:',
    example: ['for (let row = 0; row < 2; row++) {', "  let line = ''", "  for (let i = 0; i < 3; i++) line += '*'", '  console.log(line)', '}'].join('\n'),
  },
  starter: '// Two steps onto the ice\nmoveUp()\nmoveUp()\nconst floor = read()\nconsole.log(floor)\n',
  solution: `function sweep(side, width, height) {
  for (let row = 0; row < height; row++) {
    for (let i = 1; i < width; i++) {
      move(side)
    }
    moveUp()
    if (side === 'left') {
      side = 'right'
    } else {
      side = 'left'
    }
  }
}
for (let i = 0; i < 3; i++) {
  moveUp()
  moveUp()
  const floor = read()
  sweep(floor.side, floor.width, floor.height)
}
moveUp()
moveUp()
collectBadge()`,
  starLines: 22,
  commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'read', 'collectBadge'],
  snippets: ['for', 'function', 'if'],
  otherSceneries: ['sootopolis_low', 'sootopolis_high'],
  sights: [
    { x: 1, y: 6, w: 2, h: 2, name: 'Groudon', says: 'GROUDON: Groaaar! The pool around it has boiled dry. Now it looks at the ice.' },
    { x: 19, y: 10, w: 2, h: 2, name: 'Kyogre', says: 'KYOGRE: Gyaaas! It rains harder every time it looks at GROUDON.' },
    { x: 13, y: 0, w: 5, h: 2, name: "Juan's place", says: 'SOOTOPOLIS CITY GYM. Leader: JUAN, the GYM LEADER with the beauty of pure water!' },
    { x: 5, y: 0, w: 2, h: 3, name: 'the waterfall', says: 'Rain water from the crater. There is more of it every hour. JUAN calls it generous.' },
    { x: 9, y: 0, w: 2, h: 3, name: 'the waterfall', says: 'Somebody has set up a small sign: "Please do not applaud the water. It gets faster."' },
  ],
  people: [
    { who: 'juan', isMain: true, x: 15, y: 2, facing: 'down', says: [
      'My ice holds you once, and only once. Cross three floors without missing a tile, if you can!',
      'You may also fall. But please, fall with elegance.',
    ] },
    { who: 'wallace', isMain: true, x: 11, y: 3, facing: 'down', says: [
      'WALLACE: Each floor begins in a corner. Set out towards the open side, and turn around at every wall.',
      'WALLACE: RAYQUAZA sleeps on the SKY PILLAR. When the ice of all three floors rings, it hears. Then those two had better behave.',
    ] },
    { who: 'archie', x: 7, y: 3, facing: 'right', says: [
      'ARCHIE: I woke KYOGRE, and it rains and rains! More sea, as I wanted. ...My boots are full of it, MAXIE.',
      "ARCHIE: BIRCH's notes about the sea told me how to wake KYOGRE. How to stop it? Not a word! What do yours say, MAXIE?",
    ] },
    { who: 'maxie', x: 8, y: 3, facing: 'left', says: [
      'MAXIE: I woke GROUDON, and it dries up everything. Even my tea! ...Hm. Perhaps one needs some of each, ARCHIE.',
      'MAXIE: Mine are about the land, and his about the sea. Neither of us has a page about the sky. ...Somebody ought to look up.',
    ] },
  ],
  finale: [{ x: 18, y: 0, sprite: 'rayquaza' }],
  ...fight(LAYOUTS[0]),
  vary: random => fight(pick(random, LAYOUTS)),
  practice: {
    concept: 'Feel for the walls',
    intro: 'JUAN: No cards this time! Blocks of ice stand where a row ends. canMove() feels them, and that is all you need.',
    hints: [
      "On the first tile only one side is open: let side = 'left', and if canMove('right'), then side = 'right'.",
      'One row: while (canMove(side)) move(side). Then moveUp(), and turn round.',
      'And when is the floor done? When you came up and cannot go on to the side: while (canMove(side)) around it all.',
    ],
    ...noCards(LAYOUTS[0]),
    vary: random => noCards(pick(random, LAYOUTS)),
    commands: ['moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'canMove', 'collectBadge'],
    snippets: ['while', 'if'],
    people: [
      { who: 'wallace', isMain: true, x: 11, y: 3, facing: 'down', says: ['WALLACE: Close your eyes and feel for the wall. JUAN says that is art. I say it is cold.'] },
      { who: 'archie', x: 7, y: 3, facing: 'right', says: ['ARCHIE: KYOGRE has gone back to the deep sea. I waved. My boots are nearly dry.'] },
      { who: 'maxie', x: 8, y: 3, facing: 'left', says: ['MAXIE: ARCHIE and I have agreed on the weather: some of each. We are still discussing the chairs.'] },
    ],
    finale: undefined,
    sights: [
      { x: 1, y: 6, w: 2, h: 2, name: 'the empty pool', says: 'The floor is still warm. GROUDON sleeps under MT. CHIMNEY again.' },
      { x: 19, y: 10, w: 2, h: 2, name: 'the empty pool', says: 'A single blue scale lies here. KYOGRE sleeps at the bottom of the sea.' },
    ],
    starter: "// Which side is open?\nmoveUp()\nmoveUp()\nconsole.log(canMove('left'), canMove('right'))\n",
    solution: `for (let i = 0; i < 3; i++) {
  moveUp()
  moveUp()
  let side = 'left'
  if (canMove('right')) {
    side = 'right'
  }
  while (canMove(side)) {
    while (canMove(side)) {
      move(side)
    }
    moveUp()
    if (side === 'left') {
      side = 'right'
    } else {
      side = 'left'
    }
  }
}
moveUp()
moveUp()
collectBadge()`,
    victory: 'JUAN: Without a single number! You danced over my ice as if it had told you the way. Encore! ...No? A pity.',
  },
};
