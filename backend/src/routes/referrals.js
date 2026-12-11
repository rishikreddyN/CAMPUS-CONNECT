import express from 'express';
import {
  createReferral,
  normalizeReferralDatabaseError,
  validateReferralInput,
} from '../services/referralService.js';

export const referralsRouter = express.Router();

referralsRouter.post('/', async (req, res, next) => {
  const validationError = validateReferralInput(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const result = await createReferral(req.body);
    return res.status(201).json(result);
  } catch (error) {
    return next(normalizeReferralDatabaseError(error));
  }
});
