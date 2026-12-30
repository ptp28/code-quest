import React from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { Page } from '../regions';
import { highlight } from './highlight';

export const codeBox = { m: 0, p: 1.25, bgcolor: '#181c28', color: '#e8e8f0', borderRadius: '6px', overflowX: 'auto', textShadow: 'none' };

/** The town's idea in a few lines of code, beside the message on arrival and beside every hint. On a phone it is folded, or it would push Run off the screen. */
const Example: React.FC<{ page: Page }> = ({ page }) => {
  const isWide = useMediaQuery(useTheme().breakpoints.up('md'), { noSsr: true });
  const code = (
    <Box component="pre" sx={{ ...codeBox, px: 1, py: { xs: 0.75, md: 0.5 }, font: { xs: '0.8125rem/1.125rem Menlo, Consolas, monospace', md: '0.6875rem/1rem Menlo, Consolas, monospace', lg: '0.75rem/1.0625rem Menlo, Consolas, monospace' } }}>
      {highlight(page.example)}
    </Box>
  );
  const caption = <Box sx={{ mb: 0.5, fontSize: '0.6rem', lineHeight: 1.5, color: '#606060' }}>{page.caption}</Box>;
  if (!isWide) {
    return (
      <Box component="details" sx={{ width: '100%', '& summary': { cursor: 'pointer', py: 0.5, color: '#2868a0' }, '&[open] summary': { mb: 0.5 } }}>
        <summary>Example</summary>
        {caption}
        {code}
      </Box>
    );
  }
  // As wide as the code, so a long caption can't take room from the message
  return <Box sx={{ flexShrink: 0, width: 'min-content', minWidth: 130, maxWidth: '50%' }}>{caption}{code}</Box>;
};

export default Example;
