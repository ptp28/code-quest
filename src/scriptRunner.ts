export interface ScriptApi {
  moveUp: () => void;
  moveDown: () => void;
  moveLeft: () => void;
  moveRight: () => void;
  portal: () => void;
}

// Executes a single user line like "moveUp()" by binding only the allowed API functions.
// eslint-disable-next-line no-new-func
export function runUserLine(line: string, api: ScriptApi, boundConsole: Pick<Console, 'log' | 'warn' | 'error'> = console): void {
  const executor = new Function(
    'moveUp',
    'moveDown',
    'moveLeft',
    'moveRight',
    'portal',
    'console',
    '"use strict"; return (function(){ ' + line + ' })();'
  );
  executor(api.moveUp, api.moveDown, api.moveLeft, api.moveRight, api.portal, boundConsole);
}

// Executes a full multi-line JavaScript program with the same restricted API (and console).
// eslint-disable-next-line no-new-func
export function runUserScript(script: string, api: ScriptApi, boundConsole: Pick<Console, 'log' | 'warn' | 'error'> = console): void {
  const executor = new Function(
    'moveUp',
    'moveDown',
    'moveLeft',
    'moveRight',
    'portal',
    'console',
    '"use strict";\n' + script
  );
  executor(api.moveUp, api.moveDown, api.moveLeft, api.moveRight, api.portal, boundConsole);
}


