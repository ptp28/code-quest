import React from 'react';
import { Box } from '@mui/material';
import { Page } from '../levels';
import { highlight } from './highlight';

export const codeBox = { m: 0, p: 1.25, bgcolor: '#181c28', color: '#e8e8f0', borderRadius: '6px', overflowX: 'auto', textShadow: 'none' };

/** The town's idea in a few lines of code, beside the message on arrival and beside every hint. */
const Example: React.FC<{ page: Page }> = ({ page }) => (
  // As wide as the code, so a long caption can't take room from the message
  <Box sx={{ flexShrink: 0, width: 'min-content', minWidth: 130, maxWidth: '100%' }}>
    <Box sx={{ mb: 0.5, fontSize: '0.6rem', lineHeight: 1.5, color: '#606060' }}>{page.caption}</Box>
    <Box component="pre" sx={{ ...codeBox, px: 1, py: 0.75, font: { xs: '13px/18px Menlo, Consolas, monospace', md: '11px/16px Menlo, Consolas, monospace', lg: '12px/17px Menlo, Consolas, monospace' } }}>
      {highlight(page.example)}
    </Box>
  </Box>
);

export default Example;
