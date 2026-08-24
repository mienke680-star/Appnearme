import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma';
import { requireAuth, type AuthedRequest } from '../middleware/auth';

export const reviewsRouter = Router();

// Always returns the full individual list, newest first — the client
// renders every review with its own reviewer/rating/text/date, never
// collapses this into just an average (see design brief: "never displayed
// as just a rolled-up average with no detail").
reviewsRouter.get('/business/:businessId', async (req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { businessId: req.params.businessId },
      include: { reviewer: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(
      reviews.map((r) => ({
        id: r.id,
        businessId: r.businessId,
        reviewerUserId: r.reviewerUserId,
        reviewerName: r.reviewer.name,
        rating: r.rating,
        text: r.text,
        createdAt: r.createdAt,
      })),
    );
  } catch (err) {
    next(err);
  }
});

const createReviewSchema = z.object({
  businessId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(1),
});

reviewsRouter.post('/', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const data = createReviewSchema.parse(req.body);
    const review = await prisma.review.create({
      data: { ...data, reviewerUserId: req.userId! },
    });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});
