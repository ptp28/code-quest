import React, { useState } from 'react';
import { Box, Button, Dialog } from '@mui/material';
import { LEVELS } from '../levels';
import { playSound } from '../sounds';
import { highlight } from './highlight';

interface CodedexProps {
  /** Names of the badges earned: each one comes with a page. */
  earned: string[];
  /** The page to open first, counted from 0. */
  first: number;
  onHearOak: () => void;
  onClose: () => void;
}

/** Oak's notebook: like a Pokédex, but it collects programming ideas. One page per town. */
const Codedex: React.FC<CodedexProps> = ({ earned, first, onHearOak, onClose }) => {
  const [index, setIndex] = useState(first);
  const isFilled = (i: number) => earned.includes(LEVELS[i].badge.name);
  const { name, page } = LEVELS[index];
  const number = (i: number) => `No.${String(i + 1).padStart(3, '0')}`;

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="codedex-title"
      PaperProps={{
        sx: {
          p: { xs: 1.5, sm: 2.5 }, bgcolor: '#c83028', color: '#fff', border: '4px solid #802018',
          boxShadow: 'inset 0 0 0 3px #f0a090', fontSize: '0.75rem', lineHeight: 1.8,
        },
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
        <Box component="h2" id="codedex-title" sx={{ m: 0, fontSize: '1rem' }}>CODEDEX</Box>
        <span>Pages {LEVELS.filter((_, i) => isFilled(i)).length}/{LEVELS.length}</span>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '250px 1fr' }, gap: 1.5 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: '1fr' }, gap: 0.5, alignContent: 'start' }}>
          {LEVELS.map((level, i) => (
            <Box
              key={level.name}
              component="button"
              type="button"
              aria-pressed={i === index}
              aria-label={`${number(i)} ${isFilled(i) ? level.page.idea : 'blank'}`}
              onClick={() => { playSound('page'); setIndex(i); }}
              sx={{
                font: 'inherit', textAlign: 'left', px: 1, py: 0.75, border: '2px solid #802018', borderRadius: '6px', cursor: 'pointer',
                bgcolor: i === index ? '#f8d030' : '#982820', color: i === index ? '#402010' : '#fff',
                '&:focus-visible': { outline: '3px solid #fff' },
              }}
            >
              {number(i)} <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{isFilled(i) ? level.page.idea : '-----'}</Box>
            </Box>
          ))}
        </Box>
        <Box sx={{ minHeight: 300, p: 2, bgcolor: '#f8f0d8', color: '#483828', border: '4px solid #802018', borderRadius: '8px' }}>
          {isFilled(index) ? (
            <>
              <Box sx={{ fontSize: '1rem' }}>{page.idea}</Box>
              <Box sx={{ color: '#886848', mb: 1.5 }}>{name}. Written by {page.teacher}</Box>
              <div>{page.says}</div>
              <Box component="pre" sx={{ m: 0, mt: 2, p: 1.5, bgcolor: '#181c28', color: '#e8e8f0', borderRadius: '6px', overflowX: 'auto', font: '14px/22px Menlo, Consolas, monospace' }}>
                {highlight(page.example)}
              </Box>
            </>
          ) : (
            <>
              <Box sx={{ fontSize: '1rem', mb: 1.5 }}>?????</Box>
              <div>This page is still blank. Somebody in {name.toUpperCase()} can fill it in.</div>
            </>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1.5 }}>
        <Button sx={{ color: '#fff' }} onClick={onHearOak}>Hear OAK again</Button>
        <Button variant="contained" onClick={onClose}>Close</Button>
      </Box>
    </Dialog>
  );
};

export default Codedex;
