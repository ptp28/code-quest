import { beforeEach, expect, test } from '@jest/globals';
import { loadSaved, save } from './storage';

const put = (name: string, value: unknown) => window.localStorage.setItem('code-quest-' + name, JSON.stringify(value));

beforeEach(() => window.localStorage.clear());

test('progress follows the places that got a new name', () => {
  put('level', 'Safari Zone');
  put('stars', ['First Steps', 'Safari Zone']);
  put('programs', { 'Safari Zone': 'town', 'Safari Zone practice': 'round', 'Silence Bridge': 'route' });
  put('practised', { 'Safari Zone': 'round' });
  put('travelled', { 'Silence Bridge': 'route' });
  expect(loadSaved()).toMatchObject({
    level: 'Fuchsia City',
    stars: ['Pewter City', 'Fuchsia City'],
    programs: { 'Fuchsia City': 'town', 'Fuchsia City practice': 'round', 'Safari Zone': 'route' },
    practised: { 'Fuchsia City': 'round' },
    travelled: { 'Safari Zone': 'route' },
  });
});

test('a program for the new Safari Zone stays there', () => {
  loadSaved();
  save('programs', { 'Safari Zone': 'route' });
  expect(loadSaved().programs).toEqual({ 'Safari Zone': 'route' });
});
