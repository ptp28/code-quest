/** Whether a word or number stands in a line, and not just as part of a longer one. */
export const has = (line: string, word: string | number): boolean =>
  ` ${line} `.toLowerCase().split(String(word).toLowerCase()).some((before, i, parts) =>
    i < parts.length - 1 && !/[a-z0-9]$/.test(before) && !/^[a-z0-9]/.test(parts[i + 1]));

/** '3 lines', but '1 line'. */
export const linesOf = (count: number): string => (count === 1 ? '1 line' : `${count} lines`);
