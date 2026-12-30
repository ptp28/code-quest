import React, { useState } from 'react';
import { Box, FormControlLabel, IconButton, Popover, Switch, ToggleButton, ToggleButtonGroup } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';

export interface SettingsProps {
  isMusicOn: boolean;
  isMuted: boolean;
  /** How many times faster than normal a run is shown. */
  speed: number;
  isTextLarge: boolean;
  isDebugMode: boolean;
  /** A program is running, so debug mode can't change its code now. */
  isRunning: boolean;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onChangeSpeed: (speed: number) => void;
  onToggleText: () => void;
  onToggleDebug: () => void;
}

/** The gear in the bar at the top, and the menu that drops down from it. */
const Settings: React.FC<SettingsProps> = ({
  isMusicOn, isMuted, speed, isTextLarge, isDebugMode, isRunning, onToggleMusic, onToggleSound, onChangeSpeed, onToggleText, onToggleDebug,
}) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const row = { m: 0, justifyContent: 'space-between' };
  return (
    <>
      <IconButton size="small" aria-label="Settings" title="Settings" aria-haspopup="dialog" aria-expanded={!!anchor} onClick={event => setAnchor(event.currentTarget)} sx={{ color: isDebugMode ? '#f8d030' : '#fff' }}>
        <SettingsIcon />
      </IconButton>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ role: 'dialog', 'aria-label': 'Settings', sx: { mt: 1, px: 2, py: 1, width: '17rem', maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 0.5, border: '2px solid #a0d0e0' } }}
      >
        <FormControlLabel labelPlacement="start" sx={row} label="Music" control={<Switch checked={isMusicOn} onChange={onToggleMusic} />} />
        <FormControlLabel labelPlacement="start" sx={row} label="Sounds" control={<Switch checked={!isMuted} onChange={onToggleSound} />} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.5 }}>
          <span id="speed-label">Animation speed</span>
          <ToggleButtonGroup size="small" exclusive value={speed} onChange={(_, value) => value && onChangeSpeed(value)} aria-labelledby="speed-label">
            {[1, 2, 4].map(s => <ToggleButton key={s} value={s} sx={{ px: 1, py: 0.25, textTransform: 'none' }}>{s}x</ToggleButton>)}
          </ToggleButtonGroup>
        </Box>
        <FormControlLabel labelPlacement="start" sx={row} label="Large, plain text" control={<Switch checked={isTextLarge} onChange={onToggleText} />} />
        <FormControlLabel labelPlacement="start" sx={row} label="Debug mode" disabled={isRunning} control={<Switch checked={isDebugMode} onChange={onToggleDebug} />} />
        <Box sx={{ color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.4, pb: 0.5 }}>Debug mode opens every place and shows the solutions.</Box>
      </Popover>
    </>
  );
};

export default Settings;
