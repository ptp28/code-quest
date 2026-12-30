import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import MapIcon from '@mui/icons-material/Map';
import MenuBook from '@mui/icons-material/MenuBook';
import RestartAlt from '@mui/icons-material/RestartAlt';
import { Region } from '../regions';
import { PIXEL_FONT, spriteUrl } from '../theme';
import Settings, { SettingsProps } from './Settings';

interface AppHeaderProps {
  region: Region;
  earned: string[];
  /** A program is running, so nothing here may change what is on the map. */
  isRunning: boolean;
  onOpen: (dialog: 'map' | 'codedex' | 'card' | 'newGame') => void;
  settings: SettingsProps;
}

/** Left out on phones, where there is only room for the icon. */
const Label: React.FC<{ children: string }> = ({ children }) => (
  <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>{children}</Box>
);

const AppHeader: React.FC<AppHeaderProps> = ({ region: { gyms, levels }, earned, isRunning, onOpen, settings }) => {
  const button = { minWidth: 0, whiteSpace: 'nowrap', '& .MuiButton-startIcon': { mr: { xs: 0, md: 0.75 } } };
  const yellow = { ...button, color: '#402010', bgcolor: '#f8d030', '&:hover': { bgcolor: '#f8e078' } };
  const pages = levels.filter(({ badge }) => earned.includes(badge.name)).length;
  const badges = gyms.filter(({ badge }) => earned.includes(badge.name));
  return (
    <Box component="header" sx={{ bgcolor: '#c83028', borderBottom: '4px solid #f8d030', px: { xs: 1.5, md: 2 }, py: 0.75, display: 'flex', alignItems: 'center', gap: { xs: '5px', md: 1 } }}>
      <Typography component="h1" sx={{ '& a': { color: 'inherit', textDecoration: 'none' }, mr: 'auto', whiteSpace: 'nowrap', color: '#fff', fontFamily: PIXEL_FONT, fontSize: { xs: '0.66rem', sm: '1rem' }, lineHeight: 1.6, textShadow: '2px 2px 0 #802018' }}>
        <a href={`${process.env.PUBLIC_URL}/`} title="To the front page">Poké Code</a>
      </Typography>
      <Button size="small" startIcon={<MapIcon />} disabled={isRunning} onClick={() => onOpen('map')} title="Town map" aria-label="Town map" sx={yellow}>
        <Label>Town map</Label>
      </Button>
      <Button size="small" startIcon={<MenuBook />} disabled={isRunning} onClick={() => onOpen('codedex')} title="Codedex"
        aria-label={`Codedex, ${pages} of ${levels.length} pages`} sx={yellow}>
        <Label>Codedex</Label>&nbsp;{pages}/{levels.length}
      </Button>
      <Button
        size="small"
        startIcon={<img src={spriteUrl(`badges/${(badges[badges.length - 1] || gyms[0]).badge.sprite}`)} alt="" width={20} style={{ filter: badges.length ? 'none' : 'grayscale(1) opacity(0.6)' }} />}
        disabled={isRunning}
        onClick={() => onOpen('card')}
        title="Trainer card"
        aria-label={`Trainer card, ${badges.length} of ${gyms.length} badges`}
        sx={yellow}
      >
        <Label>Badges</Label>&nbsp;{badges.length}/{gyms.length}
      </Button>
      <Button size="small" variant="outlined" startIcon={<RestartAlt />} disabled={isRunning} onClick={() => onOpen('newGame')} title="New game" aria-label="New game"
        sx={{ ...button, color: '#fff', borderColor: '#f0a090', '&:hover': { borderColor: '#fff' } }}>
        <Label>New game</Label>
      </Button>
      <Settings {...settings} />
    </Box>
  );
};

export default AppHeader;
