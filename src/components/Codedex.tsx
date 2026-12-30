import React, { useState } from 'react';
import { Box, Button, Dialog } from '@mui/material';
import { Hero, Region } from '../regions';
import { playSound } from '../sounds';
import { codeBox } from './Example';
import { highlight } from './highlight';

interface CodedexProps {
  region: Region;
  /** Names of the badges earned: each one comes with a page. */
  earned: string[];
  /** Whether the road to a town is open, by its level number. Its page is then a draft until the badge is won. */
  isReached: (index: number) => boolean;
  /** The player's own programs from the practice rounds, by level name. */
  practised: Record<string, string>;
  hero: Hero;
  /** The page to open first, counted from 0. */
  first: number;
  onPractise: (index: number) => void;
  onHearProfessor: () => void;
  onClose: () => void;
}

/** The professor's notebook: like a Pokédex, but it collects programming ideas. One page per town. */
const Codedex: React.FC<CodedexProps> = ({ region: { levels, story }, earned, isReached, practised, hero, first, onPractise, onHearProfessor, onClose }) => {
  const [index, setIndex] = useState(first);
  const isFilled = (i: number) => earned.includes(levels[i].badge.name);
  const { name, page, practice } = levels[index];
  const isKnown = (i: number) => isFilled(i) || isReached(i + 1);
  const code = (text: string) => (
    <Box component="pre" sx={{ ...codeBox, p: 1.5, maxHeight: 180, overflowY: 'auto', font: '14px/22px Menlo, Consolas, monospace' }}>{highlight(text)}</Box>
  );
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
        <span>Pages {levels.filter((_, i) => isFilled(i)).length}/{levels.length}</span>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '250px minmax(0, 1fr)' }, gap: 1.5 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: '1fr' }, gap: 0.5, alignContent: 'start', maxHeight: { sm: 'min(440px, calc(100vh - 230px))' }, overflowY: 'auto' }}>
          {levels.map((level, i) => (
            <Box
              key={level.name}
              component="button"
              type="button"
              autoFocus={i === first}
              aria-pressed={i === index}
              aria-label={`${number(i)} ${isFilled(i) ? level.page.idea : isKnown(i) ? `${level.page.idea}, not signed yet` : 'blank'}`}
              onClick={() => { playSound('page'); setIndex(i); }}
              sx={{
                font: 'inherit', textAlign: 'left', px: 1, py: 0.75, border: '2px solid #802018', borderRadius: '6px', cursor: 'pointer',
                bgcolor: i === index ? '#f8d030' : '#982820', color: i === index ? '#402010' : '#fff',
                '&:focus-visible': { outline: '3px solid #fff' },
              }}
            >
              {number(i)} <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{isKnown(i) ? level.page.idea : '-----'}</Box>
            </Box>
          ))}
        </Box>
        <Box sx={{ minHeight: 300, p: 2, bgcolor: '#f8f0d8', color: '#483828', border: '4px solid #802018', borderRadius: '8px' }}>
          {isKnown(index) ? (
            <>
              <Box sx={{ fontSize: '1rem' }}>{page.idea}</Box>
              <Box sx={{ color: '#805830', mb: 1.5 }}>{name}. {isFilled(index) ? `Written by ${page.teacher}` : 'Not signed yet'}</Box>
              {isFilled(index) && <Box sx={{ mb: 2 }}>{page.says}</Box>}
              <div>{page.caption}</div>
              {code(page.example)}
              {!isFilled(index) && <Box sx={{ mt: 2 }}>Win this town, and {page.teacher} will write the rest.</Box>}
              {isFilled(index) && practice && practised[name] && (
                <Box sx={{ mt: 2 }}>
                  <div>{practice.concept}, by {hero.name}</div>
                  {code(practised[name].trim())}
                </Box>
              )}
              {isFilled(index) && practice && (
                <Button variant="outlined" sx={{ mt: 2, color: '#2868a0', borderColor: '#2868a0' }} onClick={() => onPractise(index + 1)}>
                  Practice: {practice.concept}
                </Button>
              )}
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
        <Button sx={{ color: '#fff' }} onClick={onHearProfessor}>Hear {story.professor.shortName} again</Button>
        <Button variant="contained" onClick={onClose}>Close</Button>
      </Box>
    </Dialog>
  );
};

export default Codedex;
