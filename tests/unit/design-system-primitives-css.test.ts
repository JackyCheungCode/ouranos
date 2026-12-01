import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const cssPath = fileURLToPath(
  new URL('../../src/components/primitives/primitives.css', import.meta.url),
);
const css = readFileSync(cssPath, 'utf8');

describe('Ouranos primitive CSS isolation', () => {
  it('scopes every selector to the design-system preview root', () => {
    const selectorLines = css
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('.'));

    expect(selectorLines.length).toBeGreaterThan(0);
    for (const selectorLine of selectorLines) {
      for (const selector of selectorLine.split(',')) {
        expect(selector.trim()).toMatch(/^\.ouranos-design-system(?:\s|$)/);
      }
    }
  });

  it('does not accidentally duplicate the isolation root', () => {
    expect(css).not.toContain(
      '.ouranos-design-system .ouranos-design-system',
    );
  });

  it('defines checked, focus-visible, disabled, and circular radio states', () => {
    expect(css).toContain(
      '.ouranos-choice__input:checked + .ouranos-choice__indicator',
    );
    expect(css).toContain(
      '.ouranos-choice__input:focus-visible + .ouranos-choice__indicator',
    );
    expect(css).toContain(
      '.ouranos-choice__input:disabled + .ouranos-choice__indicator',
    );
    expect(css).toContain(
      '.ouranos-choice--radio .ouranos-choice__indicator { border-radius: 50%; }',
    );
  });
});
