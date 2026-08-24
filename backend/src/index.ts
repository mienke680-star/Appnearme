import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { businessesRouter } from './routes/businesses';
import { conversationsRouter } from './routes/conversations';
import { reviewsRouter } from './routes/reviews';
import { subscriptionsRouter } from './routes/subscriptions';
import { verificationRouter } from './routes/verification';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigins }));
app.use(morgan(env.nodeEnv === 'development' ? 'dev' : 'combined'));

// PayFast posts form-urlencoded data to the ITN webhook, and its signature
// is order-sensitive over the raw body — capture that raw string before
// anything re-serializes the parsed fields. Mounted ahead of the general
// json() parser so it only applies to this one route.
app.use(
  '/api/subscriptions/itn',
  express.urlencoded({
    extended: false,
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBodyString?: string }).rawBodyString = buf.toString('utf8');
    },
  }),
);

app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/businesses', businessesRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/subscriptions', subscriptionsRouter);
app.use('/api/verification', verificationRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Nearby API listening on :${env.port} (${env.nodeEnv})`);
});
