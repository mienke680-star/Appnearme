import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';

import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';

export const verificationRouter = Router();

// Kicks off verification. In production this returns whatever token/URL
// Smile ID or Onfido's server SDK gives you to hand to their client SDK —
// this backend never sees the actual ID document, only the outcome.
verificationRouter.post('/submit', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const business = await prisma.business.findUnique({ where: { ownerUserId: req.userId! } });
    if (!business) throw new HttpError(404, 'Create a listing before verifying');

    await prisma.business.update({
      where: { id: business.id },
      data: { verificationStatus: 'pending', verificationFailureReason: null },
    });

    // TODO: call Smile ID / Onfido's server SDK here to create a
    // verification job, e.g. `smileClient.submitJob(...)`, and return the
    // session token the app needs to launch their SDK.
    res.status(202).json({ status: 'pending' });
  } catch (err) {
    next(err);
  }
});

const webhookSchema = z.object({
  businessId: z.string().min(1),
  result: z.enum(['verified', 'failed']),
  reason: z.string().optional(),
});

// Webhook the verification provider calls once a human/automated review
// completes. Verify the provider's signature header before trusting this —
// the exact header name/algorithm depends on which provider you integrate
// (Smile ID and Onfido each document their own HMAC scheme).
verificationRouter.post('/webhook', async (req, res, next) => {
  try {
    const signatureHeader = req.header('x-verification-signature');
    if (env.verificationProvider.webhookSecret) {
      const expected = crypto
        .createHmac('sha256', env.verificationProvider.webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex');
      if (signatureHeader !== expected) {
        return res.status(401).send('invalid signature');
      }
    }

    const { businessId, result, reason } = webhookSchema.parse(req.body);
    await prisma.business.update({
      where: { id: businessId },
      data: {
        verificationStatus: result,
        verified: result === 'verified',
        verificationFailureReason: result === 'failed' ? (reason ?? 'Verification failed.') : null,
      },
    });

    res.status(200).send('ok');
  } catch (err) {
    next(err);
  }
});
