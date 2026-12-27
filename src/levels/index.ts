import { same } from '../engine/map';
import { Position } from '../types';
import { LevelConfig, Place } from './types';
import { palletTown } from './palletTown';
import { level1 } from './level1';
import { level2 } from './level2';
import { level3 } from './level3';
import { level4 } from './level4';
import { level5 } from './level5';
import { level6 } from './level6';
import { level7 } from './level7';
import { level8 } from './level8';
import { level9 } from './level9';

export * from './types';

/** The towns that teach something, in play order. */
export const LEVELS: LevelConfig[] = [level1, level2, level3, level4, level5, level6, level7, level8, level9];

/** Every town on the map. Pallet Town comes first, so a level's place here is also its number. */
export const PLACES: Place[] = [palletTown, ...LEVELS];

const replaced = <T extends Position>(all: T[] = [], by: T[] = []): T[] => all.map(one => by.find(p => same(p, one)) || one);

/** The practice round of each town, with the same numbers as PLACES. Pallet Town has none, so there it is just the town. */
export const ROUNDS: Place[] = PLACES.map(({ practice, ...town }) => practice ? {
  ...town,
  ...practice,
  people: replaced(town.people, practice.people),
  sights: replaced(town.sights, practice.sights),
  page: undefined,
  starLines: undefined,
  isPractice: true,
} : town);

/** The levels with a gym. Lavender Town gives a flute instead of a badge. */
export const GYMS = LEVELS.filter(level => !level.badge.isItem);
