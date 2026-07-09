// server/middleware/requireAuth.js

/** Redirect unauthenticated users to PingOne login. */
export function requireAuth(req, res, next) {
  if (req.session?.user) {
    return next();
  }
  const returnTo = req.originalUrl || '/';
  req.session.returnTo = returnTo;
  return res.redirect('/login');
}
