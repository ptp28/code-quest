import { makeRegion } from '../makeRegion';
import { level1 } from './level1';
import { level2 } from './level2';
import { level3 } from './level3';
import { level4 } from './level4';
import { level5 } from './level5';
import { level6 } from './level6';
import { level7 } from './level7';
import { level8 } from './level8';
import { level9 } from './level9';
import { level10 } from './level10';
import { level11 } from './level11';
import { level12 } from './level12';
import { level13 } from './level13';
import { level14 } from './level14';
import { level15 } from './level15';
import { level16 } from './level16';
import { littleroot } from './littleroot';
import { routes } from './routes';
import { story } from './story';

export const hoenn = makeRegion({
  name: 'Hoenn',
  heroes: {
    red: { name: 'BRENDAN', portrait: 'portrait-brendan.png', walk: 'brendan.png', victory: 'victory-brendan.png', rival: 'may' },
    leaf: { name: 'MAY', portrait: 'portrait-may.png', walk: 'may.png', victory: 'victory-may.png', rival: 'brendan' },
  },
  story,
  tunes: { item: 'hoennItem', gift: 'hoennGift', badge: 'hoennBadge' },
  home: littleroot,
  levels: [
    level1, level2, level3, level4, level5, level6, level7, level8,
    level9, level10, level11, level12, level13, level14, level15, level16,
  ],
  routes,
});
