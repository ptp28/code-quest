import { Position } from './types';

export const GRID_SIZE = 10;
export const CELL_SIZE = 50; // px
export const RIVER_ROW = 4;
export const ANIMATION_DELAY_MS = 300;

export const portalConfig: { entrance: Position; exit: Position } = {
  entrance: { x: 2, y: 0 },
  exit: { x: 2, y: 6 }
};

export const Z = {
  river: 2,
  debugGrid: 5,
  obstacleOverlay: 7,
  portals: 8,
  character: 10,
} as const;


