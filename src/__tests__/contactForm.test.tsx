import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../components/ToastProvider';
import { ContactSection } from '../sections/ContactSection';

const MOCK_GITHUB_STATS = {
  publicRepos: 8,
  contributionsCount: 11,
  weeksCount: 35,
  cells: Array.from({ length: 35 * 7 }, (_, i) => ({
    date: `2026-01-${String((i % 28) + 1).padStart(2, '0')}`,
    count: i % 5 === 0 ? 1 : 0,
    level: (i % 5 === 0 ? 2 : 0) as 0 | 1 | 2 | 3 | 4,
    isAccent: false,
  })),
  loading: false,
};

function renderContact() {
  return render(
    <ToastProvider>
      <ContactSection githubStats={MOCK_GITHUB_STATS} />
    </ToastProvider>
  );
}

function fillForm({
  fullName = 'Priya Sharma',
  email = 'priya@example.com',
  subject = 'Full-Stack Role',
  message = 'Hi Lokesh, we reviewed your portfolio and would like to schedule an interview.',
} = {}) {
  fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: fullName } });
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/^subject$/i), { target: { value: subject } });
  fireEvent.change(screen.getByLabelText(/^message$/i), { target: { value: message } });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Contact Form Functional Journey (TC-001 to TC-014)', () => {
  it('TC-002..TC-006: validates empty name, invalid email, empty subject, empty message, and >3000 char message without calling backend', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    renderContact();
    const submitBtn = () => screen.getByRole('button', { name: /send message/i });

    // TC-002: empty name
    fillForm({ fullName: '' });
    fireEvent.click(submitBtn());
    expect(screen.getByRole('alert')).toHaveTextContent(/full name is required/i);

    // TC-003: invalid email
    fillForm({ email: 'bad-email@' });
    fireEvent.click(submitBtn());
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter a valid email address/i);

    // TC-004: empty subject
    fillForm({ subject: '' });
    fireEvent.click(submitBtn());
    expect(screen.getByRole('alert')).toHaveTextContent(/subject is required/i);

    // TC-005: empty message
    fillForm({ message: '' });
    fireEvent.click(submitBtn());
    expect(screen.getByRole('alert')).toHaveTextContent(/message is required/i);

    // TC-006: excessively long message (>3000 chars)
    fillForm({ message: 'A'.repeat(3001) });
    expect(screen.getByText('3001 / 3000')).toBeInTheDocument();
    fireEvent.click(submitBtn());
    expect(screen.getByRole('alert')).toHaveTextContent(/3000 characters or fewer/i);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('TC-001 & TC-007: submits valid form, shows loading state, blocks rapid duplicate clicks, clears form, and enters cooldown', async () => {
    let resolveFetch: ((val: unknown) => void) | null = null;
    const fetchSpy = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchSpy);

    renderContact();
    fillForm();

    const btn = screen.getByRole('button', { name: /send message/i });
    fireEvent.click(btn);
    // Attempt rapid second click while request is in flight
    fireEvent.click(screen.getByRole('button', { name: /sending/i }));

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /sending/i })).toBeDisabled();

    resolveFetch?.({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        message: 'Message sent! Thank you for reaching out — I will reply to your email soon.',
      }),
    });

    await waitFor(() => {
      expect(
        screen.getAllByText(/message sent! thank you for reaching out/i).length
      ).toBeGreaterThan(0);
    });

    expect(screen.getByLabelText(/full name/i)).toHaveValue('');
    expect(screen.getByRole('button', { name: /sent \(\d+s\)/i })).toBeDisabled();
  });

  it('TC-008..TC-011: handles backend unavailable, SMTP auth error, connection timeout, and delivery failure without fake success', async () => {
    const scenarios = [
      {
        mock: () => Promise.reject(new TypeError('Failed to fetch')),
        expected: /unable to reach the contact server/i,
      },
      {
        mock: () =>
          Promise.resolve({
            ok: false,
            status: 502,
            json: async () => ({
              ok: false,
              code: 'SMTP_AUTH_ERROR',
              message:
                'Email service authentication failed. Please contact the site owner directly via email.',
            }),
          }),
        expected: /email service authentication failed/i,
      },
      {
        mock: () =>
          Promise.reject(Object.assign(new Error('Aborted'), { name: 'AbortError' })),
        expected: /took too long to respond/i,
      },
      {
        mock: () =>
          Promise.resolve({
            ok: false,
            status: 502,
            json: async () => ({
              ok: false,
              code: 'EMAIL_DELIVERY_ERROR',
              message:
                'Failed to deliver your message right now. Please try again or email directly.',
            }),
          }),
        expected: /failed to deliver your message right now/i,
      },
    ];

    for (const s of scenarios) {
      cleanup();
      vi.stubGlobal('fetch', vi.fn(s.mock));
      renderContact();

      fillForm({
        fullName: 'Arjun Nair',
        email: 'arjun@example.com',
        subject: 'React Native Opportunity',
        message: 'Hi Lokesh, reaching out regarding a React Native position.',
      });
      fireEvent.click(screen.getByRole('button', { name: /send message/i }));

      await waitFor(() => {
        expect(screen.getAllByText(s.expected).length).toBeGreaterThan(0);
      });

      // Form inputs MUST be preserved on failure so user does not lose their message
      expect(screen.getByLabelText(/full name/i)).toHaveValue('Arjun Nair');
      expect(screen.getByRole('button', { name: /send message/i })).toBeEnabled();
    }
  });

  it('TC-014: supports mobile viewport submission with accessible inputs and honeypot hidden from keyboard', async () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 });
    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 812 });

    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        message: 'Message sent! Thank you for reaching out — I will reply to your email soon.',
      }),
    });
    vi.stubGlobal('fetch', fetchSpy);

    renderContact();

    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    expect(nameInput).toHaveAttribute('autocomplete', 'name');
    expect(emailInput).toHaveAttribute('type', 'email');
    expect(emailInput).toHaveAttribute('autocomplete', 'email');

    const honeypot = document.querySelector('input[name="website"]');
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot).toHaveAttribute('aria-hidden', 'true');

    fillForm({
      fullName: 'Mobile Visitor',
      email: 'mobile@example.com',
      subject: 'Mobile Inquiry',
      message: 'Testing contact submission from a 375px mobile viewport.',
    });
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(
        screen.getAllByText(/message sent! thank you for reaching out/i).length
      ).toBeGreaterThan(0);
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
