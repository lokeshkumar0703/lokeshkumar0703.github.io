import { cleanup, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';

afterEach(() => {
  cleanup();
});

describe('Automated Accessibility (axe-core WCAG A/AA)', () => {
  it('passes axe-core with zero violations across the entire rendered portfolio', async () => {
    const { container } = render(<App />);

    const results = await axe.run(container, {
      rules: {
        // JSDOM does not compute CSS background colors for color-contrast
        'color-contrast': { enabled: false },
      },
    });

    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} [${v.nodes.length} nodes]`
    );
    expect(summary).toEqual([]);
  }, 20_000);

  it('maintains valid heading hierarchy with single h1 and no duplicate sibling h2 in Contact (QA-006)', () => {
    render(<App />);

    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);

    const contactSection = document.getElementById('contact');
    expect(contactSection).not.toBeNull();
    const contactH2s = contactSection!.querySelectorAll('h2');
    expect(contactH2s).toHaveLength(1);
    expect(contactH2s[0]).toHaveTextContent('CONTACT');

    // Every major section landmark has an accessible name
    const regions = screen.getAllByRole('region');
    for (const region of regions) {
      const hasName =
        Boolean(region.getAttribute('aria-label')) ||
        Boolean(region.getAttribute('aria-labelledby'));
      expect(hasName).toBe(true);
    }
  });

  it('renders profile image with alt text and explicit intrinsic dimensions (QA-009)', () => {
    render(<App />);
    const img = screen.getByAltText('Lokesh Kumar S');
    expect(img).toHaveAttribute('width', '460');
    expect(img).toHaveAttribute('height', '460');
  });
});
