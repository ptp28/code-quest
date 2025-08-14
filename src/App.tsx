import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  AppBar,
  Toolbar,
  CssBaseline,
  ThemeProvider,
  createTheme,
  keyframes
} from '@mui/material';

import GameGrid from './components/GameGrid';
import CommandInput from './components/CommandInput';
import { Position } from './types';
import { ensureSafePosition, createGameAPI } from './functions';
import { ANIMATION_DELAY_MS } from './config';
import { runUserLine } from './scriptRunner';

// Define keyframes for animations
const characterBounce = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
`;

const executingMove = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
`;

const flowerSway = keyframes`
  0%, 100% {
    transform: rotate(-2deg);
  }
  50% {
    transform: rotate(2deg);
  }
`;

const grassWave = keyframes`
  0%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(1.1);
  }
`;

const riverFlow = keyframes`
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-40px);
  }
`;

const portalGlow = keyframes`
  0% {
    filter: drop-shadow(0 0 20px rgba(138, 43, 226, 0.8));
  }
  100% {
    filter: drop-shadow(0 0 30px rgba(138, 43, 226, 1));
  }
`;

// Create a custom theme
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#4a90e2',
    },
    secondary: {
      main: '#98FB98',
    },
    background: {
      default: '#1a1a1a',
      paper: '#2d2d2d',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 600,
      color: '#4a90e2',
    },
    h3: {
      fontWeight: 500,
      color: '#98FB98',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '@keyframes characterBounce': characterBounce,
        '@keyframes executingMove': executingMove,
        '@keyframes flowerSway': flowerSway,
        '@keyframes grassWave': grassWave,
        '@keyframes riverFlow': riverFlow,
        '@keyframes portalGlow': portalGlow,
      },
    },
  },
});

