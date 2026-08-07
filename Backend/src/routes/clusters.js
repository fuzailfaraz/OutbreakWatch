import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { wrap } from '../utils/http.js';
import { OVERSEER_ROLES } from '../constants.js';
import { computeClusters } from '../services/cluster.js';

const router = Router();

// GET /api/clusters  (doctor) — Detect Patterns + Judge Severity
router.get(
  '/',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (_req, res) => {
    res.json({ clusters: await computeClusters(), generated_at: new Date().toISOString() });
  })
);

export default router;
