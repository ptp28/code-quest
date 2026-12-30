import { has } from '../text';
import { Input, Route } from '../types';

const DRINKS = ['TEA', 'FRESH WATER', 'SODA POP', 'LEMONADE'];
const NO_RETURN = 'The answer was not handed back. That is what return is for.';

/** The battle as it should go: the HP left after each hit. */
function fight(mine: Input, rival: Input) {
  const hp: number[] = [];
  let [me, you] = [mine.hp, rival.hp];
  while (me > 0 && you > 0) {
    you = Math.max(0, you - mine.power);
    hp.push(you);
    if (you > 0) {
      me = Math.max(0, me - rival.power);
      hp.push(me);
    }
  }
  return me > 0 ? { hp, winner: mine.name, loser: rival.name } : { hp, winner: rival.name, loser: mine.name };
}

/** In play order: each one leads on from the town with the same number. Cerulean Cave comes after the ending. */
export const routes: Route[] = [
  {
    name: 'Route 1',
    title: 'The blank sign',
    who: 'guide',
    ask: 'HELPER: This sign has been blank for years. Write 3 tips on it for new trainers! Whatever you like.',
    idea: 'Printing text',
    caption: 'console.log() prints what stands between the quotes.',
    panel: 'THE SIGN',
    snippets: ['console.log'],
    hints: [
      'Copy the first line, and change the words between the quotes.',
      "Three lines of your own, like this one: console.log('Bring socks.')",
    ],
    starter: `console.log('TRAINER TIPS')
// Your own tips go below, one on each line
`,
    solution: `console.log('TRAINER TIPS')
console.log('Tall grass tickles.')
console.log('Bring socks.')
console.log('Say hello to everyone.')
`,
    cases: [{  }],
    label: () => 'The sign',
    check: ({ lines }) => {
      const tips = new Set(lines.map(line => line.trim()).filter(Boolean)).size - 1;
      if (tips >= 3) return undefined;
      return tips === 2 ? 'Two tips. There is room for one more.' : tips === 1 ? 'One tip! There is room for two more.' : 'No tips yet. There is room for three.';
    },
    after: 'HELPER: Perfect! The sign keeps your words, so they are here whenever you come back.',
  },
  {
    name: 'Mt. Moon',
    title: 'Three Magikarp, please',
    who: 'bigMan',
    ask: 'SALESMAN: One MAGIKARP is 500. Three of them, and a bag for 50, makes 50050050050! Or is my sum wrong?',
    idea: 'Numbers and sums',
    caption: 'With quotes it is text, so + glues it together. Without quotes it is a number. 2 * 3 is 6.',
    panel: 'THE BILL',
    snippets: ['console.log'],
    hints: [
      'Take the quotes away from the numbers. Then + really adds them up.',
      '* means times. 3 fish are 3 * 500. Add the bag, and put the whole sum inside console.log().',
    ],
    starter: `console.log('3 MAGIKARP and a bag:')
console.log('500' + '500' + '500' + '50')
`,
    solution: `console.log('3 MAGIKARP and a bag:')
console.log(3 * 500 + 50)
console.log('No refunds!')
`,
    cases: [{  }],
    label: () => 'The bill',
    check: ({ lines }, _, code) => {
      if (!lines.some(line => has(line, 1550))) {
        if (/(['"])[^'"\n]*\d\s*[+*]\s*\d[^'"\n]*\1/.test(code)) return 'There are quotes around the sum, so it stays text. Take them away.';
        if (/^\s*\(?\d[\d\s+*()]*$/m.test(code)) return 'The computer did a sum, but told nobody. Put it inside console.log().';
        return 'That is not what 3 fish at 500 and a bag at 50 cost.';
      }
      return /1550/.test(code) ? 'Right, but you did the sum. Let the computer do it!' : undefined;
    },
    after: 'SALESMAN: 1550! I was a little off. Now try it with 6 fish. Or 6000.',
  },
  {
    name: 'Route 25',
    title: "Bill's machine",
    who: 'superNerd',
    ask: "BILL: I'm not a POKéMON! My machine mixed me up with one. Print both mixtures: my name first, then the other way round.",
    idea: 'Joining text',
    caption: "human and pokemon are names the machine fills in. 'In went ' + human joins the two.",
    panel: 'OUT CAME',
    given: { human: 'BILL', pokemon: 'CLEFAIRY' },
    snippets: ['console.log'],
    hints: [
      '+ joins names without a space: human + pokemon. No quotes, because they are names.',
      'Two more lines: one prints human + pokemon, the other prints them the other way round.',
    ],
    starter: `console.log('In went ' + human)
`,
    solution: `console.log('In went ' + human + ' and ' + pokemon + '.')
console.log('Out came ' + human + pokemon + '!')
console.log(pokemon + human + ' says: Not again!')
`,
    cases: [{ human: 'BILL', pokemon: 'CLEFAIRY' }, { human: 'MISTY', pokemon: 'PSYDUCK' }, { human: 'OAK', pokemon: 'ZUBAT' }],
    label: ({ human, pokemon }) => `${human} and ${pokemon}`,
    check: ({ lines }, { human, pokemon }) => {
      const names = [[human, pokemon], [pokemon, human]];
      const missing = names.find(both => !lines.some(line => line.includes(both.join(''))));
      const isApart = missing && lines.some(line => line.includes(missing.join(' ')));
      return missing && `${missing.join('')} did not come out.${isApart ? ' The machine leaves no space between the names.' : ''}`;
    },
    after: "BILL: I'm me again! Now type your own name in one box, and a friend's in the other.",
  },
  {
    name: 'Rock Tunnel',
    title: 'One more Zubat',
    who: 'hiker',
    ask: "HIKER: There is a ZUBAT at every step in here! Keep my diary: a line for each step, with its number, and one when we're out.",
    idea: "Using the loop's i",
    caption: "i counts the rounds. Here it starts at 1, like the steps do. 'Step ' + i puts it in the text.",
    panel: 'THE DIARY',
    given: { steps: 5 },
    snippets: ['console.log', 'for'],
    hints: [
      'Two things are fixed that should not be: the 3 in the for line, and the 1 in the text.',
      "Go on while i <= steps, and print 'Step ' + i. The last line goes below the loop, after its }.",
    ],
    starter: `console.log('It is dark in here.')
for (let i = 1; i <= 3; i++) {
  console.log('Step 1: a wild ZUBAT appeared!')
}
`,
    solution: `console.log('It is dark in here.')
for (let i = 1; i <= steps; i++) {
  console.log('Step ' + i + ': a wild ZUBAT appeared!')
}
console.log('Daylight! Never again.')
`,
    cases: [{ steps: 5 }, { steps: 3 }, { steps: 1 }, { steps: 12 }],
    label: ({ steps }) => (steps === 1 ? '1 step' : `${steps} steps`),
    check: ({ lines }, { steps }) => {
      const numbers = lines.map(line => (line.match(/\d+/g) || []).join(' ')).filter(Boolean);
      const wrong = Array.from({ length: steps }, (_, i) => i + 1).find(step => numbers[step - 1] !== String(step));
      if (wrong) return `Step ${wrong} is not in the diary where it should be.`;
      if (numbers.length > steps) return `The diary goes on after step ${steps}, but then we are out.`;
      return /\d/.test(lines[lines.length - 1]) ? 'One last line, please: we are out!' : undefined;
    },
    after: 'HIKER: Daylight! Thank you. Now change what appears at each step.',
  },
  {
    name: 'Underground Path',
    title: 'Lost and found',
    who: 'girl',
    ask: 'GIRL: People drop all sorts of things down here. Read out my list, one line for each thing. It is longer every day!',
    idea: 'A list',
    caption: 'for (const thing of found) goes through the list. Each round, thing is the next one.',
    panel: 'LOST AND FOUND',
    given: { found: ['ANTIDOTE', 'NUGGET', 'half a sandwich'] },
    snippets: ['console.log', 'for of'],
    hints: [
      'thing is a different word in every round. The line should print it.',
      'Something in quotes is always the same. Join the name to the text with +, as Bill did.',
    ],
    starter: `for (const thing of found) {
  console.log('Found: something')
}
`,
    solution: `for (const thing of found) {
  console.log('Found: ' + thing + '. Not mine.')
}
`,
    cases: [{ found: ['ANTIDOTE', 'NUGGET', 'half a sandwich'] }, { found: ['one left shoe'] }, { found: ['COIN', 'POTION', 'ESCAPE ROPE', 'BICYCLE'] }],
    label: ({ found }) => (found.length === 1 ? '1 thing' : `${found.length} things`),
    check: ({ lines }, { found }) => {
      const missed = found.find((thing: string, i: number) =>
        !lines[i]?.includes(thing) || found.some((other: string) => other !== thing && lines[i].includes(other)));
      if (missed) return `${missed} did not get a line of its own.`;
      return lines.length > found.length ? 'That is more lines than there are things.' : undefined;
    },
    after: 'GIRL: You read out every single one! Now put something you lost on the list.',
  },
  {
    name: 'Safari Zone',
    title: 'The big catch',
    who: 'oldMan',
    ask: 'FISHERMAN: My catch weighs more than a SNORLAX, and that is 460 kg! ...Would you add it up? The last line is the total.',
    idea: 'A total that grows',
    caption: 'let makes a name whose value may change: total = total + 1 makes it one more.',
    panel: 'THE SCALES',
    given: { catches: [10, 12, 39] },
    snippets: ['console.log', 'for of'],
    hints: [
      'The loop reads out each fish, but total stays 0. It should grow in every round.',
      'Inside the loop, add this fish to what you had: total = total + kilo',
    ],
    starter: `let total = 0
for (const kilo of catches) {
  console.log('A fish of ' + kilo + ' kg')
}
console.log('Total: ' + total + ' kg')
`,
    solution: `let total = 0
for (const kilo of catches) {
  console.log('A fish of ' + kilo + ' kg')
  total = total + kilo
}
console.log('Total: ' + total + ' kg. SNORLAX is not worried.')
`,
    cases: [{ catches: [10, 12, 39] }, { catches: [7] }, { catches: [] }, { catches: [235, 230, 10] }],
    label: ({ catches }) => (catches.length ? `${catches.join(' + ')} kg` : 'an empty bucket'),
    check: ({ lines }, { catches }) => {
      const sum = catches.reduce((total: number, kilo: number) => total + kilo, 0);
      return has(lines[lines.length - 1] || '', sum) ? undefined : `The last line should say ${sum}.`;
    },
    after: 'FISHERMAN: So SNORLAX is safe... for today. Now type a bigger catch in the box!',
  },
  {
    name: 'Saffron Gate',
    title: 'Four thirsty guards',
    who: 'officer',
    ask: 'GUARD: So thirsty... Four guards, four drinks! Teach serve(drink) once, to say thank you for any drink. We call it ourselves.',
    idea: 'Giving a function something',
    caption: 'drink is a name for whatever stands between the ( ) in the call.',
    panel: 'THE GATE',
    call: 'serve',
    snippets: ['console.log'],
    hints: [
      'Every guard says the same now. The word drink holds what this guard was given.',
      "Join drink to the text: 'GUARD: Ahh, ' + drink + '!'",
    ],
    starter: `function serve(drink) {
  console.log('GUARD: Ahh, a drink! Go on through.')
}
`,
    solution: `function serve(drink) {
  console.log('GUARD: Ahh, ' + drink + '! Go on through.')
}
`,
    cases: DRINKS.map(drink => ({ drink })),
    label: ({ drink }) => drink,
    check: ({ lines, value }, { drink }) => {
      if (!lines.length && value !== undefined) return 'The thank-you was handed back, but nobody heard it. Print it with console.log().';
      if (lines.length !== 1) return `One thank-you per drink, please. ${drink} got ${lines.length || 'none'}.`;
      if (!lines[0].includes(drink)) return `This guard drank ${drink}, but did not say so.`;
      return DRINKS.some(other => other !== drink && lines[0].includes(other)) ? 'This guard thanked you for the wrong drink.' : undefined;
    },
    after: 'GUARD: Ahh! Go on through, all of you. A rude thank-you works too: the words are yours.',
  },
  {
    name: 'Seafoam Islands',
    title: 'Is the sea calm?',
    who: 'misty',
    ask: 'MISTY: The current is too strong until 2 boulders have fallen in. Teach isCalm(boulders), so I can ask before I dive.',
    idea: 'Giving something back',
    caption: 'return hands the answer back. You used one of these before: canMove() answers true or false.',
    panel: 'MISTY ASKS',
    call: 'isCalm',
    snippets: [],
    hints: [
      'It always answers false now. The answer should depend on boulders.',
      'A comparison is true or false by itself, so you can hand it back. >= means at least.',
    ],
    starter: `function isCalm(boulders) {
  return false
}
`,
    solution: `function isCalm(boulders) {
  return boulders >= 2
}
`,
    cases: [{ boulders: 0 }, { boulders: 1 }, { boulders: 2 }, { boulders: 3 }],
    label: ({ boulders }) => `isCalm(${boulders})`,
    show: (value, { boulders }) => `${boulders} fell in. ${value === true ? 'Calm! In I go.' : value === false ? 'Too wild. I wait.' : 'No answer?'}`,
    check: ({ value }, { boulders }) => {
      if (value === undefined) return NO_RETURN;
      return value === (boulders >= 2) ? undefined : `With ${boulders} boulders, the answer should be ${boulders >= 2}.`;
    },
    after: 'MISTY: Calm! In I go. And that question was all yours, just like canMove().',
  },
  {
    name: 'Route 21',
    title: "Oak's opinion",
    who: 'oak',
    ask: 'OAK: Everyone asks what I think of their POKéDEX. Answer for me! Under 10 caught, under 100, or more: three opinions.',
    idea: 'else if',
    caption: 'if, else if, else: the first one that is true answers, and the rest are skipped.',
    panel: 'OAK SAYS',
    call: 'rate',
    snippets: [],
    hints: [
      'After the first } write else if, with a question about 10. Then else, for everyone who is left.',
      'Each of the three parts needs a return of its own, with an opinion of its own.',
    ],
    starter: `function rate(caught) {
  if (caught >= 100) {
    return 'Do you ever sleep?'
  }
  // 10 or more? And everyone else?
}
`,
    solution: `function rate(caught) {
  if (caught >= 100) {
    return 'Do you ever sleep?'
  } else if (caught >= 10) {
    return 'Coming along nicely.'
  } else {
    return 'The tall grass is over there.'
  }
}
`,
    cases: [{ caught: 3 }, { caught: 9 }, { caught: 10 }, { caught: 42 }, { caught: 99 }, { caught: 100 }, { caught: 151 }],
    label: ({ caught }) => `rate(${caught})`,
    show: (value, { caught }) => `${caught} caught: ${value === undefined ? '...' : value}`,
    check: ({ value, lines }, { caught }, _, all) => {
      if (typeof value !== 'string' || !value.trim()) return lines.length ? NO_RETURN : `OAK has nothing to say about ${caught} yet.`;
      const group = (n: number) => (n >= 100 ? 2 : n >= 10 ? 1 : 0);
      const clash = all.find(one => (one.value === value) !== (group(one.input.caught) === group(caught)));
      return clash && `${caught} and ${clash.input.caught} should ${clash.value === value ? 'not ' : ''}get the same opinion.`;
    },
    after: 'OAK: Three opinions, and I stand by every one. People will think me very wise.',
  },
  {
    name: 'Victory Road',
    title: 'Your own battle',
    who: 'coolGirl',
    ask: 'COOL TRAINER: No buttons here. Your program does the fighting! You hit first, then take turns until somebody has 0 HP.',
    idea: 'An object',
    caption: 'An object, or record, keeps several things under one name: mine.name, mine.hp, mine.power. && means and: both sides must be true.',
    panel: 'THE BATTLE',
    given: { mine: { name: 'WHALE', hp: 30, power: 12 }, rival: { name: 'ONIX', hp: 35, power: 10 } },
    snippets: ['console.log'],
    hints: [
      'Put the two hits in a loop that goes on while both have more than 0 HP: while (mine.hp > 0 && rival.hp > 0) {',
      'Your rival can only hit back if it still has HP. After the loop, whoever has HP left is the winner.',
    ],
    starter: `function hit(target, power) {
  target.hp = Math.max(0, target.hp - power)
  console.log(target.name + ' has ' + target.hp + ' HP left')
}

hit(rival, mine.power)
hit(mine, rival.power)
// Take turns while both have HP. Then say who wins
`,
    solution: `function hit(target, power) {
  target.hp = Math.max(0, target.hp - power)
  console.log(target.name + ' has ' + target.hp + ' HP left')
}

while (mine.hp > 0 && rival.hp > 0) {
  hit(rival, mine.power)
  if (rival.hp > 0) {
    hit(mine, rival.power)
  }
}
if (mine.hp > 0) {
  console.log(mine.name + ' wins!')
} else {
  console.log(rival.name + ' wins!')
}
`,
    cases: [{ mine: { name: 'WHALE', hp: 30, power: 12 }, rival: { name: 'ONIX', hp: 35, power: 10 } }, { mine: { name: 'WHALE', hp: 10, power: 5 }, rival: { name: 'ONIX', hp: 35, power: 10 } }, { mine: { name: 'PIDGEY', hp: 20, power: 20 }, rival: { name: 'MEWTWO', hp: 20, power: 99 } }],
    label: ({ mine, rival }) => `${mine.name} (${mine.hp} HP) against ${rival.name}`,
    check: ({ lines }, { mine, rival }) => {
      const { hp, winner, loser } = fight(mine, rival);
      const shown = lines.map(line => /(\d+) HP left/.exec(line)).filter(Boolean).map(found => Number(found![1]));
      if (shown.length < hp.length) return 'The battle stopped before anyone fainted.';
      if (shown.length > hp.length) return 'Somebody was still hit after the battle was over.';
      if (shown.some((left, i) => left !== hp[i])) return 'Take turns: you hit first, then your rival.';
      const last = lines[lines.length - 1];
      return has(last, winner) && !has(last, loser) && !/HP left/.test(last) ? undefined : `The last line should say that ${winner} wins.`;
    },
    after: 'COOL TRAINER: What a fight! The POKéMON LEAGUE is right behind me. Change name, hp and power, and go again.',
  },
  {
    name: 'Cerulean Cave',
    title: 'Something strong',
    who: 'blackBelt',
    ask: "GUARD: Only Champions may enter. I wrote down the level of all that growled at me. Which is the highest? I won't go back in to look.",
    idea: 'The highest so far',
    caption: 'Remember the first one: levels[0]. Whenever a higher one comes along, remember that one instead.',
    panel: "THE GUARD'S NOTES",
    given: { levels: [46, 52, 70, 49] },
    snippets: ['console.log', 'for of', 'if'],
    hints: [
      'highest changes in every round now. It should only change when level is higher than highest.',
      'Put an if around that line: if (level > highest) { highest = level }',
    ],
    starter: `let highest = levels[0]
for (const level of levels) {
  highest = level
}
console.log('The highest level is ' + highest)
`,
    solution: `let highest = levels[0]
for (const level of levels) {
  if (level > highest) {
    highest = level
  }
}
console.log('Level ' + highest + '! That must be MEWTWO.')
`,
    cases: [{ levels: [46, 52, 70, 49] }, { levels: [70, 46] }, { levels: [55] }, { levels: [49, 51, 64] }, { levels: [52, 67, 46, 67, 58] }, { levels: [9, 100, 52] }],
    label: ({ levels }) => levels.join(', '),
    check: ({ lines }, { levels }) => {
      const highest = Math.max(...levels);
      const last = lines[lines.length - 1] || '';
      return has(last, highest) && !levels.some((level: number) => level !== highest && has(last, level))
        ? undefined : `The last line should name ${highest}, and no other level.`;
    },
    after: 'GUARD: That high?! I will stand a little further from the door. Now add a level of your own to the list.',
  },
];
