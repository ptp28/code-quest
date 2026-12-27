import { parse, tokenizer } from 'acorn';

// Reads the player's program before it runs, to explain slips in plain words.

export const COMMANDS = [
  'moveUp', 'moveDown', 'moveLeft', 'moveRight', 'portal', 'pickUp', 'canMove', 'readNumber', 'takeGift', 'play', 'collectBadge', 'startGame',
] as const;
export type Command = typeof COMMANDS[number];

export interface Slip {
  message: string;
  line?: number;
}

export const isCommand = (name: string): boolean => (COMMANDS as readonly string[]).includes(name);

const plain = (name: string) => name.replace(/_/g, '').toLowerCase();

/** Finds the command (or other known name) that differs only by capitals or underscores. */
export const sameLetters = (name: string, known: readonly string[]): string | undefined =>
  known.find(k => k !== name && plain(k) === plain(name));

const OPTIONS = { ecmaVersion: 2022, locations: true, allowReturnOutsideFunction: true } as const;
export const KEYWORDS = ['for', 'while', 'if', 'else', 'function', 'let', 'const', 'return'];
const PAIRS: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
/** Commands that give an answer, and how to ask. */
const ANSWERS: Record<string, string> = { canMove: "canMove('right')", readNumber: 'readNumber()', takeGift: 'takeGift()' };
const COMPARE = 'To compare two things, write === instead of =.';
const LATER = ['async', 'await', 'setTimeout', 'setInterval', 'Promise'];

interface Token {
  /** What acorn calls it: 'name', 'string', or the mark itself, such as '('. */
  kind: string;
  text: string;
  line: number;
}

function tokensOf(code: string): Token[] {
  const tokens: Token[] = [];
  try {
    const reader = tokenizer(code, OPTIONS);
    for (let t = reader.getToken(); t.type.label !== 'eof'; t = reader.getToken()) {
      tokens.push({ kind: t.type.label.replace('${', '{'), text: code.slice(t.start, t.end), line: t.loc!.start.line });
    }
  } catch {
    // Unreadable from here on; what came before is still useful
  }
  return tokens;
}

