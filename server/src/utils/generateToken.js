import crypto from 'crypto';

/**
 * Generates a cryptographically random URL-safe opaque token and its SHA-256 hash.
 * Only store the hash in MongoDB; return the raw token once to the caller.
 */
export function createOpaqueToken(bytes = 24) {
  const token = crypto.randomBytes(bytes).toString('base64url');
  const hash = hashToken(token);
  return { token, hash };
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function generateOrderNumber(date = new Date()) {
  const year = date.getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const ts = String(date.getTime()).slice(-4);
  return `TB-${year}-${ts}${suffix}`;
}
