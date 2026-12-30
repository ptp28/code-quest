import React, { useEffect, useRef } from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import PlayArrow from '@mui/icons-material/PlayArrow';
import Stop from '@mui/icons-material/Stop';
import { Command } from '../engine/commands';
import { Snippet } from '../regions';
import { highlight } from './highlight';

interface CommandInputProps {
  code: string;
  onChange: (code: string) => void;
  onRun: () => void;
  onStop: () => void;
  /** Runs one command straight away, for exploring. */
  onTry?: (command: string) => void;
  isRunning: boolean;
  commands: Command[];
  snippets: Snippet[];
  /** Line being played right now. */
  activeLine?: number;
  errorLine?: number;
  /** More buttons, shown next to Run. */
  children?: React.ReactNode;
  /** Smaller ones, in the last row. */
  tools?: React.ReactNode;
}

/** The last row, tighter in a narrow panel so its buttons stay on one line. */
const TOOLS = {
  '& .MuiButton-root': { minWidth: 32, px: 0.75 },
  '@container (max-width: 360px)': {
    '&, & > div': { columnGap: '4px' },
    '& .MuiButton-root': { minWidth: 26, px: '3px', fontSize: '0.75rem', letterSpacing: 0 },
  },
};

const LINE_HEIGHT = 22;
const PADDING = 10;

const SNIPPETS: Record<Snippet, string> = {
  for: 'for (let i = 0; i < 3; i++) {\n  \n}',
  function: 'function myMoves() {\n  \n}',
  while: "while (canMove('right')) {\n  \n}",
  if: "if (canMove('right')) {\n  \n} else {\n  \n}",
  'console.log': "console.log('')",
  'for of': 'for (const thing of list) {\n  \n}',
  gaps: 'console.log(`${}`)',
};
/**
 * How each command appears in the editor. `insert` goes on a line of its own unless it is `inline`.
 * `tryLabel` is its one-step button; commands without one only make sense inside a program.
 */
const BUTTONS: Record<Command, { insert: string; inline?: boolean; tryLabel?: string }> = {
  moveUp: { insert: 'moveUp()', tryLabel: '↑' },
  moveDown: { insert: 'moveDown()', tryLabel: '↓' },
  moveLeft: { insert: 'moveLeft()', tryLabel: '←' },
  moveRight: { insert: 'moveRight()', tryLabel: '→' },
  move: { insert: "move('right')" },
  portal: { insert: 'portal()', tryLabel: 'Portal' },
  pickUp: { insert: 'pickUp()', tryLabel: 'Pick up' },
  takeGift: { insert: 'const tune = takeGift()', tryLabel: 'Take gift' },
  play: { insert: 'play(tune)' },
  canMove: { insert: "canMove('right')", inline: true },
  readNumber: { insert: 'readNumber()', inline: true },
  read: { insert: 'read()', inline: true },
  collectBadge: { insert: 'collectBadge()' },
  startGame: { insert: 'startGame()' },
};

