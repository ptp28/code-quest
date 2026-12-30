import { same } from '../engine/map';
import { Position } from '../types';
import { Place, Region } from './types';

const replaced = <T extends Position>(all: T[] = [], by: T[] = []): T[] => all.map(one => by.find(p => same(p, one)) || one);

/** Puts a region together from its towns and routes. */
export function makeRegion({ home, ...region }: Omit<Region, 'places' | 'rounds' | 'gyms'> & { home: Place }): Region {
  const places = [home, ...region.levels];
  return {
    ...region,
    places,
    rounds: places.map(({ practice, ...town }) => practice ? {
      ...town,
      ...practice,
      people: replaced(town.people, practice.people),
      sights: replaced(town.sights, practice.sights),
      page: undefined,
      starLines: undefined,
      isPractice: true,
    } : town),
    gyms: region.levels.filter(level => !level.badge.isItem),
  };
}
