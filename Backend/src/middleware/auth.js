import { store } from '../store/index.js';
import { wrap } from '../utils/http.js';

// Hackathon-grade auth: the login endpoint hands back an opaque token stored on the
// user record. Here we just look it up. No password hashing, no JWT libs.
export const authenticate = wrap(async (req, res, next) => {
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  if (!token) return res.status(401).json({ error: 'Missing Authorization token' });

  const user = await store.users.findByToken(token);
  if (!user) return res.status(401).json({ error: 'Invalid token' });

  req.user = user;
  next();
});

// Gate a route to any of the given roles.
export function requireRole(...roles) {
  const allowed = roles.flat();
  return (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res.status(403).json({ error: `Requires one of: ${allowed.join(', ')}` });
    }
    next();
  };
}
