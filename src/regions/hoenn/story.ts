import { Story } from '../types';

export const story: Story = {
  professor: { name: 'Professor Birch', shortName: 'BIRCH', sprite: 'birch.png' },
  opening: [
    'Hi! I am PROF. BIRCH. OAK has sent me a second CODEDEX. The first tells a computer what to do. This one is about what it should remember.',
    'But the wind took my notes about land, sea and sky, and now they are all over HOENN! Will you help me? New to code? Then see OAK in KANTO first.',
  ],
  ending: {
    talk: [
      'BIRCH: Sixteen pages, and only two of them chewed on! A program that remembers can find its way anywhere. Now you know how to write one.',
      'BIRCH: MAXIE had my notes about the land, ARCHIE those about the sea. Neither thought of the sky. You rang the ice, and RAYQUAZA came down!',
      'BIRCH: Now those two share one table and one pot of tea. OAK gets a copy. The wind gets nothing. That METEORITE is a fine paperweight.',
    ],
    praise: 'Eight badges, sixteen pages. You are the Champion of HOENN!',
    after: player => 'That evening the rain over SOOTOPOLIS stops. KYOGRE and GROUDON sleep, and RAYQUAZA flies home. '
      + `On the wall of Champions in EVER GRANDE, the last line is no longer empty: ${player}. `
      + "Weeks later, by OAK's door in PALLET TOWN, WALLY opens a CODEDEX at page 1, and reads: one step at a time.",
    next: 'One last route is open: the SKY PILLAR, new on every climb.',
  },
};
