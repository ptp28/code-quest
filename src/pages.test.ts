import { expect, test } from '@jest/globals';
import { existsSync, readFileSync } from 'fs';
import { COMMANDS } from './engine/commands';
import { REGIONS } from './regions';
import { PEOPLE } from './sprites/atlas';

// The pages around the game are plain HTML in public/, so nothing else notices when the game changes

const PAGES = ['landing.html', 'manual.html', 'towns.html', 'about.html', '404.html'];
const open = (name: string) => readFileSync(`public/${name}`, 'utf8');
const page = (name: string) => new DOMParser().parseFromString(open(name), 'text/html');

test.each([...PAGES, 'site.css'])('%s only points at what is there', name => {
  const text = open(name);
  const addresses = [...Array.from(text.matchAll(/(?:href|src)="([^"]+)"/g)), ...Array.from(text.matchAll(/url\(([^)]+)\)/g))].map(([, address]) => address);
  // 404.html begins its links with the address of the site
  const missing = addresses.filter(address => !/^(https:|#)|^(\.\/|play\/|\/poke-code\/)$/.test(address)).filter(address => {
    const [file, id] = address.split('#');
    return !existsSync(`public/${file}`) || (id && !page(file).getElementById(id));
  });
  expect(missing).toEqual([]);
});

test('the towns page tells the same as the game', () => {
  const towns = page('towns.html');
  REGIONS.forEach(({ name, places }) => {
    const shown = Array.from(towns.querySelectorAll(`#${name.toLowerCase()} .town`)).map(town => [
      town.querySelector('h3')!.textContent, town.querySelector('strong')!.textContent, town.querySelector('img')!.getAttribute('alt'), town.querySelector('img')!.getAttribute('src'),
    ]);
    expect(shown).toEqual(places.map((place, i) => [
      (i ? `${i}. ` : '') + place.name, place.concept, place.badge.name.replace('Second ', ''), `sprites/badges/${place.badge.sprite}`]));
  });
});

test('the manual has every command, and where it is first seen', () => {
  const rows = Array.from(page('manual.html').querySelectorAll('tbody tr')).flatMap(row => {
    const place = row.lastElementChild!.textContent!.replace(', Hoenn', '');
    return Array.from(row.querySelectorAll('code')).map(command => [command.textContent!.replace(/\(.*/, ''), place]);
  });
  const places = REGIONS.flatMap(region => region.places);
  expect(rows.sort()).toEqual(COMMANDS.map(command => [command, places.find(place => place.commands.includes(command))!.name]).sort());
});

test('the pages of the Codedex on the front page are those of the game', () => {
  const levels = REGIONS.flatMap(region => region.levels);
  const leaves = page('landing.html').querySelectorAll('.leaf-page');
  expect(leaves.length).toBe(3);
  leaves.forEach(leaf => {
    const { name, page: { idea, says, example, teacher } } = levels.find(level => level.page.idea === leaf.querySelector('h3')!.textContent)!;
    const sign = leaf.querySelector('.sign')!;
    expect([idea, leaf.querySelector('p')!.textContent, leaf.querySelector('pre')!.textContent]).toEqual([idea, says, example]);
    expect(sign.textContent!.toUpperCase()).toBe(`${teacher}, ${name}`.toUpperCase());
    const figure = teacher.toLowerCase().replace('lt. ', '') as keyof typeof PEOPLE;
    expect(sign.innerHTML).toContain(`--i:${PEOPLE[figure]};`);
  });
});

test('the pages cut the right people out of people.png', () => {
  // A new person makes the picture wider, and may move the others along
  expect(open('site.css')).toContain(`url(sprites/people.png) calc(var(--i) * var(--t) * -1) calc(var(--way) * var(--p) * -24) / calc(var(--p) * ${16 * Object.keys(PEOPLE).length})`);
  const names: Record<string, keyof typeof PEOPLE> = { Blue: 'rival', 'The sailor': 'sailor', 'Lt. Surge': 'surge', Brock: 'brock', Winona: 'winona' };
  const people = Array.from(page('landing.html').querySelectorAll('.who[aria-label]'));
  expect(people.length).toBeGreaterThan(0);
  people.forEach(person => {
    const name = person.getAttribute('aria-label')!;
    expect([name, person.getAttribute('style')]).toEqual([name, expect.stringContaining(`--i:${PEOPLE[names[name]]};`)]);
  });
});

test('nothing is loaded from another site, so that all of it works offline', () => {
  ['index.html', 'landing.html', 'manual.html', 'towns.html', 'about.html', '404.html'].forEach(name =>
    expect(open(name)).not.toMatch(/<(link rel="(stylesheet|preconnect)"|script|img)[^>]*https?:/));
});
