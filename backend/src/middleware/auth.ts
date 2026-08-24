import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthedRequest extends Request {
  userId?: string;
}

/**
 * Placeholder bearer-token auth. Swap this for verifying a Supabase/Firebase
 * Auth session token server-side (both provide a small SDK call for this)
 * once you wire up the real auth provider from the design brief — the rest
 * of the routes only depend on `req.userId` being set, not on how it got
 * there.
 */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }
  try {
    const payload = jwt.verify(header.slice('Bearer '.length), env.jwtSecret) as { sub: string };
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
