import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Loader2,
  Send,
} from 'lucide-react';
import { ContributionHeatmap } from '../components/ContributionHeatmap';
import { SectionHeader } from '../components/SectionHeader';
import { useToast } from '../components/ToastProvider';
import { PROFILE } from '../data/portfolioData';
import type { GitHubLiveStats } from '../hooks/useGitHubStats';
import { copyToClipboard } from '../utils/copyToClipboard';

interface ContactSectionProps {
  githubStats: GitHubLiveStats;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface ContactApiResponse {
  ok?: boolean;
  code?: string;
  message?: string;
  errors?: FieldErrors;
}

const LIMITS = {
  fullNameMin: 2,
  fullNameMax: 100,
  subjectMin: 2,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
};

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '')
  .trim()
  .replace(/\/+$/, '');

const CONTACT_ENDPOINT = `${API_BASE}/api/contact`;
const SUBMIT_COOLDOWN_SECONDS = 8;

function validateClientFields(values: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < LIMITS.fullNameMin) {
    errors.fullName = `Full name must be at least ${LIMITS.fullNameMin} characters.`;
  } else if (fullName.length > LIMITS.fullNameMax) {
    errors.fullName = `Full name must be ${LIMITS.fullNameMax} characters or fewer.`;
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length < LIMITS.subjectMin) {
    errors.subject = `Subject must be at least ${LIMITS.subjectMin} characters.`;
  } else if (subject.length > LIMITS.subjectMax) {
    errors.subject = `Subject must be ${LIMITS.subjectMax} characters or fewer.`;
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length < LIMITS.messageMin) {
    errors.message = `Message must be at least ${LIMITS.messageMin} characters.`;
  } else if (message.length > LIMITS.messageMax) {
    errors.message = `Message must be ${LIMITS.messageMax} characters or fewer.`;
  }

  return errors;
}

