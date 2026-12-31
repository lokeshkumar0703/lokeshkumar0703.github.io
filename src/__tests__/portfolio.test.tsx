import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { listMatchesSkill, skillMatches } from '../utils/skillMatcher';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('skillMatcher utility', () => {
  it('matches normalized and aliased skills accurately', () => {
    expect(skillMatches('React.js', 'React')).toBe(true);
    expect(skillMatches('Express.js', 'Express')).toBe(true);
    expect(skillMatches('RESTful APIs', 'REST APIs')).toBe(true);
    expect(skillMatches('MongoDB', 'PostgreSQL')).toBe(false);
    expect(listMatchesSkill('Redux', ['React Native', 'Redux'])).toBe(true);
    expect(listMatchesSkill(null, ['React'])).toBe(false);
  });
});

describe('Portfolio user-visible functionality', () => {
  it('renders verified profile, MCA 2026 graduate copy, BSEtec internship, and 4 projects without exposed phone', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/LOKESH\s*KUMAR/i);
    expect(screen.getByText(/An MCA graduate \(2026\)/i)).toBeInTheDocument();
    expect(screen.getByText('Software Developer Intern')).toBeInTheDocument();
    expect(screen.getByText('BSEtec')).toBeInTheDocument();

    // 4 curated projects, Wildlife Detection removed
    expect(screen.getByRole('heading', { level: 3, name: 'TheBeeBasket' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Lensman' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Fish Freshness Detection' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Nike Spinning Logo Animation' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Wildlife Detection/i)).not.toBeInTheDocument();

    // Unused personal phone number must not appear anywhere in DOM
    expect(document.body.textContent).not.toContain('93605 16987');
  });

  it('provides a skip-to-main-content link targeting #main-content (QA-003)', () => {
    render(<App />);
    const skip = screen.getByRole('link', { name: /skip to main content/i });
    expect(skip).toHaveAttribute('href', '#main-content');
    expect(document.getElementById('main-content')).toBeInTheDocument();
  });

  it('ensures all external links include rel="noopener noreferrer"', () => {
    render(<App />);
    const externalLinks = Array.from(document.querySelectorAll('a[target="_blank"]'));
    expect(externalLinks.length).toBeGreaterThanOrEqual(6);
    for (const link of externalLinks) {
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('rel')).toContain('noreferrer');
    }
  });

  it('supports Toolkit skill cross-highlighting, floating bar, and clearing', async () => {
    const user = userEvent.setup();
    render(<App />);

    const reactBtn = screen.getByRole('button', { name: 'React.js' });
    await user.click(reactBtn);

    expect(reactBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/2 projects/i)).toBeInTheDocument();

    const beeCard = screen
      .getByRole('heading', { level: 3, name: 'TheBeeBasket' })
      .closest('article');
    const fishCard = screen
      .getByRole('heading', { level: 3, name: 'Fish Freshness Detection' })
      .closest('article');
    expect(beeCard).toHaveClass('is-matched');
    expect(fishCard).toHaveClass('is-dimmed');

    await user.click(screen.getByRole('button', { name: /clear react\.js filter/i }));
    expect(screen.queryByText(/jump to matches/i)).not.toBeInTheDocument();
    expect(beeCard).not.toHaveClass('is-matched');
    expect(fishCard).not.toHaveClass('is-dimmed');
  });

  it('closes the mobile navigation drawer on outside click and Escape (QA-005)', async () => {
    const user = userEvent.setup();
    render(<App />);

    const menuBtn = screen.getByRole('button', { name: /open menu/i });
    await user.click(menuBtn);
    expect(screen.getByRole('dialog', { name: /mobile navigation/i })).toBeInTheDocument();

    // Outside click closes drawer
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();

    // Reopen and close with Escape
    await user.click(screen.getByRole('button', { name: /open menu/i }));
    expect(screen.getByRole('dialog', { name: /mobile navigation/i })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();
  });

  it('opens and filters the Ctrl K Quick Navigation palette', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /open quick navigation/i }));
    const input = screen.getByLabelText(/filter navigation targets/i);
    await user.type(input, 'Proj');

    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByText('Projects')).toBeInTheDocument();
    expect(within(listbox).queryByText('Achievements')).not.toBeInTheDocument();
  });

  it('implements valid ARIA grid rows and single-tab-stop roving tabindex on ContributionHeatmap (QA-002)', async () => {
    const user = userEvent.setup();
    render(<App />);

    const grid = screen.getByRole('grid', { name: /contribution grid spelling thank you/i });
    const rows = within(grid).getAllByRole('row');
    expect(rows).toHaveLength(7);

    const gridcells = within(grid).getAllByRole('gridcell');
    expect(gridcells).toHaveLength(245);

    const tabbableButtons = within(grid)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('tabindex') === '0');
    expect(tabbableButtons).toHaveLength(1);

    // Arrow key moves roving focus to neighbor cell
    tabbableButtons[0].focus();
    await user.keyboard('{ArrowRight}');
    const updatedTabbable = within(grid)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('tabindex') === '0');
    expect(updatedTabbable).toHaveLength(1);
    expect(updatedTabbable[0]).not.toBe(tabbableButtons[0]);
    expect(document.activeElement).toBe(updatedTabbable[0]);
  });

  it('validates Contact form empty, invalid email, and long message inputs', async () => {
    const user = userEvent.setup();
    render(<App />);

    const submitBtn = screen.getByRole('button', { name: /send message/i });
    await user.click(submitBtn);
    expect(screen.getByText(/full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/subject is required/i)).toBeInTheDocument();
    expect(screen.getByText(/message is required/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/full name/i), 'Recruiter');
    await user.type(screen.getByPlaceholderText(/email address/i), 'not-an-email');
    await user.type(screen.getByPlaceholderText(/^subject$/i), 'Role Inquiry');
    await user.type(
      screen.getByPlaceholderText(/tell me about/i),
      'Interested in discussing a React role.'
    );
    await user.click(submitBtn);

    expect(screen.getAllByText(/please enter a valid email address/i).length).toBeGreaterThanOrEqual(
      1
    );

    // Long message > 3000 chars rejected
    await user.clear(screen.getByPlaceholderText(/email address/i));
    await user.type(screen.getByPlaceholderText(/email address/i), 'recruiter@example.com');
    fireEvent.change(screen.getByPlaceholderText(/tell me about/i), {
      target: { value: 'X'.repeat(3005) },
    });
    await user.click(submitBtn);
    expect(screen.getAllByText(/3000 characters or fewer/i).length).toBeGreaterThanOrEqual(1);
  });

  it('submits valid Contact form to /api/contact, handles network failure, and prevents repeated clicks', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).includes('/api/contact')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            message: 'Message sent! Thank you for reaching out.',
          }),
        } as Response;
      }
      return { ok: false, json: async () => ({}) } as Response;
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByPlaceholderText(/full name/i), 'Alex Recruiter');
    await user.type(screen.getByPlaceholderText(/email address/i), 'alex@company.com');
    await user.type(screen.getByPlaceholderText(/^subject$/i), 'Frontend Role');
    await user.type(
      screen.getByPlaceholderText(/tell me about/i),
      'We would love to connect about a Full-Stack React opening.'
    );

    const submitBtn = screen.getByRole('button', { name: /send message/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getAllByText(/message sent! thank you/i).length).toBeGreaterThanOrEqual(1);
    });

    // Cooldown disables immediate repeated submission
    expect(screen.getByRole('button', { name: /sent \(\d+s\)/i })).toBeDisabled();

    // Verify network failure never reports success
    cleanup();
    const failFetch = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).includes('/api/contact')) {
        throw new TypeError('Failed to fetch');
      }
      return { ok: false, json: async () => ({}) } as Response;
    });
    vi.stubGlobal('fetch', failFetch);

    render(<App />);
    await user.type(screen.getByPlaceholderText(/full name/i), 'Alex Recruiter');
    await user.type(screen.getByPlaceholderText(/email address/i), 'alex@company.com');
    await user.type(screen.getByPlaceholderText(/^subject$/i), 'Frontend Role');
    await user.type(
      screen.getByPlaceholderText(/tell me about/i),
      'Testing network failure handling on the contact form.'
    );
    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/unable to reach the contact server/i).length).toBeGreaterThanOrEqual(
        1
      );
    });
  });

  it('renders GiantWordmark as a native button and scrambles on Enter key (QA-005)', async () => {
    const user = userEvent.setup();
    render(<App />);
    const wordmark = screen.getByRole('button', { name: /lokesh — activate to scramble/i });
    expect(wordmark.tagName).toBe('BUTTON');

    wordmark.focus();
    await user.keyboard('{Enter}');
    expect(wordmark).toHaveClass('scrambling');
    expect(wordmark.textContent).not.toBe('LOKESH');
  });
});
