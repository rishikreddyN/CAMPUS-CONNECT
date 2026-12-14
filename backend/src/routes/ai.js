import express from 'express';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { analyzeStudentMessage, validateAnalyzeInput } from '../services/aiTriageService.js';

export const aiRouter = express.Router();

aiRouter.post('/analyze', createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 12 }), async (req, res, next) => {
  const validationError = validateAnalyzeInput(req.body);
  if (validationError) return res.status(400).json({ error: validationError, code: 'INVALID_INPUT' });
  try {
    return res.json({ success: true, data: await analyzeStudentMessage(req.body.message) });
  } catch (error) {
    if (error.statusCode) return res.status(error.statusCode).json({ error: error.message, code: error.code });
    return next(error);
  }
});
