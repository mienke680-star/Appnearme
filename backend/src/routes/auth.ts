import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma';
import { requireAuth, type AuthedRequest } from '../middleware/auth';

export const authRouter = Router();

const syncSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  phone: z.string().optional(),
  userType: z.enum(['searcher', 'business_owner']),
});

// Real sign-up/sign-in happens against Supabase Auth (or Firebase Auth)
// directly from the app — this backend never sees passwords. Once the
// client has a session, it calls this once to mirror the user into our own
// `users` table so businesses/reviews/messages have something to foreign-
// key against. `requireAuth` here needs to verify the auth provider's own
// JWT (Supabase publishes a JWKS endpoint for this) rather than the
// placeholder HS256 check in middleware/auth.ts.
authRouter.post('/sync', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const data = syncSchema.parse(req.body);
    const user = await prisma.user.upsert({
      where: { id: req.userId! },
      create: { id: req.userId!, passwordHash: 'managed-by-auth-provider', ...data },
      update: { name: data.name, phone: data.phone },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});
