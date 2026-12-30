import { parse, tokenizer } from 'acorn';

// Reads the player's program before it runs, to explain slips in plain words.

export const COMMANDS = [
  'moveUp', 'moveDown', 'moveLeft', 'moveRight', 'move', 'portal', 'pickUp', 'canMove', 'readNumber', 'read', 'takeGift', 'play', 'collectBadge', 'startGame',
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

/** Finds the name that is one letter off: one missing, one extra, one wrong, or two swapped. */
export const oneLetterOff = (name: string, known: readonly string[]): string | undefined =>
  known.find(other => {
    if (Math.min(name.length, other.length) < 4 || name === other) return false;
    let i = 0;
    while (name[i] === other[i]) i += 1;
    const [a, b] = [name.slice(i), other.slice(i)];
    return a.slice(1) === b.slice(1) || a.slice(1) === b || a === b.slice(1)
      || (a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2));
  });

const OPTIONS = { ecmaVersion: 2022, locations: true, allowReturnOutsideFunction: true } as const;
export const KEYWORDS = ['for', 'while', 'if', 'else', 'function', 'let', 'const', 'return'];
const PAIRS: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
/** Commands that give an answer, and how to ask. */
const ANSWERS: Record<string, string> = { canMove: "canMove('right')", readNumber: 'readNumber()', read: 'read()', takeGift: 'takeGift()' };
const COMPARE = 'To compare two things, write === instead of =.';
const AT_LEAST = 'To ask "at least", write >= instead of =>.';
/** What other languages, and people, say in words. */
const WORDS = new Map([['and', '&&'], ['or', '||'], ['not', '!']]);
/** What lists and texts can do. All of these need brackets. */
export const METHODS = ['push', 'includes', 'join', 'split', 'map', 'forEach', 'toUpperCase', 'toLowerCase', 'floor', 'round', 'random'];
const LATER = ['async', 'await', 'setTimeout', 'setInterval', 'Promise'];

interface Token {
  /** What acorn calls it: 'name', 'string', or the mark itself, such as '('. */
  kind: string;
  text: string;
  line: number;
  start: number;
  end: number;
}

function tokensOf(code: string): Token[] {
  const tokens: Token[] = [];
  try {
    const reader = tokenizer(code, OPTIONS);
    for (let t = reader.getToken(); t.type.label !== 'eof'; t = reader.getToken()) {
      tokens.push({ kind: t.type.label.replace('${', '{'), text: code.slice(t.start, t.end), line: t.loc!.start.line, start: t.start, end: t.end });
    }
  } catch {
    // Unreadable from here on; what came before is still useful
  }
  return tokens;
}

const isName = (t?: Token) => t?.kind === 'name' && !KEYWORDS.includes(t.text) && t.text !== 'of';
const isValue = (t: Token) => ['string', 'num'].includes(t.kind) || isName(t);

/** Whether a comma belongs before a token: in a list, in a record, or between what goes into a function. */
function needsComma(tokens: Token[], index: number): boolean {
  const open: number[] = [];
  tokens.slice(0, index).forEach(({ kind }, i) => {
    if ('({['.includes(kind)) open.push(i);
    if (PAIRS[kind]) open.pop();
  });
  const last = open[open.length - 1];
  const kind = tokens[last]?.kind;
  if (kind === '{') return tokens[index + 1]?.kind === ':';
  // What stands in console.log() is more often meant as one text
  return kind === '[' || (kind === '(' && isName(tokens[last - 1]) && tokens[last - 1].text !== 'log');
}

/** Two things side by side with nothing between them, where a comma should be. */
function explainComma(tokens: Token[]): Slip | undefined {
  // A name right behind a closing quote is a quote inside the text instead
  if (tokens.some((t, i) => t.kind === 'name' && tokens[i - 1]?.kind === 'string' && tokens[i - 1].end === t.start)) return undefined;
  const index = tokens.findIndex((next, i) => {
    const last = tokens[i - 1];
    // On a new line, a name with brackets is the next command, so what is missing is the ) or ] before it
    const isNextCommand = next.line > last?.line && tokens[i + 1]?.kind === '(';
    return i > 0 && !isNextCommand && isValue(last) && isValue(next) && needsComma(tokens, i);
  });
  return index < 0 ? undefined : { line: tokens[index - 1].line, message: `There is a comma missing between ${tokens[index - 1].text} and ${tokens[index].text}.` };
}

