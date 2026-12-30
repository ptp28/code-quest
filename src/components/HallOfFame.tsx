import React, { useState } from 'react';
import { Box, Button, Dialog } from '@mui/material';
import { Hero, Region } from '../regions';
import { spriteUrl } from '../theme';
import ProfessorTalk from './ProfessorTalk';

interface HallOfFameProps {
  region: Region;
  hero: Hero;
  stars: number;
  onClose: () => void;
}

/** The ending: the professor gets the notebook back, and the trainer is shown with every badge. */
const HallOfFame: React.FC<HallOfFameProps> = ({ region, hero, stars, onClose }) => {
  const [hasHeard, setHasHeard] = useState(false);
  const { professor, ending } = region.story;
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
      {!hasHeard ? <ProfessorTalk professor={professor} lines={ending.talk} onDone={() => setHasHeard(true)} /> : (
        <>
          <Box sx={{ fontSize: '1.2rem', color: '#f8d030' }}>HALL OF FAME</Box>
          <Box sx={{ my: 1 }}>
            <img src={spriteUrl(hero.portrait)} alt="" width={64} height={96} style={{ imageRendering: 'pixelated' }} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${region.gyms.length}, 1fr)`, gap: 1, maxWidth: 440, mx: 'auto', mb: 1 }}>
            {region.gyms.map(({ badge }) => (
              <img key={badge.name} src={spriteUrl(`badges/${badge.sprite}`)} alt={badge.name} style={{ width: '100%', maxWidth: 44 }} />
            ))}
          </Box>
          <div>
            {hero.name}, congratulations! {ending.praise}
          </div>
          <Box sx={{ my: 1 }}>{ending.after(hero.name)}</Box>
          <Box sx={{ color: '#f8d030' }}>
            {stars === region.levels.length ? 'You have every star, too. A perfect journey!' : `Stars: ${stars} of ${region.levels.length}. The towns still have some to give.`}
          </Box>
          <Box sx={{ mt: 1 }}>{ending.next}</Box>
          <Button variant="contained" onClick={onClose} sx={{ mt: 1 }}>Continue</Button>
        </>
      )}
    </Dialog>
  );
};

export default HallOfFame;
