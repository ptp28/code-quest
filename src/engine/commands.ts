// What the page needs to know about programs. Reading them is for code.ts, in the worker: it brings a whole parser.

export const COMMANDS = [
  'moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'portal', 'pickUp', 'canMove', 'readNumber', 'read', 'takeGift', 'play', 'collectBadge', 'startGame',
] as const;
export type Command = typeof COMMANDS[number];

export const isCommand = (name: string): boolean => (COMMANDS as readonly string[]).includes(name);

/** Lines that count towards the star: one per statement, ignoring blanks and comments. */
export const countLines = (code: string): number =>
  code
    .replace(/(['"`]).*?\1/g, "''")
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    // The ; marks of a for line don't end a statement. It may have brackets of its own inside, as in i < read()
    .replace(/\bfor\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, 'for')
    .split(/[\n;]/)
    .filter(line => line.trim()).length;
