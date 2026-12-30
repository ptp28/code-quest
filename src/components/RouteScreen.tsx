import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import { runOnRoute } from '../engine/runner';
import { RouteResult } from '../engine/types';
import { Input, REGIONS } from '../regions';
import { playSound } from '../sounds';
import { PEOPLE } from '../sprites/atlas';
import { PIXEL_FONT, spriteUrl } from '../theme';
import CommandInput from './CommandInput';
import DialogBox from './DialogBox';

interface RouteScreenProps {
  regionIndex: number;
  index: number;
  code: string;
  onChange: (code: string) => void;
  /** The program that won this route before. What it prints is still here when the player comes back. */
  wonWith?: string;
  onWon: (code: string) => void;
  /** What the player typed in the boxes, by route name and box. */
  typed: Record<string, string>;
  onType: (box: string, text: string) => void;
  /** Swaps the player's code with a solution, and back. Left out where the solution is there already. */
  onSwapSolution?: () => void;
  isSolutionShown: boolean;
  /** How many times faster than normal the lines appear. */
  speed: number;
  /** Goes on to the next town. Left out on the last route, which has none after it. */
  onLeave?: () => void;
  /** More buttons, shown next to Run. */
  children?: React.ReactNode;
}

const LINE_MS = 120;

/** Too long for a narrow box. */
const isLong = (value: unknown): boolean => Array.isArray(value) || String(value).length > 16;

/** Every value a route gives, by the name it has in a program, such as steps or mine.hp. */
const fieldsOf = (given: Input, prefix = ''): [string, unknown][] =>
  Object.keys(given).flatMap(name => {
    const value = given[name];
    return typeof value === 'object' && !Array.isArray(value)
      ? fieldsOf(value, `${prefix}${name}.`)
      : [[prefix + name, value] as [string, unknown]];
  });

/** Reads what was typed as the same kind of value as the one it replaces. */
const readLike = (value: unknown, text: string): unknown => {
  if (Array.isArray(value)) return text.split(',').map(part => part.trim()).filter(Boolean).map(part => readLike(value[0], part));
  return typeof value === 'number' ? Number(text) || 0 : text;
};

const withTyped = (given: Input, typed: Record<string, string>, prefix = ''): Input =>
  Object.fromEntries(Object.entries(given).map(([name, value]) => {
    const text = typed[prefix + name];
    if (typeof value === 'object' && !Array.isArray(value)) return [name, withTyped(value, typed, `${prefix}${name}.`)];
    return [name, text === undefined ? value : readLike(value, text)];
  }));

