import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import { buildSubscriptionCheckout, confirmWithPayfast, generateSignature } from '../lib/payfast';
import { HttpError } from '../middleware/errorHandler';

export const subscriptionsRouter = Router();

const PLAN_PRICES: Record<'local' | 'growth' | 'region', number> = {
  local: 199,
  growth: 449,
  region: 899,
};

const selectPlanSchema = z.object({ planName: z.enum(['local', 'growth', 'region']) });

// Step 1: business owner picks a plan → we record it and hand back a
// PayFast checkout URL + signed field set for the app to redirect into.
subscriptionsRouter.post('/checkout', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const { planName } = selectPlanSchema.parse(req.body);
    const business = await prisma.business.findUnique({
      where: { ownerUserId: req.userId! },
      include: { owner: { select: { email: true } } },
    });
    if (!business) throw new HttpError(404, 'Create a listing before selecting a plan');

    const priceZar = PLAN_PRICES[planName];

    await prisma.$transaction([
      prisma.business.update({
        where: { id: business.id },
        data: { subscriptionPlan: planName, subscriptionStatus: 'pending' },
      }),
      prisma.subscription.create({
        data: { businessId: business.id, planName, priceZar, status: 'pending' },
      }),
    ]);

    const checkout = buildSubscriptionCheckout({
      businessId: business.id,
      planName,
      priceZar,
      businessName: business.name,
      buyerEmail: business.owner.email,
    });

    res.json(checkout);
  } catch (err) {
    next(err);
  }
});

// Step 2: PayFast calls this after checkout completes. Never trust an ITN
// on signature alone — this follows PayFast's documented checklist:
// https://developers.payfast.co.za/docs#step_4_confirm_payment
//   1. Verify the signature
//   2. Verify the request source is a PayFast server
//   3. Post the payload back to PayFast to confirm it's genuine
//   4. Verify the amount matches what you expected to charge
// Mount this route with express.raw() / a form parser that preserves the
// exact raw body — PayFast's signature is order-sensitive, so re-encoding
// the parsed body can silently produce a mismatched signature.
subscriptionsRouter.post('/itn', async (req, res, next) => {
  try {
    const body = req.body as Record<string, string>;
    const rawBody = req.rawBodyString ?? new URLSearchParams(body).toString();

    const expectedSignature = generateSignature(body);
    if (expectedSignature !== body.signature) {
      console.warn('PayFast ITN signature mismatch', { businessId: body.m_payment_id });
      return res.status(400).send('invalid signature');
    }

    // TODO before going live: also verify req.ip is one of PayFast's
    // published server IPs (they publish a range, not a single address —
    // resolve it at request time rather than hardcoding, since it can
    // change). Skipped here since this scaffold has no live PayFast
    // merchant account to test against yet.

    const confirmed = await confirmWithPayfast(rawBody);
    if (!confirmed) {
      console.warn('PayFast ITN failed server-side confirmation', { businessId: body.m_payment_id });
      return res.status(400).send('could not confirm with payfast');
    }

    const businessId = body.m_payment_id;
    const business = await prisma.business.findUnique({ where: { id: businessId } });
    if (!business) return res.status(404).send('unknown business');

    const expectedAmount = business.subscriptionPlan ? PLAN_PRICES[business.subscriptionPlan] : null;
    if (expectedAmount !== null && Number(body.amount_gross) !== expectedAmount) {
      console.warn('PayFast ITN amount mismatch', {
        businessId,
        expected: expectedAmount,
        received: body.amount_gross,
      });
      return res.status(400).send('amount mismatch');
    }

    const status = body.payment_status === 'COMPLETE' ? 'active' : 'failed';
    const currentPeriodEnd =
      status === 'active' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null;

    await prisma.$transaction([
      prisma.business.update({ where: { id: businessId }, data: { subscriptionStatus: status } }),
      prisma.subscription.updateMany({
        where: { businessId },
        data: { status, payfastToken: body.token ?? null, currentPeriodEnd },
      }),
    ]);

    // PayFast expects a 200 with no particular body to consider the ITN delivered.
    res.status(200).send('ok');
  } catch (err) {
    next(err);
  }
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      rawBodyString?: string;
    }
  }
}
