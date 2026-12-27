import React from 'react';
import { Box, Button, Dialog } from '@mui/material';
import Home from '@mui/icons-material/Home';
import { PLACES } from '../levels';
import { ROUTES } from '../routes';
import { PIXEL_FONT, spriteUrl } from '../theme';

interface TownMapProps {
  current: number;
  earned: string[];
  stars: string[];
  isUnlocked: (index: number) => boolean;
  onTravel: (index: number) => void;
  /** The route the player is on, if any. */
  currentRoute?: number;
  /** Names of the routes done. */
  travelled: string[];
  isRouteOpen: (index: number) => boolean;
  onTakeRoute: (index: number) => void;
  onClose: () => void;
}

/** Level select: the towns in order, joined by a route that opens up badge by badge. */
const TownMap: React.FC<TownMapProps> = ({ current, earned, stars, isUnlocked, onTravel, currentRoute, travelled, isRouteOpen, onTakeRoute, onClose }) => (
  <Dialog
    open
    onClose={onClose}
    maxWidth="md"
    fullWidth
    aria-labelledby="map-title"
    PaperProps={{
      sx: {
        p: { xs: 1.5, sm: 2.5 }, bgcolor: '#70c8a0', color: '#183828', border: '4px solid #286850',
        boxShadow: 'inset 0 0 0 3px #b8f0d0', fontSize: '0.75rem', lineHeight: 1.8,
      },
    }}
  >
    <Box component="h2" id="map-title" sx={{ m: 0, mb: 2.5, fontSize: '1rem' }}>TOWN MAP</Box>
    <Box component="nav" aria-label="Towns" sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, 1fr)', md: `repeat(${PLACES.length}, 1fr)` }, rowGap: 1.5 }}>
      {PLACES.map((level, index) => {
        const open = isUnlocked(index);
        const done = earned.includes(level.badge.name);
        const isCurrent = index === current && currentRoute === undefined;
        return (
          <Box
            key={level.name}
            component="button"
            type="button"
            onClick={() => onTravel(index)}
            disabled={!open}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`${level.isHome ? '' : `Level ${index}, `}${level.name}${open ? '' : ', locked'}${done ? `, ${level.badge.name} earned` : ''}`}
            title={open ? level.concept : `Get the ${PLACES[index - 1].badge.name} to open this`}
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.25,
              p: 0.5,
              border: 0,
              borderRadius: '6px',
              bgcolor: 'transparent',
              color: '#183828',
              font: '600 0.8rem/1.3 system-ui, sans-serif',
              cursor: open ? 'pointer' : 'default',
              '&:focus-visible': { outline: '3px solid #20386c' },
              '&:hover:enabled .town': { transform: 'scale(1.12)' },
              // The route runs behind the towns, from the middle of one to the next
              '&::before': index === 0 ? {} : {
                content: '""',
                display: { xs: index % 3 ? 'block' : 'none', md: 'block' },
                position: 'absolute',
                top: 17,
                right: '50%',
                width: '100%',
                height: 8,
                bgcolor: open ? '#f8d878' : '#58a080',
                borderBlock: `2px solid ${open ? '#c89838' : '#408868'}`,
              },
            }}
          >
            <Box
              className="town"
              sx={{
                position: 'relative',
                zIndex: 1, // above the route
                width: 34,
                height: 34,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '8px',
                fontFamily: PIXEL_FONT,
                fontSize: '0.75rem',
                color: open ? '#fff' : '#d8f0e4',
                bgcolor: !open ? '#306850' : done ? '#f8f0d8' : '#c83028',
                border: `3px solid ${isCurrent ? '#20386c' : open ? '#802018' : '#204838'}`,
                boxShadow: isCurrent ? '0 0 0 3px #fff' : 'none',
              }}
            >
              {done
                ? <img src={spriteUrl(`badges/${level.badge.sprite}`)} alt="" width={24} style={{ imageRendering: level.badge.isItem ? 'pixelated' : 'auto' }} />
                : level.isHome ? <Home fontSize="small" /> : index}
              {stars.includes(level.name) && (
                <Box component="span" title="Star: finished in few lines" sx={{ position: 'absolute', top: -12, right: -10, fontSize: '1rem', color: '#f8d030', WebkitTextStroke: '1px #805010' }}>★</Box>
              )}
            </Box>
            <span>{level.name}</span>
            {isCurrent && <Box component="span" sx={{ px: 0.5, borderRadius: '4px', bgcolor: '#20386c', color: '#fff', fontSize: '0.65rem', whiteSpace: 'nowrap' }}>You are here</Box>}
          </Box>
        );
      })}
    </Box>
    <Box component="h3" sx={{ mt: 3, mb: 1, fontSize: '0.75rem' }}>ROUTES</Box>
    <Box component="nav" aria-label="Routes" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {ROUTES.map(({ name, title }, index) => {
        const open = isRouteOpen(index);
        const done = travelled.includes(name);
        const isCurrent = index === currentRoute;
        return (
          <Button
            key={name}
            size="small"
            variant="contained"
            disabled={!open}
            onClick={() => onTakeRoute(index)}
            title={open ? title : 'Win the town before it to open this route'}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`${name}${done ? ', done' : ''}`}
            sx={{
              color: '#483008', bgcolor: '#f8d878', border: `2px solid ${isCurrent ? '#20386c' : '#c89838'}`, boxShadow: isCurrent ? '0 0 0 2px #fff' : 'none',
              '&:hover': { bgcolor: '#f8e8a8' }, '&.Mui-disabled': { color: '#204838', bgcolor: '#58a080', borderColor: '#408868' },
            }}
          >
            {name}{done && ' ✓'}
          </Button>
        );
      })}
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 2, mt: 2.5 }}>
      <span>Win a town to open the road to the next. A star means a short program. Routes are optional, and have no map: there you write programs with text and numbers.</span>
      <Button variant="contained" onClick={onClose}>Close</Button>
    </Box>
  </Dialog>
);

export default TownMap;
