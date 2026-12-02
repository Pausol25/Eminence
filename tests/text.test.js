// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { splitLetters, splitLines } from '../src/lib/text.js';

it('wraps every character in a span.char, keeping the text', () => {
  const h1 = document.createElement('h1');
  h1.textContent = 'LP Spain.';
  const chars = splitLetters(h1);
  expect(chars).toHaveLength(9);
  expect(chars.map((c) => c.textContent.replace('\u00a0', ' ')).join('')).toBe('LP Spain.');
  expect(chars.every((c) => c.classList.contains('char'))).toBe(true);
});

it('groups letters into unbreakable words, so lines only wrap between words', () => {
  const h1 = document.createElement('h1');
  h1.textContent = 'Logistics Plus Spain.';
  splitLetters(h1);
  const words = [...h1.querySelectorAll('.word')].map((w) => w.textContent);
  expect(words).toEqual(['Logistics', 'Plus', 'Spain.']);
});

it('splitLines: one masked line per <br>, keeping the text', () => {
  const h2 = document.createElement('h2');
  h2.innerHTML = 'Barcelona,<br />the hub.';
  const inners = splitLines(h2);
  expect(inners.map((i) => i.textContent)).toEqual(['Barcelona,', 'the hub.']);
  expect(h2.querySelectorAll('.line > .line__inner')).toHaveLength(2);
});

it('splitLines: a heading without <br> is a single line', () => {
  const h2 = document.createElement('h2');
  h2.textContent = 'Barcelona is open.';
  expect(splitLines(h2).map((i) => i.textContent)).toEqual(['Barcelona is open.']);
});
