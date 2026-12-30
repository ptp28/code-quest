import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import { Story } from '../regions';
import { playSound } from '../sounds';
import { spriteUrl } from '../theme';
import { TypedText } from './DialogBox';

interface ProfessorTalkProps {
  professor: Story['professor'];
  lines: string[];
  onDone: () => void;
}

/** The region's professor says a few lines, one at a time. */
const ProfessorTalk: React.FC<ProfessorTalkProps> = ({ professor, lines, onDone }) => {
  const [index, setIndex] = useState(0);
  const next = () => {
    playSound('select');
    if (index < lines.length - 1) setIndex(index + 1);
    else onDone();
  };

  return (
    <Box sx={{ display: 'grid', justifyItems: 'center', gap: 2 }}>
      <img src={spriteUrl(professor.sprite)} alt={professor.name} width={96} height={144} style={{ imageRendering: 'pixelated' }} />
      <Box sx={{ width: '100%', minHeight: { xs: '10em', sm: '6em' } }}><TypedText text={lines[index]} /></Box>
      <Button variant="contained" autoFocus onClick={next}>Next ({index + 1}/{lines.length})</Button>
    </Box>
  );
};

export default ProfessorTalk;
