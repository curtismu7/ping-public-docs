// server/lib/pkce.js
import crypto from 'node:crypto';

/** Generate a PKCE code_verifier (RFC 7636). */
export function generateCodeVerifier() {
  return crypto.randomBytes(32).toString('base64url');
}

/** Derive the S256 code_challenge from a code_verifier. */
export function codeChallengeS256(codeVerifier) {
  return crypto.createHash('sha256').update(codeVerifier).digest('base64url');
}

/** Generate OAuth state for CSRF protection. */
export function generateState() {
  return crypto.randomBytes(16).toString('base64url');
}
