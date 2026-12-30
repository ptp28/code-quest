import { ATLAS, PEOPLE, SpriteName } from '../sprites/atlas';
import { isClosed, isDark, key, mapSize } from '../engine/map';
import { GameState } from '../engine/types';
import { Item, Person, Place } from '../regions/types';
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
  /** Gym badges are the size of a tile. Items may be a little larger. */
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
  (level.mats || []).forEach(m => sprite(m.sprite, m.x, m.y));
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

  const atTile = (name: SpriteName, tile: string) => {
    const [x, y] = tile.split(',').map(Number);
    drawSprite(ctx, world, name, x * TILE, y * TILE);
  };
  state.cracked.forEach((tile, i) => atTile(state.cracked.indexOf(tile) < i ? 'breaking' : 'cracked', tile));
  if (state.sprung && level.traps?.sprite) atTile(level.traps.sprite, state.sprung);
  if (state.sprung && level.ice) atTile('hole', state.sprung);

  /** Things of any size stand in the middle of their tile. */
  const drawItem = ({ x, y, sprite, up = 0 }: Item) => {
    if (!sprite) return drawSprite(ctx, world, 'ball', x * TILE, y * TILE);
    const [, , w, h] = ATLAS[sprite];
    return drawSprite(ctx, world, sprite, x * TILE + Math.floor((TILE - w) / 2), (y + 1) * TILE - 1 - h - up);
  };
  (level.items || []).filter(item => !state.items.includes(key(item))).forEach(drawItem);
  level.duds?.at.forEach(dud => drawItem(state.sprung === key(dud) && level.duds!.sprite ? { x: dud.x, y: dud.y, sprite: level.duds!.sprite } : dud));

  const bob = (beat % 2) * 2;
  if (level.gift && !state.hasGift) drawSprite(ctx, world, level.gift.sprite, level.gift.x * TILE - 3, level.gift.y * TILE + 1 - bob);
  if (level.sleeper && !state.isAwake) drawSprite(ctx, world, level.sleeper.sprite, level.sleeper.x * TILE, level.sleeper.y * TILE);

  const drawPerson = (p: Position & Pick<Person, 'who' | 'facing'>) => {
    shadow(p.x, p.y);
    ctx.drawImage(people, PEOPLE[p.who] * TILE, ROW[p.facing] * 24, TILE, 24, p.x * TILE, p.y * TILE - 9, TILE, 24);
  };
  const inTheWay = (level.barriers || []).filter(b => isClosed(b, level, state));
  inTheWay.forEach(({ at, sprite }) => at.forEach(p => sprite && drawSprite(ctx, world, sprite, p.x * TILE, p.y * TILE)));
  const guards = inTheWay.flatMap(({ at, person }) => (person ? at.map(p => ({ ...p, ...person })) : []));
  const cast = [...(level.people || []), ...guards].sort((a, b) => a.y - b.y);
  cast.filter(p => p.y <= actor.y).forEach(drawPerson);
  if (!state.won && !level.exits) {
    // The badge bobs, so it never looks like part of the scenery
    const badge = badges[level.badge.sprite];
    ctx.drawImage(badge, level.goal.x * TILE + Math.floor((TILE - badge.width) / 2), (level.goal.y + 1) * TILE - badge.height - bob);
  }
  shadow(actor.x, actor.y);
  const [px, py] = [Math.round(actor.x * TILE), Math.round(actor.y * TILE) - TILE];
  // The two poses are different heights; either way the feet stay on the ground
  if (state.won) ctx.drawImage(victory, px + 8 - Math.floor(victory.width / 2), py + Math.max(0, 31 - victory.height));
  else ctx.drawImage(walk, actor.frame * 16, ROW[actor.facing] * 32, 16, 32, px, py, 16, 32);
  cast.filter(p => p.y > actor.y).forEach(drawPerson);
  if (state.won) level.finale?.forEach(({ sprite, x, y }) => drawSprite(ctx, world, sprite, x * TILE, y * TILE - bob));

  if (!level.dark || state.won) return;
  ctx.fillStyle = '#000';
  const { width, height } = mapSize(level);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (isDark(level, { x, y }, actor)) ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
    }
  }
}
