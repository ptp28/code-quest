import React from 'react';
import { Box, Button, IconButton, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import BugReport from '@mui/icons-material/BugReport';
import MapIcon from '@mui/icons-material/Map';
import MenuBook from '@mui/icons-material/MenuBook';
import MusicNote from '@mui/icons-material/MusicNote';
import MusicOff from '@mui/icons-material/MusicOff';
import VolumeOff from '@mui/icons-material/VolumeOff';
import VolumeUp from '@mui/icons-material/VolumeUp';
import { GYMS, LEVELS } from '../levels';
import { PIXEL_FONT, spriteUrl } from '../theme';
import { Player } from '../types';

interface AppHeaderProps {
  earned: string[];
  player: Player;
  isMuted: boolean;
  isMusicOn: boolean;
  isDebugMode: boolean;
  /** A program is running, so nothing here may change what is on the map. */
  isRunning: boolean;
  onOpen: (dialog: 'map' | 'codedex' | 'card') => void;
  onChoosePlayer: (player: Player) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleDebug: () => void;
}

/** Left out on phones, where there is only room for the icon. */
const Label: React.FC<{ children: string }> = ({ children }) => (
  <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>{children}</Box>
);

const AppHeader: React.FC<AppHeaderProps> = ({
  earned, player, isMuted, isMusicOn, isDebugMode, isRunning, onOpen, onChoosePlayer, onToggleSound, onToggleMusic, onToggleDebug,
}) => {
  const yellow = { minWidth: 0, whiteSpace: 'nowrap', '& .MuiButton-startIcon': { mr: { xs: 0, md: 0.75 } }, color: '#402010', bgcolor: '#f8d030', '&:hover': { bgcolor: '#f8e078' } };
  const pages = LEVELS.filter(({ badge }) => earned.includes(badge.name)).length;
  const badges = GYMS.filter(({ badge }) => earned.includes(badge.name));
  return (
    <Box component="header" sx={{ bgcolor: '#c83028', borderBottom: '4px solid #f8d030', px: { xs: 1.5, md: 2 }, py: 0.75, display: 'flex', flexWrap: { xs: 'wrap', md: 'nowrap' }, alignItems: 'center', gap: 1 }}>
      <Typography component="h1" sx={{ mr: 'auto', whiteSpace: 'nowrap', color: '#fff', fontFamily: PIXEL_FONT, fontSize: '1rem', lineHeight: 1.6, textShadow: '2px 2px 0 #802018' }}>
        Codedex Quest
      </Typography>
      <Button size="small" startIcon={<MapIcon />} disabled={isRunning} onClick={() => onOpen('map')} title="Town map" aria-label="Town map" sx={yellow}>
        <Label>Town map</Label>
      </Button>
      <Button size="small" startIcon={<MenuBook />} disabled={isRunning} onClick={() => onOpen('codedex')} title="Codedex"
        aria-label={`Codedex, ${pages} of ${LEVELS.length} pages`} sx={yellow}>
        <Label>Codedex</Label>&nbsp;{pages}/{LEVELS.length}
      </Button>
      <Button
        size="small"
        startIcon={<img src={spriteUrl(`badges/${(badges[badges.length - 1] || GYMS[0]).badge.sprite}`)} alt="" width={20} style={{ filter: badges.length ? 'none' : 'grayscale(1) opacity(0.6)' }} />}
        disabled={isRunning}
        onClick={() => onOpen('card')}
        title="Trainer card"
        aria-label={`Trainer card, ${badges.length} of ${GYMS.length} badges`}
        sx={yellow}
      >
        <Label>Badges</Label>&nbsp;{badges.length}/{GYMS.length}
      </Button>
      <ToggleButtonGroup size="small" exclusive value={player} disabled={isRunning} onChange={(_, value) => value && onChoosePlayer(value)} aria-label="Play as"
        sx={{ '& button': { px: 1, py: 0.25, color: '#fff', borderColor: '#f0a090', textTransform: 'none' }, '& button.Mui-selected, & button.Mui-selected:hover': yellow }}>
        <ToggleButton value="red">Boy</ToggleButton>
        <ToggleButton value="leaf">Girl</ToggleButton>
      </ToggleButtonGroup>
      <IconButton size="small" onClick={onToggleMusic} aria-pressed={isMusicOn} aria-label="Music" title={`Music is ${isMusicOn ? 'on' : 'off'}`} sx={{ color: '#fff' }}>
        {isMusicOn ? <MusicNote /> : <MusicOff />}
      </IconButton>
      <IconButton size="small" onClick={onToggleSound} aria-pressed={!isMuted} aria-label="Sound effects" title={`Sound effects are ${isMuted ? 'off' : 'on'}`} sx={{ color: '#fff' }}>
        {isMuted ? <VolumeOff /> : <VolumeUp />}
      </IconButton>
      <IconButton size="small" disabled={isRunning} onClick={onToggleDebug} aria-pressed={isDebugMode} aria-label="Debug mode" title={`Debug mode is ${isDebugMode ? 'on' : 'off'}`} sx={{ color: isDebugMode ? '#f8d030' : '#fff' }}>
        <BugReport />
      </IconButton>
    </Box>
  );
};

export default AppHeader;
