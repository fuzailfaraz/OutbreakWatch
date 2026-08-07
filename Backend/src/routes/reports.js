import { Router } from 'express';
import { nanoid } from 'nanoid';
import { store } from '../store/index.js';
import { wrap } from '../utils/http.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { REPORT_STATUS, REPORTER_ROLES, OVERSEER_ROLES, SECTORS, SYMPTOMS } from '../constants.js';
import { generateFollowUpQuestions, translateToEnglish } from '../services/ai.js';

const isReporter = (role) => REPORTER_ROLES.includes(role);

const router = Router();

// POST /api/reports  (patient) — Capture requirement
router.post(
  '/',
  authenticate,
  wrap(async (req, res) => {
    const { symptoms, sector, description, reported_date, language } = req.body || {};

    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ error: 'symptoms must be a non-empty array' });
    }
    const bad = symptoms.filter((s) => !SYMPTOMS.includes(s));
    if (bad.length) {
      return res.status(400).json({ error: `Unknown symptoms: ${bad.join(', ')}`, allowed: SYMPTOMS });
    }
    if (!SECTORS.includes(sector)) {
      return res.status(400).json({ error: `Unknown sector: ${sector}`, allowed: SECTORS });
    }

    // Urdu support: if the note is in Urdu, translate to English for the DHO + AI.
    // description keeps the original text; description_en is what analysis reads.
    let description_en = description || '';
    if (description && language === 'ur') {
      const t = await translateToEnglish(description, 'ur');
      description_en = t.english;
    }

    const now = new Date().toISOString();
    const report = {
      id: nanoid(),
      patient_id: req.user.id,
      patient_name: req.user.name,
      sector,
      symptoms,
      description: description || '',
      description_en,
      language: language || 'en',
      reported_date: reported_date || now,
      status: REPORT_STATUS.NEW,
      disease: null,
      advice: null,
      ai_questions: null,
      ai_answers: null,
      created_at: now,
      updated_at: now,
    };
    const saved = await store.reports.create(report);
    res.status(201).json(saved);
  })
);

// GET /api/reports  — doctor sees all; patient sees only their own.
router.get(
  '/',
  authenticate,
  wrap(async (req, res) => {
    const { status, sector } = req.query;
    const filters = { status, sector };
    if (isReporter(req.user.role)) filters.patientId = req.user.id;
    res.json(await store.reports.list(filters));
  })
);

// GET /api/reports/:id
router.get(
  '/:id',
  authenticate,
  wrap(async (req, res) => {
    const row = await store.reports.findById(req.params.id);
    if (!row) return res.status(404).json({ error: 'Report not found' });
    if (isReporter(req.user.role) && row.patient_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your report' });
    }
    res.json(row);
  })
);

// POST /api/reports/:id/ai-questions  (doctor) — AI-assisted follow-up questions
router.post(
  '/:id/ai-questions',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (req, res) => {
    const row = await store.reports.findById(req.params.id);
    if (!row) return res.status(404).json({ error: 'Report not found' });

    try {
      const { source, questions } = await generateFollowUpQuestions(row);
      await store.reports.update(row.id, { ai_questions: questions, updated_at: new Date().toISOString() });
      res.json({ source, questions });
    } catch (err) {
      res.status(502).json({ error: 'AI generation failed', detail: String(err.message || err) });
    }
  })
);

// POST /api/reports/:id/ai-answers  (patient) — patient answers the follow-up questions
router.post(
  '/:id/ai-answers',
  authenticate,
  wrap(async (req, res) => {
    const row = await store.reports.findById(req.params.id);
    if (!row) return res.status(404).json({ error: 'Report not found' });
    if (isReporter(req.user.role) && row.patient_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your report' });
    }
    const { answers } = req.body || {};
    if (answers === undefined) return res.status(400).json({ error: 'answers is required' });

    const updated = await store.reports.update(row.id, { ai_answers: answers, updated_at: new Date().toISOString() });
    res.json(updated);
  })
);

// PATCH /api/reports/:id  (doctor) — mark disease + advice => Diagnosed
router.patch(
  '/:id',
  authenticate,
  requireRole(OVERSEER_ROLES),
  wrap(async (req, res) => {
    const row = await store.reports.findById(req.params.id);
    if (!row) return res.status(404).json({ error: 'Report not found' });

    const { disease, advice } = req.body || {};
    if (!disease) return res.status(400).json({ error: 'disease is required to diagnose' });

    const updated = await store.reports.update(row.id, {
      disease,
      advice: advice || '',
      status: REPORT_STATUS.DIAGNOSED,
      updated_at: new Date().toISOString(),
    });
    res.json(updated);
  })
);

export default router;
