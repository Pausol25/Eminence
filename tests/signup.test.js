import { it, expect, describe } from 'vitest';
import { isValidEmail, toJsonpUrl, cleanMessage } from '../src/lib/signup.js';

describe('isValidEmail', () => {
  it('accepts a normal address', () => expect(isValidEmail('a@b.co')).toBe(true));
  it('accepts surrounding spaces (they are trimmed)', () => expect(isValidEmail('  pau@mail.com ')).toBe(true));
  it('rejects a missing domain ending', () => expect(isValidEmail('a@b')).toBe(false));
  it('rejects blank input', () => expect(isValidEmail(' ')).toBe(false));
  it('rejects spaces inside', () => expect(isValidEmail('a b@c.co')).toBe(false));
});

describe('toJsonpUrl', () => {
  it("turns Mailchimp's form action into its JSONP endpoint, with encoded fields and a callback", () => {
    expect(toJsonpUrl('https://x.us21.list-manage.com/subscribe/post?u=1&id=2', { EMAIL: 'a+b@c.co' }, 'cb')).toBe(
      'https://x.us21.list-manage.com/subscribe/post-json?u=1&id=2&EMAIL=a%2Bb%40c.co&c=cb'
    );
  });
});

describe('cleanMessage', () => {
  it("strips Mailchimp's HTML and its '0 - ' prefix", () => {
    expect(cleanMessage('0 - Please enter a <a href="x">valid</a> email')).toBe('Please enter a valid email');
  });
});
