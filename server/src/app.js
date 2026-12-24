import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import apiRoutes from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Required behind Vercel / reverse proxies so express-rate-limit reads client IPs accurately
  app.set('trust proxy', 1);
  app.use(helmet());

  const allowedOrigins = env.clientUrl
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser requests (curl, server-to-server)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (!env.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // Safe development logging (never logs headers, cookies, body, or raw tokens)
  if (!env.isProduction && env.nodeEnv !== 'test') {
    app.use(
      morgan((tokens, req, res) => {
        const sanitizedUrl = (req.originalUrl || '').replace(
          /(\/(?:tables|track)\/)[^/?#]+/g,
          '$1[REDACTED]'
        );
        return [
          tokens.method(req, res),
          sanitizedUrl,
          tokens.status(req, res),
          `${tokens['response-time'](req, res)}ms`,
        ].join(' ');
      })
    );
  }

  app.get('/', (_req, res) => {
    res.json({ success: true, message: 'TableBite API is running.' });
  });

  // Backwards-compatible health check
  app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'TableBite API is running.' });
  });

  // Lazily ensure MongoDB is connected on serverless environments for non-health API routes
  app.use('/api/v1', async (req, _res, next) => {
    if (req.path === '/health') return next();
    try {
      await connectDB();
      return next();
    } catch (err) {
      return next(err);
    }
  });

  app.use('/api/v1', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}