import React from 'react';
import { isCommand } from '../engine/commands';

const COLOURS = { comment: '#8ca0b8', string: '#f8c890', number: '#f8a0a0', keyword: '#d8a8f8', command: '#80e0a8' };
const PIECES = /(\/\/.*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^'\\\n]|\\.)*'?|"(?:[^"\\\n]|\\.)*"?|`(?:[^`\\]|\\.)*`?)|\b(\d+)\b|([A-Za-z_$][\w$]*)/g;
const KEYWORDS = /^(for|while|if|else|function|let|const|var|return|true|false|of|in|break|continue|new)$/;

/** Colours code for display. It never changes the text, so it lines up with the editor. */
export function highlight(code: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let end = 0;
  code.replace(PIECES, (text, comment, string, number, name, offset: number) => {
    const colour = comment ? COLOURS.comment : string ? COLOURS.string : number ? COLOURS.number
      : KEYWORDS.test(name) ? COLOURS.keyword : isCommand(name) ? COLOURS.command : undefined;
    if (colour) {
      parts.push(code.slice(end, offset), <span key={offset} style={{ color: colour }}>{text}</span>);
      end = offset + text.length;
    }
    return text;
  });
  parts.push(code.slice(end));
  return parts;
}
