import { createTheme } from '@mui/material';

/** The letters of the game, unless the player has asked for larger ones that are easier to read. */
export const PIXEL_FONT = 'var(--letters)';
/** Set on the page for larger text. Sizes in rem grow with it; the editor has its own. */
export const LARGE_TEXT = 'large-text';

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
    MuiCssBaseline: {
      styleOverrides: {
        ':root': { '--letters': '"Press Start 2P", "Courier New", monospace', '--code-size': '14px', '--message-min': '0px', '--message-size': 'clamp(0.62rem, 0.95vw, 0.85rem)' },
        [`:root.${LARGE_TEXT}`]: { '--letters': 'Verdana, "DejaVu Sans", sans-serif', '--code-size': '17px', '--message-min': '0.95rem', '--message-size': '1rem', fontSize: '112.5%' },
      },
    },
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': { outline: '3px solid #f8d030', outlineOffset: 1 } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    // Every dialog is a window from the game; each adds its own colours and border
    MuiDialog: { styleOverrides: { paper: { borderRadius: 10, fontFamily: PIXEL_FONT, fontSize: '0.8rem' } } },
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
  },
});
