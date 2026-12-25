const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string) => EMAIL_RE.test(email);

/** Coerces any form/JSON value to a trimmed, lower-cased string so lookups are case-insensitive. */
export const normalizeEmail = (value: unknown) => String(value ?? "").trim().toLowerCase();
