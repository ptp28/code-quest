import { Story } from '../types';

export const story: Story = {
  professor: { name: 'Professor Oak', shortName: 'OAK', sprite: 'oak.png' },
  opening: [
    'Hello there! I am PROF. OAK. This world is full of creatures called Pokémon. My POKéDEX explains them all. But who explains computers?',
    'So I made this: the CODEDEX! It collects ideas of programming, one on each page. There is only one problem. It is blank. Will you help me?',
  ],
  ending: {
    talk: [
      'OAK: Ten pages, and not one blank! The very first CODEDEX is complete. And page 10... I know that handwriting. He will deny it.',
      'OAK: They told me what GIOVANNI wanted. To keep ideas for himself! But an idea only grows when you pass it on.',
      'OAK: So I will leave the CODEDEX by my door. One day a beginner will open it at page 1, and read: one step at a time.',
    ],
    praise: 'Eight badges, ten pages. You are the CODE CHAMPION!',
    after: player => "That evening you play MR. FUJI's flute. Far away, SNORLAX opens one eye. "
      + 'BLUE still does not want a CODEDEX. He has only read page 10 to everybody he knows. Twice. '
      + `In the HALL OF FAME, there is one more name: ${player}.`,
    next: 'CERULEAN CAVE is open now, if you dare. And PROF. BIRCH has a blank CODEDEX in HOENN. Look at the TOWN MAP.',
  },
};
