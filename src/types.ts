export type Direction = 'up' | 'down' | 'left' | 'right';

/** Who you play as: the boy or the girl. Each region says how they look there. */
export type Player = 'red' | 'leaf';

export interface Position {
  x: number;
  y: number;
}
