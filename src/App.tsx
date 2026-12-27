import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Container, CssBaseline, Paper, ThemeProvider, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

import AppHeader from './components/AppHeader';
import Codedex from './components/Codedex';
import CommandInput from './components/CommandInput';
import DialogBox from './components/DialogBox';
import GameGrid from './components/GameGrid';
import HallOfFame from './components/HallOfFame';
import Intro from './components/Intro';
import TownMap from './components/TownMap';
import TrainerCard from './components/TrainerCard';
import { countLines } from './engine/code';
import { buildLevel, covers, directionTo, key, Talker, talkersIn } from './engine/map';
import { prepareRunner, runProgram } from './engine/runner';
import { startState, STEP_MS } from './engine/simulate';
import { Frame, GameState } from './engine/types';
import { LEVELS, PLACES } from './levels';
import { loadSaved, save } from './storage';
import { playSound, prepareSounds, setMusic, setMuted } from './sounds';
import { PIXEL_FONT, spriteUrl, theme } from './theme';
import { Direction, Position } from './types';

const SEEDS_PER_RUN = 12;
const newSeed = () => Math.floor(Math.random() * 1e9);

function App() {
  const [saved] = useState(loadSaved);
  const [badges, setBadges] = useState(saved.badges);
  const [stars, setStars] = useState(saved.stars);
  const [player, setPlayer] = useState(saved.player);
  const hero = player || 'red';
  const [isMuted, setIsMuted] = useState(saved.isMuted);
  const [isMusicOn, setIsMusicOn] = useState(saved.isMusicOn);
  const [programs, setPrograms] = useState(saved.programs);
  const [debugCode, setDebugCode] = useState<string | null>(null);
  const [isDebugMode, setIsDebugMode] = useState(window.location.hash === '#debug');

  // A town already won stays open, even if a new one has been added before it
  const isOpen = (index: number, earned = badges) =>
    index === 0 || [PLACES[index - 1], PLACES[index]].some(l => earned.includes(l.badge.name));
  const [levelIndex, setLevelIndex] = useState(() => {
    const last = PLACES.findIndex(l => l.name === saved.level);
    return last >= 0 && isOpen(last, saved.badges) ? last : 0;
  });
  const [seed, setSeed] = useState(newSeed);
  const baseLevel = PLACES[levelIndex];
  const level = useMemo(() => buildLevel(baseLevel, seed), [baseLevel, seed]);

  const [state, setState] = useState<GameState>(() => startState(level));
  const [message, setMessage] = useState('');
  const [log, setLog] = useState<Frame[]>([]);
  const [mark, setMark] = useState<Position>();
  const [talks, setTalks] = useState<Record<string, number>>({});
  const [turned, setTurned] = useState<Record<string, Direction>>({});
  const [dialog, setDialog] = useState<'intro' | 'map' | 'codedex' | 'card' | undefined>(saved.player ? undefined : 'intro');
  /** The ending. It waits until no program runs and no other dialog is open. */
  const [isFameOpen, setIsFameOpen] = useState(false);
  /** The code thrown away by "Reset code", so it can be brought back. */
  const [discarded, setDiscarded] = useState<string>();
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [activeLine, setActiveLine] = useState<number>();
  const [errorLine, setErrorLine] = useState<number>();
  const [stepMs, setStepMs] = useState(STEP_MS);
  const [speed, setSpeed] = useState(1);
  const [isGridShown, setIsGridShown] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  /** Goes up whenever a run is replaced or stopped, so older ones know to give up. */
  const runRef = useRef(0);
  const timerRef = useRef(0);

  const code = isDebugMode ? debugCode ?? baseLevel.solution : programs[baseLevel.name] ?? baseLevel.starter;

  useEffect(() => save('badges', badges), [badges]);
  useEffect(() => save('stars', stars), [stars]);
  useEffect(() => save('player', player), [player]);
  useEffect(() => { save('isMusicOn', isMusicOn); setMusic(isMusicOn); }, [isMusicOn]);
  useEffect(() => { save('isMuted', isMuted); setMuted(isMuted); }, [isMuted]);
  useEffect(() => save('programs', programs), [programs]);
  useEffect(() => save('level', baseLevel.name), [baseLevel]);
  useEffect(() => { prepareRunner().catch(() => undefined); }, []);
  useEffect(() => {
    // A finger only counts once it lifts, which is when its click comes
    const events = ['pointerdown', 'click', 'keydown'];
    events.forEach(event => window.addEventListener(event, prepareSounds));
    return () => events.forEach(event => window.removeEventListener(event, prepareSounds));
  }, []);
  useEffect(() => {
    const onHashChange = () => setIsDebugMode(window.location.hash === '#debug');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const stop = useCallback(() => {
    runRef.current += 1;
    window.clearTimeout(timerRef.current);
    setIsRunning(false);
    setActiveLine(undefined);
  }, []);
  useEffect(() => stop, [stop]);

  const clearMistake = () => {
    setErrorLine(undefined);
    setMark(undefined);
  };

  /** On small screens the map can be scrolled away; bring it back when something happens there. */
  const showStage = () => stageRef.current?.scrollIntoView({ block: 'nearest' });

  const enterLevel = (index: number) => {
    stop();
    showStage();
    headingRef.current?.focus({ preventScroll: true });
    const nextSeed = newSeed();
    setLevelIndex(index);
    setSeed(nextSeed);
    setState(startState(buildLevel(PLACES[index], nextSeed)));
    setMessage('');
    setLog([]);
    clearMistake();
    // Going back to the start of the same level keeps its code
    if (index !== levelIndex) {
      setDebugCode(null);
      setDiscarded(undefined);
      setHintIndex(0);
    }
  };

  /** People turn to face the player, and say their next line. */
  const talk = (talker: Talker, from: Position) => {
    const id = level.name + key(talker);
    const count = talks[id] || 0;
    playSound('select');
    const secrets = (level.sights || []).filter(s => s.isSecret);
    const found = secrets.filter(s => key(s) === key(talker) || talks[level.name + key(s)]).length;
    setMessage((talker.isSecret ? `Secret ${found} of ${secrets.length}! ` : '') + talker.says[count % talker.says.length]);
    setTalks({ ...talks, [id]: count + 1 });
    if (talker.isPerson) setTurned({ ...turned, [id]: directionTo(talker, from) });
  };

  /** `from` is where to begin, if not at the start tile. */
  const run = async (program: string, from?: GameState, isOneStep = false) => {
    stop();
    const id = runRef.current;
    showStage();
    setIsRunning(true);
    clearMistake();
    setMessage('');
    if (!isOneStep) setLog([]);

    const seeds = from ? [seed] : Array.from({ length: SEEDS_PER_RUN }, newSeed);
    const result = await runProgram({ levelIndex, code: program, seeds, from });
    if (runRef.current !== id) return;

    const played = buildLevel(baseLevel, result.seed);
    setSeed(result.seed);
    setState(from || startState(played));

    const finish = () => {
      stop();
      const last = result.frames[result.frames.length - 1];
      if ((result.errorLine || result.errorAt) && last?.sound !== 'bump') playSound('mistake');
      if (result.won) {
        const { badge, victory, starLines, name } = baseLevel;
        const star = !isDebugMode && !!starLines && countLines(program) <= starLines;
        if (star) setStars(prev => (prev.includes(name) ? prev : [...prev, name]));
        if (!badges.includes(badge.name)) {
          setBadges(prev => [...prev, badge.name]);
          // Let the banner play before the ending. Not on timerRef: a new run would cancel it.
          const isLast = !baseLevel.isHome && LEVELS.every(l => l === baseLevel || badges.includes(l.badge.name));
          if (isLast) window.setTimeout(() => setIsFameOpen(true), 4000);
        }
        setMessage(`${victory} ${hero.toUpperCase()} received the ${badge.name}! ${isDebugMode || !starLines ? '' : star
          ? 'And a star!'
          : `Can you do it in ${starLines} lines for a star?`}`);
      } else if (result.met) {
        talk(talkersIn(played, last.state).find(t => covers(t, result.met!))!, last.state.position);
      } else if (!isOneStep) {
        const where = result.errorLine
          ? `Line ${result.errorLine}${result.callLine ? ` (used on line ${result.callLine})` : ''}: `
          : '';
        setErrorLine(result.errorLine);
        setMark(result.errorAt);
        setMessage(where + result.error);
      } else if (result.errorAt) {
        setMessage(result.error!);
      }
    };

    const play = (start: number) => {
      // Steps that take no time, such as console.log(), are shown together with the next one
      let index = start;
      while (result.frames[index] && result.frames[index].ms === 0) index += 1;
      const passed = result.frames.slice(start, index + 1).filter(f => f.log !== undefined);
      if (passed.length) setLog(prev => [...prev, ...passed]);
      const frame = result.frames[index];
      if (!frame) {
        finish();
        return;
      }
      const ms = frame.ms / speedRef.current;
      setState(frame.state);
      setStepMs(ms);
      setActiveLine(isOneStep ? undefined : frame.line);
      if (frame.message) setMessage(frame.message);
      if (frame.sound) playSound(frame.sound);
      // A win counts at once, so stopping during the victory pose can't lose it
      if (frame.state.won) finish();
      else timerRef.current = window.setTimeout(() => play(index + 1), ms);
    };
    // A short pause at the start tile, so the first step is easy to follow
    timerRef.current = window.setTimeout(() => play(0), isOneStep ? 0 : 250);
  };

  const openDialog = (name: 'map' | 'codedex' | 'card') => {
    playSound('page');
    setDialog(name);
  };
  const closeDialog = () => setDialog(undefined);

  const showHint = () => {
    playSound('select');
    showStage();
    setMessage(`Hint ${hintIndex + 1} of ${baseLevel.hints.length}: ${baseLevel.hints[hintIndex]}`);
    setHintIndex((hintIndex + 1) % baseLevel.hints.length);
  };

  /** Where to go on from. In Pallet Town one can stay after the game has begun. */
  const here = level.isHome ? { ...state, won: false } : state.won ? startState(level) : state;

  const resetCode = () => {
    if (isDebugMode) {
      setDebugCode(null);
    } else if (discarded !== undefined) {
      setPrograms(prev => ({ ...prev, [baseLevel.name]: discarded }));
      setDiscarded(undefined);
    } else {
      setDiscarded(code);
      setPrograms(({ [baseLevel.name]: _, ...rest }) => rest);
    }
    clearMistake();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {dialog === 'intro' && (
        <Intro onChoose={choice => { setPlayer(choice); closeDialog(); }} onClose={player ? closeDialog : undefined} />
      )}
      {dialog === 'codedex' && (
        <Codedex earned={badges} first={Math.max(0, levelIndex - 1)} onHearOak={() => setDialog('intro')} onClose={closeDialog} />
      )}
      {dialog === 'map' && (
        <TownMap
          current={levelIndex}
          earned={badges}
          stars={stars}
          isUnlocked={index => isDebugMode || isOpen(index)}
          onTravel={index => { closeDialog(); enterLevel(index); }}
          onClose={closeDialog}
        />
      )}
      {dialog === 'card' && (
        <TrainerCard
          earned={badges}
          stars={stars}
          player={hero}
          onShowFame={() => { closeDialog(); setIsFameOpen(true); }}
          onClose={closeDialog}
        />
      )}
      {isFameOpen && !dialog && !isRunning && (
        <HallOfFame player={hero} stars={stars.length} onClose={() => setIsFameOpen(false)} />
      )}
      <Box sx={{ minHeight: '100vh', height: { md: '100dvh' }, display: 'flex', flexDirection: 'column' }}>
        <AppHeader
          earned={badges}
          player={hero}
          isMuted={isMuted}
          isMusicOn={isMusicOn}
          isDebugMode={isDebugMode}
          isRunning={isRunning}
          onOpen={openDialog}
          onChoosePlayer={setPlayer}
          onToggleSound={() => setIsMuted(v => !v)}
          onToggleMusic={() => setIsMusicOn(v => !v)}
          onToggleDebug={() => { setDebugCode(null); clearMistake(); setIsDebugMode(v => !v); }}
        />

        <Container component="main" maxWidth={false} sx={{ flex: 1, minHeight: 0, py: 1.5, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 1.5 }}>
          <Box ref={stageRef} sx={{ flex: { md: '1 1 0' }, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ flex: { md: '1 1 0' }, minHeight: 0, containerType: { md: 'size' }, display: 'grid' }}>
              <GameGrid
                level={level}
                player={hero}
                state={state}
                stepMs={stepMs}
                isGridShown={isGridShown || isDebugMode}
                mark={mark}
                turned={turned}
                onTalk={isRunning ? undefined : talker => talk(talker, state.position)}
              />
            </Box>
            <DialogBox
              text={message || baseLevel.intro}
              image={state.won ? spriteUrl(`badges/${level.badge.sprite}`) : undefined}
              isPixelArt={level.badge.isItem}
            >
              {state.won && !isRunning && (
                <Box sx={{ display: 'flex', flexDirection: { sm: 'column' }, gap: 1 }}>
                  {level.page && <Button size="small" variant="outlined" sx={{ color: '#2868a0' }} onClick={() => openDialog('codedex')}>Read page {levelIndex}</Button>}
                  {levelIndex < PLACES.length - 1 && <Button size="small" variant="contained" onClick={() => enterLevel(levelIndex + 1)}>Next town</Button>}
                </Box>
              )}
            </DialogBox>
          </Box>

          <Paper sx={{ p: 1.5, borderRadius: 2, width: { md: 'clamp(350px, 34vw, 560px)' }, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            <div>
              <Typography component="h2" ref={headingRef} tabIndex={-1} sx={{ outline: 0, fontFamily: PIXEL_FONT, fontSize: '0.8rem', lineHeight: 1.8, color: '#f8d030' }}>
                {level.isHome ? '' : `${levelIndex}. `}{level.concept}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {level.starLines
                  ? `★ Finish in ${level.starLines} lines or fewer. You have ${countLines(code)}.`
                  : 'Every program carries on from where you stand.'}
              </Typography>
            </div>
            <CommandInput
              key={level.name}
              code={code}
              onChange={value => {
                clearMistake();
                if (isDebugMode) {
                  setDebugCode(value);
                } else {
                  setDiscarded(undefined);
                  setPrograms(prev => ({ ...prev, [baseLevel.name]: value }));
                }
              }}
              onRun={() => run(code, level.isHome ? here : undefined)}
              onStop={() => { stop(); setMessage('Stopped.'); }}
              onTry={command => run(command, here, true)}
              isRunning={isRunning}
              commands={level.commands}
              snippets={level.snippets || []}
              activeLine={activeLine}
              errorLine={errorLine}
            >
              <Button size="small" variant="contained" color="secondary" onClick={showHint} disabled={isRunning}>Hint</Button>
              <ToggleButtonGroup size="small" exclusive value={speed} onChange={(_, value) => value && setSpeed(value)} aria-label="Speed">
                {[1, 2, 4].map(s => <ToggleButton key={s} value={s} sx={{ px: 1, py: 0.25, textTransform: 'none' }}>{s}x</ToggleButton>)}
              </ToggleButtonGroup>
            </CommandInput>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Button size="small" variant={isGridShown ? 'contained' : 'outlined'} aria-pressed={isGridShown} onClick={() => setIsGridShown(v => !v)}>Grid</Button>
              <Button size="small" variant="outlined" onClick={() => enterLevel(levelIndex)}>Back to start</Button>
              <Button
                size="small"
                variant="outlined"
                disabled={isRunning}
                onClick={resetCode}
              >
                {!isDebugMode && discarded !== undefined ? 'Bring my code back' : 'Reset code'}
              </Button>
            </Box>
            <details open={log.some(entry => entry.isPrint) || undefined}>
              <Box component="summary" sx={{ cursor: 'pointer', color: 'text.secondary', fontSize: '0.875rem' }}>What happened, step by step ({log.length})</Box>
              <Box component="ol" sx={{ maxHeight: { xs: 200, md: 120 }, overflowY: 'auto', m: 0, mt: 1, pl: 5, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                {log.map((entry, i) => (
                  <Box component="li" key={i} sx={{ color: entry.isPrint ? '#f8d030' : 'inherit' }}>
                    {entry.isPrint && entry.line ? `line ${entry.line} says: ` : ''}{entry.log}
                  </Box>
                ))}
              </Box>
            </details>
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
