// server/lib/config.js
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Load and validate environment configuration for the docs auth server. */
export function loadConfig() {
  const environmentId = requiredEnv('PINGONE_ENVIRONMENT_ID');
  const region = process.env.PINGONE_REGION || 'com';
  const clientId = requiredEnv('DOCS_CLIENT_ID');
  const clientSecret = requiredEnv('DOCS_CLIENT_SECRET');
  const redirectUri = requiredEnv('DOCS_REDIRECT_URI');
  const sessionSecret = requiredEnv('SESSION_SECRET');
  const allowedDomains = parseAllowedDomains(process.env.ALLOWED_EMAIL_DOMAINS);

  const isProduction = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);
  const authBase = pingOneAuthBase(environmentId, region);
  const protectedRoot = path.resolve(__dirname, '../../protected');

  return {
    environmentId,
    region,
    clientId,
    clientSecret,
    redirectUri,
    sessionSecret,
    allowedDomains,
    isProduction,
    port,
    authBase,
    protectedRoot,
    scopes: 'openid profile email',
  };
}

/** Build PingOne issuer/auth base URL for the given region. */
function pingOneAuthBase(environmentId, region) {
  const host = region === 'com' ? 'auth.pingone.com' : `auth.pingone.${region}`;
  return `https://${host}/${environmentId}`;
}

/** Parse comma-separated allowed email domains into a normalized set. */
function parseAllowedDomains(raw) {
  if (!raw || !raw.trim()) {
    throw new Error('ALLOWED_EMAIL_DOMAINS is required (comma-separated, e.g. pingidentity.com)');
  }
  return new Set(
    raw
      .split(',')
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Read a required environment variable or throw. */
function requiredEnv(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return String(value).trim();
}
