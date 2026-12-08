import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Server } from 'node:http';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

/**
 * The public-forms gateway (src/index-public.ts) is what a Klaros deployment runs. It must start without Redis, Twilio or Supabase, answer its health checks,
 * only allow the website's origin, and report not-ready when the database is down.
 */
const poolQuery = vi.fn();
vi.mock('../../apps/gateway/src/services/db/pool.js', () => ({ pool: { query: (...a: unknown[]) => poolQuery(...a) } }));

let server: Server;
let base = '';

beforeAll(async () => {
  vi.stubEnv('BRAND', 'klaros');
  vi.stubEnv('ALLOWED_ORIGINS', 'https://meetklaros.com');
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('AUDIT_LINK_SECRET', 'test-secret');
  const { createPublicApp } = await import('../../apps/gateway/src/index-public.js');
  server = createServer(createPublicApp() as never);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  vi.unstubAllEnvs();
});

describe('public forms gateway', () => {
  it('answers /health and says which brand it runs as', async () => {
    const res = await fetch(`${base}/health`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok', brand: 'klaros' });
  });

  it('is ready only when the database answers', async () => {
    poolQuery.mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });
    expect((await fetch(`${base}/ready`)).status).toBe(200);
    poolQuery.mockRejectedValueOnce(new Error('connection refused'));
    expect((await fetch(`${base}/ready`)).status).toBe(503);
  });

  it('allows the website origin and no other', async () => {
    const ok = await fetch(`${base}/api/v1/public/audit/link?t=bad`, { headers: { Origin: 'https://meetklaros.com' } });
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://meetklaros.com');
    const other = await fetch(`${base}/api/v1/public/audit/link?t=bad`, { headers: { Origin: 'https://evil.example' } });
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('serves the three public form routes and nothing else', async () => {
    const bad = await fetch(`${base}/api/v1/public/audit/link?t=bad`);
    expect((await bad.json()).valid).toBe(false);
    const fit = await fetch(`${base}/api/v1/public/fit-check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    expect(fit.status).toBe(400);
    const consult = await fetch(`${base}/api/v1/public/consult-request`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    expect(consult.status).toBe(400);
    const voice = await fetch(`${base}/api/v1/calls`);
    expect(voice.status).toBe(404);
    const dashboard = await fetch(`${base}/api/v1/dashboard`);
    expect(dashboard.status).toBe(404);
  });

  it('refuses a Stripe webhook that is not signed or not configured, instead of trusting it', async () => {
    const res = await fetch(`${base}/api/v1/public/audit/stripe-webhook`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    expect([400, 503]).toContain(res.status);
  });
});
