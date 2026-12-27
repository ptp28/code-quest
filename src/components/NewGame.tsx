import React from 'react';
import { Box, Button, Dialog } from '@mui/material';

/** Asks first, as a new game can't be undone. */
const NewGame: React.FC<{ onStart: () => void; onClose: () => void }> = ({ onStart, onClose }) => (
  <Dialog
    open
    onClose={onClose}
    aria-labelledby="new-game-title"
    aria-describedby="new-game-text"
    maxWidth="xs"
    fullWidth
    PaperProps={{ sx: { bgcolor: '#f8f8f8', color: '#404040', border: '4px solid #2868a0', p: { xs: 2, sm: 3 }, lineHeight: 1.9 } }}
  >
    <Box component="h2" id="new-game-title" sx={{ m: 0, mb: 1.5, fontSize: '1rem' }}>NEW GAME?</Box>
    <div id="new-game-text">This erases your badges, stars, Codedex pages and all your programs. They can't be brought back.</div>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
      <Button variant="contained" autoFocus onClick={onClose}>Keep playing</Button>
      <Button variant="outlined" color="error" onClick={onStart}>Erase and start again</Button>
    </Box>
  </Dialog>
);

export default NewGame;