const CommandInput: React.FC<CommandInputProps> = ({
  code, onChange, onRun, onStop, onTry, isRunning, commands, snippets, activeLine, errorLine, children, tools,
}) => {
  /** An if about something the town has: its machines or notes, or else the way. */
  const asked = commands.includes('readNumber') ? 'readNumber() > 50' : commands.includes('read') ? 'read() > 50' : "canMove('right')";
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const lines = code.split('\n').length;
  const marked = errorLine || activeLine;

  /** Types text at the cursor, keeping the browser's own undo working. */
  const typeText = (text: string) => {
    const input = inputRef.current!;
    // On a phone, focus would bring up the keyboard, right over the buttons
    const isTouch = window.matchMedia('(pointer: coarse)').matches && document.activeElement !== input;
    if (!isTouch) input.focus();
    if (isTouch || !document.execCommand('insertText', false, text)) {
      input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end');
      onChange(input.value);
    }
  };

  /** Adds code at the cursor. Whole statements go on a line of their own. */
  const insert = (text: string, ownLine: boolean) => {
    const input = inputRef.current!;
    const lineStart = code.lastIndexOf('\n', input.selectionStart - 1) + 1;
    const nextBreak = code.indexOf('\n', input.selectionStart);
    const lineEnd = nextBreak < 0 ? code.length : nextBreak;
    const current = code.slice(lineStart, lineEnd);
    const indent = /^\s*/.exec(current)![0] + (/\{\s*$/.test(current) ? '  ' : '');
    if (ownLine) input.setSelectionRange(lineEnd, lineEnd);
    const needsBreak = ownLine && current.trim() !== '';
    typeText((needsBreak ? `\n${indent}` : '') + text.replace(/\n/g, `\n${indent}`));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isRunning) return;
    const input = event.currentTarget;
    const before = code.slice(0, input.selectionStart);
    const current = before.slice(before.lastIndexOf('\n') + 1);
    if (event.key === '}' && input.selectionStart === input.selectionEnd && /^ {2,}$/.test(current)) {
      // A closing bracket on its own line lines up with the block it closes
      event.preventDefault();
      input.setSelectionRange(input.selectionStart - 2, input.selectionStart);
      typeText('}');
      return;
    }
    if (event.key !== 'Enter') return;
    if (event.metaKey || event.ctrlKey) {
      event.preventDefault();
      onRun();
      return;
    }
    // Keep the indentation of the line above, and go one deeper after a {
    event.preventDefault();
    typeText(`\n${/^\s*/.exec(current)![0]}${/\{\s*$/.test(current) ? '  ' : ''}`);
  };

  const syncScroll = () => {
    const { scrollTop, scrollLeft } = inputRef.current!;
    gutterRef.current!.style.transform = `translateY(${-scrollTop}px)`;
    layerRef.current!.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
  };

  // Until the player clicks somewhere else, the buttons add code at the end
  useEffect(() => {
    const input = inputRef.current!;
    input.setSelectionRange(input.value.length, input.value.length);
  }, []);

  // Keep the line being played, or the one with the mistake, in view
  useEffect(() => {
    const input = inputRef.current!;
    const top = ((marked || 1) - 1) * LINE_HEIGHT;
    if (marked && (top < input.scrollTop || top + LINE_HEIGHT * 2 > input.scrollTop + input.clientHeight)) {
      input.scrollTop = Math.max(0, top - input.clientHeight / 2);
    }
  }, [marked]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minHeight: 0 }}>
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flex: '1 1 auto',
          minHeight: { xs: 190, md: 88 },
          height: { xs: 190, md: 88 },
          overflow: 'hidden',
          bgcolor: '#181c28',
          border: '3px solid #485070',
          borderRadius: '8px',
          font: `var(--code-size)/${LINE_HEIGHT}px Menlo, Consolas, monospace`,
          // The page spaces its letters a little and a text box does not, which put the cursor beside the coloured text
          letterSpacing: 0,
          // An iPhone zooms in on smaller text as soon as one taps it
          '@supports (-webkit-touch-callout: none)': { fontSize: 'max(16px, var(--code-size))' },
          '&:focus-within': { borderColor: '#f8d030' },
        }}
      >
        <Box aria-hidden sx={{ width: 40, flexShrink: 0, color: '#a0a8c8', textAlign: 'right', pr: 1, pt: `${PADDING}px`, userSelect: 'none' }}>
          <div ref={gutterRef}>
            {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
          </div>
        </Box>
        {/* The coloured copy of the code sits exactly behind the see-through text box */}
        <Box aria-hidden sx={{ position: 'absolute', left: 40, right: 0, top: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div ref={layerRef}>
            {marked && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 0,
                  width: '1000%',
                  top: PADDING + (marked - 1) * LINE_HEIGHT,
                  height: LINE_HEIGHT,
                  bgcolor: errorLine ? 'rgba(232,72,56,0.4)' : 'rgba(248,208,48,0.25)',
                }}
              />
            )}
            <Box component="pre" sx={{ position: 'relative', m: 0, p: `${PADDING}px`, pl: 0.5, font: 'inherit', color: '#f0f0f8' }}>{highlight(code)}</Box>
          </div>
        </Box>
        <Box
          component="textarea"
          ref={inputRef}
          aria-label="Your program"
          value={code}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={syncScroll}
          readOnly={isRunning}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          sx={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            p: `${PADDING}px`,
            pl: 0.5,
            resize: 'none',
            border: 0,
            outline: 0,
            bgcolor: 'transparent',
            color: 'transparent',
            caretColor: '#fff',
            font: 'inherit',
            whiteSpace: 'pre',
            scrollbarWidth: 'thin',
            scrollbarColor: '#485070 transparent',
            '&::selection': { bgcolor: 'rgba(120,160,248,0.45)' },
          }}
        />
      </Box>

      {/* On a phone Run comes first, so that it is in sight together with the code */}
      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap role="group" aria-label="Insert code" sx={{ order: { xs: 1, md: 0 } }}>
        {commands.map(command => (
          <Chip key={command} size="small" label={BUTTONS[command].insert} disabled={isRunning} variant="outlined"
            onClick={() => insert(BUTTONS[command].insert, !BUTTONS[command].inline)} />
        ))}
        {snippets.map(snippet => (
          <Chip key={snippet} size="small" label={snippet} disabled={isRunning} color="secondary" onClick={() => insert(SNIPPETS[snippet].replace("if (canMove('right'))", `if (${asked})`), true)} />
        ))}
      </Stack>

      <Box sx={{ display: 'flex', gap: 1 }}>
        {isRunning ? (
          <Button variant="contained" color="error" startIcon={<Stop />} onClick={onStop} sx={{ flex: 1 }}>Stop</Button>
        ) : (
          <Button variant="contained" startIcon={<PlayArrow />} onClick={onRun} title="Ctrl or ⌘ + Enter" sx={{ flex: 1 }}>Run program</Button>
        )}
        {children}
      </Box>

      <Box sx={{ containerType: 'inline-size', order: { xs: 2, md: 0 } }}>
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap alignItems="center" sx={TOOLS}>
          {onTry && (
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap alignItems="center" role="group" aria-label="Explore, one step at a time">
              {/* The arrows speak for themselves where the row would not fit otherwise */}
              <Typography variant="body2" sx={{ color: 'text.secondary', '@container (max-width: 380px)': { display: 'none' } }}>Explore:</Typography>
              {commands.filter(command => BUTTONS[command].tryLabel).map(command => (
                <Button key={command} size="small" variant="outlined" aria-label={`${command}()`} title={`${command}()`} disabled={isRunning} onClick={() => onTry(`${command}()`)}>
                  {BUTTONS[command].tryLabel}
                </Button>
              ))}
            </Stack>
          )}
          {tools}
        </Stack>
      </Box>
    </Box>
  );
};

export default CommandInput;
