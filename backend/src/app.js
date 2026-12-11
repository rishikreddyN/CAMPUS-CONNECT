import express from 'express';
import { env } from './config/env.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { referralsRouter } from './routes/referrals.js';
import { trackingRouter } from './routes/tracking.js';
import { adminRouter } from './routes/admin.js';
import { catalogRouter } from './routes/catalog.js';
import { aiRouter } from './routes/ai.js';

export const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', env.frontendOrigin);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Secret');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});
app.use(express.json({ limit: '32kb' }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'campusbridge-backend' }));
app.use('/api/catalog', catalogRouter);
app.use('/api/ai', aiRouter);
app.use('/api/referrals', referralsRouter);
app.use(
  '/api/tracking',
  createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 }),
  trackingRouter,
);
app.use('/api/admin', adminRouter);

app.use((error, _req, res, _next) => {
  console.error('CampusBridge backend error:', error.message);
  return res.status(error.statusCode ?? 500).json({
    error: error.statusCode ? error.message : 'Unexpected server error.',
  });
});
