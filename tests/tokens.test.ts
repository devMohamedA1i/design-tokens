import { describe, expect, it } from 'vitest';
import { compileTokens, flattenTokens } from '../src/tokens';

const DOC = {
  color: {
    primary: { $value: '#3366ff', $type: 'color' },
    surface: { background: { $value: '#ffffff', $type: 'color' } },
  },
  spacing: { sm: { $value: '4px', $type: 'dimension' } },
};

describe('design tokens', () => {
  it('flattens nested W3C tokens', () => {
    const tokens = flattenTokens(DOC);
    expect(tokens.map((t) => t.name)).toEqual([
      'color-primary',
      'color-surface-background',
      'spacing-sm',
    ]);
  });

  it('compiles CSS, Tailwind and TS outputs', () => {
    const compiled = compileTokens(DOC);
    expect(compiled.css).toContain('--color-primary: #3366ff;');
    expect(compiled.css).toContain('--color-surface-background: #ffffff;');
    expect(compiled.tailwind).toMatchObject({ color: { primary: '#3366ff' } });
    expect(compiled.typescript).toContain("color_primary: '#3366ff'");
    expect(compiled.typescript).toContain('DesignTokenName');
  });
});