/** Works out what is wrong with code that can't be read at all. */
function explainUnreadable(code: string, error: any): Slip {
  const line: number = error.loc ? error.loc.line : 1;
  const tokens = tokensOf(code);

  // Habits from Python
  const lines = code.split('\n');
  const python = (pattern: RegExp, instead: string): Slip | undefined => {
    const index = lines.findIndex(l => pattern.test(l));
    return index < 0 ? undefined : { line: index + 1, message: `In JavaScript, write it like this: ${instead}` };
  };
  const habit = python(/^\s*for\s+\w+\s+in\b/, 'for (let i = 0; i < 3; i++) {')
    || python(/^\s*def\s/, 'function myMoves() {')
    || python(/^\s*while\b.*:\s*$/, "while (canMove('right')) {")
    || python(/^\s*(if|elif)\b.*:\s*$/, 'if (readNumber() > 50) {')
    || python(/^\s*else\s*:/, '} else {')
    || python(/^\s*#/, '// a note for yourself')
    || python(/\belse\s*\(/, '} else {');
  if (habit) return habit;

  const capital = tokens.find(t => t.kind === 'name' && sameLetters(t.text, KEYWORDS));
  if (capital) {
    const right = capital.text.toLowerCase();
    return { line: capital.line, message: `Write ${right} in small letters, not ${capital.text}.` };
  }
  if (/unterminated string/i.test(error.message)) return { line, message: 'This text is missing its closing quote.' };
  if (/assigning to rvalue/i.test(error.message)) return { line, message: COMPARE };

  // Commas are a common slip in a for line, and lead to confusing errors elsewhere
  const badFor = lines.findIndex(l => {
    const inside = /\bfor\s*\(((?:[^()]|\([^()]*\))*)\)/.exec(l);
    return !!inside && !/\b(of|in)\b/.test(inside[1]) && inside[1].split(';').length !== 3;
  });
  if (badFor >= 0) return { line: badFor + 1, message: 'A for line needs two ; marks, like this: for (let i = 0; i < 3; i++) {' };

  const twice = /Identifier '(.+)' has already been declared/.exec(error.message);
  if (twice) return { line, message: `You already have something called ${twice[1]}. Make it once, then just use its name.` };

  const open: Token[] = [];
  for (const token of tokens) {
    if ('({['.includes(token.kind)) open.push(token);
    if (PAIRS[token.kind]) {
      const last = open.pop();
      if (!last) return { line: token.line, message: `This ${token.text} has no ${PAIRS[token.kind]} before it.` };
      if (last.kind !== PAIRS[token.kind]) return { line: last.line, message: `This ${last.text} is never closed.` };
    }
  }
  if (open.length) return { line: open[open.length - 1].line, message: `This ${open[open.length - 1].text} is never closed.` };

  const words = tokens.filter(t => t.line === line);
  const isWord = (t: Token) => t.kind === 'name' && !KEYWORDS.includes(t.text);
  const pair = words.findIndex((t, i) => i > 0 && isWord(t) && isWord(words[i - 1]));
  if (pair > 0) {
    return { line, message: `I don't understand "${words[pair - 1].text} ${words[pair].text}". A command looks like this: moveRight()` };
  }
  const token = code.slice(error.pos).split(/\s/)[0].slice(0, 12);
  return { line, message: token ? `I got stuck at "${token}". Is something missing just before it?` : 'Something is missing at the end.' };
}

/** Visits every part of a parsed program. */
function walk(node: any, visit: (node: any) => void): void {
  if (!node || typeof node !== 'object') return;
  if (typeof node.type === 'string') visit(node);
  Object.keys(node).forEach(k => {
    if (k === 'loc') return;
    if (Array.isArray(node[k])) node[k].forEach((child: any) => walk(child, visit));
    else walk(node[k], visit);
  });
}

/** Names of the functions a program defines. Empty if it can't be read. */
export function definedFunctions(code: string): string[] {
  const names: string[] = [];
  try {
    walk(parse(code, OPTIONS), node => {
      if (node.type === 'FunctionDeclaration') names.push(node.id.name);
      if (node.type === 'VariableDeclarator' && /Function/.test(node.init?.type || '')) names.push(node.id.name);
    });
  } catch {
    // Unreadable code defines nothing
  }
  return names;
}

/** Finds the first thing that would stop this program working, without running it. */
export function findSlip(code: string): Slip | undefined {
  let program: any;
  try {
    program = parse(code, OPTIONS);
  } catch (error) {
    return explainUnreadable(code, error);
  }

  const functions = definedFunctions(code);
  let slip: Slip | undefined;
  walk(program, node => {
    if (slip) return;
    const line = node.loc.start.line;
    const later = node.type === 'AwaitExpression' ? 'await' : node.async ? 'async'
      : node.type === 'Identifier' && LATER.includes(node.name) ? node.name : '';
    if (later) slip = { line, message: `You don't need ${later} here. Commands already wait for each other.` };
    if (node.type === 'ExpressionStatement' && node.expression.type === 'Identifier') {
      const { name } = node.expression;
      if (isCommand(name) || functions.includes(name)) slip = { line, message: `${name} needs brackets to run: ${name}()` };
    }
    if (node.test && node.test.type === 'AssignmentExpression') slip = { line, message: COMPARE };
    if (node.test && node.test.type === 'ArrowFunctionExpression') slip = { line, message: 'To ask "at least", write >= instead of =>.' };
    if (/^(For|While)/.test(node.type) && node.body.type === 'EmptyStatement' && /^\s*\{/.test(code.slice(node.end))) {
      slip = { line, message: 'Take away the ; after the ). It ends the loop before the { } part.' };
    }
    // Passing moveRight to a function is fine; comparing, storing or playing readNumber is a slip
    const played = node.type === 'CallExpression' && node.callee.name === 'play' ? node.arguments : [];
    const values = [node.init, node.test, node.left, node.right, node.argument, ...played].filter(v => v && v.type === 'Identifier');
    const unasked = values.find(v => v.name in ANSWERS);
    if (unasked) {
      slip = { line, message: `${unasked.name} needs brackets to give an answer: ${ANSWERS[unasked.name]}` };
    }
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.arguments.length
      && isCommand(node.callee.name) && !['canMove', 'play'].includes(node.callee.name)) {
      const { name } = node.callee;
      slip = {
        line,
        message: /^move/.test(name)
          ? `${name}() always moves one step. For more steps, write it more than once.`
          : `${name}() doesn't need anything inside its brackets.`,
      };
    }
  });
  return slip;
}

/** Lines that count towards the star: one per statement, ignoring blanks and comments. */
export const countLines = (code: string): number =>
  code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .split(/\n|;(?![^(\n]*\))/)
    .filter(line => line.trim()).length;
