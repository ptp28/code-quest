import React, { useState } from 'react';
import { Box, Dialog } from '@mui/material';
import { spriteUrl } from '../theme';
import { Player } from '../types';
import OakTalk from './OakTalk';

const OPENING = [
  'Hello there! I am PROF. OAK. This world is full of creatures called Pokémon. My POKéDEX explains them all. But who explains computers?',
  'So I made this: the CODEDEX! It collects ideas of programming, one on each page. There is only one problem. It is blank. Will you help me?',
];

const Choice: React.FC<{ onChoose: (player: Player) => void }> = ({ onChoose }) => (
  <>
    <div>One last thing. Are you a boy, or are you a girl?</div>
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1.5, sm: 3 }, mt: 3 }}>
      {([['red', 'Boy'], ['leaf', 'Girl']] as [Player, string][]).map(([id, label]) => (
        <Box
          key={id}
          component="button"
          type="button"
          onClick={() => onChoose(id)}
          sx={{
            font: 'inherit',
            p: { xs: 1, sm: 2 },
            minWidth: 0,
            bgcolor: '#d8f0e0',
            color: 'inherit',
            border: '4px solid #70c8a0',
            borderRadius: '10px',
            cursor: 'pointer',
            '&:hover, &:focus-visible': { bgcolor: '#f8f0b0', borderColor: '#f8a030', outline: 'none' },
          }}
        >
          <img src={spriteUrl(`portrait-${id}.png`)} alt="" width={128} height={192} style={{ imageRendering: 'pixelated', display: 'block', maxWidth: '100%', height: 'auto' }} />
          {label}
        </Box>
      ))}
    </Box>
  </>
);

interface IntroProps {
  onChoose: (player: Player) => void;
  /** Left out at the start of a game. Later on, Oak only talks: the choice is made once. */
  onClose?: () => void;
}

/** The way the games open: Professor Oak says what is missing, then you choose who to play as. Pallet Town explains the rest. */
const Intro: React.FC<IntroProps> = ({ onChoose, onClose }) => {
  const [hasHeard, setHasHeard] = useState(false);
  return (
    <Dialog
      open
      onClose={onClose}
      aria-label="Professor Oak"
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { bgcolor: '#f8f8f8', color: '#404040', border: '4px solid #2868a0', p: { xs: 2, sm: 3 }, lineHeight: 1.9 } }}
    >
      {hasHeard ? <Choice onChoose={onChoose} /> : <OakTalk lines={OPENING} onDone={onClose || (() => setHasHeard(true))} />}
    </Dialog>
  );
};

export default Intro;
