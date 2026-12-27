import React, { useState } from 'react';
import { Box, Button, Dialog } from '@mui/material';
import { GYMS, LEVELS } from '../levels';
import { spriteUrl } from '../theme';
import { Player } from '../types';
import OakTalk from './OakTalk';

const ENDING = [
  'OAK: Nine pages, and not one of them blank! The very first CODEDEX is complete. You did not only read about programming. You did it.',
  'OAK: They told me what GIOVANNI wanted. To keep ideas for himself! But an idea only grows when you pass it on.',
  'OAK: So I will leave the CODEDEX by my door. One day a beginner will open it at page 1, and read: one step at a time.',
];

interface HallOfFameProps {
  player: Player;
  stars: number;
  onClose: () => void;
}

/** The ending: Professor Oak gets his notebook back, and the trainer is shown with all eight badges. */
const HallOfFame: React.FC<HallOfFameProps> = ({ player, stars, onClose }) => {
  const [hasHeard, setHasHeard] = useState(false);
  const name = player.toUpperCase();
  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="md"
      aria-label="Hall of Fame"
      PaperProps={{
        sx: {
          p: 2,
          textAlign: 'center',
          color: '#fff',
          backgroundImage: 'radial-gradient(circle at 50% 40%, #5080d0, #182858 70%)',
          border: '4px solid #f8d030',
          lineHeight: 1.8,
        },
      }}
    >
      {!hasHeard ? <OakTalk lines={ENDING} onDone={() => setHasHeard(true)} /> : (
        <>
          <Box sx={{ fontSize: '1.2rem', color: '#f8d030' }}>HALL OF FAME</Box>
          <Box sx={{ my: 1 }}>
            <img src={spriteUrl(`portrait-${player}.png`)} alt="" width={96} height={144} style={{ imageRendering: 'pixelated' }} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 1, maxWidth: 440, mx: 'auto', mb: 2 }}>
            {GYMS.map(({ badge }) => (
              <img key={badge.name} src={spriteUrl(`badges/${badge.sprite}`)} alt={badge.name} style={{ width: '100%', maxWidth: 44 }} />
            ))}
          </Box>
          <div>
            {name}, congratulations! Eight badges, nine pages. You are the CODE CHAMPION!
          </div>
          <Box sx={{ my: 2 }}>
            That evening you play MR. FUJI's flute. Far away, SNORLAX opens one eye. And in CERULEAN, SLOWBRO begins to dive.
            On the stone in VIRIDIAN, there is one more name: {name}.
          </Box>
          <Box sx={{ color: '#f8d030' }}>
            {stars === LEVELS.length ? 'You have every star, too. A perfect journey!' : `Stars: ${stars} of ${LEVELS.length}. The towns still have some to give.`}
          </Box>
          <Button variant="contained" onClick={onClose} sx={{ mt: 2 }}>Continue</Button>
        </>
      )}
    </Dialog>
  );
};

export default HallOfFame;
