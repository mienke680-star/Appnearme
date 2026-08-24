import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../lib/prisma';
import { requireAuth, type AuthedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';

export const conversationsRouter = Router();

// Lists conversations for the current user, whichever side they're on —
// as a searcher (by searcherUserId) or as a business owner (via their
// business's conversations).
conversationsRouter.get('/', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const business = await prisma.business.findUnique({ where: { ownerUserId: req.userId! } });
    const conversations = await prisma.conversation.findMany({
      where: business ? { businessId: business.id } : { searcherUserId: req.userId! },
      include: {
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        business: { select: { id: true, name: true } },
        searcher: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(conversations);
  } catch (err) {
    next(err);
  }
});

const startConversationSchema = z.object({ businessId: z.string().min(1) });

conversationsRouter.post('/', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const { businessId } = startConversationSchema.parse(req.body);
    const conversation = await prisma.conversation.upsert({
      where: { searcherUserId_businessId: { searcherUserId: req.userId!, businessId } },
      create: { searcherUserId: req.userId!, businessId },
      update: {},
    });
    res.status(201).json(conversation);
  } catch (err) {
    next(err);
  }
});

conversationsRouter.get('/:id/messages', requireAuth, async (req, res, next) => {
  try {
    const messages = await prisma.message.findMany({
      where: { conversationId: req.params.id },
      orderBy: { createdAt: 'asc' },
    });
    res.json(messages);
  } catch (err) {
    next(err);
  }
});

const sendMessageSchema = z.object({ text: z.string().min(1) });

conversationsRouter.post('/:id/messages', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const { text } = sendMessageSchema.parse(req.body);
    const conversation = await prisma.conversation.findUnique({
      where: { id: req.params.id },
      include: { business: true },
    });
    if (!conversation) throw new HttpError(404, 'Conversation not found');

    const senderIsBusiness = conversation.business.ownerUserId === req.userId;
    if (!senderIsBusiness && conversation.searcherUserId !== req.userId) {
      throw new HttpError(403, 'Not a participant in this conversation');
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderUserId: req.userId!,
        senderIsBusiness,
        text,
      },
    });
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
});
