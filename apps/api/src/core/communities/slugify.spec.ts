import { describe, it, expect } from 'vitest';
import { slugify } from './slugify.js';

describe('slugify', () => {
  it('lowercases and joins words with dashes', () => {
    expect(slugify('Nairobi Devs')).toBe('nairobi-devs');
  });
  it('removes symbols and extra spaces', () => {
    expect(slugify('  Eldoret   Farmers!! ')).toBe('eldoret-farmers');
  });
});