import React from 'react';
import { Box, keyframes } from '@mui/material';
import { PIXEL_FONT } from '../theme';

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

// Two flashes, like the start of a battle. Keep it under three per second.
const flash = keyframes`
  0%, 50%, 100% { opacity: 0; }
  15%, 65% { opacity: 0.85; }
`;
const slideIn = keyframes`
  from { transform: translateX(-102%); }
  to { transform: none; }
`;
const slideOut = keyframes`
  from { transform: none; visibility: visible; }
  to { transform: translateX(102%); visibility: hidden; }
`;
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const fadeOut = keyframes`
  from { opacity: 1; visibility: visible; }
  to { opacity: 0; visibility: hidden; }
`;

// The banner waits for the flash and a moment of the victory pose, stays two
// seconds, then leaves by itself.
const timing = (enter: string, leave: string) =>
  `${enter} 0.3s 1.2s ease-out both, ${leave} 0.3s 3.5s ease-in forwards`;

/**
 * Flash and banner, played once each time it is mounted.
 * Fills its parent, which must be positioned and clip its overflow. Sizes are in
 * cqw (percent of the map's width) so it scales with the map.
 */
const LevelCompleteBanner: React.FC<{ title: string; badgeName: string; badgeImage: string; isPixelArt?: boolean }> = ({ title, badgeName, badgeImage, isPixelArt }) => (
  // The message box already announces the win to screen readers
  <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', containerType: 'inline-size' }}>
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        bgcolor: '#fff',
        opacity: 0,
        animation: `${flash} 0.7s linear`,
        [REDUCED_MOTION]: { animation: 'none' },
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        height: '21cqw',
        mt: '-10.5cqw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '3cqw',
        bgcolor: '#20386c',
        borderBlock: '1.1cqw solid #f8d030',
        boxShadow: '0 0 0 0.8cqw #101c38',
        color: '#fff',
        fontFamily: PIXEL_FONT,
        lineHeight: 1.6,
        animation: timing(`${slideIn}`, `${slideOut}`),
        [REDUCED_MOTION]: { animation: timing(`${fadeIn}`, `${fadeOut}`) },
      }}
    >
      <Box component="img" src={badgeImage} alt="" sx={{ width: '11cqw', imageRendering: isPixelArt ? 'pixelated' : 'auto' }} />
      <div>
        <Box sx={{ fontSize: '3.3cqw', textShadow: '0.5cqw 0.5cqw 0 #101c38' }}>{title}</Box>
        <Box sx={{ fontSize: '2cqw', color: '#f8d030' }}>{badgeName}</Box>
      </div>
    </Box>
  </Box>
);

export default LevelCompleteBanner;
