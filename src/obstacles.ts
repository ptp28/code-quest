import { Position } from './types';

// Centralized obstacle definitions. Update this file to change obstacle layout.
export const obstaclePositions: Position[] = [
  // Trees
  { x: 2, y: 1 },
  { x: 6, y: 3 },
  { x: 4, y: 6 },
  { x: 8, y: 2 },
  { x: 3, y: 8 },
  // Flowers
  { x: 3, y: 2 },
  { x: 6, y: 5 },
  { x: 1, y: 7 },
  { x: 8, y: 3 },
  // Rocks
  { x: 7, y: 7 },
  { x: 1, y: 5 },
  // River (y=4)
  { x: 0, y: 4 },
  { x: 1, y: 4 },
  { x: 2, y: 4 },
  { x: 3, y: 4 },
  { x: 4, y: 4 },
  { x: 5, y: 4 },
  { x: 6, y: 4 },
  { x: 7, y: 4 },
  { x: 8, y: 4 },
  { x: 9, y: 4 }
];

const obstacleKey = (p: Position): string => `${p.x},${p.y}`;
export const obstacleSet: Set<string> = new Set(obstaclePositions.map(obstacleKey));
export const isObstacle = (p: Position): boolean => obstacleSet.has(obstacleKey(p));