export function ContactSection({ githubStats }: ContactSectionProps) {
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Hidden honeypot

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [statusNote, setStatusNote] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const submittingRef = useRef(false);
  const warmedRef = useRef(false);

  // Gently wake sleeping free-tier backend when visitor starts typing in the form
  const prewarmApi = () => {
    if (warmedRef.current || !API_BASE) return;
    warmedRef.current = true;
    fetch(`${API_BASE}/api/health`, { method: 'GET' }).catch(() => {});
  };

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(PROFILE.email);
    if (ok) {
      setCopied(true);
      notify(`Copied ${PROFILE.email} to clipboard`, 'success');
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      notify('Could not access clipboard. You can select the email directly.', 'error');
    }
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || submitting || cooldown > 0) return;

    const errors = validateClientFields({ fullName, email, subject, message });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const summary =
        Object.keys(errors).length === 1
          ? Object.values(errors)[0]
          : 'Please complete all required fields accurately.';
      setStatusNote({ tone: 'error', text: summary });
      notify(summary, 'error');
      return;
    }

    setFieldErrors({});
    setStatusNote(null);
    submittingRef.current = true;
    setSubmitting(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 65_000);

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
        signal: controller.signal,
      });

      let payload: ContactApiResponse | null = null;
      try {
        payload = (await response.json()) as ContactApiResponse;
      } catch {
        payload = null;
      }

      // Only report success when backend explicitly confirms HTTP 200 + ok: true
      if (response.ok && payload?.ok === true) {
        const successText =
          payload.message ||
          'Message sent! Thank you for reaching out — I will reply to your email soon.';
        setStatusNote({ tone: 'success', text: successText });
        notify(successText, 'success');
        setFullName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setWebsite('');
        setCooldown(SUBMIT_COOLDOWN_SECONDS);
        return;
      }

      if (response.status === 400 && payload?.errors) {
        setFieldErrors(payload.errors);
      }

      let errorText = payload?.message;
      if (!errorText) {
        if (response.status === 429) {
          errorText =
            'Too many messages sent recently. Please wait a few minutes and try again.';
        } else if (response.status === 503) {
          errorText =
            'Email service is temporarily unavailable. Please reach out directly via email.';
        } else if (response.status >= 500) {
          errorText =
            'Email delivery failed on the server. Please try again or email directly.';
        } else {
          errorText = 'Could not send your message. Please check your inputs and try again.';
        }
      }

      setStatusNote({ tone: 'error', text: errorText });
      notify(errorText, 'error');
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const networkMsg = isTimeout
        ? 'The email server took too long to respond. Please try again shortly.'
        : 'Unable to reach the contact server. Please check your connection or email me directly.';
      setStatusNote({ tone: 'error', text: networkMsg });
      notify(networkMsg, 'error');
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const isDisabled = submitting || cooldown > 0;
  const messageLength = message.trim().length;

  return (
    <section id="contact" className="ns-section" aria-labelledby="contact-heading">
      <div className="ns-wrap">
        <SectionHeader number="06" label="CONTACT" headingId="contact-heading" />

        <p className="ns-hd">
          Let’s build something <em>dependable.</em>
        </p>

        <p className="ns-email-line">{PROFILE.email}</p>
        <p className="ns-contact-sub">{PROFILE.contactTagline}</p>

        <div className="ns-contact-links">
          <button
            type="button"
            className={`ns-ulink ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
          >
            {copied ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy email'}</span>
          </button>

          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ns-ulink"
          >
            <Linkedin size={13} aria-hidden="true" />
            <span>LinkedIn</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ns-ulink"
          >
            <Github size={13} aria-hidden="true" />
            <span>GitHub</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>

          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeDownloadName}
            className="ns-ulink"
          >
            <FileDown size={13} aria-hidden="true" />
            <span>Download Resume</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>

        <form
          className="ns-form ns-glass"
          onSubmit={handleSubmit}
          onFocus={prewarmApi}
          noValidate
        >
          {/* Hidden honeypot for spam bots */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none' }}
          />

          <div className="ns-field">
            <label htmlFor="contact-name" className="sr-only">
              Full name
            </label>
            <input
              id="contact-name"
              name="fullName"
              type="text"
              placeholder="Full name"
              value={fullName}
              maxLength={LIMITS.fullNameMax}
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError('fullName');
              }}
              className={fieldErrors.fullName ? 'ns-field-invalid' : undefined}
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? 'contact-name-error' : undefined}
              disabled={submitting}
              required
              autoComplete="name"
            />
            {fieldErrors.fullName && (
              <p id="contact-name-error" className="ns-field-err" role="alert">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div className="ns-field">
            <label htmlFor="contact-email" className="sr-only">
              Email address
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              placeholder="Email address"
              value={email}
              maxLength={254}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              className={fieldErrors.email ? 'ns-field-invalid' : undefined}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
              disabled={submitting}
              required
              autoComplete="email"
            />
            {fieldErrors.email && (
              <p id="contact-email-error" className="ns-field-err" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="ns-field">
            <label htmlFor="contact-subject" className="sr-only">
              Subject
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              placeholder="Subject"
              value={subject}
              maxLength={LIMITS.subjectMax}
              onChange={(e) => {
                setSubject(e.target.value);
                clearFieldError('subject');
              }}
              className={fieldErrors.subject ? 'ns-field-invalid' : undefined}
              aria-invalid={Boolean(fieldErrors.subject)}
              aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
              disabled={submitting}
              required
            />
            {fieldErrors.subject && (
              <p id="contact-subject-error" className="ns-field-err" role="alert">
                {fieldErrors.subject}
              </p>
            )}
          </div>

          <div className="ns-field">
            <label htmlFor="contact-message" className="sr-only">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              placeholder="Tell me about the role or project"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearFieldError('message');
              }}
              className={fieldErrors.message ? 'ns-field-invalid' : undefined}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={
                fieldErrors.message ? 'contact-message-error' : 'contact-message-count'
              }
              disabled={submitting}
              required
            />
            <div className="ns-field-meta">
              {fieldErrors.message ? (
                <p id="contact-message-error" className="ns-field-err" role="alert">
                  {fieldErrors.message}
                </p>
              ) : (
                <span />
              )}
              <span
                id="contact-message-count"
                className={`ns-field-count ${
                  messageLength > LIMITS.messageMax ? 'is-over' : ''
                }`}
              >
                {messageLength} / {LIMITS.messageMax}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
            <button type="submit" className="ns-submit" disabled={isDisabled}>
              {submitting ? (
                <Loader2 size={15} className="ns-spin" aria-hidden="true" />
              ) : (
                <Send size={14} aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? 'Sending…'
                  : cooldown > 0
                    ? `Sent (${cooldown}s)`
                    : 'Send message'}
              </span>
            </button>

            {statusNote && (
              <span
                role="status"
                className={`ns-status-note ${
                  statusNote.tone === 'error' ? 'ns-status-err' : 'ns-status-ok'
                }`}
              >
                {statusNote.text}
              </span>
            )}
          </div>
        </form>

        {/* Thank You + Contribution Heatmap Split */}
        <div className="ns-thanks">
          <div>
            <div className="ns-git-pill">
              <span style={{ color: '#ff5a2e' }} aria-hidden="true">
                •
              </span>
              <span>
                Merged <strong>hire-me</strong> into <strong>your-team</strong>
              </span>
            </div>

            <div className="ns-thank-hd">
              Thank
              <br />
              you
            </div>

            <p className="ns-tx">
              You read the work and reached the bottom. That means more than a green check ever could.
            </p>

            <div className="ns-thank-actions">
              <a href={`mailto:${PROFILE.email}`} className="ns-say-hi">
                Say hello
              </a>
              <button type="button" className="ns-pill" onClick={handleCopy}>
                {copied ? '✓ Copied' : 'Copy email'}
              </button>
            </div>
          </div>

          <ContributionHeatmap stats={githubStats} />
        </div>
      </div>
    </section>
  );
}
