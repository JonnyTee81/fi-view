import { describe, expect, it } from 'vitest';
import { shouldInitializeFromGoogleSheets } from './DataContext';

describe('cache initialization fallback', () => {
  it('falls back only for a confirmed successful empty cache', () => {
    expect(shouldInitializeFromGoogleSheets('empty')).toBe(true);
    expect(shouldInitializeFromGoogleSheets('loaded')).toBe(false);
    expect(shouldInitializeFromGoogleSheets('failed')).toBe(false);
  });
});
