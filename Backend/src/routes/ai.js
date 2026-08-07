import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { wrap } from '../utils/http.js';
import { translateToEnglish } from '../services/ai.js';

const router = Router();

// POST /api/ai/translate  { text, source_lang? }
// Urdu -> English for voice-note / free-text entry (bilingual support).
router.post(
  '/translate',
  authenticate,
  wrap(async (req, res) => {
    const { text, source_lang } = req.body || {};
    if (!text) return res.status(400).json({ error: 'text is required' });
    res.json(await translateToEnglish(text, source_lang || 'ur'));
  })
);

export default router;