/** Slips with text: a quote in the middle of it, or nothing to join it to what comes next. */
function explainText(tokens: Token[]): Slip | undefined {
  for (let i = 1; i < tokens.length; i += 1) {
    const [last, next] = [tokens[i - 1], tokens[i]];
    const { line } = next;
    if (last.line === line && [last, next].some(t => t.kind === 'string') && isValue(last) && isValue(next)) {
      if (last.kind === 'string' && next.kind === 'name' && last.end === next.start) {
        return { line, message: `The ${last.text[0]} inside your text ends it too early. Put ${last.text[0] === '"' ? "' '" : '" "'} around this text instead.` };
      }
      if (last.text === 'log') return { line, message: "console.log needs brackets around the text: console.log('Hello')" };
      return { line, message: `Something is missing between ${last.text} and ${next.text}. To join them, use +` };
    }
  }
  return undefined;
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
  const list = lines.map(l => /^\s*for\s+(\w+)\s+in\s+(\w+)\s*:/.exec(l)).find(Boolean);
  const habit = (list && python(/^\s*for\s+\w+\s+in\s+\w+\s*:/, `for (const ${list[1]} of ${list[2]}) {`))
    || python(/^\s*for\s+\w+\s+in\b/, 'for (let i = 0; i < 3; i++) {')
    || python(/^\s*def\s/, 'function myMoves() {')
    || python(/^\s*while\b.*:\s*$/, "while (canMove('right')) {")
    || python(/\belif\b/, '} else if (number > 10) {')
    || python(/^\s*if\b.*:\s*$/, 'if (number > 50) {')
    || python(/^\s*else\s*:/, '} else {')
    || python(/^\s*#/, '// a note for yourself')
    || python(/\belse\s*\(/, '} else {');
  if (habit) return habit;
  const word = tokens.find((t, i) => t.kind === 'name' && WORDS.has(t.text) && tokens[i + 1] && (t.text === 'not' || i > 0) && tokens[i + 1].kind !== '=');
  if (word) return { line: word.line, message: `In JavaScript, write ${WORDS.get(word.text)} for "${word.text}".` };
  const sum = lines.findIndex(l => /^\s*=[^=>]/.test(l));
  if (sum >= 0) return { line: sum + 1, message: 'Take away the = at the beginning of this line.' };
  const bareFunction = /\bfunction\s+(\w+)\s*\{/.exec(code);
  if (bareFunction) return { line: code.slice(0, bareFunction.index).split('\n').length, message: `A function needs brackets behind its name: function ${bareFunction[1]}() {` };

  const capital = tokens.find(t => t.kind === 'name' && sameLetters(t.text, KEYWORDS));
  if (capital) {
    const right = capital.text.toLowerCase();
    return { line: capital.line, message: `Write ${right} in small letters, not ${capital.text}.` };
  }
  if (/unterminated (string|template)/i.test(error.message)) return { line, message: 'This text is missing its closing quote.' };
  // Phones like to put these in
  const curly = lines.findIndex(l => /[‘’“”]/.test(l));
  if (curly >= 0 && /unexpected character/i.test(error.message)) return { line: curly + 1, message: `These quotes are curly. Use straight ones: ' or "` };
  const bare = lines[line - 1].replace(/(['"`]).*?\1/g, '');
  if (/\d\s*x\s*\d/i.test(bare)) return { line, message: 'To multiply, write * and not x: 3 * 500' };
  const unquoted = /console\.log\(\s*([^'"`()]*\w\s+\w[^'"`()]*)\)/.exec(lines[line - 1]);
  if (unquoted) return { line, message: `Text needs quotes around it: console.log('${unquoted[1].trim()}')` };
  const missing = explainComma(tokens) || explainText(tokens);
  if (missing) return missing;
  if (/assigning to rvalue/i.test(error.message)) return { line, message: COMPARE };
  if (/shorthand property/i.test(error.message)) return { line, message: 'Inside a record, write : and not =. Like this: { size: 3 }' };
  if (/=>\s*\d/.test(bare)) return { line, message: AT_LEAST };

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
  const pair = words.findIndex((t, i) => i > 0 && isName(t) && isName(words[i - 1]));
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

/** Collects names from every part of a program. Empty if it can't be read. */
function namesIn(code: string, find: (node: any) => any[]): string[] {
  const names: string[] = [];
  try {
    walk(parse(code, OPTIONS), node => names.push(...find(node).filter(id => id?.name).map(id => id.name)));
  } catch {
    // Unreadable code defines nothing
  }
  return names;
}

/** Names of the functions a program defines. */
export const definedFunctions = (code: string): string[] => namesIn(code, node =>
  (node.type === 'FunctionDeclaration' || (node.type === 'VariableDeclarator' && /Function/.test(node.init?.type || '')) ? [node.id] : []));

/** Every name a program makes: its functions, what goes into them, and whatever follows let or const. */
export const definedNames = (code: string): string[] => namesIn(code, node =>
  (node.type === 'VariableDeclarator' ? [node.id] : /Function/.test(node.type) ? [node.id, ...node.params] : []));

/** The same program, but each loop hands both sides of its comparison to `_compared` first, which may look at them. */
export function watchLoops(code: string): string {
  const extra: [number, string][] = [];
  walk(parse(code, OPTIONS), ({ type, test }) => {
    if (!/^(For|While)Statement$/.test(type) || !/^[<>]=?$/.test(test?.operator)) return;
    // Past the end of a list, list[i] is undefined, and may well be what ends the loop. But list[1] is always the same
    [test.left, test.right].filter(side => !side.computed || side.property.type === 'Literal').forEach(({ start, end }) => extra.push([start, '_compared('], [end, `, ${JSON.stringify(code.slice(start, end))})`]));
  });
  return extra.sort(([a], [b]) => b - a).reduce((text, [at, more]) => text.slice(0, at) + more + text.slice(at), code);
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
  const made = definedNames(code);
  const facts = namesIn(code, node => (node.type === 'Property' ? [node.key] : []));
  /** push, includes and the like, as in ways.push. Not if the program has a fact of that name, or means Math.round itself. */
  const isMethod = (node: any) => node?.type === 'MemberExpression' && !node.computed && METHODS.includes(node.property.name)
    && !facts.includes(node.property.name) && node.object.name !== 'Math';
  let slip: Slip | undefined;
  walk(program, node => {
    if (slip) return;
    const line = node.loc.start.line;
    const later = node.type === 'AwaitExpression' ? 'await' : node.async ? 'async'
      : node.type === 'Identifier' && LATER.includes(node.name) ? node.name : '';
    if (later) slip = { line, message: `You don't need ${later} here. Commands already wait for each other.` };
    if (node.type === 'ExpressionStatement' && node.expression.type === 'Identifier') {
      const { name } = node.expression;
      if (isCommand(name) || functions.includes(name)) slip = { line, message: `${name} needs brackets to run: ${name === 'move' && !functions.includes(name) ? "move('right')" : `${name}()`}` };
    }
    const bare = [node.type === 'ExpressionStatement' && node.expression, ...(node.type === 'CallExpression' ? node.arguments : [])].find(isMethod);
    if (bare) slip = { line, message: `${bare.property.name} needs brackets to run: ${code.slice(bare.start, bare.end)}()` };
    if (node.type === 'AssignmentExpression' && isMethod(node.left)) {
      slip = { line, message: `${node.left.property.name} needs brackets, not =. Write it like this: ${code.slice(node.left.start, node.left.end)}(${code.slice(node.right.start, node.right.end)})` };
    }
    if ([node.test, node.type === 'ReturnStatement' && node.argument].some(part => part?.type === 'AssignmentExpression')) slip = { line, message: COMPARE };
    if (/^[<>]=?$/.test(node.operator) && /^[<>]=?$/.test(node.left.operator)) {
      const [first, middle, last] = [node.left.left, node.left.right, node.right].map(({ start, end }) => code.slice(start, end));
      slip = { line, message: `Compare two things at a time, and join them with &&: ${first} ${node.left.operator} ${middle} && ${middle} ${node.operator} ${last}` };
    }
    if (node.operator === 'in' && node.left.type === 'CallExpression') {
      const [thing, list] = [node.left, node.right].map(({ start, end }) => code.slice(start, end));
      slip = { line, message: `To ask if a list has something in it, write ${list}.includes(${thing})` };
    }
    if (node.type === 'CallExpression' && node.callee.name === 'canMove' && node.arguments[0]?.type === 'LogicalExpression') {
      const { left, right, operator } = node.arguments[0];
      const [one, other] = [left, right].map(({ start, end }) => `canMove(${code.slice(start, end)})`);
      slip = { line, message: `canMove() looks one way at a time. Ask twice: ${one} ${operator} ${other}` };
    }
    if (node.test && node.test.type === 'ArrowFunctionExpression') slip = { line, message: AT_LEAST };
    if (/^(For|While)/.test(node.type) && node.body.type === 'EmptyStatement' && /^\s*\{/.test(code.slice(node.end))) {
      slip = { line, message: 'Take away the ; after the ). It ends the loop before the { } part.' };
    }
    // Passing moveRight to a function is fine; comparing, storing or playing an answer nobody asked for is a slip
    const passed = node.type === 'CallExpression' ? node.arguments.filter((v: any) => node.callee.name === 'play' || v.name === 'read') : [];
    const values = [node.init, node.test, node.left, node.right, node.argument, node.computed && node.property, ...passed].filter(v => v && v.type === 'Identifier');
    const unasked = values.find(v => v.name in ANSWERS && !made.includes(v.name));
    if (unasked) {
      slip = { line, message: `${unasked.name} needs brackets to give an answer: ${ANSWERS[unasked.name]}` };
    }
    if (node.type === 'CallExpression' && node.callee.name === 'move' && !functions.includes('move')
      && node.arguments[0]?.type === 'Literal' && typeof node.arguments[1]?.value === 'number') {
      slip = { line, message: 'move() always moves one step. For more steps, put it in a loop.' };
    }
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.arguments.length
      && isCommand(node.callee.name) && !functions.includes(node.callee.name) && !['move', 'canMove', 'play'].includes(node.callee.name)) {
      const { name } = node.callee;
      const [given] = node.arguments;
      slip = {
        line,
        message: /^move/.test(name)
          ? `${name}() always moves one step. ${given.type === 'Literal' ? 'For more steps, write it more than once, or put it in a loop.' : `For ${code.slice(given.start, given.end)} steps, put it in a for loop.`}`
          : `${name}() doesn't need anything inside its brackets.`,
      };
    }
  });
  return slip;
}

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
