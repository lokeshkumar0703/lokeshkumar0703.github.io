export const CONTACT_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 100,
  emailMax: 254,
  subjectMin: 2,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
};

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Strip control characters and CR/LF to prevent SMTP header injection
export function sanitizeHeaderText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\0]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeMessageBody(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\0/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateContactPayload(body) {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      isSpam: false,
      errors: { form: 'Invalid request payload.' },
      data: null,
    };
  }

  // Honeypot spam trap: real visitors leave hidden field blank
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      ok: true,
      isSpam: true,
      errors: {},
      data: null,
    };
  }

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const hasHeaderInjectionInEmail = /[\r\n\0]/.test(rawEmail);

  const fullName = sanitizeHeaderText(body.fullName);
  const email = rawEmail.trim();
  const subject = sanitizeHeaderText(body.subject);
  const message = sanitizeMessageBody(body.message);

  const errors = {};

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < CONTACT_LIMITS.fullNameMin) {
    errors.fullName = `Full name must be at least ${CONTACT_LIMITS.fullNameMin} characters.`;
  } else if (fullName.length > CONTACT_LIMITS.fullNameMax) {
    errors.fullName = `Full name must be ${CONTACT_LIMITS.fullNameMax} characters or fewer.`;
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (
    hasHeaderInjectionInEmail ||
    email.length > CONTACT_LIMITS.emailMax ||
    !EMAIL_REGEX.test(email)
  ) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length < CONTACT_LIMITS.subjectMin) {
    errors.subject = `Subject must be at least ${CONTACT_LIMITS.subjectMin} characters.`;
  } else if (subject.length > CONTACT_LIMITS.subjectMax) {
    errors.subject = `Subject must be ${CONTACT_LIMITS.subjectMax} characters or fewer.`;
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length < CONTACT_LIMITS.messageMin) {
    errors.message = `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`;
  } else if (message.length > CONTACT_LIMITS.messageMax) {
    errors.message = `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      isSpam: false,
      errors,
      data: null,
    };
  }

  return {
    ok: true,
    isSpam: false,
    errors: {},
    data: {
      fullName,
      email,
      subject,
      message,
    },
  };
}
