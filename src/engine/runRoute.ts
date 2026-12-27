import { Input, Outcome, Route } from '../routes';
import { findSlip } from './code';
import { explain, linesFrom, printable } from './simulate';
import { RouteResult } from './types';

const MAX_LINES = 200;

/** A mistake that stops the program, already in plain words. */
class Mistake {
  constructor(readonly error: string, readonly errorLine?: number) {}
}

/**
 * Runs a program once. On a route with a `call`, that means calling the player's function once.
 * With the player's `own` values a long answer may be right, so it is only cut short.
 */
function runOnce(route: Route, code: string, given: Input, isOwn = false): Outcome {
  // A program may change what it is given, so it gets a copy
  const input: Input = JSON.parse(JSON.stringify(given));
  let lines: string[] = [];
  const print = (...args: unknown[]) => {
    if (lines.length < MAX_LINES) lines.push(args.map(printable).join(' '));
    else if (isOwn) lines[MAX_LINES] = '...and so on.';
    else throw new Mistake('This keeps on printing. Look for a loop that never ends.');
  };
  const names = route.call ? [] : Object.keys(input);
  try {
    // In a block of its own, so a program may use the name of something given for something else
    // eslint-disable-next-line no-new-func
    const program = new Function(...names, 'console', `"use strict"; {\n${code}\n${route.call ? `return typeof ${route.call} === 'function' && ${route.call};` : ''}}`);
    const answer = program(...names.map(name => input[name]), { log: print, info: print, warn: print, error: print });
    if (!route.call) return { input: given, lines };
    if (!answer) throw new Mistake(`There is no function called ${route.call} here. Keep its name, so I can call it.`);
    lines = []; // only what it prints when it is called counts
    return { input: given, value: answer(...Object.values(input)), lines };
  } catch (err) {
    throw err instanceof Mistake ? err : new Mistake(explain(err, code, names), linesFrom(err instanceof Error ? err.stack : undefined, code)[0]);
  }
}

/** Tries a program with every input it must be right with, and shows it with the player's own. */
export function runRoute(route: Route, code: string, own?: Input): RouteResult {
  const slip = findSlip(code);
  if (slip) return { won: false, lines: [], tries: [], error: slip.message, errorLine: slip.line };
  try {
    const all = route.cases.map(input => runOnce(route, code, input));
    const tries = all.map(outcome => ({ label: route.label(outcome.input), problem: route.check(outcome, outcome.input, code, all), lines: outcome.lines }));
    const shown = route.call ? all : [runOnce(route, code, own || route.cases[0], true)];
    return {
      won: tries.every(({ problem }) => !problem),
      lines: shown.flatMap(({ lines, value, input }) => (route.show ? [route.show(value, input)] : lines)),
      tries,
    };
  } catch (err) {
    if (!(err instanceof Mistake)) throw err;
    return { won: false, lines: [], tries: [], error: err.error, errorLine: err.errorLine };
  }
}
