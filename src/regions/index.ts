import { hoenn } from './hoenn';
import { kanto } from './kanto';
import { Region } from './types';

export * from './types';

/** The regions one can play. */
export const REGIONS: Region[] = [kanto, hoenn];
