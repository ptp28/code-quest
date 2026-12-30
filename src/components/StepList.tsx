import React, { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { Frame } from '../engine/types';

/** Every step of the last run. It opens by itself when the program prints something, at what it printed last. */
const StepList: React.FC<{ log: Frame[] }> = ({ log }) => {
  const listRef = useRef<HTMLOListElement>(null);
  const lastPrint = log.map(entry => !!entry.isPrint).lastIndexOf(true);

  useEffect(() => {
    const list = listRef.current!;
    const item = list.children[lastPrint] as HTMLElement | undefined;
    if (item) list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
  }, [lastPrint]);

  return (
    <details open={lastPrint >= 0 || undefined}>
      <Box component="summary" sx={{ cursor: 'pointer', color: 'text.secondary', fontSize: '0.875rem' }}>What happened, step by step ({log.length})</Box>
      <Box component="ol" ref={listRef} sx={{ position: 'relative', maxHeight: { xs: 200, md: 'min(120px, 13vh)' }, overflowY: 'auto', overflowWrap: 'anywhere', m: 0, mt: 1, pl: 5, fontFamily: 'monospace', fontSize: '0.8rem' }}>
        {log.map((entry, i) => (
          <Box component="li" key={i} sx={{ color: entry.isPrint ? '#f8d030' : 'inherit' }}>
            {entry.isPrint && entry.line ? `line ${entry.line} says: ` : ''}{entry.log}
          </Box>
        ))}
      </Box>
    </details>
  );
};

export default StepList;