/** The road between two towns: a request, and a window with what the player's program prints. */
const RouteScreen: React.FC<RouteScreenProps> = ({ regionIndex, index, code, onChange, wonWith, onWon, typed, onType, onSwapSolution, isSolutionShown, speed, onLeave, children }) => {
  const { places, routes, tunes } = REGIONS[regionIndex];
  const route = routes[index];
  /** How many hints the player has asked for. */
  const [hintCount, setHintCount] = useState(0);
  const [isHint, setIsHint] = useState(false);
  const [result, setResult] = useState<RouteResult>();
  /** The result is from an earlier visit, so there is no fuss about it. */
  const [isOld, setIsOld] = useState(false);
  const [shown, setShown] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);
  const [errorLine, setErrorLine] = useState<number>();
  /** Why the last run failed. Said in place of the request, until the code changes. */
  const [mistake, setMistake] = useState<string>();
  const windowRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** Goes up whenever a run is replaced or stopped, so older ones know to give up. */
  const runRef = useRef(0);

  const lineCount = result ? result.lines.length : 0;
  const isTyping = shown < lineCount;
  const isRunning = isWaiting || isTyping;
  const isDone = !!result && !isRunning;
  const hasWon = isDone && result.won && !isOld;
  /** Once the route is won, the player may try anything, such as six fish. */
  const isFree = wonWith !== undefined;

  const run = async (program: string, isRevisit = false) => {
    const id = ++runRef.current;
    setIsHint(false);
    if (!isRevisit) windowRef.current?.scrollIntoView({ block: 'nearest' });
    setIsWaiting(true);
    setResult(undefined);
    setErrorLine(undefined);
    setMistake(undefined);
    const next = await runOnRoute({ regionIndex, routeIndex: index, code: program, own: route.given && withTyped(route.given, typed, `${route.name} `) });
    if (runRef.current !== id) return;
    setIsWaiting(false);
    setIsOld(isRevisit);
    // The window shows the run that went wrong, not the one that happened to work
    const wrong = wonWith === undefined && route.given && next.tries.find(({ problem }) => problem);
    if (wrong) next.lines = [`With ${wrong.label}:`, ...wrong.lines];
    setResult(next);
    setShown(isRevisit || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? next.lines.length : 0);
    if (next.won && !isRevisit) onWon(program);
  };

  const showHint = () => {
    playSound('select');
    setHintCount(n => n + 1);
    setIsHint(true);
  };

  const stop = () => {
    runRef.current += 1;
    setIsWaiting(false);
    setShown(lineCount);
  };

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    if (wonWith !== undefined) run(wonWith, true);
    return () => { runRef.current += 1; };
    // Only on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A mistake is only marked until the code changes, by typing, a reset or a solution
  useEffect(() => { setErrorLine(undefined); setMistake(undefined); }, [code]);

  useEffect(() => {
    if (!isTyping) return;
    // A long list still takes no more than about two seconds
    const timer = window.setTimeout(() => setShown(n => n + 1), Math.min(LINE_MS, 2000 / lineCount) / speed);
    return () => window.clearTimeout(timer);
  }, [isTyping, shown, lineCount, speed]);

  useEffect(() => {
    if (!isDone || isOld) return;
    setErrorLine(result.errorLine);
    if (result.error) setMistake(`${result.errorLine ? `Line ${result.errorLine}: ` : ''}${result.error}`);
    else if (!isFree) setMistake(result.tries.find(({ problem }) => problem)?.problem);
    if (result.won || result.error || !isFree) playSound(result.won ? tunes?.item || 'item' : 'mistake');
  }, [isDone, isOld, result, isFree, tunes]);

  useEffect(() => {
    windowRef.current!.scrollTop = windowRef.current!.scrollHeight;
  }, [shown]);

  const hint = (hintCount - 1) % route.hints.length;
  const canSwap = onSwapSolution && (isSolutionShown || isFree || hintCount >= route.hints.length);
  const firstWrong = result ? result.tries.findIndex(({ problem }) => problem) : -1;
  const tries = result ? result.tries.slice(0, firstWrong < 0 ? undefined : firstWrong + 1) : [];

  return (
    <>
      <Box sx={{ flex: { md: '1 1 0' }, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: { xs: 1, md: 1.5 } }}>
        <DialogBox
          text={isHint ? `Hint ${hint + 1} of ${route.hints.length}: ${route.hints[hint]}` : mistake || (hasWon ? route.after : route.ask)}
          image={(
            <Box role="img" aria-label="" sx={{
              width: 48, height: 72, flexShrink: 0, imageRendering: 'pixelated',
              background: `url(${spriteUrl('people.png')}) ${-48 * PEOPLE[route.who]}px 0 / auto 288px no-repeat`,
            }} />
          )}
        >
          {onLeave && (
            <Button size="small" variant={hasWon ? 'contained' : 'outlined'} sx={hasWon ? {} : { color: '#2868a0' }} onClick={onLeave}>To {places[index + 1].name}</Button>
          )}
        </DialogBox>
        {route.given && (
          <Box role="group" aria-label="What your program is given" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ flex: '1 1 100%', color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.2 }}>Your program can use these names. Change them if you like:</Box>
            {fieldsOf(route.given).map(([name, value]) => (
              <Box key={name} component="label" sx={{ flex: isLong(value) ? '1 1 100%' : '1 1 64px', maxWidth: isLong(value) ? 420 : 160, color: '#c8d4e4', font: '0.75rem/1.6 Menlo, Consolas, monospace' }}>
                {name}
                <Box
                  component="input"
                  value={typed[`${route.name} ${name}`] ?? (Array.isArray(value) ? value.join(', ') : String(value))}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => onType(`${route.name} ${name}`, e.target.value)}
                  inputMode={typeof value === 'number' ? 'numeric' : undefined}
                  autoComplete="off"
                  sx={{ display: 'block', width: '100%', px: 1, py: 0.5, font: { xs: '16px Menlo, Consolas, monospace', md: '13px Menlo, Consolas, monospace' }, color: '#fff', bgcolor: '#181c28', border: '1px solid #66758c', borderRadius: '5px', '&:focus-visible': { outline: '2px solid #f8d030' } }}
                />
              </Box>
            ))}
          </Box>
        )}
        <Box
          ref={windowRef}
          tabIndex={0}
          role="log"
          aria-label={route.panel}
          sx={{
            // On a phone it is only there once there is something in it
            display: { xs: result || isWaiting ? 'block' : 'none', md: 'block' },
            flex: { md: '1 1 0' }, minHeight: { xs: 84, md: 0 }, maxHeight: { xs: 190, md: 'none' }, overflowY: 'auto', px: 2, py: 1.25,
            bgcolor: '#f8f0d8', color: '#404040', border: '4px solid #806040', borderRadius: '10px', boxShadow: 'inset 0 0 0 3px #e0c890',
            fontFamily: PIXEL_FONT, fontSize: '0.75rem', lineHeight: 1.8, overflowWrap: 'anywhere', textShadow: '1px 1px 0 #e0d8c0',
          }}
        >
          <Box sx={{ mb: 0.5, color: '#805830' }}>{route.panel}</Box>
          {result?.lines.slice(0, shown).map((line, i) => <Box key={i} sx={{ minHeight: '1.8em', whiteSpace: 'pre-wrap' }}>{line}</Box>)}
          {isDone && result.error && <Box sx={{ color: '#a82018' }}>{result.errorLine ? `Line ${result.errorLine}: ` : ''}{result.error}</Box>}
        </Box>
        <Box role="status" sx={{ minHeight: { md: '2.625rem' }, fontSize: '0.875rem', lineHeight: 1.5 }}>
          {isDone && !isOld && tries.length > 0 && (result.won || !isFree) && (
            <>
              <Box sx={{ color: 'text.secondary' }}>
                Tried with: {tries.map(({ label, problem }, i) => (
                  <Box component="span" key={label} sx={{ color: problem ? '#ffc0b0' : '#98fb98' }}>{i ? ', ' : ''}{problem ? '✗' : '✓'} {label}</Box>
                ))}
              </Box>
              {firstWrong >= 0 && !mistake && <Box sx={{ color: '#ffc0b0' }}>{tries[firstWrong].problem}</Box>}
            </>
          )}
        </Box>
      </Box>

      <Paper sx={{ p: { xs: 1, md: 1.5 }, borderRadius: 2, width: { md: 'clamp(350px, 34vw, 560px)' }, minHeight: 0, overflowY: { md: 'auto' }, display: 'flex', flexDirection: 'column', gap: { xs: 1, md: 1.25 } }}>
        <div>
          <Typography component="h2" ref={headingRef} tabIndex={-1} sx={{ outline: 0, fontFamily: PIXEL_FONT, fontSize: '0.8rem', lineHeight: 1.8, color: '#f8d030' }}>
            {route.name}: {route.title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{onLeave ? 'Optional. Go on whenever you like.' : 'Optional. The town map takes you back.'}</Typography>
          <Typography variant="body2" sx={{ mt: 1, pl: 1.25, borderLeft: '4px solid #f8d030' }}><b>{route.idea}.</b> {route.caption}</Typography>
        </div>
        <CommandInput
          code={code}
          onChange={onChange}
          onRun={() => run(code)}
          onStop={stop}
          isRunning={isRunning}
          commands={[]}
          snippets={route.snippets}
          errorLine={errorLine}
          tools={canSwap && (
            <Button size="small" variant="outlined" disabled={isRunning} onClick={onSwapSolution}>{isSolutionShown ? 'Back to my code' : 'Show a solution'}</Button>
          )}
        >
          <Button size="small" variant="contained" color="secondary" disabled={isRunning} onClick={showHint}>Hint</Button>
          {children}
        </CommandInput>
      </Paper>
    </>
  );
};

export default RouteScreen;
