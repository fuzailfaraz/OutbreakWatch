import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { wrap } from '../utils/http.js';
import { OVERSEER_ROLES } from '../constants.js';
import { computeClusters, recentBuffer } from '../services/cluster.js';
import { analyzeOutbreaks } from '../services/ai.js';

const router = Router();

// GET /api/analysis  (doctor) — the AI epidemiologist.
// Reasons over the recent reports buffer, returns detected clusters with
// Low/Medium/High risk, reasoning, and a concrete recommended action.
router.get(
  '/',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (_req, res) => {
    const [clusters, reports] = await Promise.all([computeClusters(), recentBuffer()]);
    const analysis = await analyzeOutbreaks({ reports, clusters });
    res.json({ buffer_size: reports.length, ...analysis });
  })
);

export default router;
