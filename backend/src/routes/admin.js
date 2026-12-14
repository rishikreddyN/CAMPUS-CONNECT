import express from 'express';
import { env } from '../config/env.js';
import {
  isNonEmptyString,
  isValidReferenceId,
  TRACKING_STATUSES,
  updateReferralStatus,
} from '../services/referralService.js';
import { timingSafeEqual } from 'node:crypto';

export const adminRouter = express.Router();

function secretsMatch(candidate, expected) {
  if (!isNonEmptyString(candidate) || candidate.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

adminRouter.patch('/referrals/:referenceId/status', async (req, res, next) => {
  const providedSecret = req.get('x-admin-secret');
  if (!secretsMatch(providedSecret, env.adminSecret)) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const { referenceId } = req.params;
  const { status } = req.body ?? {};
  if (!isValidReferenceId(referenceId) || !TRACKING_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid reference or status.' });
  }

  try {
    const updated = await updateReferralStatus(referenceId, status);
    if (!updated) return res.status(404).json({ error: 'Referral not found.' });
    return res.json({ ...updated, simulated: true });
  } catch (error) {
    return next(error);
  }
});
