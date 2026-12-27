import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { distance, key, mapSize, same, Talker, talkersIn } from '../engine/map';
import { GameState } from '../engine/types';
import { Place, PLACES } from '../levels';
import { PIXEL_FONT, spriteUrl } from '../theme';
import { Direction, Player, Position } from '../types';
import { Actor, drawActors, drawBackground, Sprites, TILE } from './drawScene';
import LevelCompleteBanner from './LevelCompleteBanner';

interface GameGridProps {
  level: Place;
  player: Player;
  state: GameState;
  /** How long the current step lasts. */
  stepMs: number;
  /** Lines around every tile, for counting steps. */
  isGridShown: boolean;
  /** The tile where the last run went wrong. */
  mark?: Position;
  /** Which way people look after being spoken to, by town and tile. */
  turned: Record<string, Direction>;
  /** The player clicked something that has something to say. Left out while a program runs. */
  onTalk?: (talker: Talker) => void;
}

const FADE_MS = 260;
const VICTORY: Record<Player, string> = { red: 'victory.gif', leaf: 'victory-leaf.png' };

function loadImage(name: string, triesLeft = 2): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => (triesLeft ? resolve(loadImage(name, triesLeft - 1)) : reject(new Error(name)));
    img.src = spriteUrl(name);
  });
}

/** Shrinks a badge to tile size so it matches the pixel art around it. */
function pixelateBadge(badge: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(badge, 0, 0, TILE, TILE);
  return canvas;
}

