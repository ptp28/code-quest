import { has, linesOf } from '../text';
import { Route } from '../types';

/** In play order: each one leads on from the town with the same number. Sky Pillar comes after the ending. */
export const routes: Route[] = [
  {
    name: 'Route 101',
    title: 'Help!',
    who: 'birch',
    ask: 'BIRCH: H-help! A POOCHYENA is after me! Call for help, and call LOUD: the same words, all in capitals.',
    idea: 'Capital letters',
    caption: "With .toUpperCase() behind it, a text is all in capitals: 'psst'.toUpperCase() is 'PSST'.",
    panel: 'ACROSS THE FIELD',
    given: { cry: 'Help me up this tree!' },
    snippets: ['console.log'],
    hints: [
      'The name cry stands for the words. Put .toUpperCase() right behind it, with its brackets.',
      'console.log(cry.toUpperCase()) shouts it. Capital letters matter in the command, too!',
    ],
    starter: `// Nobody hears this
console.log(cry)
`,
    solution: `console.log(cry.toUpperCase())
console.log('And bring a stick!')
`,
    cases: [{ cry: 'Help me up this tree!' }, { cry: 'Over here!' }, { cry: 'It has my bag' }],
    label: ({ cry }) => cry,
    check: ({ lines }, { cry }) => (lines.some(line => line.includes(cry.toUpperCase())) ? undefined : `Nobody shouted "${cry.toUpperCase()}" yet.`),
    after: 'BIRCH: Phew! It ran off with my sandwich. Do shout something else, it is good for the lungs.',
  },
  {
    name: 'Petalburg Woods',
    title: 'Labels for the woods',
    who: 'engineer',
    ask: 'RESEARCHER: I label every Pokémon I meet. Print its name and how often I saw it. Then a line for next time, when it is one more.',
    idea: 'Text with gaps',
    caption: `Between two \` marks, \${ } is a gap that gets filled in: \`Hello, \${name}!\` It can even do sums.`,
    panel: 'THE LABEL',
    given: { name: 'SHROOMISH', seen: 3 },
    snippets: ['console.log', 'gaps'],
    hints: [
      `The gaps only work between backticks: \`. On many keyboards that key is at the top left. Change the two quotes.`,
      `For next time, do the sum inside the gap: \${seen + 1}`,
    ],
    starter: `// The gaps stay empty. Look at the quotes
console.log('\${name}: seen \${seen} times')
`,
    solution: `console.log(\`\${name}: seen \${seen} times\`)
console.log(\`Next time it will be \${seen + 1}.\`)
`,
    cases: [{ name: 'SHROOMISH', seen: 3 }, { name: 'WURMPLE', seen: 12 }, { name: 'SLAKOTH', seen: 1 }],
    label: ({ name, seen }) => `${name}, seen ${seen} times`,
    check: ({ lines }, { name, seen }, code) => {
      if (lines.some(line => line.includes('${'))) return 'The gaps are not filled in. They need backticks around the text: `';
      if (!lines.some(line => has(line, name) && has(line, seen))) return `No line says that ${name} was seen ${seen} times.`;
      if (!lines.some(line => has(line, seen + 1))) return `Next time it will be ${seen + 1}. That is not there yet.`;
      return code.includes('${') ? undefined : 'Right! Now let the gaps do it, without +.';
    },
    after: 'RESEARCHER: Wonderful! Now I only fill in the gaps. Oh, there goes a SLAKOTH. No hurry.',
  },
  {
    name: "Mr. Briney's Boat",
    title: 'A line under the name',
    who: 'grandpa',
    ask: "BRINEY: My boat gets a new name every week! Paint it, and under it a line of = marks, exactly as long as the name.",
    idea: 'Text has a length',
    caption: "'WINGULL'.length is 7: it counts the letters, spaces too. And with let line = '' a text can begin empty, and grow in a loop.",
    panel: 'THE BOAT',
    given: { name: 'PEEKO' },
    snippets: ['console.log', 'for'],
    hints: [
      "Begin with empty text: let line = ''. In a loop, add one mark each round: line = line + '='",
      'The loop goes on while i < name.length. Print the line after the loop, below its }.',
    ],
    starter: `console.log(name)
console.log('===')
`,
    solution: `console.log(name)
let line = ''
for (let i = 0; i < name.length; i++) {
  line = line + '='
}
console.log(line)
`,
    cases: [{ name: 'PEEKO' }, { name: 'S.S. TIDAL' }, { name: 'RAYQUAZA' }, { name: 'MEW' }],
    label: ({ name }) => name,
    check: ({ lines }, { name }) => {
      if (!lines.some(line => has(line, name))) return `The name ${name} is not on the boat.`;
      const last = lines[lines.length - 1];
      if (!/^=+$/.test(last)) return 'The last line should be nothing but = marks, all in one line.';
      return last.length === name.length ? undefined : `${name} is ${name.length} long, but the line under it is ${last.length}.`;
    },
    after: 'BRINEY: Shipshape! Now paint your own name on it. PEEKO will get over it.',
  },
  {
    name: 'Seashore House',
    title: 'No half coins',
    who: 'gentleman',
    ask: 'OWNER: Friends always share a round of SODA POP. But 500 by 3 is 166.66666! Print what each one pays, to the nearest whole coin.',
    idea: 'Rounding',
    caption: 'Math.round() gives the nearest whole number. Math.round(2.6) is 3. And 13 / 5 is 13 shared by 5.',
    panel: 'THE PRICE TAG',
    given: { price: 500, friends: 3 },
    snippets: ['console.log'],
    hints: [
      'price / friends is what each one pays. Put it inside the brackets of Math.round().',
      "Then join it to the text: console.log('Each of you pays ' + Math.round(price / friends))",
    ],
    starter: `console.log('Each of you pays ' + price / friends)
`,
    solution: `console.log('Each of you pays ' + Math.round(price / friends))
`,
    cases: [{ price: 500, friends: 3 }, { price: 100, friends: 3 }, { price: 900, friends: 4 }, { price: 250, friends: 4 }],
    label: ({ price, friends }) => `${price} for ${friends} friends`,
    check: ({ lines }, { price, friends }) => {
      if (lines.some(line => /\d\.\d/.test(line))) return 'There is something after the dot. Nobody has a coin for that!';
      if (lines.some(line => line.includes('NaN'))) return 'NaN means: not a number. Only the sum belongs inside Math.round(), not the text.';
      return lines.some(line => has(line, Math.round(price / friends))) ? undefined : `${price} shared by ${friends} is nearest to ${Math.round(price / friends)}.`;
    },
    after: 'OWNER: Whole coins, lovely! Sometimes I win one, sometimes you do. Try it with 7 friends.',
  },
  {
    name: 'Cycling Road',
    title: 'Who may ride?',
    who: 'youngster',
    ask: 'GUARD: You may ride if you are 10 or older, or if someone rides along. Either will do! Teach mayRide(age, withFriend).',
    idea: 'One or the other',
    caption: '|| means or: it is true when at least one side is. BRAWLY\'s && wants both.',
    panel: 'AT THE GATE',
    call: 'mayRide',
    snippets: [],
    hints: [
      'withFriend is already true or false, so it can stand on one side of || just as it is.',
      'The other side is the question about age: age >= 10. Then return the two, joined by ||.',
    ],
    starter: `function mayRide(age, withFriend) {
  return age >= 10
}
`,
    solution: `function mayRide(age, withFriend) {
  return age >= 10 || withFriend
}
`,
    cases: [{ age: 12, withFriend: false }, { age: 7, withFriend: true }, { age: 7, withFriend: false }, { age: 10, withFriend: false }, { age: 40, withFriend: true }],
    label: ({ age, withFriend }) => `${age} years old, ${withFriend ? 'with a friend' : 'alone'}`,
    show: (value, { age, withFriend }) => `${age}, ${withFriend ? 'with a friend' : 'alone'}: ${value === true ? 'Off you go!' : value === false ? 'Sorry, not today.' : 'No answer?'}`,
    check: ({ value }, { age, withFriend }) => {
      if (value === undefined) return 'The answer was not handed back. That is what return is for.';
      const answer = age >= 10 || withFriend;
      return value === answer ? undefined : `Someone who is ${age} and ${withFriend ? 'with a friend' : 'alone'} ${answer ? 'may' : 'may not'} ride.`;
    },
    after: 'GUARD: Now I can ride a lap myself, and the gate runs without me. Mind the big hill!',
  },
  {
    name: 'Route 117',
    title: 'When does it hatch?',
    who: 'grandpa',
    ask: 'DAY CARE MAN: An EGG hatches after so many steps. I walk 250 the first day, and twice as many each day after. How many days?',
    idea: 'Counting the rounds',
    caption: 'Nobody knows how many rounds it takes, so use while. A name such as days counts them: days = days + 1',
    panel: 'THE DAY CARE',
    given: { needed: 2000 },
    snippets: ['while', 'console.log'],
    hints: [
      'Each round is one day: walked = walked + today. Then double it for the next day: today = today * 2',
      'The day has to be counted too, inside the loop: days = days + 1',
    ],
    starter: `let walked = 0
let today = 250
let days = 0
while (walked < needed) {
  walked = walked + today
}
console.log('It hatched after ' + days + ' days')
`,
    solution: `let walked = 0
let today = 250
let days = 0
while (walked < needed) {
  walked = walked + today
  today = today * 2
  days = days + 1
}
console.log('It hatched after ' + days + ' days')
`,
    cases: [{ needed: 2000 }, { needed: 250 }, { needed: 751 }, { needed: 10000 }],
    label: ({ needed }) => `${needed} steps`,
    check: ({ lines }, { needed }) => {
      let days = 0;
      for (let walked = 0, today = 250; walked < needed; today *= 2) {
        walked += today;
        days += 1;
      }
      return has(lines[lines.length - 1] || '', days) ? undefined : `For ${needed} steps it takes ${days} ${days === 1 ? 'day' : 'days'}. 250 the first day, then 500, then 1000...`;
    },
    after: 'DAY CARE MAN: It hatched! And I have never been fitter. Try 1000000 steps. It is fewer days than you think.',
  },
  {
    name: 'Cable Car',
    title: 'How long does it take?',
    who: 'grandma',
    ask: 'LADY: It takes 135 minutes, dear. Then they all stare at me. Print it in hours and minutes, such as 2 hours and 15 minutes.',
    idea: 'Hours and minutes',
    caption: 'Math.floor(2.25) is 2: whatever is after the dot falls off. And % gives what is left over.',
    panel: 'THE TIMETABLE',
    given: { minutes: 135 },
    snippets: ['console.log'],
    hints: [
      'An hour has 60 minutes. Math.floor(minutes / 60) gives the full hours.',
      'What is left over after the full hours? minutes % 60',
    ],
    starter: `console.log('It takes ' + minutes + ' minutes')
`,
    solution: `const hours = Math.floor(minutes / 60)
const rest = minutes % 60
console.log('It takes ' + hours + ' hours and ' + rest + ' minutes')
`,
    cases: [{ minutes: 135 }, { minutes: 200 }, { minutes: 45 }, { minutes: 60 }, { minutes: 125 }],
    label: ({ minutes }) => `${minutes} minutes`,
    check: ({ lines }, { minutes }) => {
      const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
      const numbers = lines.flatMap(line => line.match(/\d+(\.\d+)?/g) || []).map(Number);
      if (numbers.some(n => !Number.isInteger(n))) return 'There is something after the dot. Math.floor() takes it away.';
      return numbers.some((n, i) => n === hours && numbers[i + 1] === rest) ? undefined
        : `${minutes} minutes are ${hours} hours and ${rest} minutes. That is not what it says.`;
    },
    after: 'LADY: Now they only ask why it takes so long. Some people in red went up before you, dear. They never looked at the view.',
  },
  {
    name: 'Jagged Pass',
    title: 'The password',
    who: 'magmaGirl',
    ask: 'MAGMA GRUNT: The boss says: spell the password, one letter on each line. That is too much writing! You do it.',
    idea: 'Letter by letter',
    caption: 'for...of goes through a text as well: one letter in each round.',
    panel: 'THE SECRET DOOR',
    given: { password: 'MAGMA' },
    snippets: ['console.log', 'for of'],
    hints: [
      'It is the loop from MT. CHIMNEY: for (const letter of password). Print letter in it.',
      'If a door wants letters, it wants nothing else on the line: console.log(letter)',
    ],
    starter: `console.log(password)
`,
    solution: `for (const letter of password) {
  console.log(letter)
}
`,
    cases: [{ password: 'MAGMA' }, { password: 'NUMEL' }, { password: 'HOT' }],
    label: ({ password }) => password,
    check: ({ lines }, { password }) => {
      const letters: string[] = Array.from(password as string);
      if (lines.length !== letters.length) return `${password} has ${letters.length} letters, and this is ${linesOf(lines.length)}.`;
      const wrong = letters.findIndex((letter, i) => lines[i].trim() !== letter);
      return wrong < 0 ? undefined : `Line ${wrong + 1} should be just ${letters[wrong]}.`;
    },
    after: 'MAGMA GRUNT: It opened! Now the boss can go down and wake GROUDON. Hey, wait. You are not one of us, are you?',
  },
  {
    name: 'Fiery Path',
    title: 'A numbered list',
    who: 'hoennHiker',
    ask: 'HIKER: It is so hot in here that I forget what I packed! Print my list with numbers: 1. water, 2. more water, and so on.',
    idea: 'Number and thing',
    caption: "With a counting loop you have both: the number i, and the thing pack[i]. For people, begin at 1: i + 1.",
    panel: 'MY PACK',
    given: { pack: ['water', 'more water', 'a tiny towel'] },
    snippets: ['console.log', 'for'],
    hints: [
      'The loop goes round for every place: for (let i = 0; i < pack.length; i++).',
      "One line in each round: console.log((i + 1) + '. ' + pack[i])",
    ],
    starter: `for (const thing of pack) {
  console.log(thing)
}
`,
    solution: `for (let i = 0; i < pack.length; i++) {
  console.log((i + 1) + '. ' + pack[i])
}
`,
    cases: [{ pack: ['water', 'more water', 'a tiny towel'] }, { pack: ['sunglasses'] }, { pack: ['ESCAPE ROPE', 'cheese', 'cheese', 'BURN HEAL'] }],
    label: ({ pack }) => (pack.length === 1 ? '1 thing' : `${pack.length} things`),
    check: ({ lines }, { pack }) => {
      if (lines.length !== pack.length) return `Things in the pack: ${pack.length}. This is ${linesOf(lines.length)}.`;
      if (pack.length > 1 && pack.every((thing: string) => lines[0].includes(thing))) return 'That is the whole pack on every line. pack[i] is just one thing out of it.';
      const wrong = pack.findIndex((thing: string, i: number) => !has(lines[i], i + 1) || !lines[i].includes(thing));
      return wrong < 0 ? undefined : `Line ${wrong + 1} should have the number ${wrong + 1} and ${pack[wrong]}.`;
    },
    after: 'HIKER: Three things. I did pack three things! Then where is my map? Ah. That was thing number four.',
  },
  {
    name: 'Meteor Falls',
    title: 'All in one line',
    who: 'engineer',
    ask: 'COZMO: My finds have to fit on one tiny label. All in a single line, please, with a comma and a space between them!',
    idea: 'A list as text',
    caption: "['TEA', 'ROPE'].join(' + ') is 'TEA + ROPE': one text made of a list. Whatever is in the quotes goes in between.",
    panel: 'THE LABEL',
    given: { finds: ['MOON STONE', 'dust', 'more dust'] },
    snippets: ['console.log'],
    hints: [
      "Between the things comes a comma and a space: ', '",
      "console.log('Finds: ' + finds.join(', ')) is all of it. No loop at all!",
    ],
    starter: `for (const find of finds) {
  console.log(find + ', ')
}
`,
    solution: `console.log('Finds: ' + finds.join(', '))
`,
    cases: [{ finds: ['MOON STONE', 'dust', 'more dust'] }, { finds: ['a boot'] }, { finds: ['SOLROCK', 'LUNATONE'] }],
    label: ({ finds }) => (finds.length === 1 ? '1 find' : `${finds.length} finds`),
    check: ({ lines }, { finds }) => {
      if (lines.length !== 1) return `The label has one line. This is ${lines.length}.`;
      if (/,\s*$/.test(lines[0])) return 'There is a comma after the last one. Nothing comes after it!';
      return lines[0].includes(finds.join(', ')) ? undefined : `It should say ${finds.join(', ')} somewhere.`;
    },
    after: 'COZMO: It fits! And there is even room for my name. Well, for COZ.',
  },
  {
    name: 'Weather Institute',
    title: 'Two facts in one answer',
    who: 'schoolGirl',
    ask: 'SCIENTIST: Today and tomorrow, please! Teach forecast(today) to hand back both in a record. Tomorrow is always 3 degrees warmer.',
    idea: 'Giving back a record',
    caption: 'return gives back one thing. But that may be a record, with several facts: return { sky: 3, sea: 5 }',
    panel: 'THE FORECAST',
    call: 'forecast',
    snippets: [],
    hints: [
      'Between the { } stands a name, a colon and a value. Then a comma, and the next one.',
      'return { today: today, tomorrow: today + 3 }',
    ],
    starter: `function forecast(today) {
  return { today: today }
}
`,
    solution: `function forecast(today) {
  return { today: today, tomorrow: today + 3 }
}
`,
    cases: [{ today: 21 }, { today: 30 }, { today: -3 }],
    label: ({ today }) => `forecast(${today})`,
    show: value => {
      const { today = '?', tomorrow = '?' } = (value || {}) as { today?: unknown; tomorrow?: unknown };
      return `Today ${today} degrees, tomorrow ${tomorrow}.`;
    },
    check: ({ value }, { today }) => {
      if (value === undefined) return 'The answer was not handed back. That is what return is for.';
      if (value === null || typeof value !== 'object') return 'That is only one fact. A record has { } around it.';
      const facts = value as { today?: unknown; tomorrow?: unknown };
      if (facts.today !== today) return `The fact called today should be ${today}.`;
      return facts.tomorrow === today + 3 ? undefined : `The fact called tomorrow should be ${today + 3}.`;
    },
    after: 'SCIENTIST: Two facts, neatly in one! CASTFORM is so proud that it turned into a little sun.',
  },
  {
    name: 'Mt. Pyre',
    title: 'How many words?',
    who: 'grandma',
    ask: 'OLD LADY: I carve my words into stone, dear, and I am paid by the word. How many are there in this sentence?',
    idea: 'Text into a list',
    caption: "'A-B-C'.split('-') cuts the text at every - and gives a list with 3 things in it.",
    panel: 'THE STONE',
    given: { sentence: 'Here rests a very good ZIGZAGOON' },
    snippets: ['console.log'],
    hints: [
      "Between words there is a space, so cut there: sentence.split(' ')",
      'That is a list, and a list knows how long it is: .length',
    ],
    starter: `console.log(sentence)
console.log(sentence.length + ' words')
`,
    solution: `const words = sentence.split(' ')
console.log(words.length + ' words')
`,
    cases: [{ sentence: 'Here rests a very good ZIGZAGOON' }, { sentence: 'Hello' }, { sentence: 'It was fun while it lasted' }, { sentence: 'Please do not wake the DUSKULL before noon' }],
    label: ({ sentence }) => sentence,
    check: ({ lines }, { sentence }) => {
      const count = sentence.split(' ').length;
      if (has(lines[lines.length - 1] || '', count)) return undefined;
      return lines.some(line => has(line, sentence.length)) ? `${sentence.length} is the number of letters. How many words are there?` : `There should be ${count}, on the last line.`;
    },
    after: 'OLD LADY: Thank you, dear. Next time I shall use longer sentences.',
  },
  {
    name: 'Lilycove Contest',
    title: 'Everyone gets a ribbon',
    who: 'gentleman',
    ask: 'JUDGE: They were all so lovely! Let map() put a ribbon on every name: SKITTY becomes *SKITTY*. Then print the new list at once.',
    idea: 'A new list from an old one',
    caption: 'names.map(ribbon) calls ribbon() for each name, and gives a new list of the answers. ribbon has no brackets here: map() does the calling.',
    panel: 'THE WINNERS',
    given: { names: ['SKITTY', 'WHISMUR', 'MILOTIC'] },
    snippets: ['console.log', 'function'],
    hints: [
      "First the ribbon: return '*' + name + '*'",
      'Then names.map(ribbon) is the new list. ribbon stands there without brackets, because map() will call it.',
    ],
    starter: `function ribbon(name) {
  return name
}
console.log(names.map(ribbon))
`,
    solution: `function ribbon(name) {
  return '*' + name + '*'
}
console.log(names.map(ribbon))
`,
    cases: [{ names: ['SKITTY', 'WHISMUR', 'MILOTIC'] }, { names: ['FEEBAS'] }, { names: ['ROSELIA', 'WAILORD'] }],
    label: ({ names }) => (names.length === 1 ? '1 winner' : `${names.length} winners`),
    check: ({ lines }, { names }, code) => {
      const text = lines.join(' ');
      if (/null|undefined/.test(text)) return 'The ribbon was not handed back. That is what return is for.';
      const bare = names.find((name: string) => !text.includes(`*${name}*`));
      if (bare) return `${bare} has no ribbon yet. It should say *${bare}*.`;
      return /\.map\s*\(/.test(code) ? undefined : 'Lovely! Now let map() do it for the whole list.';
    },
    after: 'JUDGE: A ribbon for each of them! WAILORD wears it on one tooth. Change it to whatever you like.',
  },
  {
    name: 'Seafloor Cavern',
    title: 'Who lives down here?',
    who: 'aqua',
    ask: "AQUA GRUNT: The boss wants numbers! How many of each Pokémon did I see? They swam past in any order. I didn't count.",
    idea: 'Counting each kind',
    caption: 'A record can have a counter for every kind: count[kind] = count[kind] + 1. The first time there is none yet: count[kind] === undefined.',
    panel: 'DOWN BELOW',
    given: { seen: ['WAILMER', 'LUVDISC', 'WAILMER'] },
    snippets: ['console.log', 'for of', 'if'],
    hints: [
      'Make a counter when a kind is new: if (count[kind] === undefined) { count[kind] = 0 }',
      'Then, for every one that swims by: count[kind] = count[kind] + 1',
    ],
    starter: `const count = {}
for (const kind of seen) {
  count[kind] = 1
}
console.log(count)
`,
    solution: `const count = {}
for (const kind of seen) {
  if (count[kind] === undefined) { count[kind] = 0 }
  count[kind] = count[kind] + 1
}
console.log(count)
`,
    cases: [{ seen: ['WAILMER', 'LUVDISC', 'WAILMER'] }, { seen: ['CLAMPERL'] }, { seen: ['LUVDISC', 'RELICANTH', 'LUVDISC', 'LUVDISC', 'RELICANTH', 'KYOGRE'] }],
    label: ({ seen }) => (seen.length === 1 ? '1 Pokémon' : `${seen.length} Pokémon`),
    check: ({ lines }, { seen }) => {
      const words: string[] = lines.join(' ').match(/[A-Za-z]+|\d+/g) || [];
      const wrong = seen.find((kind: string) => words[words.indexOf(kind) + 1] !== String(seen.filter((other: string) => other === kind).length));
      return wrong && `${wrong} should be there with the number ${seen.filter((other: string) => other === wrong).length} behind it.`;
    },
    after: 'AQUA GRUNT: One KYOGRE? ONE? It is asleep, right? ...Boss? Boss, what does that button do?',
  },
  {
    name: 'Sealed Chamber',
    title: 'Writing on the wall',
    who: 'maniac',
    ask: 'RUIN MANIAC: These dots on the wall are letters! I have a table: which sign means which letter. Can you read it to me?',
    idea: 'Decoding',
    caption: 'Look up sign after sign, and let a text grow: word = word + table[sign]',
    panel: 'THE WALL',
    given: { wall: '%#&' },
    snippets: ['console.log', 'for of'],
    hints: [
      "Begin with an empty text: let word = ''. Then for (const sign of wall) goes from sign to sign.",
      'table[sign] is the letter. Join it to word in every round, and print word after the loop.',
    ],
    starter: `const table = { '%': 'D', '#': 'I', '&': 'G', '?': 'O', '!': 'N' }
for (const sign of wall) {
  console.log(table[sign])
}
`,
    solution: `const table = { '%': 'D', '#': 'I', '&': 'G', '?': 'O', '!': 'N' }
let word = ''
for (const sign of wall) {
  word = word + table[sign]
}
console.log(word)
`,
    cases: [{ wall: '%#&' }, { wall: '&?' }, { wall: '%#!&?' }, { wall: '!??!' }],
    label: ({ wall }) => wall,
    check: ({ lines }, { wall }) => {
      const table: Record<string, string> = { '%': 'D', '#': 'I', '&': 'G', '?': 'O', '!': 'N' };
      const word = Array.from(wall as string).map(sign => table[sign]).join('');
      return has(lines[lines.length - 1] || '', word) ? undefined : `${wall} means ${word}. That should be on the last line, in one piece.`;
    },
    after: 'RUIN MANIAC: DIG! It says DIG! ...With what? Somebody should have carved a shovel.',
  },
  {
    name: 'Cave of Origin',
    title: 'Steps into the deep',
    who: 'wallace',
    ask: 'WALLACE: The stairs go down to where it all began. Draw them: # on the first line, ## on the second, one more on every line.',
    idea: 'An inner loop that grows',
    caption: 'The inner loop may use the number of the outer one: i <= row. So it goes round more often each time.',
    panel: 'THE STAIRS',
    given: { steps: 4 },
    snippets: ['console.log', 'for'],
    hints: [
      'Now every line has 4. The inner loop should not go to a fixed number, but as far as row.',
      'for (let i = 1; i <= row; i++) puts 1 mark in row 1, 2 in row 2, and so on.',
    ],
    starter: `for (let row = 1; row <= steps; row++) {
  let line = ''
  for (let i = 1; i <= 4; i++) {
    line = line + '#'
  }
  console.log(line)
}
`,
    solution: `for (let row = 1; row <= steps; row++) {
  let line = ''
  for (let i = 1; i <= row; i++) {
    line = line + '#'
  }
  console.log(line)
}
`,
    cases: [{ steps: 4 }, { steps: 1 }, { steps: 7 }],
    label: ({ steps }) => (steps === 1 ? '1 step' : `${steps} steps`),
    check: ({ lines }, { steps }) => {
      if (lines.length !== steps) return `It should be ${linesOf(steps)}, one for each step. This is ${linesOf(lines.length)}.`;
      const wrong = lines.findIndex((line, i) => line.trim() !== '#'.repeat(i + 1));
      return wrong < 0 ? undefined : `Line ${wrong + 1} should have ${wrong + 1} of them, and nothing else.`;
    },
    after: 'WALLACE: Beautiful. GROUDON and KYOGRE went home this way, one behind the other. Who would have thought?',
  },
  {
    name: 'Sky Pillar',
    title: 'Who is up there?',
    who: 'steven',
    ask: 'STEVEN: 50 floors, and on each one somebody else may wait. Print one from the list for every floor. By chance, please!',
    idea: 'Chance',
    caption: 'Math.random() gives a number from 0 up to 1, never 1 itself. Times 6, and rounded down, it is a dice from 0 to 5.',
    panel: 'UP THE PILLAR',
    given: { wild: ['ALTARIA', 'CLAYDOL', 'BANETTE', 'SABLEYE'] },
    snippets: ['console.log', 'for'],
    hints: [
      'A chance place in the list: Math.floor(Math.random() * wild.length)',
      'Keep it: const place = ..., and use wild[place]. Both belong inside the loop, so every floor has a new one.',
    ],
    starter: `for (let floor = 1; floor <= 50; floor++) {
  console.log('Floor ' + floor + ': ' + wild[0])
}
`,
    solution: `for (let floor = 1; floor <= 50; floor++) {
  const place = Math.floor(Math.random() * wild.length)
  console.log('Floor ' + floor + ': ' + wild[place])
}
console.log('And on the roof, high above it all: RAYQUAZA!')
`,
    cases: [{ wild: ['ALTARIA', 'CLAYDOL', 'BANETTE', 'SABLEYE'] }, { wild: ['ALTARIA', 'RAYQUAZA'] }],
    label: ({ wild }) => `${wild.length} kinds`,
    check: ({ lines }, { wild }) => {
      const floors = lines.slice(0, 50);
      const met = floors.map(line => wild.find((name: string) => line.includes(name)));
      const nobody = met.findIndex(name => !name);
      if (nobody >= 0) return `Nobody from the list is on floor ${nobody + 1}. The places in the list are 0 to ${wild.length - 1}.`;
      if (floors.length < 50) return `There are 50 floors, and only ${floors.length} lines.`;
      // By chance, any two of them are neighbours again and again. That none of these turn up is next to impossible
      const pairs = new Set(met.slice(1).map((name, i) => `${met[i]} ${name}`));
      return pairs.size > wild.length ? undefined : 'That does not look like chance. Math.random() should have a say on every floor.';
    },
    after: 'STEVEN: RAYQUAZA nodded at you! Every climb is a new one now. So is every program. What will you write next, Champion?',
  },
];
