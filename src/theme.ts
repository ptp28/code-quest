import { createTheme } from '@mui/material';

export const PIXEL_FONT = '"Press Start 2P", "Courier New", monospace';

/** The address of an image in public/sprites. */
export const spriteUrl = (name: string): string => `${process.env.PUBLIC_URL}/sprites/${name}`;

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#8cc0f8', contrastText: '#102038' },
    secondary: { main: '#98FB98' },
    background: { default: '#203048', paper: '#28384f' },
  },
  components: {
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': { outline: '3px solid #f8d030', outlineOffset: 1 } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    // Every dialog is a window from the game; each adds its own colours and border
    MuiDialog: { styleOverrides: { paper: { borderRadius: 10, fontFamily: PIXEL_FONT, fontSize: '0.8rem' } } },
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
  },
});
