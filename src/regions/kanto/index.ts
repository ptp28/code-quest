import { makeRegion } from '../makeRegion';
import { level1 } from './level1';
import { level10 } from './level10';
import { level2 } from './level2';
import { level3 } from './level3';
import { level4 } from './level4';
import { level5 } from './level5';
import { level6 } from './level6';
import { level7 } from './level7';
import { level8 } from './level8';
import { level9 } from './level9';
import { palletTown } from './palletTown';
import { routes } from './routes';
import { story } from './story';

export const kanto = makeRegion({
  name: 'Kanto',
  heroes: {
    red: { name: 'RED', portrait: 'portrait-red.png', walk: 'red.png', victory: 'victory.gif' },
    leaf: { name: 'LEAF', portrait: 'portrait-leaf.png', walk: 'leaf.png', victory: 'victory-leaf.png' },
  },
  story,
  home: palletTown,
  levels: [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10],
  routes,
});
