import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { wrap } from '../utils/http.js';
import { OVERSEER_ROLES } from '../constants.js';
import { computeDashboard } from '../services/cluster.js';

const router = Router();

// GET /api/dashboard  (doctor) — Visualize
router.get(
  '/',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (_req, res) => {
    res.json(await computeDashboard());
  })
);

export default router;