function App() {
  const [characterPosition, setCharacterPosition] = useState<Position>({ x: 0, y: 0 });
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const commandQueueRef = useRef<Array<() => void>>([]);
  const isProcessingRef = useRef(false);
  const currentPositionRef = useRef<Position>({ x: 0, y: 0 });
  const [isDebugMode, setIsDebugMode] = useState(false);

  // Check for debug mode in URL
  useEffect(() => {
    const checkDebugMode = () => {
      setIsDebugMode(window.location.hash === '#debug');
    };
    
    checkDebugMode();
    window.addEventListener('hashchange', checkDebugMode);
    
    return () => window.removeEventListener('hashchange', checkDebugMode);
  }, []);

  // Keep the ref in sync with state and ensure character is never on the river
  useEffect(() => {
    // Safety check: If character somehow ends up on row 4 (river), move them to a safe position
    if (characterPosition.y === 4) {
      const safePosition = { ...characterPosition, y: 3 }; // Move to row 3
      setCharacterPosition(safePosition);
      currentPositionRef.current = safePosition;
    } else {
      currentPositionRef.current = characterPosition;
    }
  }, [characterPosition]);





  const buildApi = () => {
    const applyPosition = (newPos: Position) => {
      const safe = ensureSafePosition(newPos, currentPositionRef.current);
      currentPositionRef.current = safe;
      setCharacterPosition(safe);
    };

    const enqueue = (_label: string, action: () => void) => {
      commandQueueRef.current.push(action);
      if (!isProcessingRef.current) {
        processNextCommand();
      }
    };

    return createGameAPI(
      {
        getPosition: () => currentPositionRef.current,
        setPosition: applyPosition,
        addHistory: (msg: string) => setCommandHistory(prev => [...prev, msg])
      },
      enqueue
    );
  };

  const handleCommand = (line: string) => {
    if (isExecuting) return;

    const api = buildApi();

    try {
      const historyConsole = {
        log: (...args: unknown[]) => setCommandHistory(prev => [...prev, String(args.join(' '))]),
        warn: (...args: unknown[]) => setCommandHistory(prev => [...prev, 'Warn: ' + String(args.join(' '))]),
        error: (...args: unknown[]) => setCommandHistory(prev => [...prev, 'Error: ' + String(args.join(' '))])
      } as const;
      runUserLine(line, api, historyConsole);
    } catch (err: any) {
      setCommandHistory(prev => [...prev, `Error: ${err?.message || String(err)}`]);
    }
  };

  const handleScript = (script: string) => {
    if (isExecuting) return;

    const api = buildApi();

    try {
      // Bind a console proxy that also logs into history
      const historyConsole = {
        log: (...args: unknown[]) => setCommandHistory(prev => [...prev, String(args.join(' '))]),
        warn: (...args: unknown[]) => setCommandHistory(prev => [...prev, 'Warn: ' + String(args.join(' '))]),
        error: (...args: unknown[]) => setCommandHistory(prev => [...prev, 'Error: ' + String(args.join(' '))])
      } as const;

      // dynamic import to avoid cycle
      const { runUserScript } = require('./scriptRunner');
      runUserScript(script, api, historyConsole);
    } catch (err: any) {
      setCommandHistory(prev => [...prev, `Error: ${err?.message || String(err)}`]);
    }
  };

  const processNextCommand = () => {
    if (commandQueueRef.current.length === 0) {
      setIsExecuting(false);
      isProcessingRef.current = false;
      return;
    }

    // Set executing state when we start processing
    if (!isProcessingRef.current) {
      isProcessingRef.current = true;
      setIsExecuting(true);
    }

    const action = commandQueueRef.current.shift()!;
    // Execute enqueued action closure (it updates position/history internally)
    action();
    
    // Schedule next command after delay
    setTimeout(() => {
      processNextCommand();
    }, ANIMATION_DELAY_MS);
  };

  const resetGame = () => {
    if (isExecuting) return; // Prevent reset while executing
    
    // Ensure character doesn't start on the river (row 4)
    let resetPosition = { x: 0, y: 0 };
    if (resetPosition.y === 4) {
      resetPosition = { x: 0, y: 3 }; // Move to row 3 if row 4 is blocked
    }
    
    currentPositionRef.current = resetPosition;
    setCharacterPosition(resetPosition);
    setCommandHistory([]);
    commandQueueRef.current = [];
    isProcessingRef.current = false;
    setIsExecuting(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Header */}
        <AppBar position="static" sx={{ bgcolor: 'background.paper', boxShadow: 1 }}>
          <Toolbar>
            <Typography variant="h4" component="h1" sx={{ flexGrow: 1, color: 'primary.main' }}>
              Code Quest Vibed
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              Move the character using function calls: moveUp(), moveDown(), moveLeft(), moveRight(). Use portal() when on either portal to teleport between (2,0) and (2,6).
            </Typography>
          </Toolbar>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3 }}>
            {/* Left side - Game Canvas */}
            <Box sx={{ flex: { xs: '1 1 100%', lg: '0 0 66.666667%' } }}>
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 2, 
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <GameGrid 
                  characterPosition={characterPosition} 
                  isExecuting={isExecuting}
                  isDebugMode={isDebugMode}
                />
              </Paper>
            </Box>
            
            {/* Right side - Controls and History */}
            <Box sx={{ flex: { xs: '1 1 100%', lg: '0 0 33.333333%' } }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Command Input */}
                <Paper 
                  elevation={3} 
                  sx={{ 
                    p: 2, 
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <CommandInput onExecuteCommand={handleCommand} onExecuteScript={handleScript} />
                </Paper>

                {/* Reset Button */}
                <Paper 
                  elevation={3} 
                  sx={{ 
                    p: 2, 
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <Button 
                    variant="contained" 
                    color="secondary"
                    onClick={resetGame}
                    disabled={isExecuting}
                    fullWidth
                    sx={{ 
                      py: 1.5,
                      fontWeight: 600,
                      textTransform: 'none'
                    }}
                  >
                    Reset Game
                  </Button>
                </Paper>
                
                {/* Command History */}
                <Paper 
                  elevation={3} 
                  sx={{ 
                    p: 2, 
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    flexGrow: 1
                  }}
                >
                  <Typography variant="h6" sx={{ mb: 2, color: 'secondary.main' }}>
                    Command History:
                  </Typography>
                  <Box 
                    sx={{ 
                      maxHeight: 300, 
                      overflowY: 'auto',
                      bgcolor: 'background.default',
                      borderRadius: 1,
                      p: 1
                    }}
                  >
                    {commandHistory.map((cmd, index) => (
                      <Paper
                        key={index}
                        sx={{
                          p: 1,
                          mb: 1,
                          bgcolor: 'background.paper',
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1
                        }}
                      >
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {cmd}
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                </Paper>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
