import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import { playSound } from '../sounds';
import { spriteUrl } from '../theme';
import { TypedText } from './DialogBox';

/** Professor Oak says a few lines, one at a time. */
const OakTalk: React.FC<{ lines: string[]; onDone: () => void }> = ({ lines, onDone }) => {
  const [index, setIndex] = useState(0);
  const next = () => {
    playSound('select');
    if (index < lines.length - 1) setIndex(index + 1);
    else onDone();
  };

  return (
    <Box sx={{ display: 'grid', justifyItems: 'center', gap: 2 }}>
      <img src={spriteUrl('oak.png')} alt="Professor Oak" width={96} height={144} style={{ imageRendering: 'pixelated' }} />
      <Box sx={{ width: '100%', minHeight: { xs: '10em', sm: '6em' } }}><TypedText text={lines[index]} /></Box>
      <Button variant="contained" autoFocus onClick={next}>Next ({index + 1}/{lines.length})</Button>
    </Box>
  );
};

export default OakTalk;
