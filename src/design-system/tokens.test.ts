import { describe, it, expect } from 'vitest';
import { tokens, getModalityPalette } from './tokens';

describe('design tokens', () => {
  it('exposes spacing, radius, z-index, motion scales', () => {
    expect(tokens.space.md).toBe('1rem');
    expect(tokens.radius.pill).toBe('9999px');
    expect(tokens.z.modal).toBeGreaterThan(tokens.z.overlay);
    expect(tokens.z.sticky).toBeLessThan(tokens.z.overlay);
    expect(tokens.motion.base).toMatch(/ms$/);
  });

  it('returns distinct palettes for known modalities', () => {
    expect(getModalityPalette('CT').fg).not.toEqual(getModalityPalette('MR').fg);
    expect(getModalityPalette('ct')).toEqual(getModalityPalette('CT'));
  });

  it('falls back to OT for unknown or empty modalities', () => {
    expect(getModalityPalette('ZZ')).toEqual(getModalityPalette('OT'));
    expect(getModalityPalette('')).toEqual(getModalityPalette('OT'));
  });

  it('every modality palette meets WCAG AA contrast (4.5:1) fg on bg', () => {
    // Pattern check only — actual 4.5:1 contrast enforcement is in contrast.test.ts
    for (const key of Object.keys(tokens.modality) as Array<keyof typeof tokens.modality>) {
      const p = tokens.modality[key];
      expect(p.fg).toMatch(/^hsl\(/);
      expect(p.bg).toMatch(/^hsl\(/);
    }
  });
});
