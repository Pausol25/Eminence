import { describe, it, expect } from 'vitest';
import { remap, lerp, sectionFromQuery, formatCount } from '../src/lib/math.js';

describe('remap', () => {
  it('maps into 0..1 by default', () => expect(remap(5, 0, 10)).toBe(0.5));
  it('clamps below', () => expect(remap(-1, 0, 10)).toBe(0));
  it('clamps above into a custom range', () => expect(remap(20, 0, 10, 0, 100)).toBe(100));
});

describe('lerp', () => {
  it('interpolates', () => expect(lerp(0, 10, 0.25)).toBe(2.5));
});

describe('sectionFromQuery', () => {
  it('reads a valid section', () => expect(sectionFromQuery('?section=3', 7)).toBe(3));
  it('clamps high', () => expect(sectionFromQuery('?section=9', 7)).toBe(7));
  it('clamps low', () => expect(sectionFromQuery('?section=0', 7)).toBe(1));
  it('rejects non-numbers', () => expect(sectionFromQuery('?section=abc', 7)).toBeNull());
  it('returns null when absent', () => expect(sectionFromQuery('', 7)).toBeNull());
});

describe('formatCount', () => {
  it('rounds and adds a suffix', () => expect(formatCount(54.6, { suffix: '+' })).toBe('55+'));
  it('adds a prefix and suffix', () => expect(formatCount(1, { prefix: '~$', suffix: 'B' })).toBe('~$1B'));
  it('works with no options', () => expect(formatCount(0)).toBe('0'));
  it('adds a thousands separator', () => expect(formatCount(12500)).toBe('12,500'));
});

import { withTimeout } from '../src/lib/math.js';

describe('withTimeout', () => {
  it('passes through a value that arrives in time', async () => {
    await expect(withTimeout(Promise.resolve('shirt'), 50, null)).resolves.toBe('shirt');
  });
  it('gives the fallback when the promise is too slow (a hanging model load)', async () => {
    const never = new Promise(() => {});
    await expect(withTimeout(never, 20, null)).resolves.toBeNull();
  });
  it('gives the fallback when the promise fails', async () => {
    await expect(withTimeout(Promise.reject(new Error('404')), 50, null)).resolves.toBeNull();
  });
});
