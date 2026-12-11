import express from 'express';
import {
  getTrackingInformation,
  isValidReferenceId,
  isValidVerificationSecret,
  verifyVerificationSecret,
} from '../services/referralService.js';
import { supabase } from '../config/supabase.js';

export const trackingRouter = express.Router();

trackingRouter.post('/', async (req, res, next) => {
  const { referenceId, verificationSecret } = req.body ?? {};
  const genericError = { error: 'Invalid referral reference or verification secret.' };

  if (!isValidReferenceId(referenceId) || !isValidVerificationSecret(verificationSecret)) {
    return res.status(401).json(genericError);
  }

  try {
    const { data: referral, error } = await supabase
      .from('referrals')
      .select('id, reference_id, verification_hash')
      .eq('reference_id', referenceId)
      .maybeSingle();
    if (error) return next(error);
    if (!referral || !(await verifyVerificationSecret(verificationSecret, referral.verification_hash))) {
      return res.status(401).json(genericError);
    }

    const tracking = await getTrackingInformation(referenceId);
    return res.json(tracking);
  } catch (error) {
    return next(error);
  }
});
