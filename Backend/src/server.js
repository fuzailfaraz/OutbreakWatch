import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initStore, BACKEND } from './store/index.js';
import { AI_ENABLED } from './services/ai.js';
import { EMAIL_ENABLED } from './services/email.js';
import { SECTORS, SYMPTOMS, ROLES, RISK, RISK_LABEL } from './constants.js';

import authRoutes from './routes/auth.js';
import reportRoutes from './routes/reports.js';
import clusterRoutes from './routes/clusters.js';
import dashboardRoutes from './routes/dashboard.js';
import escalationRoutes from './routes/escalations.js';
import analysisRoutes from './routes/analysis.js';
import aiRoutes from './routes/ai.js';

const app = express();
app.use(cors());
app.use(express.json());

// Tiny request logger — handy during the demo.
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

app.get('/api/health', (_req, res) =>
  res.json({
    ok: true,
    app: 'Nigehban — Outbreak Watch',
    db: BACKEND,
    ai: AI_ENABLED ? 'gemini' : 'mock',
    email: EMAIL_ENABLED ? 'smtp' : 'simulated',
  })
);
app.get('/api/meta', (_req, res) =>
  res.json({
    sectors: SECTORS,
    symptoms: SYMPTOMS,
    roles: Object.values(ROLES),
    risk_levels: Object.values(RISK),
    risk_labels: Object.values(RISK_LABEL),
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/clusters', clusterRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/escalations', escalationRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/ai', aiRoutes);

app.use((req, res) => res.status(404).json({ error: `No route ${req.method} ${req.path}` }));

// Central error handler — async route rejections land here via wrap().
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', detail: String(err.message || err) });
});

const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || '0.0.0.0'; // bind all interfaces so a phone on the LAN can reach it

initStore()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`Outbreak Watch API listening on http://${HOST}:${PORT}`);
      console.log(`Database: ${BACKEND}`);
      console.log(`AI mode: ${AI_ENABLED ? 'Gemini (live)' : 'MOCK (no GEMINI_API_KEY set)'}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize data store:', err);
    process.exit(1);
  });
