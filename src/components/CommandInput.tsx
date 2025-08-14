import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Chip,
  Stack,
  Alert
} from '@mui/material';
import { PlayArrow, Clear, Code } from '@mui/icons-material';

interface CommandInputProps {
  onExecuteCommand: (command: string) => void;
  onExecuteScript?: (script: string) => void;
}

const CommandInput: React.FC<CommandInputProps> = ({ onExecuteCommand, onExecuteScript }) => {
  const [commands, setCommands] = useState(`moveRight()
moveRight()
moveDown()
moveDown()`);
  
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [suggestions] = useState([
    'moveUp()',
    'moveDown()', 
    'moveLeft()',
    'moveRight()',
    'portal()'
  ]);

  const executeAllCommands = async () => {
    if (isExecuting) return;
    
    setIsExecuting(true);
    setCurrentLine(0);
    
    if (onExecuteScript) {
      onExecuteScript(commands);
      // Let the queue drain
      await new Promise(resolve => setTimeout(resolve, 50));
    } else {
      const commandLines = commands
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('//'));
      
      for (let i = 0; i < commandLines.length; i++) {
        const command = commandLines[i];
        setCurrentLine(i + 1);
        onExecuteCommand(command);
        await new Promise(resolve => setTimeout(resolve, 400));
      }
    }
    
    setIsExecuting(false);
    setCurrentLine(0);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setCommands(prev => prev + '\n' + suggestion);
  };

  const clearEditor = () => {
    setCommands('');
  };

  const executeSingleCommand = (command: string) => {
    onExecuteCommand(command);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Code sx={{ color: 'primary.main' }} />
        <Typography variant="h6" sx={{ color: 'primary.main' }}>
          Command Editor
        </Typography>
      </Box>

      {/* Command Input */}
      <TextField
        multiline
        rows={6}
        value={commands}
        onChange={(e) => setCommands(e.target.value)}
        placeholder={onExecuteScript ? "Write full JavaScript here. You can use moveUp(), moveDown(), moveLeft(), moveRight(), portal(), console.log(), for/if, etc." : "Type function calls here (one per line)\nExamples: moveUp(), moveDown(), moveLeft(), moveRight(), portal()"}
        variant="outlined"
        fullWidth
        sx={{
          '& .MuiOutlinedInput-root': {
            fontFamily: 'monospace',
            fontSize: '14px',
            bgcolor: 'background.default',
            '& fieldset': {
              borderColor: 'divider',
            },
            '&:hover fieldset': {
              borderColor: 'primary.main',
            },
            '&.Mui-focused fieldset': {
              borderColor: 'primary.main',
            },
          },
        }}
      />

      {/* Quick Commands */}
      <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
        <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
          Quick insert commands:
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {suggestions.map((suggestion) => (
            <Chip
              key={suggestion}
              label={suggestion}
              onClick={() => handleSuggestionClick(suggestion)}
              disabled={isExecuting}
              variant={suggestion.includes('portal') ? 'filled' : 'outlined'}
              color={suggestion.includes('portal') ? 'secondary' : 'default'}
              size="small"
              sx={{
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: suggestion.includes('portal') ? 'secondary.dark' : 'primary.main',
                  color: 'white',
                },
              }}
            />
          ))}
        </Stack>
      </Paper>

      {/* Control Buttons */}
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<PlayArrow />}
          onClick={executeAllCommands}
          disabled={isExecuting}
          fullWidth
          sx={{
            py: 1.5,
            fontWeight: 600,
            textTransform: 'none',
          }}
        >
          {isExecuting ? `Executing... (${currentLine})` : 'Execute All'}
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<Clear />}
          onClick={clearEditor}
          disabled={isExecuting}
          sx={{
            py: 1.5,
            fontWeight: 600,
            textTransform: 'none',
            minWidth: 120,
          }}
        >
          Clear
        </Button>
      </Stack>

      {/* Movement Commands */}
      <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
        <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
          Movement Commands:
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {suggestions.slice(0, 4).map((suggestion) => (
            <Button
              key={suggestion}
              variant="outlined"
              size="small"
              onClick={() => executeSingleCommand(suggestion)}
              disabled={isExecuting}
              sx={{
                textTransform: 'none',
                minWidth: 80,
              }}
            >
              {suggestion}
            </Button>
          ))}
        </Stack>
      </Paper>

      {/* Portal Commands */}
      <Paper sx={{ p: 2, bgcolor: 'background.default', border: '2px solid', borderColor: 'secondary.main' }}>
        <Typography variant="subtitle2" sx={{ mb: 1, color: 'secondary.main', fontWeight: 'bold' }}>
          🌟 Portal Commands:
        </Typography>
        <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary', fontSize: '0.8rem' }}>
          Stand on the portal at (2,0) and use these commands to teleport to (2,6)
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {suggestions.slice(4).map((suggestion) => (
            <Button
              key={suggestion}
              variant="contained"
              color="secondary"
              size="small"
              onClick={() => executeSingleCommand(suggestion)}
              disabled={isExecuting}
              sx={{
                textTransform: 'none',
                minWidth: 80,
                fontWeight: 'bold',
              }}
            >
              {suggestion}
            </Button>
          ))}
        </Stack>
      </Paper>

      {/* Help Section */}
      <Alert severity="info" sx={{ mt: 1 }}>
        <Typography variant="body2">
          <strong>Tips:</strong>
        </Typography>
        <Typography variant="body2" component="ul" sx={{ mt: 1, mb: 0, pl: 2 }}>
          <li>Write one command per line</li>
          <li>Use Execute All to run multiple commands</li>
          <li>Lines starting with // are comments</li>
          <li>Commands execute sequentially with a small delay</li>
          <li>Use portal commands when standing on the portal at (2,0)</li>
        </Typography>
      </Alert>
    </Box>
  );
};

export default CommandInput;
