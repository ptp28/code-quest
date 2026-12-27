import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { PIXEL_FONT } from '../theme';

const LETTER_MS = 18;

const Typing: React.FC<{ text: string }> = ({ text }) => {
  const [shown, setShown] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0);

  useEffect(() => {
    if (shown >= text.length) return;
    const timer = window.setTimeout(() => setShown(n => n + 1), LETTER_MS);
    return () => window.clearTimeout(timer);
  }, [shown, text]);

  // The hidden half keeps its space so words never jump to the next line mid-word
  return (
    <span aria-hidden onClick={() => setShown(text.length)}>
      {text.slice(0, shown)}
      <span style={{ visibility: 'hidden' }}>{text.slice(shown)}</span>
    </span>
  );
};

/** Types text out like the games do. Screen readers get it whole. */
export const TypedText: React.FC<{ text: string }> = ({ text }) => (
  <>
    <Typing key={text} text={text} />
    <Box component="span" role="status" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>
      {text}
    </Box>
  </>
);

/** FireRed-style message window. */
const DialogBox: React.FC<{ text: string; image?: string; isPixelArt?: boolean; children?: React.ReactNode }> = ({ text, image, isPixelArt, children }) => (
  <Box
    sx={{
      // The same height for every message, so the map above never changes size
      minHeight: 104,
      height: { md: 152 },
      flexShrink: 0,
      overflowY: { md: 'auto' },
      px: 2,
      py: { xs: 1.25, md: 0.5 },
      display: 'flex',
      flexWrap: { xs: 'wrap', md: 'nowrap' },
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: { xs: 2, md: 1.5, lg: 2 },
      bgcolor: '#f8f8f8',
      color: '#404040',
      border: '4px solid #2868a0',
      borderRadius: '10px',
      boxShadow: 'inset 0 0 0 3px #a0d0e0',
      fontFamily: PIXEL_FONT,
      fontSize: { xs: '0.75rem', sm: '0.85rem', md: 'clamp(0.62rem, 0.95vw, 0.85rem)' },
      lineHeight: { xs: 1.7, md: 1.5 },
      textShadow: '1px 1px 0 #d0d0c8',
    }}
  >
    {image && <Box component="img" src={image} alt="" sx={{ width: { xs: 56, md: 40, lg: 56 }, imageRendering: isPixelArt ? 'pixelated' : 'auto' }} />}
    <Box sx={{ flex: '1 1 220px' }}><TypedText text={text} /></Box>
    {children}
  </Box>
);

export default DialogBox;
