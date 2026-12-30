import React from 'react';
import { Box, Button, Dialog } from '@mui/material';
import { Hero, Region } from '../regions';
import { spriteUrl } from '../theme';

interface TrainerCardProps {
  region: Region;
  earned: string[];
  stars: string[];
  hero: Hero;
  onShowFame: () => void;
  onClose: () => void;
}

/** The badges and stars earned so far. */
const TrainerCard: React.FC<TrainerCardProps> = ({ region: { gyms, levels }, earned, stars, hero, onShowFame, onClose }) => (
  <Dialog
    open
    onClose={onClose}
    maxWidth="sm"
    fullWidth
    aria-labelledby="card-title"
    PaperProps={{
      sx: {
        p: { xs: 2, sm: 2.5 }, bgcolor: '#c83028', color: '#fff', border: '4px solid #802018',
        boxShadow: 'inset 0 0 0 3px #f0a090',
      },
    }}
  >
    <Box component="h2" id="card-title" sx={{ m: 0, mb: 2, fontSize: '1rem' }}>TRAINER CARD</Box>
    <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center' }}>
      <Box sx={{ px: 1, pt: 1, bgcolor: '#f8f0d8', borderRadius: '6px', lineHeight: 0 }}>
        <img src={spriteUrl(hero.portrait)} alt="" width={96} height={144} style={{ imageRendering: 'pixelated' }} />
      </Box>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <span>{hero.name}</span>
        <span>Badges {gyms.filter(({ badge }) => earned.includes(badge.name)).length}/{gyms.length}</span>
        <span>Stars {levels.filter(({ name }) => stars.includes(name)).length}/{levels.length}</span>
        <Box component="span" sx={{ fontSize: '0.65rem', lineHeight: 1.6, color: '#f8d8d0' }}>A star for every town won with a short program</Box>
      </Box>
    </Box>
    <Box component="ul" sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(5, 1fr)', sm: `repeat(${levels.length > 10 ? 8 : levels.length}, 1fr)` }, gap: 0.75, m: 0, my: 2.5, p: 0, listStyle: 'none' }}>
      {levels.map(({ name, badge }, i) => {
        const isEarned = earned.includes(badge.name);
        return (
          <Box
            component="li"
            key={badge.name}
            title={`${isEarned ? badge.name : '???'}, ${name}`}
            sx={{
              aspectRatio: '1',
              display: 'grid',
              placeItems: 'center',
              borderRadius: badge.isItem ? '50%' : '6px',
              bgcolor: isEarned ? '#f8f0d8' : '#982820',
              color: '#e8a090',
              '& img': { width: '80%', aspectRatio: '1', objectFit: 'contain', imageRendering: badge.isItem ? 'pixelated' : 'auto' },
            }}
          >
            {isEarned
              ? <img src={spriteUrl(`badges/${badge.sprite}`)} alt={badge.name} />
              : <span aria-label={`${name}, not won yet`}>{i + 1}</span>}
          </Box>
        );
      })}
    </Box>
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
      {levels.every(({ badge }) => earned.includes(badge.name)) && (
        <Button variant="contained" onClick={onShowFame} sx={{ mr: 'auto', bgcolor: '#f8d030', color: '#402010', '&:hover': { bgcolor: '#f8e078' } }}>Hall of Fame</Button>
      )}
      <Button variant="contained" onClick={onClose}>Close</Button>
    </Box>
  </Dialog>
);

export default TrainerCard;
