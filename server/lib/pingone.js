// server/lib/pingone.js

/** Build the PingOne authorization URL for Authorization Code + PKCE. */
export function buildAuthorizeUrl(config, { state, codeChallenge }) {
  const url = new URL(`${config.authBase}/as/authorize`);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('redirect_uri', config.redirectUri);
  url.searchParams.set('scope', config.scopes);
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  return url.toString();
}

/** Exchange authorization code for tokens at PingOne token endpoint. */
export async function exchangeCodeForTokens(config, { code, codeVerifier }) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: config.redirectUri,
    client_id: config.clientId,
    code_verifier: codeVerifier,
  });

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
  };

  if (config.clientSecret) {
    const basic = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64');
    headers.Authorization = `Basic ${basic}`;
  }

  const response = await fetch(`${config.authBase}/as/token`, {
    method: 'POST',
    headers,
    body,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.error_description || data.error || response.statusText;
    throw new Error(`Token exchange failed: ${detail}`);
  }
  return data;
}

/** Fetch OpenID Connect userinfo for the access token. */
export async function fetchUserInfo(config, accessToken) {
  const response = await fetch(`${config.authBase}/as/userinfo`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.error_description || data.error || response.statusText;
    throw new Error(`Userinfo failed: ${detail}`);
  }
  return data;
}

/** Extract and normalize email domain from userinfo claims. */
export function emailDomainFromUserInfo(userInfo) {
  const email = String(userInfo.email || userInfo.preferred_username || '').trim().toLowerCase();
  const at = email.lastIndexOf('@');
  if (at < 0 || at === email.length - 1) {
    return null;
  }
  return email.slice(at + 1);
}

/** Return true if the user's email domain is in the allowed set. */
export function isDomainAllowed(userInfo, allowedDomains) {
  const domain = emailDomainFromUserInfo(userInfo);
  if (!domain) {
    return false;
  }
  return allowedDomains.has(domain);
}
