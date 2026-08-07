import { Router } from 'express';
import { nanoid } from 'nanoid';
import { store } from '../store/index.js';
import { wrap } from '../utils/http.js';
import { ROLES } from '../constants.js';

const router = Router();

// POST /api/auth/register  { name, email, role }
router.post(
  '/register',
  wrap(async (req, res) => {
    const { name, email, role } = req.body || {};
    if (!name || !email || !role) {
      return res.status(400).json({ error: 'name, email and role are required' });
    }
    if (![ROLES.PATIENT, ROLES.DOCTOR].includes(role)) {
      return res.status(400).json({ error: `role must be one of ${Object.values(ROLES).join(', ')}` });
    }

    const existing = await store.users.findByEmail(email);
    if (existing) return res.json({ token: existing.token, user: publicUser(existing) });

    const user = {
      id: nanoid(),
      name,
      email,
      role,
      token: nanoid(32),
      created_at: new Date().toISOString(),
    };
    await store.users.create(user);
    res.status(201).json({ token: user.token, user: publicUser(user) });
  })
);

// POST /api/auth/login  { email }  — simplest possible, no password.
router.post(
  '/login',
  wrap(async (req, res) => {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'email is required' });
    const user = await store.users.findByEmail(email);
    if (!user) return res.status(404).json({ error: 'No account for that email — register first' });
    res.json({ token: user.token, user: publicUser(user) });
  })
);

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

export default router;
