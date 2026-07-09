// server/index.js
import express from 'express';
import session from 'express-session';
import path from 'node:path';
import { loadConfig } from './lib/config.js';
import { generateCodeVerifier, codeChallengeS256, generateState } from './lib/pkce.js';
import {
  buildAuthorizeUrl,
  exchangeCodeForTokens,
  fetchUserInfo,
  isDomainAllowed,
} from './lib/pingone.js';
import { requireAuth } from './middleware/requireAuth.js';
import { renderErrorPage } from './lib/htmlPages.js';

const config = loadConfig();
const app = express();

app.set('trust proxy', 1);

app.use(
  session({
    name: 'docs.sid',
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000,
    },
  }),
);

/** Liveness probe for load balancers and platform health checks. */
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

/** Start PingOne Authorization Code + PKCE login. */
app.get('/login', (req, res) => {
  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = codeChallengeS256(codeVerifier);

  req.session.oauth = { state, codeVerifier };

  const authorizeUrl = buildAuthorizeUrl(config, { state, codeChallenge });
  return req.session.save((err) => {
    if (err) {
      return res.status(500).send(renderErrorPage('Sign-in failed', 'Could not start login session.'));
    }
    return res.redirect(authorizeUrl);
  });
});

/** OAuth redirect URI handler — exchange code, enforce email domain, establish session. */
app.get('/oauth/callback', async (req, res) => {
  const { code, state, error, error_description: errorDescription } = req.query;

  if (error) {
    const message = errorDescription || String(error);
    return res.status(400).send(renderErrorPage('Sign-in failed', message));
  }

  const stored = req.session.oauth;
  if (!stored || !state || state !== stored.state) {
    return res.status(400).send(renderErrorPage('Sign-in failed', 'Invalid or expired login state.'));
  }

  if (!code || typeof code !== 'string') {
    return res.status(400).send(renderErrorPage('Sign-in failed', 'Missing authorization code.'));
  }

  try {
    const tokens = await exchangeCodeForTokens(config, {
      code,
      codeVerifier: stored.codeVerifier,
    });

    const userInfo = await fetchUserInfo(config, tokens.access_token);

    if (!isDomainAllowed(userInfo, config.allowedDomains)) {
      req.session.destroy(() => {});
      return res
        .status(403)
        .send(
          renderErrorPage(
            'Access denied',
            'Your account is not authorized for this documentation site.',
          ),
        );
    }

    delete req.session.oauth;
    req.session.user = {
      sub: userInfo.sub,
      email: userInfo.email,
      name: userInfo.name,
    };

    const returnTo = req.session.returnTo || '/';
    delete req.session.returnTo;
    return res.redirect(returnTo);
  } catch (err) {
    delete req.session.oauth;
    const message = err instanceof Error ? err.message : 'Unknown error';
    return res.status(500).send(renderErrorPage('Sign-in failed', message));
  }
});

/** Clear session and return to site root (protected index requires re-login). */
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

app.use(requireAuth);

app.use(
  express.static(config.protectedRoot, {
    index: ['index.html'],
    extensions: ['html'],
  }),
);

/** SPA-style fallback: try .html suffix for clean paths under protected tree. */
app.get('*', (req, res, next) => {
  if (path.extname(req.path)) {
    return next();
  }
  const filePath = path.join(config.protectedRoot, `${req.path.replace(/^\//, '')}.html`);
  return res.sendFile(filePath, (err) => {
    if (err) {
      next();
    }
  });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`Docs auth server listening on http://localhost:${config.port}`);
  console.log(`Serving protected content from ${config.protectedRoot}`);
});
