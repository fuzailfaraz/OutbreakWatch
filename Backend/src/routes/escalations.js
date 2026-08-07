import { Router } from 'express';
import { nanoid } from 'nanoid';
import { store } from '../store/index.js';
import { wrap } from '../utils/http.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { OVERSEER_ROLES } from '../constants.js';
import { computeClusters } from '../services/cluster.js';
import { generateEscalationReport, recommendedAction } from '../services/ai.js';
import { sendAlertEmail } from '../services/email.js';

const router = Router();

// POST /api/escalations  (doctor) — Decide & Act
router.post(
  '/',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (req, res) => {
    const { cluster_id } = req.body || {};
    if (!cluster_id) return res.status(400).json({ error: 'cluster_id is required' });

    const cluster = (await computeClusters()).find((c) => c.id === cluster_id);
    if (!cluster) {
      return res.status(404).json({ error: 'Cluster not found (may have aged out of the window)' });
    }

    try {
      const generated = await generateEscalationReport(cluster);
      const escalation = {
        id: nanoid(),
        sector: cluster.sector,
        symptom: cluster.symptom,
        case_count: cluster.case_count,
        risk_level: cluster.risk_level,
        risk_label: cluster.risk_label,
        reason: cluster.reason,
        action: recommendedAction(cluster.symptom, cluster.sector),
        report_body: generated.report_body,
        created_by: req.user.id,
        status: 'sent',
        created_at: new Date().toISOString(),
      };
      await store.escalations.create(escalation);
      res.status(201).json({ source: generated.source, escalation });
    } catch (err) {
      res.status(502).json({ error: 'Failed to generate escalation report', detail: String(err.message || err) });
    }
  })
);

// POST /api/escalations/:id/send-email  (doctor) — email the alert to an official.
// Body: { to }  -> sends the generated alert as an email (or simulates if no SMTP).
router.post(
  '/:id/send-email',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (req, res) => {
    const { to } = req.body || {};
    if (!to) return res.status(400).json({ error: 'to (recipient email) is required' });

    const esc = await store.escalations.findById(req.params.id);
    if (!esc) return res.status(404).json({ error: 'Escalation not found' });

    const subject = `[${esc.risk_label || esc.risk_level}] Outbreak alert — ${esc.symptom} in ${esc.sector}`;
    const result = await sendAlertEmail({ to, subject, text: esc.report_body });

    const updated = await store.escalations.update(esc.id, {
      recipient_email: to,
      email_status: result.sent ? 'sent' : 'simulated',
      emailed_at: new Date().toISOString(),
    });

    res.json({ delivery: result, escalation: updated });
  })
);

// GET /api/escalations  (doctor) — history of alerts sent to officials
router.get(
  '/',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (_req, res) => {
    res.json(await store.escalations.list());
  })
);

export default router;
