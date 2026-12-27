import { ATLAS, PEOPLE, SpriteName } from '../sprites/atlas';
import { key } from '../engine/map';
import { GameState } from '../engine/types';
import { Place } from '../levels';
import { Direction, Position } from '../types';

// Everything is drawn at the Game Boy Advance's native 16px tile size, then the
// whole canvas is scaled up with CSS so every pixel stays square.
export const TILE = 16;

const ROW: Record<Direction, number> = { down: 0, left: 1, right: 2, up: 3 };

export interface Sprites {
  world: HTMLImageElement;
  people: HTMLImageElement;
  walk: HTMLImageElement;
  victory: HTMLImageElement;
  badges: Record<string, HTMLCanvasElement>;
  /** The painted background of each level, by its `scenery` name. */
  scenery: Record<string, HTMLImageElement>;
}

export interface Actor extends Position {
  /** 0 standing, 1 and 2 stepping. */
  frame: number;
  facing: Direction;
}

/** Draws a piece of world.png with its top left corner at a pixel position. */
function drawSprite(ctx: CanvasRenderingContext2D, world: HTMLImageElement, name: SpriteName, x: number, y: number) {
  const [sx, sy, w, h] = ATLAS[name];
  ctx.drawImage(world, sx, sy, w, h, x, y, w, h);
}

/** Draws the parts of a level that do not move: its painted scenery, and what each run may change. */
export function drawBackground(ctx: CanvasRenderingContext2D, { world, scenery }: Sprites, level: Place, gateOpen: boolean) {
  const sprite = (name: SpriteName, x: number, y: number) => drawSprite(ctx, world, name, x * TILE, y * TILE);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(scenery[level.scenery], 0, 0);

  const tiles: Record<string, SpriteName> = { '=': 'rug', '^': 'up', v: 'down', '<': 'left', '>': 'right', ...(!gateOpen && { G: 'beam' }) };
  level.map.forEach((row, y) => row.split('').forEach((char, x) => {
    if (tiles[char]) sprite(tiles[char], x, y);
  }));
  (level.buildings || []).forEach(b => sprite(b.sprite, b.x, b.y));
  (level.portals || []).forEach(pair => pair.forEach(p => sprite(level.portalStyle || 'cave', p.x, p.y)));
  (level.quizzes || []).forEach(q => {
    sprite('smile', q.yes.x, q.yes.y);
    sprite('cross', q.no.x, q.no.y);
  });
}

/** Draws one animation frame on top of the ready-made background. */
export function drawActors(
  ctx: CanvasRenderingContext2D,
  background: HTMLCanvasElement,
  sprites: Sprites,
  level: Place,
  state: GameState,
  actor: Actor,
  /** Counts up twice a second, for things that keep moving on their own. */
  beat: number,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(background, 0, 0);

  const { world, people, walk, victory, badges } = sprites;
  const shadow = (x: number, y: number) => {
    ctx.globalAlpha = 0.25;
    drawSprite(ctx, world, 'shadow', x * TILE, y * TILE);
    ctx.globalAlpha = 1;
  };

  (level.items || []).forEach(item => {
    if (!state.items.includes(key(item))) drawSprite(ctx, world, 'ball', item.x * TILE, item.y * TILE);
  });

  const bob = (beat % 2) * 2;
  if (level.gift && !state.hasGift) drawSprite(ctx, world, 'flute', level.gift.x * TILE - 3, level.gift.y * TILE + 1 - bob);
  if (level.sleeper && !state.isAwake) drawSprite(ctx, world, 'snorlax', level.sleeper.x * TILE, level.sleeper.y * TILE);

  const drawPerson = (p: NonNullable<Place['people']>[number]) => {
    shadow(p.x, p.y);
    ctx.drawImage(people, PEOPLE[p.who] * TILE, ROW[p.facing] * 24, TILE, 24, p.x * TILE, p.y * TILE - 9, TILE, 24);
  };
  const cast = [...(level.people || [])].sort((a, b) => a.y - b.y);
  cast.filter(p => p.y <= actor.y).forEach(drawPerson);
  if (!state.won && !level.exits) {
    // The badge bobs, so it never looks like part of the scenery
    ctx.drawImage(badges[level.badge.sprite], level.goal.x * TILE, level.goal.y * TILE - bob);
  }
  shadow(actor.x, actor.y);
  const [px, py] = [Math.round(actor.x * TILE), Math.round(actor.y * TILE) - TILE];
  // The two poses are different heights; either way the feet stay on the ground
  if (state.won) ctx.drawImage(victory, px + 8 - Math.floor(victory.width / 2), py + Math.max(0, 31 - victory.height));
  else ctx.drawImage(walk, actor.frame * 16, ROW[actor.facing] * 32, 16, 32, px, py, 16, 32);
  cast.filter(p => p.y > actor.y).forEach(drawPerson);
}