const GameGrid: React.FC<GameGridProps> = ({ level, player, state, stepMs, isGridShown, mark, turned, onTalk }) => {
  const { width, height } = mapSize(level);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sprites, setSprites] = useState<Sprites | null>(null);
  const [failed, setFailed] = useState(false);
  const previousRef = useRef({ position: state.position, name: level.name });
  const stepRef = useRef(0);
  const beatRef = useRef(0);
  /** Redraws the last frame, unless a walk or fade is already drawing. */
  const idleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let current = true;
    const names = ['world.png', 'people.png', `${player}.png`, VICTORY[player], ...PLACES.map(l => `badges/${l.badge.sprite}`),
      ...PLACES.map(l => `maps/${l.scenery}.png`)];
    Promise.all(names.map(name => loadImage(name)))
      .then(([world, people, walk, victory, ...rest]) => {
        const badges: Sprites['badges'] = {};
        const scenery: Sprites['scenery'] = {};
        PLACES.forEach((l, i) => {
          badges[l.badge.sprite] = pixelateBadge(rest[i]);
          scenery[l.scenery] = rest[PLACES.length + i];
        });
        if (!current) return;
        setSprites({ world, people, walk, victory, badges, scenery });
        setFailed(false);
      })
      .catch(() => current && setFailed(true));
    return () => { current = false; };
  }, [player]);

  // The scenery only changes with the level, so draw it once and reuse it
  const { gateOpen } = state;
  const background = useMemo(() => {
    if (!sprites) return null;
    const canvas = document.createElement('canvas');
    canvas.width = width * TILE;
    canvas.height = height * TILE;
    drawBackground(canvas.getContext('2d')!, sprites, level, gateOpen);
    return canvas;
  }, [sprites, level, gateOpen, width, height]);
  const draw = useCallback((actor: Actor, fade = 0) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !sprites || !background) return;
    const people = level.people?.map(p => ({ ...p, facing: turned[level.name + key(p)] || p.facing }));
    drawActors(ctx, background, sprites, { ...level, people }, state, actor, beatRef.current);
    if (fade > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(0,0,0,${fade})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }, [sprites, background, level, state, turned]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      beatRef.current += 1;
      idleRef.current?.();
    }, 500);
    return () => window.clearInterval(timer);
  }, []);

  // Walk to neighbouring tiles; fade in after a portal or a level change
  useEffect(() => {
    const { position: from, name } = previousRef.current;
    const { position: to, facing } = state;
    const walking = level.name === name && distance(from, to) === 1;
    const jumped = level.name !== name || (!walking && !same(from, to));
    previousRef.current = { position: to, name: level.name };

    const standing: Actor = { ...to, frame: 0, facing };
    const settle = () => {
      draw(standing);
      idleRef.current = () => draw(standing);
    };
    idleRef.current = null;
    if ((!walking && !jumped) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      settle();
      return;
    }

    if (walking) stepRef.current += 1;
    const walkFrame = stepRef.current % 2 ? 1 : 2;
    const duration = walking ? Math.max(40, stepMs - 20) : FADE_MS;
    const startedAt = performance.now();
    let request = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - startedAt) / duration));
      if (t === 1) {
        settle();
        return;
      }
      if (walking) {
        draw({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, frame: t < 0.6 ? walkFrame : 0, facing });
      } else {
        draw(standing, 1 - t);
      }
      request = requestAnimationFrame(tick);
    };
    tick(startedAt);
    return () => cancelAnimationFrame(request);
  }, [state, level, draw, stepMs]);

  const percent = (tiles: number, total: number) => `${(tiles / total) * 100}%`;
  const cellBox = (x: number, y: number, w = 1, h = 1) => ({
    position: 'absolute',
    left: percent(x, width),
    top: percent(y, height),
    width: percent(w, width),
    height: percent(h, height),
  } as const);
  const ratio = width / height;

  return (
    <Box
      sx={{
        position: 'relative',
        // As large as fits in the space around it. On a phone it leaves room for the code and Run
        width: { xs: `min(100%, 215px * ${ratio})`, sm: `min(100%, max(215px, 45vh) * ${ratio})`, md: `min(100cqw, 100cqh * ${ratio} )` },
        m: 'auto',
        border: '4px solid #282830',
        borderRadius: '6px',
        overflow: 'hidden',
        lineHeight: 0,
      }}
    >
      <canvas
        ref={canvasRef}
        width={width * TILE}
        height={height * TILE}
        role="img"
        aria-label={`${level.name}: character at ${state.position.x},${state.position.y}, ${level.exits ? 'way out' : level.isHome ? 'Codedex' : 'badge'} at ${level.goal.x},${level.goal.y}`}
        style={{ display: 'block', width: '100%', imageRendering: 'pixelated' }}
      />

      {/* Location sign that drops in when you enter an area */}
      <Box
        key={level.name}
        sx={{
          position: 'absolute',
          top: 0,
          left: 16,
          px: 2,
          py: 1,
          bgcolor: '#f8f0d8',
          color: '#483828',
          border: '4px solid #a87038',
          borderTop: 0,
          borderRadius: '0 0 8px 8px',
          fontFamily: PIXEL_FONT,
          fontSize: '0.8rem',
          lineHeight: 1.6,
          pointerEvents: 'none',
          transform: 'translateY(-110%)',
          animation: 'locationSign 2.6s ease-in-out',
          '@keyframes locationSign': {
            '0%, 100%': { transform: 'translateY(-110%)' },
            '15%, 85%': { transform: 'translateY(0)' },
          },
          // It still appears and leaves, but without sliding
          '@media (prefers-reduced-motion: reduce)': { animationTimingFunction: 'step-end' },
        }}
      >
        {level.name}
      </Box>

      {failed && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', lineHeight: 1.5 }}>
          Could not load the sprites in public/sprites.
        </Box>
      )}

      {isGridShown && Array.from({ length: width * height }, (_, i) => {
        const [x, y] = [i % width, Math.floor(i / width)];
        return (
          <Box key={i} sx={{ ...cellBox(x, y), border: '1px solid rgba(255,255,255,0.35)', pointerEvents: 'none' }}>
            {((x === 0 && y % 5 === 0) || (y === 0 && x % 5 === 0)) && (
              <Box component="span" sx={{ bgcolor: 'rgba(0,0,0,0.7)', color: '#fff', font: '10px/1.2 monospace', px: '2px', display: 'inline-block' }}>
                {x || y}
              </Box>
            )}
          </Box>
        );
      })}

      {talkersIn(level, state).map(t => (
        <Box
          key={`${t.x},${t.y}`}
          component="button"
          type="button"
          aria-label={t.label}
          title={t.label}
          onClick={() => onTalk?.(t)}
          sx={{
            ...cellBox(t.x, t.y, t.w, t.h),
            p: 0,
            bgcolor: 'transparent',
            border: 0,
            borderRadius: '4px',
            cursor: 'pointer',
            '&:focus-visible': { outline: '3px solid #f8d030' },
            // People are small on a phone, so a finger may land beside them
            '@media (pointer: coarse)': { '&::after': { content: '""', position: 'absolute', inset: '-8px' } },
            '@media (hover: hover)': { '&:hover': { outline: '3px solid #f8d030' } },
          }}
        />
      ))}

      {mark && (
        <Box
          sx={{
            ...cellBox(mark.x, mark.y),
            border: '3px solid #f83828',
            borderRadius: '4px',
            pointerEvents: 'none',
            '@keyframes mark': { '50%': { opacity: 0.2 } },
            animation: 'mark 0.6s steps(1) 4',
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />
      )}

      {state.won && (
        <LevelCompleteBanner
          title={level.isHome ? 'YOUR JOURNEY BEGINS!' : level.isPractice ? 'WELL PRACTISED!' : 'LEVEL COMPLETED!'}
          badgeName={level.isPractice ? level.concept : level.badge.name}
          isPixelArt={level.badge.isItem}
          badgeImage={spriteUrl(`badges/${level.badge.sprite}`)}
        />
      )}
    </Box>
  );
};

export default GameGrid;
