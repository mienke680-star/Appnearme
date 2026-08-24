import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';

export const businessesRouter = Router();

const searchQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  area: z.string().optional(),
  verifiedOnly: z.coerce.boolean().optional(),
  sort: z.enum(['rating', 'reviews', 'nearest']).optional().default('rating'),
});

const placementRank: Record<string, number> = { region: 0, growth: 1, local: 2 };

// Public search — only ever returns businesses with an active subscription,
// exactly matching the mock layer's rule ("pay a recurring subscription to
// appear in search results"). Rating/review count are computed from the
// individual review rows, never stored as the primary fact.
businessesRouter.get('/', async (req, res, next) => {
  try {
    const query = searchQuerySchema.parse(req.query);

    const businesses = await prisma.business.findMany({
      where: {
        subscriptionStatus: 'active',
        ...(query.category ? { category: query.category } : {}),
        ...(query.area ? { areas: { has: query.area } } : {}),
        ...(query.verifiedOnly ? { verified: true } : {}),
        ...(query.q
          ? {
              OR: [
                { name: { contains: query.q, mode: 'insensitive' } },
                { category: { contains: query.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { reviews: { select: { rating: true } }, photos: { orderBy: { order: 'asc' }, take: 1 } },
    });

    const withAggregates = businesses.map((b) => {
      const reviewCount = b.reviews.length;
      const ratingAverage = reviewCount
        ? Math.round((b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) / 10
        : 0;
      const { reviews, ...rest } = b;
      return { ...rest, reviewCount, ratingAverage };
    });

    withAggregates.sort((a, b) => {
      const placementDiff =
        placementRank[a.subscriptionPlan ?? 'local'] - placementRank[b.subscriptionPlan ?? 'local'];
      if (placementDiff !== 0) return placementDiff;
      if (query.sort === 'reviews') return b.reviewCount - a.reviewCount;
      return b.ratingAverage - a.ratingAverage;
      // 'nearest' requires lat/lng on the request — see README for the
      // geocoding note; the mock app approximates this client-side.
    });

    res.json(withAggregates);
  } catch (err) {
    next(err);
  }
});

businessesRouter.get('/:id', async (req, res, next) => {
  try {
    const business = await prisma.business.findUnique({
      where: { id: req.params.id },
      include: { photos: { orderBy: { order: 'asc' } } },
    });
    if (!business) throw new HttpError(404, 'Business not found');
    res.json(business);
  } catch (err) {
    next(err);
  }
});

const upsertListingSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().default(''),
  website: z.string().url().optional(),
  phone: z.string().min(6),
  areas: z.array(z.string()).min(1),
});

// Creates the caller's business on first call, updates it on subsequent
// calls — mirrors ensureDraftBusiness/updateListingDetails in the mobile
// mock layer's AppDataContext.
businessesRouter.put('/me', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const data = upsertListingSchema.parse(req.body);
    const business = await prisma.business.upsert({
      where: { ownerUserId: req.userId! },
      create: { ...data, ownerUserId: req.userId!, listingComplete: true },
      update: { ...data, listingComplete: true },
    });
    res.json(business);
  } catch (err) {
    next(err);
  }
});

businessesRouter.get('/me/mine', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const business = await prisma.business.findUnique({ where: { ownerUserId: req.userId! } });
    if (!business) throw new HttpError(404, 'No business for this account yet');
    res.json(business);
  } catch (err) {
    next(err);
  }
});
