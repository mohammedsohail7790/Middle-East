/**
 * The public-forms gateway: only what the website's fit check, "book a call" form and Opportunity Audit need, and nothing else.
 *
 * This is the entry point for a brand deployment that has no phone, voice or dashboard side (the Klaros AI website, run with BRAND=klaros). It starts the same
 * three routers and the same Stripe payment webhook as the full gateway, so the audit behaves identically; it does not start Redis, Twilio, the voice agent, the scheduler,
 * Supabase auth or the WebSocket server, so none of those settings are needed.
 *
 * Needs: DATABASE_URL (a Postgres with the audit tables), RESEND_API_KEY, EMAIL_FROM, AUDIT_LINK_SECRET, AUDIT_STRIPE_SECRET_KEY, AUDIT_STRIPE_WEBHOOK_SECRET,
 * OPENAI_API_KEY, ALLOWED_ORIGINS (the website, for example https://meetklaros.com), PUBLIC_SITE_URL and GATEWAY_PUBLIC_URL. See docs/KLAROS_BACKEND.md.
 * The full gateway (src/index.ts) is not changed by this file.
 */
import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer } from 'node:http';
import cors from 'cors';
import helmet from 'helmet';
import { brand } from './services/brand.js';
import { logger } from './services/logger.js';
import { pool } from './services/db/pool.js';
import { getAllowedOrigins } from './services/env.js';
import { createPublicConsultRequestRouter } from './services/leads/public-consult-request.controller.js';
import { createPublicFitCheckRouter } from './services/leads/public-fit-check.controller.js';
import { createPublicAuditRouter, handleAuditStripeWebhook } from './services/audit/public-audit.controller.js';

export function createPublicApp(): ReturnType<typeof express> {
  const app = express();
  app.set('x-powered-by', false);
  // Behind Render's proxy: use the real client address for the per-IP rate limits.
  app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 1));
  app.use(helmet());

  // Stripe signs the raw body, so this route comes before the JSON parser.
  app.post('/api/v1/public/audit/stripe-webhook', express.raw({ type: 'application/json' }), (req, res) => {
    void handleAuditStripeWebhook(req, res);
  });

  app.use(express.json({ limit: '1mb' }));

  const allowed = getAllowedOrigins();
  app.use(
    cors({
      origin: (origin, callback) => {
        // No Origin header: server-to-server calls and the audit pages' own requests. Browsers always send one for the website.
        if (!origin || allowed.includes(origin.replace(/\/$/, ''))) return callback(null, true);
        if (process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return callback(null, true);
        return callback(null, false);
      },
    })
  );

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', brand: brand().id });
  });
  // Ready means the database answers. Render uses this as the health check.
  app.get('/ready', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ready', brand: brand().id });
    } catch (error) {
      logger.error('[PublicGateway] Database not ready', undefined, error instanceof Error ? error : new Error(String(error)));
      res.status(503).json({ status: 'not ready' });
    }
  });

  const api = express.Router();
  api.use('/public/consult-request', createPublicConsultRequestRouter());
  api.use('/public/fit-check', createPublicFitCheckRouter());
  api.use('/public/audit', createPublicAuditRouter());
  app.use('/api/v1', api);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    logger.error('[PublicGateway] Unhandled error', undefined, err instanceof Error ? err : new Error(String(err)));
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });
  return app;
}

// Start listening only when run directly, so tests can import createPublicApp.
if (process.argv[1] && /index-public\.(js|ts)$/.test(process.argv[1])) {
  const port = Number(process.env.PORT || 10000);
  createServer(createPublicApp() as any).listen(port, () => {
    logger.info(`[PublicGateway] ${brand().name} public forms gateway listening on ${port}`);
  });
}
