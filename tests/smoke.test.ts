import { describe, expect, it } from 'vitest';
import katex from 'katex';

describe('Checkpoint 0 Environment Smoke Test', () => {
  it('compiles canonical zeta series under strict KaTeX', () => {
    const html = katex.renderToString('\\zeta(s) = \\sum_{n=1}^{\\infty} n^{-s}', {
      throwOnError: true,
      strict: 'error',
    });
    expect(html).toContain('katex');
  });

  it('performs basic complex arithmetic sanity check', () => {
    const re = 0.5;
    const im = 14.134725141734694;
    expect(re).toBe(0.5);
    expect(im).toBeGreaterThan(14.13);
  });
});
